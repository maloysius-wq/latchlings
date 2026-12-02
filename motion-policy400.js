'use strict';
// Keep the browser's actual system preference intact. Explicit choices override only
// authored motion media rules in this same-origin document, never global matchMedia.
(function(){
 const query=matchMedia('(prefers-reduced-motion: reduce)'),saved=new WeakMap();
 const valid=p=>p==='full'||p==='reduced'?p:'system';
 const reduced=(p=document.documentElement.dataset.motion)=>valid(p)==='reduced'||(valid(p)==='system'&&query.matches);
 function visit(rules,p){
  for(const rule of rules){
   if(rule.media&&typeof rule.media.mediaText==='string'){
    const original=saved.get(rule)||rule.media.mediaText;
    const match=original.match(/^\(\s*prefers-reduced-motion\s*:\s*(reduce|no-preference)\s*\)$/i);
    if(match){saved.set(rule,original);const want=p==='system'?original:(match[1]===(p==='reduced'?'reduce':'no-preference')?'all':'not all');if(rule.media.mediaText!==want)rule.media.mediaText=want;}
   }
   if(rule.cssRules)visit(rule.cssRules,p);
  }
 }
 function apply(p=document.documentElement.dataset.motion){
  p=valid(p);const root=document.documentElement;if(root.dataset.motion!==p)root.dataset.motion=p;const effective=reduced(p)?'reduced':'full';if(root.dataset.motionEffective!==effective)root.dataset.motionEffective=effective;
  for(const sheet of document.styleSheets){try{visit(sheet.cssRules,p)}catch(e){if(e.name!=='SecurityError')throw e;}}
 }
 const label=p=>'Motion: '+(p==='full'?'Full':p==='reduced'?'Reduced':query.matches?'System (Reduced)':'System (Full)');
 window.LatchlingsMotionPolicy={query,reduced,apply,label};
 query.addEventListener?.('change',()=>apply());
 new MutationObserver(()=>{const p=valid(document.documentElement.dataset.motion);if(document.documentElement.dataset.motionEffective!==(reduced(p)?'reduced':'full'))apply(p);else if(p!==lastApplied){lastApplied=p;apply(p)}}).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
 let lastApplied=valid(document.documentElement.dataset.motion);apply(lastApplied);
 addEventListener('load',()=>apply(),{once:true});
})();
