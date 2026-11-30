'use strict';
const fs=require('node:fs'),path=require('node:path');
const out=path.join(__dirname,'../test-artifacts/study23');fs.mkdirSync(out,{recursive:true});
const {withGame,startPuzzle,assert}=require('./economy-fixture.cjs');
(async()=>{
 for(const viewport of [{width:320,height:568},{width:360,height:800},{width:390,height:844},{width:430,height:932},{width:844,height:390}]){
  await withGame(async({page,context,url})=>{
   for(const text of ['normal','large']){
    await page.evaluate(text=>LatchlingsPrefs.set('textSize',text),text);
    let first;
    for(const level of [1,20,101,366]){
     await startPuzzle(page,level);
     const g=await page.evaluate(()=>{const box=s=>document.querySelector(s).getBoundingClientRect().toJSON();return {board:box('#board'),rail:box('#storyRailSlot'),reset:box('#resetLevelBtn'),hint:box('#hintBtn'),pad:box('.dpad'),controls:box('.controls'),targets:[...document.querySelectorAll('.dpad-hit,#cycleLatchlingBtn')].map(e=>e.getBoundingClientRect().toJSON()),tip:getComputedStyle(document.querySelector('#mechanicNote')).display}});
     assert.equal(g.tip,'none');assert(g.reset.right+4<=g.pad.left&&g.pad.right+4<=g.hint.left,JSON.stringify(g));
     assert(Math.abs((g.reset.top+g.reset.bottom-g.pad.top-g.pad.bottom)/2)<1&&Math.abs((g.hint.top+g.hint.bottom-g.pad.top-g.pad.bottom)/2)<1);
     for(const b of [g.board,g.reset,g.hint,...g.targets])assert(b.left>=0&&b.top>=0&&b.right<=viewport.width+1&&b.bottom<=viewport.height+1&&b.width>=44&&b.height>=44,JSON.stringify(g));
     const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
     assert(!overlap(g.board,g.controls)&&!overlap(g.board,g.rail));
     for(let i=0;i<g.targets.length;i++)for(let j=i+1;j<g.targets.length;j++){const a=g.targets[i],b=g.targets[j];assert(Math.min(a.right,b.right)-Math.max(a.left,b.left)<.1||Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)<.1,'overlapping hit targets '+JSON.stringify(g));}
     if(level===20)await page.screenshot({path:path.join(out,viewport.width+'x'+viewport.height+'-'+text+'-level20.png')});
     const stable=[g.board.x,g.board.y,g.board.width,g.pad.x,g.pad.y,g.pad.width];
     if(first)stable.forEach((x,i)=>assert(Math.abs(x-first[i])<1,'level-dependent geometry'));else first=stable;
    }
   }
   await page.evaluate(()=>screen('home'));
   const home=page.frameLocator('#homeTitleFrame');await home.locator('[data-modeled-resident]').first().waitFor({state:'attached'});
   const glow=await home.locator('#c2 [data-modeled-resident]').evaluateAll(els=>els.map(el=>{el.classList.add(el.classList.contains('child')?'behavior-active':'work-active');return {filter:getComputedStyle(el).filter,before:getComputedStyle(el,'::before').content}}));
   assert.equal(glow.length,5);assert(glow.every(x=>x.filter==='none'&&x.before==='none'),JSON.stringify(glow));
   const loop=await page.evaluate(()=>{const rate=1000,a=new Float32Array(6000);for(let i=1000;i<5000;i++)a[i]=.2*Math.sin(i*.08);const p=LatchlingsAmbience.loopPCM([a],rate);return{start:p.start,end:p.end,fade:p.fade,length:p.length,maxGain:Math.max(...Object.values(LatchlingsAmbience.profiles).flatMap(v=>v.map(x=>x[1])))}});
   assert(loop.start>=960&&loop.end<=5040&&loop.fade===250&&loop.length<4100&&loop.maxGain<=.0264);
   if(viewport.width===390){
    const desktop=await context.newPage();await desktop.setViewportSize({width:1440,height:1000});await desktop.goto(url+'/');
    const host=desktop.locator('#phoneGameFrame');await host.waitFor({state:'attached'});
    const frame=await (await host.elementHandle()).contentFrame();await frame.waitForFunction(()=>window.LatchlingsEconomy&&typeof LEVELS!=='undefined');await frame.evaluate(()=>LatchlingsEconomy.ready);
    assert.deepEqual(await frame.evaluate(()=>[innerWidth,innerHeight]),[390,844]);
    let first;
    for(const id of [1,20,366]){
      await startPuzzle(frame,id);
      const g=await frame.evaluate(()=>{const b=s=>document.querySelector(s).getBoundingClientRect().toJSON();return{pad:b('.dpad'),reset:b('#resetLevelBtn'),hint:b('#hintBtn'),board:b('#board'),tip:getComputedStyle(document.querySelector('#mechanicNote')).display}});
      assert.equal(g.tip,'none');assert(g.reset.right+4<=g.pad.left&&g.pad.right+4<=g.hint.left,JSON.stringify(g));
      const stable=[g.pad.x,g.pad.y,g.pad.width,g.board.x,g.board.y,g.board.width];if(first)stable.forEach((v,i)=>assert(Math.abs(v-first[i])<1));else first=stable;
      if(id===20)await desktop.screenshot({path:path.join(out,'desktop-preview-level20.png')});
    }
    await desktop.close();
   }
  },{viewport});
 }
 console.log('PASS static level geometry, non-overlapping controls, no route tip or home aura, 30% ambience and boundary trim');
})().catch(e=>{console.error(e);process.exitCode=1});
