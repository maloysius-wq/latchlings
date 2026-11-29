'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {withGame,startPuzzle,controlMove,readWallet}=require('./economy-fixture.cjs');
const out=path.join(__dirname,'../test-artifacts/study13');fs.mkdirSync(out,{recursive:true});
(async()=>{for(const viewport of [{width:320,height:568},{width:390,height:844},{width:844,height:390}]){
 await withGame(async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 assert(await page.evaluate(()=>!!window.LatchlingsCinematicArtPack&&!!window.LatchlingsOpeningArt&&!!window.LatchlingsRegionalArtPack&&!!window.LatchlingsArtV2Pack));
 const dense=await page.evaluate(()=>Array.from({length:8},(_,i)=>LEVELS.slice(i*50,i*50+50).reduce((a,b)=>a.size*10+a.pieces.length>b.size*10+b.pieces.length?a:b).id));
 for(const id of dense){await startPuzzle(page,id);
 const report=await page.evaluate(async()=>{
 const board=document.querySelector('#board'),g=document.querySelector('#game'),lev=LEVELS[currentLevel-1];
 const pieces=[...board.querySelectorAll('.latchling')],objects=[...board.querySelectorAll('.latchling,.nest,.rock,.anchor,.gate,.rail,.turner,.switch-tile,.door-tile')];
 const cell=board.querySelector('.cell').getBoundingClientRect();
 const decoded=await Promise.all(pieces.map(async e=>{const img=new Image();img.src=LatchlingsArtV2Pack.assets[e.dataset.artV2];await img.decode();return img.naturalWidth>=192}));
 return {id:lev.id,dense:board.dataset.denseArt,assets:objects.every(e=>e.dataset.artV2&&getComputedStyle(e).backgroundImage.includes(LatchlingsArtV2Pack.assets[e.dataset.artV2])),decoded:decoded.every(Boolean),crests:pieces.every(e=>getComputedStyle(e.querySelector('.suit-mark')).display==='none'),scale:pieces.map(e=>getComputedStyle(e).backgroundSize),pieces:pieces.map(e=>{const r=e.getBoundingClientRect();return [r.width,r.height]}),cell:[cell.width,cell.height],region:g.dataset.regionalArt,side:[...g.querySelectorAll('.theme-flourish')].every(e=>getComputedStyle(e).backgroundImage.includes('cinematic-art/')),controls:[...g.querySelectorAll('.dpad-hit')].every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.bottom<=innerHeight+1})};
 });
 assert(report.assets&&report.decoded&&report.crests&&report.side&&report.controls,JSON.stringify(report));assert(report.pieces.every(([w,h])=>w<=report.cell[0]+2&&h<=report.cell[1]+2),JSON.stringify(report));assert(report.scale.every(s=>s===(report.dense==='true'?'143% 143%':'132% 132%')),JSON.stringify(report));
 await page.screenshot({path:path.join(out,viewport.width+'-dense-'+id+'.png')});
 }
 await page.evaluate(()=>{progress={unlocked:400,stars:{1:3}};screen('levels')});for(let i=1;i<=8;i++){await page.evaluate(i=>{chapterView=i;rangeView=0;renderChapter()},i);await page.screenshot({path:path.join(out,viewport.width+'-atlas-'+i+'.png')})}
 assert.deepEqual(errors,[]);
 },{viewport});
 }console.log('PASS 24 densest representative boards, 24 Atlas chapter renders, original controls and active art');})().catch(e=>{console.error(e);process.exitCode=1});
