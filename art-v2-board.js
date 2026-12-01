'use strict';
// Presentation-only adapter. The generated pack is optional; absent pack leaves original art intact.
// Original game owns all geometry, interaction, aria labels, selection, animations and state.
(function(){
 const pack=window.LatchlingsArtV2Pack;if(!pack||pack.version!==1)return;
 const art=pack.assets,board=document.getElementById('board');if(!board)return;
 const safe=(key)=>Object.hasOwn(art,key)&&/^art-v2\/[a-z0-9-]+\.(webp|svg)$/.test(art[key])?art[key]:null;
 const set=(el,key)=>{if(!el)return;const file=safe(key);if(!file)return;el.dataset.artV2=key;el.style.setProperty('--art-v2-image','url("'+file+'")');el.style.setProperty('background-image',el.classList.contains('latchling')?'var(--sprite-frame,var(--art-v2-image))':'url("'+file+'")','important');el.style.setProperty('background-blend-mode','normal','important');el.style.setProperty('background-color','transparent','important');el.style.setProperty('background-size',el.classList.contains('latchling')?(board.dataset.denseArt==='true'?'calc(143% + var(--idle-art-x,0%)) calc(143% + var(--idle-art-y,0%))':'calc(132% + var(--idle-art-x,0%)) calc(132% + var(--idle-art-y,0%))'):'contain','important');el.style.setProperty('background-position',el.classList.contains('latchling')?'50% calc(82% + var(--idle-art-bob,0%))':'center','important');el.style.setProperty('background-repeat','no-repeat','important')};
 // Preload the matching eyelid frame; keep the baked suit crest on every frame.
 const frames=new Map();
 function readyFrame(file){
  if(!frames.has(file)){const image=new Image();image.src=file;frames.set(file,image.decode().then(()=>true,()=>false))}
  return frames.get(file);
 }
 function blinkFrame(el,p,expr){
  const key='board-'+p.color+'-'+p.suit+'-'+(expr==='sleepy'?'happy':'sleepy'),file=safe(key);
  if(!file)return;readyFrame(file).then(ok=>{if(ok&&el.isConnected){el.style.setProperty('--blink-frame','url("'+file+'")');el.dataset.blinkReady='true'}});
 }
 const rock=safe('rock'),stone=safe('stone-tile'),wood='art-v2/continuous-oak.svg?v=27';
 if(!rock||!stone||!wood)return;
 board.classList.add('art-v2-board');board.style.setProperty('--art-v2-stone','url("'+stone+'")');board.style.setProperty('--art-v2-wood','url("'+wood+'")');
 const dioramaRoot='assets/diorama/sunpetal/';
 const propNames={rock:'Mossy boulder',stump:'Tree stump',planter:'Flower planter',crate:'Timber crate',hay:'Hay bale',barrel:'Wooden barrel'};
 // Register the additional pack entries so the active art registry describes the actual visible sprites.
 for(const key of Object.keys(propNames))art['sunpetal-'+key]=dioramaRoot+key+'.webp';
 // Stable across retries, reloads and render refreshes. Each stretch has its own curated obstacle vocabulary.
 const propsByStretch=[['rock','planter','stump','rock','crate'],['stump','rock','barrel','planter','stump'],['hay','rock','planter','hay','barrel'],['crate','barrel','stump','crate','rock'],['rock','hay','planter','barrel','stump']];
 const hash=(id,r,c)=>{let h=(Math.imul(id,2654435761)^Math.imul(r+1,1597334677)^Math.imul(c+1,3812015801))>>>0;h^=h>>>16;h=Math.imul(h,2246822519)>>>0;return (h^(h>>>13))>>>0};
 const rim=()=>{let e=board.querySelector('.diorama-rim');if(!e){e=document.createElement('span');e.className='diorama-rim';e.setAttribute('aria-hidden','true');e.innerHTML='<i></i><i></i><i></i><i></i>';board.append(e)}return e};
 const cell=(r,c)=>board.querySelector('.cell[data-r="'+r+'"][data-c="'+c+'"]');
 function refresh(lev,positions,mask){
  if(!lev||!Array.isArray(positions))return;
  board.dataset.denseArt=String(lev.size>=7||lev.pieces.length>=4);const chapter=Math.ceil(lev.id/50),tints=['#f2efd8','#b8c5a8','#b8c9ce','#d7c2d6','#c6dfc7','#e4c6a3','#b4cad0','#c8c9e3'];
  const meadow=chapter===1,stretch=Math.min(5,Math.max(1,Math.ceil(lev.id/10)));
  if(meadow){board.dataset.diorama='sunpetal';board.dataset.dioramaStretch=String(stretch);rim()}else{delete board.dataset.diorama;delete board.dataset.dioramaStretch;board.querySelector('.diorama-rim')?.remove()}
  board.style.setProperty('background-image','url("'+wood+'")','important');board.style.setProperty('background-size','100% 100%','important');board.style.setProperty('background-repeat','no-repeat','important');board.style.setProperty('background-position','center','important');board.style.setProperty('background-blend-mode','normal','important');
  board.querySelectorAll('.cell').forEach(el=>{el.style.setProperty('background-image','var(--cell-range-pattern,none),url("'+stone+'")','important');el.style.setProperty('background-size','var(--cell-range-size,100% 100%),cover','important');el.style.setProperty('background-color',tints[chapter-1]||tints[0],'important');el.style.setProperty('background-blend-mode','soft-light,multiply','important')});
  if(meadow)board.querySelectorAll('.cell').forEach(el=>{const r=+el.dataset.r,c=+el.dataset.c,v=hash(lev.id,r,c)%4;el.dataset.dioramaTile=String(v);el.style.setProperty('background-image','url("'+dioramaRoot+'paving-'+stretch+'-'+v+'.svg")','important');el.style.setProperty('background-size','100% 100%','important');el.style.setProperty('background-color','transparent','important');el.style.setProperty('background-blend-mode','normal','important');el.style.setProperty('background-position','center','important')});
  board.querySelectorAll('.latchling[data-pi]').forEach(el=>{const i=Number(el.dataset.pi),p=lev.pieces[i];if(!p)return;const expr=[...el.classList].find(x=>x.startsWith('expr-'))?.slice(5)||'happy';set(el,'board-'+p.color+'-'+p.suit+'-'+expr);blinkFrame(el,p,expr)});
  for(const [r,c] of lev.rocks||[]){const el=cell(r,c)?.querySelector('.rock');set(el,'rock');if(!el)continue;if(meadow){const group=propsByStretch[stretch-1],key=lev.id===1?'rock':group[hash(lev.id,r,c)%group.length],file=dioramaRoot+key+'.webp';el.dataset.dioramaProp=key;el.dataset.artV2='sunpetal-'+key;el.style.setProperty('--art-v2-image','url("'+file+'")');el.style.setProperty('background-image','url("'+file+'")','important');el.setAttribute('aria-label',propNames[key]+' · fixed obstacle');el.style.setProperty('--prop-delay',(-hash(lev.id,r,c)%80/10)+'s')}else{delete el.dataset.dioramaProp;el.setAttribute('aria-label','Rock stopper')}}
  for(let i=0;i<lev.nests.length;i++){const [r,c]=lev.nests[i];set(cell(r,c)?.querySelector('.nest'),'nest-'+lev.pieces[i].color+(positions[i]?'':'-resolved'))}
  for(const [r,c] of lev.anchors||[])set(cell(r,c)?.querySelector('.anchor'),'anchor');
  for(const [r,c,s] of lev.suitGates||[])set(cell(r,c)?.querySelector('.gate.suit'),'suit-'+s);
  for(const [r,c,s] of lev.colorGates||[])set(cell(r,c)?.querySelector('.gate.color'),'color-'+s);
  for(const [r,c,d] of lev.rails||[])set(cell(r,c)?.querySelector('.rail'),'rail-'+d.toLowerCase());
  for(const [r,c,d] of lev.turners||[])set(cell(r,c)?.querySelector('.turner'),'turner-'+d.toLowerCase());
  for(const [r,c,n] of lev.switches||[])set(cell(r,c)?.querySelector('.switch-tile'),'switch-'+n+((mask&(1<<n))?'-on':'-off'));
  for(const [r,c,n] of lev.doors||[])set(cell(r,c)?.querySelector('.door-tile'),'door-'+n+((mask&(1<<n))?'-open':'-closed'));
 }
 window.LatchlingsArtV2=Object.freeze({refresh});
})();
