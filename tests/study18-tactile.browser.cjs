'use strict';
const assert=require('node:assert/strict'),{withGame,startPuzzle}=require('./economy-fixture.cjs');
(async()=>withGame(async({page,context,url})=>{
 // Native media and real production region selection, not only configuration keys.
 await page.evaluate(()=>{LatchlingsMusic.setEnabled(false);LatchlingsSFX.setEnabled(true)});
 await page.frameLocator('#homeTitleFrame').locator('#c2 .play').click();
 await page.waitForFunction(()=>LatchlingsAmbience.status().unlocked);
 const clips=['ceramic-seat','waykeeper-dial','waykeeper-answer','map-paper','route-restored'];
 const durations=await page.evaluate(clips=>Promise.all(clips.map(k=>new Promise((resolve,reject)=>{const a=new Audio(),timer=setTimeout(()=>reject(Error(k)),10000);a.onloadeddata=()=>{clearTimeout(timer);resolve(a.duration);a.src=''};a.onerror=()=>{clearTimeout(timer);reject(Error(k))};a.src='assets/sfx/'+k+'.wav';a.load()}))),clips);assert(durations.every(d=>d>0&&d<6));
 await page.evaluate(()=>{progress={unlocked:400,stars:{}}});
 for(let ch=1;ch<=8;ch++){
  await startPuzzle(page,(ch-1)*50+1);
  await page.waitForFunction(ch=>{const a=LatchlingsAmbience.status(),p=LatchlingsAmbience.profiles[String(ch)];return a.profile===String(ch)&&a.voices.every((v,i)=>v.key===p[i][0]&&!v.paused&&Math.abs(v.gain-p[i][1])<.001)},ch,{timeout:15000});
  assert((await page.evaluate(()=>LatchlingsAmbience.status().voices)).every(v=>v.loop&&!v.loop.fallback&&v.loop.fade>0&&v.loop.duration<v.loop.originalDuration),'every native region layer must have processed loop boundaries');
 }
 await page.evaluate(()=>LatchlingsSFX.setEnabled(false));
 const t=await context.newPage();await t.addInitScript(()=>{window.trace=[];window.Audio=class{constructor(src=''){this.src=src;this.paused=true;this.volume=0;this.currentTime=0}canPlayType(){return 'probably'}play(){this.paused=false;trace.push(['play',this.src,this.volume]);return Promise.resolve()}pause(){this.paused=true;trace.push(['pause',this.src])}}});
 await t.goto(url+'/');await t.waitForFunction(()=>LatchlingsSFX?.mixStatus);
 await t.evaluate(()=>{LatchlingsMusic.setEnabled(false);LatchlingsSFX.setEnabled(true);trace.length=0;LatchlingsSFX.startMove(4);LatchlingsSFX.scheduleRouteEvents([{type:'switch',step:1},{type:'turn',step:2},{type:'switch',step:3}],4,true);LatchlingsSFX.endMove('rock',false)});
 const names=()=>t.evaluate(()=>trace.filter(x=>x[0]==='play').map(x=>x[1].split('/').pop()));
 assert.deepEqual(await names(),['move-medium.wav','switch.wav','turn.wav','stop-soft.wav']);
 await t.evaluate(()=>{LatchlingsSFX.stopAll();trace.length=0;LatchlingsSFX.startMove(2);LatchlingsSFX.endMove('nest',true)});
 assert.deepEqual(await names(),['move-short.wav','capture.wav','ceramic-seat.wav']);
 await t.evaluate(()=>{LatchlingsSFX.stopAll();trace.length=0;LatchlingsSFX.storyCue('opening','opening-continuous',13,0);LatchlingsSFX.storyCue('opening','opening-continuous',13,0);LatchlingsSFX.storyCue('opening','opening-continuous',16,0)});
 assert.deepEqual(await names(),['waykeeper-dial.wav','waykeeper-answer.wav']);assert(await t.evaluate(()=>trace.some(x=>x[0]==='pause'&&x[1].endsWith('waykeeper-dial.wav'))));
 await t.evaluate(()=>{LatchlingsSFX.endStory();trace.length=0;for(let i=0;i<12;i++){LatchlingsSFX.uiConfirm();LatchlingsSFX.routeRestored();LatchlingsSFX.campaignComplete()}});
 const mix=await t.evaluate(()=>LatchlingsSFX.mixStatus());assert(mix.oneShots.length<=4);assert(mix.oneShots.reduce((n,x)=>n+x.volume,0)<=.400001);
 await t.evaluate(()=>{LatchlingsSFX.stopAll();trace.length=0;LatchlingsSFX.scheduleRouteEvents([{type:'switch',step:4}],4);LatchlingsSFX.setEnabled(false)});await t.waitForTimeout(350);assert.deepEqual(await names(),[]);
 await t.close();console.log('PASS five native tactile recordings, actual eight region transitions, reduced-motion semantic cues, unified stop, capture accent, cinematic cleanup and one-shot mix budget');
}))().catch(e=>{console.error(e);process.exitCode=1});
