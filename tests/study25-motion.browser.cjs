'use strict';
const {withGame,startPuzzle,controlMove,readWallet,assert}=require('./economy-fixture.cjs');
const fs=require('node:fs'),path=require('node:path');
const names=["sunpetal-meadows","lanternwood-grove","lodestone-caverns","masquerade-keep","prism-gardens","copperline-junction","stormswitch-foundry","aurora-crown"];
const root=path.resolve(__dirname,'..');
(async()=>{
 for(const n of names)for(const s of ['','-wide']){
  const src=fs.readFileSync(path.join(root,'vector-worlds',n+s+'-motion.svg'),'utf8');
  assert((src.match(/class="motion /g)||[]).length>=3);assert(!/<(?:image|foreignObject)\b|data:image/i.test(src));
 }
 await withGame(async({page,context,url})=>{
  for(let ch=1;ch<=8;ch++){
   await startPuzzle(page,ch===1?20:(ch-1)*50+1);
   const bg=await page.evaluate(async()=>{const src=getComputedStyle(document.querySelector('#game')).backgroundImage.match(/url\("([^"]+)"\)/)[1],image=new Image();image.src=src;await image.decode();return src});
   assert(bg.includes(names[ch-1]+'-motion.svg'));
   const art=await context.newPage();await art.goto(bg);
   const motion=await art.evaluate(()=>Array.from(document.querySelectorAll('.motion')).map(e=>({name:getComputedStyle(e).animationName,state:e.getAnimations()[0]?.playState})));
   assert(motion.length>=3&&motion.every(m=>m.name!=='none'&&m.state==='running'),JSON.stringify(motion));await art.close();
  }
  await startPuzzle(page,20);
  const p=page.locator('.latchling:not(.selected)').first();await p.waitFor();
  const before=await p.evaluate(e=>({rect:e.getBoundingClientRect().toJSON(),anim:getComputedStyle(e).animationName,sz:getComputedStyle(e).backgroundSize}));
  assert(before.anim.includes('latchlingArtBreath')&&before.anim.includes('latchlingArtBlink'));
  await page.waitForTimeout(950);
  const after=await p.evaluate(e=>({rect:e.getBoundingClientRect().toJSON(),sz:getComputedStyle(e).backgroundSize}));
  assert.deepEqual(after.rect,before.rect);assert.notEqual(after.sz,before.sz);
  assert((await page.locator('.latchling.selected').evaluate(e=>getComputedStyle(e).animationName)).includes('latchlingArtBreath'));
  const geometry=await page.evaluate(()=>{const b=s=>document.querySelector(s).getBoundingClientRect();const board=b('#board'),rail=b('#storyRailSlot'),controls=b('.controls'),note=b('#mechanicContext');return{center:Math.abs((board.top+board.bottom-rail.bottom-controls.top)/2),gap:note.top-board.bottom}});
  assert(geometry.center<5&&geometry.gap>=2,JSON.stringify(geometry));
  await page.evaluate(()=>LatchlingsPrefs.set('motion','reduced'));
  await page.waitForFunction(()=>document.documentElement.dataset.motion==='reduced'&&!getComputedStyle(document.querySelector('#game')).backgroundImage.includes('-motion.svg'));
  assert.equal(await p.evaluate(e=>getComputedStyle(e).animationName),'none');
  await page.evaluate(()=>LatchlingsPrefs.set('motion','system'));await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>matchMedia('(prefers-reduced-motion: reduce)').matches&&!getComputedStyle(document.querySelector('#game')).backgroundImage.includes('-motion.svg'));
  await page.emulateMedia({reducedMotion:'no-preference'});await startPuzzle(page,1);
  const beforeWallet=await readWallet(page),[pi,dir]=await page.evaluate(()=>LEVELS[0].solution[0]);await controlMove(page,pi,dir);assert.equal((await readWallet(page)).coins,beforeWallet.coins+30);
 },{reducedMotion:'no-preference'});
 await withGame(async({page})=>{await startPuzzle(page,351);assert(await page.evaluate(()=>getComputedStyle(document.querySelector('#game')).backgroundImage.includes('aurora-crown-wide-motion.svg')))}, {viewport:{width:844,height:390},reducedMotion:'no-preference'});
 console.log('PASS actual SVG animations, static reduced motion, unchanged piece hitbox, centered board, real D-pad clear');
})().catch(e=>{console.error(e);process.exitCode=1});
