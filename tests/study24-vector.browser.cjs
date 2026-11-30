'use strict';
const {withGame,startPuzzle,controlMove,readWallet,assert}=require('./economy-fixture.cjs');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const out=path.join(__dirname,'../test-artifacts/study24');fs.mkdirSync(out,{recursive:true});
const names=["sunpetal-meadows","lanternwood-grove","lodestone-caverns","masquerade-keep","prism-gardens","copperline-junction","stormswitch-foundry","aurora-crown"];
const root=path.resolve(__dirname,'..');
for(const name of names)for(const suffix of ['','-wide']){
 const src=fs.readFileSync(path.join(root,'vector-worlds',name+suffix+'.svg'),'utf8');
 assert(src.includes('<svg')&&src.includes('<path')&&src.includes('<linearGradient'));
 assert(!/<(?:image|foreignObject)\b|data:image|\.(?:png|webp|jpg|jpeg)\b/i.test(src),'no raster embedding');
}
assert.equal(new Set(names.map(n=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'vector-worlds',n+'.svg'))).digest('hex'))).size,8);
async function verify(page,profile,capture,wide=false){
 let original;
 for(let ch=1;ch<=8;ch++){
  await startPuzzle(page,ch===1?20:(ch-1)*50+1);
  const data=await page.evaluate(async()=>{
   const game=document.querySelector('#game'),style=getComputedStyle(game),src=style.backgroundImage.match(/url\("([^"]+)"\)/)?.[1];
   const loaded=new Image();loaded.src=src;await loaded.decode();
   const box=s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x,r.y,r.width,r.height]};
   return{src,w:loaded.naturalWidth,h:loaded.naturalHeight,board:box('#board'),pad:box('.dpad'),reset:box('#resetLevelBtn'),hint:box('#hintBtn'),backdrop:getComputedStyle(document.querySelector('#chapterMaterialBackdrop')).display,vista:getComputedStyle(document.querySelector('.regional-board-vista')).display,flourish:getComputedStyle(document.querySelector('.theme-flourish')).display,tip:getComputedStyle(document.querySelector('#mechanicNote')).display,header:getComputedStyle(document.querySelector('#game .game-top')).backgroundImage};
  });
  assert(data.src.includes(names[ch-1]+(wide?'-wide':'')+'.svg'),JSON.stringify(data));
  assert.equal(data.w,wide?860:400);assert.equal(data.h,wide?400:860);
  for(const p of ['backdrop','vista','flourish','tip'])assert.equal(data[p],'none',p);
  assert(!/url\(/.test(data.header));
  const geom=[...data.board,...data.pad,...data.reset,...data.hint];
  if(original)geom.forEach((v,i)=>assert(Math.abs(v-original[i])<1,'stable geometry '+profile+' '+ch));else original=geom;
  await capture(path.join(out,profile+'-'+ch+'.png'));
 }
}
(async()=>{
 for(const viewport of [{width:390,height:844},{width:320,height:568},{width:844,height:390}]){
  await withGame(async({page,context,url})=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await verify(page,viewport.width+'x'+viewport.height,p=>page.screenshot({path:p}),viewport.width>viewport.height);
   await startPuzzle(page,1);const before=await readWallet(page);const [pi,dir]=await page.evaluate(()=>LEVELS[0].solution[0]);await controlMove(page,pi,dir);const after=await readWallet(page);assert.equal(after.coins,before.coins+30);assert.equal(after.energy,before.energy-1);
   assert.deepEqual(errors,[]);
   if(viewport.width===390){
    const desktop=await context.newPage();await desktop.setViewportSize({width:1440,height:1000});await desktop.goto(url+'/');const host=desktop.locator('#phoneGameFrame');await host.waitFor({state:'attached'});const frame=await (await host.elementHandle()).contentFrame();await frame.waitForFunction(()=>window.LatchlingsEconomy&&typeof LEVELS!=='undefined');await frame.evaluate(()=>LatchlingsEconomy.ready);
    await verify(frame,'desktop',p=>desktop.screenshot({path:p}));await desktop.close();
   }
  },{viewport});
 }
 console.log('PASS eight unique pure SVG worlds, portrait and wide assets, exact chapter selection, no old scenery, static geometry, real controls and wallet');
})().catch(e=>{console.error(e);process.exitCode=1});
