'use strict';
const fs=require('node:fs'),path=require('node:path');
const {withGame,startPuzzle,controlMove,readWallet,assert}=require('./economy-fixture.cjs');
const report=JSON.parse(fs.readFileSync(path.join(__dirname,'../assets/sfx/move-trim-report.json')));
for(const f of report.files){
 const b=fs.readFileSync(path.join(__dirname,'..',f.file)),frames=b.readUInt32LE(40)/2;
 assert.equal(frames,f.retainedFrames);assert(frames<f.originalFrames&&f.removedLeadFrames>0&&f.removedTailFrames>0);
 assert.notEqual(b.readInt16LE(44),0);assert.notEqual(b.readInt16LE(b.length-2),0);
 assert(frames/f.rate<.12);
}
(async()=>withGame(async({page})=>{
 await page.evaluate(()=>{LatchlingsMusic.setEnabled(false);LatchlingsSFX.setEnabled(true)});
 await startPuzzle(page,20);
 await page.waitForFunction(()=>LatchlingsSFX.moveStatus().decoded.length===3);
 const piece=page.locator('.latchling.selected');await piece.waitFor();
 await page.waitForFunction(()=>document.querySelector('.latchling.selected')?.dataset.blinkReady==='true');
 const sprite=await piece.evaluate(e=>{const as=e.getAnimations(),blink=as.find(a=>a.animationName==='latchlingArtBlink'),breath=as.find(a=>a.animationName==='latchlingArtBreath');blink.pause();breath.pause();const dur=blink.effect.getComputedTiming().duration;const bd=blink.effect.getTiming().delay,rd=breath.effect.getTiming().delay;blink.currentTime=bd+dur;breath.currentTime=rd+3300;const before={rect:e.getBoundingClientRect().toJSON(),image:getComputedStyle(e).backgroundImage,size:getComputedStyle(e).backgroundSize};blink.currentTime=bd+dur*1.47;breath.currentTime=rd+4600;const after={rect:e.getBoundingClientRect().toJSON(),image:getComputedStyle(e).backgroundImage,size:getComputedStyle(e).backgroundSize};blink.play();breath.play();return{before,after}});
 assert.deepEqual(sprite.before.rect,sprite.after.rect);assert.notEqual(sprite.before.image,sprite.after.image);assert.notEqual(sprite.before.size,sprite.after.size);
 await startPuzzle(page,1);const before=await readWallet(page),[pi,dir]=await page.evaluate(()=>LEVELS[0].solution[0]);
 await page.locator(`.latchling[data-pi="${pi}"]`).click();
 await page.locator(`.dpad-hit[data-dir="${dir}"]`).click();
 await page.waitForFunction(()=>document.querySelector('.slide-active')&&LatchlingsSFX.moveStatus().last);
 const state=await page.evaluate(()=>({last:LatchlingsSFX.moveStatus().last,context:LatchlingsSFX.moveStatus().context,trail:document.querySelectorAll('.motion-glow').length,slide:document.querySelector('.slide-active').getAnimations().some(a=>a.effect.getKeyframes().length>=3)}));
 assert.equal(state.last.backend,'buffer');assert.equal(state.context,'running');assert(state.trail>0&&state.slide);assert(state.last.duration<.12);
 await page.waitForFunction(()=>document.querySelector('.slide-impact.capture'));
 await page.waitForFunction(()=>!animating);assert.equal((await readWallet(page)).coins,before.coins+30);
 await page.evaluate(()=>LatchlingsPrefs.set('motion','reduced'));await startPuzzle(page,20);
 assert.equal(await page.locator('.latchling.selected').evaluate(e=>getComputedStyle(e).animationName),'none');
 await page.evaluate(()=>{LatchlingsPrefs.set('motion','system');closeModal();screen('levels');chapterView=1;rangeView=0;renderChapter()});
 for(let ch=1;ch<=8;ch++){
  const actual=await page.evaluate(async ch=>{const map=document.getElementById('levelGrid');map.querySelectorAll('.atlas-travel-token').forEach(e=>e.remove());chapterView=ch;rangeView=0;renderChapter();const token=atlasTraveler(ch,[30,45],[55,55],0,0,2000);const guide=token.querySelector('.atlas-guide'),img=guide.querySelector('img');await img.decode();const c=STORY.cast[(ch-1)%STORY.cast.length],expected='board-'+c.color+'-'+c.suit+'-'+c.visual.expr;return {key:guide.dataset.artKey,expected,src:img.getAttribute('src'),width:img.naturalWidth,background:getComputedStyle(guide).backgroundImage,shadow:getComputedStyle(guide).boxShadow,legacy:guide.querySelectorAll('.atlas-guide-eyes,.atlas-guide-suit,.atlas-guide-mouth').length,travel:token.getAnimations().length}},ch);
  assert.equal(actual.key,actual.expected);assert.equal(actual.src,'art-v2/'+actual.key+'.webp');assert(actual.width>0&&actual.travel>0);assert.equal(actual.background,'none');assert.equal(actual.shadow,'none');assert.equal(actual.legacy,0);
 }
 console.log('PASS atlas traveler uses the current modeled crest sprite across all eight chapters');
 console.log('PASS sample-trimmed WAVs, decoded buffer start, visible blink and breath, stable hitbox, slide and capture effects, reward and reduced motion');
},{reducedMotion:'no-preference'}))().catch(e=>{console.error(e);process.exitCode=1});
