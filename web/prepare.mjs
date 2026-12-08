import {cp,mkdir} from 'node:fs/promises';
await mkdir('public/coreidml',{recursive:true});
await cp('node_modules/@coreidml/wasm/dist/_framework','public/coreidml/_framework',{recursive:true});
