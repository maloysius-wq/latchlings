'use strict';
const {withGame,startPuzzle,assert}=require('./economy-fixture.cjs');
async function boardMotion(page,expected){
 await page.waitForFunction(expected=>{const el=document.querySelector('.latchling[data-art-v2]');return !!el&&getComputedStyle(el).animationName.includes('latchlingArtBreath')===expected},expected);
 const sample=await page.evaluate(async expected=>{const el=document.querySelector('.latchling[data-art-v2]'),before=el.getBoundingClientRect().toJSON(),animation=el.getAnimations().find(a=>a.animationName==='latchlingArtBreath');const t=animation?.currentTime;await new Promise(r=>setTimeout(r,240));return {before,after:el.getBoundingClientRect().toJSON(),time:t,end:animation?.currentTime,running:animation?.playState==='running',effective:document.documentElement.dataset.motionEffective,reduced:LatchlingsPrefs.reducedMotion()}},expected);
 assert.deepEqual(sample.before,sample.after);assert.equal(sample.reduced,!expected);assert.equal(sample.effective,expected?'full':'reduced');if(expected){assert(sample.running);assert(sample.end>sample.time)}else assert(!sample.running);
}
async function homeMotion(page,expected){
 await page.evaluate(()=>screen('home'));
 const frame=await (await page.locator('#homeTitleFrame').elementHandle()).contentFrame();
 await frame.waitForFunction(expected=>window.LatchlingsMotionPolicy&&document.documentElement.dataset.motionEffective===(expected?'full':'reduced'),expected);
 await frame.waitForFunction(expected=>{const e=document.querySelector('#c2 .story-distant-islands .d1');return e&&getComputedStyle(e).animationName.includes('cottageIslandDrift')===expected},expected);
 const started=await frame.evaluate(async expected=>{const e=document.querySelector('#c2 .story-distant-islands .d1'),a=e.getAnimations()[0],before=a?.currentTime;await new Promise(r=>setTimeout(r,240));return {moves:!!a&&a.currentTime>before,reduced:LatchlingsMotionPolicy.reduced(),scene:document.documentElement.dataset.sceneActive}},expected);
 assert.equal(started.moves,expected);assert.equal(started.reduced,!expected);assert.equal(started.scene,'true');
}
(async()=>{await withGame(async({page,context})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await homeMotion(page,true);await startPuzzle(page,20);await boardMotion(page,true);
 await page.emulateMedia({reducedMotion:'reduce'});await boardMotion(page,false);await homeMotion(page,false);
 await page.evaluate(()=>settingsModal());assert.equal(await page.locator('#motionToggleBtn').textContent(),'Motion: System (Reduced)');await page.locator('#motionToggleBtn').click();assert.equal(await page.locator('#motionToggleBtn').textContent(),'Motion: Full');await page.locator('#settingsClose').click();
 await homeMotion(page,true);await startPuzzle(page,20);await boardMotion(page,true);
 assert(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),'Do not alter browser preference');
 // Verify each actually selected SVG image document independently under browser reduce.
 const names=["sunpetal-meadows","lanternwood-grove","lodestone-caverns","masquerade-keep","prism-gardens","copperline-junction","stormswitch-foundry","aurora-crown"];
 const art=await context.newPage();await art.emulateMedia({reducedMotion:'reduce'});
 for(let ch=1;ch<=8;ch++){
  await startPuzzle(page,ch===1?20:(ch-1)*50+1);
  const urls=await page.evaluate(()=>{const s=getComputedStyle(document.querySelector('#game'));return ['--vector-world','--vector-wide'].map(k=>{const v=s.getPropertyValue(k).trim();if(!v.startsWith('url('))throw Error(k+' '+v);return new URL(v.slice(4,-1).replace(/^['"]|['"]$/g,''),location.href).href})});
  for(const [i,url] of urls.entries()){
   assert(url.includes(names[ch-1]+(i?'-wide':'')+'-full-motion.svg'),url);
   await art.goto(url);
   assert(await art.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches));
   const moving=await art.evaluate(async()=>{const es=[...document.querySelectorAll('.motion')],animations=es.map(e=>e.getAnimations()[0]);const t=animations.map(a=>a?.currentTime);await new Promise(r=>setTimeout(r,100));return es.length>=3&&animations.every((a,i)=>a?.playState==='running'&&a.currentTime>t[i])});
   assert(moving,url+' must animate under explicit Full');
  }
 }
 await art.close();

 await page.reload();await page.waitForFunction(()=>window.LatchlingsPrefs?.get().motion==='full');await homeMotion(page,true);await startPuzzle(page,20);await boardMotion(page,true);
 await page.evaluate(()=>LatchlingsPrefs.set('motion','reduced'));await boardMotion(page,false);await homeMotion(page,false);
 await page.emulateMedia({reducedMotion:'no-preference'});await homeMotion(page,false);await startPuzzle(page,20);await boardMotion(page,false);
 await page.evaluate(()=>LatchlingsPrefs.set('motion','system'));await boardMotion(page,true);await homeMotion(page,true);
 await page.evaluate(()=>settingsModal());assert.equal(await page.locator('#motionToggleBtn').textContent(),'Motion: System (Full)');await page.locator('#settingsClose').click();
 assert.deepEqual(errors,[]);
 },{reducedMotion:'no-preference'});console.log('PASS native System media changes, Full override despite browser reduce, actual advancing Home/board and all sixteen Full SVG animations, reduced mode and persisted selection')})().catch(e=>{console.error(e);process.exitCode=1});
