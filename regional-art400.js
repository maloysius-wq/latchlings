'use strict';
(function(){
 const regions=['meadows','lantern','lodestone','keep','prism','copperline','stormswitch','crown'];
 const islands=window.LatchlingsCinematicArtPack||{},propsPack=window.LatchlingsRegionalArtPack||{};
 const file=(key)=>{const a=islands[key];return a&&/^cinematic-art\/[a-z-]+\.webp$/.test(a.file)?a.file:null};
 const prop=(key)=>{const a=propsPack[key];return a&&/^regional-art\/[a-z-]+\.webp$/.test(a.file)?a.file:null};
 const set=(el,key,src)=>{if(!el||!src)return;el.dataset.regionalArt=key;el.style.setProperty('--regional-art','url("'+src+'")')};
 function atlas(map,chapter){
  const key=regions[chapter-1],src=file(key);if(!src||!map)return;
  set(map,key,src);set(map.querySelector('.atlas-scene'),key,src);
  for(const node of map.querySelectorAll('.atlas-node')){
   const island=node.querySelector('.atlas-island');set(island,key,src);
   // Named destinations keep their original unique milestone landmark and reward animations.
   if(!node.classList.contains('milestone'))node.dataset.regionalStop='true';
  }
  const medallion=document.querySelector('.atlas-chapter-medallion');set(medallion,key,src);
 }
 function game(game,chapter){
  const key=regions[chapter-1],src=file(key);if(!game||!src)return;
  set(game,key,src);
  // Purely decorative scenery behind original board and controls; no new hit targets.
  const wrap=game.querySelector('.board-wrap');
  if(wrap){let vignette=wrap.querySelector('.regional-board-vista');if(!vignette){vignette=document.createElement('i');vignette.className='regional-board-vista';vignette.setAttribute('aria-hidden','true');wrap.prepend(vignette)}set(vignette,key,src);for(const side of ['left','right']){const el=wrap.querySelector('.theme-flourish.'+side);set(el,key,src)}}
 }
 function props(root){
  for(const [sel,key] of [['.production-telescope','telescope'],['.work-prop.route-marker','route-marker'],['.work-prop.anchor-ring','anchor-tool'],['.work-prop.map-roll','map-table'],['.cin-automation .machine','router'],['.cin-unattended-desk','empty-desk']]){
   root.querySelectorAll(sel).forEach(el=>{const src=prop(key);if(!src)return;set(el,key,src);el.classList.add('modeled-scene-prop');el.style.setProperty('background-image','url("'+src+'")','important');el.style.setProperty('background-color','transparent','important');el.style.setProperty('background-repeat','no-repeat','important');el.style.setProperty('background-size','contain','important');el.style.setProperty('background-position','center','important')});
  }
 }
 window.LatchlingsRegionalArt=Object.freeze({atlas,game,props});
})();