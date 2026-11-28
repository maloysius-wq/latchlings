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
 const direction=[.12,.19,1.3],all=[...R.cast,...levels.map(l=>{const p=l.pieces[0];return {name:'helper-'+p.color+'-'+p.suit+'-'+p.expression,color:p.color,suit:p.suit,expression:p.expression,shape:[.58,.64,.55]}})];
 const unique=[...new Map(all.map(c=>[c.name,c])).values()];const frameMesh={tri:unique.flatMap(c=>Object.keys(R.poses).flatMap(p=>R.model(c,c.expression,p).tri))};
 for(const c of unique)for(const p of Object.keys(R.poses))bake(c.name.toLowerCase()+'-'+p,R.model(c,c.expression,p),{direction,frameMesh},c.name.startsWith('helper-')?192:256);
 return {files,data};
},levels);
for(const [file,base64] of Object.entries(manifest.files))fs.writeFileSync(path.join(assets,file),Buffer.from(base64,'base64'));
const meta={format:1,engineHash:hash(sim),campaignHash:hash(read('campaign400-1.js')),sprites:manifest.data};write('assets.js','window.SunpetalAssets='+JSON.stringify(meta)+';\n');write('manifest.json',JSON.stringify(meta,null,2));
write('README.txt','Latchlings Study 05 — isolated review build. Extract this entire folder, open index.html. No network, no production storage, no WebGL required. Ten canonical levels and exact production simulation; demo-only navigation, no wallet or persistence. All original artwork.\n');
console.log('Baked '+Object.keys(manifest.files).length+' optimized transparent WebP sprites; canonical engine SHA256 '+meta.engineHash);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
