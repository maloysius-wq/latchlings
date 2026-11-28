'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'test-artifacts','sunpetal-slice'),screens=path.join(root,'test-artifacts','sunpetal-screens');
fs.mkdirSync(screens,{recursive:true});
const manifest=JSON.parse(fs.readFileSync(path.join(out,'manifest.json'),'utf8')),source=fs.readFileSync(path.join(root,'game400-b.js'),'utf8');
const sim=source.slice(source.indexOf('function simulateState('),source.indexOf('\nfunction simulate(pi,d)'));
assert.equal(manifest.engineHash,crypto.createHash('sha256').update(sim).digest('hex'));
assert(fs.readFileSync(path.join(out,'engine.js'),'utf8').includes(sim));
const c={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'campaign400-1.js'),'utf8'),c);const levels=JSON.parse(JSON.stringify(c.window.LEVELS.slice(0,10)));
(async()=>{const browser=await chromium.launch({headless:true});try{
for(const [width,height] of [[320,568],[390,844],[430,932]]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())});
 await page.goto('file://'+path.join(out,'index.html'));await page.locator('#island').evaluate(img=>img.decode());
 await page.evaluate(async()=>{await Promise.all(Object.values(SunpetalAssets.sprites).map(s=>{const i=new Image;i.src=s.file;return i.decode()}))});
 assert.equal(await page.locator('.resident').count(),5);
 await page.screenshot({path:path.join(screens,width+'-home.png'),fullPage:true});
 await page.locator('#opening').click();assert.equal(await page.locator('#cineCount').textContent(),'1 / 21');for(let j=0;j<20;j++)await page.locator('#cineNext').click();assert.equal(await page.locator('#cineCount').textContent(),'21 / 21');assert.equal(await page.locator('#cineLine').textContent(),'Finally, a properly organized investigation.');await page.screenshot({path:path.join(screens,width+'-opening.png'),fullPage:true});await page.locator('#cineBack').click();assert.equal(await page.locator('#cineCount').textContent(),'20 / 21');await page.locator('#cineNext').click();await page.locator('#cineNext').click();assert.deepEqual(await page.evaluate(()=>SunpetalLevels),levels);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert(await page.locator('[data-dir="D"]').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight),'D-pad not in viewport');assert(await page.locator('#dpadRocker').evaluate(e=>{const r=e.getBoundingClientRect(),b=document.querySelector('#board').getBoundingClientRect(),d=e.parentElement.getBoundingClientRect();return r.top>=b.bottom&&r.width<=d.width+1&&r.height<=d.height+1&&r.bottom<=innerHeight}),'rocker must be contained in controls below board');
 await page.screenshot({path:path.join(screens,width+'-play.png'),fullPage:true});
 await page.locator('[data-dir="D"]').click();assert.equal(await page.locator('#moves').textContent(),'3');await page.locator('#hint').click();assert.equal(await page.locator('#status').textContent(),'Try up.');
 for(const l of levels){
  assert.equal(await page.locator('.rock').count(),l.rocks.length);assert.equal(await page.locator('.mark').count(),0);assert.match(await page.locator('.piece img').getAttribute('src'),new RegExp('helper-'+l.pieces[0].color+'-'+l.pieces[0].suit+'-'));assert.equal(await page.locator('#dpadRocker').count(),1);assert(await page.locator('.dpad-hit').evaluateAll(es=>es.every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44})));
  for(const [,d] of l.solution){await page.locator('[data-dir="'+d+'"]').click();await page.waitForFunction(()=>!busy)}
  assert.equal(await page.locator('#status').textContent(),'Route restored! ★★★');assert.equal(await page.locator('#moves').textContent(),String(l.moveLimit-l.optimal));assert.equal(await page.locator('.nest.resolved').count(),1);assert.match(await page.locator('.nest.resolved img').getAttribute('src'),/-resolved\.webp$/);
  if(l.id<10)await page.locator('#next').click();
 }
 await page.locator('#reset').click();assert.equal(await page.locator('#moves').textContent(),String(levels[9].moveLimit));assert.equal(await page.locator('.piece').count(),1);
 await page.locator('#back').click();assert.equal(await page.locator('#home').evaluate(e=>e.classList.contains('active')),true);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);await page.close();
}
const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});await page.goto('file://'+path.join(out,'index.html'));await page.waitForFunction(()=>document.querySelector('#resident-bramble').dataset.pose==='glide',{},{timeout:15000});const p=await page.locator('#resident-bramble').evaluate(e=>e.style.left);await page.waitForFunction(v=>document.querySelector('#resident-bramble').style.left!==v,p);await page.screenshot({path:path.join(screens,'390-home-animated.png'),fullPage:true});await page.locator('#begin').click();await page.locator('[data-dir="U"]').click();await page.waitForFunction(()=>!busy);assert.equal(await page.locator('#status').textContent(),'Route restored! ★★★');await page.close();
const single=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),requests=[];single.on('request',r=>requests.push(r.url()));await single.goto('file://'+path.join(out,'Latchlings-Study08-SingleFile.html'));await single.locator('#begin').click();await single.locator('[data-dir="U"]').click();await single.waitForFunction(()=>!busy);assert.equal(await single.locator('#status').textContent(),'Route restored! ★★★');assert(requests.every(u=>u.endsWith('Latchlings-Study08-SingleFile.html')||u.startsWith('data:')));await single.close();
console.log('Sunpetal slice: 30 reduced-motion clears, animated clear, 3 phone profiles, original data and simulator, local assets PASS');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
