const backupBaseSettingsModal=settingsModal;
settingsModal=function(){backupBaseSettingsModal();attachProgressBackupSettings()};
const backupBaseBind=bind;
bind=function(){backupBaseBind();wireSaveStatus()};
const backupBaseResetProgress=resetProgress;
resetProgress=function(){backupBaseResetProgress();const copy=document.querySelector('#modal > p');if(copy)copy.textContent='This returns your journey to Level 1, clears earned stars, and makes story scenes available again. Energy, coins, claimed rewards, and the recharge schedule are kept. Your saved attempt is retired.';document.getElementById('confirmReset').onclick=async()=>{if(await window.LatchlingsEconomy.resetCampaign()){chapterView=1;rangeView=0;closeModal();renderChapter()}}};
const dailyBaseRenderGame=renderGame;
renderGame=function(full=false){dailyBaseRenderGame(full);if(playMode==='daily'&&dailySession){const title=document.getElementById('levelTitle'),label=document.querySelector('#mechanicNote .mechanic-chip-label');if(title)title.innerHTML=`Daily Route<small class="daily-tier-label">${dailySession.tier}</small>`;if(label)label.textContent=`Daily · ${dailySession.tier}`}};
const dailyBaseRulesModal=rulesModal;
rulesModal=function(){dailyBaseRulesModal();if(playMode==='daily'&&dailySession){const actions=document.querySelector('#modal .modal-actions');actions?.insertAdjacentHTML('beforebegin',`<p class="daily-rules-tier" id="dailyRulesTier"><strong>Today’s Daily tier: ${dailySession.tier}.</strong> Daily routes use mechanics from tiers you have already reached.</p>`)}};
const CINEMATIC_SEEN_STORAGE_KEY='latchlings_cinematics_seen_v1';
async function exportProgressBackup(){
 try{
  const backup=await window.LatchlingsEconomy.exportBackup(),json=JSON.stringify(backup,null,2),blob=new Blob([json],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');
  const date=new Date(),day=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  link.href=url;link.download=`latchlings-progress-${day}.json`;link.hidden=true;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);return true;
 }catch(_){showSaveStatus('This session could not be exported. Keep the game open and try again.');return false}
}
function wireSaveStatus(){
 document.getElementById('saveStatusExport')?.addEventListener('click',exportProgressBackup);
 document.getElementById('saveStatusDismiss')?.addEventListener('click',hideSaveStatus);
}
function showProgressImportError(){
 modal(`<h2>Could not read backup</h2><p id="progressImportError" role="alert">This file is not a supported Latchlings progress backup. Your saved progress has not changed.</p><div class="modal-actions"><button class="primary-small" id="progressImportErrorClose">Back to Settings</button></div>`);
 document.getElementById('progressImportErrorClose').onclick=settingsModal;
}
function restoreStorageValue(key,value){if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value)}
async function applyProgressBackup(backup){return window.LatchlingsEconomy.restoreBackup(backup)}
function confirmProgressBackupFile(file){
 file.text().then(text=>{
  let backup;
  try{backup=window.LatchlingsProgressBackup.parse(text)}catch(_){showProgressImportError();return}
  const starCount=Object.keys(backup.progress.stars).length,starLabel=`${starCount} ${starCount===1?'star':'stars'}`;
  modal(`<h2>Import progress?</h2><p id="progressImportSummary">This backup restores Level ${backup.progress.unlocked} and ${starLabel}. It also restores ${backup.seen.length} story ${backup.seen.length===1?'scene':'scenes'} seen.</p><p>${backup.version===2?'This replaces your wallet, including energy, coins, recharge schedule and saved attempt. Restoring an older backup can roll these back.':'Your existing energy, coins, recharge schedule and claimed rewards are kept. A saved campaign attempt beyond the imported unlock will be retired.'} Campaign progress and story-scene history are replaced only after confirmation.</p><div class="modal-actions"><button class="primary-small" id="confirmProgressImport">Import progress</button><button class="secondary-small" id="cancelProgressImport">Cancel</button></div>`);
  document.getElementById('confirmProgressImport').onclick=async()=>{const button=document.getElementById('confirmProgressImport');button.disabled=true;if(await applyProgressBackup(backup))closeModal();else if(button.isConnected)button.disabled=false;};
  document.getElementById('cancelProgressImport').onclick=settingsModal;
 }).catch(()=>showProgressImportError());
}
function attachProgressBackupSettings(){
 const actions=document.querySelector('.settings-actions');if(!actions)return;
 actions.insertAdjacentHTML('afterbegin','<button class="secondary-small" id="exportProgressBtn">Export progress</button><button class="secondary-small" id="importProgressBtn">Import progress</button><input id="progressImportInput" type="file" accept=".json,application/json" hidden>');
 document.getElementById('exportProgressBtn').onclick=exportProgressBackup;
 const input=document.getElementById('progressImportInput');
 document.getElementById('importProgressBtn').onclick=()=>input.click();
 input.onchange=()=>{const file=input.files?.[0];input.value='';if(file)confirmProgressBackupFile(file)};
}
function placePiece(el,r,c,n,animate=false){el.style.left=`${c*100/n}%`;el.style.top=`${r*100/n}%`}
function immediateBlocker(pi,d){
 const lev=LEVELS[currentLevel-1],pos=positions[pi];if(!lev||!pos)return null;const piece=lev.pieces[pi],[dr,dc]=DIRV[d],r=pos[0]+dr,c=pos[1]+dc;if(r<0||c<0||r>=lev.size||c>=lev.size)return {type:'edge',r,c};
 if(findAt(lev.rocks,r,c))return {type:'rock',r,c};
 if(positions.some((p,i)=>i!==pi&&p&&p[0]===r&&p[1]===c))return {type:'piece',r,c};
 const door=findAt(lev.doors,r,c);if(door&&!(doorMask&(1<<door[2])))return {type:'door',r,c,link:door[2]};
 const sg=findAt(lev.suitGates,r,c);if(sg&&sg[2]!==piece.suit)return {type:'suitGate',r,c,needs:sg[2]};
 const cg=findAt(lev.colorGates,r,c);if(cg&&cg[2]!==piece.color)return {type:'colorGate',r,c,needs:cg[2]};
 const rail=findAt(lev.rails,r,c);if(rail&&rail[2]!==d)return {type:'rail',r,c,needs:rail[2]};
 return null;
}
function blockerCopy(blocker){if(!blocker)return 'That route cannot start from here.';if(blocker.type==='door')return `Door ${mechanicLinkLabel(blocker.link)} is closed. Find switch ${mechanicLinkLabel(blocker.link)} to open it.`;if(blocker.type==='suitGate')return `That suit gate only accepts the ${blocker.needs} mark.`;if(blocker.type==='colorGate')return `That color gate only accepts a ${blocker.needs} Latchling.`;if(blocker.type==='rail')return `That rail only accepts entry in its ${blocker.needs} direction.`;if(blocker.type==='piece')return 'Another Latchling is the stopper in that direction.';if(blocker.type==='rock')return 'A rock is stopping that route.';if(blocker.type==='edge')return 'The island edge is stopping that route.';return 'That route cannot start from here.'}
function restoreMechanicNote(){const note=document.getElementById('mechanicNote'),lev=LEVELS[currentLevel-1];if(!note||!lev)return;note.className='mechanic-note mechanic-chip';note.dataset.feedback='tip';note.innerHTML=`<span class="mechanic-chip-label">Route tip</span><span class="mechanic-chip-copy">${chapterNote(currentLevel)}</span><span class="mastery-guide" id="masteryGuide" aria-label="Star criteria">3★ ≤ ${lev.optimal} · 2★ ≤ ${lev.optimal+1} · 1★ finish</span>`}
function clearBlockerFeedback(restore=true){if(blockerFeedbackTimer){clearTimeout(blockerFeedbackTimer);blockerFeedbackTimer=null}document.querySelectorAll('#board .cell.blocked-cause').forEach(c=>{c.classList.remove('blocked-cause');delete c.dataset.blockerFeedback});if(restore){if(!inspectedMechanic)showMechanicInspector('');restoreMechanicNote()}}
function showBlockedFeedback(blocker){clearBlockerFeedback(false);const note=document.getElementById('mechanicNote');if(note){note.className='mechanic-note mechanic-chip blocked-feedback';note.dataset.feedback='blocked';note.innerHTML=`<span class="mechanic-chip-label">Blocked</span><span class="mechanic-chip-copy">${blockerCopy(blocker)}</span>`}if(blocker&&blocker.r>=0&&blocker.c>=0){const cell=document.querySelector(`#board .cell[data-r="${blocker.r}"][data-c="${blocker.c}"]`);if(cell){cell.classList.add('blocked-cause');cell.dataset.blockerFeedback=blocker.type}}blockerFeedbackTimer=setTimeout(()=>{blockerFeedbackTimer=null;clearBlockerFeedback(true)},1800)}
function simulateState(lev,statePositions,stateMask,pi,d){
 if(!lev||!statePositions[pi])return null;
 let [r,c]=statePositions[pi],piece=lev.pieces[pi],cur=d,moved=false,path=[],reason='edge',localMask=stateMask,events=[];
 const occ=new Set(statePositions.map((p,i)=>i!==pi&&p?p.join(','):null).filter(Boolean));
 const maxSteps=lev.size*lev.size*4;let steps=0;
 while(steps++<maxSteps){
  const [dr,dc]=DIRV[cur],nr=r+dr,nc=c+dc;
  if(nr<0||nc<0||nr>=lev.size||nc>=lev.size){reason='edge';break}
  const key=nr+','+nc;
  if(findAt(lev.rocks,nr,nc)){reason='rock';break}
  if(occ.has(key)){reason='piece';break}
  const door=findAt(lev.doors,nr,nc);if(door&&!(localMask&(1<<door[2]))){reason='door';break}
  const sg=findAt(lev.suitGates,nr,nc);if(sg&&sg[2]!==piece.suit){reason='suitGate';break}
  const cg=findAt(lev.colorGates,nr,nc);if(cg&&cg[2]!==piece.color){reason='colorGate';break}
  const rail=findAt(lev.rails,nr,nc);if(rail&&rail[2]!==cur){reason='rail';break}
  r=nr;c=nc;moved=true;path.push([r,c]);
  const nest=lev.nests[pi];if(r===nest[0]&&c===nest[1]){reason='nest';return {r,c,path,reason,mask:localMask,capture:true,events}}
  const sw=findAt(lev.switches,r,c);if(sw){localMask^=(1<<sw[2]);events.push({type:'switch',step:path.length})}
  if(findAt(lev.anchors,r,c)){reason='anchor';break}
  const turn=findAt(lev.turners,r,c);if(turn){events.push({type:'turn',step:path.length});cur=turn[2]==='CW'?CW[cur]:CCW[cur]}
 }
 return moved?{r,c,path,reason,mask:localMask,capture:false,events}:null;
}
function simulate(pi,d){return simulateState(LEVELS[currentLevel-1],positions,doorMask,pi,d)}
async function moveSelected(d){return window.LatchlingsEconomy.moveSelected(d)}
// Decorative reaction on the actual route cell. Never changes state or intercepts input.
function slideImpact(r,c,n,kind,dr=0,dc=0,delay=0){
 if(effectiveReducedMotion())return;
 const layer=document.getElementById('pieceLayer'),cell=layer.getBoundingClientRect().width/n;
 const mark=document.createElement('span');mark.className='slide-impact '+kind;mark.setAttribute('aria-hidden','true');
 mark.style.left=((c+.5+dc*.29)*cell)+'px';mark.style.top=((r+.5+dr*.29)*cell)+'px';
 for(let i=0;i<7;i++){const dot=document.createElement('i'),angle=(i/7)*Math.PI*2,dist=cell*(.24+(i%3)*.055);dot.style.setProperty('--dx',Math.round(Math.cos(angle)*dist)+'px');dot.style.setProperty('--dy',Math.round(Math.sin(angle)*dist)+'px');dot.style.animationDelay=delay+'ms';mark.appendChild(dot)}
 if(delay)mark.style.setProperty('--effect-delay',delay+'ms');layer.appendChild(mark);setTimeout(()=>mark.remove(),delay+300);
}
function animateMove(el,from,res,n){
 return new Promise(resolve=>{
  const sfx=window.LatchlingsSFX;
  if(effectiveReducedMotion()||!el){sfx?.endMove(res.reason,res.capture);resolve();return}
  el.classList.add('slide-active');
  const layer=document.getElementById('pieceLayer'),cell=layer.getBoundingClientRect().width/n;
  const path=res.path,points=[from,...path],duration=sfx?.slideDuration(path.length)||Math.min(360,190+path.length*22);
  const at=(rc,sx=1,sy=1)=>`translate(${(rc[1]-from[1])*cell}px,${(rc[0]-from[0])*cell}px) scale(${sx},${sy})`;
  const frames=[{transform:at(from),offset:0}];
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],horizontal=a[0]===b[0],last=i===path.length;
   // Stretch along motion; each turn stays on the original route.
   const middle=[(a[0]+b[0])/2,(a[1]+b[1])/2];
   frames.push({transform:at(middle,horizontal?1.13:.91,horizontal?.91:1.13),offset:(i-.5)/path.length});
   frames.push({transform:at(b,last?1:horizontal?1.08:.95,last?1:horizontal?.95:1.08),offset:i/path.length});
  }
  for(const event of res.events||[]){const point=path[event.step-1];if(point)slideImpact(point[0],point[1],n,event.type,0,0,Math.round(duration*event.step/path.length))}
  const anim=el.animate(frames,{duration,easing:'linear',fill:'forwards'});
  const trail=drawTrail(points,n,el,anim,duration);
  anim.finished.then(()=>{
   trail?.finish();
   sfx?.endMove(res.reason,res.capture);
   const prev=points[points.length-2],dr=res.r-prev[0],dc=res.c-prev[1],horizontal=dc!==0;
   slideImpact(res.r,res.c,n,res.capture?'capture':res.reason,dr,dc);
   const end=[res.r,res.c],impact=res.capture?
    [{transform:at(end)},{transform:at(end,1.19,1.12),offset:.38},{transform:at(end,.12,.12),opacity:0}]:
    [{transform:at(end)},{transform:at(end,horizontal?.78:1.18,horizontal?1.18:.78),offset:.27},{transform:at(end,horizontal?1.08:.94,horizontal?.94:1.08),offset:.64},{transform:at(end)}];
   el.animate(impact,{duration:res.capture?230:195,easing:'ease-out',fill:'forwards'}).finished.then(resolve,resolve);
  },()=>{trail?.cancel();sfx?.endMove(res.reason,res.capture);resolve()});
 });
}
// One connected ribbon of already-traversed route, sampled from the same linear
// animation clock as the moving sprite. Never draw a future cell or a separate strip.
function drawTrail(points,n,piece,animation,duration){
 if(effectiveReducedMotion()||points.length<2)return null;
 const layer=document.getElementById('pieceLayer'),ns='http://www.w3.org/2000/svg';
 const make=(tag,attrs={})=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el};
 const svg=make('svg',{class:'motion-glow',viewBox:'0 0 '+n+' '+n,preserveAspectRatio:'none','aria-hidden':'true',focusable:'false'});
 const defs=make('defs'),id='slide-trail-'+(++drawTrail.serial),gradient=make('linearGradient',{id,gradientUnits:'userSpaceOnUse'});
 for(const [offset,color,opacity] of [[0,'#ffe9ad',0],[.28,'#ffe9ad',.18],[.75,'#fff2ce',.76],[1,'#fffaf0',.92]])gradient.append(make('stop',{offset,'stop-color':color,'stop-opacity':opacity}));
 defs.append(gradient);
 const ribbon=make('path',{fill:'none',stroke:'url(#'+id+')','stroke-width':.22,'stroke-linecap':'round','stroke-linejoin':'round'});
 svg.append(defs,ribbon);layer.append(svg);
 let raf=0,stopped=false,fade=null;
 const total=points.length-1,at=s=>{s=Math.max(0,Math.min(total,s));const i=Math.min(total-1,Math.floor(s)),f=s-i,a=points[i],b=points[i+1];return [a[1]+.5+(b[1]-a[1])*f,a[0]+.5+(b[0]-a[0])*f]};
 const render=()=>{
  if(stopped)return;
  if(!piece.isConnected||!svg.isConnected||effectiveReducedMotion()){cancel();return}
  const distance=Math.max(0,Math.min(total,(Number(animation.currentTime)||0)/duration*total));
  // Leave the head under the trailing edge of the sprite and cap wake length.
  const head=Math.max(0,distance-.31),tail=Math.max(0,head-1.35);
  if(head-tail>.005){
   const route=[at(tail)];for(let i=Math.floor(tail)+1;i<head;i++)route.push(at(i));route.push(at(head));
   const start=route[0],end=route[route.length-1];
   gradient.setAttribute('x1',start[0]);gradient.setAttribute('y1',start[1]);gradient.setAttribute('x2',end[0]);gradient.setAttribute('y2',end[1]);
   ribbon.setAttribute('d',route.map((p,i)=>(i?'L':'M')+p[0].toFixed(4)+' '+p[1].toFixed(4)).join(' '));
  }else ribbon.removeAttribute('d');
  svg.dataset.head=String(head);svg.dataset.tail=String(tail);
  raf=requestAnimationFrame(render);
 };
 function cancel(){stopped=true;cancelAnimationFrame(raf);fade?.cancel();svg.remove()}
 function finish(){if(stopped)return;stopped=true;cancelAnimationFrame(raf);fade=svg.animate([{opacity:1},{opacity:0}],{duration:100,easing:'ease-out',fill:'forwards'});fade.finished.then(()=>svg.remove(),()=>svg.remove())}
 render();return {finish,cancel};
}
drawTrail.serial=0;
function shakeSelected(){if(effectiveReducedMotion())return;const el=document.querySelector(`.latchling[data-pi="${selected}"]`);if(!el)return;el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}
function starsFor(lev){if(movesUsed<=lev.optimal)return 3;if(movesUsed<=lev.optimal+1)return 2;return 1}
function startChapterRewardVignette(level){
 const card=document.querySelector(`[data-reward-level="${level}"]`),finisher=card?.querySelector('[data-vignette-finish]');
 if(!card)return;
 card.dataset.vignetteSettled=String(effectiveReducedMotion()||!finisher);
 if(card.dataset.vignetteSettled==='true')return;
 finisher.addEventListener('animationend',event=>{if(event.target===finisher&&card.isConnected)card.dataset.vignetteSettled='true'},{once:true});
}
function showChapterOneReward(stars,starRow,moveWord,lev){
 modal(`<section class="chapter-reward-card" data-reward-level="50" data-vignette-settled="${effectiveReducedMotion()}" aria-label="Sunpetal Meadows restored"><div class="chapter-reward-kicker">Sunpetal restored</div><h2>Little Home has a new mailbox</h2><div class="chapter-reward-postcard" role="img" aria-label="A basket follows the garden path to the new mailbox beside Little Home"><i class="chapter-reward-house" aria-hidden="true"></i><i class="chapter-reward-mailbox" aria-hidden="true"></i><i class="chapter-reward-route" aria-hidden="true"></i><i class="chapter-reward-basket" data-vignette-finish aria-hidden="true"></i><i class="chapter-reward-flower f1" aria-hidden="true"></i><i class="chapter-reward-flower f2" aria-hidden="true"></i></div><p class="chapter-reward-result">Breakfast, watering, and mail can reach their stops again. The routes now follow where Sunpetal is today.</p><div class="win-stars chapter-reward-stars" aria-label="${stars} stars earned">${starRow}</div><div class="chapter-reward-score">${moveWord(movesUsed)} · Perfect route: ${moveWord(lev.optimal)}</div><div class="modal-actions"><button class="primary-small" id="chapterRewardHome">Visit Little Home</button><button class="secondary-small" id="chapterRewardContinue">Continue to Lanternwood</button></div></section>`);
 startChapterRewardVignette(50);
 document.getElementById('chapterRewardHome').onclick=()=>{closeModal();cancelAtlasReward();focusHomeReward('mailbox')};
 document.getElementById('chapterRewardContinue').onclick=()=>{closeModal();if(atlasRewardState&&atlasRewardState.from===50)playQueuedAtlasReward(true);else startLevel(51)}
}
function showChapterTwoReward(stars,starRow,moveWord,lev){
 modal(`<section class="chapter-reward-card chapter-two-reward" data-reward-level="100" data-vignette-settled="${effectiveReducedMotion()}" aria-label="Lanternwood Grove reconnected"><div class="chapter-reward-kicker">Lanternwood connected</div><h2>Little Home has a visitor pennant</h2><div class="chapter-reward-postcard lanternwood-reward-postcard" role="img" aria-label="A visitor pennant returns to Little Home as the twin Lanternwood porch lights shine again"><i class="lanternwood-reward-tree t1" aria-hidden="true"></i><i class="lanternwood-reward-tree t2" aria-hidden="true"></i><i class="lanternwood-reward-porch" aria-hidden="true"></i><i class="lanternwood-reward-lantern l1" aria-hidden="true"></i><i class="lanternwood-reward-lantern l2" data-vignette-finish aria-hidden="true"></i><i class="lanternwood-reward-route" aria-hidden="true"></i><i class="lanternwood-reward-pennant" aria-hidden="true"></i></div><p class="chapter-reward-result">Neighbors can reach one another by sharing stops and travel windows. The twin amber lanterns are reachable again.</p><div class="win-stars chapter-reward-stars" aria-label="${stars} stars earned">${starRow}</div><div class="chapter-reward-score">${moveWord(movesUsed)} · Perfect route: ${moveWord(lev.optimal)}</div><div class="modal-actions"><button class="primary-small" id="chapterTwoRewardHome">Visit Little Home</button><button class="secondary-small" id="chapterTwoRewardContinue">Continue to Lodestone</button></div></section>`);
 startChapterRewardVignette(100);
 document.getElementById('chapterTwoRewardHome').onclick=()=>{closeModal();cancelAtlasReward();focusHomeReward('pennant')};
 document.getElementById('chapterTwoRewardContinue').onclick=()=>{closeModal();if(atlasRewardState&&atlasRewardState.from===100)playQueuedAtlasReward(true);else startLevel(101)}
}
function showChapterThreeReward(stars,starRow,moveWord,lev){
 modal(`<section class="chapter-reward-card chapter-three-reward" data-reward-level="150" data-vignette-settled="${effectiveReducedMotion()}" aria-label="Lodestone Caverns stabilized"><div class="chapter-reward-kicker">Lodestone stabilized</div><h2>Little Home has a restored anchor</h2><div class="chapter-reward-postcard lodestone-reward-postcard" role="img" aria-label="The Lodestone anchor aligns with the Waykeeper marker and steadies the Skyway"><i class="lodestone-reward-shelf" aria-hidden="true"></i><i class="lodestone-reward-crystal c1" aria-hidden="true"></i><i class="lodestone-reward-crystal c2" aria-hidden="true"></i><i class="lodestone-reward-crystal c3" aria-hidden="true"></i><i class="lodestone-reward-marker" aria-hidden="true"></i><i class="lodestone-reward-anchor" data-vignette-finish aria-hidden="true"></i><i class="lodestone-reward-line" aria-hidden="true"></i></div><p class="chapter-reward-result">The anchors do not freeze the islands. They create dependable moments that crews can retune as the drift changes.</p><div class="win-stars chapter-reward-stars" aria-label="${stars} stars earned">${starRow}</div><div class="chapter-reward-score">${moveWord(movesUsed)} · Perfect route: ${moveWord(lev.optimal)}</div><div class="modal-actions"><button class="primary-small" id="chapterThreeRewardHome">Visit Little Home</button><button class="secondary-small" id="chapterThreeRewardContinue">Continue to Masquerade</button></div></section>`);
 startChapterRewardVignette(150);
 document.getElementById('chapterThreeRewardHome').onclick=()=>{closeModal();cancelAtlasReward();focusHomeReward('anchor')};
 document.getElementById('chapterThreeRewardContinue').onclick=()=>{closeModal();if(atlasRewardState&&atlasRewardState.from===150)playQueuedAtlasReward(true);else startLevel(151)}
}
function showChapterFourReward(stars,starRow,moveWord,lev){
 modal(`<section class="chapter-reward-card chapter-four-reward" data-reward-level="200" data-vignette-settled="${effectiveReducedMotion()}" aria-label="Masquerade Keep Market Day restored"><div class="chapter-reward-kicker">Market Day saved</div><h2>Little Home has market bunting</h2><div class="chapter-reward-postcard masquerade-reward-postcard" role="img" aria-label="Market bunting unfurls above the open civic gate as the route to the stalls brightens"><i class="masquerade-reward-wall" aria-hidden="true"></i><i class="masquerade-reward-arch" aria-hidden="true"></i><i class="masquerade-reward-plaque spade" aria-hidden="true"></i><i class="masquerade-reward-plaque diamond" aria-hidden="true"></i><i class="masquerade-reward-plaque club" aria-hidden="true"></i><i class="masquerade-reward-plaque heart" aria-hidden="true"></i><i class="masquerade-reward-banner" aria-hidden="true"></i><i class="masquerade-reward-stall s1" aria-hidden="true"></i><i class="masquerade-reward-stall s2" aria-hidden="true"></i><i class="masquerade-reward-route" aria-hidden="true"></i><i class="masquerade-reward-bunting" data-vignette-finish aria-hidden="true"></i></div><p class="chapter-reward-result">Market Day is moving again. The old suit-mark lanes are working as civic routes, and the community is sharing the records behind them.</p><div class="win-stars chapter-reward-stars" aria-label="${stars} stars earned">${starRow}</div><div class="chapter-reward-score">${moveWord(movesUsed)} · Perfect route: ${moveWord(lev.optimal)}</div><div class="modal-actions"><button class="primary-small" id="chapterFourRewardHome">Visit Little Home</button><button class="secondary-small" id="chapterFourRewardContinue">Continue to Prism</button></div></section>`);
 startChapterRewardVignette(200);
 document.getElementById('chapterFourRewardHome').onclick=()=>{closeModal();cancelAtlasReward();focusHomeReward('bunting')};
 document.getElementById('chapterFourRewardContinue').onclick=()=>{closeModal();if(atlasRewardState&&atlasRewardState.from===200)playQueuedAtlasReward(true);else startLevel(201)}
}
function winLevel(){
 if(window.LatchlingsSFX)window.LatchlingsSFX.levelClear();const lev=LEVELS[currentLevel-1],stars=starsFor(lev),starRow=[1,2,3].map((n,i)=>starSvg(n<=stars,`s${i+1}`)).join(''),moveWord=n=>`${n} move${n===1?'':'s'}`;
 if(playMode==='daily'){saveDailyCompletion(stars);modal(`<h2>Daily route complete</h2><div class="win-stars" aria-label="${stars} stars earned">${starRow}</div><p>${moveWord(movesUsed)}. Perfect route: ${moveWord(lev.optimal)}.</p><p>Today's puzzle is separate from campaign progress.</p><div class="modal-actions"><button class="primary-small" id="dailyHomeBtn">Little Home</button><button class="secondary-small" id="dailyReplayBtn">Replay Daily</button></div>`);document.getElementById('dailyHomeBtn').onclick=()=>{closeModal();leaveDailyForHome()};document.getElementById('dailyReplayBtn').onclick=()=>{closeModal();startLevel(currentLevel,'daily')};return}
 const previousUnlocked=progress.unlocked;progress.stars[currentLevel]=Math.max(progress.stars[currentLevel]||0,stars);if(currentLevel<400)progress.unlocked=Math.max(progress.unlocked,currentLevel+1);saveProgress();if(currentLevel<400&&progress.unlocked>previousUnlocked)queueAtlasReward(currentLevel,currentLevel+1,stars);if(currentLevel===50){showChapterOneReward(stars,starRow,moveWord,lev);return}if(currentLevel===100){showChapterTwoReward(stars,starRow,moveWord,lev);return}if(currentLevel===150){showChapterThreeReward(stars,starRow,moveWord,lev);return}if(currentLevel===200){showChapterFourReward(stars,starRow,moveWord,lev);return}const storyMeta=STORY?STORY.levelMeta(currentLevel):null,beat=STORY?STORY.beatForLevel(currentLevel):null,storyTitle=storyMeta?`<div class="win-story-title">${storyMeta.title}</div>`:'',beatHtml=beat?`<div class="story-beat story-beat-result" data-story-role="result"><span class="story-beat-kicker">${beat.resultLabel||'Route discovery'}</span><strong>${beat.title}</strong><p>${beat.text}</p>${beat.nextLead?`<div class="story-beat-next"><b>${beat.local===50?'Next region':'Next lead'}</b><span>${beat.nextLead}</span></div>`:''}${beat.homeReward?`<span class="story-reward">Little Home changes: ${beat.homeReward}</span>`:''}</div>`:'';modal(`<h2>Level cleared</h2>${storyTitle}<div class="win-stars" aria-label="${stars} stars earned">${starRow}</div><p>${moveWord(movesUsed)}. Perfect route: ${moveWord(lev.optimal)}.</p>${beatHtml}<div class="modal-actions"><button class="primary-small" id="nextLevelBtn">${currentLevel===400?'Finish':'Next Level'}</button><button class="secondary-small" id="replayBtn">Replay</button><button class="secondary-small" id="toLevelsBtn">Level Select</button></div>`);document.getElementById('nextLevelBtn').onclick=()=>{closeModal();if(currentLevel===400){if(window.LatchlingsSFX)window.LatchlingsSFX.campaignComplete();screen('complete')}else if(atlasRewardState&&atlasRewardState.from===currentLevel)playQueuedAtlasReward(true);else startLevel(currentLevel+1)};document.getElementById('replayBtn').onclick=()=>{closeModal();cancelAtlasReward();startLevel(currentLevel)};document.getElementById('toLevelsBtn').onclick=()=>{closeModal();if(atlasRewardState&&atlasRewardState.from===currentLevel)playQueuedAtlasReward(false);else{chapterView=Math.ceil(currentLevel/50);rangeView=Math.floor(((currentLevel-1)%50)/10);screen('levels');renderChapter()}}
}
function loseLevel({quiet=false}={}){
 if(!quiet&&window.LatchlingsSFX)window.LatchlingsSFX.levelLose();const daily=playMode==='daily';
 modal(`<h2>Let's try another route</h2><p>You are out of moves. Keep this board with five more moves, or retry from the start.</p><div class="modal-actions"><button class="primary-small" id="continueMovesBtn">Continue +5 moves · 40 coins</button><button class="secondary-small" id="retryBtn">${daily?'Retry Daily':'Retry level'}</button><button class="secondary-small" id="loseHintBtn">Show a hint</button><button class="secondary-small" id="loseExitBtn">${daily?'Little Home':'Skyway Atlas'}</button></div>`);
 document.getElementById('continueMovesBtn').onclick=async()=>{
  const generation=moveRequestSerial,requestId=crypto.randomUUID();try{
   const wallet=await LatchlingsEconomy.read();if(generation!==moveRequestSerial)return;
   const approved=await LatchlingsEconomy.confirm({title:'Continue this route?',copy:`Keep every Latchling where it is and add 5 moves for 40 coins. You have ${wallet.coins} coins. No energy is charged.`,confirmText:'Add 5 moves · 40 coins',disabled:wallet.coins<40,generation});
   if(generation!==moveRequestSerial)return;if(!approved){loseLevel({quiet:true});return;}
   await LatchlingsEconomy.purchaseMoves({requestId});if(generation===moveRequestSerial){closeModal();renderGame(true);}
  }catch(error){if(generation!==moveRequestSerial)return;loseLevel({quiet:true});const message=document.createElement('p');message.className='economy-purchase-error';message.setAttribute('role','alert');message.textContent=error.code==='NO_COINS'?'Not enough coins. Your board is unchanged.':'The purchase was not saved. Your board is unchanged; please retry.';document.querySelector('#modal .modal-actions').before(message);}
 };
 document.getElementById('retryBtn').onclick=()=>{closeModal();startLevel(currentLevel,playMode,{fresh:true})};
 document.getElementById('loseHintBtn').onclick=()=>{closeModal();setTimeout(showHint,80)};
 document.getElementById('loseExitBtn').onclick=()=>{closeModal();if(daily){leaveDailyForHome();return}chapterView=Math.ceil(currentLevel/50);rangeView=Math.floor(((currentLevel-1)%50)/10);screen('levels');renderChapter()};
}
let activeHintFocus=null;
function clearHintFocus(){if(!activeHintFocus)return;activeHintFocus.piece?.classList.remove('hint-focus');activeHintFocus.dir?.classList.remove('hint-focus');activeHintFocus=null}
function applyHintFocus(pi,d){clearHintFocus();const piece=document.querySelector(`.latchling[data-pi="${pi}"]`),dir=document.querySelector(`.dpad-hit[data-dir="${d}"]`);piece?.classList.add('hint-focus');dir?.classList.add('hint-focus');activeHintFocus={pi,d,piece,dir}}
let activeHintSearch=null,hintRequestSerial=0;
function cancelHintSearch(requestId){if(!activeHintSearch||activeHintSearch.id!==requestId)return;const active=activeHintSearch;activeHintSearch=null;hintRequestSerial++;active.controller.abort()}
async function showHint(){
 if(animating)return;
 if(activeHintSearch)cancelHintSearch(activeHintSearch.id);
 let offer;const generation=moveRequestSerial;
 try{offer=await window.LatchlingsEconomy.hintOffer();if(offer.feeNeeded){const w=window.LatchlingsEconomy.snapshot;const approved=await window.LatchlingsEconomy.confirm({title:'Find a next step?',copy:`A verified hint costs 15 coins. You have ${w.coins} coins. Unsuccessful or canceled searches are free.`,confirmText:'Find hint · 15 coins',disabled:w.coins<15,generation});if(!approved)return;}}
 catch(error){window.LatchlingsEconomy.report(error);return;}
 if(generation!==moveRequestSerial)return;
 if(window.LatchlingsSFX)window.LatchlingsSFX.hint();
 const lev=LEVELS[currentLevel-1];if(!lev)return;
 clearHintFocus();
 const requestId=++hintRequestSerial,controller=new AbortController(),remaining=window.LatchlingsEconomy.effectiveLimit(lev)-movesUsed;
 activeHintSearch={id:requestId,controller};
 const snapshot=JSON.stringify({level:currentLevel,positions,doorMask,movesUsed,limit:window.LatchlingsEconomy.effectiveLimit(lev)});
 modal(`<h2>Finding a route…</h2><p id="hintSearching" role="status">Checking the board as it is now. This may take a moment.</p><div class="modal-actions"><button class="secondary-small" id="cancelHintSearch">Cancel</button></div>`);
 const cancelOnEscape=event=>{if(event.key==='Escape')cancelHintSearch(requestId)};
 document.addEventListener('keydown',cancelOnEscape);
 document.getElementById('cancelHintSearch').onclick=()=>{cancelHintSearch(requestId);closeModal()};
 let result;
 try{result=offer.cached?{status:'found',pi:offer.cached.pi,dir:offer.cached.dir}:await window.LatchlingsRouteHint.findNext(lev,{positions:positions.map(position=>position&&position.slice()),doorMask,remaining},{maxStates:12000,maxMs:900,signal:controller.signal})}
 catch(_){result={status:'inconclusive'}}
 finally{document.removeEventListener('keydown',cancelOnEscape)}
 if(requestId!==hintRequestSerial)return;
 const stillCurrent=()=>requestId===hintRequestSerial&&activeHintSearch?.id===requestId&&generation===moveRequestSerial&&!!document.getElementById('hintSearching')&&document.getElementById('overlay').classList.contains('show')&&snapshot===JSON.stringify({level:currentLevel,positions,doorMask,movesUsed,limit:window.LatchlingsEconomy.effectiveLimit(lev)});
 if(!stillCurrent()){cancelHintSearch(requestId);return;}
 if(result.status==='found'&&result.pi!==null){try{await window.LatchlingsEconomy.purchaseHint({requestId:offer.requestId,boardKey:offer.boardKey,pi:result.pi,dir:result.dir,replacePaid:offer.replacePaid,signal:controller.signal,isCurrent:stillCurrent});}catch(error){if(requestId===hintRequestSerial){activeHintSearch=null;window.LatchlingsEconomy.report(error);}return;}if(!stillCurrent())return;}
 activeHintSearch=null;refreshHintPrice();
 const names={U:'up',D:'down',L:'left',R:'right'};
 if(result.status==='found'&&result.pi===null){
  modal(`<h2>All routes are home</h2><p>Every Latchling has reached its matching nest.</p><div class="modal-actions"><button class="primary-small" id="hintCloseSolved">Back to board</button></div>`);
  document.getElementById('hintCloseSolved').onclick=closeModal;return;
 }
 if(result.status==='found'){
  const pi=result.pi,dir=result.dir,p=lev.pieces[pi];
  selected=pi;renderPieces(lev);
  modal(`<h2 id="hintFound">Try this next</h2><p class="hint-next-step">Select the ${p.color} ${p.suit} Latchling and move ${names[dir]}.</p><p>This step follows the board you have now. The board will stay exactly as it is until you move.</p><div class="modal-actions"><button class="primary-small" id="hintClose">Back to board</button></div>`);
  document.getElementById('hintClose').onclick=()=>{closeModal();requestAnimationFrame(()=>applyHintFocus(pi,dir))};return;
 }
 if(result.status==='impossible'){
  modal(`<h2 id="hintImpossible">No route fits the moves left</h2><p>From this exact board, there is no way to bring every Latchling home within the ${Math.max(0,remaining)} move${remaining===1?'':'s'} remaining.</p><div class="modal-actions"><button class="primary-small" id="hintResetBoard">Reset this level</button><button class="secondary-small" id="hintKeepPlaying">Keep playing</button></div>`);
  document.getElementById('hintResetBoard').onclick=()=>{closeModal();clearHintFocus();startLevel(currentLevel,playMode,{fresh:true})};
  document.getElementById('hintKeepPlaying').onclick=closeModal;return;
 }
 modal(`<h2 id="hintInconclusive">Couldn’t confirm a hint</h2><p>The route search reached its safety limit before it could verify a next step. You can reset the level or keep playing; this does not mean the board is impossible.</p><div class="modal-actions"><button class="primary-small" id="hintInconclusiveReset">Reset this level</button><button class="secondary-small" id="hintInconclusiveKeep">Keep playing</button></div>`);
 document.getElementById('hintInconclusiveReset').onclick=()=>{closeModal();clearHintFocus();startLevel(currentLevel,playMode,{fresh:true})};
 document.getElementById('hintInconclusiveKeep').onclick=closeModal;
}
let modalReturnFocus=null;
function modalFocusables(){const modalEl=document.getElementById('modal');return modalEl?[...modalEl.querySelectorAll('button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(el=>{const st=getComputedStyle(el),r=el.getBoundingClientRect();return st.display!=='none'&&st.visibility!=='hidden'&&r.width>0&&r.height>0}):[]}
function modalKeydown(event){const overlay=document.getElementById('overlay');if(!overlay?.classList.contains('show'))return;if(event.key==='Escape'){event.preventDefault();closeModal();return}if(event.key!=='Tab')return;const els=modalFocusables();if(!els.length){event.preventDefault();document.getElementById('modal')?.focus();return}const first=els[0],last=els[els.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}
function modal(html){const overlay=document.getElementById('overlay'),modalEl=document.getElementById('modal'),home=document.getElementById('home'),frame=document.getElementById('homeTitleFrame'),overHome=!!home?.classList.contains('active');if(!overlay.classList.contains('show'))modalReturnFocus=document.activeElement instanceof HTMLElement?document.activeElement:null;if(overHome&&frame)frame.classList.add('modal-suspended');modalEl.innerHTML=html;modalEl.setAttribute('role','dialog');modalEl.setAttribute('aria-modal','true');const heading=modalEl.querySelector('h2,h1,h3');if(heading){if(!heading.id)heading.id='storybookDialogTitle';modalEl.setAttribute('aria-labelledby',heading.id);modalEl.removeAttribute('aria-label')}else{modalEl.removeAttribute('aria-labelledby');modalEl.setAttribute('aria-label','Latchlings dialog')}modalEl.tabIndex=-1;overlay.classList.toggle('home-overlay',overHome);overlay.classList.add('show');modalEl.scrollTop=0;if(overlay.dataset.focusBound!=='1'){overlay.dataset.focusBound='1';overlay.addEventListener('keydown',modalKeydown)}requestAnimationFrame(()=>{const first=modalEl.querySelector('#cancelReset')||modalFocusables()[0];(first||modalEl).focus({preventScroll:true})})}
function closeModal(){if(activeHintSearch)cancelHintSearch(activeHintSearch.id);const overlay=document.getElementById('overlay'),frame=document.getElementById('homeTitleFrame'),returnFocus=modalReturnFocus;overlay.classList.remove('show','home-overlay');if(frame)frame.classList.remove('modal-suspended');modalReturnFocus=null;if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true})}
function rulesModal(){modal(`<h2>How the board works</h2><p>Choose a Latchling, then press a direction. It snaps until the board stops it. A matching nest captures it. The center D-pad button cycles through Latchlings still on the board.</p><div class="legend"><div class="legend-item"><span class="legend-icon legend-anchor">${icon('anchor')}</span><span>Anchors stop any Latchling.</span></div><div class="legend-item"><span class="legend-icon legend-suit">${suitSvg('heart')}</span><span>Suit gates require the matching black suit mark.</span></div><div class="legend-item"><span class="legend-icon"><span class="legend-color-dot"></span></span><span>Color gates require the matching body color.</span></div><div class="legend-item"><span class="legend-icon">${dirSvg('R')}</span><span>Rails only allow their shown direction.</span></div><div class="legend-item"><span class="legend-icon">${turnSvg('CW')}</span><span>Turners bend one continuous snap.</span></div><div class="legend-item"><span class="legend-icon"><span class="legend-switch-icon"><i></i></span></span><span>Switches toggle linked doors.</span></div></div><div class="modal-actions"><button class="primary-small" id="rulesClose">Got it</button></div>`);document.getElementById('rulesClose').onclick=closeModal}
function pauseModal(){const daily=playMode==='daily';modal(`<h2>Paused</h2><p>Nothing on the board moves while this menu is open.</p><div class="modal-actions"><button class="primary-small" id="resumeBtn">Resume</button><button class="secondary-small" id="pauseReset">Reset ${daily?'Daily':'level'}</button><button class="secondary-small" id="pauseWallet">Energy & coins</button><button class="secondary-small" id="pauseSettings">Settings</button><button class="secondary-small" id="pauseRules">Rules & mechanics</button><button class="secondary-small" id="pauseExit">${daily?'Little Home':'Level Select'}</button></div>`);document.getElementById('resumeBtn').onclick=closeModal;document.getElementById('pauseReset').onclick=()=>{clearHintFocus();closeModal();startLevel(currentLevel,playMode,{fresh:true})};document.getElementById('pauseWallet').onclick=()=>window.LatchlingsEconomyUI.walletDialog();document.getElementById('pauseSettings').onclick=settingsModal;document.getElementById('pauseRules').onclick=rulesModal;document.getElementById('pauseExit').onclick=()=>{closeModal();if(daily){leaveDailyForHome();return}chapterView=Math.ceil(currentLevel/50);rangeView=Math.floor(((currentLevel-1)%50)/10);screen('levels');renderChapter()}}
function storyResidentCard(x){return window.LatchlingsStoryTheme&&window.LatchlingsStoryTheme.residentCard?window.LatchlingsStoryTheme.residentCard(x):`<div class="story-person"><strong>${x.name}</strong><span>${x.role}. ${x.voice}</span></div>`}
function storyHelperCrewHtml(){return `<div class="story-helper-explain"><strong>Who are the Latchlings on the board?</strong><span>${STORY.helperCrewMotto} ${STORY.helperCrewExplanation}</span></div>`}
function storyModal(){closeModal();openStoryScreen()}
const STORY_SECTION_ORDER=['Now','Residents','Journey','Cinematics'];
function setStorySection(name,focus=false){const key=STORY_SECTION_ORDER.includes(name)?name:'Now';STORY_SECTION_ORDER.forEach(section=>{const tab=document.getElementById(`storyTab${section}`),panel=document.getElementById(`story${section}Panel`),active=section===key;if(tab){tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1}if(panel)panel.hidden=!active});if(focus)document.getElementById(`storyTab${key}`)?.focus()}
function bindStorySections(){const tabs=STORY_SECTION_ORDER.map(name=>document.getElementById(`storyTab${name}`)).filter(Boolean);tabs.forEach((tab,index)=>{if(tab.dataset.bound==='1')return;tab.dataset.bound='1';tab.onclick=()=>setStorySection(STORY_SECTION_ORDER[index]);tab.addEventListener('keydown',event=>{let next=null;if(event.key==='ArrowRight')next=(index+1)%tabs.length;if(event.key==='ArrowLeft')next=(index-1+tabs.length)%tabs.length;if(event.key==='Home')next=0;if(event.key==='End')next=tabs.length-1;if(next===null)return;event.preventDefault();setStorySection(STORY_SECTION_ORDER[next],true)})})}
function renderStoryScreen(){if(!STORY)return;const ch=STORY.currentChapter(progress),c=STORY.chapters[ch-1],brief=STORY.campaignBriefing?STORY.campaignBriefing(progress):null,journey=STORY.journeyFor?STORY.journeyFor(progress):[],now=document.getElementById('storyNowSummary'),cast=document.getElementById('storyCast'),journeyEl=document.getElementById('storyJourney'),cinematics=document.getElementById('storyCinematics'),latest=brief?.known?.length?brief.known[brief.known.length-1]:'The route failures match, but their wider cause is still unknown.';if(now)now.innerHTML=`<div class="story-now-chapter" data-story-role="briefing"><span>Chapter ${ch} · ${c.theme}</span><strong>${c.name}</strong><p>${STORY.chapterSummaryFor?STORY.chapterSummaryFor(ch,progress):c.opening}</p></div><div class="story-now-grid"><div><strong>Current question</strong><p>${brief?.currentQuestion||'What does this route need now?'}</p><small>${brief?.currentStakes||''}</small></div><div><strong>Latest discovery</strong><p>${latest}</p></div><div><strong>Your work</strong><p>${brief?.goal||`Restore the routes people need now as the ${STORY.playerRole}.`}</p></div></div>`;if(cast)cast.innerHTML=`${STORY.cast.map(storyResidentCard).join('')}${storyHelperCrewHtml()}`;if(journeyEl)journeyEl.innerHTML=journey.length?journey.map(j=>`<div class="story-journey-item ${j.status==='Restored'?'done':'current'}" data-story-role="recap"><b>${j.chapter}</b><span><strong>${j.name}</strong><small>${j.status} · ${j.location}</small><p>${j.summary}</p></span></div>`).join(''):'<p class="story-section-empty">Your restored routes will appear here.</p>';if(cinematics&&window.LatchlingsCinematics)window.LatchlingsCinematics.renderLibrary(cinematics,progress.unlocked);bindStorySections()}
function openStoryScreen(){screen('story');applyTheme(STORY?STORY.currentChapter(progress):1);renderStoryScreen();setStorySection('Now')}
function settingsModal(){const prefs=window.LatchlingsPrefs?.get?.()||{motion:'system',textSize:'normal'},musicOn=window.LatchlingsMusic?.isEnabled?.()!==false,sfxOn=window.LatchlingsSFX?.isEnabled?.()!==false;modal(`<h2>Settings</h2><p>Adjust the game here. Story & Residents has its own book entry on Little Home.</p><div class="modal-actions settings-actions"><button class="secondary-small" id="musicToggleBtn" aria-pressed="${musicOn}">Music: ${musicOn?'On':'Off'}</button><button class="secondary-small" id="sfxToggleBtn" aria-pressed="${sfxOn}">Sound Effects: ${sfxOn?'On':'Off'}</button><button class="secondary-small" id="motionToggleBtn" title="Choose System, Full or Reduced motion">${window.LatchlingsMotionPolicy.label(prefs.motion)}</button><button class="secondary-small" id="textSizeToggleBtn" aria-pressed="${prefs.textSize==='large'}">Text size: ${prefs.textSize==='large'?'Large':'Normal'}</button><button class="secondary-small" id="settingsRules">Controls & mechanics</button><button class="secondary-small" id="settingsStory">Story & Residents</button><button class="primary-small" id="settingsClose">Close</button></div>`);const music=document.getElementById('musicToggleBtn'),sfx=document.getElementById('sfxToggleBtn'),motion=document.getElementById('motionToggleBtn'),text=document.getElementById('textSizeToggleBtn');if(music)music.onclick=()=>{window.LatchlingsMusic?.setEnabled?.(!window.LatchlingsMusic.isEnabled());const on=window.LatchlingsMusic?.isEnabled?.()!==false;music.textContent=`Music: ${on?'On':'Off'}`;music.setAttribute('aria-pressed',String(on))};if(sfx)sfx.onclick=()=>{window.LatchlingsSFX?.setEnabled?.(!window.LatchlingsSFX.isEnabled());const on=window.LatchlingsSFX?.isEnabled?.()!==false;sfx.textContent=`Sound Effects: ${on?'On':'Off'}`;sfx.setAttribute('aria-pressed',String(on))};if(motion)motion.onclick=()=>{const p=window.LatchlingsPrefs.get(),next=({system:'full',full:'reduced',reduced:'system'})[p.motion]||'system';window.LatchlingsPrefs.set('motion',next);motion.textContent=window.LatchlingsMotionPolicy.label(next)};if(text)text.onclick=()=>{const p=window.LatchlingsPrefs.get(),next=p.textSize==='large'?'normal':'large';window.LatchlingsPrefs.set('textSize',next);text.textContent=`Text size: ${next==='large'?'Large':'Normal'}`;text.setAttribute('aria-pressed',String(next==='large'))};document.getElementById('settingsStory').onclick=storyModal;document.getElementById('settingsRules').onclick=rulesModal;document.getElementById('settingsClose').onclick=closeModal}
const HOME_KEEPSAKE_MEMORIES={
 mailbox:{title:'Sunpetal Mailbox',chapter:'Sunpetal Meadows',text:'The morning routes stopped missing Little Home once the Waykeeper redrew them for where the islands are now.'},
 pennant:{title:'Visitor Pennant',chapter:'Lanternwood Grove',text:'Lanternwood showed that neighbors can share dependable stops and travel windows without pretending the islands stand still.'},
 anchor:{title:'Restored Anchor',chapter:'Lodestone Caverns',text:'Lodestone anchors create dependable moments. Crews retune them as the drift changes instead of pinning the world in place.'},
 bunting:{title:'Market Bunting',chapter:'Masquerade Keep',text:'Market Day returned when the old suit-mark lanes became useful civic routes again and the records behind them were shared.'},
 telescope:{title:'Prism Telescope',chapter:'Prism Gardens',text:'From Prism, the mismatch became visible: the islands had moved while yesterday’s approved routes had not.'},
 relic:{title:'Waykeeper Compass',chapter:'Copperline Junction',text:'The old maps were all right for their own moments. Copperline proved that a new route can be correct without copying an old one.'},
 dock:{title:'Arrival Platform',chapter:'Stormswitch Foundry',text:'Stormswitch works because communities watch their own routes, share signals, and correct timing together.'}
};
function homeMemoryModal(key){const memory=HOME_KEEPSAKE_MEMORIES[key];if(!memory)return;modal(`<section class="home-memory-card" aria-label="Little Home memory"><div class="theme-kicker">Little Home memory · ${memory.chapter}</div><h2>${memory.title}</h2><p>${memory.text}</p><div class="modal-actions"><button class="primary-small" id="homeMemoryStory">Open Story & Residents</button><button class="secondary-small" id="homeMemoryClose">Back to Little Home</button></div></section>`);document.getElementById('homeMemoryStory').onclick=()=>{closeModal();openStoryScreen()};document.getElementById('homeMemoryClose').onclick=closeModal}
const HOME_MEMORY_ORDER=[['mailbox',1],['pennant',2],['anchor',3],['bunting',4],['telescope',5],['relic',6],['dock',7]];
function homeMemoriesModal(){const stage=STORY?STORY.completedChapters(progress):0,earned=HOME_MEMORY_ORDER.filter(([,required])=>stage>=required);modal(`<section class="home-memory-card home-memory-index" aria-label="Little Home memories"><div class="theme-kicker">Little Home · earned keepsakes</div><h2>Memories</h2><p>${earned.length?'Choose a keepsake to remember what changed when that route came home.':'Restore your first chapter to bring a keepsake home.'}</p>${earned.length?`<div class="home-memory-list">${earned.map(([key])=>{const memory=HOME_KEEPSAKE_MEMORIES[key];return `<button class="secondary-small home-memory-choice" data-memory-key="${key}"><strong>${memory.title}</strong><span>${memory.chapter}</span></button>`}).join('')}</div>`:''}<div class="modal-actions"><button class="primary-small" id="homeMemoriesClose">Back to Little Home</button></div></section>`);document.querySelectorAll('.home-memory-choice').forEach(button=>button.onclick=()=>homeMemoryModal(button.dataset.memoryKey));document.getElementById('homeMemoriesClose').onclick=closeModal}
function resetProgress(){modal(`<h2>Reset progress?</h2><p>This will relock Levels 2–400 and clear all earned stars. The verified campaign itself will not change.</p><div class="modal-actions"><button class="primary-small" id="cancelReset">Cancel</button><button class="secondary-small ui-danger" id="confirmReset">Reset progress</button></div>`);document.getElementById('confirmReset').onclick=()=>{progress={unlocked:1,stars:{}};if(window.LatchlingsCinematics)window.LatchlingsCinematics.reset();saveProgress();chapterView=1;rangeView=0;closeModal();renderChapter()};document.getElementById('cancelReset').onclick=closeModal}
function bindCottageHud(){
 const bars=[...document.querySelectorAll('.cottage-hud')];
 const close=(bar,focus=false)=>{const toggle=bar.querySelector('.hud-menu-toggle'),nav=bar.querySelector('.hud-menu');nav.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open navigation menu');if(focus)toggle.focus({preventScroll:true})};
 const closeAll=()=>bars.forEach(bar=>close(bar));window.LatchlingsHud={closeAll};
 for(const bar of bars){const toggle=bar.querySelector('.hud-menu-toggle'),nav=bar.querySelector('.hud-menu');
  toggle.addEventListener('click',()=>{const opening=nav.hidden;closeAll();if(opening){nav.hidden=false;toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','Close navigation menu');nav.querySelector('button')?.focus({preventScroll:true})}});
  nav.addEventListener('click',e=>{const button=e.target.closest('[data-hud-action]');if(!button)return;const action=button.dataset.hudAction;close(bar,true);if(action==='home')screen('home');else if(action==='atlas')window.LatchlingsHomeAction('levels');else if(action==='reset')resetProgress();else window.LatchlingsHomeAction(action)});
  bar.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden){e.preventDefault();e.stopPropagation();close(bar,true)}});
  bar.addEventListener('focusout',e=>{if(e.relatedTarget&&!bar.contains(e.relatedTarget))close(bar)});
 }
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.cottage-hud'))closeAll()});
}
function bind(){bindCottageHud();const settingsBtn=document.getElementById('settingsBtn');if(settingsBtn)settingsBtn.innerHTML=icon('gear');document.getElementById('pauseBtn').innerHTML=icon('pause');document.getElementById('resetIcon').innerHTML=icon('reset');document.getElementById('hintIcon').innerHTML=icon('hint');document.querySelectorAll('.dpad-hit').forEach(b=>{const rocker=document.getElementById('dpadRocker');const tilt='tilt-'+b.dataset.dir;const release=()=>{if(rocker)rocker.classList.remove('tilt-U','tilt-D','tilt-L','tilt-R')};b.addEventListener('pointerdown',e=>{release();if(rocker)rocker.classList.add(tilt);try{b.setPointerCapture(e.pointerId)}catch(_){}});b.addEventListener('pointerup',e=>{release();try{b.releasePointerCapture(e.pointerId)}catch(_){}});b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);b.onclick=()=>moveSelected(b.dataset.dir)});const cycle=document.getElementById('cycleLatchlingBtn');if(cycle)cycle.onclick=cycleLatchling;const playBtn=document.getElementById('playBtn'),levelSelectBtn=document.getElementById('levelSelectBtn'),dailyBtn=document.getElementById('dailyBtn');if(playBtn)playBtn.onclick=()=>continueJourney();if(levelSelectBtn)levelSelectBtn.onclick=()=>{chapterView=Math.ceil(progress.unlocked/50);rangeView=Math.floor(((progress.unlocked-1)%50)/10);screen('levels');renderChapter()};if(dailyBtn)dailyBtn.onclick=startDailyPuzzle;const homeFrame=document.getElementById('homeTitleFrame');window.LatchlingsHomeAction=action=>{if(typeof action==='string'&&action.startsWith('memory:')){homeMemoryModal(action.slice(7));return}if(action==='play')continueJourney();if(action==='daily')startDailyPuzzle();if(action==='levels'){chapterView=Math.ceil(progress.unlocked/50);rangeView=Math.floor(((progress.unlocked-1)%50)/10);screen('levels');renderChapter()}if(action==='settings')settingsModal();if(action==='story')openStoryScreen();if(action==='memories')homeMemoriesModal()};const wireHomeFrame=()=>{const d=homeFrame?.contentDocument;if(!d?.documentElement)return;if(!d.documentElement.dataset.hudBound){d.documentElement.dataset.hudBound='1';d.addEventListener('pointerdown',()=>window.LatchlingsHud?.closeAll())}const bindHome=(sel,action)=>{const el=d.querySelector(sel);if(!el||el.dataset.parentBound==='1')return;el.dataset.parentBound='1';el.addEventListener('click',()=>window.LatchlingsHomeAction(action))};bindHome('#c2 .play','play');bindHome('#c2 .secondary button:nth-child(1)','daily');bindHome('#c2 .secondary button:nth-child(2)','levels');bindHome('#c2 .story-home','story');bindHome('#c2 .memories-home','memories');bindHome('#c2 .settings','settings');updateHome(true)};if(homeFrame){homeFrame.addEventListener('load',wireHomeFrame);if(homeFrame.contentDocument?.readyState==='complete')setTimeout(wireHomeFrame,0)}window.addEventListener('message',e=>{if(e.origin!==location.origin||!e.data||e.data.source!=='latchlings-home')return;if(e.data.action==='ready'){wireHomeFrame();return}window.LatchlingsHomeAction(e.data.action)});document.getElementById('continueBtn').onclick=()=>continueJourney();document.getElementById('resetLevelBtn').onclick=()=>{clearHintFocus();startLevel(currentLevel,playMode,{fresh:true})};document.getElementById('pieceLayer')?.addEventListener('click',e=>{if(activeHintFocus&&e.target.closest('.latchling'))clearHintFocus()});document.getElementById('hintBtn').onclick=showHint;document.getElementById('pauseBtn').onclick=pauseModal;if(settingsBtn)settingsBtn.onclick=settingsModal;document.getElementById('completeLevels').onclick=()=>{chapterView=8;rangeView=4;screen('levels');renderChapter()};const completeHome=document.getElementById('completeHome');if(completeHome)completeHome.onclick=()=>screen('home');document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{const n=t.dataset.nav;if(n==='home')screen('home');if(n==='play')continueJourney();if(n==='levels'){chapterView=Math.ceil(progress.unlocked/50);rangeView=Math.floor(((progress.unlocked-1)%50)/10);screen('levels');renderChapter()}if(n==='about')rulesModal()});applyTheme(1);updateHome()}
bind();const storyBackBtn=document.getElementById('storyBack'),storyRulesBtn=document.getElementById('storyRules');if(storyBackBtn){storyBackBtn.innerHTML=icon('back');storyBackBtn.onclick=()=>screen('home')}if(storyRulesBtn)storyRulesBtn.onclick=rulesModal;
