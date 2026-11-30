'use strict';
(function(){
 // Only local prerecorded files in the verified manifest can play. At most two
 // looping media elements exist; changing a layer fades it out before replacement.
 const pack=window.LatchlingsAmbiencePack||{};
 const profiles=Object.freeze({
  home:[['birds',.065],['brook',.025]],
  1:[['birds',.048],['brook',.036]],
  2:[['crickets',.044],['birds',.020]],
  3:[['brook',.052],['hearth',.016]],
  4:[['hearth',.045],['crickets',.022]],
  5:[['brook',.055],['birds',.014]],
  6:[['workroom',.058],['hearth',.019]],
  7:[['storm',.053],['workroom',.022]],
  8:[['rain',.040],['crickets',.014]],
  call:[['birds',.025],['rain',.018]],
  maps:[['workroom',.030],['hearth',.026]],
  reunion:[['birds',.058],['brook',.030]]
 });
 const slots=[0,1].map(()=>({audio:null,key:null,target:null,gain:0,starting:false,epoch:0}));
 let unlocked=false,cinematic=null,visual=null,step=0,frame=0,duckUntil=0,duckTimer=0,lastProfile=null,lastTick=0;
 const allowed=()=>unlocked&&!document.hidden&&window.LatchlingsSFX?.isEnabled()===true;
 function profile(){
  if(cinematic==='opening')return step>=12&&step<=16?'call':'home';
  if(cinematic==='across-drift')return '5';
  if(cinematic==='old-maps')return 'maps';
  if(cinematic==='homeward')return visual==='homeward-network'?'reunion':'8';
  const screen=document.body.dataset.screen;
  if(screen==='game'){const n=Number(document.querySelector('#levelTitle')?.textContent.match(/\d+/)?.[0]||1);return String(Math.max(1,Math.min(8,Math.ceil(n/50))))}
  if(screen==='home'||screen==='complete')return 'home';
  return null;
 }
 function stopSlot(s){s.epoch++;s.starting=false;if(s.audio){s.audio.pause();s.audio.volume=0}s.gain=0}
 function suspend(){if(frame)cancelAnimationFrame(frame);frame=0;lastTick=0;clearTimeout(duckTimer);duckTimer=0;duckUntil=0;slots.forEach(stopSlot);lastProfile=null}
 function request(){if(!frame)frame=requestAnimationFrame(tick)}
 function ensure(s,key){
  const entry=pack[key];if(!entry)return;
  if(!s.audio){s.audio=new Audio();s.audio.loop=true;s.audio.preload='auto';s.audio.volume=0}
  const a=s.audio;
  if(s.key!==key){s.epoch++;s.starting=false;a.pause();a.volume=0;s.gain=0;s.key=key;const ogg=typeof a.canPlayType==='function'&&a.canPlayType('audio/ogg; codecs="vorbis"');a.src=ogg?entry.ogg:entry.mp3}
  if(s.starting||!a.paused)return;
  const epoch=++s.epoch;s.starting=true;
  try{Promise.resolve(a.play()).then(()=>{if(epoch!==s.epoch)return;s.starting=false;if(!allowed()||s.target?.[0]!==key){a.pause();a.volume=0;s.gain=0}request()}).catch(()=>{if(epoch===s.epoch)s.starting=false})}catch(_){s.starting=false}
 }
 function sync(){
  if(!allowed()){suspend();return}
  const key=profile(),desired=profiles[key]||[];lastProfile=key;
  for(let i=0;i<slots.length;i++){
   const s=slots[i];s.target=desired[i]||null;
   if(s.target&&(!s.key||s.key===s.target[0])&&s.gain===0)ensure(s,s.target[0]);
  }
  request();
 }
 function tick(now){
  frame=0;if(!allowed()){suspend();return}
  const dt=lastTick?Math.min(100,Math.max(8,now-lastTick)):16;lastTick=now;let moving=false;
  const factor=now<duckUntil ? .48 : 1;
  for(const s of slots){
   const target=s.target;
   if(!target||s.key!==target[0]){
    s.gain=Math.max(0,s.gain-dt*.00016);if(s.audio)s.audio.volume=s.gain;
    if(s.gain===0){if(s.audio&&!s.audio.paused)stopSlot(s);if(target)ensure(s,target[0]);}
    if(s.gain>0)moving=true;
   }else if(s.audio&&!s.audio.paused&&!s.starting){
    const goal=target[1]*factor,delta=dt*.00010;
    s.gain=Math.abs(s.gain-goal)<=delta?goal:s.gain+Math.sign(goal-s.gain)*delta;
    s.audio.volume=Math.max(0,Math.min(.09,s.gain));if(s.gain!==goal)moving=true;
   }
  }
  if(moving)request();else lastTick=0;
 }
 function gesture(){unlocked=true;sync()}
 function scene(id,v,n=0){cinematic=id||null;visual=v||null;step=n;sync()}
 function duck(ms=350){if(!allowed())return;duckUntil=Math.max(duckUntil,performance.now()+ms);clearTimeout(duckTimer);duckTimer=setTimeout(()=>{duckTimer=0;request()},Math.max(0,duckUntil-performance.now())+10);request()}
 const bound=new WeakSet();
 function bindHome(){try{const doc=document.getElementById('homeTitleFrame')?.contentDocument;if(!doc||bound.has(doc))return;bound.add(doc);doc.addEventListener('pointerdown',gesture,{passive:true});doc.addEventListener('keydown',gesture,{passive:true})}catch(_){}}
 document.addEventListener('pointerdown',gesture,{passive:true});document.addEventListener('keydown',gesture,{passive:true});document.getElementById('homeTitleFrame')?.addEventListener('load',bindHome);bindHome();
 document.addEventListener('visibilitychange',()=>document.hidden?suspend():sync());
 const observer=new MutationObserver(()=>sync());observer.observe(document.body,{attributes:true,attributeFilter:['data-screen']});
 const title=document.getElementById('levelTitle');if(title)observer.observe(title,{childList:true,characterData:true,subtree:true});
 window.LatchlingsAmbience=Object.freeze({sync,scene,duck,status:()=>({unlocked,profile:lastProfile,voices:slots.map(s=>({key:s.key,gain:s.gain,paused:!s.audio||s.audio.paused,starting:s.starting})),ducked:performance.now()<duckUntil}),profiles});
})();
