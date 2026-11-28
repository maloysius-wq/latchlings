'use strict';
(function(){
 const params=new URLSearchParams(location.search),pack=window.LatchlingsHomeArtPack;
 if(params.get('c')!=='2'||params.get('embed')!=='1'||(params.get('cinematic')==='1'&&params.get('opening')!=='1')||!pack||pack.version!==1)return;
 const sprites=pack.sprites,anchors=sprites.home.anchors,N=350;
 const names=['Pippa','Bramble','Rowan','Pip','Tansy'],cinematic=params.get('opening')==='1';
 // Measured against the actual 768px baked home, not legacy CSS geometry.
 const rects={cottage:[.247,.125,.398,.398],tree:[.603,.222,.312,.334],rock:[.174,.456,.044,.038]};
 const centerPoints={porch:anchors.porchStep,garden:anchors.garden,rock:[150/768,365/768],call:[.65,.48],'home-center':anchors.arrival};
 function putRect(el,r){if(!el)return;for(const [k,v] of Object.entries({left:r[0]*N,top:r[1]*N,width:r[2]*N,height:r[3]*N}))el.style.setProperty(k,v+'px','important');el.style.setProperty('transform','none','important')}
 function mark(island,name,point,w=.026,h=.026){const e=document.createElement('i');e.className='modeled-landmark';e.dataset.modeledLandmark=name;e.setAttribute('aria-hidden','true');putRect(e,[point[0]-w/2,point[1]-h/2,w,h]);island.append(e);return e}
 function register(island){
  const cottage=island.querySelector('.cottage'),tree=island.querySelector('.little-home-tree'),rock=island.querySelector('.rock.r1');
  putRect(cottage,rects.cottage);putRect(tree,rects.tree);putRect(rock,[centerPoints.rock[0]-.022,centerPoints.rock[1]-.019,.044,.038]);
  const door=cottage.querySelector('.door'),a=centerPoints.porch;putRect(door,[a[0]-rects.cottage[0]-.036,a[1]-rects.cottage[1]-.018,.072,.036]);door.style.setProperty('bottom','auto','important');
  const garden=centerPoints.garden;[...island.querySelectorAll('.flower.f1,.flower.f2,.flower.f3')].forEach((el,i)=>putRect(el,[garden[0]-.065+i*.045,garden[1]-.028,.04,.056]));
  mark(island,'call',centerPoints.call);mark(island,'home-center',centerPoints['home-center'],.012,.012);
  island.dataset.landmarks='baked-home-v1';
 }
 // Ground positions are shared by the title and Opening. Bounds are the measured alpha-union
 // of the four existing 256px poses, so a transparent square cannot pretend to be a character.
 const base={Pippa:anchors.gardenWalk,Bramble:anchors.porch,Rowan:[.83,.55],Pip:[.36,.66],Tansy:[.45,.665]};
 const bounds={Pippa:[41,32,216,241],Bramble:[29,61,227,240],Rowan:[45,14,211,242],Pip:[54,73,202,240],Tansy:[51,84,205,240]};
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
  island.prepend(scene);register(island);
  for(const {el,name,s,size,key} of entries){const b=base[name],pic=new Image();pic.className='modeled-resident-image';pic.alt='';pic.src=pathFor(key);el.append(pic);el.dataset.modeledResident=name;const [l,t,r,bottom]=bounds[name].map(v=>v/256);
   el.style.setProperty('width',((r-l)*size)+'px','important');el.style.setProperty('height',((bottom-t)*size)+'px','important');el.style.setProperty('left',(b[0]*N-s.anchors.feet[0]*size+l*size)+'px','important');el.style.setProperty('top',(b[1]*N-s.anchors.feet[1]*size+t*size)+'px','important');
   pic.style.setProperty('width',size+'px','important');pic.style.setProperty('height',size+'px','important');pic.style.setProperty('left',(-l*size)+'px','important');pic.style.setProperty('top',(-t*size)+'px','important');
   const sync=()=>{const pose=cinematic?(el.dataset.openingPose||'idle'):el.dataset.motionState==='moving'?'glide':el.classList.contains('work-active')||el.classList.contains('behavior-active')?'anticipate':'idle',src=pathFor(name.toLowerCase()+'-'+pose);if(pic.getAttribute('src')!==src)pic.src=src};
   new MutationObserver(sync).observe(el,{attributes:true,attributeFilter:['class','data-motion-state','data-opening-pose']});sync();
  }
  for(const [key,point] of Object.entries(memory)){const el=island.querySelector('[data-memory="'+key+'"]');if(el){el.style.left=(point[0]*N-8)+'px';el.style.top=(point[1]*N-20)+'px'}}
  const ball=island.querySelector('.play-ball');ball.style.left=(.416*N-4)+'px';ball.style.top=(.630*N-4)+'px';
  document.documentElement.dataset.homeArt='v2';
 }
 const beatPoses={3:{Pippa:'anticipate',Bramble:'glide',Rowan:'settle'},4:{Bramble:'anticipate'},5:{Bramble:'settle'},6:{Pippa:'anticipate'},7:{Pip:'glide'},8:{Tansy:'anticipate',Pip:'settle'},9:{Pip:'anticipate'},10:{Rowan:'anticipate'},11:{Pippa:'settle',Bramble:'settle',Rowan:'settle',Pip:'settle',Tansy:'settle'},12:{Pippa:'anticipate'},13:{Pippa:'anticipate'},15:{Pippa:'glide'},16:{Pippa:'settle',Bramble:'anticipate'},17:{Pippa:'anticipate',Bramble:'anticipate',Rowan:'anticipate',Pip:'anticipate',Tansy:'anticipate'}};
 window.LatchlingsModeledHome={install,setBeat(step){if(!cinematic)return;document.documentElement.dataset.openingBeat=String(step);for(const el of document.querySelectorAll('#c2 [data-modeled-resident]'))el.dataset.openingPose=beatPoses[step]?.[el.dataset.resident]||'idle'},adultStep:(el,step)=>shifted(el,step,step.keepsake?memory[step.keepsake]:targets[step.target]||base[el.dataset.resident]),childStep:(el,step)=>shifted(el,step,childTargets[step.target]||base[el.dataset.resident])};
})();
