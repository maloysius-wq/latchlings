'use strict';
// Directed opening candidate. Independent shot compositions, canonical modeled art,
// and read-only demonstration. No campaign, wallet or puzzle state writes.
(function(){
const HOME='title-island-concepts/home-art/',PROPS='opening-art/',ART='art-v2/';
const SHOTS=[
 {id:'world',title:'A world in motion',speaker:'Narrator',copy:'The islands of the Latchlands drift. The Skyway carries neighbors, letters and all the little things that make a day work.',duration:4000},
 {id:'breakfast',title:'Morning at Little Home',speaker:'Bramble',copy:'Breakfast incoming, right on time. Wait… that is not our porch!',duration:3600},
 {id:'water',title:'Another missed delivery',speaker:'Pippa',copy:'My watering line missed the garden, too.',duration:3000},
 {id:'shortcut',title:'The same strange miss',speaker:'Pip & Tansy',copy:'“Our shortcut missed the play rock.” “But it reached it yesterday!”',duration:3000},
 {id:'clue',title:'Three routes. One clue.',speaker:'Rowan',copy:'Little Home drifted as expected. Three different routes missed us by nearly the same distance. The old paths no longer fit.',duration:4300},
 {id:'call',title:'The old Waykeeper call',speaker:'Pippa',copy:'Waykeepers once helped the Skyway keep up with the drifting islands. Let’s ask one for help.',button:'Send the Call',duration:3000},
 {id:'answer',title:'A signal reaches you',speaker:'Narrator',copy:'Little Home sends its call across the Skyway. You can help the neighbors see how all the pieces fit.',button:'Answer',duration:3600},
 {id:'model',title:'See the route',speaker:'Narrator',copy:'A Waykeeper turns a real route into a model of paths, people and stopping places. Start with the morning route.',duration:4000},
 {id:'demo',title:'One route, one move',speaker:'Narrator',copy:'Choose a Latchling and slide. Rocks and edges stop it; a matching home catches it along the way.',duration:4800},
 {id:'home',title:'Help Little Home',speaker:'Bramble',copy:'We’ll bring what we know. You help us find where our routes belong. Let’s begin with breakfast.',button:'Help Little Home',duration:3000}
];
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let root=null,index=0,raf=0,epoch=0,movePlaying=false;
const reduce=()=>window.LatchlingsMotionPolicy?.reduced()??(document.documentElement.dataset.motion==='reduced'||matchMedia('(prefers-reduced-motion:reduce)').matches);
const pic=(src,x,y,w,h,extra='')=>'<image href="'+src+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" '+extra+'/>';
const label=(x,y,s,extra='')=>'<text x="'+x+'" y="'+y+'" '+(extra||'class="od-label"')+' text-anchor="middle">'+escape(s)+'</text>';
const line=(d,extra='')=>'<path d="'+d+'" class="od-route" '+extra+'/>';
const marker=(x,y,kind='target')=>'<circle cx="'+x+'" cy="'+y+'" r="18" class="od-'+kind+'"/>';
const tag=(x,y,s,w=150)=>'<g transform="translate('+x+' '+y+')"><rect x="'+(-w/2)+'" y="-17" width="'+w+'" height="32" rx="12" fill="#fff4d9" stroke="#b9a47a"/>'+label(0,5,s)+'</g>';
const sky='<rect x="-600" y="-600" width="1600" height="1600" fill="url(#od-sky)"/><circle cx="330" cy="56" r="65" fill="#fff3c8" opacity=".32"/><path d="M-600 235H-144Q-70 196 0 235Q70 196 144 237T290 237T400 224Q470 196 544 237H1000V1000H-600Z" fill="#b2cdc1" opacity=".53"/><path d="M-600 294H-160Q-80 255 0 294Q80 255 156 290T320 281T400 265Q480 255 556 290H1000V1000H-600Z" fill="#a2bdb1" opacity=".4"/><path d="M0 84Q30 58 60 83T122 78M261 131Q297 109 332 130T400 123" stroke="#fff6e5" stroke-width="18" stroke-linecap="round" fill="none" opacity=".45"/>';
const defs='<defs><clipPath id="od-framing"><rect width="400" height="400"/></clipPath><linearGradient id="od-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="400"><stop stop-color="#8fb9c5"/><stop offset=".62" stop-color="#d8e3ca"/><stop offset="1" stop-color="#f2e6c6"/></linearGradient><linearGradient id="od-grass" x2="0" y2="1"><stop stop-color="#bdcf91"/><stop offset="1" stop-color="#739d65"/></linearGradient><radialGradient id="od-vignette"><stop offset=".65" stop-color="#243c32" stop-opacity="0"/><stop offset="1" stop-color="#243c32" stop-opacity=".13"/></radialGradient><marker id="od-demo-arrowhead" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#53755e"/></marker><marker id="od-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#9d573f"/></marker></defs>';
const resident=(n,pose,x,y,w)=>pic(HOME+n+'-'+pose+'.webp',x,y,w,w,'class="od-resident"');
const sprite=(prop,x,y,w)=>pic(PROPS+prop+'.webp',x,y,w,w);
const home=(x,y,w)=>pic(HOME+'home.webp',x,y,w,w);
const frame=body=>{const outdoor=body.startsWith(sky);return '<svg class="od-scene" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" role="presentation">'+defs+(outdoor?sky:'<rect x="-600" y="-600" width="1600" height="1600" fill="#d8e1c7"/>')+'<g'+(body.includes('id="od-errand-residents"')?'':' clip-path="url(#od-framing)"')+'>'+(outdoor?body.slice(sky.length):body)+'</g></svg>';};
const worldHome={x:164,y:155,size:245};
function worldPorch(){return [worldHome.x+anchors.breakfast[0]*worldHome.size,worldHome.y+anchors.breakfast[1]*worldHome.size]}
function world(){
 const [px,py]=worldPorch();
 return sky+pic(PROPS+'bakery.webp',-16,22,224,224)+
 '<g id="od-drifting-home">'+home(worldHome.x,worldHome.y,worldHome.size)+tag(289,371,'Little Home',140)+'<circle id="od-world-porch" cx="'+px+'" cy="'+py+'" r="7" fill="#fdf4d3" stroke="#77885e" stroke-width="2"/></g>'+
 line('M113 145 Q200 87 '+px+' '+py,'id="od-flight-path"')+
 '<g id="od-mover">'+sprite('mail',-30,-30,60)+'</g>'+
 tag(98,40,'Bakery Perch',146);
}
// Close-ups crop the *same* registered home model instead of replacing landmarks.
// The crop translates the canonical asset anchor to the selected composition.
const anchors={breakfast:[.32874077,.45623176],water:[.6285184,.59079974],shortcut:[.586,.632]};
const MISS=Object.freeze({target:[150,218],landing:[236,265]});
const delta=MISS.landing.map((v,i)=>v-MISS.target[i]);
// The feet registration is from the committed modeled-resident pack. These
// contact points were selected on the visible grassy surface in the review frames.
const errandFeet={breakfast:[65,315],water:[57,265],shortcut:[55,255]};
function groundedResident(name,feet,w){
 const [fx,fy]=feet,x=-w*.4997418831626419,y=-w*.9139908850193024;
 return '<g class="od-grounded-resident" data-name="'+name+'" data-foot-x="'+fx+'" data-foot-y="'+fy+'" transform="translate('+fx+' '+fy+')"><ellipse rx="'+(w*.29)+'" ry="'+(w*.075)+'" fill="#344a32" opacity=".25"/><g class="od-reaction" data-pose="anticipate">'+resident(name,'anticipate',x,y,w)+'</g></g>';
}
const misses={breakfast:['basket','Porch','Bramble','bramble'],water:['watering','Garden','Pippa','pippa'],shortcut:['shortcut','Play rock','Pip','pip']};
function errand(kind){
 const [prop,dest,_,person]=misses[kind],a=anchors[kind],w=680,x=150-a[0]*w,y=218-a[1]*w;
 return sky+home(x,y,w)+
 marker(...MISS.target)+line('M65 100 Q160 127 '+MISS.landing.join(' '),'id="od-flight-path"')+
 '<g id="od-mover">'+sprite(prop,-37,-37,74)+'</g>'+
 '<g id="od-miss-detail" opacity="0">'+marker(...MISS.landing,'miss')+'<path d="M'+MISS.target.map((v,i)=>v+delta[i]*.23).join(' ')+' L'+MISS.target.map((v,i)=>v+delta[i]*.77).join(' ')+'" class="od-offset" marker-end="url(#od-arrow)"/>'+tag(246,309,'Missed',94)+'</g>'+
 tag(150,180,dest,124)+'<g id="od-errand-residents">'+groundedResident(person,errandFeet[kind],kind==='shortcut'?82:104)+(kind==='shortcut'?groundedResident('tansy',[111,252],72):'')+'</g>';
}
function clue(){
 let s=sky+'<rect x="14" y="14" width="372" height="372" rx="22" fill="#f7ebd1" stroke="#b49d74" stroke-width="2"/>';
 s+=resident('rowan','anticipate',18,13,96)+label(248,51,'Same direction', 'class="od-heading"')+label(248,75,'Same distance');
 for(let i=0;i<3;i++){
  const y=130+i*82,origin=[173,y-12],end=origin.map((v,j)=>v+delta[j]*.95),[key,name]=[['basket','Porch'],['watering','Garden'],['shortcut','Play rock']][i];
  s+='<g class="od-clue-row" data-reveal="'+(i+1)+'"><rect x="28" y="'+(y-29)+'" width="344" height="66" rx="12" fill="#fff7e6" stroke="#d6c7a3"/>'+label(88,y+5,name)+marker(...origin)+
   '<path d="M'+origin.map((v,j)=>v+delta[j]*.23).join(' ')+' L'+origin.map((v,j)=>v+delta[j]*.72).join(' ')+'" class="od-offset" marker-end="url(#od-arrow)"/>'+marker(...end,'miss')+sprite(key,end[0]-26,end[1]-26,52)+'</g>';
 }
 return s;
}
function call(){
 return sky+home(-200,-160,790)+'<ellipse cx="200" cy="295" rx="165" ry="57" fill="#b1bd8c"/><ellipse cx="225" cy="307" rx="95" ry="17" fill="#536f46" opacity=".25"/>'+
 resident('pippa','anticipate',18,153,160)+'<g id="od-call-prop">'+sprite('call',157,140,216)+'</g>'+tag(232,351,'Waykeeper call',190);
}
function answer(){
 return sky+home(-38,-10,224)+'<path d="M0 290 Q145 245 400 275V400H0Z" fill="#a7bf9c"/>'+line('M114 130 Q242 57 282 250','id="od-flight-path"')+
 sprite('compass',185,175,202)+'<g id="od-mover">'+sprite('mail',-29,-29,58)+'</g>'+tag(269,365,'Your compass',158);
}
function board(demo){
 const lev=window.LEVELS[0],n=lev.size,g=310,x=45,y=68,cell=g/n,[pi,dir]=lev.solution[0],piece=lev.pieces[pi],start=piece.pos.slice(),result=simulateState(lev,lev.pieces.map(p=>p.pos.slice()),0,pi,dir);
 if(!result?.capture)throw Error('Opening demonstration must match the authentic first route');
 const center=rc=>[x+(rc[1]+.5)*cell,y+(rc[0]+.5)*cell];
 const [sx,sy]=center(start),[ex,ey]=center([result.r,result.c]),[nr,nc]=lev.nests[pi];
 let s='<rect width="400" height="400" fill="#d8e1c7"/>'+pic(ART+'continuous-oak.svg?v=27',20,9,360,382,'class="od-board-material"')+
 '<rect x="20" y="9" width="360" height="382" rx="18" fill="none" stroke="#846344" stroke-width="3"/>'+
 label(200,31,'WAYKEEPER ROUTE MODEL','class="od-board-heading"')+
 tag(114,49,'Bakery Perch',160)+tag(286,49,'Little Home Porch',178);
 const rocks=new Set(lev.rocks.map(p=>p.join(',')));
 for(let r=0;r<n;r++)for(let c=0;c<n;c++){
  let tx=x+c*cell,ty=y+r*cell;
  s+='<rect x="'+(tx+1)+'" y="'+(ty+1)+'" width="'+(cell-3)+'" height="'+(cell-3)+'" rx="7" fill="#eadab4" stroke="#bba27b"/>';
  s+=pic(ART+'stone-tile.webp',tx+2,ty+2,cell-4,cell-4,'opacity=".58"');
  if(rocks.has(r+','+c))s+=pic(ART+'rock.webp',tx+3,ty+3,cell-6,cell-6);
 }
 s+=pic(ART+'nest-'+piece.color+'.webp',x+nc*cell,y+nr*cell,cell,cell,'id="od-demo-nest"')+
 '<path d="M0 -10 C-3 -4 -11 1 -11 6 C-11 13 -3 14 0 8 C1 11 3 13 6 13 H-6 C-3 12 -1 10 0 8 C3 14 11 13 11 6 C11 1 3 -4 0 -10Z" transform="translate('+ex+' '+ey+') scale(.72)" fill="#2b4a3c"/>';
 if(demo){
  // Leave the resident and nest legible at both endpoints; direction comes from the witnessed route.
  const distance=Math.hypot(ex-sx,ey-sy),ux=(ex-sx)/distance,uy=(ey-sy)/distance,gap=Math.min(cell*.55,distance*.25);
  s+='<path id="od-demo-arrow" d="M'+(sx+ux*gap)+' '+(sy+uy*gap)+' L'+(ex-ux*gap)+' '+(ey-uy*gap)+'" stroke="#53755e" stroke-width="4" stroke-dasharray="8 8" stroke-linecap="round" fill="none" marker-end="url(#od-demo-arrowhead)" opacity=".9"/>';
 }
 // Model annotations are not puzzle cells: identify the witnessed start and matching destination.
 const annotation=(id,word,cx,cy)=>'<g id="'+id+'" pointer-events="none"><rect x="'+(cx-cell*.98)+'" y="'+(cy-12)+'" width="'+(cell*.66)+'" height="24" rx="8" fill="#fff4d9" stroke="#a38a63"/>'+label(cx-cell*.65,cy+4,word,'class="od-board-annotation"')+'<path d="M'+(cx-cell*.32)+' '+cy+' h'+(cell*.09)+'" stroke="#6b795e" stroke-width="2" stroke-linecap="round"/></g>';
 s+=annotation('od-start-label','Start',sx,sy)+annotation('od-home-label','Home',ex,ey);
 const key='board-'+piece.color+'-'+piece.suit+'-'+(piece.expression||'happy');
 const file=window.LatchlingsArtV2Pack?.assets[key]||ART+'board-'+piece.color+'-'+piece.suit+'-happy.webp';
 s+='<g id="od-demo-piece" transform="translate('+sx+' '+sy+')" data-origin="'+start.join(',')+'" data-end="'+result.r+','+result.c+'">'+pic(file,-cell*.57,-cell*.57,cell*1.14,cell*1.14)+'</g>';
 return {body:s,route:{start:[sx,sy],end:[ex,ey],path:result.path.map(center),length:result.path.length}};
}
function finalHome(){
 return sky+home(7,-12,388)+'<g id="od-final-residents">'+resident('bramble','idle',81,180,91)+resident('pippa','idle',207,176,91)+'</g>'+tag(200,363,'Little Home',154);
}
function stop(){epoch++;cancelAnimationFrame(raf);raf=0;if(movePlaying){window.LatchlingsSFX?.cancelMoveSound?.();movePlaying=false}window.LatchlingsSFX?.endStory();}
const smooth=t=>t*t*(3-2*t);
function timeline(shot,route){
 const scene=root.querySelector('.od-scene'),flight=scene.querySelector('#od-flight-path'),mover=scene.querySelector('#od-mover'),detail=scene.querySelector('#od-miss-detail'),rows=[...scene.querySelectorAll('.od-clue-row')],piece=scene.querySelector('#od-demo-piece'),id=++epoch,start=performance.now();let launched=false,arrived=false;
 function draw(ms,quiet=false){
  // The opening establishes ordinary island drift, with a successful route
  // tracking the registered porch instead of a fixed screen-space endpoint.
  const island=scene.querySelector('#od-drifting-home');
  if(island&&flight){
   const t=smooth(Math.max(0,Math.min(1,ms/shot.duration))),dx=-8+16*t,dy=3-6*t,[px,py]=worldPorch();
   island.setAttribute('transform','translate('+dx+' '+dy+')');
   flight.setAttribute('d','M113 145 Q'+(200+dx*.5)+' '+(87+dy*.5)+' '+(px+dx)+' '+(py+dy));
  }
  if(flight&&mover){
   const t=Math.max(0,Math.min(1,(ms-650)/1550)),pt=flight.getPointAtLength(flight.getTotalLength()*smooth(t));mover.setAttribute('transform','translate('+pt.x+' '+pt.y+')');
   if(!quiet&&t>0&&!launched){launched=true;window.LatchlingsSFX?.openingTravel(index===0?2:index===1?4:index===2?6:index===3?7:15,'start')}
   if(t===1){if(detail)detail.setAttribute('opacity','1');if(!quiet&&!arrived){arrived=true;window.LatchlingsSFX?.openingTravel(index===0?2:index===1?4:index===2?6:index===3?7:15,'arrival')}}
  }
  for(const actor of scene.querySelectorAll('.od-grounded-resident')){
   const reaction=actor.querySelector('.od-reaction'),pose=ms<2200?'anticipate':'settle';
   if(reaction.dataset.pose!==pose){reaction.dataset.pose=pose;reaction.querySelector('image').setAttribute('href',HOME+actor.dataset.name+'-'+pose+'.webp')}
   const t=Math.max(0,Math.min(1,(ms-2200)/450)),pulse=Math.sin(Math.PI*t);
   reaction.setAttribute('transform','scale('+(1+.035*pulse)+' '+(1-.06*pulse)+')');
  }
  const callProp=scene.querySelector('#od-call-prop'),finalResidents=scene.querySelector('#od-final-residents');
  if(callProp){const t=Math.max(0,Math.min(1,(ms-400)/650));callProp.setAttribute('transform','translate(0 '+(-8*Math.sin(Math.PI*t))+')')}
  if(finalResidents){const t=Math.max(0,Math.min(1,(ms-550)/800));finalResidents.setAttribute('transform','translate(0 '+(-4*Math.sin(Math.PI*t))+')')}
  rows.forEach((r,i)=>r.setAttribute('opacity',String(Math.max(.12,Math.min(1,(ms-450-i*650)/300)))));
  if(shot.id==='demo'&&piece&&route){
   const t=Math.max(0,Math.min(1,(ms-1050)/750)),points=[route.start,...route.path],pos=t*(points.length-1),i=Math.min(points.length-2,Math.floor(pos)),p=points[i],q=points[i+1],k=pos-i;
   const scale=t===1?.83:1;piece.setAttribute('transform','translate('+(p[0]+(q[0]-p[0])*k)+' '+(p[1]+(q[1]-p[1])*k)+') scale('+scale+')');
   if(t>0&&!launched&&!quiet){launched=true;movePlaying=true;window.LatchlingsSFX?.startMove(route.length)}
   if(t===1){scene.dataset.arrived='true';scene.querySelector('#od-demo-arrow')?.setAttribute('opacity','.72');if(!arrived&&!quiet){arrived=true;window.LatchlingsSFX?.endMove('nest',true);movePlaying=false;}}
  }
  scene.dataset.elapsed=String(Math.round(ms));if(ms>=shot.duration){scene.dataset.settled='true';}
 }
 if(reduce()){draw(shot.duration,true);return}
 draw(0);
 const tick=now=>{if(id!==epoch||!root)return;if(reduce()){draw(shot.duration,true);if(movePlaying){window.LatchlingsSFX?.cancelMoveSound?.();movePlaying=false}window.LatchlingsSFX?.endStory();return}const ms=Math.min(shot.duration,now-start);draw(ms);if(ms<shot.duration)raf=requestAnimationFrame(tick);};
 raf=requestAnimationFrame(tick);
}
function render(){
 stop();const shot=SHOTS[index],stage=root.querySelector('#cinematicStage');root.dataset.directedShot=shot.id;root.dataset.cinematic='opening';root.dataset.visual='opening-directed';root.dataset.openingStep=String(index+1);root.dataset.beat=String(index);
 root.querySelectorAll('.cin-opening-dialogue-dock,.cin-scene-detail').forEach(e=>e.remove());
 root.querySelector('#cinematicChapter').textContent='Before Level 1';root.querySelector('#cinematicTitle').textContent='The Morning the Routes Missed';root.querySelector('#cinematicBeat').textContent=shot.title;root.querySelector('#cinematicCounter').textContent=(index+1)+' / '+SHOTS.length;
 const lines=root.querySelector('#cinematicLines');lines.hidden=false;lines.innerHTML='<p class="od-copy"><strong>'+escape(shot.speaker)+'</strong><span>'+escape(shot.copy)+'</span></p>';
 root.querySelector('#cinematicNext').textContent=shot.button||'Continue';root.querySelector('#cinematicProgress').innerHTML=SHOTS.map((_,i)=>'<i class="'+(i===index?'active':i<index?'done':'')+'"></i>').join('');
 let body,route;switch(shot.id){case 'world':body=world();break;case 'breakfast':case 'water':case 'shortcut':body=errand(shot.id);break;case 'clue':body=clue();break;case 'call':body=call();break;case 'answer':body=answer();break;case 'model':case 'demo':{const b=board(shot.id==='demo');body=b.body;route=b.route;break}case 'home':body=finalHome();break}
 stage.innerHTML=frame(body);root.classList.add('beat-ready');root.querySelector('.cinematic-copy').scrollTop=0;
 const cue=[2,4,6,7,10,13,15,18,20,21][index];window.LatchlingsSFX?.storyCue('opening','opening-continuous',cue,0,true);window.LatchlingsAmbience?.scene('opening','opening-directed',cue);
 timeline(shot,route);
}
function mount(el){root=el;index=0;render()}
function next(){if(!root||index===SHOTS.length-1)return false;index++;render();return true}
function dispose(){stop();if(root){root.querySelector('#cinematicStage').replaceChildren();root.removeAttribute('data-directed-shot');root.removeAttribute('data-opening-step')}root=null}
window.LatchlingsOpeningDirector=Object.freeze({shots:SHOTS.map(s=>({...s})),mount,next,dispose,get index(){return index}});
})();
