import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const required=['README.md','DEPLOY_CLOUDFLARE_PAGES.md','SUPABASE_RELEASE.md','src/index.html','src/app.js','src/styles.css','public/config.js','supabase/migrations/20261129000100_songa_v38_homes_marketplace.sql','supabase/migrations/20261130000100_songa_v40_marketplace_admin_revenue.sql','supabase/migrations/20261217000100_songa_v40_home_reviews.sql','supabase/migrations/20261111000200_songa_traveller_personalisation.sql','supabase/functions/flight-search/index.ts','supabase/functions/whatsapp-link/index.ts','functions/homes/[slug].js','functions/sitemap.xml.js'];
const errors=[];
for(const item of required){try{await stat(path.join(ROOT,item));}catch{errors.push(`Missing required file: ${item}`);}}
for(const file of ['src/app.js','scripts/build.mjs','scripts/dev.mjs','scripts/preview.mjs','functions/homes/[slug].js','functions/sitemap.xml.js']){
  const r=spawnSync(process.execPath,['--check',path.join(ROOT,file)],{encoding:'utf8'});
  if(r.status!==0)errors.push(`Syntax check failed: ${file}\n${r.stderr||r.stdout}`);
}
const app=await readFile(path.join(ROOT,'src/app.js'),'utf8');
for(const marker of ['flight-search','flight_watches','songa_homes','songa_home_enquiries','songa_revenue_events','songa-ai-assistant','/admin/homes','verify-revenue','analyticsConsent','homes-filter','journey-host-card','personalizedStayRows','MY FLIGHTS','Recommended stays','app-coming-soon']) if(!app.includes(marker))errors.push(`Missing application integration marker: ${marker}`);

for(const marker of ['songa-v4-search','data-form="v4-unified-search"','data-songa-v4-feed','songaV4MediaCard','songaV4FeedMarkup','flight-live','/social','/carpool','/cargo','family\\s+of\\s+(one|two|three']) {
  if(!app.includes(marker)) errors.push('Missing Songa 4.0 application marker: '+marker);
}
const v4css=await readFile(path.join(ROOT,'src/styles.css'),'utf8');
for(const marker of ['.songa-v4-search','repeat(3,minmax(0,1fr))','grid-template-columns:1fr','.songa-v4-media-info','songa-v4-dock']) if(!v4css.includes(marker)) errors.push('Missing Songa 4.0 responsive design marker: '+marker);
const buildSource=await readFile(path.join(ROOT,'scripts/build.mjs'),'utf8');
for(const route of ["path: '/flights/live'","path: '/social'","path: '/carpool'","path: '/cargo'"]) if(!buildSource.includes(route)) errors.push('Missing Songa 4.0 SEO route: '+route);
try {
  const start=app.indexOf('function parseStayBrief(');
  const next=app.indexOf('\nfunction ',start+16);
  if(start<0||next<0) throw new Error('Stay parser not found');
  const parseFactory=new Function('KENYAN_COUNTIES', app.slice(start,next)+'; return parseStayBrief;');
  const parseStayBrief=parseFactory([]);
  const brief=parseStayBrief('Paris Feb 2026 for a family of three, budget $150 per night');
  if(brief.q!=='Paris'||brief.requestedMonth!=='Feb 2026'||brief.guests!=='3'||brief.max!=='150'||brief.currency!=='USD'||brief.period!=='night') errors.push('Songa stay-intent parser does not correctly extract Paris, date, family size, USD budget and nightly period.');
} catch(error) { errors.push('Songa stay-intent parser test failed: '+error.message); }
const sql=await readFile(path.join(ROOT,'supabase/migrations/20261130000100_songa_v40_marketplace_admin_revenue.sql'),'utf8');
if(/\b(drop\s+table|truncate\s+table|delete\s+from)\b/i.test(sql))errors.push('Migration contains a destructive table operation.');
for(const marker of ['songa_homes_admins','songa_is_homes_admin','songa_homes_enforce_moderation','songa_home_enquiries','songa_revenue_events']) if(!sql.includes(marker))errors.push(`Missing V40 database control: ${marker}`);
const reviewsSql=await readFile(path.join(ROOT,'supabase/migrations/20261217000100_songa_v40_home_reviews.sql'),'utf8');
if(/\\b(drop\\s+table|truncate\\s+table|delete\\s+from)\\b/i.test(reviewsSql)) errors.push('Songa guest review migration contains a destructive table operation.');
for(const marker of ['songa_home_reviews','songa_home_reviews_public_read','songa_home_reviews_read_own','songa_home_reviews_admin_update','songa_home_reviews_enforce_moderation']) if(!reviewsSql.includes(marker)) errors.push('Missing Songa guest review control: '+marker);
if(!app.includes('data-form=\'home-review\'')||!app.includes('submitHomeReview')||!app.includes('renderHomeReviews')) errors.push('Missing SongaHomes moderated review interface.');
const publicConfig=await readFile(path.join(ROOT,'public/config.js'),'utf8');
for(const secret of ['SUPABASE_SERVICE_ROLE_KEY','AEROAPI_API_KEY','GROQ_API_KEY','GEMINI_API_KEY','TWILIO_AUTH_TOKEN','PAYPAL_CLIENT_SECRET']) if(publicConfig.includes(secret))errors.push(`Server secret must not appear in public config: ${secret}`);
if(errors.length){console.error(errors.join('\n'));process.exit(1);}
console.log(`Songa source checks passed (${required.length} required files, 6 JavaScript syntax checks, core integration markers, additive migration scan).`);
