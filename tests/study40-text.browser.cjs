'use strict';
const {withGame,startPuzzle,seedWallet,controlMove,assert}=require('./economy-fixture.cjs');
const fs=require('node:fs'),path=require('node:path');
const out=path.resolve(__dirname,'../test-artifacts/study40');fs.mkdirSync(out,{recursive:true});
const failures=[],stats={states:0,labels:0,minimum:Infinity};
async function audit(frame,label){
 await frame.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
 const result=await frame.evaluate(()=>{
  const extras='.game-chapter-name,.game-heading .game-title,.moves-box span,.moves-box strong,.hud-label,.hud-stat-copy b,.atlas-chapter-current b,.atlas-chapter-current span,.atlas-range-current span,.atlas-range-current b,.atlas-range-current small,.atlas-node-detail strong,.atlas-node-detail span,.story-rail-meta strong,.story-rail-meta span';
  const owners=[...document.querySelectorAll('button,[role="button"],[role="tab"],'+extras)],seen=new Set(),issues=[];let count=0,minimum=Infinity;
  const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&!e.closest('[hidden],[aria-hidden="true"],svg,.sr-only,.visually-hidden,#board,.scene');
  const rects=n=>{const r=document.createRange();r.selectNodeContents(n);return [...r.getClientRects()].filter(x=>x.width&&x.height)};
  for(const owner of owners){if(!visible(owner))continue;
   const nodes=document.createTreeWalker(owner,NodeFilter.SHOW_TEXT);let n;
   while(n=nodes.nextNode()){
    const e=n.parentElement;if(seen.has(n)||!n.textContent.trim()||!visible(e)||e.closest('svg'))continue;seen.add(n);
    const rs=rects(n);if(!rs.length)continue;count++;const style=getComputedStyle(e);minimum=Math.min(minimum,parseFloat(style.fontSize));
    const check=(el,kind)=>{const b=el.getBoundingClientRect(),s=getComputedStyle(el);const left=b.left+(parseFloat(s.borderLeftWidth)||0),right=b.right-(parseFloat(s.borderRightWidth)||0),top=b.top+(parseFloat(s.borderTopWidth)||0),bottom=b.bottom-(parseFloat(s.borderBottomWidth)||0);if(rs.some(r=>r.left<left-1.5||r.right>right+1.5||r.top<top-2||r.bottom>bottom+2))issues.push({kind,text:n.textContent.trim(),owner:owner.id||owner.className,element:e.className,font:style.fontSize,box:[left,top,right,bottom],textBox:rs.map(r=>[r.left,r.top,r.right,r.bottom])})};
    if(new Set(rs.map(r=>Math.round(r.top))).size>1)issues.push({kind:'wrapped',text:n.textContent.trim(),owner:owner.id||owner.className});
    // The authored pennant sits above the node, not inside it. Check its own physical badge and map, not the node hitbox.
    if(e.matches('.atlas-pennant')){check(e,'pennant overflow');check(e.closest('.atlas-map'),'pennant map overflow')}else check(owner,'owner overflow');
    if(e!==owner&&!e.matches('.atlas-pennant')&&style.display!=='inline'&&style.display!=='contents')check(e,'label overflow');
    if(style.textOverflow==='ellipsis'&&e.scrollWidth>e.clientWidth+1)issues.push({kind:'ellipsis',text:n.textContent.trim(),owner:owner.id||owner.className});
   }
  }
  return {issues,count,minimum};
 });
 stats.states++;stats.labels+=result.count;if(result.minimum!==null)stats.minimum=Math.min(stats.minimum,result.minimum);
 if(result.issues.length)failures.push({label,issues:result.issues});
}
async function auditGame(page,label){
 const home=await (await page.locator('#homeTitleFrame').elementHandle()).contentFrame();
 await home.waitForSelector('#c2 .play',{state:'attached'});
 for(const size of ['normal','large']){
  const tag=label+'-'+size;
  await page.evaluate(s=>{LatchlingsPrefs.set('textSize',s);closeModal();screen('home')},size);
  for(const level of [1,2,51,101,151,201,251,301,351,400]){
   const expected=await page.evaluate(level=>{progress={unlocked:level,stars:level>1?{[level-1]:3}:{}};updateHome();return level===1?'Begin '+CHAPTERS[0].name:'Continue '+CHAPTERS[Math.ceil(level/50)-1].name},level);
   await home.waitForFunction(s=>document.querySelector('#c2 .play strong')?.textContent===s,expected);
   await audit(home,tag+'-home-'+level);await audit(page,tag+'-hud-'+level);
   if(level===2)await page.screenshot({path:path.join(out,tag+'-home-continue.png')});
  }
  await page.evaluate(()=>{progress={unlocked:400,stars:{400:3}};updateHome()});await home.waitForFunction(()=>document.querySelector('#c2 .play strong')?.textContent==='Replay Aurora Crown');await audit(home,tag+'-home-replay');
  // The reported wording is checked even if the live chapter data changes its name.
  await page.evaluate(()=>document.getElementById('homeTitleFrame').contentWindow.postMessage({source:'latchlings-game',type:'home-state',primaryLabel:'Continue Morning Route',primaryMeta:'Level 2 · Chapter 1',textSize:LatchlingsPrefs.get().textSize},location.origin));
  await home.waitForFunction(()=>document.querySelector('#c2 .play strong')?.textContent==='Continue Morning Route');await audit(home,tag+'-reported-label');
  await page.locator('#homeMenuBtn').click();await audit(page,tag+'-home-menu');await page.keyboard.press('Escape');
  await page.evaluate(()=>{screen('levels');progress={unlocked:400,stars:{}}});
  for(let ch=1;ch<=8;ch++)for(let range=0;range<5;range++){
   await page.evaluate(({ch,range})=>{chapterView=ch;rangeView=range;renderChapter();const n=document.querySelector('.atlas-node');n?.dispatchEvent(new MouseEvent('mouseover',{bubbles:true}))},{ch,range});
   await audit(page,tag+'-atlas-'+ch+'-'+range);
  }
  await page.locator('#atlasMenuBtn').click();await audit(page,tag+'-atlas-menu');await page.keyboard.press('Escape');
  await page.evaluate(()=>openStoryScreen());
  for(const id of ['Now','Residents','Journey','Cinematics']){await page.locator('#storyTab'+id).click();await audit(page,tag+'-story-'+id)}
  for(const [name,fn] of [['settings','settingsModal'],['rules','rulesModal'],['memories','homeMemoriesModal'],['reset','resetProgress']]){
   await page.evaluate(fn=>{closeModal();window[fn]()},fn);await audit(page,tag+'-'+name);await page.evaluate(()=>closeModal());
  }
  for(const id of [1,51,101,151,201,251,301,351,366,400]){await startPuzzle(page,id);await audit(page,tag+'-game-'+id)}
  await page.locator('#storyCardBtn').click();await audit(page,tag+'-story-card');await page.locator('#storyCardClose').click();
  await page.locator('#pauseBtn').click();await audit(page,tag+'-pause');await page.locator('#pauseWallet').click();await page.locator('#modal').waitFor();await audit(page,tag+'-wallet');await page.evaluate(()=>closeModal());
  await seedWallet(page,{energy:20,coins:120,attempt:null});await startPuzzle(page,51);await page.locator('#hintBtn').click();await page.locator('#economyConfirm').waitFor();await audit(page,tag+'-hint-purchase');await page.evaluate(()=>closeModal());
  for(const [id,name] of [[50,'One'],[100,'Two'],[150,'Three'],[200,'Four']]){await page.evaluate(({id,name})=>{closeModal();window['showChapter'+name+'Reward'](3,'',n=>n+' moves',LEVELS[id-1])},{id,name});await audit(page,tag+'-reward-'+id);await page.evaluate(()=>closeModal())}
  await page.evaluate(()=>{screen('complete')});await audit(page,tag+'-ending');
  await page.evaluate(()=>{LatchlingsCinematics.show('opening',{directed:true,markSeen:false})});await page.locator('#cinematicNext').waitFor();await audit(page,tag+'-opening');await page.locator('#cinematicSkip').click();
 }
}
(async()=>{for(const viewport of [{width:320,height:568},{width:390,height:844},{width:430,height:932},{width:844,height:390}])await withGame(async({page})=>{const errors=[];page.on('pageerror',e=>errors.push(e.message));await auditGame(page,viewport.width+'x'+viewport.height);assert.deepEqual(errors,[])},{viewport,reducedMotion:'reduce'});
 fs.writeFileSync(path.join(out,'audit.json'),JSON.stringify({stats,failures},null,2));console.log(JSON.stringify({stats,failures},null,2));assert.equal(failures.length,0,'No wrapped, clipped or overflowing single-line labels');console.log('PASS rendered single-line UI label audit');
})().catch(e=>{console.error(e);process.exitCode=1});
