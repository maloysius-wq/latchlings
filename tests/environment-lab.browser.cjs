'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'test-artifacts','art-lab','environment');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('file://'+path.join(root,'art-lab/environment/index.html'));
 const keys=['home','cottage','tree','bed','fence','rock','flower','island'];
 for(let i=0;i<keys.length;i++){
  await page.locator('[data-asset="'+i+'"]').click();
  await page.waitForFunction(key=>document.documentElement.dataset.rendered===key,keys[i]);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const result=await page.evaluate(()=>{
   const c=document.getElementById('preview'),gl=c.getContext('webgl2'),p=new Uint8Array(c.width*c.height*4);gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,p);
   let opaque=0,transparent=0,colors=new Set();
   for(let i=0;i<p.length;i+=4){if(p[i+3]>200){opaque++;colors.add(p[i]+','+p[i+1]+','+p[i+2])}if(p[i+3]===0)transparent++}
   return {opaque,transparent,colors:colors.size,uri:c.toDataURL('image/png'),triangles:mesh.tri.length,finite:mesh.tri.every(t=>t.p.flat().concat(t.n,t.c,t.ns?.flat()||[]).every(Number.isFinite))};
  });
  assert(result.opaque>12000,keys[i]+' visible geometry');assert(result.transparent>12000,keys[i]+' transparent background');assert(result.colors>25,keys[i]+' lighting diversity');assert(result.finite&&result.triangles>20);
  fs.writeFileSync(path.join(out,keys[i]+'.png'),Buffer.from(result.uri.split(',')[1],'base64'));
  console.log(keys[i],result.triangles,'triangles',result.opaque,'opaque pixels',result.colors,'colors');
  if(i===0){const anchors=await page.evaluate(()=>lastResult.anchors);assert.equal(Object.keys(anchors).length,7);for(const p of Object.values(anchors))assert(p.every(v=>Number.isFinite(v)&&v>0&&v<1));await page.locator('#registration').click();assert.equal(await page.locator('#anchorOverlay circle').count(),7);await page.screenshot({path:path.join(out,'home-registration.png'),fullPage:true});await page.locator('#registration').click();fs.writeFileSync(path.join(out,'home-registration.json'),JSON.stringify({width:768,height:768,anchors},null,2));await page.screenshot({path:path.join(out,'workshop-390.png'),fullPage:true});await page.locator('#rotate').click();const alternate=await page.locator('#preview').evaluate(c=>c.toDataURL());assert.notEqual(alternate,result.uri);fs.writeFileSync(path.join(out,'home-alternate.png'),Buffer.from(alternate.split(',')[1],'base64'));}
 }
 await page.setViewportSize({width:320,height:568});await page.locator('[data-asset="0"]').click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:path.join(out,'workshop-320.png'),fullPage:true});
 assert.deepEqual(errors,[]);console.log('Environment: eight transparent mesh sprites, alternate camera, two phone profiles PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
