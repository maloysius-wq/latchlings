'use strict';
const assert=require('node:assert/strict'),{withGame}=require('./economy-fixture.cjs');
(async()=>{for(const reducedMotion of ['no-preference','reduce'])await withGame(async({context,url})=>{
 const page=await context.newPage();await page.addInitScript(()=>{window.soundTrace=[];window.Audio=class{constructor(src=''){this.src=src;this.paused=true;this.volume=0;this.currentTime=0}canPlayType(){return 'probably'}play(){this.paused=false;soundTrace.push({file:this.src.split('/').pop(),time:performance.now(),step:Number(document.querySelector('.cin-opening-continuous')?.dataset.step)||0});return Promise.resolve()}pause(){this.paused=true}}});
 await page.goto(url+'/');await page.waitForFunction(()=>window.LatchlingsSFX?.openingTravel&&window.LatchlingsCinematics);
 await page.evaluate(()=>{LatchlingsMusic.setEnabled(false);LatchlingsSFX.setEnabled(true);LatchlingsCinematics.show('opening',{markSeen:false})});
 const root=page.locator('.cin-opening-continuous');await root.locator('.opening-home-reference').waitFor();await page.waitForFunction(()=>document.querySelector('.cin-opening-continuous')?.dataset.geometryReady==='true');
 const count=async(file,step)=>page.evaluate(([file,step])=>soundTrace.filter(e=>e.file===file&&e.step===step).length,[file,step]);
 for(let step=2;step<=16;step++){
  await page.locator('#cinematicNext').click();await page.waitForFunction(n=>Number(document.querySelector('.cin-opening-continuous')?.dataset.step)===n,step);
  if(step===4||step===6||step===7||step===16){
   const file=step===16?'waykeeper-answer.wav':'stop-soft.wav';
   if(reducedMotion==='no-preference'){assert.equal(await count(file,step),0,'arrival must not play before flight ends');if(step===4){await page.setViewportSize({width:412,height:844});await page.waitForTimeout(120);await page.setViewportSize({width:390,height:844})}}
   try{await page.waitForFunction(([f,n])=>soundTrace.some(e=>e.file===f&&e.step===n),[file,step],{timeout:6000})}catch(e){console.error('arrival diagnostic',reducedMotion,step,await page.evaluate(()=>({trace:soundTrace,arrived:document.querySelector('.cin-opening-continuous')?.dataset.flightArrived,animations:document.querySelector('.cin-opening-continuous')?.getAnimations({subtree:true}).map(a=>({state:a.playState,time:a.currentTime}))})));throw e}
   assert.equal(await count(file,step),1,'one arrival per flight');
   if(reducedMotion==='no-preference'&&step!==16)assert.equal(await count('screen-swipe.wav',step),1,'one departure per flight');
  }
  if(step===5)assert.equal(await count('stop-soft.wav',5),0,'no duplicate basket arrival');
 }
 await page.evaluate(()=>LatchlingsCinematics.finish(true));await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>LatchlingsSFX.mixStatus().story),0);
 await page.evaluate(()=>{LatchlingsSFX.stopAll();for(let i=0;i<8;i++){LatchlingsSFX.uiConfirm();LatchlingsSFX.routeRestored();LatchlingsSFX.campaignComplete()}});
 const mix=await page.evaluate(()=>LatchlingsSFX.mixStatus());assert(mix.oneShots.reduce((n,x)=>n+x.volume,0)<=.340001);await page.close();
 },{reducedMotion});console.log('PASS actual Opening animation-linked departure/arrival, resize dedup, reduced motion, no duplicate basket stop, exit cleanup, lower voice budget')})().catch(e=>{console.error(e);process.exitCode=1});
