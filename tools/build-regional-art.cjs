'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const page=await browser.newPage();await page.goto('file://'+path.resolve('art-lab/environment/residents.html'));
const result=await page.evaluate(()=>{
 const K=LatchlingsMesh,B=LatchlingsSpriteBaker,c=document.createElement('canvas');c.width=c.height=384;const b=B.make(c),out={};
 const oak='#a17b54',dark='#664b36',brass='#bfa36b',cream='#f0dfb7',metal='#718983',ink='#465e65';
 function table(m,x=0,z=0,w=1.8,d=1.1){K.box(m,x,.91,z,w,.14,d,oak);for(const xx of [-1,1])for(const zz of [-1,1])K.box(m,x+xx*(w/2-.16),.44,z+zz*(d/2-.16),.13,.88,.13,dark);K.box(m,x,.31,z,w-.28,.09,d-.27,oak)}
 function paper(m,x,y,z,w,d){K.box(m,x,y,z,w,.024,d,cream,.08);for(let i=0;i<3;i++)K.box(m,x-.03,y+.017,z-.17+i*.14,w*.74,.007,.014,ink,.08)}
 function gear(m,x,y,z,r){K.cylinder(m,[x,y,z-.10],[x,y,z+.10],r,r,brass,32);for(let i=0;i<16;i++){let a=i*Math.PI/8;K.box(m,x+r*Math.cos(a),y+r*Math.sin(a),z,.17,.16,.23,brass)}K.cylinder(m,[x,y,z+.11],[x,y,z+.17],r*.23,r*.23,dark,16)}
 const telescope=K.mesh('brass telescope'),marker=K.mesh('route workbench'),anchor=K.mesh('anchor workbench'),map=K.mesh('map workbench'),router=K.mesh('automatic mapping machine'),desk=K.mesh('unattended desk');
 for(const x of [-.64,.64])K.cylinder(telescope,[x,.03,.25],[0,1.17,0],.07,.09,oak,12);K.cylinder(telescope,[0,.03,-.67],[0,1.17,0],.07,.09,oak,12);
 K.box(telescope,0,1.16,0,.32,.18,.35,brass);K.cylinder(telescope,[-.74,1.18,0],[.84,1.72,0],.19,.28,dark,32);
 for(const [x,y,r] of [[-.65,1.21,.24],[.10,1.47,.24],[.76,1.69,.34]])K.cylinder(telescope,[x-.07,y-.024,0],[x+.07,y+.024,0],r,r,brass,32);
 K.cylinder(telescope,[.83,1.72,0],[.88,1.74,0],.25,.25,'#6bafb9',32);
 table(marker);paper(marker,-.3,1,0,.65,.72);K.box(marker,.46,1.10,0,.43,.22,.40,metal);K.cylinder(marker,[.46,1.22,0],[.46,1.68,0],.065,.055,brass,12);K.box(marker,.46,1.69,0,.32,.24,.12,'#92c9bb');
 table(anchor);K.cylinder(anchor,[0,1,0],[0,1.1,0],.48,.48,metal,32);for(let i=0;i<20;i++){let a=i*Math.PI/10,z=(i+1)*Math.PI/10;K.cylinder(anchor,[.39*Math.cos(a),1.20,.39*Math.sin(a)],[.39*Math.cos(z),1.20,.39*Math.sin(z)],.05,.05,brass,8)}K.cylinder(anchor,[0,1.09,0],[0,1.58,0],.085,.065,metal,12);K.box(anchor,0,1.58,0,.66,.10,.10,brass);
 table(map);paper(map,0,1,.04,1.27,.78);K.cylinder(map,[-.58,1.08,-.35],[-.58,1.08,.44],.08,.08,cream,16);K.cylinder(map,[.59,1.08,-.35],[.59,1.08,.44],.08,.08,cream,16);K.box(map,.15,1.04,.19,.05,.05,.56,brass,.7);
 K.box(router,0,.20,0,2.2,.40,1.5,dark);K.box(router,0,1.06,-.15,1.9,1.5,1.1,oak);K.box(router,0,1.87,-.15,2.05,.16,1.2,brass);K.box(router,0,1.13,.45,1.62,1.1,.1,ink);gear(router,-.43,1.36,.58,.36);gear(router,.35,.91,.58,.29);K.box(router,0,.52,.65,1.7,.18,.65,oak);paper(router,0,.64,.68,1.1,.5);for(let i=0;i<3;i++)K.ellipsoid(router,-.35+i*.35,1.88,.24,.10,.09,.1,i===0?'#e7c67a':'#95c5a4',16,8);
 table(desk,0,-.26,1.8,1);paper(desk,-.32,1,-.27,.65,.6);K.box(desk,.48,1.02,-.39,.36,.05,.35,dark);K.box(desk,.48,1.06,-.39,.30,.03,.29,cream);
 K.box(desk,.34,.46,.75,.65,.12,.65,oak);for(const x of [.09,.59])for(const z of [.50,1.0])K.box(desk,x,.21,z,.09,.42,.09,dark);K.box(desk,.34,.85,1.03,.65,.75,.11,oak);
 for(const [key,m] of Object.entries({telescope,'route-marker':marker,'anchor-tool':anchor,'map-table':map,router,'empty-desk':desk})){b.render(m);out[key]=c.toDataURL('image/webp',.94).split(',')[1]}return out;
});
fs.mkdirSync('regional-art',{recursive:true});const pack={};for(const [key,data] of Object.entries(result)){assert(data.length>1000);fs.writeFileSync('regional-art/'+key+'.webp',Buffer.from(data,'base64'));pack[key]={file:'regional-art/'+key+'.webp'}}
fs.writeFileSync('regional-art/manifest.js','window.LatchlingsRegionalArtPack='+JSON.stringify(pack)+';\n');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
