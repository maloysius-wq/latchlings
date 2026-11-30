'use strict';
(function(){
const API=window.LatchlingsCinematics;if(!API||!API.CINEMATICS)return;
const CAST={
 Pippa:{color:'#9a72df',light:'#c3a0f1',dark:'#724fbd',suit:'club',expr:'curious',role:'Organizer'},
 Bramble:{color:'#ef5f66',light:'#ff9297',dark:'#c33d49',suit:'diamond',expr:'smug',role:'Courier'},
 Rowan:{color:'#66bd72',light:'#94dc98',dark:'#469852',suit:'heart',expr:'happy',role:'Caretaker'},
 Pip:{color:'#4c8ff4',light:'#79aff9',dark:'#2e69c8',suit:'spade',expr:'determined',role:'Explorer',child:true},
 Tansy:{color:'#ef5f66',light:'#ff9297',dark:'#c33d49',suit:'heart',expr:'surprised',role:'Collector',child:true}
};
function escapeHtml(v){return String(v??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]))}
function suitSvg(s){
 if(s==='heart')return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 86C39 74 13 58 13 34c0-14 10-23 23-23 8 0 14 4 18 10 4-6 10-10 18-10 13 0 23 9 23 23 0 24-26 40-45 52Z"/></svg>';
 if(s==='diamond')return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 7 88 50 50 93 12 50Z"/></svg>';
 if(s==='club')return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 12a19 19 0 0 1 12 34 20 20 0 1 1 9 37c-9 0-15-5-18-11 1 10 5 16 12 21H35c7-5 11-11 12-21-3 6-9 11-18 11a20 20 0 1 1 9-37A19 19 0 0 1 50 12Z"/></svg>';
 if(s==='spade')return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8C43 22 14 36 14 60c0 13 10 23 23 23 8 0 13-4 16-10-1 9-5 15-12 20h18c-7-5-11-11-12-20 3 6 8 10 16 10 13 0 23-10 23-23C86 36 57 22 50 8Z"/></svg>';
 return '';
}
function portrait(name,extra=''){const c=CAST[name];if(!c)return'';if(extra==='opening-dialogue-portrait'){
 const step=Number(document.querySelector('.cin-opening-continuous')?.dataset.step)||1,poses={4:'anticipate',5:'settle',6:'anticipate',7:'glide',8:'anticipate',9:'anticipate',10:'anticipate',12:'anticipate',13:'anticipate',17:'anticipate',19:'anticipate',20:'idle',21:'glide'},pose=API.active==='opening'?(poses[step]||'idle'):'idle';
 return `<span class="cin-character ${c.child?'child':''} ${extra} modeled-dialogue-portrait" data-character="${escapeHtml(name)}" style="--resident-portrait:url('title-island-concepts/home-art/${name.toLowerCase()}-${pose}.webp')" aria-hidden="true"></span>`;
 }return `<span class="cin-character ${c.child?'child':''} ${extra} expr-${c.expr}" data-character="${escapeHtml(name)}" style="--cin-color:${c.color};--cin-light:${c.light};--cin-dark:${c.dark}"><span class="cin-suit">${suitSvg(c.suit)}</span><span class="cin-face"><span class="cin-eyes"><i></i><i></i></span><i class="cin-mouth"></i></span></span>`}
