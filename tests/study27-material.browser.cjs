'use strict';
const {withGame,startPuzzle,controlMove,readWallet,assert}=require('./economy-fixture.cjs');
const fs=require('node:fs'),path=require('node:path');
const out=path.join(__dirname,'../test-artifacts/study27');fs.mkdirSync(out,{recursive:true});
const svg=fs.readFileSync(path.join(__dirname,'../art-v2/continuous-oak.svg'),'utf8');
assert(!/<(?:image|pattern|foreignObject)\b|data:image/i.test(svg));
async function material(el){return el.evaluate(async e=>{const s=getComputedStyle(e),url=s.backgroundImage.match(/url\("([^"]+)"\)/)?.[1],img=new Image();img.src=url;await img.decode();return {url,size:s.backgroundSize,repeat:s.backgroundRepeat,w:img.naturalWidth}})}
(async()=>{
 for(const viewport of [{width:390,height:844},{width:320,height:568},{width:844,height:390}]){
 await withGame(async({page})=>{
  for(const level of [1,20,51,101,151,201,251,301,351,366]){
   await startPuzzle(page,level);const m=await material(page.locator('#board'));
   assert(m.url.includes('continuous-oak.svg')&&m.size==='100% 100%'&&m.repeat==='no-repeat'&&m.w===1000,JSON.stringify(m));
   if([1,20,366].includes(level))await page.screenshot({path:path.join(out,viewport.width+'x'+viewport.height+'-level'+level+'.png')});
  }
  await startPuzzle(page,1);const before=await readWallet(page),[pi,dir]=await page.evaluate(()=>LEVELS[0].solution[0]);await controlMove(page,pi,dir);assert.equal((await readWallet(page)).coins,before.coins+30);
  await page.evaluate(()=>{closeModal();LatchlingsStoryTheme.close(false);LatchlingsCinematics.show('opening',{markSeen:false})});
  await page.locator('.opening-board-model').waitFor({state:'attached'});
  for(let i=1;i<18;i++){await page.locator('#cinematicNext').click();await page.waitForFunction(n=>Number(document.querySelector('.cin-opening-continuous').dataset.step)===n,i+1)}
  const m=await material(page.locator('.opening-board-model'));assert(m.url.includes('continuous-oak.svg')&&m.size==='100% 100%'&&m.repeat==='no-repeat');
  await page.screenshot({path:path.join(out,viewport.width+'x'+viewport.height+'-opening.png')});
 },{viewport});
 }
 console.log('PASS continuous vector veneer in all eight chapters, compact/portrait/landscape and opening route model; real clear and reward');
})().catch(e=>{console.error(e);process.exitCode=1});
