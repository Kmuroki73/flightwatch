/* Songa 5.0 — one video-first social travel app. Keeps the existing Songa Supabase project and Edge Functions. */
(() => {
  'use strict';
  const $ = (q, root=document) => root.querySelector(q);
  const $$ = (q, root=document) => [...root.querySelectorAll(q)];
  const CONFIG = Object.assign({
    supabaseUrl:'', supabaseAnonKey:'', flightSearchFunction:'flight-search', flightAlertFunction:'flight-alert-register',
    whatsappLinkFunction:'whatsapp-link', aiFunction:'songa-ai-assistant',
    planBHomesUrl:'', airhelpUrl:'', supportWhatsApp:'', ga4MeasurementId:''
  }, window.SONGA_CONFIG || {});
  const BASE = String(CONFIG.supabaseUrl || '').replace(/\/$/,'');
  // Production auth always returns to the Cloudflare-hosted canonical domain.
  const APP_REDIRECT_URL = 'https://songa.co.ke/';
  const ANON = CONFIG.supabaseAnonKey || '';
  const READY = Boolean(BASE && ANON);
  const SESSION_KEY = 'songa-v40-session';
  const TODAY = new Date().toISOString().slice(0,10);
  const state = {
    page: pageFromPath(location.pathname), route:location.pathname, session:getSession(), user:null,
    videos:[], homes:[], posts:[], hostHomes:[], hostEnquiries:[], pendingHomes:[], isHomesAdmin:false, watches:[], liveFlights:[], searchFlights:[], reviewStats:{},
    flightQuery:'', homeQuery:'', homeBudget:null, homeCurrency:'USD', homeGuests:null,
    loading:false, notice:'', error:'', whatsapp:null, whatsappMessage:'', whatsappPhone:'', watchesLoaded:false, loginMode:'signin', soundEnabled:(()=>{try{return localStorage.getItem('songa-sound-enabled')==='true'}catch{return false}})(), flightSearchOpen:false,
    aiMessages:[], aiQuery:'', aiAnswer:'', aiProvider:'', aiModel:'', aiBusy:false, aiError:'',
    selectedHome:null, mediaObserver:null, liveLoaded:false, homesLoaded:false, postsLoaded:false,
    homeAirport:localStorage.getItem('songa-home-airport')||'', liveError:'', flightSearchError:'', engagement:{}, likedKeys:[], engagementError:'', postsError:'', jetlagUnread:0, announcements:[], feedLimit:12
  };
  let realtimeClient=null,realtimeFallbackTimer=null,flightPollTimer=null;
  const announcedPostIds=new Set();
  const app = $('#app');

  function getSession(){try{return JSON.parse(localStorage.getItem(SESSION_KEY)||'null')}catch{return null}}
  function accountName(){
    if(!state.user)return 'Traveller';
    const meta=state.user.user_metadata||{};
    const identity=(state.user.identities||[]).map(x=>x.identity_data||{}).find(x=>x.full_name||x.name||x.given_name)||{};
    const emailPrefix=String(state.user.email||'').split('@')[0]||'Traveller';
    const raw=meta.full_name||meta.name||meta.display_name||meta.nickname||
      identity.full_name||identity.name||identity.given_name||meta.given_name||meta.first_name||emailPrefix;
    const name=String(raw).replace(/[._-]+/g,' ').replace(/\s+/g,' ').trim()||'Traveller';
    return name.split(' ').map(part=>part.charAt(0).toUpperCase()+part.slice(1)).join(' ');
  }
  function greeting(){const h=new Date().getHours();return (h<12?'Good morning':h<17?'Good afternoon':'Good evening')+', '+accountName()}
  function keyFor(kind,id){return kind+':'+String(id||'unknown')}
  function engagementFor(key){return state.engagement[key]||{likes:0,comments:0,reposts:0}}
  function railIcon(name){
    const paths={
      like:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>',
      comment:'<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/>',
      plane:'<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
      search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
      repost:'<path d="m17 2 4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="m7 22-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(paths[name]||'')+'</svg>';
  }
  function engagementRail(key,flightId){
    const e=engagementFor(key),liked=state.likedKeys.includes(key);
    return '<nav class="sg-action-rail sg-post-actions" aria-label="Moment actions">'+
      '<button type="button" data-action="like" data-media-key="'+esc(key)+'" aria-pressed="'+liked+'" title="Like"><i class="'+(liked?'is-liked':'')+'">'+railIcon('like')+'</i><b>'+Number(e.likes||0)+'</b><span>Like</span></button>'+
      '<button type="button" data-action="comment" data-media-key="'+esc(key)+'" title="Comments"><i>'+railIcon('comment')+'</i><b>'+Number(e.comments||0)+'</b><span>Comments</span></button>'+
      '<button type="button" data-action="repost" data-media-key="'+esc(key)+'" title="Repost"><i>'+railIcon('repost')+'</i><b>'+Number(e.reposts||0)+'</b><span>Repost</span></button>'+
    '</nav>';
  }
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function safeUrl(v){try{const u=new URL(v,location.origin);return ['https:','http:','tel:','mailto:'].includes(u.protocol)?u.href:'#'}catch{return '#'}}
  function money(v,c='KES'){try{return new Intl.NumberFormat(undefined,{style:'currency',currency:c,maximumFractionDigits:0}).format(Number(v||0))}catch{return c+' '+Number(v||0).toLocaleString()}}
  function pageFromPath(p){if(p==='/community'||p==='/jetlag')return 'live';if(p==='/flights'||p==='/flights/search'||p==='/flights/live')return 'flights';if(p==='/my-flights'||p==='/my-journeys'||p==='/watchlist')return 'my-flights';if(p==='/homes'||p.startsWith('/homes/'))return p==='/homes'?'homes':'home-detail';if(p==='/host'||p==='/host/list-your-property')return 'host';if(p==='/account'||p==='/profile')return 'profile';return 'live'}
  function today(){return new Date().toISOString().slice(0,10)}
  function authHeaders(extra){const headers=Object.assign({'apikey':ANON,'Content-Type':'application/json'},extra||{});if(state.session&&state.session.access_token)headers.Authorization='Bearer '+state.session.access_token;else if(!ANON.startsWith('sb_publishable_'))headers.Authorization='Bearer '+ANON;return headers}
  async function refreshSession(){
    if(!state.session||!state.session.refresh_token||!READY)return null;
    const r=await fetch(BASE+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:ANON,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:state.session.refresh_token})});
    if(!r.ok){state.session=null;state.user=null;localStorage.removeItem(SESSION_KEY);return null}
    state.session=await r.json();state.user=state.session.user||state.user;localStorage.setItem(SESSION_KEY,JSON.stringify(state.session));return state.session;
  }
  async function api(url,options){
    if(!READY)throw new Error('Songa account data is not connected. Check the existing Supabase public URL and anon key in Cloudflare.');
    if(state.session&&state.session.expires_at&&state.session.expires_at*1000<Date.now()+60000)await refreshSession();
    const r=await fetch(url,Object.assign({},options||{},{headers:authHeaders(options&&options.headers)}));
    const data=await r.json().catch(()=>null);
    if(!r.ok){
      const code=data&&(data.code||data.error_code)||'';
      const message=data&&(data.message||data.msg||data.error_description||data.error)||'Request failed';
      const details=data&&(data.details||data.hint)||'';
      const path=(()=>{try{const u=new URL(url);return u.pathname+u.search.slice(0,180)}catch{return String(url).slice(0,220)}})();
      const error=new Error(message+' [HTTP '+r.status+(code?' · '+code:'')+']'+(details?' · '+details:'')+' · '+path);
      error.status=r.status;error.code=code;error.details=data&&data.details;error.hint=data&&data.hint;error.endpoint=path;
      console.error('[Songa API]',{status:error.status,code:error.code,message,details:error.details,hint:error.hint,endpoint:path});
      throw error;
    }
    return data;
  }
  function rest(table,query,options){
    options=options||{};
    return api(BASE+'/rest/v1/'+table+(query?'?'+query:''),{
      method:options.method||'GET',
      body:options.body===undefined?undefined:JSON.stringify(options.body),
      headers:{Prefer:options.prefer||'return=representation'}
    });
  }
  function fn(name,body){return api(BASE+'/functions/v1/'+name,{method:'POST',body:JSON.stringify(body||{})})}
  async function auth(path,body){
    if(!READY)throw new Error('Songa sign-in is not configured for this deployment. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to the Cloudflare Pages Preview environment, then rebuild.');
    const r=await fetch(BASE+'/auth/v1/'+path,{method:'POST',headers:{apikey:ANON,'Content-Type':'application/json'},body:JSON.stringify(body)});
    const data=await r.json().catch(()=>null);
    if(!r.ok)throw new Error(data&&(data.msg||data.message||data.error_description||data.error||data.code)||'Authentication failed.');
    if(data&&data.access_token){data.expires_at=data.expires_at||Math.floor(Date.now()/1000)+Number(data.expires_in||3600);state.session=data;state.user=data.user||null;localStorage.setItem(SESSION_KEY,JSON.stringify(data))}
    return data;
  }
  const GOOGLE_PKCE_KEY='songa-google-pkce-verifier';
