'use strict';
// Fit visible single-line labels only; never change text, control dimensions, or narrative copy.
(function(){
 const extra='.home-primary-copy strong,.home-primary-copy small,.hud-stat-copy b,.hud-label,.game-chapter-name,.game-heading .game-title,.moves-box span,.moves-box strong,.atlas-chapter-current b,.atlas-chapter-current span,.atlas-range-current span,.atlas-range-current b,.atlas-range-current small,.atlas-node-detail strong,.atlas-node-detail span,.story-rail-meta strong,.story-rail-meta span,.atlas-pennant';
 const roots='button,[role="button"],[role="tab"],'+extra;
 const records=new WeakMap();let scheduled=false;
 const direct=el=>Array.from(el.childNodes).filter(n=>n.nodeType===3&&n.textContent.trim());
 function visible(el){return !!el.getClientRects().length&&getComputedStyle(el).visibility==='visible'&&!el.closest('[hidden],[aria-hidden="true"],svg,.sr-only,.visually-hidden');}
 function targets(){
  const out=new Set();
  for(const root of document.querySelectorAll(roots)){
   if(!visible(root)||root.closest('#board,.scene,.cinematic-mode #c2'))continue;
   if(direct(root).length)out.add(root);
   if(root.matches('button,[role="button"],[role="tab"]'))for(const child of root.querySelectorAll('span,b,strong,small,em,label'))if(visible(child)&&direct(child).length)out.add(child);
  }
  return [...out];
 }
 function textRects(el){return direct(el).flatMap(n=>{const range=document.createRange();range.selectNodeContents(n);return [...range.getClientRects()].filter(r=>r.width>0&&r.height>0)})}
 function box(el){const r=el.getBoundingClientRect(),s=getComputedStyle(el);return {left:r.left+(parseFloat(s.borderLeftWidth)||0)+(parseFloat(s.paddingLeft)||0),right:r.right-(parseFloat(s.borderRightWidth)||0)-(parseFloat(s.paddingRight)||0)}}
 function limits(el){const own=getComputedStyle(el),owner=el.closest('button,[role="button"],[role="tab"],.hud-stat,.game-heading,.moves-box,.atlas-chapter-current,.atlas-range-current,.atlas-node-detail,.story-rail-meta');let l=-Infinity,r=Infinity;
  // The Next stop pennant is an intentionally external badge, with its own box.
  if(el.matches('.atlas-pennant')){const b=box(el);return {l:b.left,r:b.right,width:Math.max(0,b.right-b.left)}}
  if(own.display!=='inline'&&own.display!=='contents'&&el.clientWidth>0){const b=box(el);l=b.left;r=b.right}
  if(owner&&owner!==el){const b=box(owner);l=Math.max(l,b.left);r=Math.min(r,b.right)}
  if(!Number.isFinite(l)||!Number.isFinite(r)){const b=box(el.parentElement);l=b.left;r=b.right}
  return {l,r,width:Math.max(0,r-l)}
 }
 function restore(el,record){if(record.original)el.style.setProperty('font-size',record.original,record.priority);else el.style.removeProperty('font-size')}
 function fit(el){
  let record=records.get(el);const text=direct(el).map(n=>n.textContent).join(''),available=limits(el);
  if(available.width<1)return;
  const key=[text,Math.round(available.width*2),innerWidth,innerHeight,document.documentElement.dataset.textSize||'',document.fonts?.status].join('|');
  if(record?.key===key)return;
  if(record)restore(el,record);else record={original:el.style.getPropertyValue('font-size'),priority:el.style.getPropertyPriority('font-size')};
  el.style.setProperty('white-space','nowrap','important');el.style.setProperty('text-overflow','clip','important');
  const base=parseFloat(getComputedStyle(el).fontSize);if(!Number.isFinite(base)||base<=0)return;
  let size=base;
  for(let i=0;i<5;i++){const b=limits(el),rs=textRects(el);if(!rs.length||b.width<1)break;
   const left=Math.min(...rs.map(r=>r.left)),right=Math.max(...rs.map(r=>r.right)),width=right-left;
   if(width<=b.width+.3&&left>=b.l-.6&&right<=b.r+.6)break;
   const ratio=Math.min((b.width-.8)/Math.max(1,width),.96);const next=Math.max(6,Math.floor(size*ratio*10)/10);if(next>=size)break;size=next;el.style.setProperty('font-size',size+'px','important');
  }
  record.key=[text,Math.round(limits(el).width*2),innerWidth,innerHeight,document.documentElement.dataset.textSize||'',document.fonts?.status].join('|');records.set(el,record);
 }
 function refresh(){for(const el of targets())fit(el)}
 function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;refresh()})}
 function relevant(m){const el=m.target.nodeType===1?m.target:m.target.parentElement;if(!el||el.closest('#board,.scene'))return false;if(m.type==='attributes')return true;if(el.closest(roots))return true;return Array.from(m.addedNodes||[]).some(n=>n.nodeType===1&&(n.matches(roots)||n.querySelector(roots)))}
 new MutationObserver(ms=>{if(ms.some(relevant))schedule()}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','aria-hidden','data-screen','data-play-mode']});
 new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['data-text-size']});
 addEventListener('resize',schedule,{passive:true});addEventListener('load',schedule);document.addEventListener('click',schedule,true);document.fonts?.ready.then(schedule);
 window.LatchlingsTextFit={refresh};schedule();
})();
