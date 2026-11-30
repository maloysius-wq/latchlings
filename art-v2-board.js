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
 const cell=(r,c)=>board.querySelector('.cell[data-r="'+r+'"][data-c="'+c+'"]');
 function refresh(lev,positions,mask){
  if(!lev||!Array.isArray(positions))return;
  board.dataset.denseArt=String(lev.size>=7||lev.pieces.length>=4);const chapter=Math.ceil(lev.id/50),tints=['#f2efd8','#b8c5a8','#b8c9ce','#d7c2d6','#c6dfc7','#e4c6a3','#b4cad0','#c8c9e3'];
  board.style.setProperty('background-image','url("'+wood+'")','important');board.style.setProperty('background-size','100% 100%','important');board.style.setProperty('background-repeat','no-repeat','important');board.style.setProperty('background-position','center','important');board.style.setProperty('background-blend-mode','normal','important');
  board.querySelectorAll('.cell').forEach(el=>{el.style.setProperty('background-image','var(--cell-range-pattern,none),url("'+stone+'")','important');el.style.setProperty('background-size','var(--cell-range-size,100% 100%),cover','important');el.style.setProperty('background-color',tints[chapter-1]||tints[0],'important');el.style.setProperty('background-blend-mode','soft-light,multiply','important')});
  board.querySelectorAll('.latchling[data-pi]').forEach(el=>{const i=Number(el.dataset.pi),p=lev.pieces[i];if(!p)return;const expr=[...el.classList].find(x=>x.startsWith('expr-'))?.slice(5)||'happy';set(el,'board-'+p.color+'-'+p.suit+'-'+expr);blinkFrame(el,p,expr)});
  for(const [r,c] of lev.rocks||[])set(cell(r,c)?.querySelector('.rock'),'rock');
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
