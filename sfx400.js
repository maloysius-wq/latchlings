'use strict';

(() => {
  const SFX_KEY = 'latchlings_sfx_enabled_v1';
  const BASE = 'assets/sfx/';
  const SFX_OUTPUT_SCALE = 0.60;
  const DEFINITIONS = {
    uiTap: ['ui-tap.wav', 0.22, 3],
    uiBack: ['ui-back.wav', 0.24, 2],
    uiOpen: ['ui-open.wav', 0.22, 2],
    uiConfirm: ['ui-confirm.wav', 0.18, 2],
    screenSwipe: ['screen-swipe.wav', 0.18, 2],
    nextLevel: ['next-level.wav', 0.16, 2],
    hint: ['hint.wav', 0.16, 2],
    selectLatchling: ['select-latchling.wav', 0.30, 3],
    cycleLatchling: ['cycle-latchling.wav', 0.26, 3],
    invalid: ['invalid.wav', 0.28, 2],
    boardSwitch: ['switch.wav', 0.27, 2],
    turn: ['turn.wav', 0.20, 2],
    capture: ['capture.wav', 0.14, 3],
    levelClear: ['level-clear.wav', 0.12, 2],
    levelLose: ['level-lose.wav', 0.30, 2],
    campaignComplete: ['campaign-complete.wav', 0.28, 2],
    stopSoft: ['stop-soft.wav', 0.26, 3],
    ceramicSeat: ['ceramic-seat.wav', 0.075, 2],
    waykeeperDial: ['waykeeper-dial.wav', 0.19, 2],
    waykeeperAnswer: ['waykeeper-answer.wav', 0.24, 2],
    mapPaper: ['map-paper.wav', 0.16, 2],
    routeRestored: ['route-restored.wav', 0.13, 2]
  };
  const MOVE_DEFS = {
    short: ['move-short.wav', 0.15],
    medium: ['move-medium.wav', 0.16],
    long: ['move-long.wav', 0.21]
  };

  let enabled = loadEnabled();
  const pools = new Map();
  const poolIndices = new Map();
  const routeTimers = new Set();
  let activeMove = null;
  // Persistent media fallback + decoded PCM, prepared before the first slide.
  const moveMedia=new Map(),moveBuffers=new Map(),moveLoadErrors=new Set();
  let moveContext=null,moveReady=null,lastMoveStart=null;
  function prepareMoveAudio(){
    if(moveReady)return moveReady;
    for(const [kind,[file,volume]] of Object.entries(MOVE_DEFS)){
      const media=makeAudio(file,volume);
      if(typeof HTMLMediaElement!=='undefined'&&media instanceof HTMLMediaElement){media.src=BASE+file+'?v=26';media.load()}
      moveMedia.set(kind,media);
    }
    const native=[...moveMedia.values()].every(a=>typeof HTMLMediaElement!=='undefined'&&a instanceof HTMLMediaElement);
    const C=window.AudioContext||window.webkitAudioContext;
    if(!native||!C)return moveReady=Promise.resolve();
    try{moveContext=new C()}catch(_){return moveReady=Promise.resolve()}
    moveReady=Promise.all(Object.entries(MOVE_DEFS).map(async([kind,[file]])=>{
      try{const r=await fetch(BASE+file+'?v=26');if(!r.ok)throw Error(file);moveBuffers.set(kind,await moveContext.decodeAudioData(await r.arrayBuffer()))}catch(_){moveLoadErrors.add(kind)}
    }));
    return moveReady;
  }
  function unlockMoveAudio(){if(!enabled)return;prepareMoveAudio();if(moveContext&&moveContext.state!=='running')moveContext.resume().catch(()=>{})}
  document.addEventListener('pointerdown',unlockMoveAudio,{capture:true,passive:true});
  document.addEventListener('keydown',unlockMoveAudio,{capture:true});

  let cinematicCue = null;
  let openingStep=null,openingPhases=new Set(),lastOpeningArrival=null;
  const playTokens=new WeakMap();
  const storyVoices=new Set();
  let oneShots=[];
  const ONE_SHOT_BUDGET=.34,MAX_ONE_SHOTS=4;
  function pruneVoices(){oneShots=oneShots.filter(a=>!a.paused&&!a.ended)}
  function retire(a){playTokens.set(a,(playTokens.get(a)||0)+1);try{a.pause();a.currentTime=0}catch(_){}storyVoices.delete(a);oneShots=oneShots.filter(v=>v!==a)}
  function stopStoryVoices(){for(const a of [...storyVoices])retire(a);storyVoices.clear()}
  function claimVoice(a,key){pruneVoices();oneShots=oneShots.filter(v=>v!==a);storyVoices.delete(a);const gain=DEFINITIONS[key][1]*SFX_OUTPUT_SCALE;while(oneShots.length>=MAX_ONE_SHOTS||oneShots.reduce((n,v)=>n+v.volume,0)+gain>ONE_SHOT_BUDGET){if(!oneShots.length)break;retire(oneShots[0])}a.volume=gain;oneShots.push(a)}

  function loadEnabled() {
    try {
      const saved = localStorage.getItem(SFX_KEY);
      return saved === null ? true : saved === 'true';
    } catch (_) {
      return true;
    }
  }

  function saveEnabled() {
    try { localStorage.setItem(SFX_KEY, String(enabled)); } catch (_) {}
  }

  function makeAudio(file, volume) {
    const audio = new Audio(BASE + file);
    audio.preload = 'auto';
    audio.volume = Math.max(0, Math.min(1, volume * SFX_OUTPUT_SCALE));
    return audio;
  }

  function getPool(key) {
    if (pools.has(key)) return pools.get(key);
    const def = DEFINITIONS[key];
    if (!def) return [];
    const [file, volume, count] = def;
    const pool = Array.from({length: count}, () => makeAudio(file, volume));
    pools.set(key, pool);
    poolIndices.set(key, 0);
    return pool;
  }

  function play(key, delay = 0) {
    if (!enabled || document.hidden) return;
    if (delay > 0) {
      const timer = setTimeout(() => {
        routeTimers.delete(timer);
        play(key, 0);
      }, delay);
      routeTimers.add(timer);
      return;
    }
    if (['capture','levelClear','campaignComplete','uiConfirm','boardSwitch','waykeeperAnswer','routeRestored'].includes(key)) window.LatchlingsAmbience?.duck(420);
    const pool = getPool(key);
    if (!pool.length) return;
    const index = poolIndices.get(key) || 0;
    const audio = pool[index % pool.length];
    poolIndices.set(key, (index + 1) % pool.length);
    try {
      audio.pause();
      audio.currentTime = 0;
      claimVoice(audio,key);
      const token=(playTokens.get(audio)||0)+1;playTokens.set(audio,token);
      const promise = audio.play();
      if (promise && typeof promise.catch === 'function') promise.catch(() => {if(playTokens.get(audio)===token)retire(audio)});
      return audio;
    } catch (_) {retire(audio)}
  }

  function clearRouteTimers() {
    routeTimers.forEach(timer => clearTimeout(timer));
    routeTimers.clear();
  }

  function moveKind(pathLength) {
    if (pathLength <= 2) return 'short';
    if (pathLength <= 4) return 'medium';
    return 'long';
  }

  function startMove(pathLength) {
    if (!enabled || document.hidden) return;
    clearRouteTimers();
    window.LatchlingsAmbience?.duck(Math.min(500,220+pathLength*24));
    stopMove(false);
    prepareMoveAudio();
    const kind=moveKind(pathLength),[file,volume]=MOVE_DEFS[kind],gain=volume*SFX_OUTPUT_SCALE,buffer=moveBuffers.get(kind);
    if(moveContext?.state==='running'&&buffer){
      try{
        const source=moveContext.createBufferSource(),amp=moveContext.createGain();
        source.buffer=buffer;amp.gain.value=gain;source.connect(amp);amp.connect(moveContext.destination);
        const voice={volume:gain,paused:false,pause(){if(this.paused)return;this.paused=true;try{source.stop()}catch(_){}},currentTime:0};
        source.onended=()=>{voice.paused=true;source.disconnect();amp.disconnect();if(activeMove===voice)activeMove=null};
        activeMove=voice;source.start(0);lastMoveStart={kind,backend:'buffer',at:performance.now(),duration:buffer.duration};return;
      }catch(_){}
    }
    // Older browsers / a first gesture before decoding finishes: reuse preloaded media.
    const audio=moveMedia.get(kind);if(!audio)return;activeMove=audio;
    try{audio.currentTime=0;const promise=audio.play();lastMoveStart={kind,backend:'media',at:performance.now(),duration:audio.duration||null};if(promise?.catch)promise.catch(()=>{})}catch(_){}
  }

  function stopMove(reset = true) {
    if (!activeMove) return;
    try {
      activeMove.pause();
      if (reset) activeMove.currentTime = 0;
    } catch (_) {}
    activeMove = null;
  }

  function slideDuration(pathLength){return Math.min(360,190+pathLength*22)}
  function scheduleRouteEvents(events, pathLength, reduced=false) {
    if (!enabled || document.hidden || !Array.isArray(events) || !events.length || !pathLength) return;
    if(reduced){const types=new Set(events.map(e=>e?.type));if(types.has('switch'))play('boardSwitch');if(types.has('turn'))play('turn');return}
    const duration = slideDuration(pathLength);
    events.forEach(event => {
      if (!event || !event.step) return;
      const fraction = Math.max(0, Math.min(1, event.step / pathLength));
      const delay = Math.max(20, Math.round(duration * fraction) - 12);
      if (event.type === 'switch') play('boardSwitch', delay);
      if (event.type === 'turn') play('turn', delay);
    });
  }

  function endMove(reason, capture) {
    stopMove();
    clearRouteTimers();
    if (!enabled) return;
    if (capture || reason === 'nest') {
      play('capture');
      play('ceramicSeat');
      return;
    }
    play('stopSoft');
  }

  function stopEverything() {
    stopMove();
    clearRouteTimers();
    stopStoryVoices();oneShots=[];
    pools.forEach(pool => pool.forEach(retire));
  }

  function setEnabled(next) {
    enabled = !!next;
    saveEnabled();
    if (!enabled) stopEverything();
    updateSettingsButton();
    window.LatchlingsAmbience?.sync();
  }

  function updateSettingsButton() {
    const button = document.getElementById('sfxToggleBtn');
    if (!button) return;
    const text = `Sound Effects: ${enabled ? 'On' : 'Off'}`;
    const pressed = enabled ? 'true' : 'false';
    if (button.textContent !== text) button.textContent = text;
    if (button.getAttribute('aria-pressed') !== pressed) button.setAttribute('aria-pressed', pressed);
  }

  function augmentSettingsModal() {
    const modal = document.getElementById('modal');
    if (!modal) return;
    const heading = modal.querySelector('h2');
    if (!heading || heading.textContent.trim() !== 'Settings') return;
    if (document.getElementById('sfxToggleBtn')) {
      updateSettingsButton();
      return;
    }
    const actions = modal.querySelector('.modal-actions');
    if (!actions) return;
    const button = document.createElement('button');
    button.id = 'sfxToggleBtn';
    button.className = 'secondary-small';
    button.type = 'button';
    button.onclick = () => setEnabled(!enabled);
    actions.insertBefore(button, actions.firstChild);
    updateSettingsButton();
  }

  function classifyButton(button) {
    if (!button || button.disabled) return null;
    if (button.matches('.dpad-hit, .latchling, #cycleLatchlingBtn, #hintBtn, #loseHintBtn, #cinematicNext')) return null;
    const id = button.id || '';
    if (['levelsBack', 'rulesClose', 'settingsClose', 'cancelReset', 'resumeBtn'].includes(id)) return 'uiBack';
    if (['settingsBtn', 'pauseBtn'].includes(id) || button.dataset.nav === 'about') return 'uiOpen';
    if (id === 'nextLevelBtn' && button.textContent.trim() === 'Finish') return null;
    if (id === 'nextLevelBtn') return 'nextLevel';
    if (id === 'confirmReset') return 'uiConfirm';
    return 'uiTap';
  }

  document.addEventListener('click', event => {
    const button = event.target && event.target.closest ? event.target.closest('button') : null;
    const sound = classifyButton(button);
    if (sound) play(sound);
  });

  const modalNode = document.getElementById('modal');
  if (modalNode) {
    const observer = new MutationObserver(() => queueMicrotask(augmentSettingsModal));
    observer.observe(modalNode, {childList: true, subtree: true});
  }

  // Reuse the existing licensed recordings for sparse, action-specific story cues.
  // No narration, no synthetic tones, no playback-rate/pitch changes.
  const openingCues={4:'screenSwipe',5:'stopSoft',6:'stopSoft',7:'screenSwipe',13:'waykeeperDial',15:'screenSwipe',16:'waykeeperAnswer',18:'mapPaper',21:'routeRestored'};
  const sceneCues={'porch-reconnect':'routeRestored','map-drawer':'mapPaper','dated-maps':'mapPaper','automation':'waykeeperDial','brand-new-route':'routeRestored','signals':'waykeeperAnswer','living-network':'boardSwitch','homeward-network':'routeRestored'};
  const openingFlights={2:{start:'screenSwipe'},4:{start:'screenSwipe',arrival:'stopSoft'},6:{start:'screenSwipe',arrival:'stopSoft'},7:{start:'screenSwipe',arrival:'stopSoft'},15:{start:'screenSwipe'},16:{arrival:'waykeeperAnswer'}};
  function storyPlay(key){if(key){const a=play(key);if(a)storyVoices.add(a)}}
  function storyCue(id,visual,step,line,motionDriven=false){
    const identity=id+':'+visual+':'+step+':'+line;
    if(cinematicCue===identity)return;
    cinematicCue=identity;
    stopStoryVoices();
    openingStep=id==='opening'&&motionDriven?step:null;openingPhases=new Set();
    if(openingStep!==null&&openingFlights[step])return;
    const key=id==='opening'?(motionDriven&&step===5&&lastOpeningArrival===4?null:openingCues[step]):line===0?sceneCues[visual]:null;
    storyPlay(key);
  }
  function openingTravel(step,phase){
    if(openingStep!==step||openingPhases.has(phase)||!cinematicCue)return;
    openingPhases.add(phase);
    if(phase==='arrival')lastOpeningArrival=step;
    storyPlay(openingFlights[step]?.[phase]);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopEverything();
  });

  prepareMoveAudio();
  window.LatchlingsSFX = {
    uiTap: () => play('uiTap'),
    uiBack: () => play('uiBack'),
    uiOpen: () => play('uiOpen'),
    uiConfirm: () => play('uiConfirm'),
    screenSwipe: () => play('screenSwipe'),
    hint: () => play('hint'),
    selectLatchling: () => play('selectLatchling'),
    cycleLatchling: () => play('cycleLatchling'),
    invalidMove: () => play('invalid'),
    startMove,
    slideDuration,
    prepareMoveAudio,
    moveStatus:()=>({decoded:[...moveBuffers.keys()],media:[...moveMedia].map(([kind,a])=>({kind,ready:a.readyState||0})),context:moveContext?.state||null,errors:[...moveLoadErrors],last:lastMoveStart}),
    scheduleRouteEvents,
    endMove,
    cancelMoveSound:()=>{stopMove();clearRouteTimers()},
    levelClear: () => play('levelClear', 280),
    levelLose: () => play('levelLose', 115),
    campaignComplete: () => play('campaignComplete'),
    isEnabled: () => enabled,
    setEnabled,
    storyCue,openingTravel,
    routeRestored:()=>play('routeRestored'),
    mixStatus:()=>{pruneVoices();return {oneShots:oneShots.map(a=>({src:a.src,volume:a.volume})),move:activeMove&&!activeMove.paused?activeMove.volume:0,story:storyVoices.size}},
    endStory:()=>{cinematicCue=null;openingStep=null;openingPhases.clear();lastOpeningArrival=null;stopStoryVoices()},
    stopAll: stopEverything
  };
})();
