'use strict';
// Keep the downloaded HTML standalone while maintaining shared source modules.
const fs=require('node:fs');
const path=require('node:path');
const dir=path.resolve(__dirname,'../art-lab'),file=path.join(dir,'index.html');
const before=fs.readFileSync(file,'utf8');
let html=before;
for(const name of ['resident-art.js','board-art.js']){
 const start='<script data-bundle="'+name+'">\n';
 const at=html.indexOf(start);
 if(at<0||html.indexOf(start,at+start.length)>=0)throw Error('Expected one bundle: '+name);
 const end=html.indexOf('</script>',at+start.length);
 if(end<0)throw Error('Unclosed bundle: '+name);
 const source=fs.readFileSync(path.join(dir,name),'utf8');
 if(/<\/script/i.test(source))throw Error('Unsafe script closing tag: '+name);
 html=html.slice(0,at+start.length)+source+html.slice(end);
}
if(process.argv.includes('--check')){
 if(html!==before){console.error('Art lab bundles stale. Run node tools/build-art-lab.cjs');process.exitCode=1}
 else console.log('Art lab bundles match source');
}else if(html!==before){fs.writeFileSync(file,html);console.log('Art lab bundles updated')}
else console.log('Art lab already synchronized');
