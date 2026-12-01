'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),src=path.join(root,'test-artifacts','sunpetal-slice'),out=path.join(root,'test-artifacts','production-art-preview'),dest=path.join(out,'art-v2');
fs.mkdirSync(dest,{recursive:true});
// The preview must contain committed supplemental board art (e.g. continuous oak).
// Generated pack assets below replace matching names without dropping runtime-only files.
fs.cpSync(path.join(root,'art-v2'),dest,{recursive:true});
for(const e of fs.readdirSync(root,{withFileTypes:true})){if(e.isFile()&&/\.(html|js|css)$/.test(e.name))fs.copyFileSync(path.join(root,e.name),path.join(out,e.name))}
for(const dir of ['assets','title-island-concepts','opening-art','cinematic-art','regional-art','vector-worlds'])if(fs.existsSync(path.join(root,dir)))fs.cpSync(path.join(root,dir),path.join(out,dir),{recursive:true});
const meta=JSON.parse(fs.readFileSync(path.join(src,'manifest.json'))),assets={};
for(const [key,v] of Object.entries(meta.sprites)){if(!/^(board-|nest-|rock$|stone-tile$|oak-frame$)/.test(key))continue;const file=key+'.webp';fs.copyFileSync(path.join(src,v.file),path.join(dest,file));assets[key]='art-v2/'+file}
const sandbox={window:{}};for(const file of ['resident-art.js','board-art.js'])vm.runInNewContext(fs.readFileSync(path.join(root,'art-lab',file),'utf8'),sandbox);
const B=sandbox.window.LatchlingsBoardArt;
function svg(key,markup){fs.writeFileSync(path.join(dest,key+'.svg'),'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60">'+markup+'</svg>');assets[key]='art-v2/'+key+'.svg'}
svg('anchor',B.anchor());for(const suit of ['heart','spade','club','diamond','star'])svg('suit-'+suit,B.gate('suit',suit));for(const c of ['coral','blue','mint','gold','lavender'])svg('color-'+c,B.gate('color',c));for(const d of ['U','R','D','L'])svg('rail-'+d.toLowerCase(),B.rail(d));for(const d of ['CW','CCW'])svg('turner-'+d.toLowerCase(),B.turner(d));
const game={window:{}};for(let i=1;i<=8;i++)vm.runInNewContext(fs.readFileSync(path.join(root,'campaign400-'+i+'.js'),'utf8'),game);assert.equal(game.window.LEVELS.length,400);
const links=new Set(game.window.LEVELS.flatMap(l=>[...(l.switches||[]),...(l.doors||[])].map(x=>x[2])));for(const n of links){svg('switch-'+n+'-off',B.switchTile(n));svg('switch-'+n+'-on',B.switchTile(n,true));svg('door-'+n+'-closed',B.door(n));svg('door-'+n+'-open',B.door(n,true))}
fs.writeFileSync(path.join(dest,'manifest.js'),'window.LatchlingsArtV2Pack='+JSON.stringify({version:1,assets})+';\n');
let html=fs.readFileSync(path.join(out,'index.html'),'utf8');assert(/<script src="art-v2-board\.js(?:\?[^" ]*)?"><\/script>/.test(html));if(!html.includes('src="art-v2/manifest.js"'))html=html.replace(/<script src="art-v2-board\.js(?:\?[^" ]*)?"><\/script>/,m=>'<script src="art-v2/manifest.js"></script>\n'+m);fs.writeFileSync(path.join(out,'index.html'),html);
fs.writeFileSync(path.join(out,'REVIEW.txt'),'Full production-game review with optional local board art pack enabled. Use a local HTTP server, e.g. python -m http.server 8000 in this folder, then open http://localhost:8000. Use a separate browser origin from live saves. Includes all committed Home, Opening, later cinematic and regional packs. Optional unbuilt packs retain their fallback artwork. No live deployment.\n');
console.log('Production art package: '+Object.keys(assets).length+' local assets, '+links.size+' link identities');