function dialogueLines(beat){return (beat?.lines||[]).filter(x=>x&&x[0]!=='Narrator'&&CAST[x[0]])}
function dialogueGroups(beat){return dialogueLines(beat).map(([name,text])=>[name,[text]])}
function narratorLines(beat){return (beat?.lines||[]).filter(x=>x&&x[0]==='Narrator').map(x=>x[1])}
function speechTextHtml(texts){return texts.map((text,i)=>`<span${i?' class="speech-followup"':''}>${escapeHtml(text)}</span>`).join('')}
function bubbleHtml(name,texts,index,count){return `<div class="cin-dialogue-speaker speaker-${index+1} speaker-count-${count}" data-speaker="${escapeHtml(name)}"><div class="cin-speech-bubble"><b>${escapeHtml(name)}</b>${speechTextHtml(texts)}</div>${portrait(name,'dialogue-portrait')}<span class="cin-speaker-name">${escapeHtml(name)}</span></div>`}
function castIntroHtml(groups){const spoken=new Map(groups);const order=['Pippa','Bramble','Rowan','Pip','Tansy'];return `<div class="cin-dialogue-layer cin-cast-intro" data-dialogue-count="${groups.length}">${order.map((name,i)=>{const c=CAST[name],speech=spoken.get(name);return `<div class="cin-intro-person intro-${i+1}" data-speaker="${name}">${speech?`<div class="cin-speech-bubble intro-bubble"><b>${name}</b>${speechTextHtml(speech)}</div>`:''}${portrait(name,'dialogue-portrait')}<span class="cin-speaker-name">${name}</span><small>${c.role}</small></div>`}).join('')}</div>`}
function dialogueLayerHtml(id,index,beat){const groups=dialogueGroups(beat);if(id==='opening'&&index===1)return castIntroHtml(groups);if(!groups.length)return '';
 return `<div class="cin-dialogue-layer" data-dialogue-count="${groups.length}">${groups.map(([name,texts],i)=>bubbleHtml(name,texts,i,groups.length)).join('')}</div>`;
}
function openingDockHtml(id,index,groups){
 if(!groups.length)return '';
 const order=['Pippa','Bramble','Rowan','Pip','Tansy'];
 const castKey='';
 const rows=groups.map(([name,texts],utterance)=>{const c=CAST[name];return `<div class="cin-opening-dialogue-row" data-speaker="${escapeHtml(name)}" data-utterance="${utterance+1}">${portrait(name,'opening-dialogue-portrait')}<div class="cin-opening-bubble"><div class="cin-opening-speaker"><b>${escapeHtml(name)}</b><small>${escapeHtml(c?.role||'Resident')}</small></div>${speechTextHtml(texts)}</div></div>`}).join('');
 return `<section class="cin-opening-dialogue-dock cin-ordered-dialogue-dock" data-cinematic="${escapeHtml(id)}" data-beat="${index+1}" data-dialogue-count="${groups.length}" aria-label="Character dialogue in script order">${castKey}<div class="cin-opening-dialogue-list">${rows}</div></section>`;
}
function accessibleDialogueHtml(groups){if(!groups.length)return'';return `<span class="cin-dialogue-a11y">${groups.map(([name,texts])=>`${escapeHtml(name)}: ${texts.map(escapeHtml).join(' ')}`).join(' ')}</span>`}
let scheduled=false,processing=false;
function postProcess(){
 scheduled=false;if(processing)return;
 const id=API.active,index=API.beat,lineIndex=Math.max(0,Number(API.line)||0),c=API.CINEMATICS[id],beat=c&&c.beats[index],line=beat&&beat.lines&&beat.lines[lineIndex],overlay=document.getElementById('cinematicOverlay'),stage=document.getElementById('cinematicStage'),lines=document.getElementById('cinematicLines');
 if(!id||!beat||!line||!overlay||!stage||!lines||overlay.dataset.directed==='true')return;if(overlay.dataset.cinematic!==id||overlay.dataset.visual!==beat.visual)return;
 processing=true;
 try{
  const speaker=line[0],text=line[1],groups=CAST[speaker]?[[speaker,[text]]]:[],narration=speaker==='Narrator'?[text]:[],copy=lines.closest('.cinematic-copy'),turnKey=`${id}:${index+1}:${lineIndex+1}`;
  const details={signals:'Sunpetal Meadows · Lanternwood · Lodestone · Masquerade Keep · Prism Gardens · Copperline · Stormswitch · Aurora Crown',keepsakes:'Meadows checks routes · Lodestone adjusts anchors · Copperline redraws lines','living-network':'Stormswitch reports → Meadows listens → Lodestone adjusts → Lanternwood opens', 'many-routes':'Stormswitch → Aurora Crown: two routes, different travel windows','aurora-crown':'Aurora Crown: old route arches meet the new lines','homeward-network':'Sunpetal Meadows · Lanternwood · Lodestone · Masquerade Keep · Prism Gardens · Copperline · Stormswitch · Aurora Crown',automation:'Approved charts: Year 12 · Year 31 · Year 58'};
  let detail=copy?.querySelector('.cin-scene-detail');const detailText=details[beat.visual];
  if(detailText&&copy){if(!detail){detail=document.createElement('aside');detail.className='cin-scene-detail';copy.appendChild(detail)}if(detail.textContent!==detailText)detail.textContent=detailText}else if(detail)detail.remove();
  stage.querySelectorAll(':scope > .cin-dialogue-layer').forEach(node=>node.remove());
  let dock=copy?.querySelector(':scope > .cin-opening-dialogue-dock')||null;
  if(dock&&dock.dataset.key!==turnKey){dock.remove();dock=null}
  if(groups.length&&copy&&!dock){lines.insertAdjacentHTML('afterend',openingDockHtml(id,index,groups));dock=copy.querySelector(':scope > .cin-opening-dialogue-dock');if(dock)dock.dataset.key=turnKey}
  if(!groups.length&&dock)dock.remove();
  if(!lines.classList.contains('cinematic-narration-only'))lines.classList.add('cinematic-narration-only');
  lines.dataset.narratorCount=String(narration.length);
  const desired=narration.map(value=>`<p class="narrator-only"><span>${escapeHtml(value)}</span></p>`).join('');
  if(lines.innerHTML!==desired)lines.innerHTML=desired;
  lines.hidden=!narration.length;
  overlay.dataset.dialogueCount=String(groups.length);overlay.dataset.narratorCount=String(narration.length);overlay.dataset.turn=String(lineIndex);
 }finally{processing=false}
}
function schedule(){if(processing||scheduled)return;scheduled=true;queueMicrotask(postProcess)}
function observe(){
 const overlay=document.getElementById('cinematicOverlay');if(!overlay){requestAnimationFrame(observe);return}
 new MutationObserver(schedule).observe(overlay,{subtree:true,childList:true,attributes:true,attributeFilter:['data-cinematic','data-visual','class']});
 schedule();
}
const oldEnsure=API.show;API.show=function(){const out=oldEnsure.apply(API,arguments);requestAnimationFrame(()=>requestAnimationFrame(schedule));return out};
observe();
window.LatchlingsCinematicDialogue={CAST,postProcess,narratorLines,dialogueLines,dialogueGroups};
})();

