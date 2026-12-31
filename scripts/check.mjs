import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const required=['.nvmrc','src/index.html','src/social-app.js','src/social.css','scripts/build.mjs','scripts/media-manifest.mjs','supabase/functions/flight-search/index.ts','supabase/functions/whatsapp-link/index.ts','supabase/migrations/20261217000200_songa_v50_social_media.sql','supabase/migrations/20261217000300_songa_social_engagement.sql','supabase/migrations/20261217000400_songa_community_text_posts.sql','supabase/migrations/20261221000100_staysbnb_reverse_marketplace.sql','supabase/migrations/20261221000200_staysbnb_partner_properties_seed.sql','supabase/migrations/20261221000300_staysbnb_affiliate_link_registry_seed.sql','supabase/migrations/20261221000400_staysbnb_intake_integrity.sql','supabase/migrations/20261221000500_staysbnb_external_property_directory.sql','supabase/migrations/20261221000600_songa_homes_private_chat.sql','supabase/migrations/20261221000700_staysbnb_more_local_stays_and_canonical_landing.sql','supabase/migrations/20261221000800_songa_kenya_hotel_and_safari_directory.sql','supabase/migrations/20261221000900_enable_songa_social_realtime.sql','supabase/migrations/20261221001000_jetlag_engagement_security_hardening.sql','supabase/migrations/20261221001100_optimize_songa_rls_auth_predicates.sql'];
const errors=[];
for(const file of required){try{await stat(path.join(ROOT,file))}catch{errors.push('Missing required file: '+file)}}
for(const file of ['src/social-app.js','scripts/build.mjs','scripts/media-manifest.mjs','scripts/dev.mjs','scripts/preview.mjs','functions/homes/[slug].js','functions/sitemap.xml.js']){
  const r=spawnSync(process.execPath,['--check',path.join(ROOT,file)],{encoding:'utf8'});
  if(r.status!==0)errors.push('JavaScript syntax check failed: '+file+'\n'+(r.stderr||r.stdout));
}
const app=await readFile(path.join(ROOT,'src/social-app.js'),'utf8');
// Collection methods require querySelectorAll.
if (/(?<!\$)\$\([^\n;]*?\)\.forEach\(/.test(app)) errors.push('Use the collection selector before forEach in the browser app.');
for(const marker of ['flight-search','watch-flight','flightSearchOverlay','flightResultCard','flightSearchOpen','sg-flight-search-backdrop','songa_homes','songa_home_images','songa_social_posts','songa_social_engagement_counts','songa_social_likes','songa_social_comments','songa_social_reposts','loadHomeReviews','loadEngagement','toggleLike','openComments','repostMedia','sg-action-rail','sg-preferences-form','sg-community-form','communityComposer','sg-jetlag-composer','postsError','retry-jetlag','Jetlag update','sg-profile-posts','sg-host-auth-form','sg-host-profile-form','saveHostProfile','sg-host-form','sg-edit-home-form','openEditHome','updateHostHome','approveHome','songa_home_enquiries','data-enquiry-status','songa_homes_admins','pending_review','sg-homes-search-intro','filteredHomes',"mediaType='text'",'mediaUrl','sg-attach-label','homeAirport','accountName','whatsapp-link','songa-homes','songa-social-media','toggle-sound','sg-sound-toggle','google-auth','code_challenge','completeGoogleOAuth','askSongaAI','songa-ai-assistant',"['live','Jetlag','/jetlag']","['flights','Flights','/flights']","['my-flights','My flights','/my-flights']","['staysbnb','Homes','/homes']","['host','Host','/host']",'IntersectionObserver','playsinline','FlightAware AeroAPI','staybnbPage','staybnbDreamPage','staybnbHostPage','staybnbDetailPage','staysbnbAdminPage','staybnbGrowthPage','songa_stay_requests','songa_stay_host_leads','songa_affiliate_clicks','songa_affiliate_transactions','songa_stay_partner_properties','openPlanBReferral','/go/planb/dreamer','/go/planb/host','contact_consent_at','function songa2027StoriesMarkup(now)','function saveSonga2027CityStory(cityId)','function startSonga2027SoundFromGesture()','SONGA_2027_STORIES','TEXT-ONLY POSTS WELCOME','data-action="save-2027-story"','data-action="toggle-2027-sound"']){
  if(!app.includes(marker))errors.push('Missing Songa 5.0 integration marker: '+marker);
}
if(app.includes("rest('songa_jetlag_activity'")||app.includes("rest('songa_home_reviews'")||app.includes("rest('songa_live_announcements'"))errors.push('Browser app references unavailable tables.');
const declaredActions=new Set([...app.matchAll(/data-action="([^"]+)"/g)].map(match=>match[1]).filter(action=>/^[a-z][a-z0-9-]*$/.test(action)));
const handledActions=new Set([...app.matchAll(/kind==='([^']+)'/g)].map(match=>match[1]));
for(const action of declaredActions){if(!handledActions.has(action))errors.push('Visible button action has no click handler: '+action)}
for(const marker of ['function authConfigNotice()','sg-modal-backdrop','VITE_SUPABASE_ANON_KEY to the Preview environment','Array.from(document.querySelectorAll(\'.sg-video\'))','playsinline','data-src','preload="none"','const loadVideo=v=>']){
  if(!app.includes(marker))errors.push('Missing Songa interaction/autoplay safeguard: '+marker);
}
const handledFormIds=new Set([...app.matchAll(/f\.id==='([^']+)'/g)].map(match=>match[1]));
const declaredFormIds=new Set([...app.matchAll(/id="(sg-[^"]+(?:-form|-start|-verify|-prefs))"/g)].map(match=>match[1]));
for(const formId of declaredFormIds){if(!handledFormIds.has(formId))errors.push('Visible form has no submit handler: '+formId)}
if(/onclick\\s*=/.test(app))errors.push('Inline click handler found; delegated controls may be blocked.');
if(app.includes('sg-play-retry')||app.includes('Tap to play'))errors.push('Obsolete Tap to play control remains in the video player.');
const css=await readFile(path.join(ROOT,'src/social.css'),'utf8');
for(const marker of ['grid-template-columns:1fr','width:100%','object-fit:contain','sg-full-width','sg-post-actions','.sg-action-rail','.sg-post-tab','.sg-sound-toggle','.sg-community-composer','.sg-text-stage','sg-flight-search-dialog','sg-disruption-notice','backdrop-filter:blur','.sg-ai-response','.sg-google-button','.sg-host-hero','.sg-host-signup-panel','.sg-host-welcome','.sg-homes-search-intro','.sg-host-inbox','.sg-host-enquiry','.sg-host-row-actions','.sb-hero{','.sb-property-grid{','.sb-form-card{','.sb-admin-panel{','.sb-two-paths{']){
  if(!css.includes(marker))errors.push('Missing Songa 5.0 responsive style: '+marker);
}
if(css.includes('sg-snow-layer')||css.includes('songaSnowfall')||css.includes('sg-christmas-lights'))errors.push('Seasonal precipitation overlay must not ship on the Homes feed.');
if(!css.includes('@media(min-width:1200px){#sg-main{max-width:1540px}.sg-feed{grid-template-columns:repeat(2,minmax(0,1fr))'))errors.push('Desktop video feed must retain the two-column card layout.');
if(!app.includes('function applyHomesRouteFilter(path)'))errors.push('Homes destination routes must apply their matching catalogue filters.');
if(!app.includes('function homeMessagesPage()')||!app.includes('loadGuestConversations'))errors.push('Guest message inbox route is missing.');
if(!app.includes("if(!caption&&!file)throw new Error('Write a text update or add a photo/video.')")||!app.includes("media_type:mediaType,media_url:mediaUrl"))errors.push('Jetlag must accept caption-only posts and store them as text without media.');
if(/name=["']media["'][^>]*required/i.test(app))errors.push('Jetlag media attachment must never be a required field.');
const textPostsSql=await readFile(path.join(ROOT,'supabase/migrations/20261217000400_songa_community_text_posts.sql'),'utf8');
if(!textPostsSql.includes('alter column media_url drop not null')||!textPostsSql.includes("check (media_type in ('image','video','text'))"))errors.push('Community text posts must allow nullable media URLs and media_type=text.');
if(!app.includes('function homesDirectoryPage()')||!app.includes('return pageContent()'))errors.push('Homes pages must render their own content instead of falling back to the Jetlag feed.');
if(app.includes('location_label,repost_of_media_key')||!app.includes('select=id,owner_id,author_display_name,title,caption,media_url,media_type,post_type,moment_type,destination,repost_of_media_key,created_at,property_id&status=eq.published'))errors.push('Jetlag feed query must match the deployed social-post schema.');
if(!app.includes("state.feedLimit=6;")||!app.includes('Number(state.feedLimit)||6'))errors.push('The social feed must begin with six items and progressively reveal more.');
if(!app.includes("['undefined','null','[object object]']"))errors.push('Undefined and object-object placeholders must be sanitized before display.');
if(!app.includes("table:'songa_social_likes'")||!app.includes("table:'songa_home_messages'"))errors.push('Realtime subscriptions must cover social engagement and SongaHomes chat.');
if(!css.includes('DM Serif Display')||!css.includes('Manrope'))errors.push('The shared editorial font system must load DM Serif Display and Manrope.');
if(!app.includes('sb-planb-process')||!app.includes('https://www.planbrentals.com/pricing'))errors.push('Homes must explain the Plan B process and link to pricing.');
if(app.includes('Plan B affiliate commissions</summary>'))errors.push('Public Homes pages must not display publisher commission amounts.');
if(!app.includes('function openHomeChat(propertyId,conversationId)')||!app.includes('sg-home-chat-form'))errors.push('SongaHomes private chat flow is missing.');
const chatMigration=await readFile(path.join(ROOT,'supabase/migrations/20261221000600_songa_homes_private_chat.sql'),'utf8');
if(!chatMigration.includes('songa_home_conversations')||!chatMigration.includes('songa_home_messages')||!chatMigration.includes('enable row level security'))errors.push('Private chat migration must create both tables with RLS.');
const externalMigration=await readFile(path.join(ROOT,'supabase/migrations/20261221000500_staysbnb_external_property_directory.sql'),'utf8');
if(!externalMigration.includes('external_property')||!externalMigration.includes('photo_permission_confirmed=false'))errors.push('External property directory must be clearly labelled and not use unapproved photos.');
const moreStays=await readFile(path.join(ROOT,'supabase/migrations/20261221000700_staysbnb_more_local_stays_and_canonical_landing.sql'),'utf8');
if(!moreStays.includes('lantern-serviced-apartments-nairobi')||!moreStays.includes('khweza-bed-and-breakfast-nairobi'))errors.push('Nairobi serviced apartment and B&B directory records are missing.');
const kenyaStays=await readFile(path.join(ROOT,'supabase/migrations/20261221000800_songa_kenya_hotel_and_safari_directory.sql'),'utf8');
for(const marker of ['sarova-whitesands-mombasa','sarova-mara-game-camp','sarova-woodlands-nakuru','sarova-imperial-kisumu','sarova-lion-hill-lake-nakuru','sarova-shaba-game-lodge'])if(!kenyaStays.includes(marker))errors.push('Missing Kenya independent stay record: '+marker);
const realtimeSql=await readFile(path.join(ROOT,'supabase/migrations/20261221000900_enable_songa_social_realtime.sql'),'utf8');
if(!realtimeSql.includes('alter publication supabase_realtime add table'))errors.push('Social and host chat tables must be enabled for Supabase Realtime.');
const hardening=await readFile(path.join(ROOT,'supabase/migrations/20261221001000_jetlag_engagement_security_hardening.sql'),'utf8');
if(!hardening.includes('security_invoker=true')||!hardening.includes('revoke all on function public.handle_new_user()'))errors.push('Jetlag engagement view and trigger-only RPCs must be security hardened.');
const rlsOptimization=await readFile(path.join(ROOT,'supabase/migrations/20261221001100_optimize_songa_rls_auth_predicates.sql'),'utf8');
if(!rlsOptimization.includes('(select auth.uid())'))errors.push('RLS policies must use statement-scoped auth predicates.');
const build=await readFile(path.join(ROOT,'scripts/build.mjs'),'utf8');
for(const marker of ["src','social-app.js","src','social.css",'media-manifest.json','Songa 5.0']){
  if(!build.includes(marker))errors.push('Build script missing marker: '+marker);
}
const sql=await readFile(path.join(ROOT,'supabase/migrations/20261217000200_songa_v50_social_media.sql'),'utf8');
if(/\b(drop\s+table|truncate\s+table|delete\s+from)\b/i.test(sql))errors.push('Songa 5.0 media migration must remain additive.');
for(const marker of ['songa_social_posts','enable row level security','songa-social-media','auth.uid()']){
  if(!sql.includes(marker))errors.push('Missing media security control: '+marker);
}
const engagementSql=await readFile(path.join(ROOT,'supabase/migrations/20261217000300_songa_social_engagement.sql'),'utf8');
if(/\b(drop\s+table|truncate\s+table|delete\s+from)\b/i.test(engagementSql))errors.push('Songa engagement migration must remain additive.');
for(const marker of ['songa_social_likes','songa_social_comments','songa_social_reposts','songa_social_engagement_counts','security_invoker = true','enable row level security','auth.uid()']){
  if(!engagementSql.includes(marker))errors.push('Missing engagement security control: '+marker);
}
const marketplaceSql=await readFile(path.join(ROOT,'supabase/migrations/20261130000100_songa_v40_marketplace_admin_revenue.sql'),'utf8');
for(const marker of ['songa_home_enquiries','songa_homes_admins','pending_review','songa_homes_enforce_moderation']) {
  if(!marketplaceSql.includes(marker))errors.push('Missing Homes marketplace workflow: '+marker);
}
const hostWorkflowSql=await readFile(path.join(ROOT,'supabase/migrations/20261217000400_songa_host_social_autopublish.sql'),'utf8');
for(const marker of ['songa_publish_home_to_social_feed','songa_home_publish_to_social_feed','songa_social_posts_property_id_fkey','alter column media_url drop not null',"check (media_type in ('image','video','text'))"]) {
  if(!hostWorkflowSql.includes(marker))errors.push('Missing host workflow integration: '+marker);
}
if(/\b(drop\s+table|truncate\s+table|delete\s+from)\b/i.test(hostWorkflowSql))errors.push('Songa host workflow migration must remain additive.');
const staysbnbSql=await readFile(path.join(ROOT,'supabase/migrations/20261221000100_staysbnb_reverse_marketplace.sql'),'utf8');
if(/\b(drop\s+table|truncate\s+table|delete\s+from)\b/i.test(staysbnbSql))errors.push('Staybnb core migration must remain additive.');
for(const marker of ['songa_stay_requests','songa_stay_host_leads','songa_stay_request_matches','songa_affiliate_links','songa_affiliate_clicks','songa_affiliate_transactions','songa_ad_campaigns','songa_ad_spend','enable row level security','songa_is_homes_admin()','contact_consent_at']) {
  if(!staysbnbSql.includes(marker))errors.push('Missing Staybnb schema/security marker: '+marker);
}
const staysbnbSeed=await readFile(path.join(ROOT,'supabase/migrations/20261221000200_staysbnb_partner_properties_seed.sql'),'utf8');
for(const marker of ['songa_stay_partner_properties','nashipai-mara-river-view-villa','info@nashipaimara.com','Request rates and availability','destination_guide','enable row level security']) {
  if(!staysbnbSeed.includes(marker))errors.push('Missing Staybnb property seed marker: '+marker);
}
const affiliateSeed=await readFile(path.join(ROOT,'supabase/migrations/20261221000300_staysbnb_affiliate_link_registry_seed.sql'),'utf8');
if(!affiliateSeed.includes('https://tt.planbrentals.com/c?c=41255&m=12&a=512363&r=&u='))errors.push('Current Plan B affiliate tracking URL is not preserved exactly.');
if(!affiliateSeed.includes('pending_review'))errors.push('Existing Plan B link must remain pending review until territory eligibility is confirmed.');
const stayRoutes=['/homes/listings','/homes','/homes/request','/homes/host','/homes/messages','/homes/nashipai-mara-river-view-villa','/go/planb/dreamer','/go/planb/host','/admin/staysbnb','/admin/staysbnb/growth','/homes/maasai-mara','/homes/samburu'];
for(const route of stayRoutes){if(!build.includes("path: '"+route+"'"))errors.push('Missing generated static route: '+route);}
if(!build.includes('VITE_PLANB_DREAMER_URL')||!build.includes('VITE_PLANB_HOST_URL'))errors.push('Role-specific Plan B URL overrides are missing from the build config.');
if(!build.includes('https://qrvzpfdlyzmnzblaildz.supabase.co')||!build.includes('sb_publishable_'))errors.push('Cloudflare build must have the correct browser-safe Songa Supabase fallback config.');
const flightSearch=await readFile(path.join(ROOT,'supabase/functions/flight-search/index.ts'),'utf8');
for(const marker of ['scheduled_departures','scheduled_arrivals','/flights/','return response.error']){
  if(!flightSearch.includes(marker))errors.push('Missing AeroAPI airport board fix: '+marker);
}
const aiFunction=await readFile(path.join(ROOT,'supabase/functions/songa-ai-assistant/index.ts'),'utf8');
for(const marker of ['GROQ_API_KEY','GEMINI_API_KEY','requestWithFallback','https://songa.co.ke/api/flights/search']){
  if(!aiFunction.includes(marker))errors.push('Missing Songa AI provider/AeroAPI integration: '+marker);
}
if(aiFunction.includes('/functions/v1/flightaware'))errors.push('Songa AI must use the current AeroAPI flight-search function, not the legacy FlightAware function.');
const homesFeedTest=spawnSync(process.execPath,[path.join(ROOT,'scripts/test-homes-feed.mjs')],{encoding:'utf8'});
if(homesFeedTest.status!==0)errors.push('SongaHomes feed tests failed: '+(homesFeedTest.stderr||homesFeedTest.stdout));
const renderTest=spawnSync(process.execPath,[path.join(ROOT,'scripts/test-render-navigation.mjs')],{encoding:'utf8'});
if(renderTest.status!==0)errors.push('Rendering and navigation tests failed: '+(renderTest.stderr||renderTest.stdout));
const flightRefreshTest=spawnSync(process.execPath,[path.join(ROOT,'scripts/test-flight-refresh.mjs')],{encoding:'utf8'});
if(flightRefreshTest.status!==0)errors.push('Flight refresh tests failed: '+(flightRefreshTest.stderr||flightRefreshTest.stdout));
const staysWhatsAppTest=spawnSync(process.execPath,['--experimental-strip-types',path.join(ROOT,'scripts/check-stays-whatsapp.mjs')],{encoding:'utf8'});
if(staysWhatsAppTest.status!==0)errors.push('Stay requests and WhatsApp tests failed: '+(staysWhatsAppTest.stderr||staysWhatsAppTest.stdout));
const communityNamesTest=spawnSync(process.execPath,[path.join(ROOT,'scripts/test-community-names.mjs')],{encoding:'utf8'});
if(communityNamesTest.status!==0)errors.push('Community display-name tests failed: '+(communityNamesTest.stderr||communityNamesTest.stdout));
const cloudFlightTest=spawnSync(process.execPath,[path.join(ROOT,'scripts/test-cloud-flight-search.mjs')],{encoding:'utf8'});
if(cloudFlightTest.status!==0)errors.push('Cloudflare flight search tests failed: '+(cloudFlightTest.stderr||cloudFlightTest.stdout));
const watchDataTest=spawnSync(process.execPath,[path.join(ROOT,'scripts/test-watch-data.mjs')],{encoding:'utf8'});
if(watchDataTest.status!==0)errors.push('Flight watch data tests failed: '+(watchDataTest.stderr||watchDataTest.stdout));
const buildSource=await readFile(path.join(ROOT,'scripts/build.mjs'),'utf8');
if(!buildSource.includes("'/api/flights/search'"))errors.push('Cloudflare flight search route must be included in Pages routing.');
if(errors.length){console.error(errors.join('\n'));process.exit(1)}
console.log('Songa 5.3 checks passed: Songa social/Flight Watch, Staybnb routes and forms, affiliate attribution, admin workspaces, additive RLS migrations and Nashipai partner presentation.');
