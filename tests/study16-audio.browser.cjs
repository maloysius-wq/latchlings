'use strict';
const assert=require('node:assert/strict'),{withGame}=require('./economy-fixture.cjs');
(async()=>withGame(async({context,url,page})=>{
 // First verify native browser media loading and playback using real recorded files.
 await page.evaluate(()=>LatchlingsMusic.setEnabled(true));
 await page.frameLocator('#homeTitleFrame').locator('#c2 .play').click();
 await page.waitForFunction(()=>{const s=LatchlingsMusic.status();return s.unlocked&&!s.paused&&s.currentKey==='1'&&s.switchingTo===null},undefined,{timeout:15000});
 const media=await page.evaluate(async()=>{const files=['assets/music/chapter-1-peaceful-days.mp3','assets/music/chapter-5-gem-popper.mp3','assets/music/chapter-6-cozy-puzzle.mp3','assets/music/chapter-8-vaporware.mp3','assets/sfx/screen-swipe.wav','assets/sfx/stop-soft.wav','assets/sfx/ui-open.wav','assets/sfx/ui-confirm.wav','assets/sfx/capture.wav','assets/sfx/switch.wav'];return Promise.all(files.map(src=>new Promise((resolve,reject)=>{const a=new Audio();let timer=setTimeout(()=>reject(Error('media decode timeout: '+src)),10000);a.onloadeddata=()=>{clearTimeout(timer);resolve({src,duration:a.duration,ready:a.readyState});a.src=''};a.onerror=()=>{clearTimeout(timer);reject(Error('media failed: '+src))};a.preload='auto';a.src=src;a.load()})))});
 assert(media.every(a=>a.duration>0&&a.ready>=2));
 await page.evaluate(()=>LatchlingsMusic.setEnabled(false));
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
 await testPage.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));audioTrace.length=0;LatchlingsSFX.setEnabled(true);LatchlingsSFX.storyCue('opening','opening-continuous',4,0);LatchlingsMusic.setCinematic('old-maps')});
 assert((await state()).paused);assert.equal(await testPage.evaluate(()=>audioTrace.filter(x=>x[0]==='play').length),0);
 await testPage.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'))});
 await testPage.waitForFunction(()=>LatchlingsMusic.status().currentKey==='6'&&LatchlingsMusic.status().switchingTo===null);
 await testPage.evaluate(()=>{LatchlingsMusic.setCinematic('opening');LatchlingsMusic.setEnabled(false)});
 await testPage.waitForTimeout(500);
 assert((await state()).paused);assert.equal((await state()).volume,0);assert.equal((await state()).switchingTo,null);
 await testPage.evaluate(()=>{LatchlingsSFX.setEnabled(true);audioTrace.length=0;LatchlingsSFX.storyCue('opening','opening-continuous',15,0);LatchlingsSFX.storyCue('opening','opening-continuous',15,0)});
 assert.equal(await testPage.evaluate(()=>audioTrace.filter(x=>x[0]==='play'&&x[1].includes('screen-swipe.wav')).length),1);
 await testPage.evaluate(()=>{LatchlingsSFX.endStory();LatchlingsSFX.setEnabled(false);audioTrace.length=0;LatchlingsSFX.storyCue('opening','opening-continuous',16,0)});
 assert.equal(await testPage.evaluate(()=>audioTrace.filter(x=>x[0]==='play').length),0);
 await testPage.reload();await testPage.waitForFunction(()=>window.LatchlingsMusic?.status);
 assert.equal(await testPage.evaluate(()=>LatchlingsMusic.isEnabled()),false);assert.equal(await testPage.evaluate(()=>LatchlingsSFX.isEnabled()),false);
 await testPage.close();
 console.log('PASS native media decode and iframe gesture playback, muted startup, rapid transition cancellation, return-to-current fade, background suspension, mute during transition, semantic cue dedup and persisted preferences');
}))().catch(e=>{console.error(e);process.exitCode=1});
