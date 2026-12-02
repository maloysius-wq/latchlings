'use strict';
const {withGame,startPuzzle,readWallet,controlMove,assert}=require('./economy-fixture.cjs');
(async()=>{await withGame(async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 // Real authored routes: select straight runs in all directions and at least one turn.
 const cases=await page.evaluate(()=>{const found={};for(const lev of LEVELS){const ps=lev.pieces.map(p=>p.pos);for(let pi=0;pi<ps.length;pi++)for(const dir of ['U','D','L','R']){const res=simulateState(lev,ps,0,pi,dir);if(!res||res.path.length<2)continue;const key=res.events?.some(e=>e.type==='turn')?'turn':dir;if(!found[key])found[key]={id:lev.id,pi,dir};}if(Object.keys(found).length===5)break}return found});
 assert.deepEqual(Object.keys(cases).sort(),['D','L','R','U','turn']);
 for(const [key,c] of Object.entries(cases)){
  await startPuzzle(page,c.id);
  // Inspect real movement animation at controlled positions without mutating game state.
  const result=await page.evaluate(async c=>{
   const lev=LEVELS[currentLevel-1],from=positions[c.pi],res=simulate(c.pi,c.dir),el=document.querySelector('.latchling[data-pi="'+c.pi+'"]'),layer=document.getElementById('pieceLayer'),pts=[from,...res.path],total=res.path.length;
   const move=animateMove(el,from,res,lev.size),a=el.getAnimations().find(a=>a.effect.getKeyframes().some(k=>k.transform?.includes('translate')));
   if(!a)throw Error('slide animation missing');
   a.pause();const duration=a.effect.getTiming().duration,samples=[];
   for(const fraction of [0,.18,.35,.55,.75,.94]){
    a.currentTime=duration*fraction;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const svgs=layer.querySelectorAll('.motion-glow'),svg=svgs[0],path=svg.querySelector('path'),d=path.getAttribute('d')||'',head=Number(svg.dataset.head),tail=Number(svg.dataset.tail);
    const actual=el.getBoundingClientRect(),box=layer.getBoundingClientRect(),cell=box.width/lev.size;
    const center=[(actual.x+actual.width/2-box.x)/cell,(actual.y+actual.height/2-box.y)/cell];
    const at=s=>{const i=Math.min(total-1,Math.floor(s)),f=s-i,p=pts[i],q=pts[i+1];return [p[1]+.5+(q[1]-p[1])*f,p[0]+.5+(q[0]-p[0])*f]};
    const expected=at(total*fraction),end=at(head);
    samples.push({fraction,count:svgs.length,paths:svg.querySelectorAll('path').length,segments:(d.match(/M/g)||[]).length,head,tail,expectedHead:Math.max(0,total*fraction-.31),distance:Math.hypot(center[0]-expected[0],center[1]-expected[1]),endDistance:d?Math.hypot(path.getPointAtLength(path.getTotalLength()).x-end[0],path.getPointAtLength(path.getTotalLength()).y-end[1]):0,z:[Number(getComputedStyle(svg).zIndex),Number(getComputedStyle(el).zIndex)],pointer:getComputedStyle(svg).pointerEvents});
   }
   a.play();a.finish();await move;await new Promise(r=>setTimeout(r,130));const clean=!layer.querySelector('.motion-glow');return {samples,clean};
  },c);
  for(const s of result.samples){assert.equal(s.count,1,key);assert.equal(s.paths,1,key);assert(s.segments<=1,JSON.stringify(s));assert(Math.abs(s.head-s.expectedHead)<.002,JSON.stringify(s));assert(s.tail<=s.head&&s.head-s.tail<=1.351);assert(s.distance<.2,JSON.stringify(s));assert(s.endDistance<.002,JSON.stringify(s));assert(s.z[0]<s.z[1]&&s.pointer==='none',JSON.stringify(s));}
  assert(result.clean,key+' cleanup');
 }
 await startPuzzle(page,1);const before=await readWallet(page),[pi,dir]=await page.evaluate(()=>LEVELS[0].solution[0]);await controlMove(page,pi,dir);assert.equal((await readWallet(page)).coins,before.coins+30);
 await page.evaluate(()=>LatchlingsPrefs.set('motion','reduced'));await startPuzzle(page,20);const reduced=await page.evaluate(async()=>{const lev=LEVELS[currentLevel-1];for(let pi=0;pi<positions.length;pi++)for(const dir of ['U','D','L','R']){const res=simulate(pi,dir);if(!res)continue;await animateMove(document.querySelector('.latchling[data-pi="'+pi+'"]'),positions[pi],res,lev.size);return !document.querySelector('.motion-glow')}return false});assert(reduced);assert.deepEqual(errors,[]);
 },{reducedMotion:'no-preference'});console.log('PASS single connected behind-sprite ribbon, all four directions and authored turn, six sampled frames, cleanup, Reduced Motion, real clear and wallet')})().catch(e=>{console.error(e);process.exitCode=1});
