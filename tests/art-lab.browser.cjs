'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'art-lab/index.html'),'utf8');
for(const name of ['resident-art.js','board-art.js']){
 const embedded=html.match(new RegExp('<script data-bundle="'+name.replace('.','\\.')+'">\\n([\\s\\S]*?)<\\/script>'));
 assert(embedded,'missing bundle '+name);assert.equal(embedded[1],fs.readFileSync(path.join(root,'art-lab',name),'utf8'),'stale embedded source');
}
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'campaign400-1.js'),'utf8'),ctx);
const levels=JSON.parse(JSON.stringify(ctx.window.LEVELS.slice(0,10)));
const out=path.join(root,'test-artifacts','art-lab');fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const [width,height] of [[320,568],[390,844],[430,932]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto('file://'+path.join(root,'art-lab/index.html'));
   async function inspect(tab){
    await page.locator('[data-tab="'+tab+'"]').click();
    assert.equal(await page.locator('.view.active').getAttribute('id'),tab);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow '+tab);
    const duplicate=await page.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);return ids.filter((id,i)=>ids.indexOf(id)!==i)});
    assert.deepEqual(duplicate,[],'duplicate SVG or DOM IDs');
    await page.screenshot({path:path.join(out,width+'-'+tab+'.png'),fullPage:true});
   }
   for(const tab of ['home','cast','atlas','journal','scene','play'])await inspect(tab);
   await page.locator('[data-tab="cast"]').click();await page.locator('[data-expression="sleepy"]').click();
   assert.equal(await page.locator('#portraits svg ellipse[ry="1.5"]').count(),10);
   await page.locator('[data-tab="journal"]').click();await page.locator('[data-page="people"]').click();assert.equal(await page.locator('.journal-person').count(),5);
   await page.locator('[data-tab="scene"]').click();for(let i=0;i<20;i++)await page.locator('#sceneNext').click();assert.equal(await page.locator('#lineNumber').textContent(),'21 / 21');
   await page.locator('#sceneNext').click();assert.equal(await page.locator('.view.active').getAttribute('id'),'play');
   await page.locator('[data-dir="D"]').click();assert.equal(await page.locator('#moves').textContent(),'3');
   await page.locator('#hint').click();assert.equal(await page.locator('#status').textContent(),'Try up.');
   for(const level of levels){
    const actual=await page.evaluate(i=>levels[i],level.id-1);
    assert.deepEqual(actual.p,level.pieces[0].pos);assert.deepEqual(actual.n,level.nests[0]);assert.deepEqual(actual.rocks,level.rocks);assert.deepEqual(actual.piece,level.pieces[0]);assert.equal(actual.limit,level.moveLimit);
    for(const [,dir] of level.solution){await page.locator('[data-dir="'+dir+'"]').click();await page.waitForFunction(()=>!busy)}
    assert.match(await page.locator('#status').textContent(),/Route restored! ★★★/);
    assert.equal(await page.locator('#moves').textContent(),String(level.moveLimit-level.optimal));
    if(level.id<10)await page.locator('#next').click();
   }
   await page.locator('#reset').click();assert.equal(await page.locator('#moves').textContent(),String(levels[9].moveLimit));
   await page.locator('.mechanic-library summary').click();assert.equal(await page.locator('.mechanic-card').count(),14);
   assert.deepEqual(errors,[]);
   await page.close();
  }
 }finally{await browser.close()}
 console.log('Art lab: 3 viewports, six screens, 30 actual-control clears, canonical data and art bundle checks PASS');
})().catch(e=>{console.error(e);process.exitCode=1});
