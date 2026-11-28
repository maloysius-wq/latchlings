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
  const basket=K.mesh('breakfast basket'),watering=K.mesh('watering can'),shortcut=K.mesh('shortcut marker'),mail=K.mesh('skyway mail'),call=K.mesh('Waykeeper call box'),compass=K.mesh('Waykeeper answer compass');
  const bronze='#b99550',wood='#a77c4c',cream='#f7e4b7',green='#478a89';
  K.box(basket,0,.24,0,.93,.46,.67,wood);for(let i=0;i<6;i++){K.box(basket,0,.08+i*.065,.348,.94,.025,.035,i%2?'#e0b27a':'#805936');K.box(basket,0,.08+i*.065,-.348,.94,.025,.035,i%2?'#e0b27a':'#805936')}
  for(const x of [-.43,.43])for(let j=0;j<6;j++)K.box(basket,x,.08+j*.065,0,.025,.022,.68,'#d6ad75');
  for(let i=0;i<8;i++){const a=Math.PI*i/8,d=Math.PI*(i+1)/8;K.cylinder(basket,[.47*Math.cos(a),.45+.48*Math.sin(a),0],[.47*Math.cos(d),.45+.48*Math.sin(d),0],.047,.047,wood,10)}
  for(let i=0;i<3;i++)K.ellipsoid(basket,-.28+i*.28,.49,0,.15,.20,.25,'#e1ab61',18,12);
  K.ellipsoid(watering,0,.28,0,.35,.29,.24,green,24,16);K.cylinder(watering,[.24,.33,0],[.75,.67,0],.105,.047,'#6ca9a3',14);K.cylinder(watering,[.73,.65,0],[.84,.7,0],.09,.11,'#b6d4cb',14);K.cylinder(watering,[0,.52,0],[0,.60,0],.17,.18,'#b6d4cb',20);
  for(let i=0;i<8;i++){const a=-Math.PI/2+Math.PI*i/8,d=-Math.PI/2+Math.PI*(i+1)/8;K.cylinder(watering,[-.32-.23*Math.cos(a),.29+.25*Math.sin(a),0],[-.32-.23*Math.cos(d),.29+.25*Math.sin(d),0],.044,.044,green,10)}
  K.ellipsoid(shortcut,0,.12,0,.43,.15,.43,'#83b3cf',24,12);K.disk(shortcut,0,.263,0,.28,.28,'#ecddb2',32);K.box(shortcut,0,.28,0,.11,.035,.35,'#315d76');K.box(shortcut,-.095,.28,-.11,.22,.04,.09,'#315d76',-.7);K.box(shortcut,.095,.28,-.11,.22,.04,.09,'#315d76',.7);
  K.box(mail,0,.19,0,.68,.36,.48,cream);K.box(mail,0,.38,0,.11,.02,.5,'#be855b');K.box(mail,0,.38,0,.68,.02,.10,'#be855b');K.ellipsoid(mail,0,.4,0,.09,.035,.09,'#b96153',16,8);
  function dial(m,y){K.cylinder(m,[0,y,0],[0,y+.10,0],.36,.36,bronze,40);K.disk(m,0,y+.105,0,.29,.29,cream,40);for(let i=0;i<8;i++){const a=i*Math.PI/4;K.ellipsoid(m,.24*Math.cos(a),y+.115,.24*Math.sin(a),.019,.014,.019,'#6d7256',8,5)}K.box(m,0,y+.13,0,.06,.025,.42,'#4b9294',.3);K.ellipsoid(m,0,y+.15,0,.055,.027,.055,bronze,12,7)}
  K.box(call,0,.19,0,.89,.37,.8,wood);K.box(call,0,.40,0,.94,.08,.85,'#d2ad73');dial(call,.45);K.cylinder(compass,[0,0,0],[0,.18,0],.43,.43,wood,40);dial(compass,.18);
  return Object.fromEntries([['bakery',bakery],['tree',tree],['basket',basket],['watering',watering],['shortcut',shortcut],['mail',mail],['call',call],['compass',compass]].map(([name,m])=>{const result=b.render(m);return [name,{base64:canvas.toDataURL('image/webp',.93).split(',')[1],anchor:result.anchors.departure||[.5,.5]}]}));
 });
 fs.mkdirSync('opening-art',{recursive:true});const manifest={};for(const [name,v] of Object.entries(results)){assert(v.base64.length>1000);fs.writeFileSync('opening-art/'+name+'.webp',Buffer.from(v.base64,'base64'));manifest[name]={file:'opening-art/'+name+'.webp',anchor:v.anchor}}fs.writeFileSync('opening-art/manifest.js','window.LatchlingsOpeningArt='+JSON.stringify(manifest)+';\n');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
