'use strict';
(function(){
 // Only local prerecorded files in the verified manifest can play. At most two
 // looping media elements exist; changing a layer fades it out before replacement.
 const pack=window.LatchlingsAmbiencePack||{};
 const profiles=Object.freeze({
  home:[['birds',0.0264],['brook',0.0126]],
  1:[['birds',0.0216],['brook',0.0141]],
  2:[['crickets',0.0186],['birds',0.0090]],
  3:[['brook',0.0195],['hearth',0.0060]],
  4:[['hearth',0.0150],['crickets',0.0105]],
  5:[['brook',0.0225],['birds',0.0075]],
  6:[['workroom',0.0240],['hearth',0.0066]],
  7:[['storm',0.0204],['workroom',0.0105]],
  8:[['rain',0.0180],['crickets',0.0078]],
  call:[['birds',0.0108],['rain',0.0075]],
  maps:[['workroom',0.0135],['hearth',0.0090]],
  reunion:[['birds',0.0234],['brook',0.0126]]
 });
 // Decode local recordings once per active layer. Trim only quiet leading/trailing
 // windows relative to the recording's own active RMS, then overlap the two ends.
 // WAV avoids MP3 encoder padding; HTML media lifecycle and two-slot limit stay intact.
 function loopPCM(channels,rate){
  const n=channels[0].length,w=Math.max(1,Math.round(rate*.02)),rms=[];
  for(let i=0;i<n;i+=w){let sum=0,count=0;for(const c of channels)for(let j=i;j<Math.min(n,i+w);j++){sum+=c[j]*c[j];count++}rms.push(Math.sqrt(sum/Math.max(1,count)))}
  const sorted=rms.slice().sort((a,b)=>a-b),ref=sorted[Math.floor(sorted.length*.9)]||0;
  const threshold=Math.max(1e-6,ref*.025);let lo=0,hi=rms.length-1;
  while(lo<hi&&rms[lo]<threshold)lo++;
  while(hi>lo&&rms[hi]<threshold)hi--;
  // Keep a short safety margin and never collapse a genuinely quiet recording.
  let start=Math.max(0,(lo-1)*w),end=Math.min(n,(hi+2)*w);
  if(end-start<rate*2){start=0;end=n}
  const fade=Math.min(Math.round(rate*.25),Math.floor((end-start)/4)),length=end-start-fade;
  const out=channels.map(c=>{const d=new Float32Array(length);
   for(let i=0;i<fade;i++){const t=fade===1?1:i/(fade-1),mix=(1-Math.cos(Math.PI*t))/2;d[i]=c[end-fade+i]*(1-mix)+c[start+i]*mix}
   d.set(c.subarray(start+fade,end-fade),fade);return d});
  return {channels:out,rate,start,end,fade,length,originalLength:n};
 }
 function waveBlob(pcm){
  const count=pcm.channels.length,bytes=pcm.length*count*2,b=new ArrayBuffer(44+bytes),v=new DataView(b);
  const tag=(off,s)=>{for(let i=0;i<s.length;i++)v.setUint8(off+i,s.charCodeAt(i))};
  tag(0,'RIFF');v.setUint32(4,36+bytes,true);tag(8,'WAVE');tag(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,count,true);v.setUint32(24,pcm.rate,true);v.setUint32(28,pcm.rate*count*2,true);v.setUint16(32,count*2,true);v.setUint16(34,16,true);tag(36,'data');v.setUint32(40,bytes,true);
  for(let i=0;i<pcm.length;i++)for(let c=0;c<count;c++){const s=Math.max(-1,Math.min(1,pcm.channels[c][i]));v.setInt16(44+2*(i*count+c),Math.round(s*(s<0?32768:32767)),true)}
  return new Blob([b],{type:'audio/wav'});
 }
 async function prepareLoop(src){
  const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error('Audio decoder unavailable');
  const response=await fetch(src);if(!response.ok)throw Error('Ambience fetch failed');
  const bytes=await response.arrayBuffer(),ctx=new C();
  try{const decoded=await ctx.decodeAudioData(bytes),pcm=loopPCM(Array.from({length:decoded.numberOfChannels},(_,i)=>decoded.getChannelData(i)),decoded.sampleRate);
   return {blob:waveBlob(pcm),details:{start:pcm.start/pcm.rate,end:pcm.end/pcm.rate,fade:pcm.fade/pcm.rate,duration:pcm.length/pcm.rate,originalDuration:pcm.originalLength/pcm.rate}}}
  finally{try{await ctx.close()}catch(_){}}
 }
 const slots=[0,1].map(()=>({audio:null,key:null,target:null,gain:0,starting:false,epoch:0,loading:false,generation:0,objectURL:null,loop:null}));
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
  if(s.key!==key){
   s.epoch++;s.starting=false;a.pause();a.volume=0;s.gain=0;s.key=key;s.loop=null;const generation=++s.generation;
   if(s.objectURL){URL.revokeObjectURL(s.objectURL);s.objectURL=null}
   const ogg=typeof a.canPlayType==='function'&&a.canPlayType('audio/ogg; codecs="vorbis"'),src=ogg?entry.ogg:entry.mp3;
   if(typeof HTMLMediaElement!=='undefined'&&a instanceof HTMLMediaElement&&(window.AudioContext||window.webkitAudioContext)){
    s.loading=true;a.removeAttribute('src');a.load();
    prepareLoop(src).then(result=>{if(generation!==s.generation)return;s.objectURL=URL.createObjectURL(result.blob);s.loop=result.details;a.src=s.objectURL}).catch(()=>{if(generation===s.generation){s.loop={fallback:true};a.src=src}}).finally(()=>{if(generation!==s.generation)return;s.loading=false;if(allowed()&&s.target?.[0]===key){ensure(s,key);request()}});
   }else{s.loading=false;a.src=src}
  }
  if(s.loading||s.starting||!a.paused)return;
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
    s.audio.volume=Math.max(0,Math.min(.027,s.gain));if(s.gain!==goal)moving=true;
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
 window.LatchlingsAmbience=Object.freeze({sync,scene,duck,status:()=>({unlocked,profile:lastProfile,voices:slots.map(s=>({key:s.key,gain:s.gain,paused:!s.audio||s.audio.paused,starting:s.starting,loading:s.loading,loop:s.loop})),ducked:performance.now()<duckUntil}),profiles,loopPCM});
})();
