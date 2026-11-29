'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'test-artifacts','sunpetal-slice'),assets=path.join(out,'assets');
fs.mkdirSync(assets,{recursive:true});
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),write=(p,s)=>fs.writeFileSync(path.join(out,p),s);
const a=read('game400-a.js'),b=read('game400-b.js'),constants=a.match(/const DIRV=.*?; const CW=.*?;/)?.[0],finder=a.match(/function findAt\(arr,r,c\)\{[^\n]+\}/)?.[0],sim=b.slice(b.indexOf('function simulateState('),b.indexOf('\nfunction simulate(pi,d)'));
assert(constants&&finder&&sim.startsWith('function simulateState(')&&sim.trim().endsWith('}'),'canonical engine extraction failed');
const engine=constants+'\n'+finder+'\n'+sim+'\nwindow.SunpetalSim=simulateState;\n';
write('engine.js',engine);
const ctx={window:{}};vm.runInNewContext(read('campaign400-1.js'),ctx);const levels=JSON.parse(JSON.stringify(ctx.window.LEVELS.slice(0,10)));
assert(levels.every(l=>l.size===5&&l.pieces.length===1&&['anchors','suitGates','colorGates','rails','turners','switches','doors'].every(k=>!l[k].length)));
write('levels.js','window.SunpetalLevels='+JSON.stringify(levels)+';\n');
const cinematic=read('cinematics400.js'),openingStart=cinematic.indexOf(' opening:{'),openingEnd=cinematic.indexOf(" 'across-drift':{",openingStart);
assert(openingStart>=0&&openingEnd>openingStart);
const opening=vm.runInNewContext('({'+cinematic.slice(openingStart,openingEnd)+'})').opening;
assert.equal(opening.beats.flatMap(b=>b.lines).length,21);
write('opening.js','window.SunpetalOpening='+JSON.stringify(opening)+';\n');
for(const file of ['index.html','slice.css','slice.js'])write(file,read('art-lab/slice/'+file));
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
(async()=>{const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const page=await browser.newPage();await page.goto('file://'+path.join(root,'art-lab/environment/residents.html'));
const manifest=await page.evaluate(async levels=>{
 const K=LatchlingsMesh,R=LatchlingsResidentMesh,B=LatchlingsSpriteBaker,canvas=document.createElement('canvas');canvas.width=canvas.height=768;const baker=B.make(canvas),files={},data={};
 function bake(name,mesh,options={},size=384){
  const result=baker.render(mesh,0,options);const small=document.createElement('canvas');small.width=small.height=size;const ctx=small.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(canvas,0,0,size,size);
  const pixels=ctx.getImageData(0,0,size,size).data;let opaque=0,clear=0;for(let i=3;i<pixels.length;i+=4){if(pixels[i]>220)opaque++;if(pixels[i]===0)clear++}if(opaque<100||clear<100)throw Error('Invalid sprite '+name);
  const uri=small.toDataURL('image/webp',.93);if(!uri.startsWith('data:image/webp;base64,'))throw Error('WebP export unsupported');files[name+'.webp']=uri.split(',')[1];data[name]={file:'assets/'+name+'.webp',size,anchors:result.anchors};
 }
 bake('home',K.kit.home(),{},768);bake('rock',K.kit.rock(),{direction:[.45,1.35,1.3]},160);
 const colors={coral:'#d97f70',blue:'#75acc8',mint:'#83a976',gold:'#d6ae62',lavender:'#ae8bce'};
 function socket(col,filled){const m=K.mesh('ceramic socket'),rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255),rings=[[.02,.09],[.51,.09],[.57,.12],[.65,.24],[.78,.29],[.87,.24],[.90,.10],[.85,.025],[.02,.025]],N=64;
 const mat=[filled?'#c7daa1':'#dccbab',filled?'#c7daa1':'#dccbab',col,col,col,'#806c56','#75634c','#75634c'];
 const vert=(r,i)=>[r[0]*Math.cos(i*2*Math.PI/N),r[1],r[0]*Math.sin(i*2*Math.PI/N)];
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<N;i++){const a=vert(rings[j],i),b=vert(rings[j],i+1),c=vert(rings[j+1],i+1),d=vert(rings[j+1],i);let u=b.map((v,k)=>v-a[k]),v=c.map((v,k)=>v-a[k]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n)||1;n=n.map(v=>v/len);if(j<5&&n[1]<0)n=n.map(v=>-v);m.tri.push({p:[a,b,c],n,c:rgb(mat[j])},{p:[a,c,d],n,c:rgb(mat[j])})}
 K.disk(m,0,.09,0,.025,.025,mat[0],16);return m}
 for(const [key,col] of Object.entries(colors))for(const filled of [false,true])bake('nest-'+key+(filled?'-resolved':''),socket(col,filled),{direction:[.10,2.7,1.05]},192);
 function texture(name,wood){const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,128,128);g.addColorStop(0,wood?'#b99462':'#efe2c5');g.addColorStop(1,wood?'#82613f':'#d2c1a0');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);let state=12345;const rnd=()=>((state=(state*1664525+1013904223)>>>0)/4294967296);
 for(let i=0;i<900;i++){const x=rnd()*128,y=rnd()*128;ctx.strokeStyle=i%2?'rgba(255,248,220,.11)':'rgba(70,54,35,.08)';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(wood?12+rnd()*36:1+rnd()*4),y+(wood?rnd()*2-1:rnd()*2));ctx.stroke()}
 const uri=c.toDataURL('image/webp',.9);files[name+'.webp']=uri.split(',')[1];data[name]={file:'assets/'+name+'.webp',size:128,anchors:{},opaque:true};}
 texture('stone-tile',false);texture('oak-frame',true);
 const direction=[.12,.19,1.3],all=[...R.cast,...levels.map(l=>{const p=l.pieces[0];return {name:'helper-'+p.color+'-'+p.suit+'-'+p.expression,color:p.color,suit:p.suit,expression:p.expression,shape:[.58,.64,.55]}})];
 const unique=[...new Map(all.map(c=>[c.name,c])).values()];const frameMesh={tri:unique.flatMap(c=>Object.keys(R.poses).flatMap(p=>R.model(c,c.expression,p).tri))};
 for(const c of unique)for(const p of Object.keys(R.poses))bake(c.name.toLowerCase()+'-'+p,R.model(c,c.expression,p),{direction,frameMesh},c.name.startsWith('helper-')?192:256);
 // Production art uses one modeled chest crest per color, suit and expression.
 const expressions=R.expressions;
 for(const color of ['coral','blue','mint','gold','lavender'])for(const suit of ['heart','spade','club','diamond','star'])for(const expression of expressions){
  const c={name:'board-'+color+'-'+suit+'-'+expression,color,suit,expression,shape:[.58,.64,.55],boardCrest:true};
  bake(c.name,R.model(c),{direction,frameMesh},192);
 }
 return {files,data};
},levels);
for(const [file,base64] of Object.entries(manifest.files))fs.writeFileSync(path.join(assets,file),Buffer.from(base64,'base64'));
const meta={format:1,engineHash:hash(sim),campaignHash:hash(read('campaign400-1.js')),sprites:manifest.data};write('assets.js','window.SunpetalAssets='+JSON.stringify(meta)+';\n');write('manifest.json',JSON.stringify(meta,null,2));
write('README.txt','Latchlings Study 08 — isolated review build. Extract this entire folder, open index.html. No network, no production storage, no WebGL required. Ten canonical levels and exact production simulation; demo-only navigation, no wallet or persistence. All original artwork.\n');
const embedded={...meta,sprites:Object.fromEntries(Object.entries(meta.sprites).map(([k,v])=>[k,{...v,file:'data:image/webp;base64,'+fs.readFileSync(path.join(out,v.file)).toString('base64')}]))};
let single=fs.readFileSync(path.join(out,'index.html'),'utf8').replace('<link rel="stylesheet" href="slice.css">','<style>'+read('art-lab/slice/slice.css')+'</style>');
for(const name of ['engine','levels','opening','assets','slice']){const code=name==='assets'?'window.SunpetalAssets='+JSON.stringify(embedded)+';':fs.readFileSync(path.join(out,name+'.js'),'utf8');assert(!/<\/script/i.test(code));single=single.replace('<script src="'+name+'.js"></script>',()=>'<script>'+code+'</script>')}
write('Latchlings-Study08-SingleFile.html',single);
console.log('Baked '+Object.keys(manifest.files).length+' optimized transparent WebP sprites; canonical engine SHA256 '+meta.engineHash);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
