'use strict';
const assert=require('node:assert/strict'),{withGame}=require('./economy-fixture.cjs');
(async()=>withGame(async({context,url,page})=>{
 // Instrument only the test browser's media API. All production assets/logic remain unchanged.
 const testPage=await context.newPage();
 await testPage.addInitScript(()=>{
  window.audioTrace=[];
  window.Audio=class {
   constructor(src=''){this.src=src;this.volume=0;this.currentTime=0;this.paused=true}
   play(){this.paused=false;audioTrace.push(['play',this.src,this.volume]);return Promise.resolve()}
   pause(){this.paused=true;audioTrace.push(['pause',this.src,this.volume])}
  };
 });
 await testPage.goto(url+'/');await testPage.waitForFunction(()=>window.LatchlingsMusic?.status&&window.LatchlingsSFX?.storyCue);
 const state=()=>testPage.evaluate(()=>LatchlingsMusic.status());
 await testPage.evaluate(()=>{LatchlingsMusic.setEnabled(false);LatchlingsSFX.setEnabled(false)});
 await testPage.frameLocator('#homeTitleFrame').locator('#c2 .play').click();
 await testPage.waitForFunction(()=>LatchlingsMusic.status().unlocked);
 assert.equal(await testPage.evaluate(()=>audioTrace.filter(x=>x[0]==='play').length),0,'muted first home gesture must not prime audio');
 await testPage.evaluate(()=>{LatchlingsCinematics.finish(true);LatchlingsMusic.setEnabled(true);LatchlingsMusic.setCinematic('opening')});
 await testPage.waitForFunction(()=>LatchlingsMusic.status().currentKey==='1'&&LatchlingsMusic.status().switchingTo===null);
 await testPage.evaluate(()=>{LatchlingsMusic.setCinematic('across-drift');LatchlingsMusic.setCinematic('old-maps');LatchlingsMusic.setCinematic('homeward')});
 await testPage.waitForFunction(()=>LatchlingsMusic.status().currentKey==='8'&&LatchlingsMusic.status().switchingTo===null);
 assert.equal((await state()).volume,.24);
 await testPage.evaluate(()=>{LatchlingsMusic.setCinematic('opening');LatchlingsMusic.setCinematic('homeward')});
 await testPage.waitForFunction(()=>LatchlingsMusic.status().switchingTo===null);
 assert.equal((await state()).currentKey,'8');assert.equal((await state()).volume,.24);
 await testPage.evaluate(()=>{LatchlingsMusic.setCinematic('old-maps');LatchlingsMusic.setEnabled(false)});
 await testPage.waitForTimeout(500);
 assert((await state()).paused);assert.equal((await state()).volume,0);assert.equal((await state()).switchingTo,null);
 await testPage.evaluate(()=>{LatchlingsSFX.setEnabled(true);audioTrace.length=0;LatchlingsSFX.storyCue('opening','opening-continuous',15,0);LatchlingsSFX.storyCue('opening','opening-continuous',15,0)});
 assert.equal(await testPage.evaluate(()=>audioTrace.filter(x=>x[0]==='play'&&x[1].includes('screen-swipe.wav')).length),1);
 await testPage.evaluate(()=>{LatchlingsSFX.endStory();LatchlingsSFX.setEnabled(false);audioTrace.length=0;LatchlingsSFX.storyCue('opening','opening-continuous',16,0)});
 assert.equal(await testPage.evaluate(()=>audioTrace.filter(x=>x[0]==='play').length),0);
 await testPage.reload();await testPage.waitForFunction(()=>window.LatchlingsMusic?.status);
 assert.equal(await testPage.evaluate(()=>LatchlingsMusic.isEnabled()),false);assert.equal(await testPage.evaluate(()=>LatchlingsSFX.isEnabled()),false);
 await testPage.close();
 console.log('PASS muted iframe gesture, rapid transition cancellation, return-to-current fade, mute during transition, semantic cue dedup and persisted preferences');
}))().catch(e=>{console.error(e);process.exitCode=1});
