'use strict';
const {withGame,readWallet,startPuzzle,controlMove,assert}=require('./economy-fixture.cjs');
(async()=>withGame(async({page})=>{
 await startPuzzle(page,1);
 assert(await page.evaluate(()=>!!window.LatchlingsArtV2Pack&&!!window.LatchlingsArtV2));
 const p=await page.locator('.latchling').evaluate(el=>({key:el.dataset.artV2,hidden:getComputedStyle(el.querySelector('.suit-mark')).display,asset:getComputedStyle(el).backgroundImage}));
 assert.match(p.key,/^board-blue-spade-/);assert.equal(p.hidden,'none');assert(p.asset.includes(p.key+'.webp'));
 const before=await readWallet(page);
 assert.equal(before.energy,20);assert.equal(before.coins,0);
 const [pi,dir]=await page.evaluate(()=>LEVELS[0].solution[0]);await controlMove(page,pi,dir);
 const w=await readWallet(page);assert.equal(w.energy,19);assert.equal(w.coins,30);assert.equal(w.accounted.campaign['1'],3);
 await page.reload();await page.evaluate(()=>LatchlingsEconomy.ready);assert.equal((await readWallet(page)).coins,30);
 await startPuzzle(page,51);
 const start=await page.evaluate(()=>selected);await page.locator('#cycleLatchlingBtn').click();assert.notEqual(await page.evaluate(()=>selected),start);
 console.log('PASS active-art Level 1 real control clear, persisted reward, original cycle control');
}))().catch(e=>{console.error(e);process.exitCode=1});
