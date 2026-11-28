'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=process.argv[2]||'test-artifacts/sunpetal-slice',dest='title-island-concepts/home-art';
const meta=JSON.parse(fs.readFileSync(path.join(source,'manifest.json'),'utf8')),sprites={};
fs.mkdirSync(dest,{recursive:true});
for(const [name,s] of Object.entries(meta.sprites)){if(!/^(home|(?:pippa|bramble|rowan|pip|tansy)-(?:idle|anticipate|glide|settle))$/.test(name))continue;const file=name+'.webp';fs.copyFileSync(path.join(source,s.file),path.join(dest,file));sprites[name]={file:'home-art/'+file,anchors:s.anchors}}
assert.equal(Object.keys(sprites).length,21);assert(sprites.home.anchors.gardenWalk);
fs.writeFileSync(path.join(dest,'manifest.js'),'window.LatchlingsHomeArtPack='+JSON.stringify({version:1,sprites})+';\n');
console.log('Installed 21 verified local modeled Home assets.');
