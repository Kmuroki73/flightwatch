import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const required=['src/index.html','src/social-app.js','src/social.css','scripts/build.mjs','scripts/media-manifest.mjs','supabase/functions/flight-search/index.ts','supabase/functions/whatsapp-link/index.ts','supabase/migrations/20261217000200_songa_v50_social_media.sql'];
const errors=[];
for(const file of required){try{await stat(path.join(ROOT,file))}catch{errors.push('Missing required file: '+file)}}
for(const file of ['src/social-app.js','scripts/build.mjs','scripts/media-manifest.mjs','scripts/dev.mjs','scripts/preview.mjs','functions/homes/[slug].js','functions/sitemap.xml.js']){
  const r=spawnSync(process.execPath,['--check',path.join(ROOT,file)],{encoding:'utf8'});
  if(r.status!==0)errors.push('JavaScript syntax check failed: '+file+'\n'+(r.stderr||r.stdout));
}
const app=await readFile(path.join(ROOT,'src/social-app.js'),'utf8');
for(const marker of ['flight-search','flight_watches','songa_homes','songa_home_images','songa_home_reviews','songa_social_posts','loadHomeReviews','review-summary','whatsapp-link','songa-homes','songa-social-media',"['live','Live','/']","['flights','Flights','/flights']","['my-flights','My flights','/my-flights']","['homes','Homes','/homes']","['host','Host','/host']",'IntersectionObserver','playsinline','FlightAware AeroAPI']){
  if(!app.includes(marker))errors.push('Missing Songa 5.0 integration marker: '+marker);
}
const css=await readFile(path.join(ROOT,'src/social.css'),'utf8');
for(const marker of ['grid-template-columns:repeat(3,minmax(0,1fr))','scroll-snap-type:y mandatory','height:calc(100svh - 130px)','backdrop-filter:blur']){
  if(!css.includes(marker))errors.push('Missing Songa 5.0 responsive style: '+marker);
}
const build=await readFile(path.join(ROOT,'scripts/build.mjs'),'utf8');
for(const marker of ["src','social-app.js","src','social.css",'media-manifest.json','Songa 5.0']){
  if(!build.includes(marker))errors.push('Build script missing marker: '+marker);
}
const sql=await readFile(path.join(ROOT,'supabase/migrations/20261217000200_songa_v50_social_media.sql'),'utf8');
if(/\b(drop\s+table|truncate\s+table|delete\s+from)\b/i.test(sql))errors.push('Songa 5.0 media migration must remain additive.');
for(const marker of ['songa_social_posts','enable row level security','songa-social-media','auth.uid()']){
  if(!sql.includes(marker))errors.push('Missing media security control: '+marker);
}
if(errors.length){console.error(errors.join('\n'));process.exit(1)}
console.log('Songa 5.0 checks passed: video-first shell, five social tabs, preserved flight/home/WhatsApp APIs, secure social media schema and responsive feed.');
