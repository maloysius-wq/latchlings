'use strict';
(function(){
 const names=['Pippa','Bramble','Rowan','Pip','Tansy'],colors={'#4c8ff4':'blue','#f6b737':'gold','#66bd72':'mint'};
 const regionIds=['meadows','lantern','lodestone','keep','prism','copperline','stormswitch','crown'];
 const pack=window.LatchlingsCinematicArtPack||{};
 const asset=k=>{const a=pack[k];return a&&/^cinematic-art\/[a-z-]+\.webp$/.test(a.file)?a:null};
 const url=p=>'url("'+p+'")';
 function skin(el,file){el.style.setProperty('--modeled-art',url(file));el.style.setProperty('background-image',url(file),'important');el.style.setProperty('background-color','transparent','important');el.style.setProperty('background-position','center','important');el.style.setProperty('background-repeat','no-repeat','important');el.style.setProperty('background-size',el.matches('.cin-character,.story-character-avatar,.rail-latchling')?'137% 137%':'100% 100%','important');el.dataset.modeledArt='true'}
 function island(el,key,anchor){
  const a=asset(key);if(!a)return;
  el.dataset.regionArt=key;el.__modeledRouteAnchor=a.anchor;
  // The compact Homeward map has an established route/label layout. Keep its
  // transfer anchor and register a small miniature to it, without moving edges.
  if(el.closest('.cin-network.mini')&&anchor){
   const layer=document.createElement('i');layer.className='modeled-map-miniature';layer.setAttribute('aria-hidden','true');
   layer.style.left=(50-78*a.anchor[0])+'%';layer.style.top='calc('+(100-84*a.anchor[1])+'% - 2px)';
   skin(layer,a.file);el.insertBefore(layer,el.firstChild);return;
  }
  skin(el,a.file);
  if(anchor){anchor.style.setProperty('left',a.anchor[0]*100+'%','important');anchor.style.setProperty('top',a.anchor[1]*100+'%','important');anchor.style.setProperty('bottom','auto','important');anchor.style.setProperty('translate','-50% -50%','important')}
 }
 function portraits(root){
  root.querySelectorAll('.cin-character[data-character],.story-character-avatar[data-character],.rail-latchling[data-character]').forEach(el=>{
   if(el.dataset.modeledArt||!names.includes(el.dataset.character)||el.classList.contains('modeled-dialogue-portrait'))return;
   skin(el,'title-island-concepts/home-art/'+el.dataset.character.toLowerCase()+'-idle.webp');
  });
  root.querySelectorAll('.cin-character.helper').forEach(el=>{
   if(el.dataset.modeledArt)return;
   const color=colors[el.style.getPropertyValue('--cin-color')],suit=color==='blue'?'spade':color==='gold'?'diamond':color==='mint'?'club':null;
   if(color&&suit)skin(el,'art-v2/board-'+color+'-'+suit+'-happy.webp');
  });
 }
 function decorate(root){
  portraits(root);window.LatchlingsRegionalArt?.props(root);
  root.querySelectorAll('[data-network-node]').forEach(el=>island(el,el.dataset.networkNode,el.querySelector('[data-network-anchor]')));
  root.querySelectorAll('.action-island').forEach(el=>{const key=el.classList.contains('place-home')?'home':el.classList.contains('place-porch')?'porch':el.classList.contains('kind-depot')?'copperline':'prism';island(el,key,el.querySelector('.action-landing'))});
  root.querySelectorAll('.cin-islands > .cin-island').forEach((el,i)=>island(el,['meadows','lantern','lodestone','home','porch'][i%5]));
  root.querySelectorAll('.porch-far-island').forEach(el=>{
   island(el,'porch');const a=asset('porch'),deck=el.querySelector('.porch-deck');
   if(a&&deck){deck.style.setProperty('left',a.anchor[0]*100+'%','important');deck.style.setProperty('top',a.anchor[1]*100+'%','important');deck.style.setProperty('width','12px','important');deck.style.setProperty('height','10px','important');deck.style.setProperty('translate','-50% -50%','important')}
  });
  for(const [selector,key] of [['.action-courier','mail'],['.breakfast-basket-traveler','basket']])root.querySelectorAll(selector).forEach(el=>skin(el,'opening-art/'+key+'.webp'));
 }
 window.LatchlingsCinematicArt={decorate};
 // Story cards and gameplay rails can be replaced independently of cinematic rendering.
 function start(){portraits(document);const observer=new MutationObserver(records=>{for(const r of records)for(const node of r.addedNodes)if(node.nodeType===1){if(node.matches('.cin-character,.story-character-avatar,.rail-latchling'))portraits(node.parentElement);else portraits(node)}});observer.observe(document.body,{childList:true,subtree:true})}
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();