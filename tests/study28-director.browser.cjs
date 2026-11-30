'use strict';
const {withGame,readWallet,assert}=require('./economy-fixture.cjs');
const fs=require('node:fs'),path=require('node:path'),out=path.join(__dirname,'../test-artifacts/study28');fs.mkdirSync(out,{recursive:true});
(async()=>{
 for(const config of [{viewport:{width:390,height:844},reducedMotion:'no-preference'},{viewport:{width:320,height:568},reducedMotion:'reduce'},{viewport:{width:844,height:390},reducedMotion:'reduce'}]){
  await withGame(async({page})=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));const before=await readWallet(page);
   await page.evaluate(()=>LatchlingsCinematics.show('opening',{directed:true,markSeen:false}));
   const ids=['world','breakfast','water','shortcut','clue','call','answer','model','demo','home'];
   for(let i=0;i<ids.length;i++){
    await page.waitForFunction(id=>document.querySelector('#cinematicOverlay').dataset.directedShot===id,ids[i]);
    await page.waitForFunction(()=>document.querySelector('.od-scene').dataset.settled==='true',null,{timeout:10000});
    const state=await page.evaluate(async()=>{
     const q=s=>document.querySelector(s),rect=s=>q(s).getBoundingClientRect().toJSON(),scene=q('.od-scene'),imgs=[...scene.querySelectorAll('image')];
     const decoded=await Promise.all(imgs.map(async e=>{const img=new Image();img.src=e.getAttribute('href');await img.decode();return img.naturalWidth>0}));
     return {stage:rect('#cinematicStage'),copy:rect('.cinematic-copy'),footer:rect('.cinematic-footer'),next:rect('#cinematicNext'),skip:rect('#cinematicSkip'),label:q('#cinematicNext').textContent,decoded:decoded.every(Boolean),scene:rect('.od-scene'),arrived:scene.dataset.arrived,pieceTransform:q('#od-demo-piece')?.getAttribute('transform'),nestX:q('#od-demo-nest')?.getAttribute('x'),nestY:q('#od-demo-nest')?.getAttribute('y'),nestW:q('#od-demo-nest')?.getAttribute('width'),endpoint:q('#od-demo-piece')?.getAttribute('data-end'),origin:q('#od-demo-piece')?.getAttribute('data-origin'),level:window.LEVELS[0],landscape:innerWidth>innerHeight};
    });
    assert(state.decoded);assert(state.next.height>=44&&state.skip.height>=44);assert(state.stage.height>=190,JSON.stringify(state));assert(state.footer.top>=state.stage.bottom-1);if(!state.landscape)assert(state.copy.top>=state.stage.bottom-1);else assert(state.copy.left>=state.stage.right-1);
    if(i===5)assert.equal(state.label,'Send the Call');if(i===6)assert.equal(state.label,'Answer');
    if(i===8){assert.equal(state.arrived,'true');assert.equal(state.endpoint,state.level.nests[0].join(','));assert.equal(state.origin,state.level.pieces[0].pos.join(','));const xy=state.pieceTransform.match(/translate\(([-\d.]+) ([-\d.]+)\)/).slice(1).map(Number);assert(Math.abs(xy[0]-Number(state.nestX)-Number(state.nestW)/2)<.01&&Math.abs(xy[1]-Number(state.nestY)-Number(state.nestW)/2)<.01);}
    await page.screenshot({path:path.join(out,config.viewport.width+'x'+config.viewport.height+'-'+String(i+1).padStart(2,'0')+'-'+ids[i]+'.png')});
    await page.locator('#cinematicNext').click();
   }
   assert.equal(await page.evaluate(()=>LatchlingsCinematics.active),null);const after=await readWallet(page);assert.equal(after.coins,before.coins);assert.deepEqual(after.attempt,before.attempt);assert.deepEqual(after.receipts,before.receipts);
   await page.evaluate(()=>LatchlingsCinematics.show('opening',{directed:true,markSeen:false}));await page.locator('#cinematicSkip').click();assert.equal(await page.evaluate(()=>LatchlingsCinematics.active),null);
   await page.evaluate(()=>{LatchlingsCinematics.show('opening',{directed:true,markSeen:false});for(let i=0;i<9;i++)LatchlingsCinematics.next();});assert.equal(await page.locator('#cinematicOverlay').getAttribute('data-directed-shot'),'home');await page.locator('#cinematicSkip').click();assert.deepEqual(errors,[]);
  },config);
 }
 console.log('PASS ten directed shots, decoded source artwork, fixed navigation, authentic model arrival, reduced motion, skip/replay and no save mutation');
})().catch(e=>{console.error(e);process.exitCode=1});
