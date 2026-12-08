import {cp,mkdir} from 'node:fs/promises';
await mkdir('public/coreidml',{recursive:true});
await cp('node_modules/@coreidml/wasm/dist/_framework','public/coreidml/_framework',{recursive:true});

import {writeFile} from 'node:fs/promises';
await mkdir('public/fonts',{recursive:true});
const base='https://raw.githubusercontent.com/notofonts/noto-fonts/main/';
async function download(path,dest){
  for(let i=0;i<3;i++){try{const r=await fetch(base+path,{signal:AbortSignal.timeout(60000)});if(!r.ok)throw Error('HTTP '+r.status+' '+path);const bytes=Buffer.from(await r.arrayBuffer());if(bytes.length<100)throw Error('Invalid asset '+path);await writeFile(dest,bytes);return;}catch(e){if(i===2)throw e;await new Promise(r=>setTimeout(r,1500));}}
}
for(const family of ['NotoSans','NotoSerif']){
  for(const style of ['Regular','Bold','Italic','BoldItalic']){
    const name=family+'-'+style+'.ttf';
    await download('hinted/ttf/'+family+'/'+name,'public/fonts/'+name);
  }
}
await download('LICENSE','public/fonts/LICENSE.txt');
await mkdir('public/pdfjs',{recursive:true});
await cp('node_modules/pdfjs-dist/standard_fonts','public/pdfjs/standard_fonts',{recursive:true});
await cp('node_modules/pdfjs-dist/cmaps','public/pdfjs/cmaps',{recursive:true});
