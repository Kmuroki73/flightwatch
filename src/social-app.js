/* Songa 5.0 — one video-first social travel app. Keeps the existing Songa Supabase project and Edge Functions. */
(() => {
  'use strict';
  const $ = (q, root=document) => root.querySelector(q);
  const $$ = (q, root=document) => [...root.querySelectorAll(q)];
  const CONFIG = Object.assign({
    supabaseUrl:'', supabaseAnonKey:'', flightAlertFunction:'flight-alert-register',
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

  const SONGA_2027_PRINTS_KEY='songa-2027-prints-v1';
  const SONGA_2027_WELCOME_KEY='songa-2027-welcome-seen-v2';
  const SONGA_2027_CITIES=[
    {id:'kiritimati',name:'Kiritimati',zone:'Pacific/Kiritimati',country:'Kiribati',x:46,y:188},
    {id:'auckland',name:'Auckland',zone:'Pacific/Auckland',country:'New Zealand',x:708,y:268},
    {id:'sydney',name:'Sydney',zone:'Australia/Sydney',country:'Australia',x:663,y:264},
    {id:'tokyo',name:'Tokyo',zone:'Asia/Tokyo',country:'Japan',x:638,y:112},
    {id:'singapore',name:'Singapore',zone:'Asia/Singapore',country:'Singapore',x:566,y:220},
    {id:'bangkok',name:'Bangkok',zone:'Asia/Bangkok',country:'Thailand',x:548,y:187},
    {id:'dubai',name:'Dubai',zone:'Asia/Dubai',country:'UAE',x:470,y:174},
    {id:'nairobi',name:'Nairobi',zone:'Africa/Nairobi',country:'Kenya',x:434,y:175},
    {id:'cairo',name:'Cairo',zone:'Africa/Cairo',country:'Egypt',x:422,y:130},
    {id:'paris',name:'Paris',zone:'Europe/Paris',country:'France',x:364,y:103},
    {id:'london',name:'London',zone:'Europe/London',country:'United Kingdom',x:360,y:94},
    {id:'new-york',name:'New York',zone:'America/New_York',country:'USA',x:212,y:111},
    {id:'los-angeles',name:'Los Angeles',zone:'America/Los_Angeles',country:'USA',x:124,y:117},
    {id:'honolulu',name:'Honolulu',zone:'Pacific/Honolulu',country:'USA',x:46,y:145}
  ];
  let songa2027ClockTimer=null;
  const SONGA_2027_FORMATTERS={zoned:new Map(),time:new Map(),date:new Map()};
  const SONGA_2027_STORIES={
    'kiritimati':{headline:'The first light of 2027',story:'Our Pacific postcard begins beneath a wide, quiet sky. A new year arrives with the ocean stretching towards every journey still waiting to happen.'},
    'auckland':{headline:'Auckland opens the year',story:'Harbour reflections and the outline of the Sky Tower frame a fresh chapter. The first pages of 2027 are being written across Aotearoa.'},
    'sydney':{headline:'A new chapter over Sydney Harbour',story:'The harbour, its bridge and the Opera House make a familiar silhouette for a brand-new beginning. The world is waking up to 2027.'},
    'tokyo':{headline:'Tokyo welcomes the new year',story:'From the city streets to the first quiet moments of morning, Tokyo turns the page with a thousand journeys ready to begin.'},
    'singapore':{headline:'A fresh year by Marina Bay',story:'The waterfront lights become a postcard for new plans, long-haul connections and the places waiting beyond the skyline.'},
    'bangkok':{headline:'Bangkok begins again',story:'Along the Chao Phraya, the city starts another chapter. New routes, new tastes and new discoveries are waiting in 2027.'},
    'dubai':{headline:'A bright beginning in Dubai',story:'The city skyline becomes a marker for big ideas and even bigger journeys. 2027 is now on the map in the Gulf.'},
    'nairobi':{headline:'Nairobi is in 2027',story:'From the city skyline to the roads leading out towards the wild, Nairobi welcomes a year made for discovery, connection and new horizons.'},
    'cairo':{headline:'A new year beside the Nile',story:'Cairo turns the page with the Nile flowing through a city of history, movement and stories that keep travelling.'},
    'paris':{headline:'Paris turns the page',story:'Our Paris postcard follows the Seine beneath familiar city lights, with the Eiffel Tower on the horizon and a whole year of journeys ahead.'},
    'london':{headline:'London welcomes 2027',story:'The Thames winds past the familiar London skyline as a fresh chapter begins. Somewhere, the next great journey is already taking shape.'},
    'new-york':{headline:'A new year in New York',story:'The city that never sleeps turns another page. From bright avenues to quiet first mornings, 2027 arrives with possibility in every direction.'},
    'los-angeles':{headline:'First light over Los Angeles',story:'Our West Coast postcard looks towards the Pacific horizon. A fresh year, a long coastline and a thousand ways to get moving.'},
    'honolulu':{headline:'2027 reaches Honolulu',story:'A new chapter opens beside the Pacific, where the morning light meets the shoreline and the year begins with room to wander.'}
  };
  const SONGA_2027_SAVED_STORIES_KEY='songa-2027-community-stories-v1';
  let songa2027SoundEnabled=(()=>{try{return localStorage.getItem('songa-2027-fireworks-sound-v2')!=='false'}catch{return true}})();
  let songa2027SoundContext=null,songa2027SoundBuffer=null,songa2027SoundUnlocked=false,songa2027SoundTimeout=null;


  const PUBLIC_INFO={"/carpool":{"heading":"Share the road.","body":"Songa Carpool is a planned travel service. Booking and matching are not enabled until the service is connected.","links":[["/flights/search","Search flights"],["/homes","Explore stays"]]},"/cargo":{"heading":"Move what matters.","body":"Songa Cargo is a planned travel service. Shipment booking and tracking are not enabled until the service is connected.","links":[["/flights/search","Search flights"],["/homes","Explore stays"]]},"/disruptions":{"heading":"When plans change, get clarity.","body":"Songa helps travellers understand available flight status information and find relevant assistance. Flight status is not a guarantee, and legal eligibility or compensation outcomes are not determined by Songa.","links":[["/flights/search","Search a flight"],["/services","Travel assistance"],["/ai","Ask Songa AI"]]},"/ai":{"heading":"A clearer next move for your journey.","body":"Ask Songa about flight status, travel planning, accommodation discovery and practical next steps. Answers depend on configured AI services and available verified data.","links":[["/flights/search","Flight search"],["/homes","Find a stay"],["/services","Travel services"]]},"/services":{"heading":"Helpful services for the moments around your flight.","body":"Explore travel assistance, accommodation discovery and approved partner services. Affiliate relationships are labelled, and referral clicks are not confirmed bookings or revenue.","links":[["/disruptions","Flight disruption information"],["/homes","SongaHomes"],["/flights/search","Flight search"]]},"/connect":{"heading":"A better arrival for every guest.","body":"Songa Connect is the partner layer for property hosts, accommodation providers and transfer businesses. Contact Songa to discuss a listing or a partner pilot.","links":[["/host","Host Studio"],["/homes","SongaHomes"],["mailto:partners@songa.co.ke","Contact Songa partnerships"]]},"/about":{"heading":"The journey is more than the flight.","body":"Songa brings together flight status information, travel guidance and accommodation discovery. The product is designed for travellers in Kenya and international markets, with free property listings during launch.","links":[["/flights/search","Flight intelligence"],["/homes","SongaHomes"],["/host","List a property"]]},"/privacy":{"heading":"Your journey information remains yours.","body":"Songa uses account details, saved flights, travel preferences, property listings and enquiries to provide the services requested. Personal itineraries are not sold to advertisers. Essential storage supports requested services. If you allow analytics, Songa can store campaign labels and measure partner clicks. If you allow travel partner tracking, Travelpayouts Drive and affiliate links may be used. You can change your choices with Cookie settings in the footer. Partner sites have their own privacy notices. Contact privacy@songa.co.ke for privacy requests.","links":[["/about","About Songa"],["/homes","SongaHomes"],["/account","Account"]]},"/terms":{"heading":"Using Songa.","body":"Songa provides flight information from configured third-party providers and property details supplied by hosts or approved partners. Songa does not guarantee flight operations, property availability, pricing or booking outcomes. Confirm important details with airlines, hosts and booking partners.","links":[["/privacy","Privacy"],["/flights/search","Flight search"],["/homes","SongaHomes"]]}};
  function cleanPagePath(path){return String(path||'/').split('?')[0].replace(/\/+$/,'')||'/';}
  function publicInfoPage(path){return PUBLIC_INFO[cleanPagePath(path)]||null;}
  const state = {
    page: pageFromPath(location.pathname), route:cleanPagePath(location.pathname), session:getSession(), user:null,
    videos:[], homes:[], posts:[], hostHomes:[], hostEnquiries:[], hostConversations:[], guestConversations:[], guestBookingRequests:[], hostBookingMonth:'', guestConversationPreviews:{}, hostHomesLoaded:false, pendingHomes:[], isHomesAdmin:false, watches:[], liveFlights:[], searchFlights:[], reviewStats:{},
    flightQuery:'', homeQuery:'', homeBudget:null, homeCurrency:'USD', homeGuests:null,
    loading:false, notice:'', error:'', whatsapp:null, whatsappMessage:'', whatsappPhone:'', watchesLoaded:false, loginMode:'signin', soundEnabled:(()=>{try{return localStorage.getItem('songa-sound-enabled')==='true'}catch{return false}})(), flightSearchOpen:false,
    aiMessages:[], aiQuery:'', aiAnswer:'', aiProvider:'', aiModel:'', aiBusy:false, aiError:'',
    selectedHome:null, mediaObserver:null, liveLoaded:false, homesLoaded:false, postsLoaded:false,
    homeAirport:localStorage.getItem('songa-home-airport')||'', liveError:'', flightSearchError:'', engagement:{}, likedKeys:[], engagementError:'', postsError:'', jetlagUnread:0, announcements:[], feedLimit:6,
    staybnbProperties:[], staybnbPropertiesLoaded:false, staybnbLoadError:'', stayDraft:{}, stayRequestDone:false, stayRequestId:'', stayHostLeadDone:false, stayHostLeadId:'',
    stayAdminLoaded:false, stayAdminLoading:false, isStayAdmin:false, stayAdminRole:'', stayAdminError:'', stayAdminRequests:[], stayAdminHostLeads:[], stayAdminMatches:[], stayAdminProperties:[], stayAdminClicks:[], stayAdminTransactions:[], stayAdminLinks:[], stayAdminCampaigns:[], stayAdminSpend:[], activeHomeConversation:null, homeChatMessages:[], homeChatLoading:false
  };
  let realtimeClient=null,realtimeFallbackTimer=null,flightPollTimer=null,trackedFlightSearch=null;
  const FLIGHT_REFRESH_MS=300000, FLIGHT_TRACK_WINDOW_MS=6*60*60*1000;
  function currentFlightDate(){return new Date().toISOString().slice(0,10)}
  const announcedPostIds=new Set();
  const app = $('#app');

  function getSession(){try{return JSON.parse(localStorage.getItem(SESSION_KEY)||'null')}catch{return null}}
  function accountName(){
    if(!state.user)return 'Traveller';
    const meta=state.user.user_metadata||{};
    const identity=(Array.isArray(state.user.identities)?state.user.identities:[]).map(x=>x.identity_data||{}).find(x=>x.full_name||x.name||x.given_name)||{};
    const emailPrefix=String(state.user.email||'').split('@')[0]||'Traveller';
    const raw=meta.full_name||meta.name||meta.display_name||meta.nickname||
      identity.full_name||identity.name||identity.given_name||meta.given_name||meta.first_name||emailPrefix;
    const name=String(raw).replace(/[._-]+/g,' ').replace(/\s+/g,' ').trim()||'Traveller';
    return name.split(' ').map(part=>part.charAt(0).toUpperCase()+part.slice(1)).join(' ');
  }
  function communityNameFields(){
    const name=accountName().slice(0,40);
    return '<details class="sg-community-name"><summary>Post name · Songa traveller</summary><label>Display name<select name="name_mode" aria-label="Post display name"><option value="anonymous" selected>Songa traveller</option><option value="account">My name · '+esc(name)+'</option><option value="nickname">A nickname</option></select></label><label class="sg-post-nickname" hidden>Nickname<input name="nickname" maxlength="40" minlength="2" placeholder="Enter a nickname" disabled></label><small>Your choice appears on this post. Your account remains linked for managing it.</small></details>';
  }
  function communityPostName(fd){
    const mode=String(fd.get('name_mode')||'anonymous');
    if(mode==='account')return accountName().slice(0,40);
    if(mode==='nickname'){
      const name=String(fd.get('nickname')||'').trim().replace(/\s+/g,' ');
      if(name.length<2||name.length>40)throw new Error('Choose a nickname between 2 and 40 characters.');
      return name;
    }
    return null;
  }
  function updateCommunityNameFields(select){
    const details=select.closest('.sg-community-name');if(!details)return;
    const label=details.querySelector('.sg-post-nickname'),input=label.querySelector('input'),summary=details.querySelector('summary');
    const nickname=select.value==='nickname';
    label.hidden=!nickname;input.disabled=!nickname;input.required=nickname;
    if(summary)summary.textContent='Post name · '+(nickname?'Nickname':select.value==='account'?'My name':'Songa traveller');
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
  function esc(v){const raw=String(v==null?'':v);if(['undefined','null','[object object]'].includes(raw.trim().toLowerCase()))return '';return raw.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function safeUrl(v){try{const u=new URL(v,location.origin);return ['https:','http:','tel:','mailto:'].includes(u.protocol)?u.href:'#'}catch{return '#'}}
  function money(v,c='KES'){try{return new Intl.NumberFormat(undefined,{style:'currency',currency:c,maximumFractionDigits:0}).format(Number(v||0))}catch{return c+' '+Number(v||0).toLocaleString()}}
  function pageFromPath(p){p=cleanPagePath(p);if(publicInfoPage(p))return 'info';if(p==='/social')return 'live';if(p==='/community'||p==='/jetlag')return 'live';if(p==='/flights/fares')return 'fare-compare';if(p==='/travel-offers')return 'travel-offers';if(p==='/flights'||p==='/flights/search'||p==='/flights/live')return 'flights';if(p==='/my-flights'||p==='/my-journeys'||p==='/watchlist')return 'my-flights';if(p==='/go/planb/dreamer')return 'affiliate-dreamer';if(p==='/go/planb/host')return 'affiliate-host';if(p==='/homes/messages')return 'home-messages';if(p==='/homes'||p==='/staysbnb')return 'staysbnb';if(p==='/homes/request'||p==='/staysbnb/request')return 'staysbnb-dream';if(p==='/homes/host'||p==='/staysbnb/host')return 'staysbnb-host';if(p==='/homes/listings')return 'homes';if(p==='/homes/nashipai-mara-river-view-villa'||p==='/staysbnb/nashipai-mara-river-view-villa')return 'staysbnb-detail';if(p==='/admin/staysbnb')return 'staysbnb-admin';if(p==='/admin/staysbnb/growth')return 'staysbnb-growth';if(['/homes/listings','/homes/kenya','/homes/nairobi','/homes/mombasa','/homes/meru','/homes/kisumu','/homes/nakuru','/homes/kiambu','/homes/nyeri','/homes/maasai-mara','/homes/samburu','/homes/tsavo','/homes/nanyuki','/homes/naivasha','/homes/kilifi','/homes/diani','/homes/watamu','/homes/short-stays','/homes/rentals'].includes(p))return 'homes';if(p.startsWith('/homes/'))return 'home-detail';if(p==='/host'||p==='/host/list-your-property')return 'host';if(p==='/account'||p==='/profile')return 'profile';return 'live'}
  function applyHomesRouteFilter(path){
    const slug=String(path||'').split('?')[0].split('/').filter(Boolean).pop()||'';
    const filters={kenya:'Kenya',nairobi:'Nairobi',mombasa:'Mombasa',meru:'Meru',kisumu:'Kisumu',nakuru:'Nakuru',kiambu:'Kiambu',nyeri:'Nyeri',tsavo:'Tsavo',nanyuki:'Nanyuki',naivasha:'Naivasha',kilifi:'Kilifi',diani:'Diani',watamu:'Watamu','maasai-mara':'Maasai Mara',samburu:'Samburu','short-stays':'short stay',rentals:'rental'};
    state.homeQuery=filters[slug]||'';state.homeBudget=null;state.homeGuests=null;state.homeCurrency='USD';
  }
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
  async function searchProviderFlights(body){
    let response;
    const options={method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body||{})};
    try{response=await fetch('/api/flights/search',options);}
    catch{try{response=await fetch('/api/flights/search',options);}catch{throw new Error('Flight search could not connect. Please try again.');}}
    const data=await response.json().catch(()=>null);
    if(!response.ok){const error=new Error(data?.message||'Flight search is temporarily unavailable.');error.status=response.status;throw error;}
    return {...(data||{}),flights:(data?.flights||[]).map(f=>({...f,dataMode:'live'}))};
  }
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
    state.feedLimit=6;
    state.page=page;state.route=path||({ 'home-messages':'/homes/messages',live:'/jetlag',community:'/jetlag',flights:'/flights','my-flights':'/my-flights',homes:'/homes',staysbnb:'/homes','staysbnb-detail':'/homes/nashipai-mara-river-view-villa','staysbnb-dream':'/homes/request','staysbnb-host':'/homes/host','staysbnb-admin':'/admin/staysbnb','staysbnb-growth':'/admin/staysbnb/growth',host:'/host',profile:'/profile'}[page]||'/');
    if(page==='homes'||page==='staysbnb')applyHomesFeedRoute(state.route,'');
    history.pushState({},'',state.route);state.selectedHome=null;render();
    if(page==='my-flights')loadWatches();
    if(page==='flights'||page==='live')loadLive();
    if(page==='homes'){loadHomes();loadSongaHomesProperties(true).then(()=>render());}
    if(page==='home-messages')loadGuestConversations(true).then(()=>render());
    if(page==='host')loadHostHomes();
    if(page==='staysbnb')Promise.allSettled([loadHomes(),loadSongaHomesProperties(true)]).then(()=>render());
    if(page==='staysbnb-detail')loadSongaHomesProperties(true).then(()=>render());
    if(page==='staysbnb-admin'||page==='staysbnb-growth')loadSongaHomesAdmin(true).then(()=>render());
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
      const rows=await rest('songa_homes','select=id,owner_id,title,description,city,country,county,neighborhood,property_type,currency,nightly_rate,rental_period,bedrooms,bathrooms,max_guests,latitude,longitude,amenities,host_display_name,contact_phone,whatsapp_number,slug,is_featured,listing_source,partner_listing_url,images:songa_home_images(public_url,sort_order)&status=eq.published&available=eq.true&order=is_featured.desc,created_at.desc&limit=500');
      if(!Array.isArray(rows))throw new Error('The homes response was not a list.');
      state.homes=rows;
      await loadHomeReviews();
    }catch(e){state.notice=e.message}
  }
  async function loadHomeReviews(){
    // No review records are available in this deployment.
    state.reviewStats={};
  }
  function announcementMarkup(){
    const item=state.announcements[0]||{type:'explore',title:'Your next journey starts here',detail:'Flight updates, travel stories and places to stay — all in one place.',cta:'Explore'};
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
    if(!row||row.status!=='published'||row.visibility!=='public'||!row.id)return;
    const post={id:String(row.id),owner_id:row.owner_id||null,author_display_name:row.author_display_name||null,title:String(row.title||''),caption:String(row.caption||''),media_url:row.media_url||null,media_type:row.media_type||'text',post_type:row.post_type||'travel',moment_type:row.moment_type||'trip-update',destination:row.destination||'',repost_of_media_key:row.repost_of_media_key||null,created_at:row.created_at||new Date().toISOString(),property_id:row.property_id||null};
    const existed=state.posts.some(p=>String(p.id)===String(post.id));
    state.posts=[post,...state.posts.filter(p=>String(p.id)!==String(post.id))].sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0)).slice(0,80);
    if(announceNew&&!existed&&!announcedPostIds.has(String(post.id))){
      announce({type:'post',id:post.id,title:post.destination?'What is happening in '+String(post.destination)+'?':'A new community moment',detail:String(post.caption||'A traveller just shared an update.').slice(0,100),cta:'Join in'});
    }
    if(state.page==='live'||state.page==='community')refreshJourneyFeed();
  }
  function upsertPublicHome(row,announceNew){
    if(!row||row.status!=='published'||row.available!==true)return;
    const existed=state.homes.some(h=>String(h.id)===String(row.id));
    state.homes=[row,...state.homes.filter(h=>String(h.id)!==String(row.id))].sort((a,b)=>Number(Boolean(b.is_featured))-Number(Boolean(a.is_featured))||new Date(b.created_at||0)-new Date(a.created_at||0));
    if(announceNew&&!existed){
      announce({type:'home',id:row.id,target:row.slug||row.id,title:(row.is_featured?'Festive stay pick · ':'New stay added · ')+String(row.city||row.neighborhood||'your destination'),detail:String(row.title||'A new Songa stay')+'. Check dates and contact the host to confirm current rates and reservation options.',cta:'Check dates & contact'});
    }
    if(state.page==='live'||state.page==='community')refreshJourneyFeed();
    else if(state.page==='homes')render();
    if(state.page==='staysbnb'||state.page==='homes')loadHomes(true).then(()=>render());
  }
  let lastWatchRefresh=0;
  function startRealtimeFallback(){
    if(realtimeFallbackTimer||!READY)return;
    realtimeFallbackTimer=setInterval(async()=>{
      if(document.hidden)return;
      const oldPostsSnapshot=JSON.stringify(state.posts),oldHomesSnapshot=JSON.stringify(state.homes);
      const oldPosts=new Set(state.posts.map(p=>String(p.id))),oldHomes=new Set(state.homes.map(h=>String(h.id))),oldAnnouncements=new Set(state.announcements.map(a=>String(a.id||'')));
      await Promise.allSettled([loadPosts(true),loadHomes(true)]);
      state.posts.filter(p=>!oldPosts.has(String(p.id))).forEach(p=>announce({type:'post',id:p.id,title:p.destination?'What is happening in '+String(p.destination)+'?':'A new community moment',detail:String(p.caption||'A traveller just shared an update.').slice(0,100),cta:'Join in'}));
      state.homes.filter(h=>!oldHomes.has(String(h.id))&&h.status==='published'&&h.available===true).forEach(h=>announce({type:'home',id:h.id,target:h.slug||h.id,title:(h.is_featured?'Festive stay pick · ':'New stay added · ')+String(h.city||h.neighborhood||'your destination'),detail:String(h.title||'A new Songa stay')+'. Check dates and contact the host to confirm current rates and reservation options.',cta:'Check dates & contact'}));
      if(state.user){if(Date.now()-lastWatchRefresh>120000){lastWatchRefresh=Date.now();await loadWatches(true);}await loadJetlag().catch(()=>{});}
      await loadAnnouncements();
      const changed=JSON.stringify(state.posts)!==oldPostsSnapshot||JSON.stringify(state.homes)!==oldHomesSnapshot;
      if(changed&&(state.page==='live'||state.page==='community'))refreshJourneyFeed();
      else if(changed&&state.page==='homes')render();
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
          if(payload.eventType==='DELETE'){state.homes=state.homes.filter(h=>String(h.id)!==String(payload.old&&payload.old.id));if(state.page==='live'||state.page==='homes'||state.page==='staysbnb')render();return;}
          const row=payload.new||{};
          if(row.status==='published'&&row.available===true)upsertPublicHome(row,true);
          else {state.homes=state.homes.filter(h=>String(h.id)!==String(row.id));if(state.page==='homes'||state.page==='staysbnb')render();}
        })
        .on('postgres_changes',{event:'UPDATE',schema:'public',table:'flights'},()=>{
          if(state.user)void loadWatches(true).then(()=>loadAnnouncements());
        })
        .on('postgres_changes',{event:'*',schema:'public',table:'songa_social_likes'},()=>{loadEngagement().then(()=>{if(state.page==='live'||state.page==='community')render()}).catch(error=>console.warn('[Jetlag] Like refresh failed',error))})
        .on('postgres_changes',{event:'*',schema:'public',table:'songa_social_comments'},()=>{loadEngagement().then(()=>{if(state.page==='live'||state.page==='community')render()}).catch(error=>console.warn('[Jetlag] Comment refresh failed',error))})
        .on('postgres_changes',{event:'*',schema:'public',table:'songa_social_reposts'},()=>{loadEngagement().then(()=>{if(state.page==='live'||state.page==='community')render()}).catch(error=>console.warn('[Jetlag] Repost refresh failed',error))})
        .on('postgres_changes',{event:'INSERT',schema:'public',table:'songa_home_messages'},payload=>{
          const row=payload.new||{},active=state.activeHomeConversation;
          if(active&&String(row.conversation_id)===String(active.id)){
            loadHomeChatMessages(active.id).then(()=>{const thread=$('#sg-home-chat-thread');if(thread){thread.innerHTML=homeChatBubbles(state.homeChatMessages)||'<div class="sg-chat-empty"><b>Start the conversation.</b><span>Ask the host about your stay.</span></div>';thread.scrollTop=thread.scrollHeight;}}).catch(error=>console.warn('[SongaHomes] Chat refresh failed',error));
          }
          if(state.page==='host'&&state.user&&row.sender_id!==state.user.id){loadHostHomes(true).catch(error=>console.warn('[SongaHomes] Inbox refresh failed',error));}
          if(state.page==='home-messages')loadGuestConversations(true).then(()=>render()).catch(error=>console.warn('[SongaHomes] Guest inbox refresh failed',error));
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
      const updates=state.watches.filter(disrupted).map(f=>({
        id:'watch-'+String(f.providerFlightId||f.id),type:'flight',flightNumber:f.flightNumber||'',
        title:(f.flightNumber||'Flight')+' · '+niceStatus(f.status),
        detail:'Latest saved FlightAware status. Confirm operational instructions with your airline.',
        created_at:f.lastUpdatedAt||null,cta:'Flight details'
      }));
      const ids=new Set(updates.map(x=>x.id));
      state.announcements=[...updates,...state.announcements.filter(x=>!ids.has(x.id))].slice(0,12);
      renderAnnouncementTicker();
    }catch(error){console.info('Flight updates are temporarily unavailable.',error.message||error);}
  }
  async function loadPosts(force){
    if(state.postsLoaded&&!force)return;
    if(!READY){state.postsError='Songa community is not connected to its database.';state.posts=[];return;}
    state.postsError='';
    try{
      const rows=await rest('songa_social_posts','select=id,owner_id,author_display_name,title,caption,media_url,media_type,post_type,moment_type,destination,repost_of_media_key,created_at,property_id&status=eq.published&visibility=eq.public&order=created_at.desc&limit=80');
      state.posts=(Array.isArray(rows)?rows:[]).filter(p=>p&&p.id).map(p=>({id:String(p.id),owner_id:p.owner_id||null,author_display_name:p.author_display_name||null,title:String(p.title||''),caption:String(p.caption||''),media_url:p.media_url||null,media_type:p.media_type||'text',post_type:p.post_type||'travel',moment_type:p.moment_type||'trip-update',destination:p.destination||'',repost_of_media_key:p.repost_of_media_key||null,created_at:p.created_at||new Date().toISOString(),property_id:p.property_id||null}));
      state.postsLoaded=true;
    }catch(error){
      state.posts=[];state.postsLoaded=false;
      state.postsError='Jetlag posts could not load: '+String(error?.message||'Check the social-post table and public read policy.');
      console.error('[Songa community data]',error);
    }
  }
  async function loadEngagement(){
    state.engagement={};state.likedKeys=[];state.engagementError='';
    if(!READY)return;
    try{
      const rows=await rest('songa_social_engagement_counts','select=media_key,like_count,comment_count,repost_count&limit=1500');
      if(state.user)void loadJetlag().catch(()=>{});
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
      const data=await searchProviderFlights({airport:airport,direction:'departures',travelDate:TODAY});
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
  function watchFlightFromRow(r){
    return normalizeFlight({
      id:r.provider_flight_id||r.id,providerFlightId:r.provider_flight_id||r.id,
      flightNumber:r.flight_number,airline:r.airline,airlineCode:r.airline_code,
      origin:{code:r.origin_code,city:r.origin_city||r.origin_code,scheduledTime:r.departure_time},
      destination:{code:r.destination_code,city:r.destination_city||r.destination_code,scheduledTime:r.arrival_time},
      date:r.travel_date,scheduledDeparture:r.departure_time,scheduledArrival:r.arrival_time,
      status:r.status,duration:r.duration,terminal:r.terminal,gate:r.gate,aircraft:r.aircraft,
      aircraftRegistration:r.aircraft_registration,source:r.provider_source,lastUpdatedAt:r.last_updated_at,
      _watchId:r.id,dataMode:'live'
    });
  }
  async function loadWatches(silent=false){
    const previous=JSON.stringify(state.watches);
    if(!state.user||!READY){state.watches=[];state.watchesLoaded=true;if(!silent)render();return}
    try{
      const result=await fn('watch-flight',{operation:'list'});
      state.watches=(result.rows||[]).map(watchFlightFromRow);
    }catch(e){if(!silent)notify('Saved flights could not load. Please try again.',true)}
    state.watchesLoaded=true;if(!silent||previous!==JSON.stringify(state.watches))render();
  }
  function normalizeFlight(f){
    f=f&&typeof f==='object'?f:{};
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
      source:f.source||'FlightAware AeroAPI',lastUpdatedAt:f.lastUpdatedAt||f.fetchedAt||null});
  }
  function disrupted(f){return ['Delayed','Cancelled','Diverted'].includes(f.status)||Number(f.departureDelayMinutes||0)>0||Number(f.arrivalDelayMinutes||0)>0}
  function niceStatus(s){return !s||['undefined','null'].includes(String(s).trim().toLowerCase())?'Status unavailable':String(s)}
  function when(s){if(!s||['undefined','null'].includes(String(s).trim().toLowerCase()))return '—';const d=new Date(s);return Number.isNaN(d.getTime())?String(s):d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}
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
    f=normalizeFlight(f);
    const films=state.videos.filter(v=>v.category==='flight');
    const fallback=state.videos.filter(v=>v.category==='travel');
    const available=films.length?films:fallback;
    const v=available.length?available[i%available.length]:null;
    const depDelay=f.departureDelayMinutes==null?null:Number(f.departureDelayMinutes),arrDelay=f.arrivalDelayMinutes==null?null:Number(f.arrivalDelayMinutes);
    const date=f.date||String(f.scheduledDeparture||f.origin.scheduledTime||'').slice(0,10);
    const delayLabel='Dep '+(depDelay==null?'—':depDelay>0?'+'+depDelay+' min':'On time')+' · Arr '+(arrDelay==null?'—':arrDelay>0?'+'+arrDelay+' min':'On time');
    const key=keyFor('flight',f.id||f.flightNumber);
    const aid=disrupted(f)?travelPartnerLink('airhelp','flight-delay'):'';
    const art='<div class="sg-flight-route-art" aria-hidden="true"><svg viewBox="0 0 300 110" preserveAspectRatio="xMidYMid meet"><path d="M22 86 Q140 -20 278 55" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 7"/><circle cx="22" cy="86" r="5" fill="currentColor"/><circle cx="278" cy="55" r="5" fill="currentColor"/><path d="m142 28 20 8-9 3-6 12-5-2 3-12-11-6z" fill="currentColor"/></svg></div>';
    const more='<details class="sg-flight-more"><summary>More flight details</summary><div class="sg-facts">'+
      '<span>Flight date <b>'+esc(date||'—')+'</b></span><span>Delay <b>'+esc(delayLabel)+'</b></span>'+
      '<span>Gate / terminal <b>'+esc([f.gate,f.terminal].filter(Boolean).join(' / ')||'—')+'</b></span>'+
      '<span>Aircraft <b>'+esc(f.aircraft||'—')+'</b></span><span>Updated <b>'+esc(when(f.lastUpdatedAt))+'</b></span></div></details>';
    return '<article class="sg-card sg-flight-card" data-flight-id="'+esc(f.id||'')+'" data-flight-tone="'+(i%3)+'">'+
      '<div class="sg-stage sg-flight-media">'+(v?player(v.url,i<3):art)+'<span class="sg-source-pill">'+(v?'SONGA TRAVEL FILM':'FLIGHT ROUTE')+'</span></div>'+
      '<div class="sg-flight-info"><div class="sg-flight-heading"><span class="sg-creator">'+esc(f.airline||'Flight intelligence')+'</span><span class="sg-status '+(disrupted(f)?'is-alert':'')+'">'+esc(niceStatus(f.status))+'</span></div>'+
      '<h3>'+esc(f.flightNumber||'Flight')+'</h3><div class="sg-flight-route"><div><b>'+esc(f.origin.code)+'</b><small>'+esc(f.origin.city)+'</small></div><span aria-hidden="true">✈</span><div><b>'+esc(f.destination.code)+'</b><small>'+esc(f.destination.city)+'</small></div></div>'+
      '<div class="sg-flight-times"><div><small>Departure</small><b>'+esc(flightTimeSummary(f,'departure'))+'</b></div><div><small>Arrival</small><b>'+esc(flightTimeSummary(f,'arrival'))+'</b></div></div>'+
      more+'<div class="sg-actions"><button data-action="watch" data-id="'+esc(f.id||'')+'">＋ My Flights</button>'+aid+'</div></div>'+engagementRail(key,f.id)+'</article>';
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
    return '<article class="sg-card sg-post-card sg-x-post"><header class="sg-x-post-head"><span class="sg-post-avatar">'+esc((p.author_display_name||'Songa traveller').slice(0,1).toUpperCase())+'</span><div><b>'+esc(p.author_display_name||'Songa traveller')+'</b><small>'+esc(momentLabel)+' · '+esc(relativeTime(p.created_at))+'</small></div></header>'+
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
      // Keep community stories and the travel video catalogue visible together.
      for(let i=0;i<Math.max(posts.length,videos.length);i++){
        if(posts[i])out.push({type:'post',v:posts[i]});
        if(videos[i])out.push({type:'video',v:videos[i]});
        if(i%4===2&&homes.length)out.push({type:'home',v:homes[(i/4|0)%homes.length]});
        if(i%5===3&&flights.length)out.push({type:'flight',v:flights[(i/5|0)%flights.length],i:i});
      }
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
    const avatar='S';
    const prompt=state.user?
      '<form id="sg-community-form" class="sg-community-form sg-jetlag-composer"><div class="sg-composer-main"><span class="sg-composer-avatar">'+avatar+'</span><div class="sg-composer-editor"><textarea name="caption" maxlength="2000" placeholder="What’s your jetlag? Flight delay, airport moment, travel tip, connection or destination story…" aria-label="Write your Jetlag post"></textarea><div class="sg-composer-preview" id="sg-composer-preview" hidden></div><div class="sg-composer-count"><span>Share a moment with travellers everywhere</span><b id="sg-composer-count">0 / 2,000</b></div></div></div>'+
      '<div class="sg-post-location"><input name="location_label" maxlength="100" placeholder="Add a place (optional)" aria-label="Post location"><button type="button" data-action="post-location">⌖ Add location</button></div>'+
      communityNameFields()+'<div class="sg-text-only-prompt"><b>TEXT-ONLY POSTS WELCOME</b><span>No attachment required. Share words on their own, or optionally add a photo/video.</span></div><div class="sg-community-form-tools"><label class="sg-attach-label">＋ Add photo / video · optional<input type="file" name="media" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"></label><select name="moment_type" aria-label="Jetlag topic"><option value="travel">Travel moment</option><option value="flight-help">Flight delay / disruption</option><option value="stay-request">Looking for a stay</option><option value="trip-update">Trip story / travel tip</option></select><button class="sg-primary" type="submit">Post Jetlag ↗</button></div><small>Text is enough. Add a photo or video only if it helps tell your story.</small></form>':
      '<div class="sg-community-signin"><p>Share a flight delay, airport moment, travel tip or journey story.</p><button class="sg-primary" type="button" data-action="login">Sign in to post</button></div>';
    return '<section class="sg-community-composer sg-jetlag-compose"><div class="sg-jetlag-compose-heading"><span>SONGA · JETLAG</span><h2>Every journey has a story.</h2><p>Flight updates, delays, layovers, airport experiences, travel tips and destination moments.</p></div>'+prompt+'</section>';
  }

  function desktopJourneyHero(){
    return '<section class="sg-desktop-hero" aria-label="Explore Songa"><div class="sg-desktop-hero-copy">'+
      '<span class="sg-desktop-kicker"><i></i> SONGA TRAVEL</span><h1>Travel stories &amp; flight prices.</h1>'+
      '<form id="sg-desktop-search-form" class="sg-desktop-search"><label class="sg-desktop-sr" for="sg-desktop-query">Search Songa</label><input id="sg-desktop-query" name="query" placeholder="Search flights, stays or ask Songa" required><button type="submit">Search ↗</button></form></div>'+
      '<a class="sg-desktop-photo-credit" href="/homes/nashipai-mara-river-view-villa" data-route="/homes/nashipai-mara-river-view-villa">Nashipai Mara River View Villa ↗</a></section>';
  }
  function journeyFareWidget(){
    const f=fareState;
    const airports=[['NBO','Nairobi'],['MBA','Mombasa'],['KIS','Kisumu'],['EDL','Eldoret'],['DXB','Dubai'],['DOH','Doha'],['LHR','London Heathrow'],['JNB','Johannesburg'],['ADD','Addis Ababa'],['JFK','New York'],['DAR','Dar es Salaam'],['EBB','Entebbe'],['IST','Istanbul']];
    return '<section class="sg-journey-fares" aria-labelledby="sg-journey-fares-title">'+
      '<div class="sg-journey-fare-heading"><div><span class="sg-desktop-kicker">FLIGHT PRICES</span><h2 id="sg-journey-fares-title">Compare flights</h2></div><a href="/flights/fares" data-route="/flights/fares">Fare explorer ↗</a></div>'+
      '<form id="sg-hero-fare-form" class="sg-journey-fare-form">'+
      '<label>From<input name="origin" aria-label="Departure airport code" list="sg-journey-airports" maxlength="3" minlength="3" pattern="[A-Za-z]{3}" required value="'+esc(f.origin)+'"></label>'+
      '<label>To<input name="destination" aria-label="Arrival airport code" list="sg-journey-airports" maxlength="3" minlength="3" pattern="[A-Za-z]{3}" required value="'+esc(f.destination)+'"></label>'+
      '<datalist id="sg-journey-airports">'+airports.map(([code,city])=>'<option value="'+code+'">'+esc(city)+'</option>').join('')+'</datalist>'+
      '<label>Depart<input type="date" name="date" required min="'+today()+'" value="'+esc(f.date)+'"></label>'+
      '<button class="sg-primary" type="submit">Compare prices ↗</button></form>'+
      '<p>Recent one-way prices from Aviasales. Confirm availability and the final price with the partner.</p></section>';
  }
  function journeyPartnerLinks(){
    return '<nav class="sg-journey-partners" aria-label="Travel partners"><span>Travel partners</span>'+
      travelPartnerLink('airhelp','jetlag-landing')+
      '<a class="sg-travel-link" href="/go/planb/dreamer" rel="sponsored nofollow">Plan B Rentals ↗</a>'+
      '<a class="sg-travel-link" href="/travel-offers" data-route="/travel-offers">All travel offers ↗</a>'+
      '<small>Songa may earn a commission on qualifying referrals.</small></nav>';
  }
  function desktopTravelSidebar(){
    const links=[['/flights/fares','Compare flight prices','Recent fares by route'],['/my-flights','My flight watch','Saved flight updates'],['/homes','SongaHomes','Find a place to stay'],['/travel-offers','Travel partners','Transfers, activities and eSIMs']];
    return '<aside class="sg-desktop-sidebar"><div class="sg-desktop-side-card"><span class="sg-desktop-kicker">TRIP TOOLS</span><h2>Plan your next move</h2>'+
      '<nav aria-label="Trip tools">'+links.map(([path,title,detail])=>'<a href="'+path+'" data-route="'+path+'"><span><b>'+title+'</b><small>'+detail+'</small></span><i aria-hidden="true">↗</i></a>').join('')+'</nav></div>'+
      '<div class="sg-desktop-side-note"><span class="sg-desktop-kicker">JETLAG COMMUNITY</span><h2>Share a travel moment</h2><p>Ask a question or share a tip with other travellers.</p><button type="button" data-action="post">＋ Write a post</button></div></aside>';
  }

  function refreshJourneyFeed(){
    const current=$('#sg-feed');if(!current){render();return;}
    const holder=document.createElement('div');holder.innerHTML=renderFeed();
    const next=holder.querySelector('#sg-feed');if(!next)return;
    const previousMore=$('.sg-feed-more');const nextMore=holder.querySelector('.sg-feed-more');
    current.replaceWith(next);
    if(previousMore){if(nextMore)previousMore.replaceWith(nextMore);else previousMore.remove();}
    else if(nextMore)next.after(nextMore);
    activateVideos();
  }
  function renderFeed(){
    const all=feedItems(state.page==='my-flights'?'my-flights':state.page);
    const limit=Math.max(1,Number(state.feedLimit)||6);
    const list=all.slice(0,limit);
    const shortcut=state.page==='flights'?'<div class="sg-feed-shortcuts"><span>LIVE FLIGHT INTELLIGENCE</span><button data-page="my-flights" data-path="/my-flights">My Flights ↗</button></div>':'';
    const ai=state.page==='live'?aiResponsePanel():'';
    const composer=(state.page==='live'||state.page==='community')?communityComposer():'';
    const homeIntro=state.page==='homes'?'<section class="sg-homes-search-intro"><span class="sg-host-kicker">SONGA HOMES · STAY DISCOVERY</span><h1>Find a stay that feels right.</h1><p>Search by property name, destination, neighbourhood, amenities, experience or host. Try “villa in Diani with pool”, “safari camp Maasai Mara” or “apartment Nairobi Wi-Fi”.</p></section><div class="sg-homes-search-meta"><span>'+filteredHomes().length+' matching published stays</span><button class="sg-link-button" data-page="host" data-path="/host">Become a host ↗</button></div>':'';
    const more=all.length>list.length?'<div class="sg-feed-more"><button class="sg-secondary" type="button" data-action="load-more-feed">Load more moments <span aria-hidden="true">↓</span></button><small>Showing '+list.length+' of '+all.length+'</small></div>':'';
    const feed='<section class="sg-feed" id="sg-feed">'+list.map((item,i)=>item.type==='video'?videoCard(item.v,i):item.type==='flight'?flightCard(item.v,item.i??i):item.type==='home'?homeCard(item.v,i):item.type==='post'?postCard(item.v,i):noticeCard(item.text,item.action)).join('')+'</section>'+more;
    if(state.page==='live')return '<div class="sg-desktop-layout">'+desktopJourneyHero()+'<div class="sg-desktop-column">'+ai+composer+journeyFareWidget()+journeyPartnerLinks()+'<div class="sg-desktop-feed-heading"><div><span class="sg-desktop-kicker">JETLAG COMMUNITY</span><h2>Travel moments</h2></div></div>'+feed+'</div>'+desktopTravelSidebar()+'</div>';
    return shortcut+ai+composer+homeIntro+feed;
  }
  function flightIsWatched(f){
    const id=String(f.providerFlightId||f.id||'');
    return !!id&&state.watches.some(w=>String(w.providerFlightId||w.id||'')===id);
  }
  function flightResultCard(f,i){
    f=normalizeFlight(f);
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
      '<div class="sg-flight-search-heading"><div><span>SONGA · FLIGHT INTELLIGENCE</span><h2 id="sg-flight-search-title">'+(state.flightQuery?'Results for '+esc(state.flightQuery):'Flight search')+'</h2><p>Provider-supplied status and timings · '+esc(currentFlightDate())+(trackedFlightSearch&&trackedFlightSearch.number===state.flightQuery?' · Refreshes every 5 minutes while open':'')+'</p></div><button type="button" data-action="close-flight-results" aria-label="Close flight results">×</button></div>'+
      body+'<div class="sg-flight-search-footer"><span>Flight data can change. Confirm operational instructions with your airline.</span><button type="button" data-action="back-to-socials">Go back to socials</button></div></section></div>';
  }
  function flightSearchForm(){
    const isHomes=state.page==='homes'||state.page==='staysbnb';
    return '<form id="sg-search-form" class="sg-search"><span class="sg-search-icon">⌕</span><input id="sg-search-input" name="query" value="'+esc(isHomes?state.homeQuery:state.flightQuery||'')+'" autocomplete="off" placeholder="'+(isHomes?'Search stays by name, location, amenities, view or experience':'Ask Songa, search a flight or find a stay')+'" aria-label="'+(isHomes?'Search all Songa homes by keywords':'Ask Songa or search flights and stays')+'"><button type="submit" aria-label="Search">↗</button></form>';
  }

  function makeAttributionId(){
    try{return crypto.randomUUID()}catch{return 'sb-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12)}
  }
  function stayAttribution(){
    if(!privacyAllows('analytics'))return {session_id:makeAttributionId()};
    const keys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','ad_id','creative_id'];
    let stored={};
    try{stored=JSON.parse(sessionStorage.getItem('songa-stay-attribution')||'{}')||{}}catch{}
    const params=new URLSearchParams(location.search);
    keys.forEach(k=>{const v=params.get(k);if(v)stored[k]=v.slice(0,180)});
    if(!stored.session_id){
      try{stored.session_id=crypto.randomUUID()}catch{stored.session_id='sb-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12)}
    }
    try{sessionStorage.setItem('songa-stay-attribution',JSON.stringify(stored))}catch{}
    return stored;
  }
  async function loadSongaHomesProperties(force){
    if(state.staybnbPropertiesLoaded&&!force)return;
    state.staybnbPropertiesLoaded=true;
    state.staybnbLoadError='';
    try{
      const rows=await rest('songa_stay_partner_properties','select=id,slug,listing_kind,title,subtitle,destination,country,property_type,description,highlights,image_urls,contact_email,inquiry_url,pricing_label,is_bookable,photo_permission_confirmed,source_url,status,sort_rank,is_featured&status=eq.published&order=sort_rank.asc');
      if(!Array.isArray(rows))throw new Error('The property directory response was not a list.');
      state.staybnbProperties=rows;
    }catch(err){state.staybnbProperties=[];state.staybnbLoadError=err.message||'Homes discovery is temporarily unavailable.'}
  }
  function staybnbPropertyCard(p){
    const isPartner=p.listing_kind==='partner_property';
    const isExternal=p.listing_kind==='external_property';
    const image=propertyImages(p)[0]||'';
    const imageUrl=image?safeUrl(image):'#';
    const badge=isPartner?'SONGA PARTNER':isExternal?'INDEPENDENT PROPERTY':'DESTINATION GUIDE';
    const destination=p.destination||p.country||'Kenya';
    const media=imageUrl!=='#'?'<img src="'+imageUrl+'" alt="'+esc(p.title)+'" loading="lazy" decoding="async">':
      '<span class="sb-editorial-art '+(isExternal?'is-external':'is-guide')+'"><small>'+esc(p.property_type||'STAY')+'</small><b>'+esc(p.title)+'</b><i>'+esc(destination)+'</i></span>';
    const action=isPartner?'<button type="button" data-action="stay-property" data-slug="'+esc(p.slug)+'">View partner stay ↗</button>':
      isExternal&&p.inquiry_url?'<a href="'+esc(safeUrl(p.inquiry_url))+'" target="_blank" rel="noopener noreferrer">'+esc(p.pricing_label||'Visit official website')+' ↗</a>':
      '<button type="button" data-action="stay-inspiration" data-destination="'+esc(destination)+'">Find stays here ↗</button>';
    return '<article class="sb-property-card '+(isPartner?'is-property':isExternal?'is-external':'is-inspiration')+'">'+
      '<div class="sb-card-media">'+media+'<span class="sb-card-badge">'+badge+'</span>'+(p.is_featured?'<span class="sb-card-featured">Songa feature</span>':'')+'</div>'+
      '<div class="sb-card-copy"><div class="sb-card-location">'+esc(destination)+'</div><h3>'+esc(p.title)+'</h3><p>'+esc(p.subtitle||p.description||'Explore accommodation options for your dates.')+'</p>'+
      '<div class="sb-card-bottom"><span>'+esc(p.pricing_label||(isPartner?'Request rates and availability':isExternal?'Check current rates with the property':'Stay ideas · request options'))+'</span>'+action+'</div></div></article>';
  }
  function staybnbPage(){return homesFeedPage();}
  function staybnbDetailPage(){
    const p=(state.staybnbProperties||[]).find(x=>x.slug==='nashipai-mara-river-view-villa');
    const images=p?propertyImages(p):[NASHIPAI_PHOTO];
    const email='info@nashipaimara.com';
    return '<section class="sb-page sb-detail-page"><a class="sb-back-link" href="/homes" data-route="/homes">← Back to SongaHomes</a>'+
      '<section class="sb-detail-heading"><div><span class="sb-eyebrow">FEATURED PARTNER PROPERTY · LEMEK CONSERVANCY</span><h1>Nashipai Mara<br><em>River View Villa.</em></h1><p>A private place to come home to the Mara.</p></div><span class="sb-detail-price">REQUEST RATES<br><b>On enquiry</b></span></section>'+
      '<div class="sb-detail-gallery">'+images.map((src,i)=>'<img src="'+safeUrl(src)+'" alt="'+(i===2?'Warm interior of the Nashipai Mara River View Villa':'Nashipai Mara River View Villa in Lemek Conservancy')+'" loading="'+(i===0?'eager':'lazy')+'" decoding="async">').join('')+'</div>'+
      '<div class="sb-detail-layout"><article class="sb-detail-copy"><span class="sb-eyebrow">A QUIETER WAY TO EXPERIENCE THE MARA</span><h2>Private comfort, open to nature.</h2><p>Nashipai Mara is a boutique eco-luxury safari hotel in Lemek Conservancy. Its River View Villa brings natural materials, warm lighting, generous indoor and outdoor spaces and a private deck together with views across the conservancy.</p><p>Days can be shaped around the season: slow mornings, safari through the wider Maasai Mara ecosystem, and evenings returning to the quiet of the villa. Experiences and inclusions should be confirmed directly with the Nashipai Mara team.</p>'+
      '<div class="sb-detail-highlights"><span>Private River View Villa</span><span>Private outdoor living spaces</span><span>Natural textures and warm lighting</span><span>Private deck and conservancy views</span><span>Personal attention from the Nashipai Mara team</span></div>'+
      '<div class="sb-detail-note"><b>Good to know</b><p>Songa does not hold live availability or a published rate for this property. Ask Nashipai Mara to confirm dates, total price, inclusions, access and any seasonal experiences before making plans.</p></div>'+
      '<h3>Plan your stay with Nashipai Mara</h3><p>Contact the property directly for a tailored response.</p><a class="sb-email-link" href="mailto:'+email+'?subject='+encodeURIComponent('Nashipai Mara · River View Villa enquiry')+'">'+email+'</a></article>'+
      '<aside class="sb-enquiry-panel"><span class="sb-eyebrow">DIRECT PROPERTY ENQUIRIES</span><h2>Ask for your dates.</h2><p>Rates, availability and safari experience details are provided by the Nashipai Mara team.</p><a class="sb-primary sb-wide" href="mailto:'+email+'?subject='+encodeURIComponent('Nashipai Mara · River View Villa enquiry')+'">Request rates & availability ↗</a><a class="sb-secondary sb-wide" href="/homes/request" data-route="/homes/request">Build a stay request</a><small>Property contact: '+email+'</small></aside></div></section>';
  }
  function staybnbDreamPage(){
    if(state.stayRequestDone)return '<section class="sb-page sb-result-page"><div class="sb-result-card"><div class="sb-success-mark">✓</div><span class="sb-eyebrow">REQUEST RECEIVED · SONGA STAY INTELLIGENCE</span><h1>Your stay brief is <em>on its way.</em></h1><p>Thank you. Songa has received your request reference <b>'+esc(state.stayRequestId||'')+'</b>. Our team can use the details and contact permission you provided to follow up. This does not create a Plan B account or publish a Dream on Plan B.</p><div class="sb-result-actions"><button type="button" class="sb-primary" data-action="staysbnb-planb" data-role="dreamer" data-request-id="'+esc(state.stayRequestId||'')+'">Continue to Plan B as a Dreamer ↗</button><a class="sb-secondary" href="/homes" data-route="/homes">Back to SongaHomes</a></div><p class="sb-affiliate-disclosure">Disclosure: Songa may earn an affiliate commission if you choose to sign up with Plan B through this link. Your Plan B account and subscription are handled by Plan B, under its own terms.</p></div></section>';
    const draft=state.stayDraft||{};
    return '<section class="sb-page sb-form-page"><a class="sb-back-link" href="/homes" data-route="/homes">← Back to SongaHomes</a><div class="sb-form-header"><span class="sb-eyebrow">FOR TRAVELLERS · DREAMER REQUEST</span><h1>Tell us about the stay<br><em>you have in mind.</em></h1><p>Start with a few essentials. Add your must-haves when you are ready. You do not need to create a Songa account to send this request.</p></div>'+
      '<div class="sb-form-layout"><form id="sg-stay-request-form" class="sb-form-card"><div class="sb-form-section"><span class="sb-step">01 · THE TRIP</span><h2>Where and when?</h2><div class="sb-form-grid"><label class="sb-span-2">Destination<input name="destination" required minlength="2" maxlength="120" value="'+esc(draft.destination||'')+'" placeholder="e.g. Diani, Maasai Mara, Nairobi"></label><label>Country<input name="destination_country" value="'+esc(draft.destination_country||'Kenya')+'" placeholder="Country"></label><label>Arrival date<input name="check_in" type="date" min="'+today()+'"></label><label>Departure date<input name="check_out" type="date" min="'+today()+'"></label><label class="sb-checkbox-line sb-span-2"><input type="checkbox" name="dates_flexible" value="true"> My dates are flexible — help me explore options</label></div></div>'+
      '<div class="sb-form-section"><span class="sb-step">02 · YOUR GROUP</span><h2>Who is travelling?</h2><div class="sb-form-grid"><label>Adults<select name="adults"><option>1</option><option selected>2</option><option>3</option><option>4</option><option>5</option><option>6</option><option>7</option><option>8</option></select></label><label>Children<select name="children"><option selected>0</option><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option></select></label><label>Rooms<select name="rooms"><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select></label></div></div>'+
      '<div class="sb-form-section"><span class="sb-step">03 · THE STAY</span><h2>What feels right?</h2><p class="sb-form-help">Choose as many types as you like. You can refine your preferences later.</p><div class="sb-choice-grid">'+[['villa','Villa'],['apartment','Apartment'],['safari_camp','Safari camp'],['lodge','Lodge'],['hotel','Hotel'],['guest_house','Guest house'],['serviced_apartment','Serviced apartment'],['other','Open to ideas']].map(x=>'<label class="sb-choice"><input type="checkbox" name="accommodation_types" value="'+x[0]+'"><span>'+x[1]+'</span></label>').join('')+'</div>'+
      '<div class="sb-form-grid sb-budget-grid"><label>Budget amount (optional)<input name="budget_amount" type="number" min="1" step="1" placeholder="Your target"></label><label>Currency<select name="budget_currency"><option>KES</option><option>USD</option><option>EUR</option><option>GBP</option><option>AED</option></select></label><label>Budget applies to<select name="budget_basis"><option value="nightly">Per night</option><option value="total">Entire stay</option><option value="flexible">Flexible</option></select></label></div>'+
      '<div class="sb-form-subtitle">What matters most?</div><div class="sb-choice-grid sb-amenities">'+[['wifi','Reliable Wi-Fi'],['pool','Pool'],['kitchen','Kitchen'],['parking','Parking'],['accessibility','Accessible spaces'],['family','Family friendly'],['pet_friendly','Pet friendly'],['beachfront','Near the beach'],['workspace','Work space'],['breakfast','Breakfast']].map(x=>'<label class="sb-choice"><input type="checkbox" name="amenities" value="'+x[0]+'"><span>'+x[1]+'</span></label>').join('')+'</div>'+
      '<label>Accessibility or additional needs<textarea name="accessibility_needs" rows="2" maxlength="800" placeholder="Anything we should take into account?"></textarea></label><label>Must-haves<textarea name="must_have" rows="2" maxlength="1200" placeholder="What would make this stay perfect?"></textarea></label><label>Deal-breakers<textarea name="deal_breakers" rows="2" maxlength="800" placeholder="Anything you want to avoid?"></textarea></label><label>Other details<textarea name="special_notes" rows="3" maxlength="1500" placeholder="Tell us a little more about your trip (optional)."></textarea></label></div>'+
      '<div class="sb-form-section"><span class="sb-step">04 · HOW TO REACH YOU</span><h2>Where should we reply?</h2><div class="sb-form-grid"><label>Name<input name="requester_name" required minlength="2" maxlength="120" autocomplete="name" value="'+esc(state.user?accountName():'')+'"></label><label>Email<input name="requester_email" type="email" required maxlength="254" autocomplete="email" value="'+esc(state.user?.email||'')+'"></label><label class="sb-span-2">Phone / WhatsApp (optional)<input name="requester_phone" type="tel" maxlength="32" placeholder="+254…"></label></div><label class="sb-consent"><input type="checkbox" name="contact_consent" value="true" required><span>I agree that Songa may use these details to respond to this stay request. I understand this form is a Songa enquiry, not a Plan B Dream or subscription.</span></label><button class="sb-primary sb-submit" type="submit">Send my stay request <span>↗</span></button><p class="sb-private-note">Your request is private. Songa does not collect payment details or book accommodation on your behalf.</p></div></form>'+
      '<aside class="sb-form-aside"><div class="sb-aside-card"><span class="sb-eyebrow">A LITTLE MORE CHOICE</span><h3>Prefer to post directly on Plan B?</h3><p>Plan B Dreamers publish their request on the partner platform and hosts respond privately. Your account and any subscription are handled on Plan B.</p><button type="button" class="sb-secondary sb-wide" data-action="staysbnb-planb" data-role="dreamer">Continue to Plan B ↗</button><small class="sb-affiliate-disclosure">Songa is a Plan B affiliate. Partner terms apply.</small></div><div class="sb-aside-card sb-aside-muted"><b>What happens next?</b><ol><li>We receive your stay brief.</li><li>Our team can follow up using your consent.</li><li>You can also continue to Plan B to complete its separate Dreamer signup.</li></ol></div></aside></div></section>';
  }
  function staybnbHostPage(){
    if(state.stayHostLeadDone)return '<section class="sb-page sb-result-page"><div class="sb-result-card"><div class="sb-success-mark">✓</div><span class="sb-eyebrow">HOST INTRODUCTION RECEIVED</span><h1>Let us bring the right guests <em>closer.</em></h1><p>Your host details have been saved with reference <b>'+esc(state.stayHostLeadId||'')+'</b>. Songa may contact you about your property. This does not create a Plan B Host account.</p><div class="sb-result-actions"><button type="button" class="sb-primary" data-action="staysbnb-planb" data-role="host" data-host-lead-id="'+esc(state.stayHostLeadId||'')+'">Continue to Plan B as a Host ↗</button><a class="sb-secondary" href="/homes" data-route="/homes">Back to SongaHomes</a></div><p class="sb-affiliate-disclosure">Disclosure: Songa may earn an affiliate commission if you choose to subscribe through this referral. Plan B handles its own account, payments and subscription terms.</p></div></section>';
    return '<section class="sb-page sb-form-page"><a class="sb-back-link" href="/homes" data-route="/homes">← Back to SongaHomes</a><div class="sb-form-header"><span class="sb-eyebrow">FOR PROPERTY OWNERS · HOSTS</span><h1>Your property has a story.<br><em>Let us get it seen.</em></h1><p>Introduce your stay in a few steps. Keep your current booking channels; Songa can help you explore an additional route to traveller demand.</p></div>'+
      '<div class="sb-form-layout"><form id="sg-stay-host-form" class="sb-form-card"><div class="sb-form-section"><span class="sb-step">01 · YOUR DETAILS</span><h2>Who manages the property?</h2><div class="sb-form-grid"><label>Your name<input name="contact_name" required minlength="2" maxlength="120" autocomplete="name" value="'+esc(state.user?accountName():'')+'"></label><label>Email<input name="contact_email" type="email" required maxlength="254" autocomplete="email" value="'+esc(state.user?.email||'')+'"></label><label class="sb-span-2">Phone / WhatsApp<input name="contact_phone" type="tel" required minlength="7" maxlength="32" placeholder="+254…"></label><label class="sb-span-2">Business or management name (optional)<input name="business_name" maxlength="160" placeholder="Company or host name"></label></div></div>'+
      '<div class="sb-form-section"><span class="sb-step">02 · THE PROPERTY</span><h2>Tell us what you host.</h2><div class="sb-form-grid"><label class="sb-span-2">Property name<input name="property_name" required minlength="3" maxlength="160" placeholder="Name your property"></label><label>Town / area<input name="city" required minlength="2" maxlength="120" placeholder="e.g. Diani, Nairobi, Lemek"></label><label>Country<input name="country" required value="Kenya"></label><label>Property type<select name="property_type"><option value="villa">Villa</option><option value="apartment">Apartment</option><option value="holiday_home">Holiday home</option><option value="hotel">Hotel</option><option value="safari_camp">Safari camp</option><option value="lodge">Lodge</option><option value="guest_house">Guest house</option><option value="serviced_apartment">Serviced apartment</option><option value="other">Other</option></select></label><label>How many properties?<input name="property_count" type="number" min="1" max="500" value="1"></label><label class="sb-span-2">Website or existing listing (optional)<input name="property_url" type="url" placeholder="https://…"></label></div>'+
      '<div class="sb-form-subtitle">Where do you currently list?</div><div class="sb-choice-grid">'+[['airbnb','Airbnb'],['booking','Booking.com'],['vrbo','Vrbo'],['direct','Direct bookings'],['social','Social media'],['other','Other channels']].map(x=>'<label class="sb-choice"><input type="checkbox" name="current_channels" value="'+x[0]+'"><span>'+x[1]+'</span></label>').join('')+'</div><label>Property description (optional)<textarea name="listing_description" rows="3" maxlength="1800" placeholder="What should a traveller know about your property?"></textarea></label><label class="sb-checkbox-line"><input type="checkbox" name="photos_ready" value="true"> I have property photos ready to use</label></div>'+
      '<div class="sb-form-section"><span class="sb-step">03 · PERMISSION TO RESPOND</span><label class="sb-consent"><input type="checkbox" name="contact_consent" value="true" required><span>I agree that Songa may contact me about this property and the options described on this page.</span></label><button class="sb-primary sb-submit" type="submit">Send my host introduction <span>↗</span></button><p class="sb-private-note">Songa does not create your Plan B account or manage bookings and payments.</p></div></form>'+
      '<aside class="sb-form-aside"><div class="sb-aside-card"><span class="sb-eyebrow">PLAN B · HOST PREPARATION</span><h3>Get your listing ready.</h3><ul><li>Prepare 3–30 clear property photos.</li><li>Write an accurate description of at least 100 characters.</li><li>Keep property information and facilities accurate.</li><li>Block dates when the property is unavailable.</li><li>Set a clear cancellation policy.</li></ul><p>These are Plan B listing standards. Songa cannot publish a Plan B listing on your behalf.</p><button type="button" class="sb-secondary sb-wide" data-action="staysbnb-planb" data-role="host">Continue to Plan B Host ↗</button><small class="sb-affiliate-disclosure">Songa may earn an affiliate commission if you subscribe through this referral. Plan B terms apply.</small></div><div class="sb-aside-card sb-aside-muted"><b>Keep your channels</b><p>Tell us where your property already appears. Your Songa introduction is separate from your existing Airbnb or Booking.com account.</p></div></aside></div></section>';
  }
  async function submitStayRequest(form){
    if(!READY)throw new Error('Stay requests are not connected yet. Please try again later.');
    const fd=new FormData(form),at=stayAttribution(),flexible=fd.get('dates_flexible')==='true';
    const checkIn=flexible?'':String(fd.get('check_in')||''),checkOut=flexible?'':String(fd.get('check_out')||'');
    if((checkIn&&!checkOut)||(!checkIn&&checkOut))throw new Error('Choose both arrival and departure dates, or select flexible dates.');
    if(checkIn&&checkOut&&checkOut<=checkIn)throw new Error('Departure must be after arrival.');
    if(!fd.get('contact_consent'))throw new Error('Please agree to the contact permission to send this request.');
    const budget=Number(fd.get('budget_amount'));
    const body={
      requester_name:String(fd.get('requester_name')||'').trim(),
      requester_email:String(fd.get('requester_email')||'').trim(),
      requester_phone:String(fd.get('requester_phone')||'').trim()||null,
      destination:String(fd.get('destination')||'').trim(),
      destination_country:String(fd.get('destination_country')||'').trim()||null,
      check_in:checkIn||null,check_out:checkOut||null,dates_flexible:flexible,
      adults:Number(fd.get('adults')||1),children:Number(fd.get('children')||0),rooms:Number(fd.get('rooms')||1),
      budget_amount:Number.isFinite(budget)&&budget>0?budget:null,
      budget_currency:String(fd.get('budget_currency')||'KES').toUpperCase(),
      budget_basis:String(fd.get('budget_basis')||'nightly'),
      accommodation_types:fd.getAll('accommodation_types').map(String),
      amenities:fd.getAll('amenities').map(String),
      accessibility_needs:String(fd.get('accessibility_needs')||'').trim()||null,
      must_have:String(fd.get('must_have')||'').trim()||null,
      deal_breakers:String(fd.get('deal_breakers')||'').trim()||null,
      special_notes:String(fd.get('special_notes')||'').trim()||null,
      source:'staysbnb',session_id:at.session_id,
      utm_source:at.utm_source||null,utm_medium:at.utm_medium||null,utm_campaign:at.utm_campaign||null,utm_content:at.utm_content||null,utm_term:at.utm_term||null,
      ad_id:at.ad_id||null,creative_id:at.creative_id||null,landing_variant:'staysbnb-v1',
      contact_consent:true,contact_consent_at:new Date().toISOString(),created_by:state.user?.id||null,status:'new'
    };
    if(!body.requester_name||!body.requester_email||!body.destination)throw new Error('Please complete your name, email and destination.');
    const rows=await rest('songa_stay_requests','',{method:'POST',body,prefer:'return=representation'});
    const row=Array.isArray(rows)?rows[0]:rows;
    state.stayRequestId=row?.id||'';
    record2027Activity('dream',{id:String(row?.id||makeAttributionId()),label:body.destination,place:[body.destination,body.destination_country].filter(Boolean).join(', ')});
    state.stayRequestDone=true;
    notify('Your stay request has been received.');
    render();
  }
  async function submitStayHostLead(form){
    if(!READY)throw new Error('Host introductions are not connected yet. Please try again later.');
    const fd=new FormData(form),at=stayAttribution();
    if(!fd.get('contact_consent'))throw new Error('Please agree to the contact permission to send your introduction.');
    const body={
      contact_name:String(fd.get('contact_name')||'').trim(),contact_email:String(fd.get('contact_email')||'').trim(),
      contact_phone:String(fd.get('contact_phone')||'').trim(),business_name:String(fd.get('business_name')||'').trim()||null,
      property_name:String(fd.get('property_name')||'').trim(),property_url:String(fd.get('property_url')||'').trim()||null,
      city:String(fd.get('city')||'').trim(),country:String(fd.get('country')||'Kenya').trim(),
      property_type:String(fd.get('property_type')||'other'),property_count:Number(fd.get('property_count')||1),
      current_channels:fd.getAll('current_channels').map(String),
      listing_description:String(fd.get('listing_description')||'').trim()||null,
      photos_ready:fd.get('photos_ready')==='true',source:'staysbnb',session_id:at.session_id,
      utm_source:at.utm_source||null,utm_medium:at.utm_medium||null,utm_campaign:at.utm_campaign||null,utm_content:at.utm_content||null,utm_term:at.utm_term||null,
      ad_id:at.ad_id||null,creative_id:at.creative_id||null,contact_consent:true,contact_consent_at:new Date().toISOString(),
      created_by:state.user?.id||null,status:'new'
    };
    if(!body.contact_name||!body.contact_email||!body.contact_phone||!body.property_name||!body.city)throw new Error('Please complete the required contact and property fields.');
    const rows=await rest('songa_stay_host_leads','',{method:'POST',body,prefer:'return=representation'});
    const row=Array.isArray(rows)?rows[0]:rows;
    state.stayHostLeadId=row?.id||'';
    state.stayHostLeadDone=true;
    notify('Your host introduction has been received.');
    render();
  }
  async function openPlanBReferral(role,requestId,hostLeadId){
    if(!privacyAllows('marketing')){location.assign(role==='host'?'https://planbrentals.com/opportunity':'https://www.planbrentals.com/');return;}
    const raw=String(role==='host'?(CONFIG.planBHostUrl||CONFIG.planBHomesUrl||''):(CONFIG.planBDreamerUrl||CONFIG.planBHomesUrl||'')).trim();
    const href=safeUrl(raw);
    if(!href||href==='#')throw new Error('The approved Plan B affiliate destination is not configured in this build.');
    let url;try{url=new URL(href)}catch{throw new Error('The Plan B referral URL is not valid.');}
    const host=url.hostname.toLowerCase();
    const allowed=host==='tt.planbrentals.com'||host==='planbrentals.com'||host==='www.planbrentals.com'||host==='awin1.com'||host.endsWith('.awin1.com');
    if(!allowed)throw new Error('The configured partner URL is not an approved Plan B or Awin destination.');
    const params=new URLSearchParams(location.search);
    requestId=requestId||params.get('request_id')||null;
    hostLeadId=hostLeadId||params.get('host_lead_id')||null;
    const at=stayAttribution();
    const network=host==='tt.planbrentals.com'?'tradetracker':host.includes('awin1.com')?'awin':'other';
    try{
      if(privacyAllows('analytics'))await rest('songa_affiliate_clicks','',{method:'POST',prefer:'return=minimal',body:{
        partner:'planb',network,role:role==='host'?'host':'dreamer',session_id:at.session_id,
        request_id:requestId||null,host_lead_id:hostLeadId||null,
        source:at.utm_source||'staysbnb',medium:at.utm_medium||'referral',campaign:at.utm_campaign||null,
        content:at.utm_content||null,term:at.utm_term||null,ad_id:at.ad_id||null,creative_id:at.creative_id||null,
        landing_path:location.pathname,destination_kind:'planb'
      }});
    }catch(err){console.warn('SongaHomes click logging did not complete; continuing to the partner link.',err);}
    location.assign(href);
  }
  async function loadSongaHomesAdmin(force){
    if(state.stayAdminLoaded&&!force)return;
    state.stayAdminLoaded=true;state.stayAdminLoading=true;state.isStayAdmin=false;state.stayAdminError='';
    if(!state.user){state.stayAdminLoading=false;return;}
    try{
      const membership=await rest('songa_homes_admins','select=user_id,role&user_id=eq.'+encodeURIComponent(state.user.id)+'&limit=1');
      if(!membership.length){state.stayAdminError='This Songa account does not yet have SongaHomes administration permission. The existing Songa homes admin role is required.';state.stayAdminLoading=false;return;}
      state.isStayAdmin=true;state.stayAdminRole=membership[0].role||'homes_admin';
      const baseQueries=[
        rest('songa_stay_requests','select=*&order=created_at.desc&limit=300'),
        rest('songa_stay_host_leads','select=*&order=created_at.desc&limit=300'),
        rest('songa_stay_request_matches','select=*&order=created_at.desc&limit=300'),
        rest('songa_stay_partner_properties','select=*&order=sort_rank.asc'),
        rest('songa_affiliate_clicks','select=*&order=created_at.desc&limit=1000'),
        rest('songa_affiliate_transactions','select=*&order=transaction_date.desc&limit=1000'),
        rest('songa_affiliate_links','select=*&order=created_at.desc&limit=100'),
        rest('songa_ad_campaigns','select=*&order=created_at.desc&limit=300'),
        rest('songa_ad_spend','select=*&order=spent_on.desc&limit=1000')
      ];
      const values=await Promise.all(baseQueries);
      state.stayAdminRequests=values[0]||[];state.stayAdminHostLeads=values[1]||[];state.stayAdminMatches=values[2]||[];
      state.stayAdminProperties=values[3]||[];state.stayAdminClicks=values[4]||[];state.stayAdminTransactions=values[5]||[];
      state.stayAdminLinks=values[6]||[];state.stayAdminCampaigns=values[7]||[];state.stayAdminSpend=values[8]||[];
    }catch(err){state.stayAdminError=err.message||'SongaHomes administration data could not be loaded.'}
    state.stayAdminLoading=false;
  }
  function stayRequestRow(r){
    return '<tr><td><b>'+esc(r.requester_name)+'</b><small>'+esc(r.requester_email)+'</small><small>'+esc(r.requester_phone||'')+'</small></td><td><b>'+esc(r.destination)+'</b><small>'+esc(r.destination_country||'')+'</small></td><td>'+esc(r.check_in||'Flexible')+'<small>to '+esc(r.check_out||'—')+'</small><small>'+Number(r.adults||1)+' adults · '+Number(r.children||0)+' children · '+Number(r.rooms||1)+' rooms</small></td><td>'+esc(r.budget_amount?String(r.budget_currency)+' '+Number(r.budget_amount).toLocaleString()+' '+r.budget_basis:'Not specified')+'</td><td><select data-stay-request-status="'+esc(r.id)+'">'+['new','triaged','matching','referred','closed','spam'].map(s=>'<option value="'+s+'"'+(r.status===s?' selected':'')+'>'+s.replace('_',' ')+'</option>').join('')+'</select></td><td>'+esc(when(r.created_at))+'</td></tr>';
  }
  function stayHostLeadRow(r){
    return '<tr><td><b>'+esc(r.contact_name)+'</b><small>'+esc(r.contact_email)+'</small><small>'+esc(r.contact_phone)+'</small></td><td><b>'+esc(r.property_name)+'</b><small>'+esc(r.business_name||'')+'</small><small>'+esc(r.city)+', '+esc(r.country)+'</small></td><td>'+esc(r.property_type)+'<small>'+Number(r.property_count||1)+' property / unit(s)</small><small>'+esc((r.current_channels||[]).join(', '))+'</small></td><td><select data-stay-host-status="'+esc(r.id)+'">'+['new','qualified','referred','onboarded','closed','spam'].map(s=>'<option value="'+s+'"'+(r.status===s?' selected':'')+'>'+s.replace('_',' ')+'</option>').join('')+'</select></td><td>'+esc(when(r.created_at))+'</td></tr>';
  }
  function staysbnbAdminPage(){
    if(state.stayAdminLoading)return '<section class="sb-page sb-admin-page"><div class="sb-loading-card">Opening SongaHomes Operations…</div></section>';
    if(!state.isStayAdmin)return '<section class="sb-page sb-admin-page"><div class="sb-admin-gate"><span class="sb-eyebrow">PRIVATE WORKSPACE</span><h1>SongaHomes <em>Operations.</em></h1><p>'+esc(state.stayAdminError||'Sign in with an authorised Songa administrator account to continue.')+'</p>'+(state.user?'<button type="button" class="sb-secondary" data-action="staysbnb-refresh-admin">Check access again</button>':'<button type="button" class="sb-primary" data-action="login">Sign in to Songa</button>')+'</div></section>';
    const requests=state.stayAdminRequests||[],leads=state.stayAdminHostLeads||[];
    return '<section class="sb-page sb-admin-page"><div class="sb-admin-header"><div><span class="sb-eyebrow">SONGA · STAY OPERATIONS</span><h1>SongaHomes <em>control room.</em></h1><p>Private requests, host onboarding and partner property quality.</p></div><a class="sb-secondary" href="/admin/staysbnb/growth" data-route="/admin/staysbnb/growth">Growth & revenue ↗</a></div>'+
      '<div class="sb-admin-stats"><article><small>NEW DREAMER REQUESTS</small><b>'+requests.filter(x=>x.status==='new').length+'</b><span>'+requests.length+' total</span></article><article><small>NEW HOST LEADS</small><b>'+leads.filter(x=>x.status==='new').length+'</b><span>'+leads.length+' total</span></article><article><small>PROPERTIES & GUIDES</small><b>'+(state.stayAdminProperties||[]).length+'</b><span>Public presentation records</span></article><article><small>MATCH SUGGESTIONS</small><b>'+(state.stayAdminMatches||[]).length+'</b><span>Admin-reviewed</span></article></div>'+
      (state.stayAdminError?'<p class="sb-admin-warning">'+esc(state.stayAdminError)+'</p>':'')+
      '<section class="sb-admin-panel"><div class="sb-admin-panel-head"><div><span class="sb-eyebrow">DEMAND INBOX</span><h2>Dreamer requests</h2></div><button type="button" class="sb-secondary" data-action="staysbnb-export" data-export-kind="requests">Export CSV ↓</button></div>'+
      (requests.length?'<div class="sb-table-wrap"><table class="sb-admin-table"><thead><tr><th>Contact</th><th>Destination</th><th>Dates & group</th><th>Budget</th><th>Status</th><th>Received</th></tr></thead><tbody>'+requests.map(stayRequestRow).join('')+'</tbody></table></div>':'<div class="sb-empty-state">No stay requests have arrived yet.</div>')+'</section>'+
      '<section class="sb-admin-panel"><div class="sb-admin-panel-head"><div><span class="sb-eyebrow">SUPPLY INBOX</span><h2>Host introductions</h2></div><button type="button" class="sb-secondary" data-action="staysbnb-export" data-export-kind="hosts">Export CSV ↓</button></div>'+
      (leads.length?'<div class="sb-table-wrap"><table class="sb-admin-table"><thead><tr><th>Contact</th><th>Property</th><th>Type & channels</th><th>Status</th><th>Received</th></tr></thead><tbody>'+leads.map(stayHostLeadRow).join('')+'</tbody></table></div>':'<div class="sb-empty-state">No host introductions have arrived yet.</div>')+'</section>'+
      '<section class="sb-admin-panel"><div class="sb-admin-panel-head"><div><span class="sb-eyebrow">CURATED PRESENTATION</span><h2>Partner stays & destination guides</h2></div><span class="sb-admin-count">'+(state.stayAdminProperties||[]).length+' records</span></div><div class="sb-admin-property-list">'+(state.stayAdminProperties||[]).map(p=>'<article><b>'+esc(p.title)+'</b><span>'+esc(p.destination)+' · '+esc(p.listing_kind)+'</span><small>'+esc(p.status)+' · '+esc(p.pricing_label)+'</small></article>').join('')+'</div></section>'+
      '<div class="sb-admin-footer-nav"><a href="/admin/homes" data-route="/admin/homes">Existing Songa Homes admin ↗</a><a href="/homes" data-route="/homes">Public SongaHomes ↗</a></div></section>';
  }
  function staybnbGrowthPage(){
    if(state.stayAdminLoading)return '<section class="sb-page sb-admin-page"><div class="sb-loading-card">Opening Growth & Affiliate Revenue…</div></section>';
    if(!state.isStayAdmin)return '<section class="sb-page sb-admin-page"><div class="sb-admin-gate"><span class="sb-eyebrow">PRIVATE WORKSPACE</span><h1>Growth & <em>affiliate revenue.</em></h1><p>'+esc(state.stayAdminError||'Sign in with an authorised Songa administrator account to continue.')+'</p>'+(state.user?'<button type="button" class="sb-secondary" data-action="staysbnb-refresh-admin">Check access again</button>':'<button type="button" class="sb-primary" data-action="login">Sign in to Songa</button>')+'</div></section>';
    const clicks=state.stayAdminClicks||[],transactions=state.stayAdminTransactions||[],campaigns=state.stayAdminCampaigns||[],spend=state.stayAdminSpend||[];
    const approved=transactions.filter(t=>t.transaction_status==='approved'||t.transaction_status==='paid');
    const paid=transactions.filter(t=>t.transaction_status==='paid');
    const moneySum=(rows,key)=>rows.reduce((sum,x)=>sum+Number(x[key]||0),0);
    const totalSpend=moneySum(spend,'amount'),approvedCommission=moneySum(approved,'commission'),paidCommission=moneySum(paid,'commission');
    const requestCount=(state.stayAdminRequests||[]).length,hostCount=(state.stayAdminHostLeads||[]).length;
    return '<section class="sb-page sb-admin-page"><div class="sb-admin-header"><div><span class="sb-eyebrow">SONGA · GROWTH & REVENUE</span><h1>Measure what <em>earns.</em></h1><p>Clicks are not commissions. Reconcile partner-reported subscriptions before treating revenue as earned.</p></div><a class="sb-secondary" href="/admin/staysbnb" data-route="/admin/staysbnb">Operations ↗</a></div>'+
      '<div class="sb-admin-stats sb-growth-stats"><article><small>TRACKED PLAN B CLICKS</small><b>'+clicks.length+'</b><span>Role-level first-party events</span></article><article><small>ATTRIBUTED CONVERSIONS</small><b>'+transactions.length+'</b><span>Network-reported transactions</span></article><article><small>APPROVED COMMISSION</small><b>'+approvedCommission.toFixed(2)+'</b><span>Mixed currencies — review by currency</span></article><article><small>PAID COMMISSION</small><b>'+paidCommission.toFixed(2)+'</b><span>Confirmed paid records only</span></article></div>'+'<section class="sb-admin-panel sb-commission-reference"><div class="sb-admin-panel-head"><div><span class="sb-eyebrow">PUBLISHED PARTNER COMMISSION SCHEDULE</span><h2>Plan B affiliate earnings</h2></div><a href="https://www.planbrentals.com/affiliates" target="_blank" rel="noopener noreferrer">Official terms ↗</a></div><p>These are the public advertised commission references. The network offer page and the approved country/campaign terms control the actual rate credited to Songa.</p><div class="sb-table-wrap"><table class="sb-admin-table"><thead><tr><th>Customer plan</th><th>Monthly</th><th>Yearly</th><th>Lifetime / other</th></tr></thead><tbody><tr><td>Dreamer · Awin USD</td><td>$5</td><td>$7.50</td><td>$18.75</td></tr><tr><td>Host · single property</td><td>$200</td><td>$375</td><td>$600</td></tr><tr><td>Host · portfolio (up to 25)</td><td>$600</td><td>$1,125</td><td>$1,800</td></tr><tr><td>Host · multi-property agency</td><td>—</td><td>—</td><td>$3,750</td></tr></tbody></table></div><div class="sb-admin-warning"><b>Payment timing:</b> Awin monthly host commissions are split $66 / $67 / $67 across the first three host payments; Dreamer commissions are split across the first ten monthly payments. Public terms state 30-day validation and a cookie of up to 180 days. Approved transactions are not the same as paid transactions.</div><div class="sb-admin-panel-head"><div><span class="sb-eyebrow">EUROPE · TRADETRACKER</span><h3>Local-currency schedule</h3></div></div><div class="sb-table-wrap"><table class="sb-admin-table"><thead><tr><th>Market</th><th>Host subscription</th><th>Host commission</th><th>Dreamer commission</th></tr></thead><tbody><tr><td>Euro markets</td><td>€89 / month</td><td>€180 total, paid in 3 instalments</td><td>€5 per €1 monthly sign-up</td></tr><tr><td>United Kingdom</td><td>£79 / month</td><td>£160 total, paid in 3 instalments</td><td>£5 per £1 monthly sign-up</td></tr><tr><td>Sweden / Denmark / Norway</td><td>Local plan price</td><td>Equivalent local-currency rate</td><td>Equivalent local-currency rate</td></tr></tbody></table></div><p class="sb-admin-footnote">The public TradeTracker launch announcement describes 16 European markets. It does not establish Kenya eligibility. Plan B describes Awin as its worldwide network for North America and all other territories, while TradeTracker serves 16 European markets. For Kenya, Songa needs its own approved Awin tracking link; the existing TradeTracker campaign 41255 does not prove Kenyan attribution and remains marked pending review in Songa’s internal registry. Do not buy Kenyan traffic until the Awin link and publisher terms are connected.</p></section>'+
      '<div class="sb-admin-warning"><b>Affiliate destination currently found in source:</b> TradeTracker campaign 41255. The shipped build has one generic referral URL; separate Dreamer/Host links are optional environment overrides. Confirm Kenya eligibility and the advertiser’s current paid-social terms before scaling ad spend. The current link is not altered with invented sub-IDs.</div>'+
      '<section class="sb-admin-panel"><div class="sb-admin-panel-head"><div><span class="sb-eyebrow">LINK REGISTRY</span><h2>Affiliate destinations</h2></div><span class="sb-admin-count">'+(state.stayAdminLinks||[]).length+' configured</span></div>'+
      ((state.stayAdminLinks||[]).length?'<div class="sb-table-wrap"><table class="sb-admin-table"><thead><tr><th>Network</th><th>Campaign</th><th>Role</th><th>Territory</th><th>Review</th></tr></thead><tbody>'+state.stayAdminLinks.map(l=>'<tr><td>'+esc(l.network)+'</td><td>'+esc(l.network_campaign_id||'—')+'</td><td>'+esc(l.role)+'</td><td>'+esc(l.country_code)+'</td><td>'+esc(l.status)+'</td></tr>').join('')+'</tbody></table></div>':'<div class="sb-empty-state">No affiliate link record has been entered yet. The active referral destination is read from the build configuration.</div>')+
      '<form id="sg-stay-affiliate-link-form" class="sb-admin-form"><h3>Add an approved link</h3><div class="sb-form-grid"><label>Network<select name="network"><option value="tradetracker">TradeTracker</option><option value="awin">Awin</option><option value="other">Other</option></select></label><label>Role<select name="role"><option value="both">Dreamer + Host</option><option value="dreamer">Dreamer</option><option value="host">Host</option></select></label><label>Campaign ID<input name="network_campaign_id" placeholder="e.g. 41255"></label><label>Country code<input name="country_code" value="ALL" maxlength="3"></label><label class="sb-span-2">Exact approved affiliate URL<input name="affiliate_url" type="url" required placeholder="Paste the exact network tracking URL"></label><label class="sb-span-2">Terms or approval notes<input name="notes" maxlength="500" placeholder="Eligible territories, traffic types, sub-ID rules"></label></div><button class="sb-secondary" type="submit">Save as pending review</button></form></section>'+
      '<section class="sb-admin-panel"><div class="sb-admin-panel-head"><div><span class="sb-eyebrow">CAMPAIGN MANAGEMENT</span><h2>Paid acquisition</h2></div><span class="sb-admin-count">'+campaigns.length+' campaigns</span></div>'+
      (campaigns.length?'<div class="sb-table-wrap"><table class="sb-admin-table"><thead><tr><th>Campaign</th><th>Platform</th><th>Role</th><th>Country</th><th>Daily cap</th><th>Status</th></tr></thead><tbody>'+campaigns.map(c=>'<tr><td>'+esc(c.name)+'</td><td>'+esc(c.platform)+'</td><td>'+esc(c.role)+'</td><td>'+esc(c.country_code)+'</td><td>'+esc(c.budget_currency)+' '+Number(c.daily_budget||0).toLocaleString()+'</td><td>'+esc(c.status)+(c.eligibility_confirmed?' · eligibility checked':' · eligibility unconfirmed')+'</td></tr>').join('')+'</tbody></table></div>':'<div class="sb-empty-state">Create separate Dreamer and Host campaigns. Keep countries in separate ad sets.</div>')+
      '<form id="sg-stay-campaign-form" class="sb-admin-form"><h3>Create a campaign record</h3><div class="sb-form-grid"><label>Platform<select name="platform"><option value="tiktok">TikTok</option><option value="x">X</option><option value="meta">Meta</option><option value="google">Google</option><option value="other">Other</option></select></label><label>Role<select name="role"><option value="host">Host</option><option value="dreamer">Dreamer</option><option value="both">Both</option></select></label><label class="sb-span-2">Campaign name<input name="name" required minlength="2" maxlength="160" placeholder="Kenya · Host · TikTok · Test 01"></label><label>Country code<input name="country_code" value="KE" maxlength="3" required></label><label>Daily budget<input name="daily_budget" type="number" min="0" step="0.01"></label><label>Budget currency<select name="budget_currency"><option>USD</option><option>KES</option><option>EUR</option><option>GBP</option></select></label><label>UTM source<input name="utm_source" placeholder="tiktok / x"></label><label>UTM campaign<input name="utm_campaign" placeholder="campaign_slug"></label><label class="sb-checkbox-line sb-span-2"><input type="checkbox" name="eligibility_confirmed" value="true"> Advertiser/network eligibility has been confirmed for this country and traffic type</label></div><button class="sb-secondary" type="submit">Save campaign as draft</button></form></section>'+
      '<section class="sb-admin-panel"><div class="sb-admin-panel-head"><div><span class="sb-eyebrow">ACTUAL MEDIA COSTS</span><h2>Ad spend</h2></div><span class="sb-admin-count">Recorded '+totalSpend.toFixed(2)+' across '+spend.length+' entries</span></div>'+
      '<form id="sg-stay-spend-form" class="sb-admin-form"><div class="sb-form-grid"><label>Platform<select name="platform"><option value="tiktok">TikTok</option><option value="x">X</option><option value="meta">Meta</option><option value="google">Google</option><option value="other">Other</option></select></label><label>Date<input name="spent_on" type="date" value="'+today()+'" required></label><label>Amount<input name="amount" type="number" min="0" step="0.01" required></label><label>Currency<select name="currency"><option>KES</option><option>USD</option><option>EUR</option><option>GBP</option></select></label><label class="sb-span-2">Campaign<select name="campaign_id"><option value="">Not assigned</option>'+campaigns.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>').join('')+'</select></label></div><button class="sb-secondary" type="submit">Record ad spend</button></form></section>'+
      '<section class="sb-admin-panel"><div class="sb-admin-panel-head"><div><span class="sb-eyebrow">NETWORK RECONCILIATION</span><h2>Affiliate transactions</h2></div><span class="sb-admin-count">'+transactions.length+' transactions</span></div>'+
      (transactions.length?'<div class="sb-table-wrap"><table class="sb-admin-table"><thead><tr><th>Network ref</th><th>Role</th><th>Commission</th><th>Status</th><th>Date</th></tr></thead><tbody>'+transactions.map(t=>'<tr><td>'+esc(t.network_transaction_id)+'</td><td>'+esc(t.role||'—')+'</td><td>'+esc(t.currency)+' '+Number(t.commission||0).toFixed(2)+'</td><td>'+esc(t.transaction_status)+'</td><td>'+esc(t.transaction_date||'—')+'</td></tr>').join('')+'</tbody></table></div>':'<div class="sb-empty-state">No partner-reported transactions have been reconciled. Do not infer sales from clicks.</div>')+
      '<form id="sg-stay-transaction-form" class="sb-admin-form"><h3>Import or reconcile a transaction</h3><div class="sb-form-grid"><label>Network<select name="network"><option value="tradetracker">TradeTracker</option><option value="awin">Awin</option><option value="other">Other</option></select></label><label>Role<select name="role"><option value="host">Host</option><option value="dreamer">Dreamer</option></select></label><label class="sb-span-2">Network transaction reference<input name="network_transaction_id" required></label><label>Commission amount<input name="commission" type="number" min="0" step="0.01"></label><label>Currency<select name="currency"><option>USD</option><option>EUR</option><option>GBP</option><option>KES</option></select></label><label>Status<select name="transaction_status"><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="paid">Paid</option></select></label><label>Transaction date<input name="transaction_date" type="date"></label></div><button class="sb-secondary" type="submit">Save partner transaction</button></form></section>'+
      '<div class="sb-admin-footer-nav"><a href="/admin/staysbnb" data-route="/admin/staysbnb">SongaHomes Operations ↗</a><a href="/homes" data-route="/homes">Public SongaHomes ↗</a></div></section>';
  }
  function staybnbCsv(kind){
    const rows=kind==='hosts'?(state.stayAdminHostLeads||[]):(state.stayAdminRequests||[]);
    if(!rows.length){notify('There are no rows to export yet.',true);return;}
    const columns=Object.keys(rows[0]);
    const csv=[columns.join(','),...rows.map(r=>columns.map(k=>'"'+String(Array.isArray(r[k])?r[k].join(';'):r[k]??'').replaceAll('"','""')+'"').join(','))].join('\r\n');
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='songa-staybnb-'+kind+'-'+today()+'.csv';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
  }
  async function updateStayRequestStatus(id,status){
    if(!['new','triaged','matching','referred','closed','spam'].includes(status))throw new Error('Invalid stay request status.');
    const old=(state.stayAdminRequests||[]).find(x=>String(x.id)===String(id));
    await rest('songa_stay_requests','id=eq.'+encodeURIComponent(id),{method:'PATCH',body:{status,updated_at:new Date().toISOString()},prefer:'return=minimal'});
    await rest('songa_stay_request_events','',{method:'POST',body:{request_id:id,event_type:'status_changed',from_status:old?.status||null,to_status:status,actor_id:state.user?.id||null},prefer:'return=minimal'});
    await loadSongaHomesAdmin(true);render();notify('Stay request status updated.');
  }
  async function updateStayHostLeadStatus(id,status){
    if(!['new','qualified','referred','onboarded','closed','spam'].includes(status))throw new Error('Invalid host lead status.');
    await rest('songa_stay_host_leads','id=eq.'+encodeURIComponent(id),{method:'PATCH',body:{status,updated_at:new Date().toISOString()},prefer:'return=minimal'});
    await loadSongaHomesAdmin(true);render();notify('Host lead status updated.');
  }
  async function submitStayCampaign(form){
    const fd=new FormData(form),confirmed=fd.get('eligibility_confirmed')==='true';
    const budget=Number(fd.get('daily_budget'));
    const row={
      platform:String(fd.get('platform')),name:String(fd.get('name')||'').trim(),role:String(fd.get('role')),
      country_code:String(fd.get('country_code')||'').trim().toUpperCase(),objective:'leads',
      landing_path:'/homes',utm_source:String(fd.get('utm_source')||'').trim()||null,
      utm_campaign:String(fd.get('utm_campaign')||'').trim()||null,
      daily_budget:Number.isFinite(budget)&&budget>=0?budget:null,
      budget_currency:String(fd.get('budget_currency')||'USD'),status:'draft',eligibility_confirmed:confirmed,
      created_by:state.user?.id||null
    };
    await rest('songa_ad_campaigns','',{method:'POST',body:row,prefer:'return=minimal'});
    await loadSongaHomesAdmin(true);render();notify('Campaign saved as a draft.');
  }
  async function submitStaySpend(form){
    const fd=new FormData(form),amount=Number(fd.get('amount'));
    if(!Number.isFinite(amount)||amount<0)throw new Error('Enter a valid ad spend amount.');
    await rest('songa_ad_spend','',{method:'POST',body:{
      platform:String(fd.get('platform')),spent_on:String(fd.get('spent_on')),
      amount,currency:String(fd.get('currency')),campaign_id:String(fd.get('campaign_id')||'')||null,created_by:state.user?.id||null
    },prefer:'return=minimal'});
    await loadSongaHomesAdmin(true);render();notify('Ad spend recorded.');
  }
  async function submitStayTransaction(form){
    const fd=new FormData(form),commission=Number(fd.get('commission'));
    await rest('songa_affiliate_transactions','',{method:'POST',body:{
      network:String(fd.get('network')),partner:'planb',network_transaction_id:String(fd.get('network_transaction_id')||'').trim(),
      role:String(fd.get('role')),commission:Number.isFinite(commission)&&commission>=0?commission:null,
      currency:String(fd.get('currency')),transaction_status:String(fd.get('transaction_status')),
      transaction_date:String(fd.get('transaction_date')||'')||null
    },prefer:'return=minimal'});
    await loadSongaHomesAdmin(true);render();notify('Partner transaction reconciled.');
  }
  async function submitStayAffiliateLink(form){
    const fd=new FormData(form),url=String(fd.get('affiliate_url')||'').trim(),safe=safeUrl(url);
    if(safe==='#'||!safe.startsWith('https://'))throw new Error('Enter a secure HTTPS affiliate URL.');
    await rest('songa_affiliate_links','',{method:'POST',body:{
      partner:'planb',network:String(fd.get('network')),role:String(fd.get('role')),
      network_campaign_id:String(fd.get('network_campaign_id')||'').trim()||null,
      country_code:String(fd.get('country_code')||'ALL').trim().toUpperCase(),affiliate_url:safe,
      eligible_countries:[],allowed_traffic:[],status:'pending_review',
      notes:String(fd.get('notes')||'').trim()||'Awaiting advertiser/network eligibility confirmation.',
      created_by:state.user?.id||null,updated_by:state.user?.id||null
    },prefer:'return=minimal'});
    await loadSongaHomesAdmin(true);render();notify('Affiliate link saved for review.');
  }

  function pageTitle(){
    return ({live:'JETLAG',community:'JETLAG',flights:'FLIGHTS','my-flights':'MY FLIGHTS',homes:'HOMES','home-messages':'MESSAGES',staysbnb:'SONGAHOMES',info:'INFORMATION','staysbnb-detail':'SONGAHOMES','staysbnb-dream':'STAY REQUEST','staysbnb-host':'HOST INTRODUCTION','staysbnb-admin':'HOMES OPERATIONS','staysbnb-growth':'GROWTH & REVENUE',host:'HOST',profile:'PROFILE'}[state.page]||'JETLAG');
  }

  // Public property discovery. Links lead to the property operator for current rates.
  const KENYA_STAY_DIRECTORY=[
    {slug:'lantern',title:'Lantern Serviced Apartments',area:'Ngara, Nairobi',types:['studio','one','two'],url:'https://lantern.co.ke/our-apartments/'},
    {slug:'golf-view',title:'Golf View Serviced Apartments',area:'Ngong Road, Nairobi',types:['studio','one','two'],url:'https://golfviewapartments.co.ke/'},
    {slug:'acacia-apartments',title:'Acacia Apartments',area:'Westlands, Nairobi',types:['studio','one','two'],url:'https://acacia-apartments.com/furnished-apartments-nairobi/'},
    {slug:'wonderiss',title:'Wonderiss Properties',area:'Upper Hill, Nairobi',types:['studio','one'],url:'https://wonderissproperties.com/'},
    {slug:'taarifa',title:'Taarifa Suites',area:'Parklands, Nairobi',types:['studio','one','two'],url:'https://dunhill-servicedapartments.com/taarifa-suites/'},
    {slug:'emilia',title:'Emilia Apartments',area:'Kileleshwa, Nairobi',types:['studio','one','two'],url:'https://www.emiliaapartments.com/apartments'},
    {slug:'woodmere',title:'Woodmere Grand Hotel & Apartments',area:'Kilimani, Nairobi',types:['studio','one','two','hotel'],url:'https://woodmeregrandhotel.com/serviced-apartments-in-kilimani/'},
    {slug:'mpingo',title:'Mpingo in Diani',area:'Diani, Kwale',types:['one','two'],url:'https://mpingoindiani.com/rent/'}
  ];
  const homesFeed={type:'all',nearby:false,position:null,limit:8,message:'',photos:{}};
  const HOME_TYPES=[['all','All stays'],['studio','Bedsitters & studios'],['one','1 bedroom'],['two','2+ bedrooms'],['hotel','Hotels']];
  const HOME_AREAS=[
    ['nairobi',-1.2864,36.8172],['mombasa',-4.0435,39.6682],['diani',-4.2796,39.5942],
    ['kisumu',-0.1022,34.7617],['nakuru',-0.3031,36.0800],['nanyuki',0.0167,37.0667],
    ['naivasha',-0.7172,36.4310],['kilifi',-3.6305,39.8499],['watamu',-3.3500,40.0167],
    ['maasai mara',-1.4061,35.0100],['kiambu',-1.1714,36.8356],['nyeri',-0.4167,36.9500],
    ['nakuru',-0.3031,36.0800],['meru',0.0500,37.6500]
  ];
  function homeFeedText(value){return String(value||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ').trim()}
  function homeFeedTypes(row){
    if(Array.isArray(row.types))return row.types;
    const text=homeFeedText([row.property_type,row.title,row.subtitle].join(' '));
    const types=[];
    const beds=row.bedrooms==null?null:Number(row.bedrooms);
    if(beds===0||/\b(studio|bedsitter|bedsit)\b/.test(text))types.push('studio');
    if(beds===1||/\b(1\s*br|1 bedroom|one bedroom)\b/.test(text))types.push('one');
    if((beds!==null&&beds>=2)||/\b([2-9]\s*br|[2-9] bedroom|two bedroom|three bedroom)\b/.test(text))types.push('two');
    if(/\b(hotel|resort|suites)\b/.test(text))types.push('hotel');
    return types;
  }
  function homeFeedDistance(lat,lon,pos){
    const rad=n=>n*Math.PI/180;
    const a=Math.sin(rad(lat-pos.latitude)/2)**2+Math.cos(rad(pos.latitude))*Math.cos(rad(lat))*Math.sin(rad(lon-pos.longitude)/2)**2;
    return 6371*2*Math.atan2(Math.sqrt(a),Math.sqrt(Math.max(0,1-a)));
  }
  const NASHIPAI_PHOTO='/images/stays/nashipai-mara-river-view-villa-golden-hour.webp';
  function propertyImages(p){
    if(!p)return [];
    if(p.slug==='nashipai-mara-river-view-villa')return [NASHIPAI_PHOTO];
    return p.photo_permission_confirmed&&Array.isArray(p.image_urls)?p.image_urls:[];
  }
  function homeFeedRows(){
    const direct=(state.homes||[]).filter(h=>!h.country||['kenya','ke'].includes(homeFeedText(h.country))).map(h=>({
      key:'host-'+h.id,title:h.title||'SongaHomes stay',area:[h.neighborhood,h.city,h.county].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(', '),
      description:h.description||'',property_type:h.property_type,bedrooms:h.bedrooms,
      source:'Songa host',kind:'host',id:h.id,slug:h.slug,latitude:h.latitude,longitude:h.longitude,
      images:(h.images||[]).slice().sort((a,b)=>(a.sort_order||0)-(b.sort_order||0)).map(x=>x.public_url).filter(Boolean),
      price:h.nightly_rate==null?'':money(h.nightly_rate,h.currency||'KES')+' / '+(h.rental_period||'night')
    }));
    const partners=(state.staybnbProperties||[]).filter(p=>['partner_property','external_property'].includes(p.listing_kind)).map(p=>{
      const known=KENYA_STAY_DIRECTORY.find(d=>homeFeedText(p.title).includes(homeFeedText(d.title))||String(p.source_url||'').includes(new URL(d.url).hostname));
      return {key:'stay-'+p.slug,title:p.title,area:p.destination||p.country||'Kenya',description:p.description||'',property_type:p.property_type,
        types:known?known.types:undefined,source:p.listing_kind==='partner_property'?'Songa partner':'Independent property',
        kind:p.listing_kind==='partner_property'?'partner':'external',slug:p.slug,
        images:propertyImages(p),
        url:p.inquiry_url||p.source_url||'',sourceUrl:p.source_url||'',price:p.pricing_label||''};
    });
    const extras=KENYA_STAY_DIRECTORY.filter(d=>!partners.some(p=>homeFeedText(p.title).includes(homeFeedText(d.title))||String(p.sourceUrl||p.url||'').includes(new URL(d.url).hostname))).map(d=>({
      key:'directory-'+d.slug,title:d.title,area:d.area,types:d.types,source:'Independent property',kind:'external',url:d.url,images:[],
      description:'Serviced accommodation. Check the operator’s website for current rates, availability and unit types.'
    }));
    return direct.concat(partners,extras).map(row=>{
      const valid=row.latitude!=null&&row.longitude!=null&&Number.isFinite(Number(row.latitude))&&Number.isFinite(Number(row.longitude));
      const area=HOME_AREAS.find(a=>homeFeedText(row.area).includes(a[0]));
      const coords=valid?[Number(row.latitude),Number(row.longitude)]:area?[area[1],area[2]]:null;
      return Object.assign(row,{types:homeFeedTypes(row),approximate:!valid,distance:homesFeed.position&&coords?homeFeedDistance(coords[0],coords[1],homesFeed.position):null});
    });
  }
  function homeFeedArt(index){
    const colors=[['#233e48','#56747b','#e0ae79'],['#3f3630','#856951','#ebbc8c'],['#303a52','#63718d','#dfac79']][index%3];
    return '<svg class="hf-art" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+
      '<rect width="800" height="450" fill="'+colors[0]+'"/><path d="M0 330H800V450H0Z" fill="'+colors[1]+'"/>'+
      '<rect x="420" y="36" width="270" height="245" rx="5" fill="#192b36"/><rect x="431" y="47" width="248" height="223" fill="#7897a2"/>'+
      '<path d="M431 197L507 132 575 182 628 117 679 162V270H431Z" fill="#526f70"/><path d="M431 225L525 179 607 215 679 180V270H431Z" fill="#385957"/>'+
      '<path d="M555 47V270M431 158H679" stroke="#243944" stroke-width="9"/>'+
      '<path d="M73 309H369L416 356H48Z" fill="#a38a73"/><rect x="48" y="351" width="370" height="48" rx="8" fill="#705746"/>'+
      '<path d="M81 299Q87 279 117 281H330Q349 282 363 309Z" fill="#d0b79b"/><path d="M130 290L265 290 312 330H153Z" fill="'+colors[2]+'"/>'+
      '<rect x="35" y="174" width="6" height="137" fill="#dbc5a4"/><path d="M13 179L28 135H52L68 179Z" fill="'+colors[2]+'"/>'+
      '<path d="M714 330Q679 265 711 241Q738 260 722 310Q759 244 777 277Q775 304 726 331Z" fill="#65846d"/><path d="M698 328H745L736 369H708Z" fill="#ab7956"/>'+
      '<path d="M0 420L800 386" stroke="#ffffff" opacity=".08" stroke-width="2"/></svg>';
  }
  function homesFeedCard(row,index){
    const photos=(row.images||[]).map(v=>safeUrl(v)).filter(v=>v!=='#');
    const photoIndex=(homesFeed.photos[row.key]||0)%Math.max(1,photos.length);
    const media=photos.length?'<img src="'+esc(photos[photoIndex])+'" alt="'+esc(row.title)+'" loading="'+(index<2?'eager':'lazy')+'" decoding="async">':homeFeedArt(index);
    let action='';
    if(row.kind==='host')action='<a class="hf-primary" href="/homes/'+encodeURIComponent(row.slug||row.id)+'" data-route="/homes/'+encodeURIComponent(row.slug||row.id)+'">View stay <span>↗</span></a>';
    else if(row.kind==='partner'&&row.slug==='nashipai-mara-river-view-villa')action='<button class="hf-primary" type="button" data-action="stay-property" data-slug="'+esc(row.slug)+'">View partner stay <span>↗</span></button>';
    else if(row.url&&safeUrl(row.url)!=='#')action='<a class="hf-primary" href="'+esc(safeUrl(row.url))+'" target="_blank" rel="noopener noreferrer">Visit property website <span>↗</span></a>';
    const types=row.types.map(t=>({studio:'Studio',one:'1 bedroom',two:'2+ bedrooms',hotel:'Hotel'}[t]||'')).filter(Boolean).join(' · ');
    const distance=row.distance==null?'':(row.approximate?'About ':'')+row.distance.toFixed(1)+' km'+(row.approximate?' from area centre':' away');
    return '<article class="hf-card"><div class="hf-media">'+media+
      '<span class="hf-source">'+esc(row.source)+'</span>'+
      (!photos.length?'<span class="hf-art-label">Illustration · no property photo</span>':'')+
      (photos.length>1?'<button type="button" class="hf-next" data-action="homes-photo-next" data-key="'+esc(row.key)+'" data-count="'+photos.length+'" aria-label="Next photo">›</button><span class="hf-photo-count">'+(photoIndex+1)+' / '+photos.length+'</span>':'')+
      '</div><div class="hf-card-copy"><div class="hf-location">'+esc(row.area||'Kenya')+(distance?' · '+esc(distance):'')+'</div>'+
      '<h2>'+esc(row.title)+'</h2>'+(types?'<p class="hf-types">'+esc(types)+'</p>':'')+
      (row.description?'<p class="hf-description">'+esc(String(row.description).slice(0,260))+'</p>':'')+
      '<div class="hf-card-actions">'+action+(row.price?'<span>'+esc(row.price)+'</span>':'<span>Confirm rates and availability with the operator</span>')+'</div></div></article>';
  }
  function applyHomesFeedRoute(path,search){
    applyHomesRouteFilter(path);
    const params=new URLSearchParams(search||'');
    const q=params.get('location')??params.get('q');
    if(q!==null)state.homeQuery=q.trim();
    homesFeed.type='all';homesFeed.nearby=false;homesFeed.position=null;homesFeed.limit=8;homesFeed.message='';
  }
  function homesFeedPage(){
    const query=String(state.homeQuery||'').trim();
    const words=homeFeedText(query).split(' ').filter(Boolean);
    let rows=homeFeedRows().filter(r=>{
      const hay=homeFeedText([r.title,r.area,'Kenya',r.property_type,r.description,r.types.join(' ')].join(' '));
      return (!words.length||words.every(w=>hay.includes(w)))&&(homesFeed.type==='all'||r.types.includes(homesFeed.type));
    });
    if(homesFeed.nearby)rows=rows.filter(r=>r.distance!=null).sort((a,b)=>a.distance-b.distance);
    const count=rows.length;
    const chips=HOME_TYPES.map(t=>'<button type="button" class="hf-chip '+(homesFeed.type===t[0]?'is-active':'')+'" aria-pressed="'+(homesFeed.type===t[0])+'" data-action="homes-feed-type" data-type="'+t[0]+'">'+esc(t[1])+'</button>').join('');
    const visible=rows.slice(0,homesFeed.limit).map(homesFeedCard).join('');
    return '<section class="homes-feed-page"><header class="hf-header sg-homes-search-intro"><div class="hf-kicker">SONGAHOMES · KENYA</div>'+
      '<h1>Find your next stay.</h1><p>Explore local homes, serviced apartments and hotels. Browse by area or find stays near you.</p>'+
      '<form id="sg-homes-feed-search" class="hf-search"><label for="hf-location" class="hf-sr">Search location</label><input id="hf-location" name="location" placeholder="Search city or neighbourhood" value="'+esc(query)+'" autocomplete="off"><button type="submit">Search</button></form>'+
      '<div class="hf-filters">'+chips+'</div><div class="hf-nearby"><button type="button" data-action="'+(homesFeed.nearby?'homes-clear-nearby':'homes-nearby')+'">'+(homesFeed.nearby?'Clear nearby search':'◎ Find stays near me')+'</button><span role="status">'+esc(homesFeed.message)+'</span></div></header>'+
      '<div class="hf-results-heading"><b>'+count+' '+(count===1?'stay':'stays')+'</b><span>'+ (homesFeed.nearby?'Nearest first':'Explore the collection')+'</span></div>'+
      (visible||'<div class="hf-empty"><h2>No matching stays yet</h2><p>Try another area or accommodation type.</p><button type="button" data-action="homes-feed-reset">Show all stays</button></div>')+
      (count>homesFeed.limit?'<button class="hf-more" type="button" data-action="homes-feed-more">Show more stays ↓</button>':'')+
      '<section class="sb-planb-process hf-host"><div class="hf-kicker">SONGA × PLAN B RENTALS</div><h2>How Plan B works</h2>'+
      '<p>Dreamers describe their destination, dates, budget and requirements. Hosts browse requests and can subscribe to send private offers. Guests and hosts agree the stay and payment directly.</p>'+
      '<p>Plan B offers subscription plans. Check its current plans and terms before subscribing.</p>'+
      '<div class="hf-host-actions"><button type="button" data-action="staysbnb-planb" data-role="dreamer">Explore Plan B as a Dreamer ↗</button><a class="hf-primary" href="https://www.planbrentals.com/pricing" target="_blank" rel="noopener noreferrer">Plan B pricing ↗</a></div></section>'+
      '<section class="hf-host"><div class="hf-kicker">FOR PROPERTY OWNERS</div><h2>List your place.</h2><p>Publish a local listing on Songa, or explore Plan B Rentals’ host plans for single properties and portfolios.</p>'+
      '<div class="hf-host-actions"><a class="hf-primary" href="/host" data-route="/host">List on Songa ↗</a><button type="button" data-action="staysbnb-planb" data-role="host">Explore Plan B host plans ↗</button></div>'+
      '<div class="hf-extra-links"><a href="/homes/request" data-route="/homes/request">Get help finding a stay</a><a href="/homes/host" data-route="/homes/host">Host enquiry</a></div><small>Songa is a Plan B affiliate. Plan B sets its own terms.</small></section></section>';
  }

  function homesDirectoryPage(){return homesFeedPage();}
  function publicInfoContent(){
    const item=publicInfoPage(state.route);
    if(!item)return '<section class="sg-panel"><h1>Page unavailable</h1><a href="/" data-route="/">Return to Songa</a></section>';
    const links=(item.links||[]).map(([href,label])=>href.startsWith('mailto:')?
      '<a class="sg-info-link" href="'+esc(href)+'">'+esc(label)+'</a>':
      '<a class="sg-info-link" href="'+esc(href)+'" data-route="'+esc(href)+'">'+esc(label)+'</a>').join('');
    const ai=String(state.route).split('?')[0]==='/ai'?
      '<form id="sg-info-ai-form" class="sg-form"><label>Ask Songa<input name="question" required maxlength="1000" placeholder="Ask about your journey"></label><button class="sg-primary" type="submit">Ask Songa</button></form>':'';
    return '<section class="sg-info-page"><span class="sg-host-kicker">SONGA · TRAVEL INFORMATION</span><h1>'+esc(item.heading)+'</h1><p>'+esc(item.body)+'</p>'+ai+'<nav class="sg-info-links" aria-label="Related pages">'+links+'</nav></section>';
  }

  const travelPartners = {
    aviasales:{name:'Aviasales',category:'Flights',description:'Compare flight options and continue to the partner to check the current fare.',fallback:'https://aviasales.tpx.gr/HWfDbEsr'},
    airhelp:{name:'AirHelp',category:'Flight disruption',description:'Explore help with a potentially eligible delayed or cancelled flight.',fallback:'https://airhelp.tpx.gr/n7vOlnPq'},
    compensair:{name:'Compensair',category:'Flight disruption',description:'Explore an alternative compensation claim service. Eligibility is determined by the provider.',fallback:'https://compensair.tpx.gr/KXgE2hel'},
    airalo:{name:'Airalo',category:'Travel eSIM',description:'Find mobile data plans for your destination.',fallback:'https://airalo.tpx.gr/RewXMDOO'},
    klook:{name:'Klook',category:'Tours & activities',description:'Discover activities and experiences for your trip.',fallback:'https://klook.tpx.gr/SyWm87CA'},
    welcomepickups:{name:'Welcome Pickups',category:'Airport transfers',description:'Check transfer availability in supported destinations.',fallback:'https://tpx.gr/DS8QIjeO'},
    kiwitaxi:{name:'Kiwitaxi',category:'Airport transfers',description:'Compare transfer options in supported destinations.',fallback:'https://kiwitaxi.tpx.gr/kXGnVh1E'},
    yesim:{"name":"Yesim","category":"Travel eSIM","description":"Find mobile data plans for your destination."},
    localrent:{"name":"Localrent.com","category":"Car rentals","description":"Explore local car rentals in supported destinations."},
    tiqets:{"name":"Tiqets","category":"Tours & activities","description":"Find museum and attraction tickets."},
    kiwi:{"name":"Kiwi.com","category":"Flights","description":"Explore flight itineraries with Kiwi.com."},
    gigsky:{"name":"GigSky","category":"Travel eSIM","description":"Explore international mobile data plans."},
    gettransfer:{"name":"GetTransfer.com","category":"Airport transfers","description":"Find private transfer options."},
    drimsim:{"name":"Drimsim","category":"Travel eSIM","description":"Explore mobile data options for travel."},
    getrentacar:{"name":"GetRentacar.com","category":"Car rentals","description":"Explore car hire options in supported locations."},
    gocity:{"name":"Go City","category":"Tours & activities","description":"Explore attraction passes in participating cities."},
    economybookings:{"name":"Economybookings.com","category":"Car rentals","description":"Compare car hire options."},
    bikesbooking:{"name":"BikesBooking.com","category":"Bike rentals","description":"Explore motorcycle and scooter rentals."},
    qeeq:{"name":"QEEQ","category":"Car rentals","description":"Explore car rental options for your trip."},
    wegotrip:{"name":"WeGoTrip","category":"Tours & activities","description":"Explore self-guided audio tours."},
    autoeurope:{"name":"AutoEurope","category":"Car rentals","description":"Explore car hire in supported destinations."},
    radicalstorage:{"name":"Radical Storage","category":"Luggage storage","description":"Find luggage storage locations."},
    intui:{"name":"intui.travel","category":"Airport transfers","description":"Explore transfer services at your destination."},
    saily:{"name":"Saily","category":"Travel eSIM","description":"Explore travel data plans."},
    kkday:{"name":"KKday","category":"Tours & activities","description":"Explore tours and experiences."}
  };
  const travelDirect = {"aviasales":"https://www.aviasales.com/","airhelp":"https://www.airhelp.com/","compensair":"https://compensair.com/","airalo":"https://www.airalo.com/","klook":"https://www.klook.com/","welcomepickups":"https://welcomepickups.com/","kiwitaxi":"https://kiwitaxi.com/","yesim":"https://yesim.tech","localrent":"https://localrent.com/en","tiqets":"https://tiqets.com","kiwi":"https://kiwi.com","gigsky":"https://app.gigsky.com","gettransfer":"https://gettransfer.com","drimsim":"https://w1.drimsim.com","getrentacar":"https://getrentacar.com","gocity":"https://gocity.com","economybookings":"https://www.economybookings.com","bikesbooking":"https://bikesbooking.com","qeeq":"https://qeeq.com","wegotrip":"https://wegotrip.com","autoeurope":"https://autoeurope.eu","radicalstorage":"https://radicalstorage.com","intui":"https://intui.travel","saily":"https://saily.com","kkday":"https://kkday.com"};
  const privacyAllows = category => !!window.SongaPrivacy?.allows(category);
  // Campaign landing links may prefill a route and departure date.
  const fareParams=new URLSearchParams(location.search);
  const fareAirport=(key,fallback)=>/^[A-Z]{3}$/.test(String(fareParams.get(key)||'').toUpperCase())?fareParams.get(key).toUpperCase():fallback;
  const fareDate=fareParams.get('date')||'';
  const fareState={origin:fareAirport('origin','NBO'),destination:fareAirport('destination','MBA'),date:/^\d{4}-\d{2}-\d{2}$/.test(fareDate)&&fareDate>=today()?fareDate:new Date(Date.now()+86400000).toISOString().slice(0,10),fares:[],status:'',message:'',request:0};
  function travelPartnerLink(key,placement,extra=''){
    const p=travelPartners[key];
    return '<a class="sg-travel-link" href="'+esc(travelDirect[key]||'/travel-offers')+'" rel="sponsored nofollow" data-travel-partner="'+esc(key)+'" data-travel-placement="'+esc(placement)+'"'+(extra?' data-fare-index="'+esc(extra)+'"':'')+'>Continue to '+esc(p.name)+' ↗</a>';
  }
  let travelCategory='All';
  function travelOffersPage(){
    const categories=['All','Flights','Flight disruption','Travel eSIM','Airport transfers','Tours & activities','Car rentals','Bike rentals','Luggage storage'];
    const offers=Object.entries(travelPartners).filter(([,p])=>travelCategory==='All'||p.category===travelCategory);
    return '<section class="sg-travel-page"><div class="sg-travel-heading"><span class="sg-host-kicker">SONGA · TRAVEL PARTNERS</span><h1>Plan the rest of your trip.</h1><p>Explore travel services from our partners. Songa may earn a commission when a qualifying purchase is made through these links.</p></div>'+
      '<nav class="sg-offer-filters" aria-label="Filter travel partners">'+categories.map(c=>'<button type="button" data-action="travel-category" data-category="'+esc(c)+'" aria-pressed="'+(travelCategory===c)+'">'+esc(c)+'</button>').join('')+'</nav>'+
      '<div class="sg-travel-grid">'+offers.map(([key,p])=>
        '<article class="sg-travel-card"><span class="sg-host-kicker">'+esc(p.category)+'</span><h2>'+esc(p.name)+'</h2><p>'+esc(p.description)+'</p>'+
        (key==='aviasales'?'<a class="sg-travel-link" href="/flights/fares" data-route="/flights/fares">Compare recent fares →</a>':travelPartnerLink(key,'travel-offers'))+'</article>'
      ).join('')+'</div><p><a href="/homes" data-route="/homes">Explore SongaHomes →</a> · <a href="/go/planb/dreamer" rel="sponsored nofollow">Explore Plan B Rentals →</a></p></section>';
  }
  function fareComparePage(){
    const f=fareState;
    const results=f.fares.map((r,i)=>'<article class="sg-travel-card"><span class="sg-host-kicker">RECENT OBSERVED FARE</span><h2>'+esc(r.airline||'Airline')+(r.flightNumber?' · '+esc(r.flightNumber):'')+'</h2><p>USD '+Number(r.price).toLocaleString()+' · '+(r.transfers===0?'Direct':r.transfers+' stop(s)')+' · '+esc(String(r.departure).slice(0,10))+'</p>'+travelPartnerLink('aviasales','fare-results',String(i))+'</article>').join('');
    return '<section class="sg-travel-page"><div class="sg-travel-heading"><span class="sg-host-kicker">SONGA · FLIGHT PRICES</span><h1>Compare recent flight prices.</h1><p>One-way fares recently observed by Aviasales. Prices and availability can change before checkout.</p></div>'+
      '<form id="sg-fare-form" class="sg-fare-form"><label>From (airport code)<input name="origin" maxlength="3" minlength="3" pattern="[A-Za-z]{3}" required value="'+esc(f.origin)+'"></label>'+
      '<label>To (airport code)<input name="destination" maxlength="3" minlength="3" pattern="[A-Za-z]{3}" required value="'+esc(f.destination)+'"></label>'+
      '<label>Departure<input name="date" type="date" min="'+today()+'" required value="'+esc(f.date)+'"></label><button type="submit" class="sg-primary" '+(f.status==='loading'?'disabled':'')+'>Compare fares</button></form>'+
      (f.status==='loading'?'<p role="status">Checking recent fares…</p>':'')+
      (f.message?'<p role="status">'+esc(f.message)+'</p>':'')+
      '<div class="sg-travel-grid">'+results+'</div><p>Prices are in USD. Check the partner for the final fare and baggage terms. Songa may earn a commission from qualifying bookings.</p>'+
      travelPartnerLink('aviasales','fare-search')+
      '<section class="sg-trip-extras"><h2>Finish planning your trip</h2><p>Explore optional services for your destination.</p><div>'+
      travelPartnerLink('airalo','fare-extras')+travelPartnerLink('welcomepickups','fare-extras')+
      travelPartnerLink('klook','fare-extras')+'</div></section></section>';
  }
  async function searchRecentFares(form){
    const fd=new FormData(form),f=fareState;
    f.origin=String(fd.get('origin')||'').toUpperCase();f.destination=String(fd.get('destination')||'').toUpperCase();f.date=String(fd.get('date')||'');
    f.fares=[];f.message='';f.status='loading';const request=++f.request;render();
    try{
      const q=new URLSearchParams({origin:f.origin,destination:f.destination,date:f.date});
      const res=await fetch('/api/travel/offers?'+q);const data=await res.json();
      if(request!==f.request)return;
      if(!res.ok)throw new Error(data.error||'Fare comparison is temporarily unavailable.');
      f.fares=Array.isArray(data.fares)?data.fares:[];
      f.message=data.alternativeDates?'No recent fares for the selected date. These are alternatives in the same month; check the date on each card.':f.fares.length?'Recent observations from Aviasales. Confirm the current price with the partner.':'No recent cached fares were found for this route and month. Check current prices with Aviasales.';
    }catch(e){if(request!==f.request)return;f.message=e.message||'Fare comparison is temporarily unavailable.';}
    finally{if(request===f.request){f.status='';if(state.page==='fare-compare')render();}}
  }
  function campaignLabel(value){
    return String(value||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,32);
  }
  function recordTravelClick(key,placement,at){
    if(!READY||!privacyAllows('analytics'))return;
    const clean=v=>String(v||'').slice(0,100);
    const body={partner:key,network:'travelpayouts',role:'dreamer',source:clean(at.utm_source)||'songa',
      medium:clean(at.utm_medium)||'referral',campaign:clean(at.utm_campaign)||null,
      content:clean(at.utm_content)||null,term:null,ad_id:clean(at.ad_id)||null,creative_id:clean(at.creative_id)||null,
      landing_path:location.pathname,destination_kind:placement};
    void fetch(BASE+'/rest/v1/songa_affiliate_clicks',{method:'POST',headers:authHeaders({Prefer:'return=minimal'}),
      body:JSON.stringify(body),keepalive:true}).catch(()=>{});
  }
  async function openTravelPartner(anchor){
    const key=anchor.dataset.travelPartner,p=travelPartners[key];if(!p)return;
    if(!privacyAllows('marketing')){if(travelDirect[key])location.assign(travelDirect[key]);return;}
    const placement=anchor.dataset.travelPlacement||'travel-offers',at=stayAttribution();
    recordTravelClick(key,placement,at);
    const index=anchor.dataset.fareIndex,selected=index===undefined?null:fareState.fares[Number(index)];
    const subId=['songa',key,campaignLabel(at.utm_campaign)||campaignLabel(placement)].join('-');
    let destination=p.fallback;
    try{
      const res=await fetch('/api/travel/offers',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({partner:key,subId,farePath:selected?.link||null})});
      if(res.ok){const data=await res.json();if(typeof data.url==='string'&&data.url.startsWith('https://'))destination=data.url;}
    }catch{}
    if(!destination){notify("This partner link is temporarily unavailable. Please try again.",true);return;}
    location.assign(destination);
  }
  function travelCampaignReport(){
    const rows=(state.stayAdminClicks||[]).filter(c=>c.network==='travelpayouts');
    const groups={};
    for(const row of rows){
      const key=[row.partner,row.source||'direct',row.campaign||'unlabelled'].join('|');
      groups[key]=(groups[key]||0)+1;
    }
    const lines=Object.entries(groups).sort((a,b)=>b[1]-a[1]).map(([key,count])=>{
      const [partner,source,campaign]=key.split('|');
      return '<tr><td>'+esc(partner)+'</td><td>'+esc(source)+'</td><td>'+esc(campaign)+'</td><td>'+count+'</td></tr>';
    }).join('');
    return '<section class="sb-admin-panel"><h2>Travelpayouts campaign clicks</h2><p>Latest 1,000 recorded affiliate clicks across Songa. Match campaign SubIDs to confirmed bookings in Travelpayouts reports before measuring return on ad spend.</p>'+
      (lines?'<div class="sb-table-wrap"><table class="sb-admin-table"><thead><tr><th>Partner</th><th>Source</th><th>Campaign</th><th>Clicks</th></tr></thead><tbody>'+lines+'</tbody></table></div>':'<p>No Travelpayouts clicks recorded yet.</p>')+
      '<a class="sb-secondary" href="https://app.travelpayouts.com/statistics/summary" rel="noopener">Open Travelpayouts reports ↗</a></section>';
  }

  function pageContent(){
    if(state.page==='fare-compare')return fareComparePage();
    if(state.page==='travel-offers')return travelOffersPage();
    if(state.page==='info')return publicInfoContent();
    if(state.page==='homes')return homesDirectoryPage();
    if(state.page==='home-messages')return homeMessagesPage();
    if(state.page==='host')return hostPage();
    if(state.page==='profile')return profilePage();
    if(state.page==='home-detail')return homeDetail();
    if(state.page==='staysbnb')return staybnbPage();
    if(state.page==='staysbnb-detail')return staybnbDetailPage();
    if(state.page==='staysbnb-dream')return staybnbDreamPage();
    if(state.page==='staysbnb-host')return staybnbHostPage();
    if(state.page==='staysbnb-admin')return staysbnbAdminPage();
    if(state.page==='staysbnb-growth')return staybnbGrowthPage()+(state.isStayAdmin?travelCampaignReport():'');
    if(state.page==='affiliate-dreamer'||state.page==='affiliate-host')return '<section class="sb-page sb-result-page"><div class="sb-result-card"><span class="sb-eyebrow">SONGA · SECURE PARTNER HANDOFF</span><h1>Taking you to <em>Plan B Rentals.</em></h1><p>Your referral is being recorded before you continue to the partner website.</p></div></section>';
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
    const tabs=[['live','Jetlag','/jetlag'],['flights','Flights','/flights'],['my-flights','My flights','/my-flights'],['staysbnb','Homes','/homes'],['host','Host','/host']];
    const mobileTabs=[['live','Jetlag','/jetlag'],['flights','Flights','/flights'],['my-flights','My flights','/my-flights'],['staysbnb','Homes','/homes'],['host','Host','/host']];
    return '<div class="sg-app '+(state.page==='live'?'is-journey-feed':'')+'">'+songa2027GlobalSkyMarkup()+'<header class="sg-header"><a class="sg-brand" href="/" data-route="/"><span class="sg-mark"><img src="/songa-logo.svg" alt="" /></span><b>songa<span>.</span></b></a>'+
      '<nav class="sg-nav" aria-label="Main navigation">'+tabs.map(t=>'<button type="button" data-page="'+t[0]+'" data-path="'+t[2]+'">'+t[1]+'</button>').join('')+'</nav>'+
      '<div class="sg-header-user">'+(is2027WelcomeWindow()?'<button class="sg-2027-header-prints" type="button" data-action="open-2027-prints">✦ Prints</button>':'')+'<button class="sg-desktop-post" type="button" data-action="post">＋ Post Jetlag</button>'+(state.user?'<button class="sg-jetlag-button" data-action="jetlag" title="Your Jetlag activity">✦ Jetlag'+(state.jetlagUnread?'<b>'+state.jetlagUnread+'</b>':'')+'</button><button class="sg-user-name" data-action="profile" title="Your profile">Hi, '+esc(accountName())+' <span>⌄</span></button>':'<button class="sg-signin" data-action="login">Sign in</button>')+'</div></header>'+
      '<div class="sg-search-row">'+flightSearchForm()+'<button class="sg-post-open" data-action="post">＋ Post Jetlag</button></div>'+
      discoveryRail()+
      '<nav class="sg-travel-shortcuts" aria-label="Travel booking tools"><a href="/flights/fares" data-route="/flights/fares">Compare flight prices ↗</a><a href="/travel-offers" data-route="/travel-offers">Travel partners ↗</a></nav>'+
      announcementMarkup()+
      '<div class="sg-context"><span>'+(state.page==='live'&&state.user?esc(greeting()):pageTitle())+'</span><span class="sg-context-right">'+(state.page==='live'?'TRAVEL · FLIGHTS · STAYS':state.page==='flights'?'FLIGHTAWARE · LIVE DATA':state.page==='homes'?'HOSTS · HOMES · STAYS':state.page==='staysbnb'?'HOMES · HOTELS · VILLAS · B&BS':'SONGA SOCIAL')+'</span></div>'+
      '<main id="sg-main"></main><section class="sg-partnership" aria-labelledby="sg-partnership-title"><div><span class="sg-partnership-label">PARTNER WITH SONGA</span><h2 id="sg-partnership-title">Let’s work together.</h2><p>Are you in aviation, hospitality or travel? We’d love to hear how we can partner.</p></div><a class="sg-partnership-link" href="mailto:owenroki73@gmail.com,25lingtech@gmai.com?subject=Partner%20with%20Songa">Email the partnership team <span aria-hidden="true">↗</span></a></section><footer class="sg-site-footer"><a href="/about" data-route="/about">About</a><a href="/services" data-route="/services">Services</a><a href="/connect" data-route="/connect">Connect</a><a href="/privacy" data-route="/privacy">Privacy</a><a href="/terms" data-route="/terms">Terms</a><a href="/travel-offers" data-route="/travel-offers">Travel partners</a><button type="button" data-privacy-open>Cookie settings · Your Privacy</button></footer>'+
      '<nav class="sg-bottom-nav" aria-label="Mobile navigation">'+mobileTabs.slice(0,2).map(t=>'<button data-page="'+t[0]+'" data-path="'+t[2]+'"><i>'+({live:'◉',flights:'✈','my-flights':'◷',community:'☷',homes:'⌂',staysbnb:'⌂',host:'＋'}[t[0]])+'</i><span>'+t[1]+'</span></button>').join('')+
      '<button class="sg-post-tab" data-action="post" aria-label="Post a Moment"><i>＋</i><span>Post</span></button>'+
      mobileTabs.slice(2).map(t=>'<button data-page="'+t[0]+'" data-path="'+t[2]+'"><i>'+({live:'◉',flights:'✈','my-flights':'◷',community:'☷',homes:'⌂',staysbnb:'⌂',host:'＋'}[t[0]]||'•')+'</i><span>'+t[1]+'</span></button>').join('')+'</nav>'+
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
      '<div class="sg-host-inbox"><div class="sg-panel-head"><span>PRIVATE CONVERSATIONS</span><h2>Guest chat</h2></div>'+(state.hostConversations.length?state.hostConversations.map(c=>'<article class="sg-host-enquiry"><b>'+esc(state.hostHomes.find(h=>String(h.id)===String(c.property_id))?.title||'Your property')+'</b><small>Guest conversation · '+esc(when(c.last_message_at))+'</small><button type="button" data-action="open-home-chat" data-id="'+esc(c.property_id)+'" data-conversation-id="'+esc(c.id)+'">Open conversation ↗</button></article>').join(''):'<p class="sg-muted">Private guest conversations will appear here when travellers message your published properties.</p>')+'</div>'+
      hostBookingCalendar()+
      '<div class="sg-host-inbox"><div class="sg-panel-head"><span>GUEST MESSAGES</span><h2>Enquiries inbox</h2></div>'+(state.hostEnquiries.length?state.hostEnquiries.map(enq=>bookingFromEnquiry(enq)?bookingHostCard(enq):'<article class="sg-host-enquiry"><b>'+esc(enq.sender_name)+'</b><small>'+esc(state.hostHomes.find(h=>h.id===enq.property_id)?.title||'Your property')+' · '+esc(when(enq.created_at))+'</small><p>'+esc(enq.message)+'</p><a href="mailto:'+encodeURIComponent(enq.sender_email)+'">'+esc(enq.sender_email)+'</a>'+(enq.sender_phone?'<span> · '+esc(enq.sender_phone)+'</span>':'')+'<label>Status <select data-enquiry-status="'+esc(enq.id)+'"><option value="new"'+(enq.status==='new'?' selected':'')+'>New</option><option value="contacted"'+(enq.status==='contacted'?' selected':'')+'>Contacted</option><option value="qualified"'+(enq.status==='qualified'?' selected':'')+'>Qualified</option><option value="closed"'+(enq.status==='closed'?' selected':'')+'>Closed</option></select></label></article>').join(''):'<p class="sg-muted">Guest enquiries will appear here.</p>')+'</div>'+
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
  const BOOKING_SOURCE='songa-booking-request', BOOKING_PREFIX='SONGA_BOOKING_V1\n';
  function bookingFromEnquiry(row){
    if(!row||row.enquiry_source!==BOOKING_SOURCE||!String(row.message||'').startsWith(BOOKING_PREFIX))return null;
    try{const b=JSON.parse(row.message.slice(BOOKING_PREFIX.length));return b&&typeof b.checkIn==='string'&&typeof b.checkOut==='string'?b:null}catch{return null}
  }
  function bookingNights(start,end){
    const parse=d=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(d))return NaN;const t=Date.parse(d+'T00:00:00Z');return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===d?t:NaN};
    return (parse(end)-parse(start))/86400000;
  }
  function bookingMoney(amount,currency){return amount!==null&&Number.isFinite(Number(amount))?String(currency||'KES')+' '+Number(amount).toLocaleString('en-KE',{maximumFractionDigits:2}):'Price to be agreed'}
  function bookingStatus(row){return row.status==='qualified'?'Request accepted':row.status==='closed'?'Request closed':row.status==='contacted'?'In discussion':'Awaiting host response'}
  function bookingHostCard(row){
    const b=bookingFromEnquiry(row), h=state.hostHomes.find(x=>String(x.id)===String(row.property_id));
    return '<article class="sg-host-enquiry"><b>'+esc(h?.title||'Property')+' · '+esc(row.sender_name)+'</b><small>'+esc(bookingStatus(row))+'</small><p>'+esc(b.checkIn+' → '+b.checkOut+' · '+b.guests+' guests')+'</p><p>Estimated stay total · '+esc(bookingMoney(b.estimatedTotal,b.currency))+'</p>'+(b.notes?'<p>'+esc(b.notes)+'</p>':'')+'<a href="mailto:'+encodeURIComponent(row.sender_email)+'">'+esc(row.sender_email)+'</a><label>Request status <select data-enquiry-status="'+esc(row.id)+'">'+[['new','Awaiting response'],['contacted','In discussion'],['qualified','Accept request'],['closed','Close request']].map(([v,l])=>'<option value="'+v+'"'+(row.status===v?' selected':'')+'>'+l+'</option>').join('')+'</select></label></article>';
  }
  function hostBookingCalendar(){
    const month=state.hostBookingMonth||currentFlightDate().slice(0,7),first=new Date(month+'-01T00:00:00Z');
    if(!Number.isFinite(first.getTime()))return '';
    const count=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
    const requests=state.hostEnquiries.map(row=>({row,b:bookingFromEnquiry(row)})).filter(x=>x.b&&x.row.status!=='closed');
    const cells=Array.from({length:count},(_,i)=>{
      const day=month+'-'+String(i+1).padStart(2,'0'),hits=requests.filter(x=>x.b.checkIn<=day&&day<x.b.checkOut);
      return '<div style="min-height:42px;padding:4px;border:1px solid #d8dfe5;border-radius:5px"><b>'+String(i+1)+'</b>'+(hits.length?'<small style="display:block">'+hits.length+' req.</small>':'')+'</div>';
    }).join('');
    return '<div class="sg-host-inbox"><div class="sg-panel-head"><span>REQUEST SCHEDULE</span><h2>Stay calendar</h2><p>Requested nights across your listings. This does not reserve inventory.</p></div><div><button type="button" data-action="booking-month-prev">←</button> <b>'+esc(first.toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'}))+'</b> <button type="button" data-action="booking-month-next">→</button></div><div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin-top:8px">'+Array.from({length:(first.getUTCDay()+6)%7},()=>'<div></div>').join('')+cells+'</div></div>';
  }
  function shiftBookingMonth(delta){const d=new Date((state.hostBookingMonth||currentFlightDate().slice(0,7))+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+delta);state.hostBookingMonth=d.toISOString().slice(0,7);render()}
  function bookingModal(id){
    const h=state.homes.find(x=>String(x.id)===String(id));
    if(!h)return notify('This stay is no longer available.',true);
    if(!state.user){loginModal();notify('Sign in to request a stay.');return}
    if(String(h.owner_id||'')===String(state.user.id))return notify('This is your own listing.',true);
    if((h.rental_period||'night')!=='night'||!(Number(h.nightly_rate)>0)||h.available===false)return notify('Ask the host about availability and pricing.',true);
    modal('<div class="sg-modal-kicker">SONGAHOMES · STAY REQUEST</div><h2>Request '+esc(h.title)+'</h2><p>Nightly rate · '+esc(bookingMoney(h.nightly_rate,h.currency))+' · Up to '+esc(h.max_guests||1)+' guests</p><form id="sg-booking-form" class="sg-form" data-id="'+esc(h.id)+'"><label>Check-in<input name="check_in" type="date" min="'+currentFlightDate()+'" required></label><label>Check-out<input name="check_out" type="date" min="'+currentFlightDate()+'" required></label><label>Guests<input name="guests" type="number" min="1" max="'+esc(h.max_guests||1)+'" value="1" required></label><label>Message to host<textarea name="notes" maxlength="2000" rows="3"></textarea></label><p id="sg-booking-estimate" aria-live="polite">Choose dates to see the estimate.</p><small>Price is an estimate before fees. The host must confirm availability and final terms.</small><button class="sg-primary" type="submit">Send stay request</button></form>');
  }
  function bookingEstimate(form){
    const h=state.homes.find(x=>String(x.id)===String(form.dataset.id)),fd=new FormData(form),a=String(fd.get('check_in')||''),z=String(fd.get('check_out')||''),n=bookingNights(a,z);
    const total=h&&n>0&&n<=90?Math.round(n*Number(h.nightly_rate)*100)/100:null;
    const label=$('#sg-booking-estimate');if(label)label.textContent=total===null?'Choose a valid stay of 1–90 nights.':n+' nights · Estimated total '+bookingMoney(total,h.currency);
    return {h,a,z,n,total,guests:Number(fd.get('guests')),notes:String(fd.get('notes')||'').trim()};
  }
  async function submitBooking(form){
    if(!state.user)throw new Error('Sign in to request a stay.');
    const {h,a,z,n,total,guests,notes}=bookingEstimate(form);
    if(!h||(h.rental_period||'night')!=='night'||h.available===false||!(Number(h.nightly_rate)>0)||!Number.isInteger(n)||n<1||n>90||a<currentFlightDate()||total===null||!Number.isInteger(guests)||guests<1||guests>Number(h.max_guests||1))throw new Error('Check your dates and guest count.');
    const body={checkIn:a,checkOut:z,guests,estimatedTotal:total,currency:h.currency||'KES',notes};
    await rest('songa_home_enquiries','',{method:'POST',body:{property_id:h.id,user_id:state.user.id,sender_name:accountName(),sender_email:state.user.email||'',sender_phone:'',message:BOOKING_PREFIX+JSON.stringify(body),enquiry_source:BOOKING_SOURCE}});
    record2027Activity('booking',{id:makeAttributionId(),label:h.title,place:[h.city,h.country].filter(Boolean).join(', ')});
    $('#sg-modal').innerHTML='';notify('Stay request sent to the host. View it in your stay messages.');
  }
  async function loadGuestBookings(){
    state.guestBookingRequests=[];if(!state.user||!READY)return;
    try{state.guestBookingRequests=await rest('songa_home_enquiries','select=id,property_id,message,enquiry_source,status,created_at&user_id=eq.'+encodeURIComponent(state.user.id)+'&enquiry_source=eq.'+BOOKING_SOURCE+'&order=created_at.desc&limit=100')}
    catch(error){console.warn('[SongaHomes] Stay requests unavailable',error)}
  }
  function guestBookingPanel(){
    const rows=(state.guestBookingRequests||[]).filter(bookingFromEnquiry);
    return '<div class="sb-message-list"><h2>Your stay requests</h2>'+(rows.length?rows.map(row=>{
      const b=bookingFromEnquiry(row),h=state.homes.find(x=>String(x.id)===String(row.property_id));
      return '<article class="sb-message-card"><div class="sb-message-copy"><b>'+esc(h?.title||'Songa stay')+'</b><small>'+esc(bookingStatus(row))+'</small><p>'+esc(b.checkIn+' → '+b.checkOut+' · '+b.guests+' guests')+'</p><p>Estimated total · '+esc(bookingMoney(b.estimatedTotal,b.currency))+'</p></div></article>';
    }).join(''):'<p>No stay requests yet.</p>')+'</div>';
  }
  function homeDetail(){
    const h=state.selectedHome||state.homes.find(x=>String(x.id)===decodeURIComponent(state.route.split('/').pop())||String(x.slug)===decodeURIComponent(state.route.split('/').pop()));
    if(!h)return '<section class="sg-panel"><p>Loading this stay…</p></section>';
    return '<section class="sg-detail"><button data-action="back-homes" class="sg-back">← Homes</button>'+homeCard(h,0)+
      '<section class="sg-panel"><h2>Amenities</h2><p>'+esc((h.amenities||[]).join(' · ')||'Ask the host for details.')+'</p><p>'+esc(h.description||'')+'</p>'+
      '<p>Guest reviews are shown on verified listings when available.</p>'+
      '<button class="sg-primary" data-action="request-home-booking" data-id="'+esc(h.id)+'">Request a stay</button> <button class="sg-secondary" data-action="contact-home" data-id="'+esc(h.id)+'">Contact host</button></section></section>';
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
      communityNameFields()+'<div class="sg-text-only-prompt"><b>TEXT-ONLY POSTS WELCOME</b><span>Write your update and post it without attaching anything. Photos and videos are optional.</span></div><label>Add a photo or video · optional<input name="media" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"></label>'+
      '<small class="sg-upload-note">Text posts publish immediately. Add a photo/video only when it adds something to your story (up to 50 MB).</small>'+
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
    if(aiIntent&&!['homes','staysbnb'].includes(state.page)){await askSongaAI(query);return}
    const parsed=parseHomeSearch(query);state.homeQuery=query;state.homeBudget=parsed.budget;state.homeCurrency=parsed.currency;state.homeGuests=parsed.guests;
    record2027Activity('search',{id:'stay-'+query.toLowerCase(),label:'Stay search: '+query});
    state.page='staysbnb';state.route='/homes?q='+encodeURIComponent(query);history.pushState({},'',state.route);await loadHomes();render();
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
    trackedFlightSearch=null;
    state.flightQuery=String(number||'').trim().toUpperCase();
    state.flightSearchOpen=true;state.searchFlights=[];state.flightSearchError='';state.loading=true;render();
    try{
      if(!READY)throw new Error('Flight search needs the existing Songa Supabase connection.');
      const data=await searchProviderFlights({flightNumber:state.flightQuery,travelDate:currentFlightDate()});
      state.searchFlights=(data.flights||[]).map(normalizeFlight);
      if(state.searchFlights.length)record2027Activity('search',{id:'flight-'+state.flightQuery,label:state.flightQuery});
      if(state.searchFlights.length){
        trackedFlightSearch={number:state.flightQuery,date:currentFlightDate(),started:Date.now(),checked:Date.now(),busy:false,flights:new Map(state.searchFlights.map(f=>[String(f.providerFlightId||f.id),f]))};
      }
      state.searchFlights.filter(disrupted).forEach(f=>announce({type:'flight',flightNumber:f.flightNumber,title:(f.flightNumber||'Flight')+' · '+niceStatus(f.status),detail:'FlightAware currently reports '+niceStatus(f.status)+(Number(f.departureDelayMinutes||f.arrivalDelayMinutes||0)>0?' · delay '+Number(f.departureDelayMinutes||f.arrivalDelayMinutes)+' min':'')+'. Confirm with your airline.',cta:'Flight details'}));
    }catch(e){state.searchFlights=[];state.flightSearchError=e.message||'Flight search failed.';}
    finally{
      state.loading=false;render();
      if(state.flightSearchError)notify('Flight search failed: '+state.flightSearchError,true);
      else if(state.searchFlights.length)notify('Flight details loaded from FlightAware AeroAPI.');
      else notify('No provider flights matched '+state.flightQuery+'.');
    }
  }
  function flightUpdateSignature(f){
    return JSON.stringify([f.status,f.departureDelayMinutes,f.arrivalDelayMinutes,f.estimatedDeparture,f.estimatedArrival,f.actualDeparture,f.actualArrival,f.gate,f.terminal]);
  }
  async function refreshTrackedFlightSearch(){
    const tracked=trackedFlightSearch;
    if(!tracked||tracked.busy||document.hidden)return;
    if(Date.now()-tracked.started>FLIGHT_TRACK_WINDOW_MS||tracked.date!==currentFlightDate()){trackedFlightSearch=null;return;}
    if(Date.now()-tracked.checked<FLIGHT_REFRESH_MS)return;
    tracked.busy=true;tracked.checked=Date.now();
    try{
      const data=await searchProviderFlights({flightNumber:tracked.number,travelDate:tracked.date});
      if(trackedFlightSearch!==tracked)return;
      const flights=(Array.isArray(data.flights)?data.flights:[]).map(normalizeFlight);
      for(const f of flights){
        const key=String(f.providerFlightId||f.id),previous=tracked.flights.get(key);
        if(previous&&flightUpdateSignature(previous)!==flightUpdateSignature(f)){
          const delay=Math.max(0,Number(f.departureDelayMinutes||0),Number(f.arrivalDelayMinutes||0));
          announce({type:'flight',flightNumber:f.flightNumber,title:(f.flightNumber||tracked.number)+' · '+niceStatus(f.status),detail:'FlightAware updated the flight details'+(delay?' · delay '+delay+' min':'')+'. Confirm instructions with your airline.',cta:'Flight details'});
        }
        tracked.flights.set(key,f);
      }
      if(state.flightSearchOpen&&state.flightQuery===tracked.number){
        state.searchFlights=flights;state.flightSearchError='';render();
      }
      if(flights.length&&flights.every(f=>['Landed','Cancelled','Diverted'].includes(f.status)))trackedFlightSearch=null;
    }catch(error){
      if(state.flightSearchOpen&&state.flightQuery===tracked.number)notify('Flight refresh unavailable. Showing the last successful update.',true);
    }finally{tracked.busy=false;}
  }
  async function searchAirport(code,direction){
    state.flightQuery=String(code||'').trim().toUpperCase();
    state.flightSearchOpen=true;state.searchFlights=[];state.flightSearchError='';state.loading=true;render();
    try{
      if(!READY)throw new Error('Airport search needs the existing Songa Supabase connection.');
      const data=await searchProviderFlights({airport:state.flightQuery,direction:direction,travelDate:TODAY});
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
    f=normalizeFlight(f);
    if(f.dataMode!=='live')throw new Error('Search for a live flight before saving it.');
    const result=await fn('watch-flight',{operation:'add',flight:f});
    if(!result.row?.id)throw new Error('The flight watch could not be saved. Please try again.');
    const saved=watchFlightFromRow(result.row);
    state.watches=[saved,...state.watches.filter(w=>w._watchId!==saved._watchId)];
    await loadWatches(true);
    if(typeof record2027Activity==='function')record2027Activity('flight',{id:String(saved.providerFlightId||saved.id||saved._watchId||''),label:saved.flightNumber||f.flightNumber||'Flight',from:saved.origin?.code||'',to:saved.destination?.code||'',place:[saved.origin?.city,saved.destination?.city].filter(Boolean).join(' → ')});
    notify('Flight saved to My Flights. Live alert delivery is not yet confirmed.');
  }
  async function loadHostHomes(force){
    if(state.hostHomesLoaded&&!force)return;
    state.hostHomes=[];state.hostEnquiries=[];state.hostConversations=[];state.pendingHomes=[];state.isHomesAdmin=false;state.hostHomesError='';
    if(!state.user||!READY)return;
    state.hostHomesLoaded=true;
    try{
      state.hostHomes=await rest('songa_homes','select=id,owner_id,title,description,city,country,county,neighborhood,address,property_type,currency,nightly_rate,rental_period,bedrooms,bathrooms,max_guests,amenities,status,available,created_at,contact_phone,slug&owner_id=eq.'+encodeURIComponent(state.user.id)+'&order=created_at.desc&limit=50');
      const membership=await rest('songa_homes_admins','select=user_id&user_id=eq.'+encodeURIComponent(state.user.id)+'&limit=1');
      state.isHomesAdmin=membership.length>0;
      if(state.isHomesAdmin){
        state.pendingHomes=await rest('songa_homes','select=id,title,city,country,host_display_name,created_at,status&status=eq.pending_review&order=created_at.asc&limit=100');
        state.hostEnquiries=await rest('songa_home_enquiries','select=id,property_id,sender_name,sender_email,sender_phone,message,enquiry_source,status,created_at&order=created_at.desc&limit=100');
      }else if(state.hostHomes.length){
        const ids=state.hostHomes.map(h=>h.id).join(',');
        state.hostEnquiries=await rest('songa_home_enquiries','select=id,property_id,sender_name,sender_email,sender_phone,message,enquiry_source,status,created_at&property_id=in.('+ids+')&order=created_at.desc&limit=100');
      }
      state.hostConversations=await rest('songa_home_conversations','select=id,property_id,guest_user_id,last_message_at,status&host_user_id=eq.'+encodeURIComponent(state.user.id)+'&order=last_message_at.desc&limit=100');
    }catch(e){state.hostHomesError=e.message||'Could not load host properties or enquiries.'}
    if(state.page==='host')render();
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
    try{if(files.length)await uploadHomeMedia(row[0].id,files);}catch(uploadError){await rest('songa_homes','id=eq.'+encodeURIComponent(row[0].id),{method:'DELETE',prefer:'return=minimal'}).catch(()=>{});throw uploadError;}
    record2027Activity('stay',{id:String(row[0].id),label:title,place:[city,country].filter(Boolean).join(', ')});
    await loadHostHomes();
    notify('Your property has been submitted for review.');render();
  }
  async function createSocialPost(form){
    if(!state.user)throw new Error('Sign in to post.');
    const fd=new FormData(form),mediaField=form.querySelector('[name=media]'),file=mediaField&&mediaField.files?mediaField.files[0]:null;
    const caption=String(fd.get('caption')||'').trim();
    if(!caption&&!file)throw new Error('Write a text update or add a photo/video.');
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
    const postBody={owner_id:state.user.id,author_display_name:communityPostName(fd),title,caption,post_type:postType,moment_type:momentType,destination:String(fd.get('destination')||'').trim()||null,location_label:String(fd.get('location_label')||'').trim()||null,media_type:mediaType,media_url:mediaUrl,status:'published',visibility:'public'};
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
    if(inserted&&inserted[0]){announcedPostIds.add(String(inserted[0].id));upsertPublicPost(inserted[0],false);record2027Activity('moment',{id:String(inserted[0].id),label:caption.slice(0,80)||'Jetlag moment'});}
    state.postsLoaded=false;
    await loadPosts(true);
    await loadEngagement();render();announce({type:'post',id:inserted&&inserted[0]&&inserted[0].id,title:'Your post is live on Songa',detail:'Everyone in the public Jetlag stream can see it now.',cta:'View Jetlag'});
  }
  async function contactHome(id){
    const h=state.homes.find(x=>String(x.id)===String(id));if(!h){notify('This stay is no longer available.',true);return}
    if(state.user&&h.owner_id){await openHomeChat(id);return;}
    const phone=String(h.whatsapp_number||h.contact_phone||'').replace(/\D/g,'');
    modal('<div class="sg-modal-kicker">MESSAGE THE HOST</div><h2>Ask about '+esc(h.title)+'</h2><p>Sign in to start a private SongaHomes conversation, or send a one-off enquiry without an account.</p>'+(state.user?'<p class="sg-form-message">This property is not yet enabled for in-app chat. You can still send an enquiry below.</p>':'<button type="button" class="sg-primary" data-action="login">Sign in to start a private chat</button>')+(phone?'<a class="sg-secondary sg-whatsapp-cta" target="_blank" rel="noopener" href="https://wa.me/'+esc(phone)+'?text='+encodeURIComponent('Hello, I found '+h.title+' on Songa. Is it available?')+'">Chat on WhatsApp ↗</a>':'')+
      '<form id="sg-enquiry-form" class="sg-form" data-id="'+esc(h.id)+'"><label>Your name<input name="name" required minlength="2" maxlength="120" value="'+esc(state.user?accountName():'')+'"></label><label>Email<input name="email" type="email" required maxlength="254" value="'+esc(state.user?.email||'')+'"></label><label>Phone (optional)<input name="phone" maxlength="30"></label><label>Message<textarea name="message" required minlength="5" maxlength="3000">Is this stay available for my dates?</textarea></label><button class="sg-primary">Send enquiry</button></form>');
  }
  async function loadGuestConversations(force){
    await loadGuestBookings();
    if(!state.user||!READY){state.guestConversations=[];state.guestConversationPreviews={};return;}
    try{
      const rows=await rest('songa_home_conversations','select=id,property_id,host_user_id,last_message_at,status&guest_user_id=eq.'+encodeURIComponent(state.user.id)+'&order=last_message_at.desc&limit=100');
      state.guestConversations=Array.isArray(rows)?rows:[];
      const ids=state.guestConversations.map(c=>c.id).filter(Boolean);
      state.guestConversationPreviews={};
      if(ids.length){
        const messages=await rest('songa_home_messages','select=id,conversation_id,sender_id,body,created_at&conversation_id=in.('+ids.join(',')+')&order=created_at.desc&limit=300');
        for(const m of messages||[])if(!state.guestConversationPreviews[m.conversation_id])state.guestConversationPreviews[m.conversation_id]=m;
      }
    }catch(error){state.guestConversations=[];state.guestConversationPreviews={};console.warn('[SongaHomes] Guest inbox unavailable',error);}
  }
  function homeMessagesPage(){
    if(!state.user)return '<section class="sb-page sb-messages-page"><div class="sb-directory-hero"><span class="sb-eyebrow">SONGAHOMES · PRIVATE INBOX</span><h1>Your stay chats,<br><em>all in one place.</em></h1><p>Sign in to view private conversations with SongaHomes hosts.</p><button type="button" class="sb-primary" data-action="login">Sign in to messages ↗</button></div></section>';
    const rows=state.guestConversations||[];
    const cards=rows.map(c=>{
      const h=state.homes.find(x=>String(x.id)===String(c.property_id));
      const preview=state.guestConversationPreviews[c.id];
      return '<article class="sb-message-card"><div class="sb-message-avatar">⌂</div><div class="sb-message-copy"><b>'+esc(h?.title||'SongaHomes property')+'</b><small>'+esc([h?.city,h?.country].filter(Boolean).join(' · ')||'Private host conversation')+' · '+esc(when(c.last_message_at))+'</small><p>'+esc(preview?.body||'Conversation started. Send a message to continue.')+'</p></div><button type="button" data-action="open-home-chat" data-id="'+esc(c.property_id)+'" data-conversation-id="'+esc(c.id)+'">Open chat ↗</button></article>';
    }).join('');
    return '<section class="sb-page sb-messages-page"><header class="sb-directory-hero"><span class="sb-eyebrow">SONGAHOMES · PRIVATE INBOX</span><h1>Every stay chat.<br><em>In one place.</em></h1><p>Ask hosts about availability, pricing, amenities and house rules. Keep the conversation in Songa while you decide.</p><div class="sb-directory-actions"><a href="/homes" data-route="/homes">Explore stays ↗</a><a href="/homes/listings" data-route="/homes/listings">Browse properties ↗</a></div></header>'+guestBookingPanel()+'<div class="sb-message-list">'+(cards||'<div class="sb-empty-state"><b>No conversations yet.</b><span>Open a SongaHomes listing and choose Message host to start a private conversation.</span><a href="/homes/listings" data-route="/homes/listings">Find a property ↗</a></div>')+'</div></section>';
  }
  async function loadHomeChatMessages(conversationId){
    state.homeChatLoading=true;
    try{state.homeChatMessages=await rest('songa_home_messages','select=id,conversation_id,sender_id,body,created_at&conversation_id=eq.'+encodeURIComponent(conversationId)+'&order=created_at.asc&limit=200');}
    finally{state.homeChatLoading=false;}
  }
  function homeChatBubbles(messages){return (messages||[]).map(m=>'<article class="sg-chat-bubble '+(m.sender_id===state.user?.id?'is-outgoing':'is-incoming')+'"><p>'+esc(m.body)+'</p><time>'+esc(when(m.created_at))+'</time></article>').join('')}
  function homeChatMarkup(h,conversation){
    const messages=state.homeChatMessages||[];
    const bubbles=homeChatBubbles(messages);
    return '<div class="sg-modal-kicker">SONGAHOMES · PRIVATE CHAT</div><h2>'+esc(h?.title||'Your stay conversation')+'</h2><p class="sg-chat-caption">Talk through availability, rates, house rules and the details that matter before you make a decision.</p><button type="button" class="sg-chat-refresh" data-action="refresh-home-chat">Refresh conversation ↻</button><div class="sg-chat-thread" id="sg-home-chat-thread">'+(bubbles||'<div class="sg-chat-empty"><b>Start the conversation.</b><span>Ask about dates, total price, inclusions, check-in or anything else you need to know.</span></div>')+'</div><form id="sg-home-chat-form" class="sg-form sg-home-chat-form" data-conversation-id="'+esc(conversation.id)+'"><label>Message<textarea name="body" required maxlength="4000" rows="3" placeholder="Write a message to the host…"></textarea></label><button class="sg-primary" type="submit">Send message ↗</button></form><small class="sg-chat-safety">Keep agreements, payment and cancellation terms in writing. Songa does not collect stay payments.</small>';
  }
  async function openHomeChat(propertyId,conversationId){
    if(!state.user){loginModal();notify('Sign in to start a private conversation.');return;}
    const h=state.homes.concat(state.hostHomes).find(x=>String(x.id)===String(propertyId));
    if(!h){notify('This property is not available for chat.',true);return;}
    if(!conversationId&&String(h.owner_id||'')===String(state.user.id)){notify('This is your own listing. Open your Host Studio inbox to reply to guests.');return;}
    let conversation=null;
    if(conversationId){const rows=await rest('songa_home_conversations','select=id,property_id,guest_user_id,host_user_id,status&id=eq.'+encodeURIComponent(conversationId)+'&limit=1');conversation=rows[0]||null;}
    else{
      const rows=await rest('songa_home_conversations','select=id,property_id,guest_user_id,host_user_id,status&property_id=eq.'+encodeURIComponent(propertyId)+'&guest_user_id=eq.'+encodeURIComponent(state.user.id)+'&limit=1');
      conversation=rows[0]||null;
      if(!conversation){if(!h.owner_id)throw new Error('This listing does not yet have a Songa host account for private chat. Send a standard enquiry instead.');const created=await rest('songa_home_conversations','',{method:'POST',body:{property_id:propertyId,guest_user_id:state.user.id,host_user_id:h.owner_id,status:'open'},prefer:'return=representation'});conversation=Array.isArray(created)?created[0]:created;}
    }
    if(!conversation)throw new Error('This conversation could not be opened.');
    state.activeHomeConversation=conversation;await loadHomeChatMessages(conversation.id);modal(homeChatMarkup(h,conversation));
  }
  async function submitHomeChat(form){
    if(!state.user)throw new Error('Sign in to send a message.');
    const body=String(new FormData(form).get('body')||'').trim();if(!body)throw new Error('Write a message first.');
    const conversationId=form.dataset.conversationId;
    await rest('songa_home_messages','',{method:'POST',body:{conversation_id:conversationId,sender_id:state.user.id,body},prefer:'return=minimal'});
    const c=state.activeHomeConversation;const h=state.homes.concat(state.hostHomes).find(x=>String(x.id)===String(c?.property_id));
    record2027Activity('message',{id:makeAttributionId(),label:h?.title||'SongaHomes chat',place:h?.city||''});
    await loadHomeChatMessages(conversationId);if(c&&h)modal(homeChatMarkup(h,c));notify('Message sent.');
  }
  async function whatsappStatus(){
    if(!state.user)return;
    try{const d=await fn(CONFIG.whatsappLinkFunction||'whatsapp-link',{action:'status'});state.whatsapp=d.connection||null;state.whatsappMessage=d.twilioConfigured?'WhatsApp alerts are available.':'WhatsApp delivery is not configured yet.'}
    catch(e){state.whatsappMessage=e.message}
    render();
  }

  function localDateStamp(){
    const d=new Date();
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }
  function printsStorageKey(){return SONGA_2027_PRINTS_KEY;}
  function read2027Prints(){
    try{
      const data=JSON.parse(localStorage.getItem(printsStorageKey())||'{}');
      return {events:Array.isArray(data.events)?data.events:[]};
    }catch{return {events:[]};}
  }
  function write2027Prints(data){
    try{localStorage.setItem(printsStorageKey(),JSON.stringify({events:(data.events||[]).slice(-400)}));}
    catch{notify('Your 2027 Prints could not be saved on this device. Check available storage.',true);}
  }
  function record2027Activity(type,details){
    const info=details||{},date=String(info.date||localDateStamp());
    if(!date.startsWith('2027-'))return;
    const data=read2027Prints();
    const id=String(info.id||type+'-'+date+'-'+(info.label||info.place||Date.now()));
    if(data.events.some(x=>x&&x.type===type&&String(x.id)===id))return;
    data.events.push({
      id,type,date,label:String(info.label||info.flightNumber||info.place||'').slice(0,120),
      place:String(info.place||'').slice(0,120),from:String(info.from||'').slice(0,12),
      to:String(info.to||'').slice(0,12),country:String(info.country||'').slice(0,80),createdAt:new Date().toISOString()
    });
    write2027Prints(data);
  }
  function is2027WelcomeWindow(){
    const now=new Date(),start=new Date(2026,11,31,0,0,0),end=new Date(2027,0,16,0,0,0);
    return now>=start&&now<end;
  }
  function cached2027Formatter(cache,zone,options){
    if(!cache.has(zone))cache.set(zone,new Intl.DateTimeFormat('en-GB',Object.assign({timeZone:zone},options)));
    return cache.get(zone);
  }
  function zoned2027Parts(date,zone){
    const parts=cached2027Formatter(SONGA_2027_FORMATTERS.zoned,zone,{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(date);
    const out={};parts.forEach(part=>{if(part.type!=='literal')out[part.type]=Number(part.value);});return out;
  }
  function nextZonedMidnight(now,zone){
    const local=zoned2027Parts(now,zone),target=Date.UTC(local.year,local.month-1,local.day+1,0,0,0);
    let guess=target;
    for(let i=0;i<4;i++){
      const shown=zoned2027Parts(new Date(guess),zone),represented=Date.UTC(shown.year,shown.month-1,shown.day,shown.hour,shown.minute,shown.second);
      guess+=target-represented;
    }
    return guess;
  }
  function worldCountdown(ms){
    const seconds=Math.max(0,Math.floor(ms/1000)),days=Math.floor(seconds/86400),hours=Math.floor(seconds%86400/3600),minutes=Math.floor(seconds%3600/60),secs=seconds%60;
    return (days?days+'d ':'')+String(hours).padStart(2,'0')+'h '+String(minutes).padStart(2,'0')+'m '+String(secs).padStart(2,'0')+'s';
  }
  function songa2027CityCards(now){
    return SONGA_2027_CITIES.map(city=>{
      try{
        const local=zoned2027Parts(now,city.zone);
        const time=cached2027Formatter(SONGA_2027_FORMATTERS.time,city.zone,{hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(now);
        const date=cached2027Formatter(SONGA_2027_FORMATTERS.date,city.zone,{day:'2-digit',month:'short',year:'numeric'}).format(now);
        const arrived=local.year>=2027,left=arrived?0:Math.max(0,nextZonedMidnight(now,city.zone)-now.getTime());
        return '<article class="sg-2027-city '+(arrived?'is-new-year':'')+'" data-sg-city-card="'+esc(city.id)+'"><b>'+esc(city.name)+'</b><strong>'+time+'</strong><small>'+esc(city.country)+' · '+esc(date)+'</small><i>'+(arrived?'✦ 2027 HAS ARRIVED':'MIDNIGHT IN '+worldCountdown(left))+'</i></article>';
      }catch{return '';}
    }).join('');
  }
  function updateSonga2027SoundButtons(){
    document.querySelectorAll('.sg-2027-sound-control').forEach(button=>{
      button.textContent=songa2027SoundEnabled?(songa2027SoundUnlocked?'♫ FIREWORKS SOUND ON':'♫ SOUND READY · TAP'):'♫ FIREWORKS MUTED';
      button.setAttribute('aria-pressed',String(songa2027SoundEnabled));
      button.setAttribute('aria-label',songa2027SoundEnabled?'Mute New Year fireworks sound':'Enable New Year fireworks sound');
      button.title=songa2027SoundEnabled&&!songa2027SoundUnlocked?'Sound is on. Tap once to activate audio in your browser.':'Toggle New Year fireworks sound';
    });
  }
  function stopSonga2027Sound(){
    if(songa2027SoundTimeout){clearTimeout(songa2027SoundTimeout);songa2027SoundTimeout=null;}
    if(songa2027SoundContext&&songa2027SoundContext.state==='running')songa2027SoundContext.suspend().catch(()=>{});
  }
  function playSonga2027FireworkSound(){
    const ctx=songa2027SoundContext;if(!ctx||ctx.state!=='running'||!songa2027SoundEnabled)return;
    const start=ctx.currentTime+.015,output=ctx.createGain();output.gain.value=.15;
    const pan=ctx.createStereoPanner?ctx.createStereoPanner():null;
    if(pan){pan.pan.value=(Math.random()-.5)*1.7;output.connect(pan);pan.connect(ctx.destination);}else output.connect(ctx.destination);
    const boom=ctx.createOscillator(),boomGain=ctx.createGain();boom.type='sine';
    boom.frequency.setValueAtTime(105+Math.random()*45,start);boom.frequency.exponentialRampToValueAtTime(38+Math.random()*12,start+.72);
    boomGain.gain.setValueAtTime(.0001,start);boomGain.gain.linearRampToValueAtTime(.7,start+.025);boomGain.gain.exponentialRampToValueAtTime(.0001,start+.95);
    boom.connect(boomGain);boomGain.connect(output);boom.start(start);boom.stop(start+1);
    if(!songa2027SoundBuffer){
      const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.95),ctx.sampleRate),data=buffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,1.7);
      songa2027SoundBuffer=buffer;
    }
    const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),noiseGain=ctx.createGain();noise.buffer=songa2027SoundBuffer;
    filter.type='lowpass';filter.frequency.setValueAtTime(6200,start);filter.frequency.exponentialRampToValueAtTime(500,start+.8);
    noiseGain.gain.setValueAtTime(.0001,start);noiseGain.gain.linearRampToValueAtTime(.31,start+.035);noiseGain.gain.exponentialRampToValueAtTime(.0001,start+.88);
    noise.connect(filter);filter.connect(noiseGain);noiseGain.connect(output);noise.start(start);noise.stop(start+.9);
    for(let i=0;i<5;i++){
      const crackle=ctx.createOscillator(),gain=ctx.createGain(),at=start+.12+Math.random()*.42;
      crackle.type='triangle';crackle.frequency.setValueAtTime(900+Math.random()*1800,at);crackle.frequency.exponentialRampToValueAtTime(180+Math.random()*250,at+.16);
      gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(.085,at+.008);gain.gain.exponentialRampToValueAtTime(.0001,at+.19);
      crackle.connect(gain);gain.connect(output);crackle.start(at);crackle.stop(at+.2);
    }
    setTimeout(()=>{try{output.disconnect()}catch{}},1200);
  }
  function scheduleSonga2027FireworkSound(){
    if(songa2027SoundTimeout){clearTimeout(songa2027SoundTimeout);songa2027SoundTimeout=null;}
    if(!songa2027SoundEnabled||!songa2027SoundUnlocked||!is2027WelcomeWindow())return;
    songa2027SoundTimeout=setTimeout(()=>{
      if(!songa2027SoundEnabled||!is2027WelcomeWindow())return;
      playSonga2027FireworkSound();scheduleSonga2027FireworkSound();
    },1700+Math.random()*2300);
  }
  function startSonga2027SoundFromGesture(){
    if(!songa2027SoundEnabled||!is2027WelcomeWindow())return;
    const AudioCtor=window.AudioContext||window.webkitAudioContext;if(!AudioCtor)return;
    try{if(!songa2027SoundContext)songa2027SoundContext=new AudioCtor()}catch{return;}
    const resume=songa2027SoundContext.state==='suspended'?songa2027SoundContext.resume():Promise.resolve();
    Promise.resolve(resume).then(()=>{
      if(!songa2027SoundEnabled||!is2027WelcomeWindow())return;
      if(!songa2027SoundUnlocked){songa2027SoundUnlocked=true;playSonga2027FireworkSound();}
      scheduleSonga2027FireworkSound();updateSonga2027SoundButtons();
    }).catch(()=>{});
  }
  function toggleSonga2027Sound(){
    songa2027SoundEnabled=!songa2027SoundEnabled;
    try{localStorage.setItem('songa-2027-fireworks-sound-v2',String(songa2027SoundEnabled))}catch{}
    if(songa2027SoundEnabled)startSonga2027SoundFromGesture();else stopSonga2027Sound();
    updateSonga2027SoundButtons();
  }
  const SONGA_2027_CITY_IMAGES={
    'kiritimati':'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=260&h=260&q=82',
    'auckland':'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?auto=format&fit=crop&w=260&h=260&q=82',
    'sydney':'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=260&h=260&q=82',
    'tokyo':'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=260&h=260&q=82',
    'singapore':'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=260&h=260&q=82',
    'bangkok':'https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=260&h=260&q=82',
    'dubai':'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=260&h=260&q=82',
    'nairobi':'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=260&h=260&q=82',
    'cairo':'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=260&h=260&q=82',
    'paris':'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=260&h=260&q=82',
    'london':'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=260&h=260&q=82',
    'new-york':'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=260&h=260&q=82',
    'los-angeles':'https://images.unsplash.com/photo-1515894347714-4c2b9bfbf441?auto=format&fit=crop&w=260&h=260&q=82',
    'honolulu':'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=260&h=260&q=82'
  };
  function songa2027StoryCards(now){
    const saved=(()=>{try{return new Set(JSON.parse(localStorage.getItem(SONGA_2027_SAVED_STORIES_KEY)||'[]'))}catch{return new Set()}})();
    return '<div class="sg-2027-story-bubbles">'+SONGA_2027_CITIES.map(city=>{
      const story=SONGA_2027_STORIES[city.id];if(!story)return '';
      const local=zoned2027Parts(now,city.zone),arrived=local.year>=2027;
      const time=cached2027Formatter(SONGA_2027_FORMATTERS.time,city.zone,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
      const done=saved.has(city.id);
      return '<button type="button" class="sg-2027-story-bubble '+(arrived?'is-live':'is-up-next')+'" data-action="open-2027-city-story" data-city-id="'+esc(city.id)+'" aria-label="Open '+esc(city.name)+' 2027 city story">'+
        '<span class="sg-2027-story-ring"><span class="sg-2027-story-image"><img src="'+esc(SONGA_2027_CITY_IMAGES[city.id]||'')+'" alt="" loading="lazy" decoding="async"></span><i>'+(done?'✓':arrived?'LIVE':'✦')+'</i></span>'+
        '<b>'+esc(city.name)+'</b><small>'+(arrived?'2027 LIVE':'UP NEXT · '+time)+'</small></button>';
    }).join('')+'</div>';
  }
  function songa2027StoriesMarkup(now){return songa2027StoryCards(now);}
  function openSonga2027CityStory(cityId){
    const city=SONGA_2027_CITIES.find(item=>item.id===String(cityId)),story=city&&SONGA_2027_STORIES[city.id];
    if(!city||!story)return;
    const now=new Date(),local=zoned2027Parts(now,city.zone),arrived=local.year>=2027;
    const time=cached2027Formatter(SONGA_2027_FORMATTERS.time,city.zone,{hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(now);
    const image=SONGA_2027_CITY_IMAGES[city.id]||'';
    modal('<section class="sg-2027-story-view">'+
      '<div class="sg-2027-story-view-cover" style="--sg-city-cover:url(&quot;'+esc(image)+'&quot;)"><span>SONGA CITY STORY · 2027</span><strong>'+esc(city.name)+'</strong><small>'+esc(city.country)+' · LOCAL TIME '+esc(time)+'</small></div>'+
      '<div class="sg-2027-story-view-copy"><span>'+(arrived?'✦ CELEBRATING 2027':'✦ COUNTING DOWN TO 2027')+'</span><h2>'+esc(story.headline)+'</h2><p>'+esc(story.story)+'</p>'+
      (arrived?'<button type="button" class="sg-primary" data-action="save-2027-story" data-city-id="'+esc(city.id)+'">Save this story to Jetlag ↗</button>':'<button type="button" class="sg-secondary" disabled>Story unlocks at local midnight</button>')+
      '</div></section>');
  }
  async function saveSonga2027CityStory(cityId){
    const city=SONGA_2027_CITIES.find(item=>item.id===String(cityId)),story=city&&SONGA_2027_STORIES[city.id];
    if(!city||!story)throw new Error('This city story is not available.');
    if(zoned2027Parts(new Date(),city.zone).year<2027)throw new Error(city.name+' has not reached 2027 yet. Its story will appear at local midnight.');
    if(!state.user){loginModal();notify('Sign in to save this city postcard to the Jetlag community.');return;}
    const localKey=SONGA_2027_SAVED_STORIES_KEY;
    const alreadySaved=(()=>{try{return new Set(JSON.parse(localStorage.getItem(localKey)||'[]')).has(city.id)}catch{return false}})();
    const existing=(state.posts||[]).find(post=>String(post.owner_id||'')===String(state.user.id)&&post.title==='2027 in '+city.name&&String(post.caption||'').includes('SONGA CITY POSTCARD'));
    const markSaved=()=>{const saved=new Set();try{JSON.parse(localStorage.getItem(localKey)||'[]').forEach(x=>saved.add(x))}catch{}saved.add(city.id);try{localStorage.setItem(localKey,JSON.stringify([...saved]))}catch{}};
    if(existing||alreadySaved){markSaved();updateSonga2027WorldClocks();notify(city.name+' is already in your Jetlag community.');return;}
    const parts=zoned2027Parts(new Date(),city.zone),date=String(parts.year)+'-'+String(parts.month).padStart(2,'0')+'-'+String(parts.day).padStart(2,'0');
    const caption='SONGA CITY POSTCARD · '+city.name.toUpperCase()+' · 2027\n\n'+story.headline+'. '+story.story+'\n\nA little New Year moment from Songa. Where should we travel next?';
    const body={owner_id:state.user.id,author_display_name:null,title:'2027 in '+city.name,caption,post_type:'travel',moment_type:'trip-update',destination:city.name,media_type:'text',media_url:null,status:'published',visibility:'public'};
    await rest('songa_social_posts','',{method:'POST',body});
    record2027Activity('moment',{id:'2027-city-'+city.id,date,label:'2027 in '+city.name,place:city.name});
    markSaved();state.postsLoaded=false;await loadPosts(true);await loadEngagement();render();notify(city.name+'’s 2027 postcard has been saved to Jetlag.');
  }
  function updateSonga2027WorldClocks(){
    const roots=[$('#sg-2027-world-clocks'),$('#sg-2027-landing-clocks')].filter(Boolean);
    if(!roots.length&&!document.querySelector('.sg-2027-map-point'))return;
    const now=new Date(),cards=songa2027CityCards(now);
    roots.forEach(root=>{root.innerHTML=cards;});
    SONGA_2027_CITIES.forEach(city=>{
      const arrived=zoned2027Parts(now,city.zone).year>=2027;
      document.querySelectorAll('[data-sg-2027-city="'+city.id+'"]').forEach(point=>point.classList.toggle('is-new-year',arrived));
    });
    const zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'Africa/Nairobi',local=zoned2027Parts(now,zone);
    const target=local.year>=2027?'WELCOME TO 2027':worldCountdown(Math.max(0,nextZonedMidnight(now,zone)-now.getTime()));
    document.querySelectorAll('[data-sg-2027-local-countdown]').forEach(node=>{node.textContent=target;});
    const storyRoot=$('#sg-2027-story-strip');
    if(storyRoot){const markup=songa2027StoriesMarkup(now);if(storyRoot.innerHTML!==markup)storyRoot.innerHTML=markup;}
  }
  function startSonga2027Clock(){
    if(!is2027WelcomeWindow())return;
    updateSonga2027WorldClocks();
    if(songa2027ClockTimer)return;
    songa2027ClockTimer=setInterval(()=>{
      if(!is2027WelcomeWindow()){clearInterval(songa2027ClockTimer);songa2027ClockTimer=null;return;}
      updateSonga2027WorldClocks();
    },1000);
  }
  function songa2027MapSvg(){
    const markers=SONGA_2027_CITIES.map(city=>'<g class="sg-2027-map-point" data-sg-2027-city="'+city.id+'"><circle class="sg-2027-map-halo" cx="'+city.x+'" cy="'+city.y+'" r="9"/><circle class="sg-2027-map-dot" cx="'+city.x+'" cy="'+city.y+'" r="3.4"/></g>').join('');
    return '<svg viewBox="0 0 720 340" role="img" aria-label="A world map showing cities counting down to 2027"><defs><linearGradient id="sg-2027-map-land" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9bb3c6" stop-opacity=".62"/><stop offset="1" stop-color="#536e85" stop-opacity=".26"/></linearGradient></defs>'+
      '<path class="sg-2027-map-land" d="M48 92 72 62 116 48 154 56 172 82 155 102 133 106 120 132 94 145 82 181 61 166 57 135 39 119Z M145 178 176 188 196 224 189 265 168 301 153 272 146 235 129 204Z M258 70 283 53 321 62 341 83 329 105 299 110 286 95Z M345 93 367 70 414 64 442 78 465 72 507 91 555 81 608 96 647 117 625 142 594 139 568 160 538 149 515 169 484 153 454 170 430 153 407 174 381 151 355 157 334 128Z M351 165 383 172 405 202 398 235 381 279 362 308 340 274 331 235 319 202 329 180Z M555 223 578 214 601 224 614 243 593 256 566 249Z"/>'+
      '<g class="sg-2027-map-routes"><path d="M46 188 Q240 20 360 94"/><path d="M360 94 Q420 20 638 112"/><path d="M434 175 Q520 120 663 264"/><path d="M434 175 Q470 260 708 268"/><path d="M212 111 Q160 40 46 145"/></g>'+markers+'</svg>';
  }
  function songa2027LandingHero(){
    if(!is2027WelcomeWindow())return '';
    return '<section class="sg-2027-landing" aria-labelledby="sg-2027-landing-title">'+
      '<div class="sg-2027-landing-top"><span><i></i> SONGA · AROUND THE WORLD</span><div><button class="sg-2027-sound-control" type="button" data-action="toggle-2027-sound">'+(songa2027SoundEnabled?'♫ FIREWORKS SOUND ON':'♫ FIREWORKS MUTED')+'</button> <button type="button" data-action="open-2027-prints">✦ MY 2027 PRINTS</button></div></div>'+
      '<div class="sg-2027-landing-main"><div class="sg-2027-landing-copy"><small>FROM ALL OF US AT SONGA — AND ALL THE BIRDS IN THE SKY</small><h1 id="sg-2027-landing-title">HAPPY NEW YEAR <em>2027</em></h1><p>As the year turns across the planet, follow the first celebrations in the Pacific through Asia, Africa, Europe and the Americas. Your next journey starts here.</p><div class="sg-2027-local-clock"><span>YOUR LOCAL COUNTDOWN</span><b data-sg-2027-local-countdown>--h --m --s</b></div><div class="sg-2027-landing-actions"><button class="sg-primary" type="button" data-action="open-2027-prints">Save my 2027 Prints ↗</button><span>Places · Flights · Stays · Dreams · Songa moments</span></div></div>'+
      '<div class="sg-2027-sky-map"><div class="sg-2027-sky-firework sky-fw-a"></div><div class="sg-2027-sky-firework sky-fw-b"></div><div class="sg-2027-sky-firework sky-fw-c"></div><div class="sg-2027-globe-large"><div class="sg-2027-globe-orbit orbit-one"></div><div class="sg-2027-globe-orbit orbit-two"></div><div class="sg-2027-globe-shine"></div>'+songa2027MapSvg()+'<span class="sg-2027-globe-plane">✈</span></div><div class="sg-2027-map-caption"><b>ONE WORLD</b><i>·</i><span>14 CITIES</span><i>·</i><span>ONE SHARED NEW YEAR</span></div></div></div>'+
      '<div class="sg-2027-stories-heading"><div><span>LIVE AROUND THE WORLD</span><b>2027 is arriving, city by city.</b></div><small>Tap a place to open its story.</small></div>'+
      '<div id="sg-2027-story-strip" class="sg-2027-story-strip">'+songa2027StoriesMarkup(new Date())+'</div>'+
      '<div class="sg-2027-world-heading"><b>THE WORLD IS TURNING TO 2027</b><small>Live local times · countdown to each city’s midnight</small></div>'+
      '<div class="sg-2027-world-clocks sg-2027-landing-clocks" id="sg-2027-landing-clocks"></div>'+
      '<section class="sg-2027-thanks" aria-labelledby="sg-2027-thanks-title">'+
        '<div class="sg-2027-thanks-orbit" aria-hidden="true"><i></i><b></b><span>✦</span></div>'+
        '<div class="sg-2027-thanks-copy"><span class="sg-2027-thanks-kicker">A LITTLE NOTE FROM ALL OF US AT SONGA</span><h2 id="sg-2027-thanks-title">Every click. Every tap. <em>Every journey.</em></h2><p>Thank you for letting us be part of your plans, your discoveries and the moments that moved you. Every time we had the chance to help, you gave our journey a little more meaning.</p><strong>Happy New Year 2027.</strong><small>Here’s to more places discovered, more journeys made, more stays found — and many more ways we can help you go further.</small><div class="sg-2027-thanks-signoff"><span>WITH GRATITUDE,</span><b>TEAM SONGA <i>✦</i></b></div></div>'+
      '</section>'+
    '</section>';
  }
  function songa2027GlobalSkyMarkup(){
    if(!is2027WelcomeWindow())return '';
    return '<div class="sg-2027-global-sky" aria-hidden="true"><canvas id="sg-2027-fireworks-canvas"></canvas><div class="sg-2027-global-year">2027</div></div>';
  }
  let songa2027FireworksRuntime={canvas:null,raf:0,resize:null};
  function startSonga2027Fireworks(){
    const canvas=document.getElementById?document.getElementById('sg-2027-fireworks-canvas'):null;
    const runtime=songa2027FireworksRuntime;
    if(!canvas||!is2027WelcomeWindow()){
      if(runtime.raf)cancelAnimationFrame(runtime.raf);
      if(runtime.resize)window.removeEventListener('resize',runtime.resize);
      songa2027FireworksRuntime={canvas:null,raf:0,resize:null};
      return;
    }
    if(runtime.canvas===canvas&&runtime.raf)return;
    if(runtime.raf)cancelAnimationFrame(runtime.raf);
    if(runtime.resize)window.removeEventListener('resize',runtime.resize);
    const ctx=canvas.getContext('2d',{alpha:true,desynchronized:true});
    if(!ctx)return;
    const mobile=window.matchMedia&&window.matchMedia('(max-width: 640px)').matches;
    const reducedMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cap=mobile?560:1050;
    const palette=[
      ['#fff9e8','#ffd38e','#ff9b48','#f36a35'],
      ['#ffffff','#c9e8ff','#70c9ff','#4d8eff'],
      ['#fff7d8','#ffe7a1','#e8bd55','#fff0c7'],
      ['#fff2f1','#ff9bb0','#ff6285','#f7d4ff'],
      ['#f4fff7','#9ef0c7','#5bd7a1','#eafff2'],
      ['#fffaf2','#ffffff','#e9ddff','#b8a1ff']
    ];
    let width=0,height=0,dpr=1,lastLaunch=0,frameCount=0;
    const particles=[],rockets=[];
    const resize=()=>{
      width=Math.max(1,window.innerWidth);height=Math.max(1,window.innerHeight);
      dpr=Math.min(window.devicePixelRatio||1,mobile?1.25:1.6);
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      canvas.style.width=width+'px';canvas.style.height=height+'px';
      ctx.setTransform(dpr,0,0,dpr,0,0);
    };
    const rnd=(a,b)=>a+Math.random()*(b-a);
    const project=p=>{
      const scale=860/(860+p.z);
      return {x:p.cx+p.x*scale,y:p.cy+p.y*scale,scale};
    };
    const burst=(x,y)=>{
      const colors=palette[Math.floor(Math.random()*palette.length)];
      const type=['chrysanthemum','peony','willow','ring','palm','crackle'][Math.floor(Math.random()*6)];
      const count=(mobile?82:132)+Math.floor(Math.random()*(mobile?28:64));
      const phase=Math.random()*Math.PI*2;
      for(let i=0;i<count&&particles.length<cap;i++){
        const angle=(i/count)*Math.PI*2+phase;
        const spread=type==='ring'?1:type==='willow'?.78:type==='palm'?.88:rnd(.78,1.2);
        const speed=rnd(1.25,3.35)*spread;
        let vx=Math.cos(angle)*speed,vy=Math.sin(angle)*speed,vz=rnd(-1.45,1.45);
        if(type==='willow'){vy=Math.sin(angle)*speed*1.22+.42;vz*=.72;}
        if(type==='palm'){vy=Math.sin(angle)*speed*1.18-.12;vx*=.82;}
        if(type==='crackle'){vx*=rnd(.72,1.42);vy*=rnd(.72,1.42);}
        if(type==='ring')vz*=.42;
        particles.push({cx:x,cy:y,x:0,y:0,z:0,vx,vy,vz,life:rnd(type==='willow'?105:66,type==='willow'?150:112),age:0,color:colors[Math.floor(Math.random()*colors.length)],width:rnd(.65,1.65),gravity:type==='willow'?.026:.037,drag:type==='willow'?.992:.985,twinkle:Math.random()>.72});
      }
    };
    const launch=()=>{
      if(rockets.length>5)return;
      const edge=Math.random();let x,y;
      if(edge<.62){x=rnd(width*.08,width*.92);y=height+12;}
      else if(edge<.81){x=-12;y=rnd(height*.2,height*.78);}
      else if(edge<.96){x=width+12;y=rnd(height*.2,height*.78);}
      else{x=Math.random()<.5?-12:width+12;y=height*.76;}
      const tx=rnd(width*.08,width*.92),ty=rnd(height*.09,height*.53),frames=rnd(34,58);
      rockets.push({x,y,px:x,py:y,vx:(tx-x)/frames,vy:(ty-y)/frames,frames,color:palette[Math.floor(Math.random()*palette.length)][1]});
    };
    const drawRocket=r=>{
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=r.color;ctx.globalAlpha=.92;ctx.lineWidth=2.1;ctx.shadowColor=r.color;ctx.shadowBlur=13;
      ctx.beginPath();ctx.moveTo(r.px,r.py);ctx.lineTo(r.x,r.y);ctx.stroke();
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(r.x,r.y,1.8,0,Math.PI*2);ctx.fill();ctx.restore();
    };
    const drawParticle=p=>{
      const pt=project(p),alpha=Math.max(0,1-p.age/p.life);
      if(alpha<=.015)return;
      const previous=p.previous||pt;
      ctx.globalAlpha=alpha*(p.twinkle&&frameCount%4===0?.45:1);
      ctx.strokeStyle=p.color;ctx.lineWidth=Math.max(.55,p.width*pt.scale);
      ctx.beginPath();ctx.moveTo(previous.x,previous.y);ctx.lineTo(pt.x,pt.y);ctx.stroke();
      if(p.age<13){ctx.globalAlpha=alpha*.7;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(pt.x,pt.y,Math.max(.6,1.3*pt.scale),0,Math.PI*2);ctx.fill();}
      p.previous=pt;
    };
    const tick=now=>{
      if(!canvas.isConnected||!is2027WelcomeWindow()){
        if(runtime.raf)cancelAnimationFrame(runtime.raf);
        if(runtime.resize)window.removeEventListener('resize',runtime.resize);
        songa2027FireworksRuntime={canvas:null,raf:0,resize:null};return;
      }
      frameCount++;ctx.clearRect(0,0,width,height);ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
      if(!reducedMotion&&now-lastLaunch>(mobile?780:660)){launch();lastLaunch=now+rnd(0,mobile?380:460);}
      for(let i=rockets.length-1;i>=0;i--){
        const r=rockets[i];r.px=r.x;r.py=r.y;r.x+=r.vx;r.y+=r.vy;r.frames--;drawRocket(r);
        if(r.frames<=0){burst(r.x,r.y);rockets.splice(i,1);}
      }
      for(let i=particles.length-1;i>=0;i--){
        const p=particles[i];p.age++;p.x+=p.vx;p.y+=p.vy;p.z+=p.vz;p.vy+=p.gravity;p.vx*=p.drag;p.vy*=p.drag;p.vz*=.99;drawParticle(p);
        if(p.age>=p.life)particles.splice(i,1);
      }
      ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
      if(!reducedMotion&&frameCount===1){burst(width*.16,height*.21);burst(width*.82,height*.18);burst(width*.5,height*.34);burst(width*.88,height*.62);launch();launch();}
      runtime.raf=requestAnimationFrame(tick);
    };
    runtime.canvas=canvas;runtime.resize=resize;resize();window.addEventListener('resize',resize,{passive:true});
    runtime.raf=requestAnimationFrame(tick);
  }
  function showSonga2027Welcome(){
    if(!is2027WelcomeWindow())return;
    const key=SONGA_2027_WELCOME_KEY;
    try{if(localStorage.getItem(key)==='1')return;localStorage.setItem(key,'1');}catch{}
    modal(
      '<section class="sg-2027-welcome" aria-labelledby="sg-2027-welcome-title">'+
        '<div class="sg-2027-welcome-head"><span>SONGA · JOURNEY INTELLIGENCE</span><span class="sg-2027-live"><i></i> AROUND THE WORLD</span></div>'+
        '<div class="sg-2027-hero">'+
          '<div class="sg-2027-plane-wrap"><div class="sg-2027-firework fw-a"></div><div class="sg-2027-firework fw-b"></div><div class="sg-2027-firework fw-c"></div><div class="sg-2027-plane"><img src="/songa-logo.svg" alt="Songa aeroplane"></div></div>'+
          '<div class="sg-2027-copy"><span>HAPPY NEW YEAR FROM ALL OF US AT SONGA — AND ALL THE BIRDS IN THE SKY</span><h2 id="sg-2027-welcome-title">HAPPY <em>2027</em></h2><p>More places. More memories. More journeys worth keeping. Here’s to every bird in the sky and every journey ahead.</p></div>'+
          '<div class="sg-2027-globe" aria-hidden="true"><div class="sg-2027-globe-grid"></div><svg viewBox="0 0 720 340"><path class="sg-2027-land" d="M48 92 72 62 116 48 154 56 172 82 155 102 133 106 120 132 94 145 82 181 61 166 57 135 39 119Z M145 178 176 188 196 224 189 265 168 301 153 272 146 235 129 204Z M258 70 283 53 321 62 341 83 329 105 299 110 286 95Z M345 93 367 70 414 64 442 78 465 72 507 91 555 81 608 96 647 117 625 142 594 139 568 160 538 149 515 169 484 153 454 170 430 153 407 174 381 151 355 157 334 128Z M351 165 383 172 405 202 398 235 381 279 362 308 340 274 331 235 319 202 329 180Z M555 223 578 214 601 224 614 243 593 256 566 249Z"/><g class="sg-2027-arcs"><path d="M90 126 Q250 8 370 168"/><path d="M370 168 Q490 66 598 122"/><path d="M370 168 Q500 242 603 240"/><path d="M370 168 Q320 260 360 288"/></g><g class="sg-2027-pins"><circle cx="90" cy="126" r="6"/><circle cx="370" cy="168" r="7"/><circle cx="598" cy="122" r="6"/><circle cx="603" cy="240" r="6"/><circle cx="360" cy="288" r="5"/></g></svg><span>ONE WORLD · MANY JOURNEYS</span></div>'+
        '</div>'+
        '<div class="sg-2027-world-wrap"><div class="sg-2027-world-title"><b>Midnight around the world</b><small>Live local times</small></div><div id="sg-2027-world-clocks" class="sg-2027-world-clocks"></div></div>'+
        '<div class="sg-2027-welcome-actions"><button type="button" class="sg-primary" data-action="open-2027-prints">Save my 2027 Prints ↗</button><button type="button" class="sg-secondary sg-2027-sound-control" data-action="toggle-2027-sound">'+(songa2027SoundEnabled?'♫ FIREWORKS SOUND ON':'♫ FIREWORKS MUTED')+'</button><button type="button" class="sg-secondary" data-action="dismiss-2027-welcome">Continue to Songa</button></div>'+
      '</section>'
    );
    startSonga2027Clock();
  }
  function songa2027PrintStats(){
    const events=read2027Prints().events.filter(x=>x&&String(x.date||'').startsWith('2027-'));
    const places=new Map(),flights=new Map(),stays=new Map(),dreams=new Map(),moments=new Map(),likes=new Map(),comments=new Map(),reposts=new Map(),bookings=new Map(),messages=new Map(),searches=new Map(),stayViews=new Map();
    const maps={place:places,flight:flights,stay:stays,dream:dreams,moment:moments,like:likes,comment:comments,repost:reposts,booking:bookings,message:messages,search:searches,'stay-view':stayViews};
    events.forEach(x=>{
      if(x.type==='place'&&x.place){places.set(String(x.place).trim().toLowerCase(),x.place);return;}
      const map=maps[x.type];if(map)map.set(String(x.id||x.label||x.date),x);
    });
    (state.watches||[]).forEach(x=>{
      const date=String(x.date||x.scheduledDeparture||'').slice(0,10),id=String(x.providerFlightId||x.id||x.flightNumber||'');
      if(id&&date.startsWith('2027-')&&!flights.has(id))flights.set(id,x);
    });
    (state.hostHomes||[]).forEach(x=>{
      const date=String(x.created_at||'').slice(0,10),id=String(x.id||x.slug||'');
      if(id&&date.startsWith('2027-')&&!stays.has(id))stays.set(id,x);
    });
    (state.posts||[]).forEach(x=>{
      const date=String(x.created_at||'').slice(0,10),id=String(x.id||'');
      if(state.user&&String(x.owner_id||'')===String(state.user.id)&&id&&date.startsWith('2027-')&&!moments.has(id))moments.set(id,x);
    });
    (state.guestBookingRequests||[]).forEach(x=>{
      const date=String(x.created_at||'').slice(0,10),id=String(x.id||'');
      if(id&&date.startsWith('2027-')&&!bookings.has(id))bookings.set(id,x);
    });
    const activity={moments:moments.size,likes:likes.size,comments:comments.size,reposts:reposts.size,bookings:bookings.size,messages:messages.size,searches:searches.size,stayViews:stayViews.size};
    const actions=Object.values(activity).reduce((sum,value)=>sum+value,0);
    const recent=events.slice().sort((a,b)=>String(b.createdAt||b.date).localeCompare(String(a.createdAt||a.date)));
    return {places:[...places.values()].sort((a,b)=>a.localeCompare(b)),flights:flights.size,stays:stays.size,dreams:dreams.size,activity,actions,events:recent};
  }
  function songa2027PlaceForm(){
    const today=localDateStamp(),defaultDate=today.startsWith('2027-')?today:'2027-01-01';
    return '<form id="sg-2027-place-form" class="sg-form sg-2027-place-form"><div class="sg-2027-section-title"><b>Add a place to your map</b><small>Record a destination you visited in 2027.</small></div><div class="sg-form-grid"><label>Place / city<input name="place" maxlength="100" placeholder="e.g. Mombasa, Dubai, London" required></label><label>Date visited<input name="date" type="date" min="2027-01-01" max="2027-12-31" value="'+esc(defaultDate)+'" required></label></div><button class="sg-primary" type="submit">Save travel print</button><p class="sg-form-message" id="sg-2027-place-message" aria-live="polite"></p></form>';
  }
  function songa2027RecentPrints(events){
    const labels={place:'Place visited',flight:'Flight saved to My Flights',stay:'Stay listed in SongaHomes',dream:'Stay Dream created',moment:'Jetlag moment shared',like:'Moment liked',comment:'Comment posted',repost:'Moment reposted',booking:'Stay request sent',message:'Host message sent',search:'Travel search', 'stay-view':'Stay explored'};
    const icons={place:'⌖',flight:'✈',stay:'⌂',dream:'✧',moment:'▣',like:'♥',comment:'☷',repost:'↗',booking:'⌂',message:'✉',search:'⌕','stay-view':'⌂'};
    const rows=events.slice(0,8);
    if(!rows.length)return '<p class="sg-2027-empty">Your first 2027 print is waiting. Add a place you visit or keep using Songa to build your year.</p>';
    return '<div class="sg-2027-recent">'+rows.map(x=>'<div><span>'+esc(icons[x.type]||'✦')+'</span><section><b>'+esc(x.label||x.place||'Songa moment')+'</b><small>'+esc(labels[x.type]||'Songa activity')+' · '+esc(x.date)+'</small></section></div>').join('')+'</div>';
  }
  function openSonga2027Prints(){
    const stats=songa2027PrintStats();
    const recent=songa2027RecentPrints(stats.events);
    modal(
      '<section class="sg-2027-prints">'+
        '<div class="sg-modal-kicker">SONGA · YOUR YEAR IN TRAVEL</div>'+
        '<div class="sg-2027-prints-title"><div><span>2027 TRAVEL COLLECTION</span><h2>My 2027 Prints</h2><p>Your places and the Songa journeys you create.</p></div><div class="sg-2027-stamp">2027<br><b>✈</b></div></div>'+
        '<div class="sg-2027-stats">'+
          '<div><small>PLACES VISITED</small><b>'+stats.places.length+'</b></div>'+
          '<div><small>FLIGHTS WATCHED</small><b>'+stats.flights+'</b></div>'+
          '<div><small>STAYS CREATED</small><b>'+stats.stays+'</b></div>'+
          '<div><small>DREAMS CREATED</small><b>'+stats.dreams+'</b></div>'+
        '</div>'+
        '<div class="sg-2027-activity-summary"><div><b>YOUR SONGA ACTIVITY</b><strong>'+stats.actions+' recorded actions</strong></div><div class="sg-2027-activity-grid">'+
          '<span><b>'+stats.activity.moments+'</b><small>MOMENTS SHARED</small></span>'+
          '<span><b>'+stats.activity.likes+'</b><small>LIKES GIVEN</small></span>'+
          '<span><b>'+stats.activity.comments+'</b><small>COMMENTS</small></span>'+
          '<span><b>'+stats.activity.reposts+'</b><small>REPOSTS</small></span>'+
          '<span><b>'+stats.activity.bookings+'</b><small>STAY REQUESTS</small></span>'+
          '<span><b>'+stats.activity.messages+'</b><small>HOST MESSAGES</small></span>'+
          '<span><b>'+stats.activity.searches+'</b><small>TRAVEL SEARCHES</small></span>'+
          '<span><b>'+stats.activity.stayViews+'</b><small>STAYS EXPLORED</small></span>'+
        '</div></div>'+
        '<div class="sg-2027-places"><b>YOUR PLACES</b><div>'+(stats.places.length?stats.places.map(x=>'<span>⌖ '+esc(x)+'</span>').join(''):'<small>No places recorded yet.</small>')+'</div></div>'+
        songa2027PlaceForm()+
        '<div class="sg-2027-activity"><b>RECENT PRINTS</b>'+recent+'</div>'+
        '<div class="sg-2027-print-actions"><button type="button" class="sg-secondary" data-action="share-2027-prints">Share my year ↗</button><button type="button" class="sg-secondary" data-action="close-modal">Back to Songa</button></div>'+
        '<small class="sg-2027-privacy">Your place entries and actions recorded from Songa are kept on this device. Signed-in My Flights and Host Studio activity already loaded in this session is included where its 2027 date is available. This is a personal summary, not a synced account export.</small>'+
      '</section>'
    );
  }
  function saveSonga2027Place(form){
    const fd=new FormData(form),place=String(fd.get('place')||'').trim(),date=String(fd.get('date')||'');
    if(place.length<2||place.length>100)throw new Error('Enter a place name between 2 and 100 characters.');
    if(!/^2027-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date+'T00:00:00')))throw new Error('Choose a valid 2027 date.');
    const data=read2027Prints(),key=place.toLowerCase();
    if(data.events.some(x=>x.type==='place'&&String(x.place||'').trim().toLowerCase()===key&&x.date===date))throw new Error('That place is already recorded for this date.');
    data.events.push({id:'place-'+makeAttributionId(),type:'place',date,label:place,place});
    write2027Prints(data);
    openSonga2027Prints();
    notify('Your travel print has been saved.');
  }
  function shareSonga2027Prints(){
    const s=songa2027PrintStats();
    const summary='My Songa 2027 Prints: '+s.places.length+' places visited, '+s.flights+' flights watched, '+s.stays+' stays listed and '+s.dreams+' stay dreams created.';
    if(navigator.share){navigator.share({title:'My 2027 Prints · Songa',text:summary,url:location.href}).catch(()=>{});}
    else if(navigator.clipboard?.writeText){navigator.clipboard.writeText(summary).then(()=>notify('Your 2027 Prints summary was copied.'),()=>notify('Sharing is unavailable in this browser.',true));}
    else notify(summary);
  }
  function songa2027PrintShortcut(){
    return '<div class="sg-2027-print-shortcut"><button type="button" data-action="open-2027-prints">✦ My 2027 Prints</button><small>Your year in journeys</small></div>';
  }

  function myFlightsExtras(){
    const prints=songa2027PrintShortcut();
    if(!state.user)return '<section class="sg-panel"><h2>My Flights</h2><p>Sign in to save flights and manage disruption alerts.</p><button class="sg-primary" data-action="login">Sign in</button></section>'+prints;
    const connected=Boolean(state.whatsapp&&state.whatsapp.status==='verified');
    return '<section class="sg-panel sg-alert-panel"><div><span>WHATSAPP FLIGHT ALERTS</span><h3>'+(connected?'WhatsApp connected':'Get disruption alerts on WhatsApp')+'</h3><p>'+(connected?'Your number is verified. Choose the updates you want.':'Verify your number to receive the disruption alerts that you enable.')+'</p></div>'+
      (connected?'<form id="sg-wa-prefs" class="sg-form"><label class="sg-check"><input type="checkbox" name="consent"'+(state.whatsapp.notificationsEnabled?' checked':'')+'> I agree to receive Songa flight notifications.</label><label class="sg-check"><input type="checkbox" name="notifyDelayChanges" checked> Delay and schedule changes</label><label class="sg-check"><input type="checkbox" name="notifyCancellationDiversion" checked> Cancellations and diversions</label><button class="sg-primary">Save alert preferences</button></form>':
      '<form id="sg-wa-start" class="sg-form"><label>WhatsApp number<input name="phone" placeholder="+2547…" required></label><button class="sg-primary">Send verification code</button></form>'+
      '<form id="sg-wa-verify" class="sg-form sg-wa-verify"><label>Phone used for verification<input name="phone" value="'+esc(state.whatsappPhone)+'" required></label><label>Verification code<input name="code" inputmode="numeric" maxlength="8" required></label><button class="sg-secondary">Verify WhatsApp</button></form>')+
      '<p class="sg-muted">'+esc(state.whatsappMessage||'Notifications require a verified number and active alert service.')+'</p></section>'+prints;
  }
  function currentPageContent(){return pageContent();}
  function currentBody(){
    return (state.page==='live'?songa2027LandingHero():'')+currentPageContent()+(state.page==='my-flights'?myFlightsExtras():'');
  }
  function renderFailure(error,stage){
    console.error('[Songa '+stage+'] '+String(error?.message||error),error);
  }
  function minimalShell(){
    return '<div class="sg-app"><header class="sg-header"><a class="sg-brand" href="/" data-route="/">songa.</a>'+
      '<nav class="sg-nav" aria-label="Main navigation">'+
      [['live','Jetlag','/jetlag'],['flights','Flights','/flights'],['my-flights','My flights','/my-flights'],['staysbnb','Homes','/homes'],['host','Host','/host']].map(([page,label,path])=>
        '<button type="button" data-page="'+page+'" data-path="'+path+'">'+label+'</button>').join('')+
      '</nav></header><main id="sg-main"></main><div id="sg-modal"></div><div id="sg-toast" role="status"></div></div>';
  }
  function render(){
    if(!app)return;
    const scrollX=window.scrollX||0,scrollY=window.scrollY||0;
    let markup;
    try{markup=shell();}catch(error){renderFailure(error,'navigation rendering failed');markup=minimalShell();}
    try{
      app.innerHTML=markup;
      startSonga2027Fireworks();
      $$('.sg-nav [data-page],.sg-bottom-nav [data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===state.page));
      const main=$('#sg-main');
      if(main){
        try{main.innerHTML=currentBody();if(is2027WelcomeWindow())updateSonga2027WorldClocks();}
        catch(error){
          renderFailure(error,'page rendering failed');
          main.innerHTML='<section class="sg-panel" role="status"><h1>This page could not finish loading.</h1><p>You can still use the navigation or try this page again.</p><button type="button" class="sg-primary" data-action="recover-view">Reload view</button></section>';
        }
      }
      updateSonga2027SoundButtons();
      app.removeAttribute('data-render-error');
    }catch(error){
      renderFailure(error,'view mounting failed');
      app.setAttribute('data-render-error','true');
      app.innerHTML='<section class="sg-render-error" role="alert"><h2>This view hit a snag.</h2><p>Please reload to try again.</p><button type="button" data-action="recover-view">Reload view</button></section>';
    }
    try{activateVideos();}catch(error){renderFailure(error,'media playback setup failed');}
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
            }else v.pause();
          }else{
            v.pause();
            if(activeVideo===v)activeVideo=null;
            if(v.dataset.loaded==='true'){
              v.removeAttribute('src');delete v.dataset.loaded;v.load();
            }
          }
        });
      },{rootMargin:'120px 0px',threshold:[0,.35,.6]});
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
    await Promise.allSettled([loadWatches(),loadHomes(true),loadHostHomes(),loadEngagement(),state.page==='home-messages'?loadGuestConversations(true):Promise.resolve()]);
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
    const soundToggle=e.target.closest('[data-action="toggle-2027-sound"]');
    if(!soundToggle&&songa2027SoundEnabled)startSonga2027SoundFromGesture();
    const travelLink=e.target.closest('[data-travel-partner]');
    if(travelLink&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0){e.preventDefault();await openTravelPartner(travelLink);return;}
    if(e.target.classList?.contains('sg-flight-search-backdrop')){state.flightSearchOpen=false;const box=$('#sg-flight-results');if(box)box.innerHTML='';return;}
    // Close a modal only when the backdrop itself is clicked. Clicks inside it must reach delegated controls.
    if(e.target.classList?.contains('sg-modal-backdrop')){$('#sg-modal').innerHTML='';return;}
    const nav=e.target.closest('[data-page]');if(nav){e.preventDefault();const p=nav.dataset.page;navigate(p,nav.dataset.path);return}
    const route=e.target.closest('[data-route]');if(route){e.preventDefault();const path=route.dataset.route;if(path==='/homes/messages')navigate('home-messages',path);else if(path==='/community'||path==='/jetlag')navigate('live','/jetlag');else if(path==='/homes')navigate('staysbnb',path);else if(['/homes/listings','/homes/kenya','/homes/nairobi','/homes/mombasa','/homes/meru','/homes/kisumu','/homes/nakuru','/homes/kiambu','/homes/nyeri','/homes/maasai-mara','/homes/samburu','/homes/tsavo','/homes/nanyuki','/homes/naivasha','/homes/kilifi','/homes/diani','/homes/watamu','/homes/short-stays','/homes/rentals'].includes(path))navigate('homes',path);else if(path==='/homes/request')navigate('staysbnb-dream',path);else if(path==='/homes/host')navigate('staysbnb-host',path);else if(path==='/homes/nashipai-mara-river-view-villa')navigate('staysbnb-detail',path);else if(path==='/admin/staysbnb')navigate('staysbnb-admin',path);else if(path==='/admin/staysbnb/growth')navigate('staysbnb-growth',path);else if(path.startsWith('/homes/')){const slug=decodeURIComponent(path.split('/').pop());state.selectedHome=state.homes.find(h=>String(h.id)===slug||String(h.slug)===slug)||null;if(state.selectedHome)record2027Activity('stay-view',{id:String(state.selectedHome.id),label:state.selectedHome.title,place:state.selectedHome.city||''});navigate('home-detail',path)}else if(publicInfoPage(path))navigate('info',path);else if(path==='/social')navigate('live',path);else if(path==='/account'||path==='/profile')navigate('profile',path);else if(path==='/host')navigate('host',path);else if(path==='/flights/fares')navigate('fare-compare',path);else if(path==='/travel-offers')navigate('travel-offers',path);else if(path==='/flights'||path.startsWith('/flights/'))navigate('flights',path);else if(path==='/my-flights'||path==='/my-journeys')navigate('my-flights','/my-flights');else navigate('live',path);return}
    const action=e.target.closest('[data-action]');if(!action)return;
    const kind=action.dataset.action;
    if(kind==='open-2027-prints'){openSonga2027Prints();return;}
    if(kind==='dismiss-2027-welcome'){$('#sg-modal').innerHTML='';return;}
    if(kind==='share-2027-prints'){shareSonga2027Prints();return;}
    try{
      if(kind==='travel-category'){travelCategory=action.dataset.category||'All';render();}
      else if(kind==='homes-feed-type'){homesFeed.type=action.dataset.type||'all';homesFeed.limit=8;render();}
      else if(kind==='homes-feed-reset'){state.homeQuery='';homesFeed.type='all';homesFeed.nearby=false;homesFeed.position=null;homesFeed.message='';homesFeed.limit=8;state.page='staysbnb';state.route='/homes';history.pushState({},'',state.route);render();}
      else if(kind==='homes-feed-more'){homesFeed.limit+=8;render();}
      else if(kind==='homes-photo-next'){const key=action.dataset.key,count=Number(action.dataset.count)||1;homesFeed.photos[key]=((homesFeed.photos[key]||0)+1)%count;render();}
      else if(kind==='homes-clear-nearby'){homesFeed.nearby=false;homesFeed.position=null;homesFeed.message='';render();}
      else if(kind==='homes-nearby'){if(!navigator.geolocation){homesFeed.message='Location is unavailable in this browser. Search by area instead.';render();}else{homesFeed.message='Finding your location…';render();navigator.geolocation.getCurrentPosition(pos=>{homesFeed.position={latitude:pos.coords.latitude,longitude:pos.coords.longitude};homesFeed.nearby=true;homesFeed.limit=8;homesFeed.message='Sorted by distance. Area centres are used when exact locations are unavailable.';if(state.page==='staysbnb'||state.page==='homes')render();},()=>{homesFeed.message='Location could not be accessed. Search by area instead.';if(state.page==='staysbnb'||state.page==='homes')render();},{timeout:10000,maximumAge:300000});}}
      else if(kind==='login')loginModal();
      else if(kind==='host-signup'){state.loginMode='signup';modal('<div class="sg-modal-kicker">BECOME A SONGA HOST</div><h2>Create your host account.</h2><p>Use your email and a password to get started.</p>'+authConfigNotice()+'<form id="sg-auth-form" class="sg-form"><label>Email<input name="email" type="email" autocomplete="email" required></label><label>Password<input name="password" type="password" autocomplete="new-password" minlength="8" required></label><button class="sg-primary" type="submit">Create host account</button><p id="sg-auth-message" class="sg-form-message" aria-live="polite"></p></form><button class="sg-google-button" type="button" data-action="google-auth">Continue with Google</button><button class="sg-link-button" type="button" data-action="login">Already registered? Sign in</button>');}
      else if(kind==='google-auth')await startGoogleOAuth();
      else if(kind==='toggle-2027-sound')toggleSonga2027Sound();
      else if(kind==='open-2027-city-story')openSonga2027CityStory(action.dataset.cityId);
      else if(kind==='save-2027-story')await saveSonga2027CityStory(action.dataset.cityId);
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
        navigate('staysbnb','/homes');
      }
      else if(kind==='quick-planb')await openPlanBReferral('dreamer');
      else if(kind==='stay-property')navigate('staysbnb-detail','/homes/nashipai-mara-river-view-villa');
      else if(kind==='stay-inspiration'){
        state.stayDraft={destination:action.dataset.destination||'',destination_country:'Kenya'};
        state.stayRequestDone=false;state.stayRequestId='';navigate('staysbnb-dream','/homes/request');
      }
      else if(kind==='staysbnb-planb')await openPlanBReferral(action.dataset.role||'dreamer',action.dataset.requestId||state.stayRequestId,action.dataset.hostLeadId||state.stayHostLeadId);
      else if(kind==='staysbnb-refresh')await loadSongaHomesProperties(true).then(()=>render());
      else if(kind==='staysbnb-refresh-admin')await loadSongaHomesAdmin(true).then(()=>render());
      else if(kind==='staysbnb-export')staybnbCsv(action.dataset.exportKind||'requests');
      else if(kind==='quick-compensation'){
        if(travelPartners.airhelp)await openTravelPartner({dataset:{travelPartner:'airhelp',travelPlacement:'flight-compensation'}});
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
      else if(kind==='back-to-socials'){const box=$('#sg-flight-results');if(box)box.innerHTML='';navigate('live','/social');}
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
      else if(kind==='request-home-booking')bookingModal(action.dataset.id);
      else if(kind==='booking-month-prev')shiftBookingMonth(-1);
      else if(kind==='booking-month-next')shiftBookingMonth(1);
      else if(kind==='contact-home')await contactHome(action.dataset.id);
      else if(kind==='open-home-chat')await openHomeChat(action.dataset.id,action.dataset.conversationId);
      else if(kind==='refresh-home-chat'){const c=state.activeHomeConversation;if(c){await loadHomeChatMessages(c.id);const h=state.homes.concat(state.hostHomes).find(x=>String(x.id)===String(c.property_id));if(h)modal(homeChatMarkup(h,c));}}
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
      else if(kind==='recover-view'){location.reload();}
    }catch(err){const message=$('#sg-auth-message');if(message)message.textContent=err.message||'Sign-in could not be completed.';notify(err.message||'That action could not be completed.',true)}
  }
  async function handleSubmit(e){
    const f=e.target;
    try{
      if(f.id==='sg-desktop-search-form'){e.preventDefault();await handleSearch(new FormData(f).get('query'));}
      else if(f.id==='sg-hero-fare-form'){
        e.preventDefault();const fd=new FormData(f);
        fareState.origin=String(fd.get('origin')).toUpperCase();fareState.destination=String(fd.get('destination')).toUpperCase();fareState.date=String(fd.get('date'));
        const query=new URLSearchParams({origin:fareState.origin,destination:fareState.destination,date:fareState.date});
        navigate('fare-compare','/flights/fares?'+query);
        const form=$('#sg-fare-form');if(form)await searchRecentFares(form);
      }
      else if(f.id==='sg-fare-form'){e.preventDefault();await searchRecentFares(f);}
      else if(f.id==='sg-info-ai-form'){e.preventDefault();await askSongaAI(new FormData(f).get('question'));}
      else if(f.id==='sg-homes-feed-search'){e.preventDefault();const q=String(new FormData(f).get('location')||'').trim();state.homeQuery=q;homesFeed.limit=8;homesFeed.message='';homesFeed.nearby=false;homesFeed.position=null;state.page='staysbnb';state.route='/homes'+(q?'?location='+encodeURIComponent(q):'');history.pushState({},'',state.route);render();}
      else if(f.id==='sg-stays-search'){e.preventDefault();const fd=new FormData(f);state.stayDraft={destination:String(fd.get('destination')||'').trim(),destination_country:'Kenya',travel_month:String(fd.get('travel_month')||'').trim(),guests:String(fd.get('guests')||'').trim()};state.stayRequestDone=false;navigate('staysbnb-dream','/homes/request')}
      else if(f.id==='sg-stay-request-form'){e.preventDefault();const b=f.querySelector('button[type=submit]');if(b)b.disabled=true;await submitStayRequest(f)}
      else if(f.id==='sg-stay-host-form'){e.preventDefault();const b=f.querySelector('button[type=submit]');if(b)b.disabled=true;await submitStayHostLead(f)}
      else if(f.id==='sg-stay-affiliate-link-form'){e.preventDefault();await submitStayAffiliateLink(f)}
      else if(f.id==='sg-stay-campaign-form'){e.preventDefault();await submitStayCampaign(f)}
      else if(f.id==='sg-stay-spend-form'){e.preventDefault();await submitStaySpend(f)}
      else if(f.id==='sg-stay-transaction-form'){e.preventDefault();await submitStayTransaction(f)}
      else if(f.id==='sg-search-form'){e.preventDefault();await handleSearch(new FormData(f).get('query'))}
      else if(f.id==='sg-auth-form'||f.id==='sg-host-auth-form'){e.preventDefault();await submitAuth(f)}
      else if(f.id==='sg-comment-form'){e.preventDefault();await submitComment(f)}
      else if(f.id==='sg-booking-form'){e.preventDefault();await submitBooking(f)}
      else if(f.id==='sg-home-chat-form'){e.preventDefault();await submitHomeChat(f)}
      else if(f.id==='sg-preferences-form'){e.preventDefault();await savePreferences(f)}
      else if(f.id==='sg-host-profile-form'){e.preventDefault();const btn=$('button[type=submit]',f);if(btn)btn.disabled=true;await saveHostProfile(f)}
      else if(f.id==='sg-host-form'){e.preventDefault();const btn=$('button[type=submit]',f);if(btn)btn.disabled=true;await submitHost(f)}
      else if(f.id==='sg-edit-home-form'){e.preventDefault();await updateHostHome(f)}
      else if((f.id==='sg-post-form'||f.id==='sg-community-form')){e.preventDefault();const btn=$('button[type=submit]',f);if(btn)btn.disabled=true;await createSocialPost(f);if(f.id==='sg-post-form')$('#sg-modal').innerHTML=''}
      else if(f.id==='sg-2027-place-form'){e.preventDefault();saveSonga2027Place(f)}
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
    if(item&&bookingFromEnquiry(item))render();
    notify('Enquiry status updated.');
  }
  document.addEventListener('input',e=>{const f=e.target.closest('#sg-booking-form');if(f)bookingEstimate(f)});
  document.addEventListener('change',e=>{
    const request=e.target.closest('[data-stay-request-status]');
    if(request){updateStayRequestStatus(request.dataset.stayRequestStatus,request.value).catch(err=>notify(err.message||'Could not update stay request.',true));return;}
    const host=e.target.closest('[data-stay-host-status]');
    if(host){updateStayHostLeadStatus(host.dataset.stayHostStatus,host.value).catch(err=>notify(err.message||'Could not update host lead.',true));return;}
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
      record2027Activity('like',{id:key,label:'Liked a Songa moment'});
      await recordJetlag(key,'like');
    }
    render();
  }
  let jetlagPending=null,jetlagLastLoad=0;
  function jetlagReadKey(){return 'songa-jetlag-read:'+String(state.user?.id||'');}
  function jetlagReadSnapshot(){
    try{return JSON.parse(localStorage.getItem(jetlagReadKey())||'{}')||{}}catch{return {}}
  }
  async function loadJetlag(force=false){
    if(!state.user||!READY)return [];
    if(jetlagPending)return jetlagPending;
    if(!force&&Date.now()-jetlagLastLoad<15000)return state.jetlagActivity||[];
    jetlagPending=(async()=>{
      const posts=await rest('songa_social_posts','select=id,title&owner_id=eq.'+encodeURIComponent(state.user.id)+'&repost_of_media_key=is.null&order=created_at.desc&limit=80');
      const byKey=new Map(posts.map(p=>['post:'+p.id,p]));
      const keys=[...byKey.keys()];
      const counts=keys.length?await rest('songa_social_engagement_counts','select=media_key,like_count,comment_count,repost_count&media_key=in.('+keys.map(encodeURIComponent).join(',')+')'):[];
      const read=jetlagReadSnapshot();
      const items=counts.filter(c=>byKey.has(c.media_key)).map(c=>{
        const totals=[Number(c.like_count)||0,Number(c.comment_count)||0,Number(c.repost_count)||0];
        const prior=read[c.media_key]||[0,0,0];
        return {key:c.media_key,title:byKey.get(c.media_key).title||'Your travel moment',totals,unread:totals.some((n,i)=>n>Number(prior[i]||0))};
      }).filter(x=>x.totals.some(n=>n>0));
      state.jetlagActivity=items;state.jetlagUnread=items.filter(x=>x.unread).length;jetlagLastLoad=Date.now();renderJetlagBadge();return items;
    })();
    try{return await jetlagPending;}catch(error){state.jetlagActivityError=error;throw error;}finally{jetlagPending=null;}
  }
  async function recordJetlag(){
    if(state.user){jetlagLastLoad=0;try{await loadJetlag(true)}catch{}}
  }
  async function openJetlag(){
    if(!state.user){loginModal();return}
    modal('<div class="sg-modal-kicker">SONGA SOCIAL SIGNALS</div><h2>Jetlag ✦</h2><p>Loading activity on your moments…</p>');
    try{
      const items=await loadJetlag(true);
      const list=items.length?items.map(x=>'<article class="sg-jetlag-item"><span class="sg-jetlag-glyph">✦</span><div><b>'+esc(x.title)+'</b><small>'+x.totals[0]+' likes · '+x.totals[1]+' comments · '+x.totals[2]+' reposts</small></div></article>').join(''):'<p class="sg-muted">Activity on your posts will appear here when travellers interact.</p>';
      const snapshot=jetlagReadSnapshot();items.forEach(x=>{snapshot[x.key]=x.totals;});
      try{localStorage.setItem(jetlagReadKey(),JSON.stringify(snapshot));}catch{}
      state.jetlagUnread=0;renderJetlagBadge();
      modal('<div class="sg-modal-kicker">SONGA SOCIAL SIGNALS</div><h2>Jetlag ✦</h2><p>Activity on your travel moments.</p><div class="sg-jetlag-list">'+list+'</div>');
    }catch{
      modal('<div class="sg-modal-kicker">SONGA SOCIAL SIGNALS</div><h2>Jetlag ✦</h2><p>Activity could not be loaded. Please try again.</p><button type="button" class="sg-primary" data-action="jetlag">Try again</button>');
    }
  }
  function renderJetlagBadge(){
    const b=document.querySelector('.sg-jetlag-button');if(b)b.innerHTML='✦ Jetlag'+(state.jetlagUnread?'<b>'+state.jetlagUnread+'</b>':'');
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
    record2027Activity('comment',{id:makeAttributionId(),label:'Comment on a Songa moment'});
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
    record2027Activity('repost',{id:key,label:'Reposted a Songa moment'});
    await recordJetlag(key,'repost');
    await loadPosts(true);await loadEngagement();render();notify('Reposted to the Songa community.');
  }
  function handlePop(){state.feedLimit=6;state.route=cleanPagePath(location.pathname);state.page=pageFromPath(state.route);if(state.page==='homes'||state.page==='staysbnb'){applyHomesFeedRoute(location.pathname,location.search);Promise.allSettled([loadHomes(true),loadSongaHomesProperties(true)]).then(()=>render());}if(state.page==='home-messages')loadGuestConversations(true).then(()=>render());if(state.page==='staysbnb-detail')loadSongaHomesProperties(true).then(()=>render());if(state.page==='staysbnb-admin'||state.page==='staysbnb-growth')loadSongaHomesAdmin(true).then(()=>render());if(state.page==='community'||state.page==='live')Promise.allSettled([loadHomes(true),loadPosts(true)]).then(()=>render());if(state.page==='my-flights')loadWatches();if(state.page==='flights'||state.page==='live')loadLive();render();if(state.page==='affiliate-dreamer'||state.page==='affiliate-host')openPlanBReferral(state.page==='affiliate-host'?'host':'dreamer').catch(err=>notify(err.message||'The partner referral could not be opened.',true));}
  async function init(){
    if(!app)return;
    // Capture attribution on the first landing request, before SPA navigation removes the query string.
    stayAttribution();
    const newYearSplash=is2027WelcomeWindow();
    app.innerHTML='<div class="sg-boot'+(newYearSplash?' sg-boot-new-year':'')+'"><div class="sg-boot-plane"><img src="/songa-logo.svg" alt="Songa aeroplane">'+(newYearSplash?'<span class="sg-boot-spark sg-boot-spark-a"></span><span class="sg-boot-spark sg-boot-spark-b"></span><span class="sg-boot-spark sg-boot-spark-c"></span>':'')+'</div><b>songa<span>.</span></b>'+(newYearSplash?'<span class="sg-boot-2027">HAPPY NEW YEAR FROM SONGA <i>✦</i> AND ALL THE BIRDS IN THE SKY</span>':'')+'<i>Getting your journey ready…</i></div>';
    let oauthNotice='';
    try{await completeGoogleOAuth();}catch(e){oauthNotice=e.message||'Google sign-in could not be completed.';}
    await Promise.all([loadVideos(),loadHomes(),loadPosts(),loadUser()]);
    if(state.user)await Promise.allSettled([loadWatches(),loadHostHomes(),loadJetlag()]);
    state.page=pageFromPath(location.pathname);
    if(state.page==='homes'||state.page==='staysbnb'){applyHomesFeedRoute(location.pathname,location.search);await loadSongaHomesProperties(true);}
    if(state.page==='home-messages'&&state.user)await loadGuestConversations(true);
    if(state.page==='staysbnb-detail')await loadSongaHomesProperties(true);
    if(state.page==='staysbnb-admin'||state.page==='staysbnb-growth')await loadSongaHomesAdmin(true);
    if(state.page==='home-detail')state.selectedHome=state.homes.find(h=>String(h.id)===decodeURIComponent(cleanPagePath(location.pathname).split('/').pop())||String(h.slug)===decodeURIComponent(cleanPagePath(location.pathname).split('/').pop()))||null;
    render();
    startSonga2027Clock();
    if(state.page==='fare-compare'&&fareParams.has('origin')&&fareParams.has('destination')&&fareParams.has('date')){
      const form=$('#sg-fare-form');if(form)void searchRecentFares(form);
    }
    const incomingFlight=new URLSearchParams(location.search).get('flight')||'';
    if(cleanPagePath(location.pathname)==='/flights/search'&&/^[A-Z]{1,3}\d{1,4}[A-Z]?$/i.test(incomingFlight))await searchFlight(incomingFlight);
    await loadAnnouncements();
    startRealtime();
    setInterval(async()=>{
      if(document.hidden||!['homes','staysbnb'].includes(state.page))return;
      const before=JSON.stringify(state.staybnbProperties||[]);
      await loadSongaHomesProperties(true);
      if(before!==JSON.stringify(state.staybnbProperties||[])&&['homes','staysbnb'].includes(state.page)&&!document.activeElement?.closest('.hf-search'))render();
    },300000);
    if(!flightPollTimer)flightPollTimer=setInterval(()=>{if(!document.hidden&&state.homeAirport)loadLive(true);},240000);
    setInterval(refreshTrackedFlightSearch,FLIGHT_REFRESH_MS);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshTrackedFlightSearch();});
    if(oauthNotice)notify(oauthNotice,true);
    if(state.page==='live'||state.page==='flights')loadLive();
    await loadEngagement();
    if(state.user)whatsappStatus();
    if(state.page==='affiliate-dreamer'||state.page==='affiliate-host'){
      try{await openPlanBReferral(state.page==='affiliate-host'?'host':'dreamer');}
      catch(err){notify(err.message||'The partner referral could not be opened.',true);}
    }
    showSonga2027Welcome();
  }
  document.addEventListener('error',e=>{
    const image=e.target;if(!image||image.tagName!=='IMG')return;
    const media=image.closest('.hf-media');
    if(media){
      image.insertAdjacentHTML('afterend',homeFeedArt(0));image.remove();
      if(!media.querySelector('.hf-art-label'))media.insertAdjacentHTML('beforeend','<span class="hf-art-label">Illustration · photo unavailable</span>');
      return;
    }
    const gallery=image.closest('.sb-detail-gallery');
    if(gallery){image.remove();if(!gallery.querySelector('img'))gallery.insertAdjacentHTML('beforeend','<p>Property photos are temporarily unavailable.</p>');}
  },true);
  document.addEventListener('change',e=>{if(e.target.matches('.sg-community-name select[name=name_mode]'))updateCommunityNameFields(e.target);});
  document.addEventListener('click',handleClick);
  document.addEventListener('input',e=>{if(e.target.matches('#sg-community-form textarea[name=caption]')){const count=$('#sg-composer-count');if(count)count.textContent=e.target.value.length.toLocaleString()+' / 2,000';}});
  document.addEventListener('change',e=>{if(e.target.matches('#sg-community-form input[name=media]')){const file=e.target.files&&e.target.files[0],preview=$('#sg-composer-preview');if(preview){preview.hidden=!file;preview.textContent=file?file.name+' · '+(file.size/1024/1024).toFixed(1)+' MB':'';}}});
  function installScrollTools(){
    const progress=document.createElement('div');progress.className='sg-scroll-progress';progress.setAttribute('aria-hidden','true');
    const bar=document.createElement('span');progress.appendChild(bar);document.body.appendChild(progress);
    const top=document.createElement('button');top.type='button';top.className='sg-scroll-top';top.textContent='↑ Top';top.setAttribute('aria-label','Back to top');top.hidden=true;document.body.appendChild(top);
    let pending=false;
    function update(){
      pending=false;const height=document.documentElement.scrollHeight-window.innerHeight;
      bar.style.transform='scaleX('+(height>0?Math.min(1,Math.max(0,window.scrollY/height)):0)+')';
      top.hidden=window.scrollY<700;
    }
    window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(update);}},{passive:true});
    window.addEventListener('resize',update);
    top.addEventListener('click',()=>window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
    update();
  }
  document.addEventListener('submit',handleSubmit);
  window.addEventListener('popstate',handlePop);
  installScrollTools();
  init();
})();