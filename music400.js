'use strict';

(() => {
  const MUSIC_KEY = 'latchlings_music_enabled_v1';
  const TARGET_VOLUME = 0.24;
  const FADE_MS = 360;
  const ATLAS_FADE_MS = Math.round(FADE_MS * 1.7);
  const TRACKS = {
    title: 'assets/music/title-happy-ukulele.mp3',
    1: 'assets/music/chapter-1-peaceful-days.mp3',
    2: 'assets/music/chapter-2-place-i-call-home.mp3',
    3: 'assets/music/chapter-3-pluto-music-box.mp3',
    4: 'assets/music/chapter-4-mystical-piano.mp3',
    5: 'assets/music/chapter-5-gem-popper.mp3',
    6: 'assets/music/chapter-6-cozy-puzzle.mp3',
    7: 'assets/music/chapter-7-electric-soft.mp3',
    8: 'assets/music/chapter-8-vaporware.mp3'
  };

  const audio = new Audio();
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = 0;

  let unlocked = false;
  let enabled = loadEnabled();
  let currentKey = null;
  let requestedKey = 'title';
  let transitionToken = 0;
  let fadeFrame = 0;
  let fadeResolve = null;
  let switchingTo = null;
  let cinematicId = null;
  let retryPlayback = false;

  function loadEnabled() {
    try {
      const saved = localStorage.getItem(MUSIC_KEY);
      return saved === null ? true : saved === 'true';
    } catch (_) {
      return true;
    }
  }

  function saveEnabled() {
    try { localStorage.setItem(MUSIC_KEY, String(enabled)); } catch (_) {}
  }

  function activeScreenId() {
    const active = document.querySelector('.screen.active');
    return active ? active.id : 'home';
  }

  function atlasRewardScreenActive() {
    const levels = document.getElementById('levels');
    return activeScreenId() === 'levels' && !!(levels && (levels.classList.contains('atlas-reward-mode') || levels.classList.contains('atlas-music-hold')));
  }

  function atlasChapterKey() {
    const app = document.getElementById('app');
    const cls = app && Array.from(app.classList).find(name => /^theme-ch[1-8]$/.test(name));
    return cls ? cls.slice(8) : null;
  }

  function displayedLevel() {
    const label = document.getElementById('levelTitle');
    const match = label && label.textContent.match(/(\d+)/);
    return match ? Math.max(1, Math.min(400, Number(match[1]))) : 1;
  }

  function desiredTrackKey() {
    if (cinematicId) return ({opening:'1','across-drift':'5','old-maps':'6',homeward:'8'})[cinematicId] || 'title';
    if (atlasRewardScreenActive()) return atlasChapterKey() || (/^[1-8]$/.test(requestedKey) ? requestedKey : '1');
    if (activeScreenId() !== 'game') return 'title';
    return String(Math.max(1, Math.min(8, Math.ceil(displayedLevel() / 50))));
  }

  function cancelFade() {
    if (fadeFrame) cancelAnimationFrame(fadeFrame);
    fadeFrame = 0;
    if (fadeResolve) { const done=fadeResolve; fadeResolve=null; done(false); }
  }

  function clampVolume(value) {
    return Math.max(0, Math.min(1, value));
  }

  function fadeTo(target, duration = FADE_MS, token = transitionToken) {
    cancelFade();
    const start = performance.now();
    const from = audio.volume;
    const clamped = clampVolume(target);
    return new Promise(resolve => {
      fadeResolve=resolve;
      function step(now) {
        if (token !== transitionToken) { fadeFrame=0; fadeResolve=null; resolve(false); return; }
        const t = Math.max(0, Math.min(1, (now - start) / Math.max(1, duration)));
        audio.volume = clampVolume(from + (clamped - from) * t);
        if (t < 1) fadeFrame = requestAnimationFrame(step);
        else { fadeFrame = 0; fadeResolve=null; resolve(true); }
      }
      fadeFrame = requestAnimationFrame(step);
    });
  }

  const canPlay = () => enabled && unlocked && !document.hidden;
  async function beginCurrentTrack(token, fadeMs = FADE_MS) {
    if (token !== transitionToken || !canPlay()) return;
    try {
      await audio.play();
      if (token !== transitionToken) return;
      if (!canPlay()) { audio.pause(); return; }
      retryPlayback=false;
      await fadeTo(TARGET_VOLUME, fadeMs, token);
    } catch (_) {
      if (token === transitionToken) retryPlayback=true;
    }
  }

  async function switchTrack(key, immediate = false) {
    requestedKey = key;
    if (!TRACKS[key] || !canPlay()) return;
    if (switchingTo === key && !immediate) return;
    if (currentKey === key && !switchingTo && !audio.paused && !retryPlayback) return;
    const token=++transitionToken;
    cancelFade();
    switchingTo=key;
    const fadeMs=atlasRewardScreenActive()?ATLAS_FADE_MS:FADE_MS;
    try {
      // A reselected current track cancels a pending departure and fades back up
      // without resetting its playhead.
      if (currentKey!==key || !audio.src) {
        if (!immediate && currentKey && !audio.paused) await fadeTo(0,fadeMs,token);
        if (token!==transitionToken || !canPlay()) return;
        audio.pause();
        audio.src=TRACKS[key];
        audio.currentTime=0;
        audio.volume=immediate?TARGET_VOLUME:0;
        currentKey=key;
      }
      await beginCurrentTrack(token,fadeMs);
    } finally {
      if(token===transitionToken) switchingTo=null;
    }
  }
  function syncMusic(immediate=false) {
    const key=desiredTrackKey();
    requestedKey=key;
    if(canPlay()) void switchTrack(key,immediate);
  }
  function unlockAudio() {
    // Start on the actual gesture, including same-origin Little Home controls.
    // No muted priming playback or delayed pause can race with a new scene.
    const first=!unlocked;
    unlocked=true;
    if(canPlay()&&(first||audio.paused||retryPlayback)) syncMusic(true);
  }
  function suspendPlayback() {
    ++transitionToken;
    cancelFade();
    switchingTo=null;
    retryPlayback=false;
    audio.pause();
    audio.volume=0;
  }
  function setEnabled(next) {
    enabled=!!next;
    saveEnabled();
    if(!enabled) suspendPlayback();
    else if(unlocked) syncMusic(true);
    updateSettingsButton();
  }
  function setCinematic(id) {
    const next=id||null;
    if(cinematicId===next) return;
    cinematicId=next;
    syncMusic();
  }

  function updateSettingsButton() {
    const button = document.getElementById('musicToggleBtn');
    if (!button) return;
    button.textContent = `Music: ${enabled ? 'On' : 'Off'}`;
    button.setAttribute('aria-pressed', enabled ? 'true' : 'false');
  }

  function augmentSettingsModal() {
    const modal = document.getElementById('modal');
    if (!modal) return;
    const heading = modal.querySelector('h2');
    if (!heading || heading.textContent.trim() !== 'Settings') return;
    if (document.getElementById('musicToggleBtn')) {
      updateSettingsButton();
      return;
    }
    const actions = modal.querySelector('.modal-actions');
    if (!actions) return;
    const button = document.createElement('button');
    button.id = 'musicToggleBtn';
    button.className = 'secondary-small';
    button.type = 'button';
    button.onclick = () => setEnabled(!enabled);
    actions.insertBefore(button, actions.firstChild);
    updateSettingsButton();
  }

  const app = document.getElementById('app');
  if (app) {
    const observer = new MutationObserver(mutations => {
      if (mutations.some(m => m.type === 'attributes' && m.attributeName === 'class')) {
        queueMicrotask(() => syncMusic());
      }
    });
    observer.observe(app, {subtree: true, attributes: true, attributeFilter: ['class']});
  }

  const levelTitle = document.getElementById('levelTitle');
  if (levelTitle) {
    const levelObserver = new MutationObserver(() => queueMicrotask(() => syncMusic()));
    levelObserver.observe(levelTitle, {childList: true, characterData: true, subtree: true});
  }

  const settingsBtn = document.getElementById('settingsBtn');
  if (settingsBtn) settingsBtn.addEventListener('click', () => setTimeout(augmentSettingsModal, 0));

  document.addEventListener('pointerdown', unlockAudio, {passive: true});
  document.addEventListener('keydown', unlockAudio, {passive: true});

  const boundHomeDocuments=new WeakSet();
  function bindHomeGesture(){
    try {
      const doc=document.getElementById('homeTitleFrame')?.contentDocument;
      if(!doc||boundHomeDocuments.has(doc))return;
      boundHomeDocuments.add(doc);
      doc.addEventListener('pointerdown',unlockAudio,{passive:true});
      doc.addEventListener('keydown',unlockAudio,{passive:true});
    }catch(_){}
  }
  const homeFrame=document.getElementById('homeTitleFrame');
  homeFrame?.addEventListener('load',bindHomeGesture);
  bindHomeGesture();
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)suspendPlayback();
    else if(enabled&&unlocked)syncMusic(true);
  });

  // Expose a tiny debug surface without coupling the puzzle engine to audio.
  window.LatchlingsMusic = {
    sync: syncMusic,
    setCinematic,
    status:()=>({enabled,unlocked,requestedKey,currentKey,switchingTo,paused:audio.paused,volume:audio.volume,retryPlayback}),
    isEnabled: () => enabled,
    setEnabled,
    current: () => currentKey,
    requested: () => requestedKey,
    fadeDuration: () => atlasRewardScreenActive() ? ATLAS_FADE_MS : FADE_MS,
    atlasRewardActive: atlasRewardScreenActive
  };
})();
