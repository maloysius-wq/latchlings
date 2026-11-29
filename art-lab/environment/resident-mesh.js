'use strict';
// Original modeled residents. Same canonical colors/suits as the approved story bible.
(function(root){
const K=root.LatchlingsMesh;
if(!K)throw Error('Load mesh kit first');
const colors={lavender:'#ae8bce',coral:'#d97f70',mint:'#83a976',blue:'#75acc8',gold:'#d6ae62'};
const cast=[
 {name:'Pippa',color:'lavender',suit:'club',expression:'curious',shape:[.59,.69,.55]},
 {name:'Bramble',color:'coral',suit:'diamond',expression:'smug',shape:[.67,.59,.58]},
 {name:'Rowan',color:'mint',suit:'heart',expression:'happy',shape:[.56,.75,.55]},
 {name:'Pip',color:'blue',suit:'spade',expression:'determined',shape:[.50,.55,.49]},
 {name:'Tansy',color:'coral',suit:'heart',expression:'surprised',shape:[.52,.51,.50]}
];
const poses={idle:[1,1,1],anticipate:[1.10,.83,1.08],glide:[.89,1.13,.92],settle:[1.07,.91,1.05]};
const expressions=['happy','surprised','angry','smug','sleepy','curious','determined'];
const dark='#34463f',cream='#f4e3bc',blush='#df9a8a';
function polygon(m,outline,x,y,z,scale,col){
 const rgb=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)/255);
 const p=outline.map(([a,b])=>[x+a*scale,y+b*scale,z]);
 for(let i=0;i<p.length;i++)m.tri.push({p:[[x,y,z],p[i],p[(i+1)%p.length]],n:[0,0,1],c:rgb});
}
function heart(m,x,y,z,s,flip=false){const outline=[];for(let i=0;i<48;i++){const a=i*2*Math.PI/48;outline.push([Math.sin(a)**3,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/17*(flip?-1:1)])}polygon(m,outline,x,y,z,s,dark)}
function crest(m,suit,x,y,z,s){
 if(suit==='heart')heart(m,x,y,z,s);
 else if(suit==='spade'){heart(m,x,y+.015,z,s*.91,true);polygon(m,[[-.35,-.8],[.35,-.8],[.14,-.05],[-.14,-.05]],x,y,z+.002,s,dark)}
 else if(suit==='club'){for(const [a,b] of [[0,.37],[-.38,-.14],[.38,-.14]])K.ellipsoid(m,x+a*s,y+b*s,z,s*.43,s*.43,.012,dark,18,12);polygon(m,[[-.42,-.89],[.42,-.89],[.15,-.1],[-.15,-.1]],x,y,z+.014,s,dark)}
 else if(suit==='diamond')polygon(m,[[0,1],[1,0],[0,-1],[-1,0]],x,y,z,s,dark);
 else if(suit==='star')polygon(m,Array.from({length:10},(_,i)=>{let a=Math.PI/2+i*Math.PI/5,r=i%2?.43:1;return [r*Math.cos(a),r*Math.sin(a)]}),x,y,z,s,dark);
 else throw Error('Unknown suit');
}
function model(character,expression=character.expression,pose='idle'){
 if(!Object.hasOwn(colors,character.color)||!expressions.includes(expression)||!Object.hasOwn(poses,pose))throw Error('Unknown character token');
 const m=K.mesh(character.name),[rx,ry,rz]=character.shape,cy=ry*.94;
 K.ellipsoid(m,0,cy,0,rx,ry,rz,colors[character.color],40,28,0);
 const front=(x,y)=>rz*Math.sqrt(Math.max(.05,1-(x/rx)**2-((y-cy)/ry)**2));
 // Raised ceramic crest and dark suit, independent of the facial expression.
 const by=cy+ry*.52,bz=front(0,by);
 if(!character.noCrest){const k=character.boardCrest?1.27:1;K.ellipsoid(m,0,by,bz-.014,.20*k,.183*k,.058,cream,32,20,0);
 crest(m,character.suit,0,by+.008,bz+.047,.106*k);}
 const ey=cy+ry*.05,ex=rx*.39,eyeH=expression==='sleepy'?.012:expression==='surprised'?.095:expression==='smug'?.048:.074;
 for(const side of [-1,1]){
  const x=ex*side,z=front(x,ey);
  K.ellipsoid(m,x,ey,z+.014,.045,eyeH,.037,dark,24,16,0);
  if(eyeH>.025)K.ellipsoid(m,x-.013,ey+eyeH*.34,z+.046,.013,.015,.009,'#fff4db',16,10,0);
  const bx=side*rx*.55,chy=cy-ry*.16;K.ellipsoid(m,bx,chy,front(bx,chy)+.009,.066,.031,.018,blush,24,16,1);
  if(['angry','determined','curious'].includes(expression)){
   let y=ey+.12,a=[x-.047,y+(expression==='curious'?.024:side*.025),front(x-.047,y)+.028],b=[x+.047,y+(expression==='curious'?0:-side*.025),front(x+.047,y)+.028];K.cylinder(m,a,b,.016,.014,dark,10);
  }
 }
 const my=cy-ry*.30;
 if(expression==='surprised'){K.ellipsoid(m,0,my,front(0,my)+.013,.041,.052,.022,dark,24,16,0)}
 else{const curve=expression==='angry'?-.04:['happy','curious','smug'].includes(expression)?.038:0;const ps=Array.from({length:13},(_,i)=>{let x=(i/12-.5)*.15,y=my+curve*(2*x/.15)**2+(expression==='smug'?x*.22:0);return [x,y,front(x,y)+.022]});for(let i=0;i<ps.length-1;i++)K.cylinder(m,ps[i],ps[i+1],.012,.012,dark,8)}
 // Fixed floor anchor; deform positions and inverse-transpose the normals for pose bakes.
 const [sx,sy,sz]=poses[pose],adjust=p=>[p[0]*sx,p[1]*sy,p[2]*sz],normal=n=>{let q=[n[0]/sx,n[1]/sy,n[2]/sz],l=Math.hypot(...q)||1;return q.map(v=>v/l)};
 for(const t of m.tri){t.p=t.p.map(adjust);t.n=normal(t.n);if(t.ns)t.ns=t.ns.map(normal)}
 m.anchors={feet:[0,0,0],center:[0,cy*sy,0],crest:[0,by*sy,(bz+.047)*sz]};
 return m
}
root.LatchlingsResidentMesh=Object.freeze({cast,poses,expressions,model});
})(typeof window==='undefined'?globalThis:window);
