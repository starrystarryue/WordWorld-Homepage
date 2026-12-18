import {cp, mkdir, readFile, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {root, galleryPairs, siteHtml} from './site.mjs';

const out = resolve(root,'dist');
const pairs = await galleryPairs();
const html = siteHtml(await readFile(resolve(root,'index.html'),'utf8'));
await mkdir(out,{recursive:true});
for (const file of ['style.css','app.js','art.js','works.js','rain-effects.js','bridge-effects.js','assets']) {
  await cp(resolve(root,file),resolve(out,file),{
    recursive:true,
    filter: src => src !== resolve(root,'assets/miku')
  });
}
await writeFile(resolve(out,'index.html'),html);
await writeFile(resolve(out,'gallery.json'),JSON.stringify(pairs,null,2));
console.log('WordWorld: built dist with '+pairs.length+' gallery pairs.');
