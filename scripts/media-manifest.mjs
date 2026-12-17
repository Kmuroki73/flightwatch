import { createHash } from 'node:crypto';
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const dir = path.resolve('public');
const names = (await readdir(dir)).filter(n => /\.(mp4|webm|mov|m4v)$/i.test(n));
const rows = [];
for (const name of names) {
  const full = path.join(dir,name), bytes = await readFile(full), size = (await stat(full)).size;
  const hash = createHash('sha256').update(bytes).digest('hex');
  const probe = spawnSync('ffprobe',['-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',full],{encoding:'utf8'});
  const duration = Number((probe.stdout || '').trim()) || 0;
  const stem = name.toLowerCase();
  const category = /^(songa[-_ ]?(ad|promo)|promo|ad)[-_ ]?/.test(stem) ? 'promo' : /^(flight|airport)[-_]/.test(stem) ? 'flight' : /^(home|stay|camp)[-_]/.test(stem) ? 'home' : 'travel';
  const title = category === 'promo' ? 'Discover Songa' : category === 'flight' ? 'Flight moment' : category === 'home' ? 'A place to stay' : 'Travel in motion';
  rows.push({name,url:'/'+encodeURIComponent(name),size,duration,sha256:hash,category,title});
}
rows.sort((a,b)=>a.size-b.size || a.duration-b.duration || a.name.localeCompare(b.name));
const unique=[], hashes=new Set();
for(const row of rows){if(hashes.has(row.sha256))continue;hashes.add(row.sha256);unique.push(row)}
await writeFile(path.join(dir,'media-manifest.json'),JSON.stringify(unique,null,2)+'\n');
console.log('Songa media manifest: '+unique.length+' unique clips, smallest file '+(unique[0]?.size||0)+' bytes, first duration '+(unique[0]?.duration||0)+' seconds.');
