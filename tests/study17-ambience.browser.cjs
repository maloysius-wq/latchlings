'use strict';
const assert=require('node:assert/strict'),{withGame}=require('./economy-fixture.cjs');
(async()=>withGame(async({page,context,url})=>{
 await page.evaluate(()=>LatchlingsSFX.setEnabled(true));
 await page.frameLocator('#homeTitleFrame').locator('#c2 .play').click();
 await page.waitForFunction(()=>{const a=LatchlingsAmbience.status();return a.unlocked&&a.voices.every(v=>!v.paused&&v.gain>0)},undefined,{timeout:15000});
 const loops=await page.evaluate(()=>LatchlingsAmbience.status().voices.map(v=>v.loop));assert(loops.every(l=>l&&!l.fallback&&l.fade>0&&l.duration<l.originalDuration),'native layers must use processed boundary-crossfaded loops');
 const media=await page.evaluate(async()=>Promise.all(Object.values(LatchlingsAmbiencePack).flatMap(a=>[a.ogg,a.mp3]).map(src=>new Promise((resolve,reject)=>{const a=new Audio(),timer=setTimeout(()=>reject(Error('decode '+src)),12000);a.onloadeddata=()=>{clearTimeout(timer);resolve(a.duration);a.src=''};a.onerror=()=>{clearTimeout(timer);reject(Error('media '+src))};a.src=src;a.load()}))));
 assert.equal(media.length,14);assert(media.every(n=>n>15&&n<90));
 await page.evaluate(()=>LatchlingsSFX.setEnabled(false));
 assert((await page.evaluate(()=>LatchlingsAmbience.status())).voices.every(v=>v.paused&&v.gain===0));
 const t=await context.newPage();await t.addInitScript(()=>{window.ambienceTrace=[];window.Audio=class{constructor(src=''){this.src=src;this.paused=true;this.volume=0}canPlayType(){return 'probably'}play(){this.paused=false;ambienceTrace.push(['play',this.src]);return Promise.resolve()}pause(){this.paused=true}}});
 await t.goto(url+'/');await t.waitForFunction(()=>window.LatchlingsAmbience);
 await t.evaluate(()=>{LatchlingsMusic.setEnabled(false);LatchlingsSFX.setEnabled(true)});
 await t.frameLocator('#homeTitleFrame').locator('#c2 .play').click();
 await t.waitForFunction(()=>LatchlingsAmbience.status().voices.every(v=>!v.paused&&v.gain>0));
 const settle=async(key)=>t.waitForFunction(key=>{const a=LatchlingsAmbience.status(),p=LatchlingsAmbience.profiles[key];return a.profile===key&&a.voices.every((v,i)=>v.key===p[i][0]&&Math.abs(v.gain-p[i][1])<.001&&!v.paused)},key);
 for(const [id,visual,n,key] of [['opening','opening-continuous',15,'call'],['across-drift','porch',0,'5'],['old-maps','automation',0,'maps'],['homeward','homeward-network',0,'reunion']]){
 await t.evaluate(([id,v,n])=>LatchlingsAmbience.scene(id,v,n),[id,visual,n]);await settle(key)}
 await t.evaluate(()=>LatchlingsAmbience.duck(800));await t.waitForFunction(()=>LatchlingsAmbience.status().voices[0].gain<LatchlingsAmbience.profiles.reunion[0][1]*.7);await settle('reunion');
 await t.evaluate(()=>{LatchlingsAmbience.scene('opening','opening-continuous',1);LatchlingsAmbience.scene('old-maps','automation');LatchlingsAmbience.scene('homeward','homeward-network')});await settle('reunion');
 await t.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))});assert((await t.evaluate(()=>LatchlingsAmbience.status())).voices.every(v=>v.paused&&v.gain===0));
 await t.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'))});await settle('reunion');
 await t.evaluate(()=>{LatchlingsSFX.setEnabled(false);ambienceTrace.length=0;LatchlingsAmbience.scene('old-maps','automation')});await t.waitForTimeout(200);assert((await t.evaluate(()=>LatchlingsAmbience.status())).voices.every(v=>v.paused&&v.gain===0));assert.equal(await t.evaluate(()=>ambienceTrace.filter(x=>x[0]==='play').length),0);
 assert.equal(new Set(await t.evaluate(()=>Object.entries(LatchlingsAmbience.profiles).filter(([k])=>/^\d$/.test(k)).map(([,p])=>JSON.stringify(p)))).size,8);
 await t.close();console.log('PASS 14 native media formats, actual Home gesture, two-voice scene mixer, 8 unique regional profiles, duck recovery, mute, background suspend, rapid transitions');
}))().catch(e=>{console.error(e);process.exitCode=1});
