'use strict';
const {withGame,readWallet,controlMove,assert}=require('./economy-fixture.cjs');
const fs=require('node:fs'),path=require('node:path'),out=path.join(__dirname,'../test-artifacts/study28');fs.mkdirSync(out,{recursive:true});
(async()=>{
 for(const config of [{viewport:{width:390,height:844},reducedMotion:'no-preference'},{viewport:{width:320,height:568},reducedMotion:'reduce'},{viewport:{width:430,height:932},reducedMotion:'reduce'},{viewport:{width:844,height:390},reducedMotion:'reduce'}]){
  await withGame(async({page,context,url})=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));const before=await readWallet(page);
   await page.evaluate(()=>LatchlingsCinematics.show('opening',{directed:true,markSeen:false}));
   const ids=['world','breakfast','water','shortcut','clue','call','answer','model','demo','home'];
   let missVector;
   for(let i=0;i<ids.length;i++){
    await page.waitForFunction(id=>document.querySelector('#cinematicOverlay').dataset.directedShot===id,ids[i]);
    let initialDrift;
    if(i===0&&config.reducedMotion==='no-preference')initialDrift=await page.locator('#od-drifting-home').getAttribute('transform');
    await page.waitForFunction(()=>document.querySelector('.od-scene').dataset.settled==='true',null,{timeout:10000});
    if(i===0){
     const landing=await page.locator('.od-scene').evaluate(scene=>{const q=s=>scene.querySelector(s),xy=e=>{const p=new DOMPoint(0,0).matrixTransform(e.getCTM());return [p.x,p.y]},porch=q('#od-world-porch'),target=new DOMPoint(Number(porch.getAttribute('cx')),Number(porch.getAttribute('cy'))).matrixTransform(porch.getCTM()),flight=q('#od-flight-path'),end=flight.getPointAtLength(flight.getTotalLength()).matrixTransform(flight.getCTM());return {target:[target.x,target.y],end:[end.x,end.y],mover:xy(q('#od-mover')),drift:q('#od-drifting-home').getAttribute('transform')};});
     for(const point of [landing.end,landing.mover])point.forEach((v,j)=>assert(Math.abs(v-landing.target[j])<.1,'successful route must track actual moving porch'));
     if(initialDrift)assert.notEqual(initialDrift,landing.drift,'ordinary island drift must be visible in normal motion');
    }
    const state=await page.evaluate(async()=>{
     const q=s=>document.querySelector(s),rect=s=>q(s).getBoundingClientRect().toJSON(),scene=q('.od-scene'),imgs=[...scene.querySelectorAll('image')];
     const decoded=await Promise.all(imgs.map(async e=>{const img=new Image();img.src=e.getAttribute('href');await img.decode();return img.naturalWidth>0}));
     return {stage:rect('#cinematicStage'),copy:rect('.cinematic-copy'),footer:rect('.cinematic-footer'),next:rect('#cinematicNext'),skip:rect('#cinematicSkip'),label:q('#cinematicNext').textContent,decoded:decoded.every(Boolean),scene:rect('.od-scene'),arrived:scene.dataset.arrived,pieceTransform:q('#od-demo-piece')?.getAttribute('transform'),arrow:q('#od-demo-arrow')?.getAttribute('d'),arrowMarker:q('#od-demo-arrow')?.getAttribute('marker-end'),nestX:q('#od-demo-nest')?.getAttribute('x'),nestY:q('#od-demo-nest')?.getAttribute('y'),nestW:q('#od-demo-nest')?.getAttribute('width'),endpoint:q('#od-demo-piece')?.getAttribute('data-end'),origin:q('#od-demo-piece')?.getAttribute('data-origin'),level:window.LEVELS[0],landscape:innerWidth>innerHeight};
    });
    assert(await page.locator('#cinematicBeat').isVisible(),'shot-specific heading must be visible');
    assert(state.decoded);assert(state.next.height>=44&&state.skip.height>=44);assert(state.stage.height>=190,JSON.stringify(state));assert(state.footer.top>=state.stage.bottom-1);if(!state.landscape)assert(state.copy.top>=state.stage.bottom-1);else assert(state.copy.left>=state.stage.right-1);
    if(i>=1&&i<=3){
     const actors=await page.locator('.od-grounded-resident').evaluateAll(es=>es.map(e=>({name:e.dataset.name,pose:e.querySelector('.od-reaction').dataset.pose,foot:[Number(e.dataset.footX),Number(e.dataset.footY)],shadow:!!e.querySelector('ellipse')})));
     assert.deepEqual(actors.map(a=>a.name),i===1?['bramble']:i===2?['pippa']:['pip','tansy']);
     assert(actors.every(a=>a.pose==='settle'&&a.shadow&&a.foot.every(v=>v>0&&v<400)));
    }
    if(i>=1&&i<=4){
     const vectors=await page.locator('.od-scene').evaluate(scene=>{const groups=scene.querySelectorAll('.od-clue-row');return [...(groups.length?groups:[scene])].map(g=>{const a=g.querySelector('.od-target'),b=g.querySelector('.od-miss'),p=g.querySelector('.od-offset');const xy=e=>['cx','cy'].map(k=>Number(e.getAttribute(k)));const [x,y]=xy(a),[u,v]=xy(b),n=p.getAttribute('d').match(/[-\d.]+/g).map(Number);return {delta:[u-x,v-y],arrow:[n[2]-n[0],n[3]-n[1]]};});});
     if(!missVector)missVector=vectors[0].delta;
     assert.equal(vectors.length,i===4?3:1);
     for(const v of vectors){const expected=missVector.map(n=>n*(i===4?.95:1));v.delta.forEach((n,j)=>assert(Math.abs(n-expected[j])<.001));assert(v.arrow[0]>0&&v.arrow[1]>0);assert(Math.abs(v.arrow[0]*missVector[1]-v.arrow[1]*missVector[0])<.001,'comparison arrow must reflect actual miss direction');}
    }
    if(i===5)assert.equal(state.label,'Send the Call');if(i===6)assert.equal(state.label,'Answer');
    if(i===8){assert.equal(state.arrived,'true');assert.equal(state.arrowMarker,'url(#od-demo-arrowhead)');const arrow=state.arrow.match(/[-\d.]+/g).map(Number);assert.equal(arrow.length,4);assert.equal(arrow[0],arrow[2]);assert(arrow[1]>arrow[3],'Level 1 direction must point up toward the nest');assert.equal(state.endpoint,state.level.nests[0].join(','));assert.equal(state.origin,state.level.pieces[0].pos.join(','));const xy=state.pieceTransform.match(/translate\(([-\d.]+) ([-\d.]+)\)/).slice(1).map(Number);assert(Math.abs(xy[0]-Number(state.nestX)-Number(state.nestW)/2)<.01&&Math.abs(xy[1]-Number(state.nestY)-Number(state.nestW)/2)<.01);}
    await page.screenshot({path:path.join(out,config.viewport.width+'x'+config.viewport.height+'-'+String(i+1).padStart(2,'0')+'-'+ids[i]+'.png')});
    await page.locator('#cinematicNext').click();
   }
   assert.equal(await page.evaluate(()=>LatchlingsCinematics.active),null);const after=await readWallet(page);assert.equal(after.coins,before.coins);assert.equal(after.energy,before.energy);assert.deepEqual(after.attempt,before.attempt);assert.deepEqual(after.receipts,before.receipts);
   await page.evaluate(()=>LatchlingsCinematics.show('opening',{directed:true,markSeen:false}));await page.locator('#cinematicSkip').click();assert.equal(await page.evaluate(()=>LatchlingsCinematics.active),null);
   await page.evaluate(()=>{LatchlingsCinematics.show('opening',{directed:true,markSeen:false});for(let i=0;i<9;i++)LatchlingsCinematics.next();});assert.equal(await page.locator('#cinematicOverlay').getAttribute('data-directed-shot'),'home');await page.locator('#cinematicSkip').click();
   if(config.reducedMotion==='no-preference'){
    await page.evaluate(()=>LatchlingsCinematics.show('opening',{directed:true,markSeen:false}));
    await page.waitForFunction(()=>Number(document.querySelector('.od-scene')?.dataset.elapsed)>750);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(()=>document.querySelector('.od-scene')?.dataset.settled==='true');
    assert.equal(await page.evaluate(()=>LatchlingsSFX.mixStatus().story),0,'live motion preference must retire ongoing cinematic audio');
    await page.locator('#cinematicSkip').click();
    await page.emulateMedia({reducedMotion:'no-preference'});
   }
   if(config.viewport.width===320||config.viewport.width===390){
    const desktop=config.viewport.width===390?await context.newPage():null;
    let target=page;
    if(desktop){
     await desktop.setViewportSize({width:1440,height:1000});await desktop.goto(url+'/');
     const host=desktop.locator('#phoneGameFrame');await host.waitFor({state:'attached'});
     target=await (await host.elementHandle()).contentFrame();
     await target.waitForFunction(()=>window.LatchlingsCinematics&&window.LatchlingsEconomy&&typeof LatchlingsPrefs!=='undefined');
     await target.evaluate(()=>LatchlingsEconomy.ready);
     assert.deepEqual(await target.evaluate(()=>[innerWidth,innerHeight]),[390,844]);
    }
    const prior=await readWallet(target);
    await target.evaluate(()=>{LatchlingsPrefs.set('textSize','large');LatchlingsPrefs.set('motion','reduced');LatchlingsCinematics.show('opening',{directed:true,markSeen:false});});
    for(const id of ids){
     await target.waitForFunction(id=>document.querySelector('#cinematicOverlay').dataset.directedShot===id,id);
     await target.waitForFunction(()=>document.querySelector('.od-scene')?.dataset.settled==='true',null,{timeout:10000});
     const g=await target.evaluate(()=>{const q=s=>document.querySelector(s),b=s=>q(s).getBoundingClientRect().toJSON(),copy=q('.cinematic-copy');return{stage:b('#cinematicStage'),copy:b('.cinematic-copy'),next:b('#cinematicNext'),skip:b('#cinematicSkip'),font:parseFloat(getComputedStyle(q('.od-copy')).fontSize),scroll:copy.scrollHeight,client:copy.clientHeight,w:innerWidth,h:innerHeight}});
     assert(await target.locator('#cinematicBeat').isVisible(),'Large Text shot heading must be visible');
     assert(g.font>=18,JSON.stringify(g));
     assert(g.stage.height>=190&&g.copy.top>=g.stage.bottom-1,JSON.stringify(g));
     for(const b of [g.next,g.skip])assert(b.height>=44&&b.width>=44&&b.left>=-1&&b.right<=g.w+1&&b.bottom<=g.h+1,JSON.stringify(g));
     assert(g.scroll<=g.client+2,'Large Text copy must fit without hidden narrative '+JSON.stringify(g));
     await (desktop||page).screenshot({path:path.join(out,(desktop?'desktop-preview':'320x568')+'-large-'+id+'.png')});
     await target.locator('#cinematicNext').click();
    }
    const after=await readWallet(target);assert.equal(after.coins,prior.coins);assert.equal(after.energy,prior.energy);assert.deepEqual(after.attempt,prior.attempt);assert.deepEqual(after.receipts,prior.receipts);
    if(desktop)await desktop.close();
   }
   assert.deepEqual(errors,[]);
  },config);
 }
 // Exercise the candidate via the actual title-screen and Story Library controls.
 await withGame(async({page,url})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.evaluate(()=>{localStorage.setItem('latchlings_cinematics_seen_v1','{}');localStorage.setItem('latchlings_story_cards_seen_v1','{}');});
  await require('./browser-game-ready.cjs').openGame(page,url+'/');
  const before=await readWallet(page);
  await page.frameLocator('#homeTitleFrame').locator('#c2 .play').click();
  await page.locator('#cinematicOverlay.show[data-directed-shot="world"]').waitFor({state:'visible'});
  for(const id of ['world','breakfast','water','shortcut','clue','call','answer','model','demo','home']){
   await page.waitForFunction(id=>document.querySelector('#cinematicOverlay').dataset.directedShot===id,id);
   await page.locator('#cinematicNext').click();
  }
  await page.locator('#storyCardOverlay.show').waitFor({state:'visible'});
  assert(await page.evaluate(()=>LatchlingsCinematics.hasSeen('opening')));
  await page.locator('#storyCardClose').click();
  const start=await page.evaluate(()=>({level:currentLevel,positions:positions.map(p=>p&&p.slice()),expected:LEVELS[0].pieces.map(p=>p.pos),moves:movesUsed}));
  assert.equal(start.level,1);assert.deepEqual(start.positions,start.expected);assert.equal(start.moves,0);
  const untouched=await readWallet(page);assert.equal(untouched.coins,before.coins);assert.equal(untouched.energy,before.energy);assert.deepEqual(untouched.receipts,before.receipts);
  const [pi,dir]=await page.evaluate(()=>LEVELS[0].solution[0]);await controlMove(page,pi,dir);
  await page.waitForFunction(async coins=>(await LatchlingsEconomy.read()).coins===coins,before.coins+30);
  const earned=await readWallet(page);assert.equal(earned.energy,before.energy-1);
  await page.evaluate(()=>{closeModal();screen('home');openStoryScreen()});
  await page.getByRole('tab',{name:'Cinematics',exact:true}).click();
  await page.locator('[data-cinematic-id="opening"]').click();
  await page.locator('#cinematicOverlay.show[data-directed-shot="world"]').waitFor({state:'visible'});
  await page.locator('#cinematicSkip').click();
  assert.equal(await page.evaluate(()=>LatchlingsCinematics.active),null);
  const replayed=await readWallet(page);assert.equal(replayed.coins,earned.coins);assert.equal(replayed.energy,earned.energy);assert.deepEqual(replayed.receipts,earned.receipts);
  assert.deepEqual(errors,[]);
 },{viewport:{width:390,height:844},reducedMotion:'reduce'});
 console.log('PASS real directed Home Play, unsolved Level 1, actual reward and Story Library skip');
 console.log('PASS ten directed shots, decoded source artwork, fixed navigation, authentic model arrival, reduced motion, skip/replay and no save mutation');
})().catch(e=>{console.error(e);process.exitCode=1});
