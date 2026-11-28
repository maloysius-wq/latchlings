'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const page=await browser.newPage();await page.goto('file://'+path.resolve('art-lab/environment/residents.html'));
const result=await page.evaluate(()=>{
 const K=LatchlingsMesh,B=LatchlingsSpriteBaker,c=document.createElement('canvas');c.width=c.height=512;const b=B.make(c);
 const out={},ground='#c2b89b',timber='#946f4d',gold='#d7b56b',metal='#879c98';
 function platform(m,x=0,z=1.55){K.box(m,x,.14,z,1.2,.24,.85,ground);return [x,.27,z]}
 function lantern(m,x,z){K.cylinder(m,[x,0,z],[x,.84,z],.065,.05,timber,10);K.box(m,x,.96,z,.32,.36,.32,gold);K.box(m,x,1.18,z,.43,.08,.43,timber);K.box(m,x,.74,z,.39,.08,.39,timber)}
 function tower(m,x,z,h,col){K.box(m,x,h/2,z,.9,h,.9,col);for(const dx of [-.34,.34])for(const dz of [-.34,.34])K.box(m,x+dx,h+.15,z+dz,.22,.3,.22,col)}
 function crystal(m,x,z,h,col){K.cylinder(m,[x,.02,z],[x,h*.68,z],.30,.32,col,6);K.cylinder(m,[x,h*.68,z],[x,h,z],.32,.01,col,6)}
 function build(key){
 const m=K.kit.island();let a=platform(m);
 if(key==='home')return K.kit.home();
 if(key==='meadows'){K.merge(m,K.kit.bed(),.4,.01,-.4,0,1.7);K.merge(m,K.kit.cottage(),-1.4,.01,-.9,0,.7);for(let i=0;i<12;i++)K.merge(m,K.kit.flower(i%2?'#efc38d':'#e3a5b8'),-2.6+(i%6)*.45,.02,.5+Math.floor(i/6)*.45,0,1.1)}
 if(key==='lantern'){for(const x of [-1.8,.2,2])K.merge(m,K.kit.tree(),x,.02,-.8,0,.85);lantern(m,-1.2,1.5);lantern(m,1.2,1.5)}
 if(key==='lodestone'){for(let i=0;i<4;i++)K.merge(m,K.kit.rock(i),-2+i*1.1,.01,-.5,0,1.3);K.cylinder(m,[0,.12,-.4],[0,1.7,-.4],.25,.18,metal,14);K.cylinder(m,[0,1.55,-.4],[0,1.8,-.4],.7,.7,metal,24);K.box(m,0,.24,.65,1.6,.42,.65,timber)}
 if(key==='keep'){for(const x of [-1.5,1.5])tower(m,x,-.55,2.0,'#c8bca3');K.box(m,0,.65,-.55,2.4,1.3,.8,'#b7a78e');K.box(m,0,.66,-.08,.55,1.32,.12,'#625346')}
 if(key==='prism'){for(let i=0;i<6;i++)crystal(m,-1.9+i*.65,-.5+Math.sin(i)*.55,1.0+(i%3)*.55,['#b5a1d7','#8dcbd0','#e7c180'][i%3]);K.merge(m,K.kit.bed(),1.7,.02,.8,0,.7)}
 if(key==='copperline'){K.merge(m,K.kit.cottage(),-.9,.01,-.8,0,.8);for(const x of [-.48,.48])K.box(m,x,.07,.15,.12,.10,2.6,'#ad7752');for(let i=0;i<8;i++)K.box(m,0,.025,-1+i*.33,1.35,.08,.14,timber);K.box(m,1.7,.42,.3,.8,.8,.8,'#b28961')}
 if(key==='stormswitch'){tower(m,-.8,-.5,1.8,'#8e9690');K.cylinder(m,[-.8,1.8,-.5],[-.8,3.0,-.5],.07,.06,metal,10);K.ellipsoid(m,-.8,3,-.5,.25,.25,.25,gold,16,12);K.box(m,1.0,.55,-.3,1.1,1.1,.9,'#7f9390');for(const x of [.7,1.3])K.cylinder(m,[x,1.1,-.3],[x,1.6,-.3],.18,.18,'#a9b5aa',12)}
 if(key==='crown'){for(let i=0;i<5;i++){const x=-2+i;K.cylinder(m,[x,0,-.7],[x,1.1+(.4*(2-Math.abs(i-2))),-.7],.19,.14,'#d4c6ac',12);crystal(m,x,-.7,1.5+(.6*(2-Math.abs(i-2))),'#b2cddd')}K.box(m,0,.18,.1,2.1,.34,.8,'#d6c9af')}
 if(key==='porch'){K.merge(m,K.kit.cottage(),0,.02,-.7,0,.88);K.merge(m,K.kit.tree(),-2.1,.01,-.7,0,.8);K.box(m,0,.16,1.5,2.3,.25,.88,timber);for(let i=0;i<8;i++)K.box(m,-1.05+i*.3,.30,1.5,.27,.06,.9,'#ba956b');lantern(m,-1.15,1.5);lantern(m,1.15,1.5);a=[0,.34,1.5]}
 m.anchors={landing:a};return m;
 }
 for(const key of ['home','meadows','lantern','lodestone','keep','prism','copperline','stormswitch','crown','porch']){
 const m=build(key),v=b.render(m);out[key]={data:c.toDataURL('image/webp',.93).split(',')[1],anchor:v.anchors.landing||v.anchors.porchStep};
 }return out;
});
fs.mkdirSync('cinematic-art',{recursive:true});const pack={};for(const [key,v] of Object.entries(result)){assert(v.data.length>1000);assert(v.anchor.every(x=>x>0&&x<1));fs.writeFileSync('cinematic-art/'+key+'.webp',Buffer.from(v.data,'base64'));pack[key]={file:'cinematic-art/'+key+'.webp',anchor:v.anchor}}
fs.writeFileSync('cinematic-art/manifest.js','window.LatchlingsCinematicArtPack='+JSON.stringify(pack)+';\n');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