function base64Url(bytes){return btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');}
  function cleanOAuthCallbackUrl(){
    const url=new URL(location.href);
    ['code','error','error_description','error_code','state'].forEach(k=>url.searchParams.delete(k));
    history.replaceState({},'',url.pathname+url.search+url.hash);
  }
  async function startGoogleOAuth(){
    if(!READY)throw new Error('Google sign-in is not configured for this deployment. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to the Cloudflare Pages Preview environment, then rebuild.');
    if(!crypto?.subtle)throw new Error('Secure Google sign-in requires a modern browser on HTTPS.');
    const verifier=base64Url(crypto.getRandomValues(new Uint8Array(64)));
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier));
    const challenge=base64Url(digest);
    sessionStorage.setItem(GOOGLE_PKCE_KEY,verifier);
    sessionStorage.setItem('songa-auth-return-path',state.page==='host'?'/host':'/');
    const url=new URL(BASE+'/auth/v1/authorize');
    url.searchParams.set('provider','google');
    // Return to the exact current Songa route so sign-in resumes where it started.
    const redirectTo=location.origin+location.pathname+location.search;
    url.searchParams.set('redirect_to',redirectTo);
    url.searchParams.set('code_challenge',challenge);
    url.searchParams.set('code_challenge_method','s256');
    location.assign(url.toString());
  }
  async function completeGoogleOAuth(){
    const url=new URL(location.href),code=url.searchParams.get('code');
    const authError=url.searchParams.get('error_description')||url.searchParams.get('error');
    if(authError){cleanOAuthCallbackUrl();sessionStorage.removeItem(GOOGLE_PKCE_KEY);throw new Error(authError);}
    if(!code)return false;
    const verifier=sessionStorage.getItem(GOOGLE_PKCE_KEY);
    if(!verifier){cleanOAuthCallbackUrl();throw new Error('Google sign-in expired. Please start again.');}
    const r=await fetch(BASE+'/auth/v1/token?grant_type=pkce',{method:'POST',headers:{apikey:ANON,'Content-Type':'application/json'},body:JSON.stringify({auth_code:code,code_verifier:verifier})});
    const data=await r.json().catch(()=>null);
    sessionStorage.removeItem(GOOGLE_PKCE_KEY);cleanOAuthCallbackUrl();
    if(!r.ok||!data||!data.access_token)throw new Error(data&&(data.msg||data.message||data.error_description)||'Google sign-in could not be completed.');
    data.expires_at=data.expires_at||Math.floor(Date.now()/1000)+Number(data.expires_in||3600);
    state.session=data;state.user=data.user||null;localStorage.setItem(SESSION_KEY,JSON.stringify(data));
    const returnPath=sessionStorage.getItem('songa-auth-return-path');sessionStorage.removeItem('songa-auth-return-path');
    if(returnPath==='/host'){history.replaceState({},'','/host');state.page='host';state.route='/host';}
    return true;
  }
  async function loadUser(){
    if(!state.session||!READY)return;
    try{
      if(state.session.expires_at&&state.session.expires_at*1000<Date.now()+60000)await refreshSession();
      if(!state.session)return;
      const r=await fetch(BASE+'/auth/v1/user',{headers:{apikey:ANON,Authorization:'Bearer '+state.session.access_token}});
      if(r.ok){
        state.user=await r.json();
        state.homeAirport=String(state.user.user_metadata?.home_airport||state.homeAirport||'').toUpperCase();
        if(state.homeAirport)localStorage.setItem('songa-home-airport',state.homeAirport);
      }else{state.session=null;state.user=null;localStorage.removeItem(SESSION_KEY)}
    }catch{state.user=null}
  }
  function notify(message,isError){
    state.notice=message||'';state.error=!!isError;
    const box=$('#sg-toast');if(box){box.textContent=state.notice;box.classList.toggle('error',state.error);box.classList.add('show');clearTimeout(notify.timer);notify.timer=setTimeout(()=>box.classList.remove('show'),3600)}
  }
  function navigate(page,path){
    state.flightSearchOpen=false;
    state.feedLimit=12;
    state.page=page;state.route=path||({live:'/jetlag',community:'/jetlag',flights:'/flights','my-flights':'/my-flights',homes:'/homes',host:'/host',profile:'/profile'}[page]||'/');
    history.pushState({},'',state.route);state.selectedHome=null;render();
    if(page==='my-flights')loadWatches();
    if(page==='flights'||page==='live')loadLive();
    if(page==='homes')loadHomes();
    if(page==='host')loadHostHomes();
    if(page==='live'||page==='community')Promise.allSettled([loadHomes(true),loadPosts(true)]).then(()=>render());
  }
  const LAST_LEAD_VIDEO_KEY='songa-last-lead-video-v1';
  function randomIndex(max){
    if(max<=1)return 0;
    try{
      if(window.crypto&&window.crypto.getRandomValues){
        const values=new Uint32Array(1);window.crypto.getRandomValues(values);return values[0]%max;
      }
    }catch{}
    return Math.floor(Math.random()*max);
  }
  function shuffleVideosLightweightFirst(items){
    // Keep the four smallest source files at the front, but vary their order on each fresh visit.
    const sorted=items.slice().sort((a,b)=>{
      const sizeA=Number(a.size)>0?Number(a.size):Number.MAX_SAFE_INTEGER;
      const sizeB=Number(b.size)>0?Number(b.size):Number.MAX_SAFE_INTEGER;
      return sizeA-sizeB;
    });
    const ordered=[];
    for(let start=0;start<sorted.length;start+=4){
      const group=sorted.slice(start,start+4);
      for(let i=group.length-1;i>0;i--){
        const j=randomIndex(i+1);[group[i],group[j]]=[group[j],group[i]];
      }
      ordered.push(...group);
    }
    // Avoid showing the same lead clip on consecutive visits whenever another light clip exists.
    let previous='';
    try{previous=localStorage.getItem(LAST_LEAD_VIDEO_KEY)||'';}catch{}
    if(ordered.length>1&&ordered[0].url===previous){
      const alternate=ordered.findIndex((video,index)=>index>0&&index<4&&video.url!==previous);
      if(alternate>0)[ordered[0],ordered[alternate]]=[ordered[alternate],ordered[0]];
    }
    if(ordered.length){try{localStorage.setItem(LAST_LEAD_VIDEO_KEY,ordered[0].url);}catch{}}
    return ordered;
  }
  async function loadVideos(){
    try{
      const r=await fetch('/videos.json?v=5',{cache:'no-store'});if(!r.ok)throw new Error('Video catalogue unavailable ('+r.status+').');
      const rows=await r.json();if(!Array.isArray(rows))throw new Error('Video catalogue is invalid.');
      state.videos=shuffleVideosLightweightFirst(rows.filter(x=>x&&typeof x.url==='string'&&x.url.startsWith('/')&&/\.(mp4|webm|mov|m4v)$/i.test(x.url)));
    }catch(e){state.notice=e.message;state.videos=[]}
  }
  async function loadHomes(force){
    if(state.homesLoaded&&!force)return;
    state.homesLoaded=true;
    if(!READY)return;
    try{
      state.homes=await rest('songa_homes','select=id,title,description,city,country,county,neighborhood,property_type,currency,nightly_rate,rental_period,bedrooms,bathrooms,max_guests,amenities,host_display_name,contact_phone,whatsapp_number,slug,is_featured,listing_source,partner_listing_url,images:songa_home_images(public_url,sort_order)&status=eq.published&available=eq.true&order=is_featured.desc,created_at.desc&limit=500');
      await loadHomeReviews();
    }catch(e){state.notice=e.message}
  }
  async function loadHomeReviews(){
    state.reviewStats={};if(!READY)return;
    try{
      const rows=await rest('songa_home_reviews','select=home_id,rating&status=eq.published&limit=1000');
      rows.forEach(r=>{const k=String(r.home_id);if(!state.reviewStats[k])state.reviewStats[k]={sum:0,count:0};state.reviewStats[k].sum+=Number(r.rating||0);state.reviewStats[k].count++});
    }catch{state.reviewStats={}}
  }
  function announcementMarkup(){
    const item=state.announcements[0]||{type:'explore',title:'Christmas journeys are moving',detail:'Fresh travel stories, flight updates and festive stays — as they happen.',cta:'Explore'};
    return '<section class="sg-intel-ticker" id="sg-intel-ticker" aria-live="polite"><span class="sg-intel-live"><i></i> LIVE INTEL</span><div class="sg-intel-copy"><b>'+esc(item.title)+'</b><small>'+esc(item.detail)+'</small></div><button type="button" data-action="ticker-open" data-type="'+esc(item.type||'explore')+'" data-id="'+esc(item.id||'')+'" data-target="'+esc(item.target||'')+'" data-flight="'+esc(item.flightNumber||'')+'">'+esc(item.cta||'Explore')+' ↗</button></section>';
  }
  function renderAnnouncementTicker(){
    const ticker=$('#sg-intel-ticker');if(!ticker)return;
    const wrap=document.createElement('div');wrap.innerHTML=announcementMarkup();ticker.replaceWith(wrap.firstElementChild);
  }
  function announce(item){
    if(!item||!item.title)return;
    state.announcements.unshift(Object.assign({created_at:new Date().toISOString()},item));
    state.announcements=state.announcements.slice(0,12);
    renderAnnouncementTicker();
    notify(item.title+(item.detail?' · '+item.detail:''),false);
  }
  function upsertPublicPost(row,announceNew){
    if(!row||row.status!=='published'||row.visibility!=='public')return;
    const existed=state.posts.some(p=>String(p.id)===String(row.id));
    state.posts=[row,...state.posts.filter(p=>String(p.id)!==String(row.id))].sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0)).slice(0,80);
    if(announceNew&&!existed&&!announcedPostIds.has(String(row.id))){
      announce({type:'post',id:row.id,title:row.destination?'What is happening in '+String(row.destination)+'?':'A new community moment',detail:String(row.caption||'A traveller just shared an update.').slice(0,100),cta:'Join in'});
    }
    if(state.page==='live'||state.page==='community')render();
  }
  function upsertPublicHome(row,announceNew){
    if(!row||row.status!=='published'||row.available!==true)return;
    const existed=state.homes.some(h=>String(h.id)===String(row.id));
    state.homes=[row,...state.homes.filter(h=>String(h.id)!==String(row.id))].sort((a,b)=>Number(Boolean(b.is_featured))-Number(Boolean(a.is_featured))||new Date(b.created_at||0)-new Date(a.created_at||0));
    if(announceNew&&!existed){
      announce({type:'home',id:row.id,target:row.slug||row.id,title:(row.is_featured?'Festive stay pick · ':'New stay added · ')+String(row.city||row.neighborhood||'your destination'),detail:String(row.title||'A new Songa stay')+'. Check dates and contact the host to confirm current rates and reservation options.',cta:'Check dates & contact'});
    }
    if(state.page==='live'||state.page==='community'||state.page==='homes')render();
  }
  function startRealtimeFallback(){
    if(realtimeFallbackTimer||!READY)return;
    realtimeFallbackTimer=setInterval(async()=>{
      if(document.hidden)return;
      const oldPostsSnapshot=JSON.stringify(state.posts),oldHomesSnapshot=JSON.stringify(state.homes);
      const oldPosts=new Set(state.posts.map(p=>String(p.id))),oldHomes=new Set(state.homes.map(h=>String(h.id))),oldAnnouncements=new Set(state.announcements.map(a=>String(a.id||'')));
      await Promise.allSettled([loadPosts(true),loadHomes(true)]);
      state.posts.filter(p=>!oldPosts.has(String(p.id))).forEach(p=>announce({type:'post',id:p.id,title:p.destination?'What is happening in '+String(p.destination)+'?':'A new community moment',detail:String(p.caption||'A traveller just shared an update.').slice(0,100),cta:'Join in'}));
      state.homes.filter(h=>!oldHomes.has(String(h.id))&&h.status==='published'&&h.available===true).forEach(h=>announce({type:'home',id:h.id,target:h.slug||h.id,title:(h.is_featured?'Festive stay pick · ':'New stay added · ')+String(h.city||h.neighborhood||'your destination'),detail:String(h.title||'A new Songa stay')+'. Check dates and contact the host to confirm current rates and reservation options.',cta:'Check dates & contact'}));
      try{
        const rows=await rest('songa_live_announcements','select=id,event_type,title,message,flight_ident,created_at&order=created_at.desc&limit=10');
        rows.filter(row=>!oldAnnouncements.has(String(row.id))).reverse().forEach(row=>announce({id:row.id,type:'flight',flightNumber:row.flight_ident||'',title:row.title,detail:row.message,cta:'Flight details'}));
      }catch(error){console.info('Shared announcement refresh skipped:',error.message||error);}
      const changed=JSON.stringify(state.posts)!==oldPostsSnapshot||JSON.stringify(state.homes)!==oldHomesSnapshot;
      if(changed&&(state.page==='live'||state.page==='community'||state.page==='homes'))render();
    },30000);
  }
  async function startRealtime(){
    if(!READY||realtimeClient)return;
    try{
      const sdk=await import('https://esm.sh/@supabase/supabase-js@2.91.0');
      realtimeClient=sdk.createClient(BASE,ANON,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
      realtimeClient.realtime.setAuth(state.session&&state.session.access_token?state.session.access_token:ANON);
      realtimeClient.channel('songa-public-live')
        .on('postgres_changes',{event:'*',schema:'public',table:'songa_social_posts'},payload=>{
          if(payload.eventType==='DELETE'){state.posts=state.posts.filter(p=>String(p.id)!==String(payload.old&&payload.old.id));if(state.page==='live'||state.page==='community')render();return;}
          upsertPublicPost(payload.new,true);
        })
        .on('postgres_changes',{event:'*',schema:'public',table:'songa_homes'},payload=>{
          if(payload.eventType==='DELETE'){state.homes=state.homes.filter(h=>String(h.id)!==String(payload.old&&payload.old.id));if(state.page==='live'||state.page==='homes')render();return;}
          const row=payload.new||{};
          if(row.status==='published'&&row.available===true)upsertPublicHome(row,true);
          else state.homes=state.homes.filter(h=>String(h.id)!==String(row.id));
        })
        .on('postgres_changes',{event:'INSERT',schema:'public',table:'songa_live_announcements'},payload=>{
          const row=payload.new||{};
          announce({type:'flight',flightNumber:row.flight_ident||'',title:row.title||'Flight update',detail:row.message||'FlightAware reported a new event.',cta:'Flight details'});
        })
        .subscribe(status=>{
          if(status==='SUBSCRIBED'){
            if(realtimeFallbackTimer){clearInterval(realtimeFallbackTimer);realtimeFallbackTimer=null;}
          }else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'||status==='CLOSED')startRealtimeFallback();
        });
    }catch(error){
      console.warn('Songa Realtime unavailable; enabling live-feed refresh fallback.',error);
      startRealtimeFallback();
    }
  }
  function relativeTime(value){
    if(!value)return 'Just now';
    const ms=Date.now()-new Date(value).getTime();if(!Number.isFinite(ms)||ms<0)return 'Just now';
    if(ms<60000)return 'Just now';if(ms<3600000)return Math.floor(ms/60000)+'m ago';
    if(ms<86400000)return Math.floor(ms/3600000)+'h ago';
    return new Date(value).toLocaleString([], {month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
  }
  async function loadAnnouncements(){
    if(!READY)return;
    try{
      const rows=await rest('songa_live_announcements','select=id,event_type,title,message,flight_ident,created_at&order=created_at.desc&limit=10');
      state.announcements=rows.map(row=>({id:row.id,type:'flight',flightNumber:row.flight_ident||'',title:row.title,detail:row.message,created_at:row.created_at,cta:'Flight details'}));
      renderAnnouncementTicker();
    }catch(error){console.info('Shared FlightAware ticker is not enabled yet:',error.message||error);}
  }
  async function loadPosts(force){
    if(state.postsLoaded&&!force)return;
    if(!READY){state.postsError='Songa community is not connected to its database.';return;}
    state.postsError='';
    try{
      state.posts=await rest('songa_social_posts','select=id,owner_id,title,caption,media_url,media_type,post_type,moment_type,destination,location_label,repost_of_media_key,created_at,property_id&status=eq.published&visibility=eq.public&order=created_at.desc&limit=80');
      state.postsLoaded=true;
    }catch(firstError){
      try{
        state.posts=await rest('songa_social_posts','select=id,owner_id,title,caption,media_url,media_type,post_type,moment_type,destination,repost_of_media_key,created_at,property_id&status=eq.published&visibility=eq.public&order=created_at.desc&limit=80');
        state.postsLoaded=true;
        state.postsError='Your Jetlag feed is available; optional place labels are syncing.';
      }catch(secondError){
        try{
          state.posts=await rest('songa_social_posts','select=id,owner_id,title,caption,media_url,media_type,post_type,created_at&status=eq.published&visibility=eq.public&order=created_at.desc&limit=80');
          state.postsLoaded=true;
          state.postsError='Some newer Jetlag details are still syncing. Basic posts are available.';
        }catch(coreError){
          state.posts=[];state.postsLoaded=false;
          state.postsError='Jetlag posts could not load: '+(coreError.message||secondError.message||firstError.message||'Check the Songa social-post table and access policies.');
        }
      }
    }
  }
  async function loadEngagement(){
    state.engagement={};state.likedKeys=[];state.engagementError='';
    if(!READY)return;
    try{
      const rows=await rest('songa_social_engagement_counts','select=media_key,like_count,comment_count,repost_count&limit=1500');
      rows.forEach(r=>{state.engagement[r.media_key]={likes:Number(r.like_count||0),comments:Number(r.comment_count||0),reposts:Number(r.repost_count||0)}});
      if(state.user){const mine=await rest('songa_social_likes','select=media_key&limit=1500');state.likedKeys=mine.map(r=>r.media_key)}
    }catch(e){state.engagementError=e.message||'Social engagement is not configured yet.'}
  }
  async function loadLive(force){
    if(state.liveLoaded&&!force)return;
    state.liveLoaded=true;state.liveError='';
    if(!READY)return;
    const airport=String(state.homeAirport||'').trim().toUpperCase();
    if(!airport){state.liveFlights=[];return}
    try{
      const previous=new Map(state.liveFlights.map(f=>[String(f.providerFlightId||f.id||f.flightNumber),f]));
      const data=await fn(CONFIG.flightSearchFunction||'flight-search',{airport:airport,direction:'departures',travelDate:TODAY});
      state.liveFlights=(data.flights||[]).map(normalizeFlight).slice(0,12);
      state.liveFlights.forEach(f=>{
        const old=previous.get(String(f.providerFlightId||f.id||f.flightNumber));
        if(old&&(old.status!==f.status||Number(old.departureDelayMinutes||0)!==Number(f.departureDelayMinutes||0)||Number(old.arrivalDelayMinutes||0)!==Number(f.arrivalDelayMinutes||0))&&disrupted(f)){
          const delay=Number(f.departureDelayMinutes||f.arrivalDelayMinutes||0);
          announce({type:'flight',flightNumber:f.flightNumber,title:(f.flightNumber||'Flight')+' · '+niceStatus(f.status),detail:'FlightAware update'+(delay>0?' · reported delay '+delay+' min':'')+'. Last checked '+relativeTime(f.lastUpdatedAt)+'.',cta:'Flight details'});
        }
      });
    }catch(e){state.liveFlights=[];state.liveError=e.message||'Live flights could not load.'}
    if(state.page==='live'||state.page==='flights')render();
  }
  async function loadWatches(){
    state.watches=[];if(!state.user||!READY){state.watchesLoaded=true;render();return}
    try{
      const sel='id,user_id,flight_id,active,watched_at,flights(id,provider,provider_flight_id,ident,origin,destination,scheduled_departure,scheduled_arrival,estimated_departure,estimated_arrival,actual_departure,actual_arrival,status,airline,airline_code,origin_city,destination_city,duration,terminal,gate,last_provider_update,last_checked_at,aircraft,aircraft_registration)';
      const rows=await rest('flight_watches','select='+encodeURIComponent(sel)+'&active=eq.true&order=watched_at.desc');
      state.watches=rows.map(w=>{const f=Array.isArray(w.flights)?w.flights[0]:w.flights;if(!f)return null;return normalizeFlight({
        id:f.provider_flight_id||f.id,providerFlightId:f.provider_flight_id||f.id,flightNumber:f.ident,airline:f.airline,airlineCode:f.airline_code,
        origin:{code:f.origin,city:f.origin_city,scheduledTime:f.scheduled_departure,estimatedTime:f.estimated_departure,actualTime:f.actual_departure},
        destination:{code:f.destination,city:f.destination_city,scheduledTime:f.scheduled_arrival,estimatedTime:f.estimated_arrival,actualTime:f.actual_arrival},
        date:(f.scheduled_departure||f.watched_at||'').slice(0,10),status:f.status,duration:f.duration,terminal:f.terminal,gate:f.gate,
        source:f.provider,lastUpdatedAt:f.last_provider_update||f.last_checked_at||w.watched_at,_watchId:w.id
      })}).filter(Boolean);
    }catch(e){notify('Saved flights could not load: '+e.message,true)}
    state.watchesLoaded=true;render();
  }
  function normalizeFlight(f){
    const raw=String(f.status||'').toLowerCase();let status='Unknown';
    if(f.cancelled||raw.includes('cancel'))status='Cancelled';
    else if(f.diverted||raw.includes('divert'))status='Diverted';
    else if(raw.includes('delay'))status='Delayed';
    else if(raw.includes('board'))status='Boarding';
    else if(raw.includes('airborne')||raw.includes('en route')||raw.includes('in flight'))status='In flight';
    else if(raw.includes('depart'))status='Departed';
    else if(raw.includes('land')||raw.includes('arriv'))status='Landed';
    else if(raw.includes('scheduled'))status='Scheduled';
    else if(raw.includes('on time'))status='On time';
    return Object.assign({},f,{status:status,providerFlightId:f.providerFlightId||f.id,
      origin:Object.assign({code:'---',city:'Origin unavailable'},f.origin||{}),
      destination:Object.assign({code:'---',city:'Destination unavailable'},f.destination||{}),
      source:f.source||'FlightAware AeroAPI',lastUpdatedAt:f.lastUpdatedAt||f.fetchedAt||new Date().toISOString()});
  }
  function disrupted(f){return ['Delayed','Cancelled','Diverted'].includes(f.status)||Number(f.departureDelayMinutes||0)>0||Number(f.arrivalDelayMinutes||0)>0}
  function niceStatus(s){return String(s||'Status unavailable')}
  function when(s){if(!s)return '—';const d=new Date(s);return Number.isNaN(d.getTime())?String(s):d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}
  function routeLine(f){return esc(f.origin&&f.origin.code||'---')+' <span>→</span> '+esc(f.destination&&f.destination.code||'---')}
  function friendlyMediaTitle(v){
    if(v&&v.title)return v.title;
    if(v&&v.category==='flight')return 'A flight moment';
    if(v&&v.category==='home')return 'A place to stay';
    return 'Travel in motion';
  }
  function mediaType(url){return /\.(mp4|webm|mov|m4v)(\?|$)/i.test(String(url||''))?'video':'image'}
  function player(url,priority,poster){
    if(!url)return '<div class="sg-media-fallback"><span>✦</span></div>';
    const src=esc(safeUrl(url));
    if(mediaType(url)==='video')return '<video class="sg-video" data-src="'+src+'" '+(poster?'poster="'+esc(safeUrl(poster))+'" ':'')+(state.soundEnabled?'':'muted ')+'playsinline webkit-playsinline loop preload="none" disablepictureinpicture></video><button class="sg-sound-toggle" type="button" data-action="toggle-sound" aria-pressed="'+state.soundEnabled+'" aria-label="'+(state.soundEnabled?'Mute video sound':'Enable video sound')+'">'+(state.soundEnabled?'♫ Sound on':'♫ Tap for sound')+'</button>';
    return '<img class="sg-image" src="'+src+'" alt="" loading="'+(priority?'eager':'lazy')+'" decoding="async">';
  }
  function mediaForHome(h){
    const images=(h.images||[]).slice().sort((a,b)=>(a.sort_order||0)-(b.sort_order||0));
    const m=images.find(x=>x&&x.public_url);return m?m.public_url:'';
  }
  function videoCategory(v){return v.category||'travel'}
  function videoCard(v,i){
    const kind=videoCategory(v),title=friendlyMediaTitle(v),key=keyFor('video',v.name||v.url);
    return '<article class="sg-card sg-video-card" data-video-card="'+i+'"><div class="sg-stage sg-full-width">'+player(v.url,i<3)+
      '<span class="sg-source-pill">'+(kind==='flight'?'FLIGHTS':kind==='home'?'SONGAHOMES':'TRAVEL')+'</span></div>'+
      '<div class="sg-overlay sg-card-caption"><div class="sg-overlay-top"><span class="sg-creator">SONGA · TRAVEL FEED</span><span>'+(i+1)+'</span></div>'+
      '<h3>'+esc(title)+'</h3><p>Discover the journey. Search a flight or find a stay.</p>'+
      '<div class="sg-actions"><button data-action="share" data-title="'+esc(title)+'">Share</button><button data-action="post" class="sg-soft-action">Post a moment</button></div></div>'+engagementRail(key)+'</article>';
  }
  function flightTimeValue(f,side,kind){
    const nested=side==='departure'?f.origin:f.destination;
    const top=side==='departure'?{scheduled:f.scheduledDeparture,estimated:f.estimatedDeparture,actual:f.actualDeparture}:{scheduled:f.scheduledArrival,estimated:f.estimatedArrival,actual:f.actualArrival};
    const nestedValue={scheduled:nested&&nested.scheduledTime,estimated:nested&&nested.estimatedTime,actual:nested&&nested.actualTime};
    return top[kind]||nestedValue[kind]||null;
  }
  function flightTimeSummary(f,side){
    const scheduled=flightTimeValue(f,side,'scheduled'),estimated=flightTimeValue(f,side,'estimated'),actual=flightTimeValue(f,side,'actual');
    const parts=[];
    if(scheduled)parts.push('Sched '+when(scheduled));
    if(estimated)parts.push('Est '+when(estimated));
    if(actual)parts.push('Actual '+when(actual));
    return parts.join(' · ')||'Time unavailable';
  }
  function flightCard(f,i){
    const v=state.videos.length?state.videos[i%state.videos.length]:null;
    const depDelay=f.departureDelayMinutes==null?null:Number(f.departureDelayMinutes),arrDelay=f.arrivalDelayMinutes==null?null:Number(f.arrivalDelayMinutes);
    const date=f.date||String(f.scheduledDeparture||f.origin.scheduledTime||'').slice(0,10);
    const delayLabel='Dep '+(depDelay==null?'—':depDelay>0?'+'+depDelay+' min':'On time')+' · Arr '+(arrDelay==null?'—':arrDelay>0?'+'+arrDelay+' min':'On time');
    const aircraft=[f.aircraft,f.aircraftRegistration].filter(Boolean).join(' · ')||'—';
    const facts='<div class="sg-facts">'+
      '<span>Departure <b>'+esc(flightTimeSummary(f,'departure'))+'</b></span>'+
      '<span>Arrival <b>'+esc(flightTimeSummary(f,'arrival'))+'</b></span>'+
      '<span>Flight date <b>'+esc(date||'—')+'</b></span>'+
      '<span>Delay <b>'+esc(delayLabel)+'</b></span>'+
      '<span>Gate / terminal <b>'+esc([f.gate,f.terminal].filter(Boolean).join(' / ')||'—')+'</b></span>'+
      '<span>Aircraft · duration <b>'+esc(aircraft+' · '+(f.duration||'—'))+'</b></span>'+
      '<span>Updated <b>'+esc(when(f.lastUpdatedAt))+'</b></span></div>';
    const aid=disrupted(f)&&CONFIG.airhelpUrl?'<a class="sg-airhelp" href="'+esc(safeUrl(CONFIG.airhelpUrl))+'" target="_blank" rel="noopener sponsored nofollow" data-partner="airhelp">Disruption support ↗</a>':'';
    const key=keyFor('flight',f.id||f.flightNumber);
    return '<article class="sg-card sg-flight-card" data-flight-id="'+esc(f.id||'')+'"><div class="sg-stage">'+(v?player(v.url,i<3):'<div class="sg-flight-art"><span>✈</span></div>')+'</div>'+
      '<span class="sg-source-pill">FLIGHTAWARE · LIVE DATA</span><div class="sg-overlay"><div class="sg-overlay-top"><span class="sg-creator">'+esc(f.airline||'Flight intelligence')+'</span><span class="sg-status '+(disrupted(f)?'is-alert':'')+'">'+esc(niceStatus(f.status))+'</span></div>'+
      '<h3>'+esc(f.flightNumber||'Flight')+' · '+routeLine(f)+'</h3><p>'+esc((f.origin&&f.origin.city||'')+' → '+(f.destination&&f.destination.city||''))+'</p>'+facts+
      '<div class="sg-actions"><button data-action="watch" data-id="'+esc(f.id||'')+'">＋ My Flights</button>'+aid+'</div></div>'+engagementRail(key,f.id)+'</article>';
  }
  function homeCard(h,i){
    const url=mediaForHome(h),title=h.title||'SongaHomes stay',price=h.price_note||(h.nightly_rate!=null?money(h.nightly_rate,h.currency||'KES')+' / '+(h.rental_period||'night'):'Contact host for rates'),holidayPick=h.is_featured?'<span class="sg-holiday-pick">✦ FESTIVE PICK</span>':'';
    const amenities=Array.isArray(h.amenities)?h.amenities.slice(0,3).join(' · '):'';const rv=state.reviewStats[String(h.id)]||{sum:0,count:0};const rating=rv.count?'★ '+(rv.sum/rv.count).toFixed(1)+' · '+rv.count+' reviews':'No published reviews yet';
    const path='/homes/'+encodeURIComponent(h.slug||h.id),key=keyFor('home',h.id);
    return '<article class="sg-card sg-home-card"><div class="sg-stage">'+(url?player(url,i<3):'<div class="sg-home-art"><span>⌂</span></div>')+'</div>'+
      '<span class="sg-source-pill">SONGAHOMES</span><div class="sg-overlay"><div class="sg-overlay-top"><span class="sg-creator">'+esc(h.property_type||'STAY')+' · '+esc(h.listing_source==='planb'?'PLAN B':'HOST')+'</span>'+
      '<span class="sg-price">'+esc(price)+'</span></div><h3>'+esc(title)+'</h3><p>'+esc([h.neighborhood,h.city,h.country].filter(Boolean).join(' · '))+'</p>'+
      '<div class="sg-facts"><span>'+Number(h.bedrooms||0)+' beds</span><span>'+Number(h.bathrooms||0)+' baths</span><span>Up to '+Number(h.max_guests||0)+' guests</span></div><p class="sg-review-summary">'+esc(rating)+'</p>'+
      (amenities?'<p class="sg-amenities">'+esc(amenities)+'</p>':'')+
      '<div class="sg-actions"><a href="'+path+'" data-route="'+path+'">View stay</a><button data-action="contact-home" data-id="'+esc(h.id)+'">Contact host</button>'+(h.partner_listing_url?'<a href="'+esc(safeUrl(h.partner_listing_url))+'" target="_blank" rel="noopener sponsored nofollow">Official site ↗</a>':'')+'</div></div>'+engagementRail(key)+'</article>';
  }
  function postCard(p,i){
    const key=p.repost_of_media_key||keyFor('post',p.id);
    const momentLabel=({'flight-help':'FLIGHT HELP','stay-request':'LOOKING FOR A STAY','trip-update':'TRAVEL UPDATE','repost':'REPOST'}[p.moment_type])||(p.post_type==='stay'?'STAY STORY':'TRAVELLER POST');
    const textOnly=p.media_type==='text'||!p.media_url;
    const media=textOnly?'<div class="sg-text-stage sg-full-width"><span>SONGA COMMUNITY</span><p>'+esc(p.caption||'')+'</p></div>':
      '<div class="sg-stage sg-full-width">'+player(p.media_url,i<3)+'</div>';
    return '<article class="sg-card sg-post-card sg-x-post"><header class="sg-x-post-head"><span class="sg-post-avatar">'+esc((p.owner_id===state.user?.id?accountName():'Songa traveller').slice(0,1).toUpperCase())+'</span><div><b>'+esc(p.owner_id===state.user?.id?accountName():'Songa traveller')+'</b><small>'+esc(momentLabel)+' · '+esc(relativeTime(p.created_at))+'</small></div></header>'+
      '<div class="sg-x-post-copy">'+(textOnly?'<p>'+esc(p.caption||'')+'</p>':'<p>'+esc(p.caption||p.title||'A traveller moment')+'</p>')+
      (p.destination?'<span class="sg-post-meta">✈ '+esc(p.destination)+'</span>':'')+(p.location_label?'<span class="sg-post-meta">⌖ '+esc(p.location_label)+'</span>':'')+'</div>'+
      (textOnly?'':'<div class="sg-x-post-media">'+media+'</div>')+
      (p.property_id?'<a class="sg-x-post-link" href="/homes" data-route="/homes">Explore this stay ↗</a>':'')+engagementRail(key)+'</article>';
  }
  function feedItems(page){
    const videos=state.videos,homes=filteredHomes(),posts=state.posts;
    const flights=page==='flights'&&state.searchFlights.length?state.searchFlights:state.liveFlights;
    const out=[];
    if(page==='flights'){
      flights.forEach((f,i)=>out.push({type:'flight',v:f,i:i}));
      videos.filter(v=>v.category==='flight'||v.category==='travel').forEach(v=>out.push({type:'video',v:v}));
      if(!flights.length&&state.flightSearchError)out.push({type:'notice',text:'Flight data request failed: '+state.flightSearchError,action:'retry-flight-search'});
      else if(!flights.length)out.push({type:'notice',text:state.homeAirport?'No matching flights returned for '+state.homeAirport+'. Try a flight number or another airport.':'Search a flight number or airport above, or set your home airport in your profile.'});
      return out;
    }
    if(page==='homes'){
      homes.forEach(h=>out.push({type:'home',v:h}));
      videos.filter(v=>v.category==='home').forEach(v=>out.push({type:'video',v:v}));
      posts.filter(p=>p.post_type==='stay'||p.moment_type==='stay-request').forEach(p=>out.push({type:'post',v:p}));
      if(!out.length)out.push({type:'notice',text:'New stays will appear here as hosts publish their homes.'});
      return out;
    }
    if(page==='my-flights'){
      state.watches.forEach(f=>out.push({type:'flight',v:f}));
      if(!state.watches.length)out.push({type:'notice',text:state.user?'No saved flights yet. Search a flight and add it to My Flights.':'Sign in to see the flights you follow.'});
      return out;
    }
    if(page==='community'){
      posts.forEach(p=>out.push({type:'post',v:p}));
      videos.forEach(v=>out.push({type:'video',v:v}));
      homes.forEach(h=>out.push({type:'home',v:h}));
      if(state.postsError)out.unshift({type:'notice',text:state.postsError,action:'retry-jetlag'});
      if(!out.length)out.push({type:'notice',text:'Jetlag is ready. Share a flight update, travel story or stay.'});
      return out;
    }
    if(page==='live'){
      // Community updates lead the Live stream; new posts arrive over Realtime without a refresh.
      posts.forEach(p=>out.push({type:'post',v:p}));
      videos.forEach((v,i)=>{
        out.push({type:'video',v:v});
        if(i%4===2&&homes.length)out.push({type:'home',v:homes[(i/4|0)%homes.length]});
        if(i%5===3&&flights.length)out.push({type:'flight',v:flights[(i/5|0)%flights.length],i:i});
      });
      if(state.postsError)out.unshift({type:'notice',text:state.postsError,action:'retry-jetlag'});
      if(state.liveError)out.unshift({type:'notice',text:'Live flight board unavailable: '+state.liveError,action:'retry-live'});
      if(!out.length)out.push({type:'notice',text:'The Songa travel feed is ready for its first moments.'});
      return out;
    }
    videos.forEach((v,i)=>out.push({type:'video',v:v}));
    if(!out.length)out.push({type:'notice',text:'The Songa travel feed is ready for its first moments.'});
    return out;
  }
  function filteredHomes(){
    let list=state.homes.slice();
    const q=String(state.homeQuery||'').trim().toLowerCase();
    if(q){const stop=new Set(['in','to','near','around','with','for','find','me','a','an','the','and','or','stay','stays','home','homes','airbnb','property','properties','place','places','under','budget','per','night','nightly','please','looking','book','search','kes','usd','eur','gbp']);const terms=q.split(/[\s,;]+/).map(x=>x.replace(/[^a-z0-9-]/g,'')).filter(x=>x&&!stop.has(x)&&!/^\d+$/.test(x));list=list.filter(h=>{
      const hay=[h.title,h.description,h.city,h.country,h.county,h.neighborhood,h.property_type,h.host_display_name,h.address,...(Array.isArray(h.amenities)?h.amenities:[])].join(' ').toLowerCase();
      return !terms.length||terms.every(term=>hay.includes(term));
    });}
    if(state.homeBudget!=null)list=list.filter(h=>String(h.currency||'KES').toUpperCase()===state.homeCurrency&&Number(h.nightly_rate||0)<=state.homeBudget);
    if(state.homeGuests!=null)list=list.filter(h=>Number(h.max_guests||0)>=state.homeGuests);
    return list;
  }
  function noticeCard(text,action){
    return '<article class="sg-card sg-empty-card"><div class="sg-empty"><span>✦</span><p>'+esc(text)+'</p>'+
      (action?'<button class="sg-secondary" data-action="'+esc(action)+'">Try again</button>':'')+'</div></article>';
  }
  function aiResponsePanel(){
    if(!state.aiQuery)return '';
    const content=state.aiBusy?'Songa is checking the connected travel intelligence services…':state.aiAnswer||state.aiError||'No response was returned.';
    return '<section class="sg-ai-response" aria-live="polite"><div class="sg-ai-response-head"><span>SONGA AI · JOURNEY INTELLIGENCE</span><button type="button" data-action="clear-ai" aria-label="Dismiss AI response">×</button></div><h2>'+esc(state.aiQuery)+'</h2><p>'+esc(content)+'</p>'+
      (state.aiProvider?'<small>Answered by '+esc(state.aiProvider.toUpperCase())+' · '+esc(state.aiModel||'')+(state.aiFallback?' · fallback used':'')+'</small>':'')+'</section>';
  }
  function communityComposer(){
    const avatar=esc((state.user?accountName():'S').slice(0,1).toUpperCase());
    const prompt=state.user?
      '<form id="sg-community-form" class="sg-community-form sg-jetlag-composer"><div class="sg-composer-main"><span class="sg-composer-avatar">'+avatar+'</span><div class="sg-composer-editor"><textarea name="caption" maxlength="2000" required placeholder="What’s your jetlag? Flight delay, airport moment, travel tip, connection or destination story…" aria-label="Write your Jetlag post"></textarea><div class="sg-composer-preview" id="sg-composer-preview" hidden></div><div class="sg-composer-count"><span>Share a moment with travellers everywhere</span><b id="sg-composer-count">0 / 2,000</b></div></div></div>'+
      '<div class="sg-post-location"><input name="location_label" maxlength="100" placeholder="Add a place (optional)" aria-label="Post location"><button type="button" data-action="post-location">⌖ Add location</button></div>'+
      '<div class="sg-community-form-tools"><label class="sg-attach-label">＋ Add photo / video<input type="file" name="media" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" capture="environment"></label><select name="moment_type" aria-label="Jetlag topic"><option value="travel">Travel moment</option><option value="flight-help">Flight delay / disruption</option><option value="stay-request">Looking for a stay</option><option value="trip-update">Trip story / travel tip</option></select><button class="sg-primary" type="submit">Post Jetlag ↗</button></div><small>Text is enough. Add a photo or video only if it helps tell your story.</small></form>':
      '<div class="sg-community-signin"><p>Share a flight delay, airport moment, travel tip or journey story.</p><button class="sg-primary" type="button" data-action="login">Sign in to post</button></div>';
    return '<section class="sg-community-composer sg-jetlag-compose"><div class="sg-jetlag-compose-heading"><span>SONGA · JETLAG</span><h2>Every journey has a story.</h2><p>Flight updates, delays, layovers, airport experiences, travel tips and destination moments.</p></div>'+prompt+'</section>';
  }
  function renderFeed(){
    const all=feedItems(state.page==='my-flights'?'my-flights':state.page);
    const limit=Math.max(1,Number(state.feedLimit)||12);
    const list=all.slice(0,limit);
    const shortcut=state.page==='flights'?'<div class="sg-feed-shortcuts"><span>LIVE FLIGHT INTELLIGENCE</span><button data-page="my-flights" data-path="/my-flights">My Flights ↗</button></div>':'';
    const ai=state.page==='live'?aiResponsePanel():'';
    const composer=(state.page==='live'||state.page==='community')?communityComposer():'';
    const homeIntro=state.page==='homes'?'<section class="sg-homes-search-intro"><span class="sg-host-kicker">SONGA HOMES · STAY DISCOVERY</span><h1>Find a stay that feels right.</h1><p>Search by property name, destination, neighbourhood, amenities, experience or host. Try “villa in Diani with pool”, “safari camp Maasai Mara” or “apartment Nairobi Wi-Fi”.</p></section><div class="sg-homes-search-meta"><span>'+filteredHomes().length+' matching published stays</span><button class="sg-link-button" data-page="host" data-path="/host">Become a host ↗</button></div>':'';
    const more=all.length>list.length?'<div class="sg-feed-more"><button class="sg-secondary" type="button" data-action="load-more-feed">Load more moments <span aria-hidden="true">↓</span></button><small>Showing '+list.length+' of '+all.length+'</small></div>':'';
    return shortcut+ai+composer+homeIntro+'<section class="sg-feed" id="sg-feed">'+list.map((item,i)=>item.type==='video'?videoCard(item.v,i):item.type==='flight'?flightCard(item.v,item.i??i):item.type==='home'?homeCard(item.v,i):item.type==='post'?postCard(item.v,i):noticeCard(item.text,item.action)).join('')+'</section>'+more;
  }
  function flightIsWatched(f){
    const id=String(f.providerFlightId||f.id||'');
    return !!id&&state.watches.some(w=>String(w.providerFlightId||w.id||'')===id);
  }
  function flightResultCard(f,i){
    const dep=Number(f.departureDelayMinutes||0),arr=Number(f.arrivalDelayMinutes||0);
    const date=f.date||String(f.scheduledDeparture||f.origin.scheduledTime||'').slice(0,10)||'—';
    const delay=[dep>0?'Departure +'+dep+' min':null,arr>0?'Arrival +'+arr+' min':null].filter(Boolean).join(' · ')||'No reported delay';
    const gate=[f.gate,f.terminal].filter(Boolean).join(' · ')||'Not supplied';
    const aircraft=[f.aircraft,f.aircraftRegistration].filter(Boolean).join(' · ')||'Not supplied';
    const alert=disrupted(f)?'<div class="sg-disruption-notice"><b>Disruption update</b><span>'+esc(niceStatus(f.status))+(dep>0?' · departure +'+dep+' min':arr>0?' · arrival +'+arr+' min':'')+'. Check with your airline for operational instructions.</span></div>':'';
    const watch=flightIsWatched(f)?'<button class="sg-watch-saved" type="button" disabled>✓ Added to Flight Watch</button>':'<button class="sg-watch-result" type="button" data-action="watch-search-flight" data-index="'+i+'">＋ Add to Flight Watch</button>';
    return '<article class="sg-flight-result"><div class="sg-flight-result-top"><span>'+esc(f.airline||'Flight intelligence')+'</span><span class="sg-status '+(disrupted(f)?'is-alert':'')+'">'+esc(niceStatus(f.status))+'</span></div>'+
      '<h3>'+esc(f.flightNumber||'Flight')+' <span>·</span> '+routeLine(f)+'</h3>'+
      '<p class="sg-flight-result-cities">'+esc((f.origin&&f.origin.city||'')+' → '+(f.destination&&f.destination.city||''))+'</p>'+alert+
      '<div class="sg-flight-result-facts"><span>Departure <b>'+esc(flightTimeSummary(f,'departure'))+'</b></span><span>Arrival <b>'+esc(flightTimeSummary(f,'arrival'))+'</b></span><span>Date <b>'+esc(date)+'</b></span><span>Delay <b>'+esc(delay)+'</b></span><span>Gate · terminal <b>'+esc(gate)+'</b></span><span>Aircraft · duration <b>'+esc(aircraft+' · '+(f.duration||'—'))+'</b></span><span>Updated <b>'+esc(when(f.lastUpdatedAt))+'</b></span></div>'+
      '<div class="sg-flight-result-actions">'+watch+'</div></article>';
  }
  function flightSearchOverlay(){
    if(!state.flightSearchOpen)return '';
    const body=state.loading?'<div class="sg-flight-search-state"><span class="sg-loading-dot"></span><b>Checking live flight information…</b><p>Songa is requesting the latest available provider data.</p></div>':
      state.flightSearchError?'<div class="sg-flight-search-state"><b>Flight search unavailable</b><p>'+esc(state.flightSearchError)+'</p></div>':
      state.searchFlights.length?'<div class="sg-flight-results-list">'+state.searchFlights.map((f,i)=>flightResultCard(f,i)).join('')+'</div>':
      '<div class="sg-flight-search-state"><b>No matching flight records</b><p>Try checking the flight number or airport code. Provider coverage varies by airline and route.</p></div>';
    return '<div class="sg-flight-search-backdrop"><section class="sg-flight-search-dialog" role="dialog" aria-modal="true" aria-labelledby="sg-flight-search-title">'+
      '<div class="sg-flight-search-heading"><div><span>SONGA · FLIGHT INTELLIGENCE</span><h2 id="sg-flight-search-title">'+(state.flightQuery?'Results for '+esc(state.flightQuery):'Flight search')+'</h2><p>Provider-supplied status and timings · '+esc(TODAY)+'</p></div><button type="button" data-action="close-flight-results" aria-label="Close flight results">×</button></div>'+
      body+'<div class="sg-flight-search-footer"><span>Flight data can change. Confirm operational instructions with your airline.</span><button type="button" data-action="close-flight-results">Back to videos</button></div></section></div>';
  }
  function flightSearchForm(){
    const isHomes=state.page==='homes';
    return '<form id="sg-search-form" class="sg-search"><span class="sg-search-icon">⌕</span><input id="sg-search-input" name="query" value="'+esc(isHomes?state.homeQuery:state.flightQuery||'')+'" autocomplete="off" placeholder="'+(isHomes?'Search stays by name, location, amenities, view or experience':'Ask Songa, search a flight or find a stay')+'" aria-label="'+(isHomes?'Search all Songa homes by keywords':'Ask Songa or search flights and stays')+'"><button type="submit" aria-label="Search">↗</button></form>';
  }
  function pageTitle(){
    return ({live:'JETLAG',community:'JETLAG',flights:'FLIGHTS','my-flights':'MY FLIGHTS',homes:'HOMES',host:'HOST',profile:'PROFILE'}[state.page]||'JETLAG');
  }
  function pageContent(){
    if(state.page==='host')return hostPage();
    if(state.page==='profile')return profilePage();
    if(state.page==='home-detail')return homeDetail();
    if(state.page==='my-flights'&&state.user&&!state.watchesLoaded)loadWatches();
    return renderFeed();
  }
  function discoveryRail(){
    const icons={
      flight:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 16 20-5-8-3-3-6-2 1 2 7-6 2-2-2-2 1 3 5Z"/></svg>',
      stay:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7"/><path d="M5 9v12h14V9"/><path d="M9 21v-7h6v7"/></svg>',
      rental:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/><path d="M16 6V4h3v5"/></svg>',
      claim:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/><path d="m8 3 1.5 2"/><path d="m16 3-1.5 2"/></svg>'
    };
    const items=[
      ['quick-flight','flight','Search flight','Live status & timings'],
      ['quick-stay','stay','Next Stay','Find your next place'],
      ['quick-planb','rental','Plan B Rentals','Explore partner stays'],
      ['quick-compensation','claim','Flight compensation','Check delay support']
    ];
    return '<nav class="sg-discovery-rail" aria-label="Quick travel tools">'+items.map(([action,icon,title,description])=>
      '<button type="button" class="sg-discovery-item" data-action="'+action+'"><span class="sg-discovery-icon">'+icons[icon]+'</span><span class="sg-discovery-copy"><b>'+title+'</b><small>'+description+'</small></span><span class="sg-discovery-arrow" aria-hidden="true">↗</span></button>'
    ).join('')+'</nav>';
  }
  function shell(){
    const tabs=[['live','Jetlag','/jetlag'],['flights','Flights','/flights'],['my-flights','My flights','/my-flights'],['homes','Homes','/homes'],['host','Host','/host']];
    const mobileTabs=[['live','Jetlag','/jetlag'],['flights','Flights','/flights'],['my-flights','My flights','/my-flights'],['homes','Homes','/homes'],['host','Host','/host']];
    return '<div class="sg-app"><div class="sg-christmas-lights" aria-hidden="true"></div><div class="sg-snow-layer" aria-hidden="true"></div><header class="sg-header"><a class="sg-brand" href="/" data-route="/"><span class="sg-mark"><img src="/songa-logo.svg" alt="" /></span><b>songa<span>.</span></b></a>'+
      '<nav class="sg-nav" aria-label="Main navigation">'+tabs.map(t=>'<button type="button" data-page="'+t[0]+'" data-path="'+t[2]+'">'+t[1]+'</button>').join('')+'</nav>'+
      '<div class="sg-header-user">'+(state.user?'<button class="sg-jetlag-button" data-action="jetlag" title="Your Jetlag activity">✦ Jetlag'+(state.jetlagUnread?'<b>'+state.jetlagUnread+'</b>':'')+'</button><button class="sg-user-name" data-action="profile" title="Your profile">Hi, '+esc(accountName())+' <span>⌄</span></button>':'<button class="sg-signin" data-action="login">Sign in</button>')+'</div></header>'+
      '<div class="sg-search-row">'+flightSearchForm()+'<button class="sg-post-open" data-action="post">＋ Post Jetlag</button></div>'+
      discoveryRail()+
      announcementMarkup()+
      '<div class="sg-context"><span>'+(state.page==='live'&&state.user?esc(greeting()):pageTitle())+'</span><span class="sg-context-right">'+(state.page==='live'?'TRAVEL · FLIGHTS · STAYS':state.page==='flights'?'FLIGHTAWARE · LIVE DATA':state.page==='homes'?'HOSTS · HOMES · STAYS':'SONGA SOCIAL')+'</span></div>'+
      '<main id="sg-main">'+pageContent()+'</main>'+
      '<nav class="sg-bottom-nav" aria-label="Mobile navigation">'+mobileTabs.slice(0,2).map(t=>'<button data-page="'+t[0]+'" data-path="'+t[2]+'"><i>'+({live:'◉',flights:'✈','my-flights':'◷',community:'☷',homes:'⌂',host:'＋'}[t[0]])+'</i><span>'+t[1]+'</span></button>').join('')+
      '<button class="sg-post-tab" data-action="post" aria-label="Post a Moment"><i>＋</i><span>Post</span></button>'+
      mobileTabs.slice(2).map(t=>'<button data-page="'+t[0]+'" data-path="'+t[2]+'"><i>'+({live:'◉',flights:'✈',community:'☷',homes:'⌂',host:'＋'}[t[0]])+'</i><span>'+t[1]+'</span></button>').join('')+'</nav>'+
      '<div id="sg-flight-results">'+flightSearchOverlay()+'</div><div id="sg-modal"></div><div id="sg-toast" role="status" aria-live="polite"></div></div>';
  }
  function hostPage(){
    if(!state.user){state.loginMode='signup';return '<section class="sg-host-hero"><div class="sg-host-hero-copy"><span class="sg-host-kicker">SONGA HOSTS</span><h1>Your stay deserves to be seen.</h1><p>Create an account, add your property and reach travellers already planning their journeys.</p><div class="sg-host-benefits"><span>Free listing</span><span>Photos & videos</span><span>Direct enquiries</span></div></div><div class="sg-host-signup-panel"><span class="sg-host-kicker">GET STARTED</span><h2>Become a Songa host</h2>'+authConfigNotice()+'<form id="sg-host-auth-form" class="sg-form"><label>Email<input name="email" type="email" autocomplete="email" required></label><label>Password<input name="password" type="password" autocomplete="new-password" minlength="8" required></label><button class="sg-primary" type="submit">Create account</button><p id="sg-host-auth-message" class="sg-form-message" aria-live="polite"></p></form><button class="sg-google-button" type="button" data-action="google-auth">Continue with Google</button><p class="sg-host-signin">Already registered? <button class="sg-link-button" data-action="login">Sign in</button></p></div></section>';}
    const meta=state.user.user_metadata||{};
    return '<section class="sg-host-welcome"><div><span class="sg-host-kicker">HOST STUDIO</span><h1>Welcome, '+esc(accountName())+'.</h1><p>Add a property in a few quick steps. You can add more later.</p></div><span class="sg-host-status">HOST ACCOUNT</span></section>'+
      '<section class="sg-host-layout"><div class="sg-panel"><div class="sg-panel-head"><span>NEW LISTING · QUICK FORM</span><h2>List your stay</h2><p>Only the essentials are required. Add extra details whenever you like.</p></div>'+
      '<form id="sg-host-form" class="sg-form sg-host-quick"><div class="sg-form-grid"><label>Your name<input name="host_name" required minlength="2" value="'+esc(meta.songa_host_name||accountName())+'" placeholder="Host name"></label><label>Phone / WhatsApp<input name="host_phone" type="tel" required minlength="7" value="'+esc(meta.songa_host_phone||'')+'" placeholder="+254…"></label></div>'+
      '<label>Property name<input name="title" required minlength="4" maxlength="120" placeholder="Name your stay"></label>'+
      '<div class="sg-form-grid"><label>Town / area<input name="city" required placeholder="e.g. Diani, Syokimau"></label><label>Nightly price (KES)<input name="nightly_rate" type="number" min="1" placeholder="Optional for now"></label></div>'+
      '<label class="sg-host-media-pick">Add photos or a video <span>(optional — you can do this later)</span><input type="file" name="media" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" multiple></label>'+
      '<details class="sg-host-optional"><summary>Add more details (optional)</summary><label>Short description<textarea name="description" maxlength="5000" placeholder="What makes this stay special?"></textarea></label><div class="sg-form-grid"><label>Country<input name="country" value="Kenya"></label><label>County<input name="county" placeholder="County"></label></div>'+
      '<div class="sg-form-grid"><label>Neighbourhood<input name="neighborhood" placeholder="Area / estate"></label><label>Property type<select name="property_type"><option>Holiday home</option><option>Safari camp</option><option>Villa</option><option>Apartment</option><option>Guest house</option><option>Hotel</option></select></label></div>'+
      '<div class="sg-form-grid"><label>Bedrooms<input name="bedrooms" type="number" min="0" max="100" value="1"></label><label>Bathrooms<input name="bathrooms" type="number" min="0" max="100" value="1"></label></div>'+
      '<div class="sg-form-grid"><label>Max guests<input name="max_guests" type="number" min="1" max="50" value="2"></label><label>Amenities<input name="amenities" placeholder="Pool, breakfast…"></label></div>'+
      '<label>Address / directions<input name="address" maxlength="240" placeholder="Optional"></label><label>Host type<select name="host_type"><option value="individual">Individual host</option><option value="professional">Business / property manager</option></select></label></details>'+
      '<button class="sg-primary" type="submit">Create my listing ↗</button><p id="sg-host-msg" class="sg-form-message" aria-live="polite"></p></form></div>'+
      '<div class="sg-panel sg-host-listings"><div class="sg-panel-head"><span>YOUR HOST DASHBOARD</span><h2>Your properties</h2></div><div id="sg-host-list">'+(state.hostHomes.length?state.hostHomes.map(hostMini).join(''):'<p class="sg-muted">Your properties will appear here.</p>')+'</div>'+(state.hostHomesError?'<p class="sg-form-message">'+esc(state.hostHomesError)+'</p>':'')+
      '<div class="sg-host-inbox"><div class="sg-panel-head"><span>GUEST MESSAGES</span><h2>Enquiries inbox</h2></div>'+(state.hostEnquiries.length?state.hostEnquiries.map(enq=>'<article class="sg-host-enquiry"><b>'+esc(enq.sender_name)+'</b><small>'+esc(state.hostHomes.find(h=>h.id===enq.property_id)?.title||'Your property')+' · '+esc(when(enq.created_at))+'</small><p>'+esc(enq.message)+'</p><a href="mailto:'+encodeURIComponent(enq.sender_email)+'">'+esc(enq.sender_email)+'</a>'+(enq.sender_phone?'<span> · '+esc(enq.sender_phone)+'</span>':'')+'<label>Status <select data-enquiry-status="'+esc(enq.id)+'"><option value="new"'+(enq.status==='new'?' selected':'')+'>New</option><option value="contacted"'+(enq.status==='contacted'?' selected':'')+'>Contacted</option><option value="qualified"'+(enq.status==='qualified'?' selected':'')+'>Qualified</option><option value="closed"'+(enq.status==='closed'?' selected':'')+'>Closed</option></select></label></article>').join(''):'<p class="sg-muted">Guest enquiries will appear here.</p>')+'</div>'+
      (state.isHomesAdmin?'<div class="sg-host-inbox"><div class="sg-panel-head"><span>SONGA HOMES MODERATION</span><h2>Pending approvals ('+state.pendingHomes.length+')</h2></div>'+(state.pendingHomes.length?state.pendingHomes.map(h=>'<article class="sg-host-enquiry"><b>'+esc(h.title)+'</b><small>'+esc(h.host_display_name||'Host')+' · '+esc([h.city,h.country].filter(Boolean).join(', '))+'</small><button type="button" data-action="approve-home" data-id="'+esc(h.id)+'">Approve & publish</button></article>').join(''):'<p class="sg-muted">No properties awaiting review.</p>')+'</div>':'')+'</div></section>';
  }
  function hostMini(h){const s=h.status==='published'?'Live on Songa Homes':h.status==='pending_review'?'Under review':h.status==='paused'?'Paused':'Draft';return '<article class="sg-host-mini"><div><b>'+esc(h.title)+'</b><small>'+esc(h.city||'')+' · '+esc(s)+'</small><div class="sg-host-row-actions"><button type="button" data-action="edit-home" data-id="'+esc(h.id)+'">Edit details</button></div></div><span>'+(h.status==='published'?'● Live':'◷ '+esc(s))+'</span></article>'}
  function profilePage(){
    if(!state.user)return '<section class="sg-panel sg-login-required"><h2>Your Songa profile</h2><p>Sign in to keep your flights, stays and travel posts together.</p><button class="sg-primary" data-action="login">Sign in</button></section>';
    const mine=state.posts.filter(p=>p.owner_id===state.user.id);
    return '<section class="sg-panel sg-profile-panel"><span>YOUR JOURNEY PROFILE</span><h2>'+esc(greeting())+'</h2><p>'+esc(state.user.email||'')+'</p>'+
      '<form id="sg-preferences-form" class="sg-form"><label>Home airport (IATA / ICAO code)<input name="home_airport" maxlength="4" minlength="3" pattern="[A-Za-z]{3,4}" value="'+esc(state.homeAirport)+'" placeholder="e.g. NBO, LHR, DXB"></label><small class="sg-upload-note">Songa uses this to personalise your live departures feed. You can change it any time.</small><button class="sg-primary">Save travel preferences</button></form>'+
      '<button class="sg-secondary" data-action="post">＋ Share a moment</button> <button class="sg-secondary" data-action="logout">Sign out</button></section>'+
      '<section class="sg-profile-posts"><div class="sg-profile-posts-head"><span>YOUR COMMUNITY PAGE</span><h2>Your published moments</h2></div>'+
      (mine.length?mine.map((p,i)=>postCard(p,i)).join(''):'<p class="sg-muted">Your travel stories and updates will appear here after you publish them.</p>')+'</section>';
  }
  function homeDetail(){
    const h=state.selectedHome||state.homes.find(x=>String(x.id)===decodeURIComponent(state.route.split('/').pop())||String(x.slug)===decodeURIComponent(state.route.split('/').pop()));
    if(!h)return '<section class="sg-panel"><p>Loading this stay…</p></section>';
    return '<section class="sg-detail"><button data-action="back-homes" class="sg-back">← Homes</button>'+homeCard(h,0)+
      '<section class="sg-panel"><h2>Amenities</h2><p>'+esc((h.amenities||[]).join(' · ')||'Ask the host for details.')+'</p><p>'+esc(h.description||'')+'</p>'+
      '<p>Guest reviews are shown on verified listings when available.</p>'+
      '<button class="sg-primary" data-action="contact-home" data-id="'+esc(h.id)+'">Contact host</button></section></section>';
  }
  function modal(content){const m=$('#sg-modal');if(m)m.innerHTML='<div class="sg-modal-backdrop"><div class="sg-modal" role="dialog" aria-modal="true">'+content+'<button class="sg-modal-close" type="button" data-action="close-modal" aria-label="Close dialog">×</button></div></div>'}
  function authConfigNotice(){return READY?'':'<p class="sg-form-message" role="alert">Sign-in is not configured for this preview. In Cloudflare Pages → Settings → Variables and Secrets, add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to the Preview environment, then rebuild. Use only the public anon/publishable key, never a service-role key.</p>'}
  function loginModal(){
    state.loginMode='signin';
    modal('<div class="sg-modal-kicker">YOUR SONGA ACCOUNT</div><h2>Welcome back.</h2><p>Use the same Songa account you already have.</p>'+authConfigNotice()+'<form id="sg-auth-form" class="sg-form"><label>Email<input name="email" type="email" autocomplete="email" required></label><label>Password<input name="password" type="password" autocomplete="current-password" required minlength="6"></label><button class="sg-primary" id="sg-auth-submit" type="submit">Sign in</button><p id="sg-auth-message" class="sg-form-message" aria-live="polite"></p></form><div class="sg-auth-divider"><span>OR</span></div><button class="sg-google-button" type="button" data-action="google-auth">Continue with Google</button><button class="sg-link-button" type="button" data-action="toggle-auth">Create an account instead</button>');
  }
  function postModal(){
    if(!state.user){loginModal();notify('Sign in to share a Jetlag moment.');return}
    modal('<div class="sg-modal-kicker">SONGA · JETLAG</div><h2>Share your journey.</h2><p>Flight updates, airport moments, travel tips and stories. A photo or video is optional.</p>'+
      '<form id="sg-post-form" class="sg-form sg-jetlag-modal-form"><label>Your Jetlag<textarea name="caption" maxlength="2000" required placeholder="What happened on your journey?"></textarea></label>'+
      '<label>Journey topic<select name="moment_type"><option value="travel">Travel moment</option><option value="flight-help">Flight delay / disruption</option><option value="stay-request">Looking for a stay</option><option value="trip-update">Trip story / travel tip</option></select></label>'+
      '<label>Destination (optional)<input name="destination" maxlength="100" placeholder="e.g. Nairobi, Doha or London"></label>'+
      '<label>Add a photo or video (optional)<input name="media" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" capture="environment"></label>'+
      '<small class="sg-upload-note">Text-only posts are welcome. Photos and videos are optional, up to 50 MB.</small>'+
      '<button class="sg-primary">Post Jetlag ↗</button><p id="sg-post-message" class="sg-form-message"></p></form>');
  }
  function filteredBySearch(){
    const q=String(state.homeQuery||'').trim().toLowerCase();
    return state.homes.filter(h=>{
      const text=[h.title,h.description,h.city,h.country,h.county,h.neighborhood,h.property_type].join(' ').toLowerCase();
      return (!q||text.includes(q))&&(state.homeBudget==null||((String(h.currency||'KES').toUpperCase()===state.homeCurrency)&&Number(h.nightly_rate||0)<=state.homeBudget))&&(state.homeGuests==null||Number(h.max_guests||0)>=state.homeGuests);
    });
  }
  function parseHomeSearch(text){
    const q=String(text||'').trim();let budget=null,currency='USD',guests=null;
    const m=q.match(/(?:\$|USD\s*)([\d,]+)|(?:EUR\s*|€)([\d,]+)|(?:KES\s*)([\d,]+)/i);
    if(m){budget=Number((m[1]||m[2]||m[3]).replace(/,/g,''));currency=m[1]?'USD':m[2]?'EUR':'KES'}
    const g=q.match(/family\s+of\s+(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten)|\bfor\s+(\d{1,2})\s+(?:people|guests)/i);if(g){const word=String(g[1]||g[2]).toLowerCase();guests=/^\d+$/.test(word)?Number(word):({one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10}[word]||null)}
    let prepared=q.replace(/\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+20\d{2}\b/ig,'').replace(/\b20\d{2}-\d{2}-\d{2}\b/g,'');
    let cityMatch=prepared.match(/\b(?:in|to|around|near|at)\s+([A-Za-z][A-Za-z .'-]{1,35}?)(?=$|[,;]|\s+(?:for|with|family|budget|under|from|check\s*in)\b)/i);
    let city=cityMatch?cityMatch[1]:prepared.replace(/\bfor\s+a?\s*family\s+of\s+(?:\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten)\b/ig,'').replace(/family\s+of\s+(?:\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten)/ig,'').replace(/(?:budget|under|max)\s*(?:\$|USD|€|EUR|KES)?\s*[\d,]+/ig,'').replace(/\b(?:per night|nightly|a night|please find|find me|looking for|stay in|stays in|homes in|february|january|march|april|may|june|july|august|september|october|november|december)\b/ig,'').trim();
    city=city.split(/[,;]/)[0].replace(/^(?:we will be|we'll be|we are going to|i need a stay in|find a stay in)\s+/i,'').replace(/^(?:in|to|around|near)\s+/i,'').replace(/\s+/g,' ').trim();
    return {q:city,budget:budget,currency:currency,guests:guests};
  }
  async function handleSearch(query){
    query=String(query||'').trim();if(!query)return;
    const flight=query.toUpperCase().match(/\b[A-Z]{2,3}\s?\d{1,4}[A-Z]?\b/);
    if(flight){state.flightQuery=flight[0].replace(/\s+/g,'');await searchFlight(state.flightQuery);return}
    const airport=query.match(/\b(?:from|at|airport)\s+([A-Z]{3,4})\b/i);
    if(airport){state.flightQuery=airport[1].toUpperCase();await searchAirport(state.flightQuery,/arriv/i.test(query)?'arrivals':'departures');return}
    const aiIntent=/\b(what|how|why|when|can|should|explain|compare|plan|help|tell me|baggage|luggage|status|delay|delayed|cancelled|canceled|diverted|refund|compensation|fare|fares|price|prices|ticket|tickets|connection|transit|visa|weather|airport transfer|layover)\b/i.test(query);
    if(aiIntent&&state.page!=='homes'){await askSongaAI(query);return}
    const parsed=parseHomeSearch(query);state.homeQuery=query;state.homeBudget=parsed.budget;state.homeCurrency=parsed.currency;state.homeGuests=parsed.guests;
    state.page='homes';state.route='/homes';history.pushState({},'','/homes?q='+encodeURIComponent(query));await loadHomes();render();
  }
  async function askSongaAI(query){
    if(!READY)throw new Error('Songa AI is not connected. Check the existing Supabase project URL and public key.');
    state.aiQuery=query;state.aiAnswer='';state.aiProvider='';state.aiModel='';state.aiFallback=false;state.aiError='';state.aiBusy=true;
    state.page='live';state.route='/';history.pushState({},'','/?ask='+encodeURIComponent(query));render();
    try{
      const messages=[...state.aiMessages,{role:'user',content:query}].slice(-10);
      const data=await fn(CONFIG.aiFunction||'songa-ai-assistant',{messages,premium:false,flight:null});
      if(data&&data.error)throw new Error(data.message||data.error);
      state.aiAnswer=String(data&&data.reply||'Songa AI returned an empty response.');
      state.aiProvider=String(data&&data.provider||'');
      state.aiModel=String(data&&data.model||'');
      state.aiFallback=Boolean(data&&data.fallbackUsed);
      state.aiMessages=[...messages,{role:'assistant',content:state.aiAnswer}].slice(-10);
    }catch(e){state.aiError=e.message||'Songa AI could not complete that request.';notify('Songa AI request failed: '+state.aiError,true);}
    finally{state.aiBusy=false;render();}
  }
  async function searchFlight(number){
    state.flightQuery=String(number||'').trim().toUpperCase();
    state.flightSearchOpen=true;state.searchFlights=[];state.flightSearchError='';state.loading=true;render();
    try{
      if(!READY)throw new Error('Flight search needs the existing Songa Supabase connection.');
      const data=await fn(CONFIG.flightSearchFunction||'flight-search',{flightNumber:state.flightQuery,travelDate:TODAY});
      state.searchFlights=(data.flights||[]).map(normalizeFlight);
      state.searchFlights.filter(disrupted).forEach(f=>announce({type:'flight',flightNumber:f.flightNumber,title:(f.flightNumber||'Flight')+' · '+niceStatus(f.status),detail:'FlightAware currently reports '+niceStatus(f.status)+(Number(f.departureDelayMinutes||f.arrivalDelayMinutes||0)>0?' · delay '+Number(f.departureDelayMinutes||f.arrivalDelayMinutes)+' min':'')+'. Confirm with your airline.',cta:'Flight details'}));
    }catch(e){state.searchFlights=[];state.flightSearchError=e.message||'Flight search failed.';}
    finally{
      state.loading=false;render();
      if(state.flightSearchError)notify('Flight search failed: '+state.flightSearchError,true);
      else if(state.searchFlights.length)notify('Flight details loaded from FlightAware AeroAPI.');
      else notify('No provider flights matched '+state.flightQuery+'.');
    }
  }
  async function searchAirport(code,direction){
    state.flightQuery=String(code||'').trim().toUpperCase();
    state.flightSearchOpen=true;state.searchFlights=[];state.flightSearchError='';state.loading=true;render();
    try{
      if(!READY)throw new Error('Airport search needs the existing Songa Supabase connection.');
      const data=await fn(CONFIG.flightSearchFunction||'flight-search',{airport:state.flightQuery,direction:direction,travelDate:TODAY});
      state.searchFlights=(data.flights||[]).map(normalizeFlight);
    }catch(e){state.searchFlights=[];state.flightSearchError=e.message||'Airport board request failed.';}
    finally{
      state.loading=false;render();
      if(state.flightSearchError)notify('Airport search failed: '+state.flightSearchError,true);
      else if(state.searchFlights.length)notify(state.searchFlights.length+' airport records loaded from FlightAware AeroAPI.');
      else notify('No matching airport records were returned.');
    }
  }
  async function addWatch(f){
    if(!state.user){loginModal();notify('Sign in to add this flight to My Flights.');return}
    const provider=f.source||'FlightAware AeroAPI';
    let existing=await rest('flights','select=id&provider=eq.'+encodeURIComponent(provider)+'&provider_flight_id=eq.'+encodeURIComponent(f.providerFlightId||f.id)+'&limit=1');
    let flightId=existing[0]&&existing[0].id;
    if(!flightId){
      const body={provider:provider,provider_flight_id:f.providerFlightId||f.id||null,ident:f.flightNumber,origin:f.origin.code,destination:f.destination.code,
        scheduled_departure:f.scheduledDeparture||f.origin.scheduledTime||null,scheduled_arrival:f.scheduledArrival||f.destination.scheduledTime||null,
        estimated_departure:f.estimatedDeparture||null,estimated_arrival:f.estimatedArrival||null,actual_departure:f.actualDeparture||null,actual_arrival:f.actualArrival||null,
        status:f.status,delay_minutes:f.departureDelayMinutes==null?null:f.departureDelayMinutes,diverted:f.status==='Diverted',cancelled:f.status==='Cancelled',
        last_provider_update:f.lastUpdatedAt,last_checked_at:new Date().toISOString(),airline:f.airline,airline_code:f.airlineCode,
        origin_city:f.origin.city,destination_city:f.destination.city,duration:f.duration,terminal:f.terminal,gate:f.gate,aircraft:f.aircraft,aircraft_registration:f.aircraftRegistration};
      const created=await rest('flights','',{method:'POST',body:body});flightId=created[0]&&created[0].id;
    }
    if(!flightId)throw new Error('The flight could not be saved.');
    const dupe=await rest('flight_watches','select=id&user_id=eq.'+encodeURIComponent(state.user.id)+'&flight_id=eq.'+encodeURIComponent(flightId)+'&active=eq.true&limit=1');
    let watchId=dupe[0]&&dupe[0].id;
    if(!watchId){const createdWatch=await rest('flight_watches','',{method:'POST',body:{user_id:state.user.id,flight_id:flightId,whatsapp_contact_id:null,email_enabled:true,whatsapp_enabled:false,alert_on_delay:true,alert_on_cancellation:true,alert_on_diversion:true,alert_on_schedule_change:true,active:true,watched_at:new Date().toISOString(),stopped_at:null}});watchId=createdWatch[0]&&createdWatch[0].id;}
    await loadWatches();
    try{
      if(watchId){
        const alert=await fn(CONFIG.flightAlertFunction||'flight-alert-register',{watchId:watchId,flightNumber:f.flightNumber,origin:f.origin.code,destination:f.destination.code,travelDate:f.date||TODAY});
        notify(alert&&alert.ok?'Flight saved · instant FlightAware alerts are active.':'Flight saved · instant FlightAware alerts could not be confirmed.',!(alert&&alert.ok));
      }else notify('Flight added to My Flights.');
    }catch(error){
      console.warn('FlightAware push alert registration is unavailable:',error.message||error);
      notify('Flight saved. Instant FlightAware alerts are not active yet.',true);
    }
  }
  async function loadHostHomes(){
    state.hostHomes=[];state.hostEnquiries=[];state.pendingHomes=[];state.isHomesAdmin=false;state.hostHomesError='';
    if(!state.user||!READY)return;
    try{
      state.hostHomes=await rest('songa_homes','select=id,title,description,city,country,county,neighborhood,address,property_type,currency,nightly_rate,rental_period,bedrooms,bathrooms,max_guests,amenities,status,available,created_at,contact_phone,slug&owner_id=eq.'+encodeURIComponent(state.user.id)+'&order=created_at.desc&limit=50');
      const membership=await rest('songa_homes_admins','select=user_id&user_id=eq.'+encodeURIComponent(state.user.id)+'&limit=1');
      state.isHomesAdmin=membership.length>0;
      if(state.isHomesAdmin){
        state.pendingHomes=await rest('songa_homes','select=id,title,city,country,host_display_name,created_at,status&status=eq.pending_review&order=created_at.asc&limit=100');
        state.hostEnquiries=await rest('songa_home_enquiries','select=id,property_id,sender_name,sender_email,sender_phone,message,status,created_at&order=created_at.desc&limit=100');
      }else if(state.hostHomes.length){
        const ids=state.hostHomes.map(h=>h.id).join(',');
        state.hostEnquiries=await rest('songa_home_enquiries','select=id,property_id,sender_name,sender_email,sender_phone,message,status,created_at&property_id=in.('+ids+')&order=created_at.desc&limit=100');
      }
    }catch(e){state.hostHomesError=e.message||'Could not load host properties or enquiries.'}
  }
  async function saveHostProfile(form){
    if(!state.user||!state.session?.access_token)throw new Error('Sign in to save your host details.');
    const fd=new FormData(form),name=String(fd.get('host_name')||'').trim(),phone=String(fd.get('host_phone')||'').trim();
    if(name.length<2||phone.length<7)throw new Error('Enter your host name and a valid contact number.');
    const meta=Object.assign({},state.user.user_metadata||{},{songa_host_name:name,songa_host_phone:phone,songa_host_type:String(fd.get('host_type')||'individual')==='individual'?'individual':'professional',songa_business_name:String(fd.get('business_name')||'').trim()});
    const r=await fetch(BASE+'/auth/v1/user',{method:'PUT',headers:{apikey:ANON,Authorization:'Bearer '+state.session.access_token,'Content-Type':'application/json'},body:JSON.stringify({data:meta})});
    const data=await r.json().catch(()=>null);if(!r.ok)throw new Error(data&&(data.msg||data.message)||'Host profile could not be saved.');
    state.user=data;notify('Your host profile has been saved.');render();
  }
  async function uploadHomeMedia(homeId,files){
    const out=[],uploaded=[];
    try{
      for(let i=0;i<files.length;i++){
        const f=files[i],isVideo=f.type.startsWith('video/');
        if(isVideo&&!['video/mp4','video/webm'].includes(f.type))throw new Error('Home videos must be MP4 or WebM.');
        if(!isVideo&&!['image/jpeg','image/png','image/webp'].includes(f.type))throw new Error('Use JPEG, PNG, WebP, MP4 or WebM files.');
        if(f.size>(isVideo?50:8)*1024*1024)throw new Error((isVideo?'Video':'Photo')+' is too large.');
        const ext=f.type==='image/jpeg'?'jpg':f.type==='image/png'?'png':f.type==='image/webp'?'webp':f.type==='video/webm'?'webm':'mp4';
        const path=state.user.id+'/'+homeId+'/'+Date.now()+'-'+i+'.'+ext;
        const r=await fetch(BASE+'/storage/v1/object/songa-homes/'+path,{method:'POST',headers:authHeaders({'x-upsert':'false','Content-Type':f.type}),body:f});
        const d=await r.json().catch(()=>null);if(!r.ok)throw new Error(d&&d.message||'Media upload failed. Check the Songa Homes storage bucket and its video limits.');
        uploaded.push(path);
        out.push({home_id:homeId,storage_path:path,public_url:BASE+'/storage/v1/object/public/songa-homes/'+path,sort_order:i});
      }
      if(out.length)await rest('songa_home_images','',{method:'POST',body:out,prefer:'return=minimal'});
    }catch(err){
      if(uploaded.length)await fetch(BASE+'/storage/v1/object/songa-homes',{method:'DELETE',headers:authHeaders({'Content-Type':'application/json'}),body:JSON.stringify({prefixes:uploaded})}).catch(()=>{});
      throw err;
    }
  }
  async function approveHome(id){
    if(!state.isHomesAdmin)throw new Error('Only an authorised Songa Homes admin can approve listings.');
    await rest('songa_homes','id=eq.'+encodeURIComponent(id),{method:'PATCH',body:{status:'published',available:true}});
    await loadHomes(true);await loadHostHomes();render();notify('Property approved and published on Songa Homes.');
  }
  function openEditHome(id){
    const h=state.hostHomes.find(x=>String(x.id)===String(id));if(!h)throw new Error('Property not found in your host account.');
    modal('<div class="sg-modal-kicker">HOST STUDIO · EDIT LISTING</div><h2>Update '+esc(h.title)+'</h2><form id="sg-edit-home-form" class="sg-form" data-id="'+esc(h.id)+'">'+
      '<label>Property name<input name="title" required minlength="4" maxlength="120" value="'+esc(h.title)+'"></label>'+
      '<label>Description<textarea name="description" required minlength="20" maxlength="5000">'+esc(h.description||'')+'</textarea></label>'+
      '<div class="sg-form-grid"><label>Country<input name="country" required value="'+esc(h.country||'Kenya')+'"></label><label>County<input name="county" value="'+esc(h.county||'')+'"></label></div>'+
      '<div class="sg-form-grid"><label>City / town<input name="city" required value="'+esc(h.city||'')+'"></label><label>Neighbourhood<input name="neighborhood" value="'+esc(h.neighborhood||'')+'"></label></div>'+
      '<label>Street / directions<input name="address" value="'+esc(h.address||'')+'"></label>'+
      '<div class="sg-form-grid"><label>Property type<select name="property_type">'+['Holiday home','Safari camp','Villa','Apartment','Furnished apartment','Guest house','Hotel','Cabin','Other'].map(x=>'<option'+(x===h.property_type?' selected':'')+'>'+x+'</option>').join('')+'</select></label><label>Contact phone<input name="contact_phone" value="'+esc(h.contact_phone||'')+'"></label></div>'+
      '<div class="sg-form-grid"><label>Bedrooms<input name="bedrooms" type="number" min="0" max="100" value="'+esc(h.bedrooms||0)+'"></label><label>Bathrooms<input name="bathrooms" type="number" min="0" max="100" value="'+esc(h.bathrooms||0)+'"></label></div>'+
      '<div class="sg-form-grid"><label>Price<input name="nightly_rate" type="number" min="1" required value="'+esc(h.nightly_rate||'')+'"></label><label>Currency<select name="currency">'+['KES','USD','EUR','GBP'].map(x=>'<option'+(x===h.currency?' selected':'')+'>'+x+'</option>').join('')+'</select></label></div>'+
      '<div class="sg-form-grid"><label>Price period<select name="rental_period">'+['night','week','month'].map(x=>'<option value="'+x+'"'+(x===h.rental_period?' selected':'')+'>'+x+'</option>').join('')+'</select></label><label>Max guests<input name="max_guests" type="number" min="1" max="50" value="'+esc(h.max_guests||2)+'"></label></div>'+
      '<label>Amenities<input name="amenities" value="'+esc((h.amenities||[]).join(', '))+'"></label><label>Add more photos/videos<input name="media" type="file" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"></label>'+
      '<button class="sg-primary">Save changes & resubmit for review</button></form>');
  }
  async function updateHostHome(form){
    if(!state.user)throw new Error('Sign in to manage your listings.');
    const h=state.hostHomes.find(x=>String(x.id)===String(form.dataset.id));if(!h)throw new Error('This property is not in your host account.');
    const fd=new FormData(form),mediaField=form.querySelector('[name=media]'),files=mediaField&&mediaField.files?mediaField.files:[];
    const title=String(fd.get('title')||'').trim(),description=String(fd.get('description')||'').trim();
    if(title.length<4||description.length<20)throw new Error('Enter a property name and a description of at least 20 characters.');
    const payload={title,description,country:String(fd.get('country')||''),county:String(fd.get('county')||'').trim()||null,city:String(fd.get('city')||''),neighborhood:String(fd.get('neighborhood')||'').trim()||null,address:String(fd.get('address')||''),property_type:String(fd.get('property_type')||'Holiday home'),contact_phone:String(fd.get('contact_phone')||''),bedrooms:Number(fd.get('bedrooms')||0),bathrooms:Number(fd.get('bathrooms')||0),nightly_rate:Number(fd.get('nightly_rate')),currency:String(fd.get('currency')||'KES'),rental_period:String(fd.get('rental_period')||'night'),max_guests:Number(fd.get('max_guests')||2),amenities:String(fd.get('amenities')||'').split(',').map(x=>x.trim()).filter(Boolean),status:'pending_review'};
    if(!Number.isFinite(payload.nightly_rate)||payload.nightly_rate<=0)throw new Error('Enter a valid property price.');
    await rest('songa_homes','id=eq.'+encodeURIComponent(h.id),{method:'PATCH',body:payload});
    if(files&&files.length)await uploadHomeMedia(h.id,files);
    await loadHomes(true);await loadHostHomes();$('#sg-modal').innerHTML='';render();notify('Your changes were submitted for review.');
  }
  async function submitHost(form){
    if(!state.user)throw new Error('Sign in before submitting a property.');
    const fd=new FormData(form),mediaField=form.querySelector('[name=media]'),files=mediaField&&mediaField.files?mediaField.files:[];
    const hostName=String(fd.get('host_name')||'').trim(),hostPhone=String(fd.get('host_phone')||'').trim();
    if(hostName.length<2||hostPhone.length<7)throw new Error('Enter your name and a valid phone number.');
    const profileMeta=Object.assign({},state.user.user_metadata||{},{songa_host_name:hostName,songa_host_phone:hostPhone,songa_host_type:String(fd.get('host_type')||'individual'),songa_business_name:''});
    const profileResponse=await fetch(BASE+'/auth/v1/user',{method:'PUT',headers:{apikey:ANON,Authorization:'Bearer '+state.session.access_token,'Content-Type':'application/json'},body:JSON.stringify({data:profileMeta})});
    const profileData=await profileResponse.json().catch(()=>null);if(!profileResponse.ok)throw new Error(profileData?.msg||profileData?.message||'Host details could not be saved.');
    state.user=profileData;
    if(files.length>8)throw new Error('Choose up to 8 photos or videos for each property.');
    const hostMeta=state.user.user_metadata||{};
    const title=String(fd.get('title')||'').trim(),description=String(fd.get('description')||'').trim(),city=String(fd.get('city')||'').trim(),country=String(fd.get('country')||'Kenya').trim();
    const rateRaw=String(fd.get('nightly_rate')||'').trim(),rate=rateRaw?Number(rateRaw):null;if(title.length<4||!city||(rateRaw&&(!Number.isFinite(rate)||rate<=0)))throw new Error('Enter a property name and town.');
    const meta=state.user.user_metadata||{};
    const row=await rest('songa_homes','',{method:'POST',body:{
      owner_id:state.user.id,title:title,description:description||'Contact the host for more details about this stay.',city:city,country:country,address:String(fd.get('address')||'').trim(),
      county:String(fd.get('county')||'').trim()||null,neighborhood:String(fd.get('neighborhood')||'').trim()||null,
      property_type:String(fd.get('property_type')||'Holiday home'),currency:String(fd.get('currency')||'KES'),nightly_rate:rate,
      bedrooms:Number(fd.get('bedrooms')||0),bathrooms:Number(fd.get('bathrooms')||0),max_guests:Number(fd.get('max_guests')||2),
      amenities:String(fd.get('amenities')||'').split(',').map(x=>x.trim()).filter(Boolean),
      host_type:meta.songa_host_type==='professional'?'professional':'individual',host_display_name:String(meta.songa_host_name||accountName()),
      contact_email:String(state.user.email||''),contact_phone:String(fd.get('contact_phone')||meta.songa_host_phone||''),
      available:true,status:'pending_review',rental_period:String(fd.get('rental_period')||'night'),listing_source:'direct_host',
      slug:(title+'-'+city).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'-'+Math.random().toString(36).slice(2,6)
    }});
    if(!row[0]||!row[0].id)throw new Error('Property record was not created.');
    try{if(files.length)await uploadHomeMedia(row[0].id,files);}catch(uploadError){await rest('songa_homes','id=eq.'+encodeURIComponent(row[0].id),{method:'DELETE',prefer:'return=minimal'}).catch(()=>{});throw uploadError;}await loadHostHomes();
    notify('Your property has been submitted for review.');render();
  }
  async function createSocialPost(form){
    if(!state.user)throw new Error('Sign in to post.');
    const fd=new FormData(form),mediaField=form.querySelector('[name=media]'),file=mediaField&&mediaField.files?mediaField.files[0]:null;
    const caption=String(fd.get('caption')||'').trim();
    if(!caption&&!file)throw new Error('Write something or attach a photo/video.');
    if(caption.length>2000)throw new Error('Community updates must be 2,000 characters or fewer.');
    let mediaUrl=null,mediaType='text';
    if(file){
      if(file.size>50*1024*1024)throw new Error('Media must be 50 MB or smaller.');
      if(!['image/jpeg','image/png','image/webp','video/mp4','video/webm'].includes(file.type))throw new Error('Use JPEG, PNG, WebP, MP4 or WebM.');
      const ext=file.type==='image/jpeg'?'jpg':file.type==='image/png'?'png':file.type==='image/webp'?'webp':file.type==='video/webm'?'webm':'mp4';
      const objectPath=state.user.id+'/'+Date.now()+'.'+ext;
      const up=await fetch(BASE+'/storage/v1/object/songa-social-media/'+objectPath,{method:'POST',headers:authHeaders({'x-upsert':'false','Content-Type':file.type}),body:file});
      if(!up.ok)throw new Error('Community media upload failed. Check the Songa social-media bucket and try again.');
      mediaUrl=BASE+'/storage/v1/object/public/songa-social-media/'+objectPath;
      mediaType=file.type.startsWith('video/')?'video':'image';
    }
    const momentType=String(fd.get('moment_type')||'travel'),postType=momentType==='stay-request'?'stay':'travel';
    const title='Jetlag update';
    const postBody={owner_id:state.user.id,title,caption,post_type:postType,moment_type:momentType,destination:String(fd.get('destination')||'').trim()||null,location_label:String(fd.get('location_label')||'').trim()||null,media_type:mediaType,media_url:mediaUrl,status:'published',visibility:'public'};
    let inserted;
    // Retry only schema-compatibility failures, removing optional metadata one field at a time.
    // Permission, auth, network and RLS errors are surfaced immediately instead of being masked.
    let candidate={...postBody};
    const optionalColumns=['location_label','destination','moment_type','media_type','media_url'];
    while(true){
      try{
        inserted=await rest('songa_social_posts','',{method:'POST',body:candidate});
        break;
      }catch(error){
        const missing=String(error.code||'')==='42703'||/PGRST204|column .* does not exist|could not find .* column/i.test(error.message||'');
        const field=optionalColumns.find(name=>Object.prototype.hasOwnProperty.call(candidate,name)&&new RegExp('\\b'+name+'\\b','i').test((error.message||'')+' '+(error.details||'')));
        if(!missing||!field)throw error;
        delete candidate[field];
        console.warn('[Jetlag] Retrying post without unsupported column:',field,error);
      }
    }
    if(inserted&&inserted[0]){announcedPostIds.add(String(inserted[0].id));upsertPublicPost(inserted[0],false);}
    state.postsLoaded=false;
    await loadPosts(true);
    await loadEngagement();render();announce({type:'post',id:inserted&&inserted[0]&&inserted[0].id,title:'Your post is live on Songa',detail:'Everyone in the public Jetlag stream can see it now.',cta:'View Jetlag'});
  }
  async function contactHome(id){
    const h=state.homes.find(x=>String(x.id)===String(id));if(!h){notify('This stay is no longer available.',true);return}
    const phone=String(h.whatsapp_number||h.contact_phone||'').replace(/\D/g,'');
    modal('<div class="sg-modal-kicker">CONTACT THE HOST</div><h2>Ask about '+esc(h.title)+'</h2><p>Send a message through Songa or contact the host directly.</p>'+(phone?'<a class="sg-primary sg-whatsapp-cta" target="_blank" rel="noopener" href="https://wa.me/'+esc(phone)+'?text='+encodeURIComponent('Hello, I found '+h.title+' on Songa. Is it available?')+'">Chat on WhatsApp ↗</a>':'')+
      '<form id="sg-enquiry-form" class="sg-form" data-id="'+esc(h.id)+'"><label>Your name<input name="name" required minlength="2" maxlength="120" value="'+esc(state.user?accountName():'')+'"></label><label>Email<input name="email" type="email" required maxlength="254" value="'+esc(state.user?.email||'')+'"></label><label>Phone (optional)<input name="phone" maxlength="30"></label><label>Message<textarea name="message" required minlength="5" maxlength="3000">Is this stay available for my dates?</textarea></label><button class="sg-primary">Send enquiry</button></form>');
  }
  async function whatsappStatus(){
    if(!state.user)return;
    try{const d=await fn(CONFIG.whatsappLinkFunction||'whatsapp-link',{action:'status'});state.whatsapp=d.connection||null;state.whatsappMessage=d.twilioConfigured?'WhatsApp alerts are available.':'WhatsApp delivery is not configured yet.'}
    catch(e){state.whatsappMessage=e.message}
    render();
  }
  function myFlightsExtras(){
    if(!state.user)return '<section class="sg-panel"><h2>My Flights</h2><p>Sign in to save flights and manage disruption alerts.</p><button class="sg-primary" data-action="login">Sign in</button></section>';
    const connected=Boolean(state.whatsapp&&state.whatsapp.status==='verified');
    return '<section class="sg-panel sg-alert-panel"><div><span>WHATSAPP FLIGHT ALERTS</span><h3>'+(connected?'WhatsApp connected':'Get disruption alerts on WhatsApp')+'</h3><p>'+(connected?'Your number is verified. Choose the updates you want.':'Verify your number to receive the disruption alerts that you enable.')+'</p></div>'+
      (connected?'<form id="sg-wa-prefs" class="sg-form"><label class="sg-check"><input type="checkbox" name="consent"'+(state.whatsapp.notificationsEnabled?' checked':'')+'> I agree to receive Songa flight notifications.</label><label class="sg-check"><input type="checkbox" name="notifyDelayChanges" checked> Delay and schedule changes</label><label class="sg-check"><input type="checkbox" name="notifyCancellationDiversion" checked> Cancellations and diversions</label><button class="sg-primary">Save alert preferences</button></form>':
      '<form id="sg-wa-start" class="sg-form"><label>WhatsApp number<input name="phone" placeholder="+2547…" required></label><button class="sg-primary">Send verification code</button></form>'+
      '<form id="sg-wa-verify" class="sg-form sg-wa-verify"><label>Phone used for verification<input name="phone" value="'+esc(state.whatsappPhone)+'" required></label><label>Verification code<input name="code" inputmode="numeric" maxlength="8" required></label><button class="sg-secondary">Verify WhatsApp</button></form>')+
      '<p class="sg-muted">'+esc(state.whatsappMessage||'Notifications require a verified number and active alert service.')+'</p></section>';
  }
  function currentBody(){
    if(state.page==='host')return hostPage();
    if(state.page==='profile')return profilePage();
    if(state.page==='home-detail')return homeDetail();
    return renderFeed()+(state.page==='my-flights'?myFlightsExtras():'');
  }
  function render(){
    if(!app)return;
    const scrollX=window.scrollX||0,scrollY=window.scrollY||0;
    app.innerHTML=shell();
    $('.sg-nav [data-page],.sg-bottom-nav [data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===state.page));
    const main=$('#sg-main');if(main)main.innerHTML=currentBody();
    activateVideos();
    if(scrollX||scrollY)window.scrollTo(scrollX,scrollY);
    if(state.page==='host'&&state.user)loadHostHomes();
    if(state.page==='my-flights'&&state.user&&!state.watches.length)loadWatches();
  }
  function updateSoundButtons(){
    Array.from(document.querySelectorAll('.sg-sound-toggle')).forEach(b=>{
      b.textContent=state.soundEnabled?'♫ Sound on':'♫ Tap for sound';
      b.setAttribute('aria-pressed',String(state.soundEnabled));
      b.setAttribute('aria-label',state.soundEnabled?'Mute video sound':'Enable video sound');
    });
  }
  function fallBackToMuted(vids){
    state.soundEnabled=false;
    try{localStorage.setItem('songa-sound-enabled','false')}catch{}
    vids.forEach(v=>{v.muted=true});
    updateSoundButtons();
  }
  function activateVideos(){
    const vids=Array.from(document.querySelectorAll('.sg-video'));
    if(state.mediaObserver)state.mediaObserver.disconnect();
    if(!vids.length)return;
    vids.forEach(v=>{v.muted=!state.soundEnabled;v.playsInline=true;v.preload='none';});
    const loadVideo=v=>{
      if(v.dataset.loaded==='true'||!v.dataset.src)return;
      v.src=v.dataset.src;v.dataset.loaded='true';v.load();
    };
    let activeVideo=null;
    const attemptPlay=v=>{
      loadVideo(v);
      const p=v.play();
      if(p&&p.catch)p.catch(()=>{if(state.soundEnabled)fallBackToMuted(vids);});
    };
    if('IntersectionObserver'in window){
      state.mediaObserver=new IntersectionObserver(entries=>{
        entries.forEach(entry=>{
          const v=entry.target;
          if(entry.isIntersecting){
            loadVideo(v);
            if(entry.intersectionRatio>=.35){
              if(activeVideo&&activeVideo!==v)activeVideo.pause();
              activeVideo=v;v.muted=!state.soundEnabled;attemptPlay(v);
              // Start loading one upcoming card while the current clip is playing.
              const currentCard=v.closest('[data-video-card]');
              const nextVideo=currentCard?.nextElementSibling?.querySelector('.sg-video');
              if(nextVideo&&nextVideo.dataset.loaded!=='true'){
                nextVideo.preload='auto';
                loadVideo(nextVideo);
              }
            }else v.pause();
          }else{
            v.pause();
            if(activeVideo===v)activeVideo=null;
            if(v.dataset.loaded==='true'){
              v.removeAttribute('src');delete v.dataset.loaded;v.load();
            }
          }
        });
      },{rootMargin:'100% 0px',threshold:[0,.35,.6]});
      vids.forEach(v=>state.mediaObserver.observe(v));
    }else{
      const first=vids[0];if(first)attemptPlay(first);
    }
    updateSoundButtons();
  }
  async function submitAuth(form){
    const fd=new FormData(form),email=String(fd.get('email')||'').trim(),password=String(fd.get('password')||'');
    const mode=state.loginMode;
    const authRedirect=state.page==='host'?'https://songa.co.ke/host':APP_REDIRECT_URL;
    const data=await auth(mode==='signup'?'signup?redirect_to='+encodeURIComponent(authRedirect): 'token?grant_type=password',{email:email,password:password});
    if(!data.access_token){const m=$('#sg-auth-message')||$('#sg-host-auth-message');if(m)m.textContent='Account created. Check your email to confirm, then sign in to continue your host setup.';return}
    state.user=data.user||state.session?.user||null;
    if(!state.user)await loadUser();
    if(!state.user&&state.session?.user)state.user=state.session.user;
    if(!state.user&&state.session?.access_token){
      const recoveredResponse=await fetch(BASE+'/auth/v1/user',{headers:{apikey:ANON,Authorization:'Bearer '+state.session.access_token}});
      const recovered=await recoveredResponse.json().catch(()=>null);
      if(recoveredResponse.ok&&recovered?.id)state.user=recovered;
    }
    if(!state.user)throw new Error('Sign-in was not confirmed. Please try again.');
    state.homeAirport=String(state.user.user_metadata?.home_airport||state.homeAirport||'').toUpperCase();
    if(state.homeAirport)localStorage.setItem('songa-home-airport',state.homeAirport);
    // Update the header immediately after authentication; profile and feed requests must not
    // keep the old Sign in button visible while slower account data loads.
    $('#sg-modal').innerHTML='';
    notify('Welcome to Songa, '+accountName()+'.');
    render();
    await Promise.allSettled([loadWatches(),loadHomes(true),loadHostHomes(),loadEngagement()]);
    render();
  }
  async function submitWhatsApp(form){
    const fd=new FormData(form);
    if(form.id==='sg-wa-start'){
      state.whatsappPhone=String(fd.get('phone')||'').trim();
      const data=await fn(CONFIG.whatsappLinkFunction||'whatsapp-link',{action:'start',phone:state.whatsappPhone});
      state.whatsappMessage=data.message||'Verification requested.';
    }else if(form.id==='sg-wa-verify'){
      state.whatsappPhone=String(fd.get('phone')||state.whatsappPhone).trim();
      const data=await fn(CONFIG.whatsappLinkFunction||'whatsapp-link',{action:'verify',phone:state.whatsappPhone,code:String(fd.get('code')||'').trim()});
      state.whatsapp=data.connection||state.whatsapp;state.whatsappMessage=data.message||'WhatsApp verified.';
    }else{
      await fn(CONFIG.whatsappLinkFunction||'whatsapp-link',{action:'preferences',consent:fd.get('consent')==='on',preferences:{notifyDelayChanges:fd.get('notifyDelayChanges')==='on',notifyCancellationDiversion:fd.get('notifyCancellationDiversion')==='on'}});
      state.whatsappMessage='WhatsApp alert preferences saved.';
    }
    await whatsappStatus();notify(state.whatsappMessage||'WhatsApp updated.');render();
  }
  async function handleClick(e){
    if(e.target.classList?.contains('sg-flight-search-backdrop')){state.flightSearchOpen=false;const box=$('#sg-flight-results');if(box)box.innerHTML='';return;}
    // Close a modal only when the backdrop itself is clicked. Clicks inside it must reach delegated controls.
    if(e.target.classList?.contains('sg-modal-backdrop')){$('#sg-modal').innerHTML='';return;}
    const nav=e.target.closest('[data-page]');if(nav){e.preventDefault();const p=nav.dataset.page;navigate(p,nav.dataset.path);return}
    const route=e.target.closest('[data-route]');if(route){e.preventDefault();const path=route.dataset.route;if(path==='/community'||path==='/jetlag')navigate('live','/jetlag');else if(path==='/homes')navigate('homes',path);else if(path.startsWith('/homes/')){const slug=decodeURIComponent(path.split('/').pop());state.selectedHome=state.homes.find(h=>String(h.id)===slug||String(h.slug)===slug)||null;navigate('home-detail',path)}else if(path==='/host')navigate('host',path);else if(path==='/flights'||path.startsWith('/flights/'))navigate('flights',path);else if(path==='/my-flights'||path==='/my-journeys')navigate('my-flights','/my-flights');else navigate('live',path);return}
    const action=e.target.closest('[data-action]');if(!action)return;
    const kind=action.dataset.action;
    try{
      if(kind==='login')loginModal();
      else if(kind==='host-signup'){state.loginMode='signup';modal('<div class="sg-modal-kicker">BECOME A SONGA HOST</div><h2>Create your host account.</h2><p>Use your email and a password to get started.</p>'+authConfigNotice()+'<form id="sg-auth-form" class="sg-form"><label>Email<input name="email" type="email" autocomplete="email" required></label><label>Password<input name="password" type="password" autocomplete="new-password" minlength="8" required></label><button class="sg-primary" type="submit">Create host account</button><p id="sg-auth-message" class="sg-form-message" aria-live="polite"></p></form><button class="sg-google-button" type="button" data-action="google-auth">Continue with Google</button><button class="sg-link-button" type="button" data-action="login">Already registered? Sign in</button>');}
      else if(kind==='google-auth')await startGoogleOAuth();
      else if(kind==='toggle-sound'){
        state.soundEnabled=!state.soundEnabled;
        try{localStorage.setItem('songa-sound-enabled',String(state.soundEnabled))}catch{}
        const vids=Array.from(document.querySelectorAll('.sg-video'));
        vids.forEach(v=>{v.muted=!state.soundEnabled;if(state.soundEnabled)v.volume=1;});
        updateSoundButtons();
        const active=vids.find(v=>{const r=v.getBoundingClientRect();return r.top<window.innerHeight&&r.bottom>0;});
        if(active&&state.soundEnabled){
          active.muted=false;
          const p=active.play();
          if(p&&p.catch)p.catch(()=>{fallBackToMuted(vids);notify('Your browser blocked automatic sound. Tap the sound control again after the video is visible.',true);});
        }else if(active){active.pause();active.play().catch(()=>{});}
      }
      else if(kind==='load-more-feed'){state.feedLimit=Math.min((Number(state.feedLimit)||12)+12,120);render();}
      else if(kind==='clear-ai'){state.aiQuery='';state.aiAnswer='';state.aiError='';state.aiProvider='';state.aiModel='';render();}
      else if(kind==='profile')navigate('profile','/profile');
      else if(kind==='quick-flight'){
        const input=$('#sg-search-input');if(input){input.placeholder='Enter a flight number, e.g. KQ100';input.focus();}
        notify('Search live flight status, delays and timings above.');
      }
      else if(kind==='quick-stay'){
        navigate('homes','/homes');
        const input=$('#sg-search-input');if(input){input.placeholder='Find a stay by destination or area';input.focus();}
      }
      else if(kind==='quick-planb'){
        const raw=String(CONFIG.planBHomesUrl||'').trim(),partner=raw?safeUrl(raw):'#';
        if(partner!=='#')window.open(partner,'_blank','noopener,noreferrer');
        else{navigate('homes','/homes');notify('Explore SongaHomes. The Plan B partner link is not configured yet.',true);}
      }
      else if(kind==='quick-compensation'){
        const raw=String(CONFIG.airhelpUrl||'').trim(),partner=raw?safeUrl(raw):'#';
        if(partner!=='#')window.open(partner,'_blank','noopener,noreferrer');
        else{
          if(READY)await askSongaAI('What compensation, refunds or practical assistance may be available for a delayed or cancelled flight, and what flight and journey details do you need to assess the situation?');
          else{const input=$('#sg-search-input');if(input){input.placeholder='Enter your delayed flight, e.g. KQ100';input.focus();}notify('Enter your delayed flight above to review its disruption status.');}
        }
      }
      else if(kind==='ticker-open'){
        const type=action.dataset.type,id=action.dataset.id,target=action.dataset.target,flight=action.dataset.flight;
        if(type==='home'){
          const h=state.homes.find(x=>String(x.id)===String(id)||String(x.slug)===String(target));
          if(h){state.selectedHome=h;state.page='home-detail';state.route='/homes/'+encodeURIComponent(h.slug||h.id);history.pushState({},'',state.route);render();}
          else navigate('homes','/homes');
        }else if(type==='flight'){if(flight)searchFlight(flight);else navigate('flights','/flights');}
        else if(type==='post')navigate('live','/jetlag');
        else if(type==='destination'){state.homeQuery=target||'';navigate('homes','/homes');}
        else navigate('homes','/homes');
      }
      else if(kind==='post')postModal();
      else if(kind==='jetlag')await openJetlag();
      else if(kind==='post-location'){
        const field=action.closest('form')?.querySelector('[name=location_label]');
        if(!field)throw new Error('Post location field is unavailable.');
        if(!navigator.geolocation)throw new Error('Location is not supported by this browser.');
        action.disabled=true;action.textContent='Finding location…';
        navigator.geolocation.getCurrentPosition(pos=>{
          const lat=Number(pos.coords.latitude).toFixed(2),lon=Number(pos.coords.longitude).toFixed(2);
          field.value='Near '+lat+', '+lon+' (approx.)';action.disabled=false;action.textContent='⌖ Location added';
        },err=>{action.disabled=false;action.textContent='⌖ Use my location';notify(err.code===1?'Location permission was not granted. You can enter a place manually.':'Could not get your location. Enter a place manually.',true);},{enableHighAccuracy:false,timeout:10000,maximumAge:300000});
      }
      else if(kind==='close-modal')$('#sg-modal').innerHTML='';
      else if(kind==='close-flight-results'){state.flightSearchOpen=false;const box=$('#sg-flight-results');if(box)box.innerHTML='';}
      else if(kind==='watch-search-flight'){
        const f=state.searchFlights[Number(action.dataset.index)];
        if(!f)throw new Error('This flight result is no longer available. Search again.');
        if(!state.user){loginModal();notify('Sign in to add this flight to Flight Watch.');return;}
        await addWatch(f);render();
      }
      else if(kind==='toggle-auth'){state.loginMode=state.loginMode==='signin'?'signup':'signin';modal('<div class="sg-modal-kicker">YOUR SONGA ACCOUNT</div><h2>'+(state.loginMode==='signup'?'Create your account.':'Welcome back.')+'</h2>'+authConfigNotice()+'<form id="sg-auth-form" class="sg-form"><label>Email<input name="email" type="email" autocomplete="email" required></label><label>Password<input name="password" type="password" autocomplete="new-password" minlength="6" required></label><button class="sg-primary" type="submit">'+(state.loginMode==='signup'?'Create account':'Sign in')+'</button><p id="sg-auth-message" class="sg-form-message" aria-live="polite"></p></form><div class="sg-auth-divider"><span>OR</span></div><button class="sg-google-button" type="button" data-action="google-auth">Continue with Google</button><button class="sg-link-button" type="button" data-action="toggle-auth">'+(state.loginMode==='signup'?'Already have an account? Sign in':'Create an account instead')+'</button>')}
      else if(kind==='logout'){if(READY&&state.session)await fetch(BASE+'/auth/v1/logout',{method:'POST',headers:{apikey:ANON,Authorization:'Bearer '+state.session.access_token}});state.session=null;state.user=null;localStorage.removeItem(SESSION_KEY);navigate('live','/');notify('Signed out.')}
      else if(kind==='watch'){const f=state.searchFlights.concat(state.liveFlights,state.watches).find(x=>String(x.id)===String(action.dataset.id));if(f)await addWatch(f)}
      else if(kind==='contact-home')await contactHome(action.dataset.id);
      else if(kind==='edit-home')openEditHome(action.dataset.id);
      else if(kind==='approve-home')await approveHome(action.dataset.id);
      else if(kind==='back-homes')navigate('homes','/homes');
      else if(kind==='share'){const text=action.dataset.title||'Songa travel moment';if(navigator.share)await navigator.share({title:'Songa',text:text,url:location.href});else{await navigator.clipboard.writeText(location.href);notify('Link copied.')}}
      else if(kind==='like')await toggleLike(action.dataset.mediaKey);
      else if(kind==='comment')await openComments(action.dataset.mediaKey);
      else if(kind==='repost')await repostMedia(action.dataset.mediaKey);
      else if(kind==='flight-watch'){
        const id=action.dataset.flightId,f=state.searchFlights.concat(state.liveFlights,state.watches).find(x=>String(x.id)===String(id));
        if(f)await addWatch(f);else{navigate('my-flights','/my-flights');notify('Search a flight number first, then add it to My Flights.')}
      }
      else if(kind==='flight-search'){const input=$('#sg-search-input');if(input){input.focus();input.placeholder='Try KQ100 or departures from LHR'}}
      else if(kind==='retry-live')await loadLive(true);
      else if(kind==='retry-jetlag'){await loadPosts(true);render();}
      else if(kind==='retry-flight-search'){if(state.flightQuery)await searchFlight(state.flightQuery)}
      else if(kind==='retry-video'){const v=action.closest('.sg-card')&&$('.sg-video',action.closest('.sg-card'));if(v)v.play().catch(()=>{})}
    }catch(err){const message=$('#sg-auth-message');if(message)message.textContent=err.message||'Sign-in could not be completed.';notify(err.message||'That action could not be completed.',true)}
  }
  async function handleSubmit(e){
    const f=e.target;
    try{
      if(f.id==='sg-search-form'){e.preventDefault();await handleSearch(new FormData(f).get('query'))}
      else if(f.id==='sg-auth-form'||f.id==='sg-host-auth-form'){e.preventDefault();await submitAuth(f)}
      else if(f.id==='sg-comment-form'){e.preventDefault();await submitComment(f)}
      else if(f.id==='sg-preferences-form'){e.preventDefault();await savePreferences(f)}
      else if(f.id==='sg-host-profile-form'){e.preventDefault();const btn=$('button[type=submit]',f);if(btn)btn.disabled=true;await saveHostProfile(f)}
      else if(f.id==='sg-host-form'){e.preventDefault();const btn=$('button[type=submit]',f);if(btn)btn.disabled=true;await submitHost(f)}
      else if(f.id==='sg-edit-home-form'){e.preventDefault();await updateHostHome(f)}
      else if((f.id==='sg-post-form'||f.id==='sg-community-form')){e.preventDefault();const btn=$('button[type=submit]',f);if(btn)btn.disabled=true;await createSocialPost(f);if(f.id==='sg-post-form')$('#sg-modal').innerHTML=''}
      else if(f.id==='sg-wa-start'||f.id==='sg-wa-verify'||f.id==='sg-wa-prefs'){e.preventDefault();await submitWhatsApp(f)}
      else if(f.id==='sg-enquiry-form'){
        e.preventDefault();
        const fd=new FormData(f);await rest('songa_home_enquiries','',{method:'POST',body:{property_id:f.dataset.id,user_id:state.user?.id||null,sender_name:String(fd.get('name')||''),sender_email:String(fd.get('email')||''),sender_phone:String(fd.get('phone')||''),message:String(fd.get('message')||''),enquiry_source:'songa-homes'}});
        $('#sg-modal').innerHTML='';notify('Your enquiry has been sent to the host.');
      }
    }catch(err){notify(err.message||'That action could not be completed.',true);const m=$('#sg-auth-message')||$('#sg-post-message')||$('#sg-host-msg')||$('#sg-host-profile-msg');if(m)m.textContent=err.message||'That action could not be completed.'}
    finally{const b=f.querySelector('button[type=submit]');if(b)b.disabled=false}
  }
  async function updateHostEnquiryStatus(id,status){
    if(!['new','contacted','qualified','closed'].includes(status))throw new Error('Invalid enquiry status.');
    await rest('songa_home_enquiries','id=eq.'+encodeURIComponent(id),{method:'PATCH',body:{status}});
    const item=state.hostEnquiries.find(x=>String(x.id)===String(id));if(item)item.status=status;
    notify('Enquiry status updated.');
  }
  document.addEventListener('change',e=>{
    const sel=e.target.closest('[data-enquiry-status]');if(!sel)return;
    updateHostEnquiryStatus(sel.dataset.enquiryStatus,sel.value).catch(err=>notify(err.message||'Could not update enquiry.',true));
  });
  async function savePreferences(form){
    if(!state.user||!state.session?.access_token)throw new Error('Sign in to save your travel preferences.');
    const airport=String(new FormData(form).get('home_airport')||'').trim().toUpperCase();
    if(airport&&!/^[A-Z]{3,4}$/.test(airport))throw new Error('Enter a valid 3- or 4-letter airport code.');
    const meta=Object.assign({},state.user.user_metadata||{});
    if(airport)meta.home_airport=airport;else delete meta.home_airport;
    const r=await fetch(BASE+'/auth/v1/user',{method:'PUT',headers:{apikey:ANON,Authorization:'Bearer '+state.session.access_token,'Content-Type':'application/json'},body:JSON.stringify({data:meta})});
    const data=await r.json().catch(()=>null);
    if(!r.ok)throw new Error(data&&(data.msg||data.message)||'Travel preferences could not be saved.');
    state.user=data;state.homeAirport=airport;
    if(airport)localStorage.setItem('songa-home-airport',airport);else localStorage.removeItem('songa-home-airport');
    await loadLive(true);notify(airport?'Your live feed is now tuned to '+airport+'.':'Home airport preference cleared.');render();
  }
  function mediaSourceForKey(key){
    if(key.startsWith('video:')){
      const token=key.slice(6),v=state.videos.find(x=>String(x.name||x.url)===token||x.url===token);
      return v?{title:friendlyMediaTitle(v),url:v.url,media_type:'video',post_type:v.category==='home'?'stay':'travel'}:null;
    }
    if(key.startsWith('post:')){
      const id=key.slice(5),p=state.posts.find(x=>String(x.id)===id);
      return p?{title:p.title,url:p.media_url,caption:p.caption,media_type:p.media_type,post_type:p.post_type}:null;
    }
    if(key.startsWith('home:')){
      const id=key.slice(5),h=state.homes.find(x=>String(x.id)===id),url=h&&mediaForHome(h);
      return h?{title:h.title||'SongaHomes stay',url:url||null,caption:[h.title,h.city,h.description].filter(Boolean).join(' · '),media_type:url?mediaType(url):'text',post_type:'stay'}:null;
    }
    if(key.startsWith('flight:')){
      const id=key.slice(7),f=state.searchFlights.concat(state.liveFlights,state.watches).find(x=>String(x.id)===id);
      const v=state.videos.find(x=>x.category==='flight')||state.videos[0];
      return f&&v?{title:(f.flightNumber||'Flight')+' · '+f.origin.code+' → '+f.destination.code,url:v.url,media_type:'video',post_type:'travel'}:null;
    }
    return null;
  }
  async function toggleLike(key){
    if(!state.user){loginModal();notify('Sign in to like a moment.');return}
    const liked=state.likedKeys.includes(key),current=engagementFor(key);
    if(liked){
      await rest('songa_social_likes','media_key=eq.'+encodeURIComponent(key),{method:'DELETE',prefer:'return=minimal'});
      state.likedKeys=state.likedKeys.filter(x=>x!==key);
      state.engagement[key]=Object.assign({},current,{likes:Math.max(0,current.likes-1)});
    }else{
      await rest('songa_social_likes','',{method:'POST',body:{media_key:key,user_id:state.user.id}});
      state.likedKeys.push(key);
      state.engagement[key]=Object.assign({},current,{likes:current.likes+1});
      await recordJetlag(key,'like');
    }
    render();
  }
  async function recordJetlag(key,type){
    if(!state.user||!String(key).startsWith('post:'))return;
    try{await api(BASE+'/rest/v1/rpc/songa_record_jetlag_activity',{method:'POST',body:JSON.stringify({p_media_key:key,p_activity_type:type,p_actor_name:accountName()})});}
    catch(e){console.warn('Jetlag activity could not be recorded:',e.message||e);}
  }
  async function openJetlag(){
    if(!state.user){loginModal();return}
    const rows=await rest('songa_jetlag_activity','select=id,actor_name,activity_type,media_key,created_at,read_at&order=created_at.desc&limit=50');
    const items=rows.length?rows.map(x=>'<article class="sg-jetlag-item"><span class="sg-jetlag-glyph">✦</span><div><b>'+esc(x.actor_name||'A traveller')+'</b> '+esc(x.activity_type==='like'?'liked':x.activity_type==='comment'?'commented on':'reposted')+' your moment.<small>'+esc(when(x.created_at))+'</small></div></article>').join(''):'<p class="sg-muted">Your travel conversations will show up here when someone interacts with your posts.</p>';
    const unread=rows.filter(x=>!x.read_at).map(x=>x.id);
    if(unread.length)await rest('songa_jetlag_activity','id=in.('+unread.join(',')+')',{method:'PATCH',body:{read_at:new Date().toISOString()},prefer:'return=minimal'});
    state.jetlagUnread=0;
    modal('<div class="sg-modal-kicker">SONGA SOCIAL SIGNALS</div><h2>Jetlag ✦</h2><p>See who is interacting with your travel moments.</p><div class="sg-jetlag-list">'+items+'</div>');
    renderJetlagBadge();
  }
  function renderJetlagBadge(){
    const b=document.querySelector('.sg-jetlag-button');if(b)b.innerHTML='✦ Jetlag'+(state.jetlagUnread?'<b>'+state.jetlagUnread+'</b>':'');
  }
  async function loadJetlag(){
    if(!state.user)return;
    try{const rows=await rest('songa_jetlag_activity','select=id&read_at=is.null&limit=50');state.jetlagUnread=rows.length;renderJetlagBadge();}
    catch{state.jetlagUnread=0;}
  }
  async function openComments(key){
    const rows=await rest('songa_social_comments_public','select=id,author_name,body,created_at&media_key=eq.'+encodeURIComponent(key)+'&order=created_at.desc&limit=40');
    const list=rows.length?rows.map(c=>'<article class="sg-comment"><b>'+esc(c.author_name||'Traveller')+'</b><p>'+esc(c.body)+'</p><time>'+esc(when(c.created_at))+'</time></article>').join(''):'<p class="sg-muted">No comments yet. Start the conversation.</p>';
    const form=state.user?'<form id="sg-comment-form" class="sg-form" data-media-key="'+esc(key)+'"><label>Add a comment<textarea name="body" required maxlength="800" placeholder="Share a helpful reply…"></textarea></label><button class="sg-primary">Comment</button></form>':'<button class="sg-primary" data-action="login">Sign in to comment</button>';
    modal('<div class="sg-modal-kicker">TRAVELLER CONVERSATION</div><h2>Comments</h2><div class="sg-comment-list">'+list+'</div>'+form);
  }
  async function submitComment(form){
    if(!state.user)throw new Error('Sign in to comment.');
    const body=String(new FormData(form).get('body')||'').trim();
    if(!body)throw new Error('Write a comment first.');
    await rest('songa_social_comments','',{method:'POST',body:{media_key:form.dataset.mediaKey,user_id:state.user.id,author_name:accountName(),body:body,status:'published'}});
    await recordJetlag(form.dataset.mediaKey,'comment');
    await loadEngagement();await openComments(form.dataset.mediaKey);notify('Comment posted.');
  }
  async function repostMedia(key){
    if(!state.user){loginModal();notify('Sign in to repost a moment.');return}
    const source=mediaSourceForKey(key);if(!source)throw new Error('This moment is not available to repost.');
    const textOnly=source.media_type==='text'||!source.url;
    const mediaUrl=textOnly?null:new URL(source.url,location.origin).href;
    const caption=textOnly?'Reposted by '+accountName()+': '+String(source.caption||source.title||'Travel update'):'Reposted by '+accountName()+'.';
    await rest('songa_social_posts','',{method:'POST',body:{owner_id:state.user.id,title:'Reposted: '+String(source.title||'Travel moment').slice(0,105),caption:caption.slice(0,2000),post_type:source.post_type||'travel',moment_type:'repost',media_type:textOnly?'text':(source.media_type||'video'),media_url:mediaUrl,repost_of_media_key:key,status:'published',visibility:'public'}});
    await rest('songa_social_reposts','on_conflict=media_key,user_id',{method:'POST',body:{media_key:key,user_id:state.user.id},prefer:'resolution=ignore-duplicates,return=minimal'});
    await recordJetlag(key,'repost');
    await loadPosts(true);await loadEngagement();render();notify('Reposted to the Songa community.');
  }
  function handlePop(){state.feedLimit=12;state.route=location.pathname;state.page=pageFromPath(state.route);if(state.page==='homes')loadHomes(true);if(state.page==='community'||state.page==='live')Promise.allSettled([loadHomes(true),loadPosts(true)]).then(()=>render());if(state.page==='my-flights')loadWatches();if(state.page==='flights'||state.page==='live')loadLive();render()}
  async function init(){
    if(!app)return;
    app.innerHTML='<div class="sg-boot"><div class="sg-boot-plane"><img src="/songa-logo.svg" alt="Songa aeroplane"></div><b>songa<span>.</span></b><i>Getting your journey ready…</i></div>';
    let oauthNotice='';
    try{await completeGoogleOAuth();}catch(e){oauthNotice=e.message||'Google sign-in could not be completed.';}
    await Promise.all([loadVideos(),loadHomes(),loadPosts()]);
    await loadUser();
    if(state.user)await Promise.all([loadWatches(),loadHostHomes(),loadJetlag()]);
    state.page=pageFromPath(location.pathname);
    if(state.page==='home-detail')state.selectedHome=state.homes.find(h=>String(h.id)===decodeURIComponent(location.pathname.split('/').pop())||String(h.slug)===decodeURIComponent(location.pathname.split('/').pop()))||null;
    render();
    await loadAnnouncements();
    startRealtime();
    if(!flightPollTimer)flightPollTimer=setInterval(()=>{if(!document.hidden&&state.homeAirport)loadLive(true);},240000);
    if(oauthNotice)notify(oauthNotice,true);
    if(state.page==='live'||state.page==='flights')loadLive();
    await loadEngagement();
    if(state.user)whatsappStatus();
  }
  document.addEventListener('click',handleClick);
  document.addEventListener('input',e=>{if(e.target.matches('#sg-community-form textarea[name=caption]')){const count=$('#sg-composer-count');if(count)count.textContent=e.target.value.length.toLocaleString()+' / 2,000';}});
  document.addEventListener('change',e=>{if(e.target.matches('#sg-community-form input[name=media]')){const file=e.target.files&&e.target.files[0],preview=$('#sg-composer-preview');if(preview){preview.hidden=!file;preview.textContent=file?file.name+' · '+(file.size/1024/1024).toFixed(1)+' MB':'';}}});
  document.addEventListener('submit',handleSubmit);
  window.addEventListener('popstate',handlePop);
  init();
})();