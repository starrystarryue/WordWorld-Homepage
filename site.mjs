import {readdir} from 'node:fs/promises';
import {extname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export const root = fileURLToPath(new URL('.', import.meta.url));
// Optional per-run override for recordings. Static hosts use works.js.
const walkSpeed = process.env.BRIDGE_WALK_SPEED?.trim();
if (walkSpeed && (!Number.isFinite(Number(walkSpeed)) || Number(walkSpeed)<0)) {
  throw new Error('BRIDGE_WALK_SPEED must be a non-negative number');
}

export function siteHtml(html) {
  return walkSpeed ? html.replace('data-walk-speed=""','data-walk-speed="'+Number(walkSpeed)+'"') : html;
}

async function galleryImages(folder) {
  const dir = 'assets/gallery/'+folder+'/';
  const files = await readdir(resolve(root,dir),{withFileTypes:true});
  return files.filter(file=>file.isFile() && /\.(png|jpe?g|webp)$/i.test(file.name))
    .map(({name})=>[name.slice(0,-extname(name).length),dir+encodeURIComponent(name)]);
}
export async function galleryPairs() {
  const [originals,art] = await Promise.all([galleryImages('ORIGINALS'),galleryImages('ART')]);
  const results = new Map(art);
  return originals.filter(([title])=>results.has(title))
    .sort(([a],[b])=>a.localeCompare(b,'en',{numeric:true}))
    .map(([title,input])=>({title,input,art:results.get(title)}));
}
