'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const page=await browser.newPage();await page.goto('file://'+path.resolve('art-lab/environment/residents.html'));
 const results=await page.evaluate(()=>{
  const K=LatchlingsMesh,B=LatchlingsSpriteBaker,canvas=document.createElement('canvas');canvas.width=canvas.height=512;const b=B.make(canvas);
  const bakery=K.kit.island(),tree=K.kit.island();
  // The bakery is a working small shop, with a warm timber counter, oven chimney, bread crates and a loading platform.
  K.merge(bakery,K.kit.cottage(),-.65,.02,-.62,0,1.04);
  K.box(bakery,-.72,.16,1.35,2,.28,.78,'#b6936b');K.box(bakery,-.72,.52,1.42,1.6,.38,.55,'#bd925d');
  for(let i=0;i<5;i++)K.ellipsoid(bakery,-1.25+i*.25,.80,1.42,.16,.10,.13,'#dcac64',14,8);
  K.box(bakery,1.64,.28,1.32,.72,.51,.64,'#b08b59');K.box(bakery,1.64,.58,1.32,.78,.08,.70,'#d3af7a');
  K.merge(bakery,K.kit.fence(),-2.7,.03,1.2,.14,1.2);K.merge(bakery,K.kit.tree(),2.35,.02,-.65,0,.66);
  bakery.anchors={departure:[1.64,.63,1.32]};
  // Garden Drift has an orchard canopy, a flower bed, and a receiving/departure stone.
  K.merge(tree,K.kit.tree(),-.8,.02,-.45,0,1.2);K.merge(tree,K.kit.tree(),1.6,.02,-.8,.4,.85);K.merge(tree,K.kit.bed(),1.0,.03,1.1,0,1.2);
  K.box(tree,-1.0,.13,1.78,1.3,.22,.82,'#c6c4ad');for(let i=0;i<6;i++)K.merge(tree,K.kit.flower(i%2?'#e7a8a0':'#f3d792'),-2+i*.38,.02,1.2,0,.85);
  tree.anchors={departure:[-1,.28,1.78]};
  return Object.fromEntries([['bakery',bakery],['tree',tree]].map(([name,m])=>{const result=b.render(m);return [name,{base64:canvas.toDataURL('image/webp',.93).split(',')[1],anchor:result.anchors.departure}]}));
 });
 fs.mkdirSync('opening-art',{recursive:true});const manifest={};for(const [name,v] of Object.entries(results)){assert(v.base64.length>3000);fs.writeFileSync('opening-art/'+name+'.webp',Buffer.from(v.base64,'base64'));manifest[name]={file:'opening-art/'+name+'.webp',anchor:v.anchor}}fs.writeFileSync('opening-art/manifest.js','window.LatchlingsOpeningArt='+JSON.stringify(manifest)+';\n');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
