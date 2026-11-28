'use strict';
// Original 3D mesh kit for Latchlings. Units: meters, Y up. No third-party assets.
(function(root){
const P={grass:'#8ca568',grassLight:'#b9c581',earth:'#8a7057',earthDark:'#574f43',stone:'#8d9482',plaster:'#e7d3a9',timber:'#775743',trim:'#a37b54',roof:'#a85b4c',roofLight:'#c68162',glass:'#f8d58e',leaf:'#7e9a61',leafLight:'#a9bb76',leafDark:'#526f55',soil:'#6b5544',path:'#d9bc8e'};
const M=(name)=>({name,tri:[]});const v=(x,y,z)=>[x,y,z];const sub=(a,b)=>a.map((x,i)=>x-b[i]);const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const norm=a=>{let n=Math.hypot(...a)||1;return a.map(x=>x/n)};const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);const tint=(c,t)=>'#'+rgb(c).map(x=>Math.max(0,Math.min(255,Math.round(x*255*t))).toString(16).padStart(2,'0')).join('');
function tri(m,a,b,c,col,n){m.tri.push({p:[a,b,c],n:n||norm(cross(sub(b,a),sub(c,a))),c:rgb(col)})}
function quad(m,a,b,c,d,col){tri(m,a,b,c,col);tri(m,a,c,d,col)}
function merge(m,other,x=0,y=0,z=0,ang=0,s=1){let co=Math.cos(ang),si=Math.sin(ang);for(const t of other.tri){const rot=([a,b,c])=>[a*co+c*si,b,-a*si+c*co];m.tri.push({p:t.p.map(p=>rot(p).map((a,i)=>a*s+[x,y,z][i])),n:rot(t.n),c:t.c})}return m}
function box(m,x,y,z,w,h,d,col,angle=0){let a=M('box'),X=w/2,Y=h/2,Z=d/2,p=[[-X,-Y,-Z],[X,-Y,-Z],[X,-Y,Z],[-X,-Y,Z],[-X,Y,-Z],[X,Y,-Z],[X,Y,Z],[-X,Y,Z]];[[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5],[4,5,6,7],[0,3,2,1]].forEach((f,i)=>quad(a,...f.slice().reverse().map(j=>p[j]),tint(col,i===4?1.04:1)));return merge(m,a,x,y,z,angle)}
function ellipsoid(m,x,y,z,rx,ry,rz,col,segments=12,rings=8,seed=0){const p=(i,j)=>{let a=2*Math.PI*i/segments,b=Math.PI*j/rings;let noise=1+.045*Math.sin(i*17+j*13+seed);return [x+rx*Math.sin(b)*Math.cos(a)*noise,y+ry*Math.cos(b)*noise,z+rz*Math.sin(b)*Math.sin(a)*noise]};for(let j=0;j<rings;j++)for(let i=0;i<segments;i++){let a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1),color=tint(col,.96+.08*(.5+.5*Math.sin(i*7+j*11+seed)));if(j>0)tri(m,a,b,c,color);if(j<rings-1)tri(m,a,c,d,color)}}
function cylinder(m,a,b,r1,r2,col,segments=9){const axis=norm(sub(b,a)),u=norm(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),w=cross(axis,u);const p=(o,r,i)=>o.map((x,j)=>x+r*(u[j]*Math.cos(i*2*Math.PI/segments)+w[j]*Math.sin(i*2*Math.PI/segments)));for(let i=0;i<segments;i++){let A=p(a,r1,i),B=p(a,r1,i+1),C=p(b,r2,i+1),D=p(b,r2,i);quad(m,D,C,B,A,col);tri(m,a,A,B,col);tri(m,b,C,D,col)}}
function disk(m,x,y,z,rx,rz,col,segments=24){for(let i=0;i<segments;i++){let a=i*2*Math.PI/segments,b=(i+1)*2*Math.PI/segments;tri(m,[x,y,z],[x+rx*Math.cos(b),y,z+rz*Math.sin(b)],[x+rx*Math.cos(a),y,z+rz*Math.sin(a)],col,[0,1,0])}}
function cottage(){const m=M('Cottage');const w=2.6,d=2.1,h=1.65;
box(m,0,.12,0,2.86,.24,2.35,P.stone);box(m,0,.24+h/2,0,w,h,d,P.plaster);
for(const x of [-1.29,1.29])for(const z of [-1.04,1.04])box(m,x,1.08,z,.13,1.7,.13,P.timber);
for(const z of [-1.07,1.07]){box(m,0,.39,z,2.68,.13,.11,P.timber);box(m,0,1.83,z,2.68,.15,.11,P.timber)}
for(const x of [-1.31,1.31]){box(m,x,.39,0,.12,.13,2.15,P.timber);box(m,x,1.83,0,.12,.15,2.15,P.timber)}
// Ridge along Z, two sloped planes, individually overlapping cedar shingles.
const rise=.98,eave=1.85,rw=1.56,rd=1.28;
for(const z of [-1.055,1.055])tri(m,[-1.3,eave,z],[1.3,eave,z],[0,eave+rise,z],P.plaster,[0,0,z>0?1:-1]);
for(const side of [-1,1]){const surf=(x,z,off=0)=>[side*x,eave+rise*(1-x/rw)+off,z];const roofQuad=(a,b,c,d,col)=>side>0?quad(m,d,c,b,a,col):quad(m,a,b,c,d,col);roofQuad(surf(0,-rd),surf(rw,-rd),surf(rw,rd),surf(0,rd),P.roof);for(let row=0;row<6;row++){let x0=row*rw/6,x1=Math.min(rw,x0+.31);for(let j=0;j<9;j++){let z0=-rd+j*2*rd/9+(row%2?-.12:0),z1=Math.min(rd,z0+.27);z0=Math.max(-rd,z0);if(z1<=z0)continue;let c=tint(P.roofLight,.83+.19*(.5+.5*Math.sin(row*11+j*7+side)));roofQuad(surf(x0,z0,.035),surf(x1,z0,.035),surf(x1,z1,.035),surf(x0,z1,.035),c);quad(m,surf(x1,z0,.035),surf(x1,z0,.005),surf(x1,z1,.005),surf(x1,z1,.035),P.roof)}}}
cylinder(m,[0,eave+rise+.035,-rd],[0,eave+rise+.035,rd],.07,.07,P.roof,8);
// Front door, recessed panels and sill.
box(m,-.42,.91,1.075,.64,1.12,.10,P.timber);box(m,-.42,.90,1.135,.50,1.02,.05,P.trim);for(let i=0;i<3;i++)box(m,-.58+i*.16,.9,1.165,.012,.99,.018,P.timber);box(m,-.42,.60,1.17,.48,.075,.026,P.timber);ellipsoid(m,-.25,.92,1.205,.045,.045,.035,'#d9b46b',8,5);
function windowFront(x,y){box(m,x,y,1.077,.64,.67,.1,P.timber);box(m,x,y,1.136,.48,.51,.05,P.glass);box(m,x,y,1.17,.045,.52,.04,P.trim);box(m,x,y,1.17,.49,.045,.04,P.trim);box(m,x,y-.37,1.18,.75,.11,.28,P.trim)}
windowFront(.60,1.21);
box(m,1.32,1.18,0,.08,.65,.76,P.timber);box(m,1.38,1.18,0,.06,.50,.61,P.glass);box(m,1.42,1.18,0,.05,.51,.045,P.trim);box(m,1.42,1.18,0,.05,.045,.63,P.trim);box(m,1.43,.81,0,.30,.09,.83,P.trim);
for(let i=0;i<5;i++)box(m,-.42+(i-2)*.16,.22,1.45,.15,.13,.68,i%2?P.trim:'#b39168');box(m,-.42,.11,1.85,.92,.16,.28,P.stone);
box(m,.85,2.44,-.59,.34,1.15,.38,P.stone);for(let i=0;i<5;i++)box(m,.85,2.03+i*.19,-.79,.35,.025,.025,'#b4b2a0');box(m,.85,3.03,-.59,.48,.14,.50,P.stone);
return m}
function tree(){const m=M('Tree');cylinder(m,[0,0,0],[.04,1.86,-.04],.22,.11,P.timber,12);for(let i=0;i<5;i++){let a=i*2.4;let end=[Math.cos(a)*.78,1.72+(i%3)*.21,Math.sin(a)*.73];cylinder(m,[.02,1.1+i*.08,0],end,.095,.045,P.timber,8);ellipsoid(m,...end,.69,.60,.65,i%2?P.leaf:P.leafDark,13,9,i)}ellipsoid(m,.02,2.30,-.04,.86,.72,.81,P.leafLight,15,10,2);for(let i=0;i<9;i++){let a=i*2.4;ellipsoid(m,Math.cos(a)*.65,1.96+(i%3)*.18,Math.sin(a)*.62,.42,.36,.44,i%3===0?P.leafLight:P.leaf,10,7,i)}for(let i=0;i<5;i++){let a=i*1.256;cylinder(m,[0,.22,0],[Math.cos(a)*.47,.025,Math.sin(a)*.47],.10,.045,P.timber,7)}return m}
function flower(color='#edb7a2'){const m=M('Flower');cylinder(m,[0,0,0],[.025,.29,0],.014,.01,P.leafDark,6);ellipsoid(m,-.06,.12,0,.09,.023,.04,P.leaf,8,5);ellipsoid(m,.08,.19,.01,.08,.02,.04,P.leafLight,8,5);for(let i=0;i<5;i++){let a=i*2*Math.PI/5;ellipsoid(m,.025+Math.cos(a)*.056,.30,Math.sin(a)*.056,.043,.026,.043,color,8,5,i)}ellipsoid(m,.025,.315,0,.042,.025,.042,'#e9b95f',8,5);return m}
function fence(){let m=M('Fence');for(const x of [-.68,0,.68]){box(m,x,.30,0,.12,.60,.13,P.trim);ellipsoid(m,x,.61,0,.075,.06,.075,P.trim,8,5)}for(const y of [.21,.43])box(m,0,y,0,1.42,.09,.07,'#b1926c');return m}
function bed(){let m=M('Garden bed');box(m,0,.11,0,1.48,.22,.87,P.soil);for(const z of [-.46,.46])box(m,0,.14,z,1.6,.28,.09,P.trim);for(const x of [-.76,.76])box(m,x,.14,0,.09,.28,.87,P.trim);for(let i=0;i<12;i++)merge(m,flower(['#f1d18e','#e7a8a0','#cfb7da'][i%3]),-.55+(i%6)*.22,.22,-.22+Math.floor(i/6)*.44,i*.73,.82);return m}
function rock(seed=1){let m=M('Rock');ellipsoid(m,0,.26,0,.43,.37,.33,P.stone,7,5,seed);return m}
function island(){let m=M('Island terrain'),N=42;let ring=(i,rad,y)=>{let a=i*2*Math.PI/N,noise=1+.075*Math.sin(i*2.8)+.035*Math.sin(i*7.2);return [Math.cos(a)*4.35*rad*noise,y+.025*Math.sin(i*5.5),Math.sin(a)*3.18*rad*noise]};let bands=[[1,0],[1.015,-.16],[.91,-.53],[.72,-1.16],[.51,-1.8],[.28,-2.48],[.06,-2.85]];for(let i=0;i<N;i++){tri(m,[0,0,0],ring(i+1,1,0),ring(i,1,0),tint(P.grass,.97+.05*Math.sin(i*5)),[0,1,0]);for(let j=0;j<bands.length-1;j++){let [r,y]=bands[j],[r2,y2]=bands[j+1];let color=tint(j===0?P.grass:j===1?P.earth:P.earthDark,(j>1?1.18:1)+.16*Math.sin(i*4+j*3));quad(m,ring(i,r,y),ring(i+1,r,y),ring(i+1,r2,y2),ring(i,r2,y2),color)}}return m}
function home(){let m=island();merge(m,cottage(),-1.15,.02,-.58,0,.95);merge(m,tree(),2.38,.02,-.78,.15,1.05);merge(m,bed(),2.18,.02,1.24,-.12,1);merge(m,fence(),-2.74,.01,1.52,.18,1);merge(m,fence(),-2.86,.01,.73,Math.PI/2,.9);
for(let i=0;i<8;i++){let x=-1.55+.26*i,z=1.09+.22*i;ellipsoid(m,x,.031,z,.27,.045,.23,tint(P.path,.94+.06*Math.sin(i*5)),10,4,i)}
for(let i=0;i<28;i++){let a=i*2.399,x=Math.cos(a)*(2.9+.52*Math.sin(i*13)),z=Math.sin(a)*(2.0+.45*Math.cos(i*11));if(z>1.6||x>3||x< -2.7){merge(m,flower(['#f3d792','#f0c5b3','#d6b9e0'][i%3]),x,.01,z,i,.65+.25*(i%3));}}
for(let i=0;i<7;i++){let a=i*2.4;merge(m,rock(i),Math.cos(a)*3.45,.015,Math.sin(a)*2.38,0,.45+.1*(i%3))}
return m}
const kit={home,cottage,tree,bed,fence,rock,flower,island};root.LatchlingsMesh=Object.freeze({kit,merge,box,ellipsoid,cylinder,disk,mesh:M,palette:P});
})(typeof window==='undefined'?globalThis:window);
