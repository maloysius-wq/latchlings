'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'test-artifacts','study11');fs.mkdirSync(out,{recursive:true});const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{let p=new URL(req.url,'http://localhost').pathname;if(p.endsWith('/'))p+='index.html';const f=path.resolve(root,'.'+p);if(!f.startsWith(root+path.sep))return res.writeHead(403).end();fs.readFile(f,(e,d)=>e?res.writeHead(404).end():res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'}).end(d))});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true});try{
for(const [width,height,textSize] of [[320,568,'normal'],[390,844,'normal'],[430,932,'normal'],[320,568,'large']]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port+'/');await page.evaluate(t=>LatchlingsPrefs.set('textSize',t),textSize);
 for(const id of ['across-drift','old-maps','homeward']){
  const beats=await page.evaluate(id=>LatchlingsCinematics.CINEMATICS[id].beats.map(b=>({visual:b.visual,lines:b.lines})),id);
  await page.evaluate(id=>LatchlingsCinematics.show(id,{markSeen:false}),id);
  for(let i=0;i<beats.length;i++){
   await page.waitForFunction(i=>LatchlingsCinematics.beat===i&&document.querySelector('#cinematicOverlay').dataset.visual===LatchlingsCinematics.CINEMATICS[LatchlingsCinematics.active].beats[i].visual,i);
   const visual=beats[i].visual;
   await page.locator('#cinematicStage [data-modeled-art]').evaluateAll(async es=>{for(const e of es){const bg=getComputedStyle(e).backgroundImage,match=bg.match(/url\(["']?(.*?)["']?\)/);if(!match||!match[1].endsWith('.webp'))throw Error('Modeled artwork missing: '+e.className+' '+bg);const img=new Image();img.src=match[1];await img.decode()}});
   if(['prism-view','network-miss','map-mismatch','brand-new-route','frozen-network','porch','porch-reconnect','signals','living-network','many-routes','aurora-crown','homeward-network'].includes(visual))assert(await page.locator('#cinematicStage [data-region-art]').count()>0,visual);
   if(visual==='homeward-network'){const frame=page.frameLocator('.cin-home-reference');await frame.locator('html[data-home-art="v2"]').waitFor({state:'attached'});assert.equal(await frame.locator('[data-modeled-resident]').count(),5);assert.equal(await page.locator('.modeled-map-miniature').count(),8)}
   for(let j=0;j<beats[i].lines.length;j++){
    await page.waitForFunction(j=>LatchlingsCinematics.line===j,j);
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const speaker=beats[i].lines[j][0];if(speaker!=='Narrator')assert.equal(await page.locator('.modeled-dialogue-portrait').getAttribute('data-character'),speaker);
    assert(await page.locator('#cinematicNext').evaluate(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.bottom<=innerHeight+1}));
    if(j===0)await page.screenshot({path:path.join(out,width+'-'+textSize+'-'+id+'-'+i+'.png')});
    await page.locator('#cinematicNext').click();
   }
  }
  await page.waitForFunction(()=>!LatchlingsCinematics.active);
 }
 await page.evaluate(()=>screen('complete'));const ending=page.frameLocator('.ending-home-frame');await ending.locator('html[data-home-art="v2"]').waitFor({state:'attached'});await ending.locator('.modeled-island').evaluate(e=>e.decode());await page.screenshot({path:path.join(out,width+'-'+textSize+'-ending.png')});assert.deepEqual(errors,[]);await page.close();
}console.log('PASS all later cinematic lines, modeled scenes and ending at four phone configurations');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
