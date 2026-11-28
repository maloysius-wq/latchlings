'use strict';
(function(){
 const params=new URLSearchParams(location.search),pack=window.LatchlingsHomeArtPack;
 if(params.get('c')!=='2'||params.get('embed')!=='1'||params.get('cinematic')==='1'||!pack||pack.version!==1)return;
 const sprites=pack.sprites,anchors=sprites.home.anchors,N=350;
 const names=['Pippa','Bramble','Rowan','Pip','Tansy'];
 const base={Pippa:[.567,.655],Bramble:[.327,.502],Rowan:[.753,.558],Pip:[.385,.608],Tansy:[.445,.620]};
 const memory={mailbox:[.448,.568],pennant:[.495,.55],anchor:[.727,.620],bunting:[.656,.554],telescope:[.783,.596],relic:[.687,.647],dock:[.340,.624]};
 const targets={'potting table':base.Pippa,'yellow flowers':[.603,.648],'blue flowers':[.573,.626],'cottage porch':base.Bramble,'garden path':[.397,.582],'tree path':base.Rowan,'old tree':[.739,.544]};
 const childTargets={'yard ball':null,'old route marker':[.382,.576],'tree path':[.643,.606],'distant porch lights':[.472,.569],'visitor pennant':memory.pennant};
 const shifted=(el,step,point)=>{const b=base[el.dataset.resident];return point&&b?{...step,x:(point[0]-b[0])*N,y:(point[1]-b[1])*N}:step};
 const pathFor=key=>{const s=sprites[key];if(!s||!/^home-art\/[a-z-]+\.webp$/.test(s.file))throw Error('Invalid home asset');return s.file};
 function install(){
  const island=document.querySelector('#c2 .island-model');if(!island)return;
  const scene=new Image();scene.className='modeled-island';scene.alt='';scene.src=pathFor('home');
  const entries=names.map(name=>{const el=island.querySelector('[data-resident="'+name+'"]'),key=name.toLowerCase()+'-idle',s=sprites[key],size=name==='Pip'||name==='Tansy'?43:52;return {el,name,s,size,key}});
  if(entries.some(x=>!x.el||!x.s?.anchors?.feet))return;
  // Keep actual resident/keepsake nodes: existing story, animation and event handlers own them.
  island.prepend(scene);
  for(const {el,name,s,size,key} of entries){const b=base[name],pic=new Image();pic.className='modeled-resident-image';pic.alt='';pic.src=pathFor(key);el.append(pic);el.dataset.modeledResident=name;el.style.setProperty('width',size+'px','important');el.style.setProperty('height',size+'px','important');el.style.setProperty('left',(b[0]*N-s.anchors.feet[0]*size)+'px','important');el.style.setProperty('top',(b[1]*N-s.anchors.feet[1]*size)+'px','important');
   const sync=()=>{const pose=el.dataset.motionState==='moving'?'glide':el.classList.contains('work-active')||el.classList.contains('behavior-active')?'anticipate':'idle',src=pathFor(name.toLowerCase()+'-'+pose);if(pic.getAttribute('src')!==src)pic.src=src};
   new MutationObserver(sync).observe(el,{attributes:true,attributeFilter:['class','data-motion-state']});sync();
  }
  for(const [key,point] of Object.entries(memory)){const el=island.querySelector('[data-memory="'+key+'"]');if(el){el.style.left=(point[0]*N-8)+'px';el.style.top=(point[1]*N-20)+'px'}}
  const ball=island.querySelector('.play-ball');ball.style.left=(.416*N-4)+'px';ball.style.top=(.630*N-4)+'px';
  document.documentElement.dataset.homeArt='v2';
 }
 window.LatchlingsModeledHome={install,adultStep:(el,step)=>shifted(el,step,step.keepsake?memory[step.keepsake]:targets[step.target]||base[el.dataset.resident]),childStep:(el,step)=>shifted(el,step,childTargets[step.target]||base[el.dataset.resident])};
})();
