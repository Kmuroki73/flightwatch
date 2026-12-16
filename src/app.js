/* Songa 3.0 — dependency-light application shell. Real data is always labelled as such. */
const CONFIG = Object.assign({
  supabaseUrl: '', supabaseAnonKey: '', flightSearchFunction: 'flight-search', aiFunction: 'songa-ai-assistant',
  whatsappLinkFunction: 'whatsapp-link', planBHomesUrl: '', airhelpUrl: '', bookingAffiliateUrl: '',
  carpoolingUrl: '', cargoUrl: '', androidAppUrl: '', iosAppUrl: '',
  adsenseClient: '', adsenseHomesSlot: '', adsenseTravelSlot: '', adsenseCmpReady: false, supportWhatsApp: '', ga4MeasurementId: ''
}, window.SONGA_CONFIG || {});
const BASE = String(CONFIG.supabaseUrl || '').replace(/\/$/, '');
const ANON = CONFIG.supabaseAnonKey || '';
const READY = Boolean(BASE && ANON);
const SESSION_KEY = 'songa-v40-session';
const TODAY = new Date().toISOString().slice(0, 10);
const KENYAN_COUNTIES = ['Baringo','Bomet','Bungoma','Busia','Elgeyo-Marakwet','Embu','Garissa','Homa Bay','Isiolo','Kajiado','Kakamega','Kericho','Kiambu','Kilifi','Kirinyaga','Kisii','Kisumu','Kitui','Kwale','Laikipia','Lamu','Machakos','Makueni','Mandera','Marsabit','Meru','Migori','Mombasa','Murang’a','Nairobi','Nakuru','Nandi','Narok','Nyamira','Nyandarua','Nyeri','Samburu','Siaya','Taita-Taveta','Tana River','Tharaka-Nithi','Trans Nzoia','Turkana','Uasin Gishu','Vihiga','Wajir','West Pokot'];
const PROPERTY_TYPES = ['Apartment','Airbnb / Short stay','Bedsitter','Studio','Villa','Holiday home','Furnished apartment','Townhouse','House','Guest house','Hotel','Serviced apartment','Cottage','Room','Other'];
const RENTAL_PERIODS = [{v:'night',t:'Per night'},{v:'week',t:'Per week'},{v:'month',t:'Per month'}];
const IMAGE_FALLBACKS = [
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=82',
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=82',
  'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=82',
  'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1200&q=82'
];
const SEO = {
  '/': ['Songa | Your Journey Intelligence Workspace','Talk to Songa about flights, travel plans, disruptions and places to stay. One personalized workspace for your journey.','Your journey, from take-off to check-in.'],
  '/flights/search': ['Live Flight Search & Flight Status | Songa','Search flight numbers, view provider-backed flight status and keep your journey in view with Songa Flight Intelligence.','Search a flight and understand what is happening before you travel.'],
  '/my-journeys': ['My Flights & Flight Watchlist | Songa','Keep watched flights together, review journey status and return to the flights that matter to you.','Your watched flights, in one place.'],
  '/disruptions': ['Flight Delays & Disruption Information | Songa','Understand provider-reported flight status changes and practical next steps. Always verify operational decisions with your airline.','Clearer information when a journey changes.'],
  '/ai': ['Songa AI Travel Companion | Songa','Ask Songa about a flight, travel disruption, destination or accommodation. AI guidance uses connected information where available.','A more informed next step for your journey.'],
  '/homes': ['Songa Stay Intelligence | Find Your Next Stay','Discover houses, Airbnb-style short stays, two-bedroom apartments, furnished rentals and holiday homes across Kenya and worldwide.','Tell Stay AI what you need. Discover real published stays.'],
  '/homes/kenya': ['Homes & Rentals in Kenya | SongaHomes','Explore apartments, Airbnb-style stays, furnished rentals and holiday homes across Kenya. Free property listings for hosts.','Discover stays across Kenya.'],
  '/homes/nairobi': ['Apartments & Short Stays in Nairobi | SongaHomes','Discover Nairobi apartments, furnished rentals, short stays and homes. Browse listings and contact hosts directly.','Find your Nairobi stay.'],
  '/homes/mombasa': ['Holiday Homes & Rentals in Mombasa | SongaHomes','Explore Mombasa holiday homes, apartments, furnished rentals and coastal stays.','Find a coastal stay in Mombasa.'],
  '/homes/meru': ['Homes & Rentals in Meru | SongaHomes','Discover homes, furnished apartments and short stays in Meru and surrounding towns.','Find a place in Meru.'],
  '/homes/kisumu': ['Apartments & Rentals in Kisumu | SongaHomes','Discover apartments, furnished rentals, short stays and houses in Kisumu, Kenya.','Find your Kisumu stay.'],
  '/homes/nakuru': ['Apartments & Rentals in Nakuru | SongaHomes','Explore apartments, houses, short stays and furnished rentals in Nakuru, Kenya.','Find a place in Nakuru.'],
  '/homes/kiambu': ['Homes & Rentals in Kiambu County | SongaHomes','Browse apartments, rentals and family homes in Kiambu County, Kenya.','Find a home in Kiambu County.'],
  '/homes/nyeri': ['Homes & Rentals in Nyeri | SongaHomes','Discover accommodation, apartments and rentals in Nyeri, Kenya.','Find a place in Nyeri.'],
  '/homes/tsavo': ['Tsavo Holiday Stays & Rentals | SongaHomes','Discover holiday stays, furnished apartments and safari-area accommodation around Tsavo, Kenya. Check property details and availability with hosts.','Find a stay around Tsavo.'],
  '/homes/nanyuki': ['Holiday Homes & Rentals in Nanyuki | SongaHomes','Explore holiday homes, furnished apartments and stays in Nanyuki, Kenya.','Find your Nanyuki stay.'],
  '/homes/naivasha': ['Holiday Homes & Rentals in Naivasha | SongaHomes','Discover holiday homes, cottages and furnished stays in Naivasha, Kenya.','Find a Naivasha escape.'],
  '/homes/kilifi': ['Holiday Homes & Rentals in Kilifi | SongaHomes','Browse coastal holiday homes, apartments and rentals in Kilifi, Kenya.','Find a coastal stay in Kilifi.'],
  '/homes/diani': ['Diani Beach Holiday Homes & Stays | SongaHomes','Discover holiday apartments, villas and short stays around Diani Beach, Kenya.','Find your Diani escape.'],
  '/homes/watamu': ['Watamu Holiday Homes & Stays | SongaHomes','Explore holiday homes, villas and short stays in Watamu, Kenya.','Find your Watamu stay.'],
  '/homes/short-stays': ['Short-Stay Apartments & Holiday Homes | SongaHomes','Browse short-stay apartments, holiday homes, furnished rentals and guest houses in Kenya and internationally.','Stay a night, a week or longer.'],
  '/homes/rentals': ['Long-Term Rentals & Houses | SongaHomes','Explore apartments, houses, bedsitters and long-term rental listings across Kenya and international destinations.','A home for the next chapter.'],
  '/host': ['List Your Property for Free | SongaHomes Hosts','List apartments, holiday homes, furnished rentals and guest houses for free on SongaHomes. Reach travellers from Kenya and worldwide.','List your property for free.'],
  '/services': ['Travel Services & Assistance | Songa','Explore travel assistance and partner services connected to flight intelligence and your journey.','Helpful services for the moments around your flight.'],
  '/about': ['About Songa | Journey Intelligence','Songa connects flight intelligence, travel guidance and accommodation discovery for travellers in Kenya and around the world.','Know your journey. Find your stay. Travel smarter.'],
  '/privacy': ['Privacy & Data Use | Songa','Learn how Songa handles account details, flight watches, property enquiries, advertising preferences and personalisation.','Your journey information remains yours.'],
  '/terms': ['Terms of Use | Songa','Terms for using Songa flight intelligence, SongaHomes property discovery, partner referrals and enquiries.','Clear terms for using Songa.'],
  '/account': ['Sign In or Create an Account | Songa','Access your Songa flight watchlist, saved journeys, property enquiries and host tools.','Your Songa account.'],
  '/profile': ['Traveller Profile & Preferences | Songa','Manage your home airport, preferred currency and travel interests in your private Songa profile.','Your travel preferences.'],
  '/whatsapp': ['WhatsApp Flight Alerts | Songa','Connect WhatsApp to receive Songa flight updates after verifying your number and enabling notifications.','Flight updates on WhatsApp.'],
  '/my-journeys': ['My Journeys & Flight Watch | Songa','View flights saved to your private Songa account and review the latest available provider information.','Your watched flights, in one place.'],
  '/calendar': ['Travel Calendar | Songa','Keep your saved flight journeys organised with Songa.','Your travel at a glance.'],
  '/admin/homes': ['Songa Stay Manager | Property Inventory','Private Songa property management workspace for houses, apartments and short stays.','Manage the Songa stay inventory.'],
  '/admin/revenue': ['Songa Commercial Intelligence','Private Songa commercial attribution and verified revenue workspace.','Revenue, with receipts.'],
  '/connect': ['Songa Connect | Travel & Accommodation Partners','Partner with Songa for accommodation listings, guest enquiries and arrival coordination.','A better arrival for every guest.']
};
const state = {
  route: location.pathname.replace(/\/$/,'') || '/', user: null, session: null, busy: false, notice: '', error: '',
  flightQuery: '', flightDate: TODAY, flightResults: [], selectedFlight: null, watchlist: [], homes: [], homesLoaded: false,
  homeFilters: {q:'',county:'',type:'',period:'',max:'',currency:'KES',guests:'',bedrooms:''}, selectedHome: null, hostListings: [], hostEnquiries: [], editingHome: null, isHomesAdmin: false,
  adminHomes: [], adminEnquiries: [], adminHomeSearch: '', adminHomeStatus: 'all', revenueEvents: [], aiMessages: [], aiBusy: false, travellerProfile: null, whatsappConnection: null, whatsappConfigured: false, analyticsConsent: localStorage.getItem('songa-analytics-consent') || '', menuOpen: false, theme: localStorage.getItem('songa-theme') || 'dark',
  journeyDiscoveryFlights: [], journeyDiscoveryDisruptions: [], journeyDiscoveryHomes: [], journeyDiscoveryAirport: 'NBO', journeyDiscoveryFetchedAt: '', journeyDiscoveryLoading: false, journeyDiscoveryLoaded: false, journeyDiscoveryError: ''
};
const app = document.getElementById('app');

function esc(value='') { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function safeURL(value) { try { const u = new URL(value, location.origin); return ['https:','http:','mailto:','tel:'].includes(u.protocol) ? u.href : '#'; } catch { return '#'; } }
function slugify(value='') { return String(value).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90); }
function money(value, currency='KES') { try { return new Intl.NumberFormat(undefined,{style:'currency',currency,maximumFractionDigits:0}).format(Number(value||0)); } catch { return `${currency} ${Number(value||0).toLocaleString()}`; } }
function notice(message, type='success') { state.notice = message; state.error = type==='error' ? message : ''; render(); window.scrollTo({top:0,behavior:'smooth'}); }
function getSession() { try { const s=JSON.parse(localStorage.getItem(SESSION_KEY)||'null'); return s && s.access_token ? s : null; } catch { return null; } }
function authHeaders(extra={}) { return Object.assign({'apikey':ANON,'Authorization':`Bearer ${state.session?.access_token || ANON}`,'Content-Type':'application/json'},extra); }
async function refreshSession() {
  if (!state.session?.refresh_token || !READY) return null;
  try {
    const r=await fetch(`${BASE}/auth/v1/token?grant_type=refresh_token`,{method:'POST',headers:{apikey:ANON,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:state.session.refresh_token})});
    if (!r.ok) throw new Error('Session refresh failed');
    const s=await r.json(); state.session=s; state.user=s.user||null; localStorage.setItem(SESSION_KEY,JSON.stringify(s)); return s;
  } catch { state.session=null; state.user=null; localStorage.removeItem(SESSION_KEY); return null; }
}
async function apiFetch(url, options={}) {
  if (!READY) throw new Error('Songa is not connected to its Supabase project yet. Add the public Supabase URL and anon key in config.js.');
  let s=state.session;
  if (s?.expires_at && s.expires_at*1000 < Date.now()+60000) s=await refreshSession();
  const headers=authHeaders(options.headers||{});
  const response=await fetch(url,{...options,headers});
  const payload=await response.json().catch(()=>null);
  if (!response.ok) throw new Error(payload?.message || payload?.msg || payload?.hint || `Request failed (${response.status})`);
  return payload;
}
function rest(table, query='', options={}) {
  const url=`${BASE}/rest/v1/${table}${query ? `?${query}` : ''}`;
  return apiFetch(url,{method:options.method||'GET',body:options.body===undefined?undefined:JSON.stringify(options.body),headers:{Prefer:options.prefer||'return=representation',...(options.headers||{})}});
}
async function rpc(name, body={}) { return apiFetch(`${BASE}/rest/v1/rpc/${name}`,{method:'POST',body:JSON.stringify(body)}); }
async function fn(name, body={}) { return apiFetch(`${BASE}/functions/v1/${name}`,{method:'POST',body:JSON.stringify(body)}); }
async function authRequest(path, body) {
  if (!READY) throw new Error('Account services are not configured in this deployment.');
  const r=await fetch(`${BASE}/auth/v1/${path}`,{method:'POST',headers:{apikey:ANON,'Content-Type':'application/json'},body:JSON.stringify(body)});
  const data=await r.json().catch(()=>null); if (!r.ok) throw new Error(data?.msg||data?.message||data?.error_description||'Authentication could not be completed.');
  if (data?.access_token) { state.session=data; state.user=data.user||null; localStorage.setItem(SESSION_KEY,JSON.stringify(data)); }
  return data;
}
async function track(eventType, source='songa', placement='', metadata={}) {
  if (state.analyticsConsent !== 'accepted') return;
  if (typeof window.gtag === 'function') window.gtag('event', eventType, {event_category:'songa_commercial',source,placement});
  if (!READY) return;
  try { await rest('songa_revenue_events','',{method:'POST',body:{event_type:eventType,source,placement,user_id:state.user?.id||null,metadata},prefer:'return=minimal'}); } catch { /* analytics must never break the user journey */ }
}
function initAnalytics() {
  const id=String(CONFIG.ga4MeasurementId||'').trim();
  if(!/^G-[A-Z0-9]+$/.test(id)||state.analyticsConsent!=='accepted')return;
  if(!window.gtag){
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments);};
    window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',functionality_storage:'granted',security_storage:'granted'});
    const script=document.createElement('script');script.async=true;script.src=`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;document.head.appendChild(script);
    window.gtag('js',new Date());window.gtag('config',id,{send_page_view:false});
  }
  window.gtag('consent','update',{analytics_storage:'granted'});
}
function recordPageView(){
  if(state.analyticsConsent!=='accepted')return;
  initAnalytics();
  if(typeof window.gtag==='function')window.gtag('event','page_view',{page_title:document.title,page_location:location.href,page_path:state.route});
}
async function loadCurrentUser() {
  state.session=getSession();
  if (!state.session || !READY) return;
  try {
    if (state.session.expires_at && state.session.expires_at*1000 < Date.now()+60000) await refreshSession();
    const r=await fetch(`${BASE}/auth/v1/user`,{headers:{apikey:ANON,Authorization:`Bearer ${state.session.access_token}`}});
    if (r.ok) state.user=await r.json(); else { state.session=null; state.user=null; localStorage.removeItem(SESSION_KEY); }
  } catch { state.user=null; }
}
function routeTo(path, replace=false) {
  const p=path || '/'; if (replace) history.replaceState({},'',p); else history.pushState({},'',p);
  state.route=location.pathname.replace(/\/$/,'')||'/'; state.menuOpen=false; state.notice=''; state.error='';
  state.selectedHome=null;
  onRoute();
}
function routeKind(path=state.route) {
  if (path.startsWith('/flights/') && !['/flights','/flights/search'].includes(path)) return 'flight-detail';
  const homeLandingRoutes=['/homes/kenya','/homes/nairobi','/homes/mombasa','/homes/meru','/homes/kisumu','/homes/nakuru','/homes/kiambu','/homes/nyeri','/homes/nanyuki','/homes/tsavo','/homes/naivasha','/homes/kilifi','/homes/diani','/homes/watamu','/homes/short-stays','/homes/rentals'];
  if (path.startsWith('/homes/') && !homeLandingRoutes.includes(path)) return 'home-detail';
  const map={'/':'home','/flights':'flight-search','/flights/search':'flight-search','/search':'flight-search','/my-journeys':'watchlist','/watchlist':'watchlist','/disruptions':'disruptions','/ai':'ai','/copilot':'ai','/homes':'homes','/homes/kenya':'homes','/homes/nairobi':'homes','/homes/mombasa':'homes','/homes/meru':'homes','/homes/kisumu':'homes','/homes/nakuru':'homes','/homes/kiambu':'homes','/homes/nyeri':'homes','/homes/nanyuki':'homes','/homes/tsavo':'homes','/homes/naivasha':'homes','/homes/kilifi':'homes','/homes/diani':'homes','/homes/watamu':'homes','/homes/short-stays':'homes','/homes/rentals':'homes','/host':'host','/host/list-your-property':'host','/admin/homes':'admin-homes','/admin/revenue':'admin-revenue','/services':'services','/account':'account','/profile':'profile','/whatsapp':'whatsapp','/about':'about','/privacy':'privacy','/terms':'terms','/calendar':'calendar','/connect':'connect'};
  return map[path]||'not-found';
}
async function onRoute() {
  const homePreset={'/homes/nairobi':'Nairobi','/homes/mombasa':'Mombasa','/homes/meru':'Meru','/homes/kisumu':'Kisumu','/homes/nakuru':'Nakuru','/homes/kiambu':'Kiambu','/homes/nyeri':'Nyeri','/homes/nanyuki':'Nanyuki','/homes/tsavo':'Tsavo','/homes/naivasha':'Naivasha','/homes/kilifi':'Kilifi','/homes/diani':'Diani','/homes/watamu':'Watamu'};
  if(homePreset[state.route]&&!state.homeFilters.q)state.homeFilters.q=homePreset[state.route];
  if(state.route==='/homes/kenya')state.homeFilters.q='';
  if(state.route==='/homes' && !state.homeFilters.period)state.homeFilters.period='';
  if(state.route==='/homes/short-stays')state.homeFilters.period='night';
  if(state.route==='/homes/rentals')state.homeFilters.period='month';
  const kind=routeKind();
  setMeta(state.route,kind);
  recordPageView();
  render();
  if (kind==='homes') await loadHomes();
  if (kind==='home-detail') await loadHomeDetail();
  if (kind==='watchlist') await loadWatchlist();
  if (state.user) await loadTravellerProfile();
  if (kind==='home' || kind==='ai') {
    if (state.user) await loadWatchlist();
    await loadJourneyDiscovery();
  }
  if (kind==='host') await loadHostListings();
  if (kind==='admin-homes' || kind==='admin-revenue') await checkAdmin(kind);
  if (kind==='calendar') await loadWatchlist();
  if (kind==='profile') await loadTravellerProfile();
  if (kind==='whatsapp') await loadWhatsAppStatus();
  if (kind==='connect') await loadConnectData();
  render();
}
function setMeta(path, kind) {
  const [title,desc]=SEO[path] || (kind==='home-detail' ? ['Stay details | SongaHomes','Explore this accommodation listing and contact the host through SongaHomes.'] : kind==='flight-detail' ? ['Flight details & status | Songa','Review flight details and the latest available provider status with Songa Flight Intelligence.'] : ['Songa | Journey Intelligence','Flight intelligence and accommodation discovery.']);
  document.title=title;
  const description=document.querySelector('meta[name="description"]'); if(description)description.setAttribute('content',desc);
  const canonical=document.querySelector('link[rel="canonical"]'); if(canonical)canonical.href=`https://songa.co.ke${path==='/'?'/':path}`;
  const ogTitle=document.querySelector('meta[property="og:title"]'); if(ogTitle)ogTitle.content=title;
  const ogDesc=document.querySelector('meta[property="og:description"]'); if(ogDesc)ogDesc.content=desc;
  const ogUrl=document.querySelector('meta[property="og:url"]'); if(ogUrl)ogUrl.content=`https://songa.co.ke${path}`;
  const robots=document.querySelector('meta[name="robots"]'); if(robots)robots.content=(path.startsWith('/admin')||['/account','/profile','/whatsapp','/my-journeys','/calendar','/connect'].includes(path))?'noindex,follow':'index,follow';
}
function icon(name) { const icons={plane:'✈',home:'⌂',radar:'◉',bell:'♧',spark:'✦',globe:'◎',user:'◌',arrow:'↗',search:'⌕',menu:'☰',pin:'⌖',bed:'▤',bath:'▥',heart:'♡',shield:'◈',calendar:'▦',message:'◌',chevron:'›'}; return icons[name]||'·'; }
function languagePicker() { return '<label class="global-language-picker">Language <select id="songa-global-language" aria-label="Translate this page"><option value="en">EN · English</option><option value="de">DE · Deutsch</option><option value="fr">FR · Français</option><option value="es">ES · Español</option><option value="it">IT · Italiano</option><option value="nl">NL · Nederlands</option><option value="pt">PT · Português</option><option value="sw">SW · Kiswahili</option></select></label>'; }
function accountGreeting() {
  if (!state.user) return 'Sign in';
  const raw = state.travellerProfile?.display_name || state.user.user_metadata?.full_name || state.user.email?.split('@')[0] || 'traveller';
  const first = String(raw).trim().split(/\\s+/)[0] || 'traveller';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  return `${greeting}, ${esc(first)}`;
}
function topbar() {
  const workspace = ['home','ai'].includes(routeKind());
  if (workspace) return `<header class="topbar journey-topbar"><a class="brand" href="/" data-route="/" aria-label="Songa home"><img class="brand-icon" src="/songa-route-mark.svg" alt="" width="38" height="38" decoding="async"><span class="brand-name">songa<small>TRAVEL · FLIGHTS · STAYS</small></span></a><div class="journey-topbar-center"><span class="journey-status-dot"></span><span>SONGA 4.0 · TRAVEL & STAY INTELLIGENCE</span></div><div class="top-actions">${languagePicker()}<span class="journey-context-label">${state.travellerProfile?.home_airport ? `HOME AIRPORT · ${esc(state.travellerProfile.home_airport)}` : 'TRAVELLERS · WORLDWIDE'}</span><button class="theme-btn" data-action="theme" aria-label="Toggle theme">${state.theme==='dark'?'☼':'◐'}</button><a class="account-btn" href="/account" data-route="/account">${accountGreeting()}</a></div></header>`;
  const nav=[['/','Discover'],['/flights/search','Flight Watch'],['/homes','Homes'],['/my-journeys','My journeys'],['/ai','Ask Songa']];
  return `<header class="topbar"><a class="brand" href="/" data-route="/"><img class="brand-icon" src="/songa-route-mark.svg" alt="" width="38" height="38" decoding="async"><span class="brand-name">songa<small>TRAVEL · FLIGHTS · STAYS</small></span></a><nav class="main-nav ${state.menuOpen?'open':''}">${nav.map(([href,label])=>`<a href="${href}" data-route="${href}" class="${state.route===href || (href==='/homes'&&state.route.startsWith('/homes'))?'active':''}">${label}</a>`).join('')}</nav><div class="top-actions">${languagePicker()}<button class="theme-btn" data-action="theme" aria-label="Toggle theme">${state.theme==='dark'?'☼':'◐'}</button><a class="account-btn" href="/account" data-route="/account">${accountGreeting()}</a><button class="mobile-menu" data-action="menu" aria-label="Open navigation">☰</button></div></header>`;
}
function footer() {
  return `<footer class="footer"><div class="footer-brand"><a class="brand" href="/" data-route="/"><img class="brand-icon" src="/songa-route-mark.svg" alt="" width="38" height="38" decoding="async"><span class="brand-name">songa<small>TRAVEL · FLIGHTS · STAYS</small></span></a><p>Know your journey. Find your stay. Travel smarter.</p></div><div><b>Explore</b><a href="/flights/search" data-route="/flights/search">Flight search</a><a href="/my-journeys" data-route="/my-journeys">Flight Watch</a><a href="/homes" data-route="/homes">SongaHomes</a><a href="/services" data-route="/services">Travel services</a><a href="/whatsapp" data-route="/whatsapp">WhatsApp alerts</a></div><div><b>For property owners</b><a href="/host" data-route="/host">List your property free</a><a href="/host" data-route="/host">Host dashboard</a><a href="/homes/kenya" data-route="/homes/kenya">Homes in Kenya</a></div><div><b>Songa</b><a href="/about" data-route="/about">About</a><a href="/privacy" data-route="/privacy">Privacy</a><a href="/terms" data-route="/terms">Terms</a><a href="mailto:hello@songa.co.ke">Contact</a><span class="footer-note">Flight information is supplied by connected providers when available. Confirm operational details with your airline.</span></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} Songa. All rights reserved.</span><span>Built for travellers worldwide.</span></div></footer>`;
}
function analyticsConsentBanner(){
  if(!CONFIG.ga4MeasurementId||state.analyticsConsent)return '';
  return `<aside class="consent-banner" role="dialog" aria-label="Optional analytics choice"><div><b>Help us improve Songa</b><p>Optional analytics help us understand which journeys and property searches are useful. We do not sell personal flight histories. You can continue with essential functionality only.</p><a href="/privacy" data-route="/privacy">Privacy details</a></div><div class="consent-actions"><button class="btn btn-outline" data-action="analytics-reject">Essential only</button><button class="btn btn-primary" data-action="analytics-accept">Allow analytics</button></div></aside>`;
}
function shell(content) {
  const banner=state.notice?`<div class="notice ${state.error?'error':''}" role="status">${esc(state.notice)}<button data-action="dismiss-notice">×</button></div>`:'';
  const workspace=['home','ai'].includes(routeKind());
  if(workspace) return `${topbar()}${banner?`<div class="journey-floating-notice">${banner}</div>`:''}<main id="main-content" class="journey-main">${content}</main>${analyticsConsentBanner()}`;
  return `${topbar()}${banner}<main id="main-content">${content}</main>${footer()}${analyticsConsentBanner()}<nav class="mobile-dock"><a href="/flights/search" data-route="/flights/search">✈<small>Flights</small></a><a href="/homes" data-route="/homes">⌂<small>Homes</small></a><a href="/my-journeys" data-route="/my-journeys">◉<small>Watch</small></a><a href="/ai" data-route="/ai">✦<small>AI</small></a><a href="/account" data-route="/account">◌<small>Account</small></a></nav>`;
}
function journeyGreeting() {
  const display=String(state.travellerProfile?.display_name || state.user?.user_metadata?.full_name || (state.user?.email ? state.user.email.split('@')[0] : '')).trim();
  return display ? `Where to next, ${esc(display)}` : 'Where to next';
}

// Personalisation is deliberately limited to stay preferences. Saved flights remain in the private
// Supabase Flight Watch table; Songa does not use a traveller's private itinerary for advertising.
function stayBehaviourKey() { return `songa-stay-behaviour-v1:${state.user?.id || 'guest'}`; }
function readStayBehaviour() {
  try { const value=JSON.parse(localStorage.getItem(stayBehaviourKey())||'{}'); return {searches:Array.isArray(value.searches)?value.searches:[],views:Array.isArray(value.views)?value.views:[]}; }
  catch { return {searches:[],views:[]}; }
}
function writeStayBehaviour(value) { try { localStorage.setItem(stayBehaviourKey(),JSON.stringify(value)); } catch { /* Personalisation is optional if storage is unavailable. */ } }
function rememberStaySearch(filters) {
  const clean={q:String(filters.q||'').trim().slice(0,80),type:String(filters.type||''),period:String(filters.period||''),bedrooms:String(filters.bedrooms||''),currency:String(filters.currency||'KES'),max:String(filters.max||'')};
  if(!Object.values(clean).some(Boolean))return;
  const history=readStayBehaviour();
  history.searches=[{...clean,at:Date.now()},...history.searches.filter(x=>!(x.q===clean.q&&x.type===clean.type&&x.period===clean.period&&x.bedrooms===clean.bedrooms))].slice(0,8);
  writeStayBehaviour(history);
}
function rememberStayView(home) {
  if(!home?.id)return;
  const history=readStayBehaviour();
  const item={id:String(home.id),city:String(home.city||''),county:String(home.county||''),type:String(home.property_type||''),bedrooms:Number(home.bedrooms||0),period:String(home.rental_period||''),at:Date.now()};
  history.views=[item,...history.views.filter(x=>x.id!==item.id)].slice(0,12);
  writeStayBehaviour(history);
}
function stayRecommendationSignals() {
  const history=readStayBehaviour();
  const interests=Array.isArray(state.travellerProfile?.travel_interests)?state.travellerProfile.travel_interests:String(state.travellerProfile?.travel_interests||'').split(',').map(x=>x.trim()).filter(Boolean);
  const flightDestinations=(state.watchlist||[]).map(f=>String(f.destination?.city||'').trim()).filter(Boolean);
  return {searches:history.searches,views:history.views,interests,flightDestinations,currency:String(state.travellerProfile?.preferred_currency||'')};
}
function stayRecommendationScore(home,signals=stayRecommendationSignals()) {
  let score=0;
  const text=[home.title,home.city,home.county,home.neighborhood,home.property_type,home.description].join(' ').toLowerCase();
  const latest=signals.searches[0];
  if(latest){
    if(latest.q&&text.includes(latest.q.toLowerCase()))score+=10;
    if(latest.type&&String(home.property_type||'').toLowerCase()===latest.type.toLowerCase())score+=5;
    if(latest.period&&home.rental_period===latest.period)score+=4;
    if(latest.bedrooms&&Number(home.bedrooms||0)>=Number(latest.bedrooms))score+=5;
    if(latest.currency&&String(home.currency||'KES').toUpperCase()===latest.currency.toUpperCase())score+=1;
    if(latest.max&&String(home.currency||'KES').toUpperCase()===(latest.currency||'KES').toUpperCase()&&Number(home.nightly_rate||0)<=Number(latest.max))score+=3;
  }
  for(const view of signals.views.slice(0,4)){
    if(view.city&&String(home.city||'').toLowerCase()===view.city.toLowerCase())score+=3;
    if(view.type&&String(home.property_type||'').toLowerCase()===view.type.toLowerCase())score+=2;
    if(view.bedrooms&&Number(home.bedrooms||0)===view.bedrooms)score+=1;
  }
  for(const destination of signals.flightDestinations.slice(0,3))if(text.includes(destination.toLowerCase()))score+=3;
  for(const interest of signals.interests){const term=String(interest||'').toLowerCase();if(term&&text.includes(term))score+=1;}
  if(signals.currency&&String(home.currency||'').toUpperCase()===signals.currency.toUpperCase())score+=1;
  if(home.is_featured)score+=2;
  if(['planb','affiliate'].includes(String(home.listing_source||'').toLowerCase())||home.partner_listing_url)score+=1;
  const age=Math.max(0,Date.now()-new Date(home.created_at||0).getTime()); if(age<14*86400000)score+=0.5;
  return score;
}
function stayRecommendationReason(home,signals=stayRecommendationSignals()) {
  const latest=signals.searches[0];
  if(latest?.q&&[home.city,home.county,home.neighborhood].some(x=>String(x||'').toLowerCase().includes(latest.q.toLowerCase())))return `Matches your recent search · ${latest.q}`;
  if(latest?.bedrooms&&Number(home.bedrooms||0)>=Number(latest.bedrooms))return `Matches your ${latest.bedrooms}-bedroom preference`;
  if(signals.views.some(v=>(v.city&&v.city===home.city)||(v.type&&v.type===home.property_type)))return 'Similar to stays you explored';
  if(signals.flightDestinations.some(x=>String(home.city||'').toLowerCase().includes(x.toLowerCase())))return 'Near a saved flight destination';
  if(home.is_featured)return 'Selected by Songa';
  if(['planb','affiliate'].includes(String(home.listing_source||'').toLowerCase())||home.partner_listing_url)return 'Partner listing';
  return 'A place to discover';
}
function personalizedStayRows(rows) {
  const signals=stayRecommendationSignals();
  return rows.slice().sort((a,b)=>stayRecommendationScore(b,signals)-stayRecommendationScore(a,signals));
}
function appNavItem(label,iconName,url,feature) {
  return url ? `<a class="journey-tool-link" href="${safeURL(url)}" target="_blank" rel="noopener"><span>${iconName}</span><span>${label}</span><i>↗</i></a>`
    : `<button type="button" class="journey-tool-link journey-tool-soon" data-action="app-coming-soon" data-feature="${esc(feature||label)}"><span>${iconName}</span><span>${label}</span><small>SOON</small></button>`;
}
function journeyMessageHTML(message) {
  const isUser=message.role==='user';
  const content=String(message.content||'').split('\n').map(line=>line?`<p>${esc(line)}</p>`:'<br>').join('');
  const flights=Array.isArray(message.flights)&&message.flights.length?`<div class="journey-inline-results journey-flight-results">${message.flights.map(journeyFlightResult).join('')}</div>`:'';
  const homes=Array.isArray(message.homes)&&message.homes.length?`<div class="journey-inline-results journey-home-results">${message.homes.map(journeyHomeResult).join('')}</div>`:'';
  const noHomes=message.homeSearch && !message.homes?.length?`<div class="journey-no-results"><span>⌂</span><b>No published stays matched this brief.</b><small>Try another location, budget or rental period. Only real published listings are shown.</small></div>`:'';
  return `<article class="journey-message ${isUser?'from-user':'from-songa'}"><div class="journey-message-avatar">${isUser?esc((state.user?.email||'Y').slice(0,1).toUpperCase()):'<span>✦</span>'}</div><div class="journey-message-body"><div class="journey-message-meta"><b>${isUser?'YOU':'SONGA 3.0'}</b><span>${isUser?'YOUR REQUEST':'JOURNEY INTELLIGENCE'}</span></div><div class="journey-message-copy">${content}</div>${flights}${homes}${noHomes}</div></article>`;
}
function journeyFlightResult(flight) {
  const date=flight.date||flight.scheduledDeparture?.slice(0,10)||'';
  return `<article class="journey-flight-card"><div class="journey-flight-top"><b>${esc(flight.flightNumber)}</b>${statusBadge(flight.status)}<time>${esc(date)}</time></div><div class="journey-flight-route"><div><strong>${esc(flight.origin.code)}</strong><small>${esc(flight.origin.city)}</small><time>${esc(formatTime(flight.origin.time||flight.scheduledDeparture))}</time></div><span>✈</span><div><strong>${esc(flight.destination.code)}</strong><small>${esc(flight.destination.city)}</small><time>${esc(formatTime(flight.destination.time||flight.scheduledArrival))}</time></div></div><div class="journey-flight-foot"><small>${esc(flight.airline||'Airline unavailable')} · ${esc(flight.source||'Provider source unavailable')}<br>Updated ${esc(new Date(flight.lastUpdatedAt).toLocaleString())}</small><button class="btn btn-small btn-outline" data-action="watch-flight" data-id="${esc(flight.id)}">${state.watchlist.some(w=>w.providerFlightId===(flight.providerFlightId||flight.id))?'In My Journeys':'Save journey'}</button></div></article>`;
}
function journeyHomeResult(home) {
  const image=(home.images||[]).slice().sort((a,b)=>(a.sort_order||0)-(b.sort_order||0))[0]?.public_url;
  const href=`/homes/${encodeURIComponent(home.slug||home.id)}`;
  const period=home.rental_period==='month'?'month':home.rental_period==='week'?'week':'night';
  return `<article class="journey-stay-card"><a class="journey-stay-image" href="${href}" data-route="${href}" ${image?`style="background-image:url('${safeURL(image)}')"`:''} aria-label="View ${esc(home.title)}"></a><div class="journey-stay-main"><div class="journey-stay-type">${esc(home.property_type||'Stay')} · ${Number(home.bedrooms||0)} BEDROOM${Number(home.bedrooms||0)===1?'':'S'}</div><h4><a href="${href}" data-route="${href}">${esc(home.title)}</a></h4><p>${esc(home.neighborhood?home.neighborhood+', ':'')}${esc(home.city||'')}${home.county?`, ${esc(home.county)}`:''}</p><div class="journey-stay-foot"><b>${money(home.nightly_rate,home.currency||'KES')} <small>/ ${period}</small></b><a href="${href}" data-route="${href}">View stay ↗</a></div></div></article>`;
}
function journeyDiscoveryFlightCard(flight) {
  const disruption = ['Delayed','Cancelled','Diverted'].includes(flight.status) || Number(flight.departureDelayMinutes||0) > 0;
  const time = formatTime(flight.origin?.time || flight.scheduledDeparture);
  const delay = Number(flight.departureDelayMinutes||0);
  const detail = flight.status==='Cancelled' ? 'Cancellation reported' : flight.status==='Diverted' ? 'Diversion reported' : delay>0 ? `${delay} min departure delay` : flight.status;
  return `<article class="journey-live-flight ${disruption?'is-disrupted':''}"><div class="journey-live-flight-head"><b>${esc(flight.flightNumber)}</b>${statusBadge(flight.status)}<time>${esc(time)}</time></div><div class="journey-live-flight-route"><strong>${esc(flight.origin?.code||'---')}</strong><span>→</span><strong>${esc(flight.destination?.code||'---')}</strong></div><div class="journey-live-flight-foot"><span>${esc(detail||'Provider status')}</span><button type="button" data-action="journey-discovery-flight" data-id="${esc(flight.id)}">Details ↗</button></div></article>`;
}
function journeyDiscoveryStayCard(home) {
  const image=(home.images||[]).slice().sort((a,b)=>(a.sort_order||0)-(b.sort_order||0))[0]?.public_url;
  const href=`/homes/${encodeURIComponent(home.slug||home.id)}`;
  const period=home.rental_period==='month'?'month':home.rental_period==='week'?'week':'night';
  const isPartner=['planb','affiliate'].includes(String(home.listing_source||'').toLowerCase()) || Boolean(home.partner_listing_url);
  const tag=home.is_featured?'SONGA FEATURED':isPartner?'PARTNER LISTING':'HOST LISTED';
  const reason=stayRecommendationReason(home);
  return `<article class="journey-discovery-stay"><a class="journey-discovery-stay-image" href="${href}" data-route="${href}" ${image?`style="background-image:url('${safeURL(image)}')"`:''} aria-label="View ${esc(home.title)}"></a><div class="journey-discovery-stay-info"><div class="journey-discovery-stay-tag">${tag}</div><a class="journey-discovery-stay-title" href="${href}" data-route="${href}">${esc(home.title)}</a><span class="journey-discovery-stay-location">${esc([home.neighborhood,home.city,home.county].filter(Boolean).join(' · '))}</span><span class="journey-stay-reason">${esc(reason)}</span><div class="journey-discovery-stay-price"><b>${money(home.nightly_rate,home.currency||'KES')}</b><small>/ ${period}</small><a href="${href}" data-route="${href}">Explore ↗</a></div></div></article>`;
}
function journeyDiscoveryShelf() {
  const airport=esc(state.journeyDiscoveryAirport||'NBO');
  const flightRows=state.journeyDiscoveryFlights.slice(0,3);
  const stayRows=personalizedStayRows(state.journeyDiscoveryHomes).slice(0,3);
  const signals=stayRecommendationSignals();
  const hasStayHistory=signals.searches.length>0||signals.views.length>0||signals.flightDestinations.length>0||signals.interests.length>0;
  const flightContent=state.journeyDiscoveryLoading
    ? '<div class="journey-discovery-empty">Checking the latest available flight activity…</div>'
    : !READY
      ? '<div class="journey-discovery-empty">Connect Songa to view provider-backed flight activity.</div>'
      : state.journeyDiscoveryError && !flightRows.length
        ? '<div class="journey-discovery-empty">Live flight activity is unavailable right now. Try a flight search instead.</div>'
        : flightRows.length
          ? `${state.journeyDiscoveryDisruptions.length?'<div class="journey-discovery-alert-count">'+state.journeyDiscoveryDisruptions.length+' disruption signal'+(state.journeyDiscoveryDisruptions.length===1?'':'s')+' in this snapshot</div>':''}<div class="journey-live-flight-list">${flightRows.map(journeyDiscoveryFlightCard).join('')}</div>`
          : '<div class="journey-discovery-empty">The provider returned no departures for this airport at the moment.</div>';
  const stayContent=state.journeyDiscoveryLoading
    ? '<div class="journey-discovery-empty">Finding stays worth discovering…</div>'
    : !READY
      ? '<div class="journey-discovery-empty">Connect Songa to discover published properties.</div>'
      : stayRows.length
        ? `<div class="journey-discovery-stay-list">${stayRows.map(journeyDiscoveryStayCard).join('')}</div>${adSlot('homes')}`
        : '<div class="journey-discovery-empty">No published stays are available yet. New host listings will appear here.</div>';
  const fetched=state.journeyDiscoveryFetchedAt?new Date(state.journeyDiscoveryFetchedAt).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'}):'';
  return `<section class="journey-discovery-shelf" aria-label="Live travel activity and featured stays">
    <article class="journey-discovery-panel journey-flight-panel"><div class="journey-discovery-heading"><div><span class="journey-discovery-kicker"><i></i> LIVE TRAVEL FEED</span><h2>Live flight intelligence</h2><p>Worldwide journey activity · provider snapshot${fetched?` · updated ${esc(fetched)}`:''}</p></div><div class="journey-discovery-head-actions"><button type="button" data-action="refresh-journey-discovery">Refresh ↻</button><a href="/disruptions" data-route="/disruptions">Help ↗</a></div></div>${flightContent}</article>
    <article class="journey-discovery-panel journey-stay-panel"><div class="journey-discovery-heading"><div><span class="journey-discovery-kicker">SONGAHOMES / FOR YOU</span><h2>Recommended stays</h2><p>${hasStayHistory?'Based on your recent searches, saved flights and stay interests':'Featured homes and selected partner listings'}</p></div><a href="/homes" data-route="/homes">Explore all ↗</a></div>${stayContent}</article>
  </section>`;
}
async function loadJourneyDiscovery(force=false) {
  const airport=String(state.travellerProfile?.home_airport||'NBO').trim().toUpperCase().slice(0,4) || 'NBO';
  state.journeyDiscoveryAirport=airport;
  const cacheKey=`songa-journey-discovery-v1:${airport}`;
  if(!force) {
    try {
      const cached=JSON.parse(sessionStorage.getItem(cacheKey)||'null');
      if(cached && cached.expiresAt>Date.now()) {
        state.journeyDiscoveryFlights=cached.flights||[];
        state.journeyDiscoveryDisruptions=cached.disruptions||[];
        state.journeyDiscoveryHomes=cached.homes||[];
        state.journeyDiscoveryFetchedAt=cached.fetchedAt||'';
        state.journeyDiscoveryLoaded=true;
        return;
      }
    } catch { /* Ignore an invalid short-lived browser cache. */ }
  }
  state.journeyDiscoveryLoading=true; state.journeyDiscoveryLoaded=false; state.journeyDiscoveryError='';
  const [flightResult,homeResult]=await Promise.allSettled([
    fn(CONFIG.flightSearchFunction,{airport,direction:'departures'}),
    rest('songa_homes','select=id,title,city,country,neighborhood,property_type,currency,nightly_rate,rental_period,bedrooms,slug,listing_source,partner_listing_url,is_featured,created_at,price_note,images:songa_home_images(public_url,sort_order)&status=eq.published&available=eq.true&order=is_featured.desc,created_at.desc&limit=8')
  ]);
  if(flightResult.status==='fulfilled') {
    const data=flightResult.value||{};
    const all=(data.flights||[]).map(normalizeFlight);
    const disruptions=all.filter(f=>['Delayed','Cancelled','Diverted'].includes(f.status)||Number(f.departureDelayMinutes||0)>0)
      .sort((a,b)=>Number(b.departureDelayMinutes||0)-Number(a.departureDelayMinutes||0));
    const ordinary=all.filter(f=>!disruptions.some(d=>d.id===f.id));
    state.journeyDiscoveryDisruptions=disruptions.slice(0,3);
    state.journeyDiscoveryFlights=(disruptions.length?[...disruptions,...ordinary]:ordinary).slice(0,3);
    state.journeyDiscoveryFetchedAt=data.fetchedAt||all[0]?.lastUpdatedAt||new Date().toISOString();
  } else {
    state.journeyDiscoveryFlights=[]; state.journeyDiscoveryDisruptions=[];
    state.journeyDiscoveryError=flightResult.reason?.message||'Flight board unavailable';
  }
  if(homeResult.status==='fulfilled') state.journeyDiscoveryHomes=(homeResult.value||[]).slice(0,12);
  else if(!state.journeyDiscoveryError) state.journeyDiscoveryError=homeResult.reason?.message||'Stay inventory unavailable';
  state.journeyDiscoveryLoading=false; state.journeyDiscoveryLoaded=true;
  try { sessionStorage.setItem(cacheKey,JSON.stringify({expiresAt:Date.now()+5*60*1000,flights:state.journeyDiscoveryFlights,disruptions:state.journeyDiscoveryDisruptions,homes:state.journeyDiscoveryHomes,fetchedAt:state.journeyDiscoveryFetchedAt})); } catch { /* Browser storage is optional. */ }
}

function journeyWorkspacePage() {
  const messages=state.aiMessages.map(journeyMessageHTML).join('');
  const recent=state.watchlist.slice(0,4).map(f=>`<button class="journey-recent-item" data-action="journey-use-watch" data-id="${esc(f.id)}"><span class="journey-recent-plane">✈</span><span><b>${esc(f.flightNumber)}</b><small>${esc(f.origin.code)} → ${esc(f.destination.code)}</small></span><i>↗</i></button>`).join('');
  return `<section class="journey-workspace">
    <nav class="journey-mobile-nav" aria-label="Songa services">
      <a href="/flights/search" data-route="/flights/search">✈ Flights</a><a href="/homes" data-route="/homes">⌂ Stays</a>
      <button data-action="app-coming-soon" data-feature="Carpooling">⇄ Carpool</button><button data-action="app-coming-soon" data-feature="Cargo">▣ Cargo</button>
      ${CONFIG.androidAppUrl?`<a href="${safeURL(CONFIG.androidAppUrl)}" target="_blank" rel="noopener">◉ Android</a>`:'<button data-action="app-coming-soon" data-feature="Android app">◉ Android</button>'}
      ${CONFIG.iosAppUrl?`<a href="${safeURL(CONFIG.iosAppUrl)}" target="_blank" rel="noopener">◌ iOS</a>`:'<button data-action="app-coming-soon" data-feature="iOS app">◌ iOS</button>'}
      <a href="/host" data-route="/host">⌂ Host</a>
    </nav>
    <aside class="journey-sidebar">
      <button class="journey-new-button" data-action="new-journey"><span>＋</span> New journey</button>
      <div class="journey-sidebar-label">EXPLORE SONGA</div>
      <div class="journey-tool-list">
        <a class="journey-tool-link ${state.route.startsWith('/flights')?'active':''}" href="/flights/search" data-route="/flights/search"><span>✈</span><span>Flights</span><i>↗</i></a>
        <a class="journey-tool-link ${state.route.startsWith('/homes')?'active':''}" href="/homes" data-route="/homes"><span>⌂</span><span>Stays</span><i>↗</i></a>
        ${appNavItem('Carpooling','⇄',CONFIG.carpoolingUrl,'Carpooling')}
        ${appNavItem('Cargo','▣',CONFIG.cargoUrl,'Cargo')}
      </div>
      <div class="journey-sidebar-label journey-app-label">GET THE APP</div>
      <div class="journey-tool-list journey-app-links">
        ${appNavItem('Android App','◉',CONFIG.androidAppUrl,'Android app')}
        ${appNavItem('iOS App','◌',CONFIG.iosAppUrl,'iOS app')}
      </div>
      <div class="journey-sidebar-divider"></div>
      <div class="journey-sidebar-heading"><span>MY FLIGHTS</span><a href="/my-journeys" data-route="/my-journeys">See all</a></div>
      ${state.user?(recent||'<div class="journey-sidebar-empty">Your saved flights will appear here. Search a flight and save it to My Flights.</div>'):'<div class="journey-sidebar-empty">Sign in to keep your flights and travel preferences together.</div>'}
      <div class="journey-sidebar-spacer"></div>
      <a class="journey-host-card" href="/host" data-route="/host"><span class="journey-host-icon">⌂</span><span><b>Are you a host?</b><small>List your property for free</small></span><i>↗</i></a>
      <div class="journey-sidebar-footer"><span class="journey-sidebar-avatar">${state.user?esc((state.user.email||'S').slice(0,1).toUpperCase()):'S'}</span><span><b>${state.user?esc(state.travellerProfile?.display_name||state.user.email):'Travel, connected.'}</b><small>${state.user?'PERSONAL JOURNEY SPACE':'SONGA JOURNEY INTELLIGENCE'}</small></span><a href="/account" data-route="/account" aria-label="Account settings">···</a></div>
    </aside>
    <div class="journey-main-panel">
      <div class="journey-conversation" id="ai-messages">
        ${state.aiMessages.length?messages:`<div class="journey-welcome"><div class="journey-welcome-mark">✦</div><div class="journey-eyebrow">SONGA 3.0 · JOURNEY INTELLIGENCE</div><h1>${journeyGreeting()}<span class="journey-heading-period">?</span></h1><p>Planning a stay? Catching a flight? Wherever you're headed, Songa brings the useful parts of your journey together.</p><div class="journey-task-grid"><button data-journey-prompt="Help me find and track a flight. Ask me for the flight number and travel date."><span>✈</span><b>Catch a flight</b><small>Check status & save a journey</small><i>↗</i></button><button data-journey-prompt="Help me plan a stay. Ask me for my destination, dates, number of bedrooms and budget."><span>⌂</span><b>Plan a stay</b><small>Airbnbs, apartments & homes</small><i>↗</i></button><button data-journey-prompt="Help me plan my journey from origin to destination, including flight timing, ground transport and arrival details."><span>◎</span><b>Plan the journey</b><small>Connect every part of the trip</small><i>↗</i></button><button data-journey-prompt="My flight has changed or been delayed. Help me understand the latest information and what to do next."><span>◷</span><b>Flight changed?</b><small>Understand your next steps</small><i>↗</i></button></div><div class="journey-welcome-note"><span class="journey-status-dot"></span> One conversation for the moments before departure, in the air and after arrival.</div></div>`}
        ${state.aiBusy?'<div class="journey-thinking"><span></span><span></span><span></span><b>Songa is thinking through your journey…</b></div>':''}
      </div>
      <div class="journey-composer-wrap"><form class="journey-composer" data-form="ai"><textarea name="message" id="journey-message-input" rows="1" maxlength="1200" aria-label="Message Songa about your journey" placeholder="Ask Songa anything about your journey… flights, stays, plans or changes." required></textarea><div class="journey-composer-bottom"><span><kbd>Enter</kbd> to send · <kbd>Shift + Enter</kbd> for a new line</span><button class="journey-send-button" type="submit" ${state.aiBusy?'disabled':''} aria-label="Send to Songa">${state.aiBusy?'…':'↑'}</button></div></form><div class="journey-composer-note">Connected flight information is provider-supplied. Property details and prices are listing or partner supplied.</div></div>
      ${journeyDiscoveryShelf()}
    </div>
  </section>`;
}


const SONGA_FEED_MEDIA = [
  {id:'air-wing-observation',lane:'air',youtubeId:'5E5AGz02sa0',title:'A quiet window-seat view, from cruise to landing',creator:'the very human mind',caption:'A passenger-filmed wing view, changing light and the approach to landing. No narration, just the sound and feel of a real journey.',tag:'PASSENGER VIEW',sourceUrl:'https://www.youtube.com/watch?v=5E5AGz02sa0'},
  {id:'air-nice-landing',lane:'air',youtubeId:'r9zbwTPjibE',title:'A beautiful window-seat landing over Nice',creator:'Marveler · Explore the World in 4K',caption:'A real passenger-window approach above the French Riviera, with the Mediterranean coastline and Nice airport in view.',tag:'REAL FLIGHT · LANDING',sourceUrl:'https://www.youtube.com/watch?v=r9zbwTPjibE'},
  {id:'air-window-landings',lane:'air',youtubeId:'cLqcVOti13Q',title:'Window-seat landings from 33 flights',creator:"Justin's Travel",caption:'A long-form collection of real passenger-window landings, filmed across different routes and airports.',tag:'WINDOW-SEAT COMPILATION',sourceUrl:'https://www.youtube.com/watch?v=cLqcVOti13Q'},
  {id:'home-apartment-rental',lane:'homes',youtubeId:'qw_HUhG1ngg',title:'Inside a 37 m² apartment designed for short stays',creator:'Studio Dotti Arquitetura',caption:'A real creator-led apartment tour, with practical ideas for compact holiday accommodation. Inspiration film, not a Songa listing.',tag:'SHORT-STAY DESIGN',sourceUrl:'https://www.youtube.com/watch?v=qw_HUhG1ngg'},
  {id:'home-apartment-design',lane:'homes',youtubeId:'Pv8Az24Z5Ao',title:'A minimalist 37 m² apartment, room by room',creator:'Studio Dotti Arquitetura',caption:'A thoughtful walkthrough of a compact home, showing how its layout makes room for everyday living. Inspiration film, not a Songa listing.',tag:'APARTMENT TOUR',sourceUrl:'https://www.youtube.com/watch?v=Pv8Az24Z5Ao'},
  {id:'home-furnished-apartment',lane:'homes',youtubeId:'hjhVZaET7K8',title:'A fully furnished apartment tour',creator:'Jenika Williams',caption:'A furnished apartment walkthrough covering the living room, kitchen, bedroom and bathroom. Inspiration film, not a Songa listing.',tag:'FURNISHED APARTMENT',sourceUrl:'https://www.youtube.com/watch?v=hjhVZaET7K8'},
  {id:'home-south-africa',lane:'homes',youtubeId:'ROcbpcgI8Mk',title:'Inside a modern South African architectural home',creator:'Boitumelo Mokonyane Studio',caption:'A cinematic walkthrough of a contemporary home in Limpopo, South Africa. Inspiration film, not a Songa listing.',tag:'AFRICAN HOME TOUR',sourceUrl:'https://www.youtube.com/watch?v=ROcbpcgI8Mk'},
  {id:'nashipai-river-view-villa',lane:'homes',kind:'stay-listing',title:'Nashipai Mara · River View Villa',location:'Lemek Conservancy · Maasai Mara · Narok County',priceLabel:'Rates on enquiry',propertyUrl:'https://www.nashipaimara.com/',contactUrl:'https://wa.me/254114270450',contactLabel:'Contact Nashipai Mara',reviewLabel:'GUEST FEEDBACK',reviewNote:'Guest reviews are not yet connected to Songa. See the official Nashipai Mara site for its River View Villa imagery and wildlife films.',highlights:['Private River View Villa · golden-hour Mara views','Official site includes two wildlife films (not villa walkthroughs)'],sourceLabel:'Nashipai Mara · official property page'},
  {id:'tsavo-rongai-superbnb',lane:'homes',kind:'stay-listing',title:'Studio & 1 Bedroom Apartments Airbnb · Rongai Tsavo',location:'Menengai West · Rongai · Nakuru County',priceLabel:'KSh 2,500 · listed price; confirm duration with host',posterUrl:'',propertyUrl:'https://jiji.co.ke/menengai-west/temporary-and-vacation-rentals/studio-1-bedroom-apartments-airbnb-rongai-tsavo-feQo6DGG552OMZfx8MNgF6ns.html',contactUrl:'https://jiji.co.ke/menengai-west/temporary-and-vacation-rentals/studio-1-bedroom-apartments-airbnb-rongai-tsavo-feQo6DGG552OMZfx8MNgF6ns.html',contactLabel:'Contact SuperBnb Host',reviewNote:'Guest reviews are not connected to Songa. The original host listing shows 14 photos; confirm availability and stay duration directly.',highlights:['14 host photos on the original Jiji listing','Swimming pool · rooftop restaurant · equipped kitchen · Wi-Fi','Basement parking · 24/7 security'],sourceLabel:'Host listing on Jiji'},
  {id:'lux-giraffe-manor',lane:'homes',kind:'stay-video',title:'Giraffe Manor · a Nairobi icon',location:'Langata · Nairobi County',youtubeId:'u0kdjL_WvvI',creator:'Ryan Walker · verified travel creator',sourceUrl:'https://www.youtube.com/watch?v=u0kdjL_WvvI',propertyUrl:'https://www.thesafaricollection.com/properties/giraffe-manor/',priceLabel:'US$1,554 per adult sharing · 2027 rate',reviewNote:'12-room manor on a giraffe sanctuary · official rates and availability on the property site.',highlights:['Breakfast and tea alongside resident giraffes','2027 rate published by The Safari Collection'],sourceLabel:'Creator property review · official booking link'},
  {id:'lux-mahali-mzuri',lane:'homes',kind:'stay-video',title:'Mahali Mzuri · luxury safari camp',location:'Olare Motorogi Conservancy · Maasai Mara',youtubeId:'zb49k80kkKI',creator:'Virgin Limited Edition',sourceUrl:'https://www.youtube.com/watch?v=zb49k80kkKI',propertyUrl:'https://www.virginlimitededition.com/mahali-mzuri/',priceLabel:'From US$1,245 per person sharing · selected dates',reviewNote:'Guest feedback highlights private tent decks and sweeping conservancy views.',highlights:['12 luxury safari tents with private decks','Selected-date rates shown by Safari.com'],sourceLabel:'Virgin Limited Edition video'},
  {id:'lux-angama-mara',lane:'homes',kind:'stay-video',title:'Angama Mara · above the Great Rift Valley',location:'Oloololo Escarpment · Maasai Mara',youtubeId:'1ImfMrjnad0',creator:'Angama Mara',sourceUrl:'https://www.youtube.com/watch?v=1ImfMrjnad0',propertyUrl:'https://angama.com/',priceLabel:'Seasonal rates · request current dates',reviewNote:'Tented suites sit above the Mara on the Oloololo Escarpment.',highlights:['Panoramic views over the Maasai Mara','Two camps and a specialist safari experience'],sourceLabel:'Angama Mara video'},
  {id:'lux-ol-donyo',lane:'homes',kind:'stay-video',title:'ol Donyo Lodge · Chyulu Hills',location:'Mbirikani Group Ranch · Chyulu Hills',youtubeId:'pPd_ukq5dis',creator:'Great Plains Conservation',sourceUrl:'https://www.youtube.com/watch?v=pPd_ukq5dis',propertyUrl:'https://greatplainsconservation.com/ol-donyo-lodge/',priceLabel:'Rates on enquiry',reviewNote:'Private plunge pools and open-air star beds are signature suite features.',highlights:['Horseback, walking and game-drive experiences','Views towards Mount Kilimanjaro'],sourceLabel:'Great Plains Conservation video'},
  {id:'lux-finch-hattons',lane:'homes',kind:'stay-video',title:'Finch Hattons · luxury camp in Tsavo West',location:'Tsavo West National Park · Taita-Taveta County',youtubeId:'F31fxnW6J4Y',creator:'Virgin Limited Edition',sourceUrl:'https://www.youtube.com/watch?v=F31fxnW6J4Y',propertyUrl:'https://www.virginlimitededition.com/finch-hattons/',priceLabel:'Rates on enquiry',reviewNote:'17 luxury tented suites at the foot of the Chyulu Hills.',highlights:['Luxury tented suites in Tsavo West','Original Virgin Limited Edition property film'],sourceLabel:'Virgin Limited Edition video'},
  {id:'lux-saruni-samburu',lane:'homes',kind:'stay-video',title:'Saruni Samburu · a lodge above the wild',location:'Kalama Conservancy · Samburu County',youtubeId:'Dy-yDb3sRCs',creator:'Dave & Tracey Mani',sourceUrl:'https://www.youtube.com/watch?v=Dy-yDb3sRCs',propertyUrl:'https://sarunibasecamp.com/our-properties/saruni-samburu/',contactUrl:'https://sarunibasecamp.com/our-properties/saruni-samburu/',contactLabel:'Enquire with Saruni',priceLabel:'2026 seasonal rack rate · US$700–1,000 per person/night',reviewLabel:'PUBLIC VISITOR RATING',reviewNote:'4.9/5 · 876 public ratings.',highlights:['Villa views over Kalama Conservancy','2026 rates vary by season and accommodation'],sourceLabel:'Saruni Samburu · guest property tour'},
  {id:'lux-majlis-lamu',lane:'homes',kind:'stay-video',title:'The Majlis Resort · Lamu Island',location:'Manda Island · Lamu County',youtubeId:'Eggpd-SnkHg',creator:'Sara Jabril',sourceUrl:'https://www.youtube.com/watch?v=Eggpd-SnkHg',propertyUrl:'https://themajlisresorts.com/rooms',contactUrl:'https://themajlisresorts.com/rooms',contactLabel:'Contact The Majlis',priceLabel:'From US$200/night · room type varies',reviewLabel:'GUEST FEEDBACK',reviewNote:'Songa guest-review feed is not connected yet. See the official room and rate options.',highlights:['Swahili-coast architecture and sea-view rooms','Official room rates start from US$200/night'],sourceLabel:'The Majlis · creator stay review'},
  {id:'lux-maiyan-nanyuki',lane:'homes',kind:'stay-video',title:'Maiyan Luxury Eco Resort · Nanyuki',location:'Nanyuki · Laikipia County',youtubeId:'1YOvLANi5hE',creator:'Kofi Dotse',sourceUrl:'https://www.youtube.com/watch?v=1YOvLANi5hE',propertyUrl:'https://www.maiyan.co.ke/',contactUrl:'https://www.maiyan.co.ke/',contactLabel:'Contact Maiyan',priceLabel:'Rates on enquiry',reviewLabel:'GUEST FEEDBACK',reviewNote:'Songa guest-review feed is not connected yet. Confirm current villa rates and availability with Maiyan.',highlights:['Creator walkthrough includes Maiyan resort and villa tour','Views towards Mount Kenya and landscaped resort grounds'],sourceLabel:'Maiyan · creator resort tour'},
  {id:'lux-sirikoi-lewa',lane:'homes',kind:'stay-video',title:'Sirikoi Lodge · private safari house',location:'Lewa Wildlife Conservancy · Laikipia',youtubeId:'RIDKOoVHFvA',creator:'Sirikoi Lodge',sourceUrl:'https://www.youtube.com/watch?v=RIDKOoVHFvA',propertyUrl:'https://www.sirikoi.com/inside-scoop/',contactUrl:'https://www.sirikoi.com/inside-scoop/',contactLabel:'Enquire with Sirikoi',priceLabel:'Rates on enquiry',reviewLabel:'PUBLIC VISITOR RATING',reviewNote:'5.0/5 · 220 public ratings.',highlights:['Official Sirikoi House walkthrough','Family-owned lodge in Lewa Wildlife Conservancy'],sourceLabel:'Sirikoi Lodge · official video'},
  {id:'lux-ritz-carlton-mara',lane:'homes',kind:'stay-video',title:'The Ritz-Carlton · Masai Mara Safari Camp',location:'Sand River area · Maasai Mara · Narok County',youtubeId:'Z5zmr9qZ9Rc',creator:'The Offbeat Couple',sourceUrl:'https://www.youtube.com/watch?v=Z5zmr9qZ9Rc',propertyUrl:'https://www.ritzcarlton.com/en/hotels/nbomr-the-ritz-carlton-masai-mara-safari-camp/overview/',contactUrl:'https://www.ritzcarlton.com/en/hotels/nbomr-the-ritz-carlton-masai-mara-safari-camp/overview/',contactLabel:'Contact Ritz-Carlton',priceLabel:'Rates on enquiry',reviewLabel:'GUEST FEEDBACK',reviewNote:'Songa guest-review feed is not connected yet. Confirm current suite rates directly with the camp.',highlights:['20 luxury suites with private decks and plunge pools','Creator-produced property stay film'],sourceLabel:'The Ritz-Carlton · creator stay film'},

];
const SONGA_FEED_STORAGE = 'songa-4.0-feed-preview-v1';
function readSongaFeedStore() {
  try {
    const saved = JSON.parse(localStorage.getItem(SONGA_FEED_STORAGE) || '{}');
    return {
      likes: new Set(Array.isArray(saved.likes) ? saved.likes : []),
      saves: new Set(Array.isArray(saved.saves) ? saved.saves : []),
      follows: new Set(Array.isArray(saved.follows) ? saved.follows : []),
      comments: saved.comments && typeof saved.comments === 'object' ? saved.comments : {},
      dreams: Array.isArray(saved.dreams) ? saved.dreams : []
    };
  } catch { return {likes:new Set(),saves:new Set(),follows:new Set(),comments:{},dreams:[]}; }
}
const songaFeedSaved = readSongaFeedStore();
const songaFeedUI = {
  filter:'For You',
  likes:songaFeedSaved.likes,
  saves:songaFeedSaved.saves,
  follows:songaFeedSaved.follows,
  comments:songaFeedSaved.comments,
  dreams:songaFeedSaved.dreams,
  commentPost:''
};
function persistSongaFeedStore() {
  try {
    localStorage.setItem(SONGA_FEED_STORAGE, JSON.stringify({
      likes:[...songaFeedUI.likes], saves:[...songaFeedUI.saves],
      follows:[...songaFeedUI.follows], comments:songaFeedUI.comments,
      dreams:songaFeedUI.dreams
    }));
  } catch { /* Social preview remains usable when browser storage is unavailable. */ }
}
function songaFeedPostById(id) {
  return SONGA_FEED_MEDIA.find(x=>x.id===id) ||
    state.journeyDiscoveryHomes.find(x=>String(x.id)===String(id)) || null;
}
function songaFeedVideoMarkup(item,index=0) {
  const title=esc(item.title||'Travel video');
  const source=esc(safeURL(item.sourceUrl||item.propertyUrl||'#'));
  const localVideo=String(item.videoUrl||'');
  const isLocal=/^\/videos\/[A-Za-z0-9][A-Za-z0-9._/-]*\.mp4$/i.test(localVideo) && !localVideo.split('/').includes('..');
  if(isLocal) {
    const poster=item.posterUrl?esc(safeURL(item.posterUrl)):'';
    return '<div class="songa-feed-video-stage" data-video-shell data-video-kind="native">'+
      '<video class="songa-feed-native-video" autoplay muted loop playsinline controls preload="none"'+(poster?' poster="'+poster+'"':'')+'>'+
      '<source src="'+esc(localVideo)+'" type="video/mp4"></video>'+
      '<span class="songa-feed-video-loading">Loading video…</span>'+
      '<span class="songa-feed-video-error">This clip could not load. Use the property link below.</span></div>';
  }
  const id=String(item.youtubeId||'');
  if(!/^[A-Za-z0-9_-]{11}$/.test(id)) {
    const poster=item.posterUrl?'<img class="songa-feed-video-poster" src="'+esc(safeURL(item.posterUrl))+'" alt="" loading="eager" decoding="async">':'';
    return '<div class="songa-feed-video-stage is-static">'+poster+'<div class="songa-feed-static-copy"><b>'+esc(item.title||'Featured stay')+'</b><span>Open the host listing for current photos and availability.</span></div></div>';
  }
  const poster='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg';
  return '<div class="songa-feed-video-stage" data-video-shell data-youtube-id="'+id+'" data-video-title="'+title+'">'+
    '<img class="songa-feed-video-poster" src="'+poster+'" alt="" loading="'+(index===0?'eager':'lazy')+'" decoding="async">'+
    '<span class="songa-feed-video-loading">Preparing video…</span>'+
    '<span class="songa-feed-video-error">The creator player is unavailable. Open the original video below.</span>'+
    '<a class="songa-feed-video-open" href="'+source+'" target="_blank" rel="noopener noreferrer">Open original video ↗</a></div>';
}



function songaFeedHomeVisual(home) {
  const images=(home.images||[]).slice().sort((a,b)=>(a.sort_order||0)-(b.sort_order||0));
  const image=images[0]?.public_url||'';
  return '<div class="songa-feed-post-media is-property-visual">'+
    (image?'<img src="'+esc(safeURL(image))+'" alt="'+esc(home.title)+' property photograph" loading="lazy">':'<div class="songa-feed-property-placeholder">⌂</div>')+
    '<span class="songa-feed-media-label">REAL HOST LISTING · PHOTO</span></div>';
}
function songaFeedHomeMarkup(home) {
  const href='/homes/'+encodeURIComponent(home.slug||home.id);
  const period=home.rental_period==='month'?'month':home.rental_period==='week'?'week':'night';
  const price=home.price_note?esc(home.price_note):money(home.nightly_rate,home.currency||'KES');
  return '<div class="songa-feed-post-copy"><div class="songa-feed-post-kicker">SONGAHOMES · PUBLISHED STAY</div>'+
    '<h2>'+esc(home.title)+'</h2><p>'+esc([home.neighborhood,home.city,home.county,home.country].filter(Boolean).join(' · '))+'</p>'+
    '<div class="songa-feed-property-facts"><span>'+Number(home.bedrooms||0)+' bedrooms</span><span>'+Number(home.max_guests||2)+' guests</span><span>'+esc(home.property_type||'Stay')+'</span></div>'+
    '<div class="songa-feed-price"><b>'+price+'</b><span>/ '+period+' · host-listed currency</span></div>'+
    '<a class="songa-feed-primary-link" href="'+href+'" data-route="'+href+'">View stay & contact host <span>↗</span></a>'+
    '<small class="songa-feed-truth-note">Details and availability are supplied by the host. Songa does not confirm a reservation.</small></div>';
}


function songaFeedFlightVisual(flight) {
  const origin=flight.origin?.code||'---';
  const destination=flight.destination?.code||'---';
  const disruption=['Delayed','Cancelled','Diverted'].includes(flight.status)||Number(flight.departureDelayMinutes||0)>0;
  return '<div class="songa-feed-post-media is-flight-visual"><div class="songa-feed-flight-art"><span class="songa-feed-live-line">CONNECTED PROVIDER DATA</span>'+
    '<div class="songa-feed-route"><strong>'+esc(origin)+'</strong><i>→</i><strong>'+esc(destination)+'</strong></div>'+
    '<div class="songa-feed-flight-number">'+esc(flight.flightNumber||'Flight')+'</div>'+
    '<div class="songa-feed-flight-status '+(disruption?'is-disrupted':'')+'">'+esc(flight.status||'Status unavailable')+'</div></div></div>';
}
function songaFeedFlightMarkup(flight) {
  const updated=flight.lastUpdatedAt?new Date(flight.lastUpdatedAt).toLocaleString():'Timestamp unavailable';
  return '<div class="songa-feed-post-copy"><div class="songa-feed-post-kicker">AIR · LIVE INTELLIGENCE</div>'+
    '<h2>Know what is happening before you go.</h2><p>'+esc(flight.airline||'Airline unavailable')+' · '+esc(flight.source||'Provider source unavailable')+'</p>'+
    '<p>Flight status is returned by Songa’s connected aviation provider. It is not inferred from the travel films in this feed.</p>'+
    '<small class="songa-feed-truth-note">Updated '+esc(updated)+'. Operational information can change; always reconfirm with your airline or airport.</small>'+
    '<button class="songa-feed-primary-link" data-action="journey-discovery-flight" data-id="'+esc(flight.id)+'">Open flight details <span>↗</span></button></div>';
}


function songaFeedStayOverlay(item) {
  const price=esc(item.priceLabel||'Rates on enquiry');
  const propertyUrl=esc(safeURL(item.propertyUrl||item.sourceUrl||'#'));
  const contactUrl=esc(safeURL(item.contactUrl||item.propertyUrl||item.sourceUrl||'#'));
  const contactLabel=esc(item.contactLabel||'Contact host');
  const notes=(item.highlights||[]).slice(0,2).map((note,i)=>'<div class="songa-feed-stay-bubble"><span class="songa-feed-chat-avatar">'+(i===0?'✦':'◌')+'</span><p>'+esc(note)+'</p></div>').join('');
  const review=item.reviewNote?'<div class="songa-feed-stay-review"><span class="songa-feed-chat-avatar is-review">★</span><div><span class="songa-feed-review-label">'+esc(item.reviewLabel||'GUEST FEEDBACK')+'</span><p>'+esc(item.reviewNote)+'</p></div></div>':'';
  return '<section class="songa-feed-stay-overlay">'+
    '<div class="songa-feed-stay-details"><small>'+esc(item.sourceLabel||'SONGAHOMES · FEATURED STAY')+'</small>'+
    '<h2>'+esc(item.title)+'</h2><p class="songa-feed-stay-location">'+esc(item.location||'Kenya')+'</p>'+
    '<div class="songa-feed-stay-price">'+price+'</div>'+
    '<div class="songa-feed-stay-comments" aria-label="Guest comments, ratings and property highlights">'+review+notes+'</div>'+
    '<div class="songa-feed-stay-ctas"><a class="songa-feed-contact-host" href="'+contactUrl+'" target="_blank" rel="noopener noreferrer">'+contactLabel+' <span>↗</span></a>'+
    '<a class="songa-feed-property-link" href="'+propertyUrl+'" target="_blank" rel="noopener noreferrer">Property & photos</a></div></div></section>';
}

function songaFeedPostMarkup(item,index,total) {
  const id=String(item.id||item.video_id||'');
  const isLiked=songaFeedUI.likes.has(id), isSaved=songaFeedUI.saves.has(id);
  let visual='',copy='',mediaClass='is-video',overlay='';
  let contextTitle=item.title||'Travel story';
  let contextMeta=item.lane==='homes'?'HOMES INSPIRATION':'TRAVEL FILM';
  if(item.kind==='flight') {
    mediaClass='is-flight';
    const route=[item.origin?.code,item.destination?.code].filter(Boolean).join(' → ');
    contextTitle=[item.flightNumber||'Flight',route].filter(Boolean).join(' · ');
    contextMeta='FLIGHT WATCH · LIVE PROVIDER DATA';
    visual=songaFeedFlightVisual(item);copy=songaFeedFlightMarkup(item);
  } else if(item.kind==='home') {
    mediaClass='is-property';
    contextTitle=item.title||'SongaHomes stay';
    contextMeta=[item.neighborhood,item.city,item.country].filter(Boolean).join(' · ')||'PUBLISHED HOST LISTING';
    visual=songaFeedHomeVisual(item);copy=songaFeedHomeMarkup(item);
  } else if(item.kind==='stay-listing'||item.kind==='stay-video') {
    mediaClass='is-stay-video';
    contextTitle=item.title||'Featured stay';
    contextMeta=item.location||'KENYA · FEATURED STAY';
    const media=songaFeedVideoMarkup(item,index);
    visual='<div class="songa-feed-post-media is-video">'+media+'</div>';
    overlay=songaFeedStayOverlay(item);
  } else {
    contextMeta=item.lane==='homes'?'HOMES INSPIRATION':'TRAVEL FILM · CREATOR VIDEO';
    visual='<div class="songa-feed-post-media is-video">'+songaFeedVideoMarkup(item,index)+
      '<span class="songa-feed-media-label">'+(item.lane==='homes'?'HOME TOUR · CREATOR VIDEO':'TRAVEL FILM · CREATOR VIDEO')+'</span><span class="songa-feed-video-source">Original source</span></div>';
    copy='<div class="songa-feed-post-copy"><div class="songa-feed-post-kicker">'+esc(item.tag||'TRAVEL FILM')+' · '+(item.lane==='homes'?'HOMES INSPIRATION':'AIR & TRAVEL')+'</div>'+
      '<h2>'+esc(item.title)+'</h2><p>'+esc(item.caption||'A moment from the journey.')+'</p>'+
      '<div class="songa-feed-creator">Original creator · '+esc(item.creator||'Travel creator')+'</div>'+
      '<a class="songa-feed-source-link" href="'+esc(safeURL(item.sourceUrl||'#'))+'" target="_blank" rel="noopener noreferrer">Watch original on YouTube ↗</a>'+
      (item.lane==='homes'?'<small class="songa-feed-truth-note">Inspiration film only. This is not a Songa property listing.</small>':'<small class="songa-feed-truth-note">Creator video embedded from its original source. It does not depict a specific tracked Songa flight.</small>')+'</div>';
  }
  const context='<div class="songa-feed-context"><small>'+esc(contextMeta)+'</small><strong>'+esc(contextTitle)+'</strong></div>';
  const creator=item.creator||'';
  const actions='<aside class="songa-feed-actions" aria-label="Post actions">'+
    '<button class="songa-feed-action '+(isLiked?'is-active':'')+'" data-action="songa-feed-like" data-id="'+esc(id)+'" aria-label="Like post"><span>'+(isLiked?'♥':'♡')+'</span><small>Like</small></button>'+
    '<button class="songa-feed-action" data-action="songa-feed-comment" data-id="'+esc(id)+'" aria-label="Comment"><span>◌</span><small>Comment</small></button>'+
    '<button class="songa-feed-action" data-action="songa-feed-share" data-id="'+esc(id)+'" aria-label="Share post"><span>↗</span><small>Share</small></button>'+
    '<button class="songa-feed-action '+(isSaved?'is-active':'')+'" data-action="songa-feed-save" data-id="'+esc(id)+'" aria-label="Save post"><span>'+(isSaved?'▣':'◇')+'</span><small>Save</small></button>'+
    (creator?'<button class="songa-feed-action '+(songaFeedUI.follows.has(creator)?'is-active':'')+'" data-action="songa-feed-follow" data-id="'+esc(id)+'" data-creator="'+esc(creator)+'" aria-label="Follow creator"><span>'+(songaFeedUI.follows.has(creator)?'✓':'＋')+'</span><small>Follow</small></button>':'')+
    '</aside>';
  return '<article class="songa-feed-post '+mediaClass+'" data-feed-post="'+esc(id)+'">'+context+
    '<div class="songa-feed-post-main">'+visual+copy+'</div>'+overlay+actions+
    '<span class="songa-feed-post-count">'+(index+1)+' / '+total+'</span></article>';
}



function songaFeedCurrentItems(filter) {
  const media=SONGA_FEED_MEDIA.filter(x=>filter==='For You'||(filter==='Air'&&x.lane==='air')||(filter==='Homes'&&x.lane==='homes')||(filter==='Live'&&x.lane==='air'));
  const homes=state.journeyDiscoveryHomes.slice(0,8).map(x=>({...x,id:String(x.id),kind:'home',lane:'homes'}));
  const flights=state.journeyDiscoveryFlights.slice(0,8).map(x=>({...x,id:String(x.id),kind:'flight',lane:'air'}));
  if(filter==='Air') return [...media,...flights];
  if(filter==='Homes') return [...media,...homes];
  if(filter==='Live') return flights.length?flights:media.filter(x=>x.id==='airport-night-ambience');
  if(filter==='Dreams') return [];
  return [...media.slice(0,3),...media.slice(3),...homes];
}
let songaFeedVideoObserver=null;
function pauseSongaFeedVideo(stage) {
  if(!stage)return;
  const native=stage.querySelector('video.songa-feed-native-video');
  if(native)native.pause();
  const frame=stage.querySelector('iframe.songa-feed-video');
  if(frame?.contentWindow) {
    try { frame.contentWindow.postMessage(JSON.stringify({event:'command',func:'pauseVideo',args:[]}), 'https://www.youtube.com'); } catch { /* Player may still be loading. */ }
  }
}
function activateSongaFeedVideo(stage) {
  if(!stage)return;
  const native=stage.querySelector('video.songa-feed-native-video');
  if(native) {
    if(native.dataset.bound!=='true') {
      native.dataset.bound='true';
      native.addEventListener('loadeddata',()=>{
        stage.classList.add('is-loaded');
        stage.classList.remove('is-error','is-buffering');
      });
      native.addEventListener('playing',()=>{
        stage.classList.add('is-loaded');
        stage.classList.remove('is-error','is-paused','is-buffering');
      });
      native.addEventListener('waiting',()=>stage.classList.add('is-buffering'));
      native.addEventListener('error',()=>{
        stage.classList.add('is-error');
        stage.classList.remove('is-loading','is-buffering');
      });
    }
    native.preload='auto';
    if(native.dataset.requested!=='true') {
      native.dataset.requested='true';
      native.load();
    }
    const play=native.play();
    if(play&&typeof play.then==='function') {
      play.then(()=>stage.classList.remove('is-paused'))
        .catch(()=>stage.classList.add('is-paused'));
    }
    return;
  }
  const existing=stage.querySelector('iframe.songa-feed-video');
  if(existing?.contentWindow) {
    try { existing.contentWindow.postMessage(JSON.stringify({event:'command',func:'playVideo',args:[]}), 'https://www.youtube.com'); } catch { /* Player may still be loading. */ }
    return;
  }
  if(stage.dataset.loaded==='true')return;
  const id=String(stage.dataset.youtubeId||'');
  if(!/^[A-Za-z0-9_-]{11}$/.test(id))return;
  stage.dataset.loaded='true';
  const title=String(stage.dataset.videoTitle||'Travel video');
  const frame=document.createElement('iframe');
  frame.className='songa-feed-video';
  frame.title=title;
  frame.src='https://www.youtube.com/embed/'+id+'?autoplay=1&mute=1&playsinline=1&loop=1&playlist='+id+'&controls=1&rel=0&modestbranding=1&enablejsapi=1&origin='+encodeURIComponent(window.location.origin);
  frame.loading='eager';
  frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen=true;
  frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.addEventListener('load',()=>{
    stage.classList.remove('is-loading');
    stage.classList.add('is-loaded');
  },{once:true});
  frame.addEventListener('error',()=>{
    stage.classList.remove('is-loading');
    stage.classList.add('is-error');
  },{once:true});
  stage.classList.add('is-loading');
  stage.insertBefore(frame,stage.querySelector('.songa-feed-video-loading'));
}
function setupSongaFeedVideos() {
  if(songaFeedVideoObserver) {
    songaFeedVideoObserver.disconnect();
    songaFeedVideoObserver=null;
  }
  const stream=document.getElementById('songa-feed-stream');
  const shell=stream?.closest('.songa-feed-shell');
  if(!stream||!shell)return;
  const updateFeedMode=()=>{
    const immersive=window.matchMedia('(max-width:760px)').matches&&stream.scrollTop>12;
    shell.classList.toggle('is-feed-scrolling',immersive);
    document.documentElement.classList.toggle('songa-feed-immersive',immersive);
  };
  stream.addEventListener('scroll',updateFeedMode,{passive:true});
  updateFeedMode();
  const stages=[...stream.querySelectorAll('[data-video-shell]')];
  if(!stages.length)return;
  if(!('IntersectionObserver' in window)){activateSongaFeedVideo(stages[0]);return;}
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting&&entry.intersectionRatio>=0.12)activateSongaFeedVideo(entry.target);
      else pauseSongaFeedVideo(entry.target);
    });
  },{root:stream,rootMargin:'220px 0px',threshold:[0,0.12,0.4,0.75]});
  songaFeedVideoObserver=observer;
  stages.forEach(stage=>observer.observe(stage));
  activateSongaFeedVideo(stages[0]);
}

function songaFeedFilterButton(name,iconText) {
  const active=songaFeedUI.filter===name;
  return '<button type="button" class="songa-feed-filter '+(active?'active':'')+'" aria-pressed="'+(active?'true':'false')+'" data-action="songa-feed-filter" data-filter="'+esc(name)+'"><span>'+iconText+'</span>'+esc(name)+'</button>';
}
function songaFeedSideFilterButton(name,iconText,label) {
  const active=songaFeedUI.filter===name;
  return '<button class="songa-feed-side-link '+(active?'active':'')+'" aria-pressed="'+(active?'true':'false')+'" data-action="songa-feed-filter" data-filter="'+esc(name)+'">'+iconText+' <span>'+label+'</span></button>';
}
function songaFeedDreamsView() {
  const dreams=songaFeedUI.dreams;
  return '<section class="songa-dreams-view"><div class="songa-dreams-hero"><span class="songa-feed-eyebrow">SONGA DREAMS · TRAVELLER TO HOST</span><h1>Describe the place you have in mind.</h1><p>Turn a travel idea into a clear brief. This preview keeps the draft on this device; public host matching and account sync need the next backend phase.</p></div><form class="songa-dream-form" data-form="songa-dream"><label for="songa-dream-brief">Your travel dream</label><textarea id="songa-dream-brief" name="brief" maxlength="1400" rows="4" placeholder="A quiet beachfront apartment in Portugal for two, 10–16 June, walking distance to the sea…" required></textarea><div class="songa-dream-form-row"><label>Budget <span>per night</span><input name="budget" inputmode="decimal" type="number" min="0" step="1" placeholder="150"></label><label>Currency<select name="currency"><option value="EUR" selected>EUR · €</option><option value="GBP">GBP · £</option><option value="USD">USD · $</option><option value="KES">KES · KSh</option></select></label><label>Travellers<input name="travellers" type="number" min="1" max="30" value="2"></label></div><button class="songa-feed-primary-link" type="submit">Save this dream <span>↗</span></button><small>Budget is stored in the currency you choose. Songa does not convert it or imply a live exchange rate.</small></form><div class="songa-dreams-list"><div class="songa-dreams-list-heading"><h2>Your saved drafts</h2><span>'+dreams.length+'</span></div>'+(dreams.length?dreams.map(d=>'<article class="songa-dream-preview"><span>YOUR DREAM · LOCAL PREVIEW</span><p>'+esc(d.brief)+'</p><small>'+(d.budget?money(d.budget,d.currency)+' / night · ':'')+Number(d.travellers||2)+' travellers · '+esc(new Date(d.createdAt).toLocaleDateString())+'</small></article>').join(''):'<div class="songa-dream-empty">Your saved travel dreams will appear here.</div>')+'</div></section>';
}
function songaFeedCommentDialog() {
  if(!songaFeedUI.commentPost)return '';
  const post=songaFeedPostById(songaFeedUI.commentPost);
  const comments=songaFeedUI.comments[songaFeedUI.commentPost]||[];
  return '<div class="songa-feed-modal" role="dialog" aria-modal="true" aria-label="Comments"><button class="songa-feed-modal-scrim" data-action="songa-feed-close-comments" aria-label="Close comments"></button><section class="songa-feed-modal-panel"><button class="songa-feed-modal-close" data-action="songa-feed-close-comments" aria-label="Close">×</button><span class="songa-feed-eyebrow">TRAVEL CONVERSATION</span><h2>Comments</h2><p class="songa-feed-modal-note">Preview comments are stored on this browser only; they are not yet public or synced to other travellers.</p><form data-form="songa-feed-comment"><input type="hidden" name="postId" value="'+esc(songaFeedUI.commentPost)+'"><textarea name="comment" rows="3" maxlength="600" placeholder="Add something useful or kind…" required></textarea><button class="songa-feed-primary-link" type="submit">Post comment <span>↗</span></button></form><div class="songa-feed-comment-list">'+(comments.length?comments.map(c=>'<article><b>'+esc(c.author||'You')+'</b><p>'+esc(c.body)+'</p><small>'+esc(new Date(c.createdAt).toLocaleString())+'</small></article>').join(''):'<div class="songa-dream-empty">Be the first to comment.</div>')+'</div></section></div>';
}
function songaFeedBottomButton(name,iconText,label) {
  const active=songaFeedUI.filter===name;
  return '<button class="'+(active?'active':'')+'" aria-pressed="'+(active?'true':'false')+'" data-action="songa-feed-filter" data-filter="'+esc(name)+'"><b>'+iconText+'</b><small>'+label+'</small></button>';
}
function songaFeedPage() {
  const filter=songaFeedUI.filter;
  const items=songaFeedCurrentItems(filter);
  const airport=esc(state.journeyDiscoveryAirport||'NBO');
  const liveCount=state.journeyDiscoveryFlights.length;
  const body=filter==='Dreams'?songaFeedDreamsView():
    items.length?'<div class="songa-feed-stream" id="songa-feed-stream">'+items.map((item,i)=>songaFeedPostMarkup(item,i,items.length)).join('')+'</div>':
    '<div class="songa-feed-empty"><span>✈</span><h2>Nothing new in this stream yet.</h2><p>Search for a flight, explore published homes or discover the latest travel films.</p><a href="/flights/search" data-route="/flights/search">Open Flight Watch ↗</a></div>';
  const sideFilters=
    songaFeedSideFilterButton('For You','✦','Discover')+
    songaFeedSideFilterButton('Air','✈','Air & airports')+
    songaFeedSideFilterButton('Homes','⌂','Homes & stays')+
    songaFeedSideFilterButton('Dreams','♡','Travel dreams');
  const mobileNav=
    songaFeedBottomButton('For You','✦','Discover')+
    songaFeedBottomButton('Air','✈','Air')+
    songaFeedBottomButton('Homes','⌂','Homes')+
    songaFeedBottomButton('Dreams','♡','Dreams')+
    '<a href="/my-journeys" aria-label="My journeys" data-route="/my-journeys"><b>◉</b><small>Trips</small></a>';
  return '<section class="songa-feed-shell">'+
    '<div class="songa-feed-headline"><div><span class="songa-feed-eyebrow">YOUR NEXT JOURNEY STARTS HERE</span><h1>Where to next?</h1></div><span class="songa-feed-market">EUROPE-READY · WORLDWIDE</span></div>'+
    '<form class="songa-feed-search" data-form="songa-feed-search"><span>⌕</span><input name="query" type="search" maxlength="160" placeholder="Search a flight, airport, destination, stay or dream…"><button type="submit" aria-label="Search Songa">Explore ↗</button></form>'+
    '<div class="songa-feed-stories" aria-label="Explore Songa">'+
      songaFeedFilterButton('For You','✦')+songaFeedFilterButton('Air','✈')+songaFeedFilterButton('Homes','⌂')+songaFeedFilterButton('Dreams','♡')+songaFeedFilterButton('Live','◉')+
    '</div>'+
    '<div class="songa-feed-layout">'+
      '<aside class="songa-feed-left"><div class="songa-feed-side-label">YOUR JOURNEY</div>'+sideFilters+
        '<a class="songa-feed-side-link" href="/my-journeys" data-route="/my-journeys">◉ <span>My journeys</span></a>'+
        '<a class="songa-feed-host-link" href="/host" data-route="/host"><b>Have a place to share?</b><span>Show your home to travellers.</span><i>List a property ↗</i></a>'+
      '</aside>'+
      '<main class="songa-feed-center">'+body+'</main>'+
      '<aside class="songa-feed-right">'+
        '<section class="songa-feed-side-card"><span class="songa-feed-eyebrow">FLIGHT WATCH</span><h3>Your flight, in context.</h3><p>Latest available departure activity around '+airport+'.</p><div class="songa-feed-side-stat"><b>'+liveCount+'</b><span>provider flights in this snapshot</span></div><a href="/flights/search" data-route="/flights/search">Search any flight ↗</a></section>'+
        '<section class="songa-feed-side-card"><span class="songa-feed-eyebrow">SONGAHOMES</span><h3>Stay somewhere worth remembering.</h3><p>Explore host-published accommodation, then contact the host directly.</p><a href="/homes" data-route="/homes">Browse real stays ↗</a></section>'+
        '<section class="songa-feed-side-card"><span class="songa-feed-eyebrow">CURRENCY & LANGUAGE</span><h3>Made for international travellers.</h3><p>EUR is the default currency for new travel-dream budgets. Published home prices keep the currency supplied by each host.</p><p>Start in English; switch to German, French, Spanish, Italian, Dutch or Portuguese from the top bar.</p></section>'+
      '</aside>'+
    '</div>'+
    '<nav class="songa-feed-bottom" aria-label="Songa navigation">'+mobileNav+'</nav>'+
  '</section>'+songaFeedCommentDialog();
}

function homePage() { return songaFeedPage(); }
async function loadPreviewHomes() {
  const el=document.getElementById('home-preview-grid'); if(!el) return;
  try {
    const rows=await rest('songa_homes','select=id,title,city,country,property_type,currency,nightly_rate,bedrooms,bathrooms,max_guests,slug,listing_source,images:songa_home_images(public_url,sort_order)&status=eq.published&available=eq.true&order=is_featured.desc,created_at.desc&limit=3');
    if(!rows?.length){el.innerHTML='<div class="empty-preview"><span>⌂</span><strong>New stays are on their way.</strong><p>Be among the first hosts to list a property on SongaHomes.</p><a href="/host" data-route="/host">List your property free ↗</a></div>';return;}
    el.innerHTML=rows.map(propertyCard).join('');
  } catch { el.innerHTML='<div class="empty-preview"><span>⌂</span><strong>Discover SongaHomes.</strong><p>Browse published listings and explore accommodation in Kenya and worldwide.</p><a href="/homes" data-route="/homes">Explore homes ↗</a></div>'; }
}
function propertyCard(home) {
  const img=(home.images||[]).slice().sort((a,b)=>(a.sort_order||0)-(b.sort_order||0))[0]?.public_url;
  const href=`/homes/${encodeURIComponent(home.slug||home.id)}`;
  const rental=home.rental_period==='month'?' / month':home.rental_period==='week'?' / week':' / night';
  return `<article class="property-card"><a class="property-image" href="${href}" data-route="${href}" style="${img?`background-image:url('${safeURL(img)}')`:''}"><span class="property-tag">${esc(home.property_type||'Stay')}</span>${home.is_featured?'<span class="featured-tag">FEATURED</span>':''}</a><div class="property-info"><div class="property-title-row"><h3><a href="${href}" data-route="${href}">${esc(home.title)}</a></h3><span class="save-dot">⌂</span></div><p class="property-location">⌖ ${esc(home.neighborhood||home.city||'')} ${home.county?`, ${esc(home.county)}`:''}, ${esc(home.country||'')}</p><div class="property-facts"><span>${Number(home.bedrooms||0)} beds</span><span>${Number(home.bathrooms||0)} baths</span><span>${Number(home.max_guests||2)} guests</span></div><div class="property-price"><strong>${home.price_note?esc(home.price_note):money(home.nightly_rate,home.currency||'KES')}</strong><small>${home.price_note?'Rates confirmed directly with host':rental+' · host listed'}</small></div></div></article>`;
}
function pageTitle(kicker,title,sub='') { return `<div class="page-title-block"><div class="eyebrow">${kicker}</div><h1>${title}</h1>${sub?`<p>${sub}</p>`:''}</div>`; }
function statusBadge(status) { const s=String(status||'Unknown').toLowerCase(); const cls=s.includes('delay')||s.includes('cancel')||s.includes('divert')?'warn':s.includes('land')||s.includes('on time')||s.includes('scheduled')?'good':'neutral'; return `<span class="status-badge ${cls}">${esc(status||'Status unavailable')}</span>`; }
function flightCard(flight) {
  const date=flight.date||flight.scheduledDeparture?.slice(0,10)||'';
  return `<article class="flight-card"><div class="flight-card-head"><span class="mono">${esc(flight.flightNumber)}</span>${statusBadge(flight.status)}<span class="flight-date">${esc(date)}</span></div><div class="flight-route"><div><b>${esc(flight.origin.code||'---')}</b><small>${esc(flight.origin.city||'Origin')}</small><time>${esc(formatTime(flight.origin.time||flight.scheduledDeparture))}</time></div><div class="route-middle"><span></span><small>${esc(flight.duration||'Duration unavailable')}</small></div><div><b>${esc(flight.destination.code||'---')}</b><small>${esc(flight.destination.city||'Destination')}</small><time>${esc(formatTime(flight.destination.time||flight.scheduledArrival))}</time></div></div><div class="flight-card-foot"><span>${esc(flight.airline||'Airline unavailable')} · ${esc(flight.source||'Provider source unavailable')}</span><button class="btn btn-small btn-outline" data-action="open-flight" data-id="${esc(flight.id)}">Details ↗</button></div></article>`;
}
function formatTime(value) { if(!value)return '—'; const d=new Date(value); return Number.isNaN(d.getTime())?String(value):d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'}); }
async function searchFlight(flightNumber, travelDate) {
  state.busy=true; state.flightQuery=flightNumber; state.flightDate=travelDate; state.flightResults=[]; state.selectedFlight=null; render();
  try {
    const data=await fn(CONFIG.flightSearchFunction,{flightNumber:flightNumber.trim().toUpperCase().replace(/\s+/g,''),travelDate:travelDate||null});
    state.flightResults=(data.flights||[]).map(normalizeFlight);
    if(!state.flightResults.length) state.notice='No matching flights were returned for that flight number and date.';
    else state.selectedFlight=state.flightResults[0];
    state.route='/flights/search'; history.pushState({},'','/flights/search'); setMeta('/flights/search','flight-search');
  } catch(e) { state.error=e.message; state.notice=e.message; }
  finally { state.busy=false; render(); window.scrollTo({top:0,behavior:'smooth'}); }
}
function normalizeFlight(f) {
  const raw=String(f.status||'Unknown').toLowerCase(); let status='Unknown';
  if(f.cancelled||raw.includes('cancel'))status='Cancelled'; else if(f.diverted||raw.includes('divert'))status='Diverted'; else if(raw.includes('delay'))status='Delayed'; else if(raw.includes('board'))status='Boarding'; else if(raw.includes('airborne')||raw.includes('en route')||raw.includes('in flight'))status='In flight'; else if(raw.includes('land')||raw.includes('arriv'))status='Landed'; else if(raw.includes('scheduled')||raw.includes('on time'))status='On time';
  return {...f,status,origin:{...f.origin,code:f.origin?.code||'---',city:f.origin?.city||'Origin unavailable',time:f.origin?.actualTime||f.origin?.estimatedTime||f.origin?.scheduledTime},destination:{...f.destination,code:f.destination?.code||'---',city:f.destination?.city||'Destination unavailable',time:f.destination?.actualTime||f.destination?.estimatedTime||f.destination?.scheduledTime},source:f.source||'FlightAware AeroAPI',lastUpdatedAt:f.lastUpdatedAt||f.fetchedAt||new Date().toISOString(),duration:f.duration||'Unavailable'};
}
function flightSearchPage() {
  const results=state.flightResults;
  return `<section class="page-shell dark-page">${pageTitle('FLIGHT INTELLIGENCE / SEARCH','Find your flight.<br><em>Know what is happening.</em>','Search a flight number and travel date. Results are supplied by Songa’s connected aviation provider when available.')}<form class="flight-search-form search-page-form" data-form="flight-search"><label><span>FLIGHT NUMBER</span><input name="flightNumber" value="${esc(state.flightQuery)}" placeholder="KQ100, EK720, BA63" required></label><label><span>TRAVEL DATE</span><input type="date" name="travelDate" value="${esc(state.flightDate)}" required></label><button class="btn btn-primary" ${state.busy?'disabled':''}>${state.busy?'Searching…':'Search flights ↗'}</button></form>${!READY?`<div class="inline-warning">Live flight search is not configured in this deployment. Add the existing Supabase URL and publishable key, and verify the FlightAware Edge Function deployment.</div>`:''}${results.length?`<div class="results-head"><div><span class="eyebrow">PROVIDER RESULTS</span><h2>${results.length} matching ${results.length===1?'flight':'flights'}</h2></div><span class="data-source">Source: ${esc(results[0].source)} · ${esc(new Date(results[0].lastUpdatedAt).toLocaleString())}</span></div><div class="flight-results">${results.map(flightCard).join('')}</div>`:`<div class="empty-state large-empty"><span class="empty-icon">✈</span><h3>Search your next flight</h3><p>Enter an airline flight number and travel date to retrieve provider-backed status information. No sample flights are presented as live data.</p></div>`}</section>`;
}
function flightDetailPage() {
  const f=state.selectedFlight; if(!f)return flightSearchPage();
  return `<section class="page-shell dark-page">${pageTitle('FLIGHT DETAILS / PROVIDER DATA',`${esc(f.flightNumber)} <em>flight details</em>`,'Review the latest flight record returned by the connected provider.')}<div class="flight-detail-hero"><div class="detail-status">${statusBadge(f.status)} <span class="mono">${esc(f.date||'')}</span></div><div class="detail-route"><div><small>${esc(f.origin.city)}</small><strong>${esc(f.origin.code)}</strong><time>${esc(formatTime(f.origin.time||f.scheduledDeparture))}</time></div><div class="detail-route-line"><span>✈</span><i></i><small>${esc(f.duration)}</small></div><div><small>${esc(f.destination.city)}</small><strong>${esc(f.destination.code)}</strong><time>${esc(formatTime(f.destination.time||f.scheduledArrival))}</time></div></div><div class="detail-facts"><div><small>AIRLINE</small><b>${esc(f.airline)}</b></div><div><small>TERMINAL</small><b>${esc(f.terminal||'Not provided')}</b></div><div><small>GATE</small><b>${esc(f.gate||'Not provided')}</b></div><div><small>DATA SOURCE</small><b>${esc(f.source)}</b></div></div><div class="detail-actions"><button class="btn btn-primary" data-action="watch-flight" data-id="${esc(f.id)}">${state.watchlist.some(w=>w.providerFlightId===f.id)?'✓ In My Flights':'Watch this flight'}</button><a class="btn btn-outline" href="/ai" data-route="/ai" data-ai-prompt="Explain the latest provider-reported information for ${esc(f.flightNumber)}.">Ask Songa AI</a><button class="btn btn-outline" data-action="homes-at-destination">Find a stay at destination</button></div><p class="data-note">Provider timestamp: ${esc(f.lastUpdatedAt)}. Availability of gates, terminals, aircraft positions and continuous monitoring depends on provider coverage and deployed services.</p></div></section>`;
}
function watchlistPage() {
  return `<section class="page-shell dark-page">${pageTitle('MY JOURNEYS / FLIGHT WATCH','Your journeys,<br><em>all in view.</em>','Save the flights that matter and return to their latest available provider information.')}<div class="section-actions"><a class="btn btn-primary" href="/flights/search" data-route="/flights/search">Add a flight ↗</a><button class="btn btn-outline" data-action="refresh-watchlist">Refresh list</button></div>${!state.user?`<div class="empty-state large-empty"><span class="empty-icon">◉</span><h3>Sign in to keep your flights together</h3><p>Your watchlist is private and follows your Songa account across devices.</p><a class="btn btn-primary" href="/account" data-route="/account">Sign in or create account</a></div>`:state.watchlist.length?`<div class="flight-results">${state.watchlist.map(f=>`<div class="watch-row">${flightCard(f)}<button class="text-button" data-action="unwatch-flight" data-id="${esc(f._watchId||f.id)}">Stop watching</button></div>`).join('')}</div>`:`<div class="empty-state large-empty"><span class="empty-icon">◉</span><h3>No watched flights yet</h3><p>Search for a flight and choose Watch this flight. Songa will save it to your account.</p><a class="btn btn-primary" href="/flights/search" data-route="/flights/search">Search a flight ↗</a></div>`}<p class="data-note">A saved Flight Watch record does not itself prove that background polling or notifications are active. Those depend on the deployed monitoring worker and configured delivery provider.</p></section>`;
}
function disruptionsPage() {
  return `<section class="page-shell dark-page">${pageTitle('TRAVEL ASSISTANCE / DISRUPTION HUB','When plans change,<br><em>get clarity.</em>','Review provider-reported flight changes and explore practical next steps. Songa does not make airline decisions or determine legal eligibility.')}<div class="disruption-grid"><article><span class="eyebrow">UNDERSTAND YOUR FLIGHT</span><h3>Search the latest status.</h3><p>Look up your flight to see the provider’s latest available status, delays and schedule details.</p><a class="btn btn-primary" href="/flights/search" data-route="/flights/search">Search flight ↗</a></article><article><span class="eyebrow">TRAVEL RIGHTS</span><h3>Check assistance options.</h3><p>Compensation depends on the route, operating carrier, jurisdiction and circumstances. Review your options with a qualified partner.</p>${CONFIG.airhelpUrl?`<a class="btn btn-outline" href="${safeURL(CONFIG.airhelpUrl)}" target="_blank" rel="noopener sponsored" data-partner="airhelp">Explore assistance ↗</a>`:'<span class="muted-note">AirHelp referral link is not configured in this build.</span>'}</article></div><div class="inline-warning">Always confirm operational changes directly with the airline or airport. A delay indication is not a compensation decision.</div></section>`;
}
function aiPage() { return journeyWorkspacePage(); }
function homesPage() {
  const f=state.homeFilters;
  const resultCount=state.homesLoaded?state.homes.length:'—';
  return `<section class="stay-desk-hero"><div class="stay-desk-inner">
    <div class="stay-kicker"><span class="stay-live-dot"></span> SONGAHOMES / STAY INTELLIGENCE · WORLDWIDE</div>
    <h1>Imagine the stay.<br><em>We’ll help you find it.</em></h1>
    <p>Describe your ideal stay in everyday language. Start with a dream, a reference photo or your voice — then explore real published places.</p>
    <div class="stay-desk-trust"><span>✦ Built for travellers worldwide</span><span>◈ Direct host contact</span><span>⌂ Homes, stays & rentals</span><span>✧ Plan B Rentals · Germany</span></div>
  </div></section>
  <section class="stay-ai-band stay-ai-desk" id="stay-ai">
    <div class="stay-ai-intro"><span class="stay-ai-orb">✦</span><div><div class="eyebrow">YOUR STAY DREAM</div><h2>Describe it. <em>Dream it.</em></h2><p>Tell Songa your destination, dates, budget and must-haves. Get matched with real stays.
      <article class="stay-example-post" aria-label="Example stay request"><div class="stay-example-top"><span class="stay-example-avatar">✦</span><div><strong>Example request</strong><small>Family stay · Meru</small></div><span class="stay-example-mark">STAYS AI</span></div><p class="stay-example-copy">“Two adults, two children. A clean 2-bedroom stay with a kitchen and secure parking. Five nights, KSh 8,000 per night.”</p><div class="stay-example-tags"><span>4 guests</span><span>2 bedrooms</span><span>5 nights</span><span>KSh 8,000 / night</span></div></article>
    </div></div>
    <form data-form="stay-ai-search" class="stay-ai-form stay-dream-form">
      <label class="stay-brief-label" for="stay-brief">WHAT DOES YOUR IDEAL STAY LOOK LIKE?</label>
      <textarea id="stay-brief" name="stay_brief" rows="3" placeholder="I’m looking for a quiet two-bedroom home near the beach, for four people, with a kitchen and a pool. Around $80 a night…" required></textarea>
      <div class="stay-upload-row">
        <label class="stay-upload-control" for="stay-image-upload">＋ Add inspiration photo<input id="stay-image-upload" type="file" name="stay_image" accept="image/*" hidden></label>
        <label class="stay-upload-control" for="stay-audio-upload">＋ Add voice note<input id="stay-audio-upload" type="file" name="stay_audio" accept="audio/*" hidden></label>
        <button type="button" class="stay-upload-control" data-action="stay-voice">◎ Speak your stay</button>
      </div>
      <div class="stay-attachment-note" id="stay-attachment-note">Type a description, attach a reference or use voice typing.</div>
      <div class="stay-ai-submit-row"><button class="btn btn-primary">Find stays for me ↗</button><span>Matches are based on published SongaHomes listings.</span></div>
      <div class="stay-prompt-row"><span>IDEAS:</span><button type="button" data-action="stay-brief-chip" data-brief="A cosy two-bedroom apartment in Meru for a family">Family stay in Meru</button><button type="button" data-action="stay-brief-chip" data-brief="A romantic safari stay near Maasai Mara">Safari escape</button><button type="button" data-action="stay-brief-chip" data-brief="A furnished apartment in Nairobi for one month">Monthly Nairobi stay</button></div>
    </form>
  </section>
  <section class="stay-manual-section">
    <div class="stay-manual-heading"><div><div class="eyebrow">PREFER TO SEARCH YOURSELF?</div><h2>Make it <em>your search.</em></h2><p>Start with the essentials. Refine your stay as you go.</p></div><span class="stay-listing-count"><b>${resultCount}</b><small>published stays</small></span></div>
    <form data-form="homes-search" class="stay-manual-search">
      <label>Where are you going?<input name="q" value="${esc(f.q||'')}" placeholder="City, area or destination"></label>
      <label>Stay type<select name="type"><option value="">Any type</option>${PROPERTY_TYPES.map(t=>`<option ${f.type===t?'selected':''}>${esc(t)}</option>`).join('')}</select></label>
      <label>How long?<select name="period"><option value="">Any duration</option><option value="night" ${f.period==='night'?'selected':''}>Nightly stay</option><option value="week" ${f.period==='week'?'selected':''}>Weekly</option><option value="month" ${f.period==='month'?'selected':''}>Monthly rental</option></select></label>
      <label>Maximum budget<input name="max" type="number" min="0" value="${esc(f.max)}" placeholder="No limit"></label>
      <label>Currency<select name="currency">${['KES','USD','EUR','GBP','TZS','UGX','AED'].map(c=>`<option ${String(f.currency||'KES').toUpperCase()===c?'selected':''}>${c}</option>`).join('')}</select></label>
      <label>Bedrooms<input name="bedrooms" type="number" min="0" max="30" value="${esc(f.bedrooms)}" placeholder="Any"></label>
      <label>Guests<input name="guests" type="number" min="1" max="50" value="${esc(f.guests)}" placeholder="Any"></label>
      <button class="btn btn-primary">Search stays ↗</button>
    </form>
  </section>
  <section class="stay-featured-section">
    <div class="stay-manual-heading"><div><div class="eyebrow">HANDPICKED FOR THE JOURNEY</div><h2>Stays worth <em>discovering.</em></h2><p>Explore featured homes and highly rated stays as our host community grows.</p></div><a class="stay-text-link" href="/homes/kenya" data-route="/homes/kenya">Explore all stays ↗</a></div>
    <div id="homes-grid" class="homes-grid stay-featured-grid">${state.homesLoaded?renderHomesCards():'<div class="loading-card">Discovering published stays…</div>'}</div>
  </section>
  <section class="stay-host-band"><div class="stay-host-band-icon">⌂</div><div><div class="eyebrow">THE SONGA HOST MODEL</div><h2>Turn your space into someone’s next story.</h2><p>List your home, apartment, guesthouse or safari stay. Welcome travellers directly and manage enquiries with Songa.</p></div><a class="btn btn-primary" href="/host" data-route="/host">Become a host ↗</a></section>
  <section class="stay-advertise-band"><div><div class="eyebrow">REACH THE SONGA TRAVEL COMMUNITY</div><h2>Advertise with us.</h2><p>Advertise to 100K+ travellers exploring the world daily through Songa. Reach people planning flights, stays and their next journey.</p></div><a class="btn btn-primary" href="mailto:partners@songa.co.ke?subject=Songa%20advertising%20enquiry">Advertise with Songa ↗</a></section>
  <section class="stay-language-strip"><span>TRAVEL IN YOUR LANGUAGE</span><label for="songa-language">Translate Songa</label><select id="songa-language" aria-label="Translate Songa"><option value="en">English</option><option value="es">Español</option><option value="zh-CN">中文</option><option value="hi">हिन्दी</option><option value="ar">العربية</option></select><small>English · Spanish · Mandarin · Hindi · Arabic</small></section>`;
}
function parseStayBrief(brief) {
  const text=String(brief||'').toLowerCase().replace(/\s+/g,' ').trim();
  const filters={q:'',county:'',type:'',period:'',max:'',currency:'KES',guests:'',bedrooms:''};
  const places=['Nairobi','Mombasa','Meru','Nanyuki','Naivasha','Nakuru','Kisumu','Nyeri','Nairobi','Thika','Eldoret','Kakamega','Kilifi','Diani','Watamu','Malindi','Kiambu','Machakos','Embu','Nanyuki','Isiolo','Laikipia','Nyali','Westlands','Kilimani','Karen','Rongai','Ruiru','Juja','Kitengela','Athi River',...KENYAN_COUNTIES];
  const matchPlace=places.sort((a,b)=>b.length-a.length).find(place=>text.includes(place.toLowerCase()));
  if(matchPlace)filters.q=matchPlace;
  const bedroom=text.match(/\b(\d{1,2})[\s-]*(?:bed(?:room)?s?|br)\b/);if(bedroom)filters.bedrooms=bedroom[1];
  const guest=text.match(/\b(\d{1,2})\s*(?:guests?|people|persons?)\b/);if(guest)filters.guests=guest[1];
  if(/monthly|per month|a month|long[ -]?term|rent(?:al)?/.test(text))filters.period='month';
  else if(/weekly|per week|week stay|a week/.test(text))filters.period='week';
  else if(/airbnb|short[ -]?stay|nightly|per night|holiday stay|a night/.test(text))filters.period='night';
  const typeRules=[[/airbnb|short[ -]?stay/,'Airbnb / Short stay'],[/bedsitter/,'Bedsitter'],[/studio/,'Studio'],[/villa/,'Villa'],[/town ?house/,'Townhouse'],[/\bhouse\b|family home/,'House'],[/guest ?house/,'Guest house'],[/hotel/,'Hotel'],[/cottage/,'Cottage'],[/serviced apartment/,'Serviced apartment'],[/furnished apartment/,'Furnished apartment'],[/\bapartment\b|\bflat\b/,'Apartment'],[/\broom\b/,'Room']];
  for(const [pattern,value] of typeRules){if(pattern.test(text)){filters.type=value;break;}}
  const currency=text.match(/\b(kes|ksh|usd|eur|gbp|tzs|ugx|aed)\b/i);if(currency)filters.currency=currency[1].toUpperCase()==='KSH'?'KES':currency[1].toUpperCase();
  const price=text.match(/(?:under|below|less than|max(?:imum)?|budget(?: of)?|up to)\s*(?:(?:kes|ksh|usd|eur|gbp|tzs|ugx|aed)\s*)?([\d,.]+)\s*(k)?/i);
  if(price){const amount=Number(price[1].replace(/[,.]/g,''))*(price[2]?1000:1);if(Number.isFinite(amount))filters.max=String(amount);}
  return filters;
}
function filterHomeInventory(homes=state.homes, filters=state.homeFilters) {
  return homes.filter(h=>{
    const f=filters; const text=[h.title,h.description,h.city,h.county,h.neighborhood,h.country,h.property_type].join(' ').toLowerCase();
    if(f.q&&!text.includes(f.q.toLowerCase()))return false;
    if(f.county&&!String(h.county||'').toLowerCase().includes(f.county.toLowerCase()))return false;
    if(f.type&&h.property_type!==f.type)return false;
    if(f.period&&h.rental_period!==f.period)return false;
    if(f.max&&(String(h.currency||'KES').toUpperCase()!==String(f.currency||'KES').toUpperCase()||Number(h.nightly_rate)>Number(f.max)))return false;
    if(f.guests&&Number(h.max_guests||0)<Number(f.guests))return false;
    if(f.bedrooms&&Number(h.bedrooms||0)<Number(f.bedrooms))return false;
    return true;
  });
}
function renderHomesCards() {
  const list=filterHomeInventory();
  const count=document.getElementById('homes-count'); if(count)count.textContent=`${list.length} published ${list.length===1?'listing':'listings'}`;
  if(!list.length)return `<div class="empty-preview"><span>⌂</span><strong>No matching homes yet.</strong><p>Try a wider search or check back as new hosts join. Property owners can list free during launch.</p><a href="/host" data-route="/host">List your property free ↗</a></div>`;
  return list.map(propertyCard).join('');
}
async function loadHomes() {
  state.homesLoaded=false; const el=document.getElementById('homes-grid'); if(el)el.innerHTML='<div class="loading-card">Discovering published stays…</div>';
  if(!READY){state.homes=[];state.homesLoaded=true;if(el)el.innerHTML='<div class="empty-preview"><span>⌂</span><strong>Homes discovery needs a database connection.</strong><p>Connect the existing Songa Supabase project and apply the SongaHomes migration to publish property listings.</p><a href="/host" data-route="/host">Prepare a free listing ↗</a></div>';return;}
  try { state.homes=await rest('songa_homes','select=id,title,description,city,country,address,property_type,currency,nightly_rate,bedrooms,bathrooms,max_guests,amenities,host_type,host_display_name,available,status,created_at,slug,rental_period,county,neighborhood,contact_phone,whatsapp_number,listing_source,partner_listing_url,is_featured,latitude,longitude,images:songa_home_images(public_url,sort_order)&status=eq.published&available=eq.true&order=is_featured.desc,created_at.desc&limit=100'); }
  catch(e){state.homes=[];state.homesLoadError=e.message;}
  state.homesLoaded=true; const g=document.getElementById('homes-grid');if(g)g.innerHTML=renderHomesCards();
}
async function loadHomeDetail() {
  const slug=decodeURIComponent(state.route.split('/').pop()||'');
  if(!READY){render();return;}
  try {
    let rows=await rest('songa_homes',`select=id,title,description,city,country,address,property_type,currency,nightly_rate,bedrooms,bathrooms,max_guests,amenities,host_type,host_display_name,available,status,created_at,slug,rental_period,county,neighborhood,contact_phone,whatsapp_number,listing_source,partner_listing_url,is_featured,latitude,longitude,price_note,images:songa_home_images(public_url,sort_order)&slug=eq.${encodeURIComponent(slug)}&status=eq.published&available=eq.true&limit=1`);
    if(!rows.length && /^[0-9a-f-]{30,}$/i.test(slug))rows=await rest('songa_homes',`select=id,title,description,city,country,address,property_type,currency,nightly_rate,bedrooms,bathrooms,max_guests,amenities,host_type,host_display_name,available,status,created_at,slug,rental_period,county,neighborhood,contact_phone,whatsapp_number,listing_source,partner_listing_url,is_featured,latitude,longitude,price_note,images:songa_home_images(public_url,sort_order)&id=eq.${encodeURIComponent(slug)}&status=eq.published&available=eq.true&limit=1`);
    state.selectedHome=rows[0]||null;
    if(state.selectedHome){updateHomeSEO(state.selectedHome);rememberStayView(state.selectedHome);}
  } catch(e){state.selectedHome=null;state.notice=e.message;}
}
function updateHomeSEO(home){
  const title=`${home.title} in ${home.city}, ${home.country} | SongaHomes`;
  const desc=String(home.description||'Explore this SongaHomes accommodation listing.').replace(/\s+/g,' ').slice(0,155);
  document.title=title;
  const set=(selector,value,attribute='content')=>{const el=document.querySelector(selector);if(el)el.setAttribute(attribute,value);};
  set('meta[name="description"]',desc);set('meta[property="og:title"]',title);set('meta[property="og:description"]',desc);set('meta[property="og:url"]',`https://songa.co.ke/homes/${encodeURIComponent(home.slug||home.id)}`);
  const image=(home.images||[]).slice().sort((a,b)=>(a.sort_order||0)-(b.sort_order||0))[0]?.public_url;if(image)set('meta[property="og:image"]',safeURL(image));
  const canonical=document.querySelector('link[rel="canonical"]');if(canonical)canonical.href=`https://songa.co.ke/homes/${encodeURIComponent(home.slug||home.id)}`;
  let ld=document.getElementById('songa-property-jsonld');if(!ld){ld=document.createElement('script');ld.type='application/ld+json';ld.id='songa-property-jsonld';document.head.appendChild(ld);}
  ld.textContent=JSON.stringify({'@context':'https://schema.org','@type':'LodgingBusiness',name:home.title,description:desc,url:canonical?.href||location.href,image:image?[image]:undefined,address:{'@type':'PostalAddress',addressLocality:home.city,addressRegion:home.county||undefined,addressCountry:home.country},priceRange:`${home.currency||'KES'} ${home.nightly_rate} / ${home.rental_period||'night'}`});
}
function homeDetailPage() {
  const h=state.selectedHome;
  if(!h)return `<section class="page-shell homes-detail-shell"><div class="empty-state"><span>⌂</span><h2>We couldn't find that stay.</h2><p>The property may have been paused, removed or the link may be out of date.</p><a class="btn btn-primary" href="/homes" data-route="/homes">Browse SongaHomes ↗</a></div></section>`;
  const images=(h.images||[]).slice().sort((a,b)=>(a.sort_order||0)-(b.sort_order||0)).slice(0,5);
  const gallery=images.length?images.map(i=>`<img src="${safeURL(i.public_url)}" alt="${esc(h.title)} accommodation photo" loading="lazy">`).join(''):`<div class="gallery-placeholder">SongaHomes / ${esc(h.property_type)}</div>`;
  const phone=String(h.contact_phone||'').replace(/[^+\d]/g,'');
  const whatsapp=String(h.whatsapp_number||h.contact_phone||'').replace(/\D/g,'');
  return `<section class="page-shell homes-detail-shell"><a class="back-link" href="/homes" data-route="/homes">← Back to SongaHomes</a><div class="detail-heading"><div><div class="eyebrow">${esc(h.property_type||'ACCOMMODATION')} / ${esc(h.city)}, ${esc(h.country)}</div><h1>${esc(h.title)}</h1><p>⌖ ${esc(h.neighborhood||h.address||h.city)}${h.county?`, ${esc(h.county)}`:''}, ${esc(h.country)}</p></div><span class="listing-origin">${esc(sourceLabel(h.listing_source))}</span></div><div class="property-gallery">${gallery}</div><div class="property-detail-layout"><div class="property-main-info"><div class="property-facts large-facts"><span>${Number(h.bedrooms||0)} bedrooms</span><span>${Number(h.bathrooms||0)} bathrooms</span><span>Up to ${Number(h.max_guests||2)} guests</span></div><h2>About this place</h2><p class="property-description">${esc(h.description)}</p><h3>What this place offers</h3><div class="amenities-list">${(h.amenities||[]).map(x=>`<span>${esc(x)}</span>`).join('')||'<span>Contact host for amenities and facilities.</span>'}</div><div class="host-summary"><div class="host-avatar">${esc(String(h.host_display_name||'H').slice(0,1).toUpperCase())}</div><div><b>${esc(h.host_display_name||'Property host')}</b><small>${h.host_type==='professional'?'Professional host':'Host supplied listing'}</small></div></div><p class="data-note">Pricing, availability and property details are supplied by the host or listing partner. Songa has not confirmed a reservation. Contact the host to verify dates, total cost, facilities and house rules.</p></div><aside class="enquiry-card"><div class="price-kicker">HOST-ADVERTISED PRICE</div><strong>${h.price_note?esc(h.price_note):money(h.nightly_rate,h.currency||'KES')}</strong><small>${h.price_note?'Confirm rates and dates with host':h.rental_period==='month'?'per month':h.rental_period==='week'?'per week':'per night'}</small>${h.partner_listing_url?`<a class="btn btn-primary full-width" target="_blank" rel="noopener sponsored" data-partner="${esc(h.listing_source||'partner')}" href="${safeURL(h.partner_listing_url)}">Continue with ${esc(h.listing_source==='planb'?'Plan B partner':'accommodation partner')} ↗</a><p class="form-help">Availability, final pricing and booking are handled by the external partner. Songa has not confirmed a reservation.</p>`:`${phone?(state.user?`<a class="btn btn-primary full-width contact-host-button" href="tel:${esc(phone)}">☎ Contact Host</a>`:`<a class="btn btn-primary full-width" href="/account" data-route="/account">Sign in to contact host ↗</a>`):`<form data-form="home-enquiry" data-property="${esc(h.id)}"><label>Your name<input name="name" value="${esc(state.user?.user_metadata?.full_name||'')}" required></label><label>Email<input type="email" name="email" value="${esc(state.user?.email||'')}" required></label><label>Phone / WhatsApp<input name="phone" placeholder="+254…"></label><label>Message<textarea name="message" rows="3" placeholder="Hello, I would like to enquire about availability…" required></textarea></label><button class="btn btn-primary full-width">Send enquiry ↗</button></form>`}`}${whatsapp?(state.user?`<a class="btn btn-outline full-width" target="_blank" rel="noopener" href="https://wa.me/${whatsapp}?text=${encodeURIComponent('Hello, I found '+h.title+' on SongaHomes and would like to enquire.')}">WhatsApp host</a>`:`<a class="btn btn-outline full-width" href="/account" data-route="/account">Sign in for WhatsApp contact</a>`):''}${phone?`<a class="text-link" href="tel:${esc(phone)}">Call host</a>`:''}</aside></div></section>`;
}
function sourceLabel(source) { return source==='planb'?'Plan B partner':source==='affiliate'?'Partner referral':source==='admin'?'SongaHomes curated':'Direct host listing'; }
function hostPage() {
  return `<section class="homes-hero host-hero"><div class="homes-hero-copy"><div class="eyebrow">SONGAHOMES / HOST STUDIO</div><h1>Your space.<br><em>A new journey.</em></h1><p>List your apartment, rental or holiday home for free. Reach travellers from Kenya and around the world.</p><div class="hero-proof"><span>✓ Free listings at launch</span><span>✓ Manage your property</span><span>✓ Receive direct enquiries</span></div></div><div class="host-hero-art"></div></section>${!state.user?`<section class="page-shell host-login"><div class="empty-state"><span>⌂</span><h2>Sign in to become a host.</h2><p>Create your Songa account to publish and manage your property listings. Listing is free at launch.</p><a class="btn btn-primary" href="/account" data-route="/account">Sign in or create account ↗</a></div></section>`:`<section class="page-shell host-dashboard"><div class="dashboard-heading"><div><div class="eyebrow">HOST WORKSPACE / FREE LISTINGS</div><h2>Welcome to your Host Studio.</h2><p>Keep your listings current and respond to travellers.</p></div><span class="free-pill">FREE TO LIST</span></div><div class="host-stat-grid"><div><small>YOUR LISTINGS</small><b>${state.hostListings.length}</b></div><div><small>PUBLISHED</small><b>${state.hostListings.filter(x=>x.status==='published').length}</b></div><div><small>IN REVIEW / DRAFT</small><b>${state.hostListings.filter(x=>x.status!=='published').length}</b></div></div><div class="host-layout"><form data-form="host-property" class="panel-form"><div class="eyebrow">${state.editingHome?'EDIT LISTING':'CREATE A LISTING'}</div><h3>${state.editingHome?'Update your property.':'Introduce your property.'}</h3><p>Listings are reviewed before publication. Editing a published listing sends it back for review.</p>${propertyFormFields(false,state.editingHome||{})}<label>Property photos<input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple ${state.editingHome?'':'required'}></label><small class="form-help">${state.editingHome?'Optional when editing; existing photos stay on the listing.':'Add at least one photo. Up to 8 images, JPEG/PNG/WebP, max 8 MB each.'}</small><div class="form-grid-2"><button class="btn btn-primary full-width">${state.editingHome?'Save changes ↗':'Submit free listing ↗'}</button>${state.editingHome?'<button type="button" class="btn btn-outline full-width" data-action="cancel-home-edit">Cancel editing</button>':''}</div></form><div class="host-listings"><div class="eyebrow">YOUR PROPERTIES</div><h3>Listing management</h3>${state.hostListings.length?state.hostListings.map(h=>`<article class="host-listing-row"><div><b>${esc(h.title)}</b><small>${esc(h.city)}, ${esc(h.country)} · ${esc(h.status)}</small></div><span class="status-badge ${h.status==='published'?'good':'neutral'}">${esc(h.status)}</span><div class="host-row-actions"><button data-action="host-edit" data-id="${esc(h.id)}">Edit</button><button data-action="host-toggle" data-id="${esc(h.id)}">${h.available?'Pause':'Make available'}</button></div></article>`).join(''):'<div class="empty-inline">Your properties will appear here after you submit a listing.</div>'}</div></div><div class="panel-card enquiry-panel"><div class="eyebrow">TRAVELLER INTEREST</div><h3>Enquiries for your properties</h3>${renderEnquiryRows(state.hostEnquiries,false)}</div></section>`}`;
}
function propertyFormFields(admin, home={}) {
  const value=(key,fallback='')=>esc(home[key]??fallback);
  const selected=(actual,choice)=>String(actual??'')===String(choice)?'selected':'';
  const amenityText=Array.isArray(home.amenities)?home.amenities.join(', '):'';
  return `<label>Property title<input name="title" value="${value('title')}" required minlength="4" maxlength="120" placeholder="e.g. The Meridian Loft"></label>
  <label>Description<textarea name="description" required minlength="20" maxlength="5000" rows="4" placeholder="Describe the property, setting and what makes it special.">${value('description')}</textarea></label>
  <div class="form-grid-2"><label>Property type<select name="property_type">${PROPERTY_TYPES.map(x=>`<option ${selected(home.property_type||'Apartment',x)}>${esc(x)}</option>`).join('')}</select></label><label>Rental style<select name="rental_period">${RENTAL_PERIODS.map(x=>`<option value="${x.v}" ${selected(home.rental_period||'night',x.v)}>${x.t}</option>`).join('')}</select><small>Airbnb-style stays are usually priced per night.</small></label></div>
  <div class="form-grid-2"><label>Country<input name="country" value="${value('country','Kenya')}" required></label><label>County / region<input name="county" list="songa-county-suggestions" value="${value('county')}" placeholder="County, state or region"></label></div><datalist id="songa-county-suggestions">${KENYAN_COUNTIES.map(c=>`<option value="${esc(c)}"></option>`).join('')}</datalist>
  <div class="form-grid-2"><label>City / town<input name="city" value="${value('city')}" placeholder="Nairobi, Mombasa, Meru…" required></label><label>Neighbourhood / estate<input name="neighborhood" value="${value('neighborhood')}" placeholder="Westlands, Nyali…"></label></div>
  <label>Street / area details<input name="address" value="${value('address')}" placeholder="Area, street or landmark"></label>
  <div class="form-grid-3"><label>Currency<select name="currency">${['KES','USD','EUR','GBP','TZS','UGX','AED'].map(x=>`<option ${selected(home.currency||'KES',x)}>${x}</option>`).join('')}</select></label><label>Price / period<input name="nightly_rate" type="number" min="1" step="1" value="${value('nightly_rate')}" required placeholder="6500"></label><label>Bedrooms<input name="bedrooms" type="number" min="0" value="${value('bedrooms','1')}"></label></div>
  <div class="form-grid-3"><label>Bathrooms<input name="bathrooms" type="number" min="0" value="${value('bathrooms','1')}"></label><label>Maximum guests<input name="max_guests" type="number" min="1" max="50" value="${value('max_guests','2')}"></label><label>Host type<select name="host_type"><option value="individual" ${selected(home.host_type||'individual','individual')}>Individual</option><option value="professional" ${selected(home.host_type,'professional')}>Professional</option></select></label></div>
  <label>Host / business display name<input name="host_display_name" value="${value('host_display_name')}" required placeholder="Your name or company"></label>
  <div class="form-grid-2"><label>Contact email<input name="contact_email" type="email" value="${value('contact_email')}" ${home.id?'':'required'} placeholder="${home.id?'Leave blank to keep the existing contact email':'host@example.com'}"></label><label>Phone / WhatsApp<input name="contact_phone" value="${value('contact_phone')}" placeholder="+254…"></label></div>
  <label>WhatsApp number (optional)<input name="whatsapp_number" value="${value('whatsapp_number')}" placeholder="2547…"></label><label>Amenities <small>Separate items with commas</small><input name="amenities" value="${esc(amenityText)}" placeholder="Wi-Fi, Kitchen, Parking, Hot water"></label>`;
}
async function loadHostListings() {
  if(!state.user||!READY){state.hostListings=[];return;}
  try{state.hostListings=await rest('songa_homes',`select=id,title,city,country,status,available,nightly_rate,currency,created_at,owner_id&owner_id=eq.${encodeURIComponent(state.user.id)}&order=created_at.desc`);const ids=state.hostListings.map(x=>x.id);state.hostEnquiries=ids.length?await rest('songa_home_enquiries',`select=id,property_id,sender_name,sender_email,sender_phone,message,status,created_at&property_id=in.(${ids.join(',')})&order=created_at.desc&limit=100`):[];}catch(e){state.hostListings=[];state.hostEnquiries=[];state.notice=e.message;}
}
async function checkAdmin(kind) {
  if(!state.user||!READY){state.isHomesAdmin=false;state.adminHomes=[];render();return;}
  try{state.isHomesAdmin=Boolean(await rpc('songa_is_homes_admin',{}));}
  catch{state.isHomesAdmin=false;}
  if(!state.isHomesAdmin){state.adminHomes=[];state.revenueEvents=[];render();return;}
  if(kind==='admin-homes'){
    try{const [homes,enquiries]=await Promise.all([rest('songa_homes','select=id,title,description,city,country,address,property_type,currency,nightly_rate,bedrooms,bathrooms,max_guests,amenities,host_type,host_display_name,available,status,created_at,slug,rental_period,county,neighborhood,contact_phone,whatsapp_number,listing_source,partner_listing_url,is_featured,latitude,longitude,images:songa_home_images(public_url,sort_order)&order=created_at.desc&limit=200'),rest('songa_home_enquiries','select=id,property_id,sender_name,sender_email,sender_phone,message,status,created_at,home:songa_homes(title,city,country)&order=created_at.desc&limit=100')]);state.adminHomes=homes;state.adminEnquiries=enquiries;}catch(e){state.notice=e.message;}
  } else {
    try{state.revenueEvents=await rest('songa_revenue_events','select=id,event_type,source,placement,credited_amount,credited_currency,verified_at,created_at&order=created_at.desc&limit=500');}catch(e){state.notice=e.message;}
  }
}
function filteredAdminHomes() {
  const query=String(state.adminHomeSearch||'').trim().toLowerCase();
  return state.adminHomes.filter(h=>{
    if(state.adminHomeStatus==='review'&&!['draft','pending_review'].includes(h.status))return false;
    if(!['all','review'].includes(state.adminHomeStatus)&&h.status!==state.adminHomeStatus)return false;
    if(query&&!([h.title,h.city,h.county,h.neighborhood,h.country,h.property_type,h.listing_source].join(' ').toLowerCase().includes(query)))return false;
    return true;
  });
}
function renderAdminHomeCards() {
  const rows=filteredAdminHomes();
  if(!rows.length)return `<div class="stay-inventory-empty"><span>⌂</span><b>${state.adminHomes.length?'No listings match these filters.':'Your Songa stay inventory is ready.'}</b><p>${state.adminHomes.length?'Try another search or status filter.':'Add a house, Airbnb-style short stay, bedsitter or apartment using the property form.'}</p></div>`;
  return rows.map(h=>{
    const image=(h.images||[]).slice().sort((a,b)=>(a.sort_order||0)-(b.sort_order||0))[0]?.public_url;
    const period=h.rental_period==='month'?'month':h.rental_period==='week'?'week':'night';
    return `<article class="stay-inventory-card"><div class="stay-inventory-thumb">${image?`<img src="${esc(safeURL(image))}" alt="${esc(h.title)} property" loading="lazy">`:''}<span>${esc(h.property_type||'Property')}</span>${h.is_featured?'<b class="stay-featured-label">FEATURED</b>':''}</div><div class="stay-inventory-card-main"><div class="stay-inventory-card-heading"><div><h4>${esc(h.title)}</h4><p>${esc([h.neighborhood,h.city,h.county,h.country].filter(Boolean).join(' · '))}</p></div>${statusBadge(h.status)}</div><div class="stay-inventory-facts"><span>⌂ ${Number(h.bedrooms||0)} bed</span><span>◧ ${Number(h.bathrooms||0)} bath</span><span>♧ ${Number(h.max_guests||2)} guests</span><span>◷ / ${period}</span></div><div class="stay-inventory-card-foot"><div><b>${money(h.nightly_rate,h.currency||'KES')}</b><small>per ${period}</small></div><div class="stay-inventory-actions"><button type="button" data-action="admin-edit" data-id="${esc(h.id)}">Edit</button><button type="button" data-action="admin-publish" data-id="${esc(h.id)}" data-status="${h.status==='published'?'paused':'published'}">${h.status==='published'?'Pause':'Publish'}</button><button type="button" data-action="admin-feature" data-id="${esc(h.id)}" data-feature="${!h.is_featured}">${h.is_featured?'Unfeature':'Feature'}</button></div></div></div></article>`;
  }).join('');
}
function adminHomesPage() {
  if(!state.user)return accessRequired('Sign in to access the Songa Stay Manager.');
  if(!state.isHomesAdmin)return `<section class="page-shell"><div class="empty-state"><span>◈</span><h2>Administrator access required.</h2><p>The Stay Manager is restricted to authorised Songa administrators. Admin status is verified by the Supabase database, not by a browser setting.</p><a href="/" data-route="/" class="btn btn-outline">Return home</a></div></section>`;
  const published=state.adminHomes.filter(h=>h.status==='published').length;
  const review=state.adminHomes.filter(h=>h.status==='draft'||h.status==='pending_review').length;
  const featured=state.adminHomes.filter(h=>h.is_featured).length;
  const enquiries=state.adminEnquiries.filter(e=>e.status==='new').length;
  const activeFilter=state.adminHomeStatus||'all';
  return `<section class="page-shell admin-page stay-admin-page">
    <div class="stay-admin-heading"><div><div class="eyebrow">SONGA COMMAND / STAY INTELLIGENCE</div><h1>Stay <em>Manager.</em></h1><p>One control room for houses, Airbnbs, apartments, furnished rentals and holiday homes.</p><div class="stay-admin-heading-meta"><span class="stay-admin-secure-dot"></span> PRIVATE INVENTORY WORKSPACE <span>·</span> KENYA + INTERNATIONAL</div></div><div class="stay-admin-heading-actions"><a class="btn btn-outline" href="/homes" data-route="/homes">View marketplace ↗</a><span class="admin-pill">ADMIN ACCESS</span></div></div>
    <div class="stay-admin-stats"><article><small>TOTAL PROPERTIES</small><b>${state.adminHomes.length}</b><span>All inventory sources</span></article><article><small>PUBLISHED & LIVE</small><b>${published}</b><span>Visible to travellers</span></article><article><small>NEEDS REVIEW</small><b>${review}</b><span>Draft / pending approval</span></article><article><small>NEW ENQUIRIES</small><b>${enquiries}</b><span>Awaiting follow-up</span></article></div>
    <div class="stay-admin-workspace"><div class="stay-admin-form-column"><div class="stay-admin-section-heading"><div><div class="eyebrow">INVENTORY ONBOARDING</div><h2>${state.editingHome?'Edit this property':'Add a new stay'}</h2><p>Capture the property once. Add quality photos, an accurate price and a clear location.</p></div><span class="stay-admin-number">01</span></div>
      <div class="stay-quick-add"><b>QUICK START</b><div><button type="button" data-action="admin-preset" data-type="House" data-period="month" data-bedrooms="3">⌂ Family house</button><button type="button" data-action="admin-preset" data-type="Airbnb / Short stay" data-period="night" data-bedrooms="2">✦ Airbnb / short stay</button><button type="button" data-action="admin-preset" data-type="Furnished apartment" data-period="month" data-bedrooms="2">▦ 2-bedroom apartment</button><button type="button" data-action="admin-preset" data-type="Bedsitter" data-period="month" data-bedrooms="0">▣ Bedsitter</button><button type="button" data-action="admin-preset" data-type="Villa" data-period="night" data-bedrooms="3">◇ Villa</button></div></div>
      <form data-form="admin-property" id="admin-property-form" class="panel-form stay-admin-property-form"><div class="eyebrow">${state.editingHome?'EDIT LISTING':'PROPERTY DETAILS'}</div><h3>${state.editingHome?'Update the listing.':'Create your property listing.'}</h3><p>Required: property information, price, location and at least one property photo for new entries.</p>
        ${propertyFormFields(true,state.editingHome||{})}
        <label>Inventory source<select name="listing_source"><option value="admin" ${state.editingHome?.listing_source==='admin'?'selected':''}>SongaHomes curated</option><option value="direct_host" ${state.editingHome?.listing_source==='direct_host'?'selected':''}>Direct host</option><option value="planb" ${state.editingHome?.listing_source==='planb'?'selected':''}>Plan B partner · authorised inventory only</option><option value="affiliate" ${state.editingHome?.listing_source==='affiliate'?'selected':''}>Other affiliate / partner</option><option value="kwako_import" ${state.editingHome?.listing_source==='kwako_import'?'selected':''}>Legacy inventory import</option></select></label>
        <label>Partner listing URL <small>Optional · only for authorised partner listings</small><input name="partner_listing_url" type="url" value="${esc(state.editingHome?.partner_listing_url||'')}" placeholder="https://…"></label>
        <label class="stay-upload-zone"><span>PROPERTY PHOTOGRAPHY</span><input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple><small>${state.editingHome?'Optional when editing; current images are retained.':'Add up to 8 images · JPEG, PNG or WebP · maximum 8 MB each.'}</small></label>
        <label class="check-line stay-publish-check"><input name="publish_now" type="checkbox" ${state.editingHome?.status==='published'?'checked':''}> Publish after saving (admin approval)</label>
        <div class="stay-admin-save-row"><button class="btn btn-primary full-width">${state.editingHome?'Save property changes ↗':'Add property to inventory ↗'}</button>${state.editingHome?'<button type="button" class="btn btn-outline full-width" data-action="cancel-home-edit">Cancel editing</button>':''}</div>
      </form>
    </div>
    <div class="stay-admin-inventory-column"><div class="stay-admin-section-heading"><div><div class="eyebrow">LIVE INVENTORY CONTROL</div><h2>All properties</h2><p>Search, review, publish, pause and feature listings.</p></div><span class="stay-admin-number">02</span></div>
      <div class="stay-inventory-toolbar"><label><span>⌕</span><input name="admin-home-search" value="${esc(state.adminHomeSearch)}" placeholder="Search name, city, county or type…"></label><div class="stay-status-filters"><button type="button" data-action="admin-status-filter" data-status="all" class="${activeFilter==='all'?'active':''}">All <b>${state.adminHomes.length}</b></button><button type="button" data-action="admin-status-filter" data-status="published" class="${activeFilter==='published'?'active':''}">Published</button><button type="button" data-action="admin-status-filter" data-status="review" class="${activeFilter==='review'?'active':''}">Needs review</button><button type="button" data-action="admin-status-filter" data-status="paused" class="${activeFilter==='paused'?'active':''}">Paused</button></div></div>
      <div class="stay-inventory-list" id="stay-admin-inventory">${renderAdminHomeCards()}</div>
      <div class="stay-inventory-footnote">Inventory records come from the SongaHomes Supabase database. Only authorised admins can publish, pause or feature listings.</div>
    </div></div>
    <div class="panel-card enquiry-panel stay-admin-enquiries"><div class="stay-admin-section-heading"><div><div class="eyebrow">TRAVELLER INTEREST</div><h2>Property enquiries</h2><p>Follow up with people who have asked about a stay.</p></div><span class="stay-admin-number">03</span></div>${renderEnquiryRows(state.adminEnquiries,true)}</div>
  </section>`;
}
function renderEnquiryRows(rows,admin=false){
  if(!rows?.length)return '<div class="empty-inline">No property enquiries have been received yet.</div>';
  return `<div class="enquiry-list">${rows.map(e=>{const home=Array.isArray(e.home)?e.home[0]:e.home;return `<article class="enquiry-row"><div class="enquiry-row-top"><b>${esc(e.sender_name)}</b><span class="status-badge ${e.status==='new'?'warn':'neutral'}">${esc(e.status||'new')}</span></div>${admin&&home?`<small>${esc(home.title)} · ${esc(home.city||'')}</small>`:''}<p>${esc(e.message)}</p><div class="enquiry-contact"><a href="mailto:${esc(e.sender_email)}">${esc(e.sender_email)}</a>${e.sender_phone?` · <a href="tel:${esc(e.sender_phone)}">${esc(e.sender_phone)}</a>`:''}</div><small>${esc(new Date(e.created_at).toLocaleString())}</small><div class="host-row-actions"><button data-action="enquiry-status" data-id="${esc(e.id)}" data-status="contacted">Mark contacted</button><button data-action="enquiry-status" data-id="${esc(e.id)}" data-status="closed">Close</button></div></article>`;}).join('')}</div>`;
}
function adminRevenuePage() {
  if(!state.user)return accessRequired('Sign in to access revenue administration.');
  if(!state.isHomesAdmin)return `<section class="page-shell"><div class="empty-state"><span>◈</span><h2>Administrator access required.</h2><p>Revenue attribution is restricted to authorised administrators.</p></div></section>`;
  const events=state.revenueEvents||[]; const verified=events.filter(x=>x.verified_at&&x.credited_amount!=null&&x.credited_currency);
  const totals={clicks:events.filter(x=>x.event_type==='affiliate_click'||x.event_type==='sponsored_click').length,enquiries:events.filter(x=>x.event_type==='property_enquiry').length,impressions:events.filter(x=>x.event_type==='ad_impression').length};
  const revenueByCurrency=Object.entries(verified.reduce((acc,x)=>{const c=String(x.credited_currency).toUpperCase();acc[c]=(acc[c]||0)+Number(x.credited_amount||0);return acc;},{})).sort((a,b)=>a[0].localeCompare(b[0]));
  const revenueSummary=revenueByCurrency.length?revenueByCurrency.map(([currency,amount])=>money(amount,currency)).join(' · '):'—';
  const rows=events.map(e=>{
    const credited=Boolean(e.verified_at&&e.credited_amount!=null&&e.credited_currency);
    return `<tr><td>${esc(e.event_type)}</td><td>${esc(e.source)}</td><td>${esc(e.placement||'—')}</td><td>${credited?money(e.credited_amount,e.credited_currency):`<form class="revenue-verify-form" data-form="revenue-verify"><input type="number" name="amount" min="0.01" step="0.01" required aria-label="Partner-confirmed amount" placeholder="Amount"><select name="currency" aria-label="Credit currency"><option>EUR</option><option>USD</option><option>GBP</option><option>KES</option><option>CHF</option><option>AED</option><option>TZS</option><option>UGX</option></select><button class="btn btn-outline" data-action="verify-revenue" data-id="${esc(e.id)}" type="button">Verify payout</button></form>`}</td><td>${e.verified_at?esc(new Date(e.verified_at).toLocaleDateString()):'Unverified'}<small>${esc(new Date(e.created_at).toLocaleDateString())}</small></td></tr>`;
  }).join('');
  return `<section class="page-shell admin-page"><div class="dashboard-heading"><div><div class="eyebrow">SONGA COMMAND / COMMERCIAL INTELLIGENCE</div><h1>Revenue, with receipts.</h1><p>Separate tracked interest from partner-confirmed revenue. No estimated clicks are shown as earnings.</p></div><span class="admin-pill">ADMIN</span></div><div class="revenue-stat-grid"><div><small>TRACKED AD / AFFILIATE CLICKS</small><b>${totals.clicks}</b></div><div><small>PROPERTY ENQUIRIES</small><b>${totals.enquiries}</b></div><div><small>PROVIDER-REPORTED AD IMPRESSIONS</small><b>${totals.impressions}</b></div><div><small>VERIFIED REVENUE · BY CURRENCY</small><b>${revenueSummary}</b></div></div><div class="panel-card"><div class="eyebrow">ATTRIBUTION EVENTS</div><h3>Recent commercial activity</h3><p class="form-help">Use “Verify payout” only after checking a partner statement, booking report or ad-network payout. Enter the actual credited amount and currency.</p><div class="admin-table-wrap"><table class="data-table"><thead><tr><th>Event</th><th>Source</th><th>Placement</th><th>Credited amount</th><th>Verification / event date</th></tr></thead><tbody>${rows||'<tr><td colspan="5">No attribution events recorded yet.</td></tr>'}</tbody></table></div></div><p class="data-note">Affiliate clicks and enquiries are not revenue. Revenue is counted only after a partner-confirmed amount has been entered and verified. Different currencies are shown separately; no exchange-rate conversion is assumed.</p></section>`;
}
function servicesPage() {
  return `<section class="page-shell services-page">${pageTitle('SONGA TRAVEL DESK / CONNECTED SERVICES','The details around<br><em>your journey.</em>','Discover services and partners that can help before, during or after a flight. Sponsored and affiliate destinations are labelled.')}<div class="service-grid"><article><div class="service-icon">✦</div><span class="eyebrow">TRAVEL ASSISTANCE</span><h3>Flight disruption support.</h3><p>Understand your flight information and explore independent assistance options where available.</p>${CONFIG.airhelpUrl?`<a class="btn btn-primary" href="${safeURL(CONFIG.airhelpUrl)}" target="_blank" rel="noopener sponsored" data-partner="airhelp">Explore AirHelp ↗</a>`:'<span class="muted-note">AirHelp referral URL is not configured.</span>'}</article><article><div class="service-icon">⌂</div><span class="eyebrow">ACCOMMODATION</span><h3>Find somewhere to stay.</h3><p>Discover direct host listings in SongaHomes and authorised accommodation partner referrals.</p><a class="btn btn-primary" href="/homes" data-route="/homes">Explore SongaHomes ↗</a></article><article><div class="service-icon">◈</div><span class="eyebrow">PARTNER COMMERCE</span><h3>Explore travel partners.</h3><p>Use relevant partner links when they are configured and approved. Songa tracks referral attribution without selling private itinerary data.</p>${CONFIG.bookingAffiliateUrl?`<a class="btn btn-outline" href="${safeURL(CONFIG.bookingAffiliateUrl)}" target="_blank" rel="noopener sponsored" data-partner="booking">Explore stays ↗</a>`:'<span class="muted-note">Additional affiliate links are added after partner approval.</span>'}</article></div>${adSlot('travel')}<div class="inline-warning">Affiliate commissions, partner inventory and booking availability depend on each provider’s current terms. A referral click is not a confirmed booking.</div></section>`;
}
function accountPage() {
  if(state.user){ const displayName=esc(state.user.user_metadata?.full_name||state.user.email||'traveller'); return `<section class="page-shell account-page">${pageTitle('ACCOUNT / YOUR SONGA PROFILE',`Welcome back,<br><em>${displayName}.</em>`,'Your account keeps your flight watches and property enquiries connected.')}<div class="account-card"><div><small>ACCOUNT EMAIL</small><b>${esc(state.user.email)}</b></div><div><small>ACCOUNT ID</small><b class="mono">${esc(state.user.id)}</b></div><div class="account-actions"><a class="btn btn-outline" href="/my-journeys" data-route="/my-journeys">My journeys</a><a class="btn btn-outline" href="/profile" data-route="/profile">Travel preferences</a><a class="btn btn-outline" href="/whatsapp" data-route="/whatsapp">WhatsApp alerts</a><a class="btn btn-outline" href="/host" data-route="/host">Host Studio</a><button class="btn btn-primary" data-action="sign-out">Sign out</button></div></div></section>`; }
  return `<section class="page-shell account-page"><div class="account-layout"><div class="account-copy">${pageTitle('SONGA ACCOUNT / PRIVATE BY DESIGN','Keep your journey<br><em>in view.</em>','Sign in to save flights, manage property listings and follow your enquiries across devices.')}<p class="account-promise">◈ Your private travel data stays connected to your account. Songa does not sell personal flight histories to advertisers.</p></div><div class="account-card"><div class="account-tabs"><button class="active" data-action="auth-mode" data-mode="signin">Sign in</button><button data-action="auth-mode" data-mode="signup">Create account</button></div><form data-form="auth" id="auth-form"><label>Email address<input type="email" name="email" autocomplete="email" required></label><label>Password<input type="password" name="password" autocomplete="current-password" minlength="8" required></label><button type="submit" class="btn btn-primary full-width">Sign in ↗</button><button type="button" class="text-link forgot-password-link" data-action="forgot-password">Forgot password?</button></form><div class="auth-divider"><span>OR</span></div><button class="btn btn-outline full-width" data-action="google-auth">Continue with Google</button><p class="form-help">Google sign-in must be enabled in the existing Supabase Auth project.</p></div></div></section>`;
}
function profilePage() {
  if(!state.user)return accessRequired('Sign in to manage your travel profile.');
  const p=state.travellerProfile||{};
  const interests=['Adventure','Culture','Food','Family travel','Business travel','Beach escapes','Nature','Luxury','Budget travel','City breaks'];
  const selectedInterests=Array.isArray(p.travel_interests)?p.travel_interests:[];
  return `<section class="page-shell account-page">${pageTitle('TRAVELLER PROFILE / PERSONALISATION','Your journey,<br><em>your preferences.</em>','Save the details that help Songa make more relevant flight, destination and accommodation suggestions. You control what is stored.')}<form class="panel-form profile-form" data-form="profile"><div class="form-grid-2"><label>Display name<input name="display_name" maxlength="80" value="${esc(p.display_name||state.user.user_metadata?.full_name||'')}" placeholder="How should Songa address you?"></label><label>Home airport (IATA code)<input name="home_airport" maxlength="3" pattern="[A-Za-z]{3}" value="${esc(p.home_airport||'')}" placeholder="e.g. NBO"></label></div><label>Preferred currency<select name="preferred_currency">${['KES','USD','EUR','GBP','TZS','UGX','AED','ZAR','CHF','CAD','AUD'].map(c=>`<option ${String(p.preferred_currency||'KES').toUpperCase()===c?'selected':''}>${c}</option>`).join('')}</select></label><fieldset class="interest-fieldset"><legend>Travel interests</legend><div class="interest-grid">${interests.map(x=>`<label class="interest-option"><input type="checkbox" name="travel_interests" value="${x}" ${selectedInterests.includes(x)?'checked':''}> ${x}</label>`).join('')}</div></fieldset><button class="btn btn-primary">Save travel preferences ↗</button><p class="form-help">These preferences are stored in your Songa account and used to personalise your own experience. They are not sold to advertisers.</p></form></section>`;
}
function whatsappPage() {
  if(!state.user)return accessRequired('Sign in to connect WhatsApp flight alerts.');
  const c=state.whatsappConnection;
  const verified=c?.status==='verified';
  const pending=c?.status==='pending_verification';
  return `<section class="page-shell account-page">${pageTitle('SONGA WHATSAPP / FLIGHT COMPANION','Important changes,<br><em>where you are.</em>','Connect your WhatsApp number to receive flight notifications. You must verify the number and explicitly enable the alerts you want.')}<div class="account-card whatsapp-card"><div class="whatsapp-status-row"><div><small>CONNECTION STATUS</small><b>${verified?'Connected':pending?'Verification pending':'Not connected'}</b></div><span class="status-badge ${verified?'good':pending?'warn':'neutral'}">${verified?'VERIFIED':pending?'PENDING':'NOT LINKED'}</span></div>${verified?`<div><small>CONNECTED NUMBER</small><b class="mono">${esc(c.phone||'')}</b></div><div><small>NOTIFICATIONS</small><b>${c.notificationsEnabled?'Enabled with your consent':'Paused'}</b></div><form data-form="whatsapp-preferences"><fieldset class="interest-fieldset"><legend>Notification preferences</legend><label class="interest-option"><input type="checkbox" name="notifyDelayChanges" ${c.preferences?.notifyDelayChanges?'checked':''}> Delay and schedule changes</label><label class="interest-option"><input type="checkbox" name="notifyCancellationDiversion" ${c.preferences?.notifyCancellationDiversion?'checked':''}> Cancellations and diversions</label><label class="interest-option"><input type="checkbox" name="notifyDepartureChanges" ${c.preferences?.notifyDepartureChanges?'checked':''}> Departure-time updates</label><label class="interest-option"><input type="checkbox" name="notifyArrivalUpdates" ${c.preferences?.notifyArrivalUpdates?'checked':''}> Arrival updates</label></fieldset><label class="interest-option consent-option"><input type="checkbox" name="consent" ${c.notificationsEnabled?'checked':''}> I consent to receive the selected Songa flight notifications on this WhatsApp number.</label><button class="btn btn-primary">Save notification preferences ↗</button></form><button class="btn btn-outline" data-action="whatsapp-disconnect">Disconnect WhatsApp</button>`:pending?`<p>A verification message has been requested for <strong>${esc(c.phone||'your number')}</strong>. Enter the six-digit code sent to WhatsApp.</p><form data-form="whatsapp-verify"><label>WhatsApp number<input name="phone" value="${esc(c.phone||'')}" required placeholder="+254712345678"></label><label>Verification code<input name="code" inputmode="numeric" pattern="[0-9]{6}" minlength="6" maxlength="6" required placeholder="123456"></label><button class="btn btn-primary">Verify number ↗</button></form><button class="text-link" data-action="whatsapp-refresh">Refresh connection status</button>`:`<form data-form="whatsapp-start"><label>WhatsApp number in international format<input name="phone" type="tel" required placeholder="+254712345678" autocomplete="tel"></label><button class="btn btn-primary">Send verification code ↗</button></form><p class="form-help">Use the full international format, including + and country code. You choose whether to enable notifications after verification.</p>`}<p class="data-note">${state.whatsappConfigured?'The existing Songa WhatsApp service reports that its messaging provider is configured.':'WhatsApp delivery still depends on the existing Supabase Edge Function and provider credentials.'} Songa will not send alerts until the number is verified and consent is recorded.</p></div></section>`;
}
async function loadTravellerProfile(){
  state.travellerProfile=null;
  if(!state.user||!READY)return;
  try{
    const rows=await rest('songa_traveller_profiles',`select=user_id,display_name,home_airport,preferred_currency,travel_interests,updated_at&user_id=eq.${encodeURIComponent(state.user.id)}&limit=1`);
    if(rows[0]){state.travellerProfile=rows[0];return;}
    const metadataName=String(state.user.user_metadata?.full_name||state.user.user_metadata?.name||'').trim().slice(0,80);
    const fallbackName=metadataName||String(state.user.email||'').split('@')[0].slice(0,80)||null;
    const profile={user_id:state.user.id,display_name:fallbackName,home_airport:null,preferred_currency:'KES',travel_interests:[],updated_at:new Date().toISOString()};
    const created=await rest('songa_traveller_profiles','',{method:'POST',body:profile,prefer:'resolution=merge-duplicates,return=representation'});
    state.travellerProfile=created?.[0]||profile;
  }catch(e){
    state.travellerProfile={display_name:state.user.user_metadata?.full_name||null,preferred_currency:'KES',travel_interests:[]};
    state.notice='Your account is signed in, but the traveller profile could not be synchronised. Check that the Songa personalisation migration is applied.';
  }
}
async function loadWhatsAppStatus(){
  state.whatsappConnection=null;state.whatsappConfigured=false;
  if(!state.user||!READY)return;
  try{const data=await fn(CONFIG.whatsappLinkFunction,{action:'status'});state.whatsappConnection=data.connection||null;state.whatsappConfigured=Boolean(data.twilioConfigured);}
  catch(e){state.notice='WhatsApp connection status is unavailable: '+e.message;}
}
function accessRequired(message) { return `<section class="page-shell"><div class="empty-state"><span>◈</span><h2>${esc(message)}</h2><a class="btn btn-primary" href="/account" data-route="/account">Sign in ↗</a></div></section>`; }
function calendarPage() {
  if(!state.user)return accessRequired('Sign in to view your travel calendar.');
  return `<section class="page-shell dark-page">${pageTitle('MY JOURNEYS / TRAVEL CALENDAR','Your travel,<br><em>at a glance.</em>','A simple calendar view built from the flights saved to your Songa account.')}<div class="calendar-list">${state.watchlist.length?state.watchlist.map(f=>`<article>${flightCard(f)}</article>`).join(''):'<div class="empty-state"><span>▦</span><h3>Your calendar is clear.</h3><p>Watch flights to bring journeys into this space.</p><a class="btn btn-primary" href="/flights/search" data-route="/flights/search">Search flights ↗</a></div>'}</div></section>`;
}
function connectPage() {
  return `<section class="page-shell dark-page">${pageTitle('SONGA CONNECT / PARTNER NETWORK','A better arrival<br><em>for every guest.</em>','Songa Connect is the partner layer for accommodation hosts, hotels and transfer operators. Start with guest enquiries and arrival coordination.')}<div class="connect-grid"><article><span class="eyebrow">HOSTS & PROPERTY MANAGERS</span><h3>Guest arrival coordination</h3><p>Connect a guest’s arrival details to a property enquiry only with their permission. Keep contact and check-in instructions in one workspace.</p><a class="btn btn-outline" href="/host" data-route="/host">Open Host Studio ↗</a></article><article><span class="eyebrow">HOTELS & TRANSFERS</span><h3>Partner with Songa</h3><p>Reach travellers when they are planning or arriving. Contact Songa to discuss a pilot, partner listings or direct referral arrangements.</p><a class="btn btn-primary" href="mailto:partners@songa.co.ke?subject=Songa%20Connect%20Partner%20Enquiry">Discuss a partnership ↗</a></article></div><p class="data-note">Songa Connect does not currently represent a live airport dispatch network, escrow service or verified driver network. Such operations require contracted partners and their own compliance controls.</p></section>`;
}
function aboutPage() { return `<section class="page-shell about-page">${pageTitle('ABOUT SONGA / JOURNEY INTELLIGENCE','The journey is more<br><em>than the flight.</em>','Songa brings together the moments before departure, the flight itself and the place waiting at the other end.')}<div class="about-body"><p>Songa is building a connected travel experience for people who want clearer flight information, practical travel guidance and a better way to discover somewhere to stay.</p><p>Our two central experiences are Flight Intelligence and SongaHomes. Flight Intelligence helps travellers search and follow provider-backed flight information. SongaHomes helps people discover apartments, rentals, short stays and holiday homes in Kenya and worldwide.</p><p>We believe travel tools should be useful before they are commercial. Property listings are free during the launch stage. Travel partners and advertising are clearly labelled, and personal itineraries are not sold to advertisers.</p><a class="btn btn-primary" href="/flights/search" data-route="/flights/search">Explore Songa ↗</a></div></section>`; }
function privacyPage() { return `<section class="page-shell privacy-page">${pageTitle('PRIVACY / YOUR INFORMATION','Your journey is<br><em>yours.</em>','A practical overview of how Songa handles account information, flight watches, home enquiries and commercial attribution.')}<div class="privacy-content"><h2>Information you provide</h2><p>Account details, saved flights, travel preferences, property listing details and enquiries are used to provide the services you request.</p><h2>Property enquiries</h2><p>When you send an enquiry, the details you choose to provide are shared with the host or listing partner responsible for that property.</p><h2>Flight information</h2><p>Flight searches are sent to the configured flight data provider. A host or external partner should not receive your personal itinerary unless you explicitly choose to share it.</p><h2>Advertising and referrals</h2><p>Songa may use contextual advertisements, sponsored placements and affiliate links. These are labelled. Songa does not sell personal flight histories to advertisers. Advertising cookies and consent requirements must be configured for the applicable markets before personalised advertising is enabled.</p><h2>Optional analytics</h2><p>Where configured, Songa asks before enabling optional Google Analytics measurement. Choosing essential-only keeps analytics disabled. A separate certified consent-management platform is required before enabling personalised advertising for markets where it is required.</p><button class="btn btn-outline" data-action="analytics-reset">Review optional analytics choice</button><h2>Your controls</h2><p>You may manage your Songa account, saved flights and listing information. For privacy requests, contact <a href="mailto:privacy@songa.co.ke">privacy@songa.co.ke</a>.</p></div></section>`; }
function termsPage() { return `<section class="page-shell privacy-page">${pageTitle('TERMS / USING SONGA','Travel with<br><em>clear expectations.</em>','These terms explain the current Songa Flight Intelligence and SongaHomes discovery services.')}<div class="privacy-content"><h2>Flight information</h2><p>Flight information is supplied by third-party aviation providers and may be delayed, incomplete or unavailable. Songa does not operate aircraft, control airline schedules or guarantee status accuracy. Always confirm important operational information with your airline or airport.</p><h2>Accommodation listings</h2><p>Property details, photographs, prices and availability may be supplied by hosts, agents or approved partners. Songa does not independently verify every listing and does not guarantee property condition, availability, pricing or host behaviour. Contact the listing owner or partner and confirm all terms before paying.</p><h2>Bookings and payments</h2><p>A property enquiry or external partner click is not a booking confirmation. Songa only treats a reservation or payment as confirmed when the relevant authorised provider or payment system confirms it.</p><h2>Partner links and advertising</h2><p>Some links may be affiliate links or sponsored placements. Songa may earn a commission or fee where disclosed. Sponsored content is labelled. Users should review the partner's own terms before transacting.</p><h2>AI guidance</h2><p>Songa AI provides informational assistance. It does not make airline decisions, provide legal advice, guarantee compensation or independently perform bookings, cancellations, rebookings or refunds.</p><h2>Contact</h2><p>For questions about these terms, contact <a href="mailto:hello@songa.co.ke">hello@songa.co.ke</a>.</p></div></section>`; }
function notFoundPage() { return `<section class="page-shell"><div class="empty-state"><span>404</span><h2>This route is not on our map.</h2><p>Let's get you back to the journey.</p><a class="btn btn-primary" href="/" data-route="/">Go to Songa ↗</a></div></section>`; }
function adSlot(kind) {
  const slot=kind==='homes'?CONFIG.adsenseHomesSlot:CONFIG.adsenseTravelSlot;
  if(CONFIG.adsenseClient&&CONFIG.adsenseCmpReady===true&&slot)return `<div class="ad-slot"><small>ADVERTISEMENT</small><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(CONFIG.adsenseClient)}" data-ad-slot="${esc(slot)}" data-ad-format="auto" data-full-width-responsive="true"></ins></div>`;
  return '';
}
function render() {
  const kind=routeKind(); let body='';
  if(kind==='home')body=homePage();
  else if(kind==='flight-search')body=flightSearchPage();
  else if(kind==='flight-detail')body=flightDetailPage();
  else if(kind==='watchlist')body=watchlistPage();
  else if(kind==='disruptions')body=disruptionsPage();
  else if(kind==='ai')body=aiPage();
  else if(kind==='homes')body=homesPage();
  else if(kind==='home-detail')body=homeDetailPage();
  else if(kind==='host')body=hostPage();
  else if(kind==='admin-homes')body=adminHomesPage();
  else if(kind==='admin-revenue')body=adminRevenuePage();
  else if(kind==='services')body=servicesPage();
  else if(kind==='account')body=accountPage();
  else if(kind==='profile')body=profilePage();
  else if(kind==='whatsapp')body=whatsappPage();
  else if(kind==='calendar')body=calendarPage();
  else if(kind==='connect')body=connectPage();
  else if(kind==='about')body=aboutPage();
  else if(kind==='privacy')body=privacyPage();
  else if(kind==='terms')body=termsPage();
  else body=notFoundPage();
  app.innerHTML=shell(body); document.documentElement.classList.remove("songa-feed-immersive"); document.documentElement.dataset.theme=state.theme; document.documentElement.dataset.workspace=['home','ai'].includes(kind)?'true':'false';
  if(kind==='home')setupSongaFeedVideos();
  if(CONFIG.adsenseClient&&CONFIG.adsenseCmpReady===true&&document.querySelector('.adsbygoogle')) { loadAdsense(); }
  if(kind==='homes'&&state.homesLoaded) {const g=document.getElementById('homes-grid');if(g)g.innerHTML=renderHomesCards();}
  if(kind==='ai'||kind==='home')scrollAi();
}
let adsLoaded=false; let adsReady=false;
function loadAdsense(){
  if(!adsLoaded){adsLoaded=true;const script=document.createElement('script');script.async=true;script.src=`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(CONFIG.adsenseClient)}`;script.crossOrigin='anonymous';script.onload=()=>{adsReady=true;queueAds();};document.head.appendChild(script);}
  else if(adsReady)queueAds();
}
function queueAds(){document.querySelectorAll('.adsbygoogle:not([data-ads-queued])').forEach(el=>{try{(window.adsbygoogle=window.adsbygoogle||[]).push({});el.dataset.adsQueued='true';}catch{/* Ad provider may reject an unconfigured/duplicate slot. */}});}
function scrollAi(){const el=document.getElementById('ai-messages');if(el)el.scrollTop=el.scrollHeight;}
async function loadWatchlist() {
  state.watchlist=[]; if(!state.user||!READY)return;
  try {
    const select='id,user_id,flight_id,active,watched_at,stopped_at,flights(id,provider,provider_flight_id,ident,origin,destination,scheduled_departure,scheduled_arrival,estimated_departure,estimated_arrival,actual_departure,actual_arrival,status,airline,airline_code,origin_city,destination_city,duration,terminal,gate,last_provider_update,last_checked_at,aircraft,aircraft_registration)';
    const rows=await rest('flight_watches',`select=${encodeURIComponent(select)}&active=eq.true&order=watched_at.desc`);
    state.watchlist=rows.map(w=>{const f=Array.isArray(w.flights)?w.flights[0]:w.flights;if(!f)return null;return {...normalizeFlight({id:f.provider_flight_id||f.id,providerFlightId:f.provider_flight_id||f.id,flightNumber:f.ident,airline:f.airline,airlineCode:f.airline_code,origin:{code:f.origin,city:f.origin_city,scheduledTime:f.scheduled_departure,estimatedTime:f.estimated_departure,actualTime:f.actual_departure},destination:{code:f.destination,city:f.destination_city,scheduledTime:f.scheduled_arrival,estimatedTime:f.estimated_arrival,actualTime:f.actual_arrival},date:(f.scheduled_departure||f.estimated_departure||f.actual_departure||f.scheduled_arrival||w.watched_at||'').slice(0,10),status:f.status,duration:f.duration,terminal:f.terminal,gate:f.gate,source:f.provider,lastUpdatedAt:f.last_provider_update||f.last_checked_at||w.watched_at}),_watchId:w.id,providerFlightId:f.provider_flight_id||f.id};}).filter(Boolean);
  } catch(e) { state.notice='Your saved flights could not be loaded: '+e.message; }
}
async function addWatch(flight) {
  if(!state.user){routeTo('/account');state.notice='Sign in before saving a flight to your watchlist.';render();return;}
  if(!READY)throw new Error('Flight Watch requires the existing Supabase project connection.');
  const provider=flight.source||'FlightAware AeroAPI';
  let existing=await rest('flights',`select=id&provider=eq.${encodeURIComponent(provider)}&provider_flight_id=eq.${encodeURIComponent(flight.providerFlightId||flight.id)}&limit=1`);
  let flightId=existing[0]?.id;
  if(!flightId){
    const payload={provider,provider_flight_id:flight.providerFlightId||flight.id||null,ident:flight.flightNumber,origin:flight.origin.code,destination:flight.destination.code,scheduled_departure:flight.scheduledDeparture||flight.origin.scheduledTime||null,scheduled_arrival:flight.scheduledArrival||flight.destination.scheduledTime||null,estimated_departure:flight.estimatedDeparture||null,estimated_arrival:flight.estimatedArrival||null,actual_departure:flight.actualDeparture||null,actual_arrival:flight.actualArrival||null,status:flight.status,delay_minutes:flight.departureDelayMinutes??null,diverted:flight.status==='Diverted',cancelled:flight.status==='Cancelled',last_provider_update:flight.lastUpdatedAt, last_checked_at:new Date().toISOString(),airline:flight.airline,airline_code:flight.airlineCode,origin_city:flight.origin.city,destination_city:flight.destination.city,duration:flight.duration,terminal:flight.terminal,gate:flight.gate,aircraft:flight.aircraft,aircraft_registration:flight.aircraftRegistration};
    const created=await rest('flights','',{method:'POST',body:payload}); flightId=created[0]?.id; if(!flightId)throw new Error('Could not save the flight record.');
  }
  const dupe=await rest('flight_watches',`select=id&user_id=eq.${encodeURIComponent(state.user.id)}&flight_id=eq.${encodeURIComponent(flightId)}&active=eq.true&limit=1`);
  if(!dupe.length)await rest('flight_watches','',{method:'POST',body:{user_id:state.user.id,flight_id:flightId,whatsapp_contact_id:null,email_enabled:true,whatsapp_enabled:false,alert_on_delay:true,alert_on_cancellation:true,alert_on_diversion:true,alert_on_schedule_change:true,active:true,watched_at:new Date().toISOString(),stopped_at:null}});
  await loadWatchlist();
}
async function removeWatch(id) { await rest('flight_watches',`id=eq.${encodeURIComponent(id)}&user_id=eq.${encodeURIComponent(state.user.id)}`,{method:'PATCH',body:{active:false,stopped_at:new Date().toISOString()},prefer:'return=minimal'}); await loadWatchlist(); }
async function uploadHomeImages(homeId, files) {
  if(!files?.length)return [];
  if(files.length>8)throw new Error('Choose up to 8 photos per listing.');
  const out=[];
  for(let i=0;i<files.length;i++){
    const file=files[i]; if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>8*1024*1024)throw new Error('Photos must be JPEG, PNG or WebP and no larger than 8 MB each.');
    const ext=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg';
    const path=`${state.user.id}/${homeId}/${Date.now()}-${i}.${ext}`;
    const r=await fetch(`${BASE}/storage/v1/object/songa-homes/${path}`,{method:'POST',headers:authHeaders({'x-upsert':'false','Content-Type':file.type}),body:file});
    const data=await r.json().catch(()=>null); if(!r.ok)throw new Error(data?.message||'Property photo upload failed.');
    out.push({home_id:homeId,storage_path:path,public_url:`${BASE}/storage/v1/object/public/songa-homes/${path}`,sort_order:i});
  }
  if(out.length)await rest('songa_home_images','',{method:'POST',body:out,prefer:'return=minimal'});
  return out;
}
async function saveProperty(form, admin=false, editingId=null) {
  const fd=new FormData(form); const files=form.querySelector('[name=photos]')?.files||[];
  const title=String(fd.get('title')||'').trim();const description=String(fd.get('description')||'').trim();
  if(title.length<4||description.length<20)throw new Error('Add a property title and a description of at least 20 characters.');
  const contactEmail=String(fd.get('contact_email')||'').trim();
  if(!editingId&&!files.length)throw new Error('Add at least one property photo before submitting a new listing.');
  const payload={...(editingId?{}:{owner_id:state.user.id}),title,description,city:String(fd.get('city')||'').trim(),country:String(fd.get('country')||'Kenya').trim(),address:String(fd.get('address')||'').trim(),property_type:String(fd.get('property_type')||'Apartment'),currency:String(fd.get('currency')||'KES'),nightly_rate:Number(fd.get('nightly_rate')),bedrooms:Number(fd.get('bedrooms')||0),bathrooms:Number(fd.get('bathrooms')||0),max_guests:Number(fd.get('max_guests')||2),amenities:String(fd.get('amenities')||'').split(',').map(x=>x.trim()).filter(Boolean),host_type:String(fd.get('host_type')||'individual'),host_display_name:String(fd.get('host_display_name')||state.user.email||'Songa host').trim(),available:true,status:'draft',rental_period:String(fd.get('rental_period')||'night'),county:String(fd.get('county')||'').trim()||null,neighborhood:String(fd.get('neighborhood')||'').trim()||null,contact_phone:String(fd.get('contact_phone')||'').trim()||null,whatsapp_number:String(fd.get('whatsapp_number')||'').trim()||null,listing_source:admin?String(fd.get('listing_source')||state.editingHome?.listing_source||'admin'):'direct_host',partner_listing_url:admin?(String(fd.get('partner_listing_url')||'').trim()||null):null,slug:editingId?(state.editingHome?.slug||slugify(title+'-'+(fd.get('city')||''))+'-'+Math.random().toString(36).slice(2,6)):slugify(title+'-'+(fd.get('city')||''))+'-'+Math.random().toString(36).slice(2,6)};
  if(contactEmail)payload.contact_email=contactEmail;else if(!editingId)payload.contact_email=String(state.user.email||'').trim();
  if(!payload.city||!payload.country||(!editingId&&!payload.contact_email)||!Number.isFinite(payload.nightly_rate)||payload.nightly_rate<=0)throw new Error('Complete the location, contact and price fields with valid values.');
  let id=editingId;
  if(editingId){payload.status=admin&&fd.get('publish_now')==='on'?'published':'draft';await rest('songa_homes',`id=eq.${encodeURIComponent(editingId)}${admin?'':`&owner_id=eq.${encodeURIComponent(state.user.id)}`}`,{method:'PATCH',body:payload,prefer:'return=minimal'});}
  else {const rows=await rest('songa_homes','',{method:'POST',body:payload});id=rows[0]?.id;if(!id)throw new Error('The property record was not created.');}
  await uploadHomeImages(id,files);
  if(!editingId&&admin&&fd.get('publish_now')==='on')await rest('songa_homes',`id=eq.${encodeURIComponent(id)}`,{method:'PATCH',body:{status:'published'},prefer:'return=minimal'});
  await track('property_listing_created',payload.listing_source,'host-studio',{property_id:id});
  return id;
}
async function sendEnquiry(form) {
  const fd=new FormData(form); const propertyId=form.dataset.property;
  const payload={property_id:propertyId,user_id:state.user?.id||null,sender_name:String(fd.get('name')||'').trim(),sender_email:String(fd.get('email')||'').trim(),sender_phone:String(fd.get('phone')||'').trim()||null,message:String(fd.get('message')||'').trim(),enquiry_source:'songa-homes'};
  await rest('songa_home_enquiries','',{method:'POST',body:payload,prefer:'return=minimal'});
  await track('property_enquiry','direct_host','property-detail',{property_id:propertyId});
}
async function loadConnectData(){/* Connect is a partner enquiry surface until operational partners are contracted. */}
async function saveTravellerProfile(form){
  if(!state.user)throw new Error('Sign in to save travel preferences.');
  const fd=new FormData(form);
  const payload={user_id:state.user.id,display_name:String(fd.get('display_name')||'').trim()||null,home_airport:String(fd.get('home_airport')||'').trim().toUpperCase()||null,preferred_currency:String(fd.get('preferred_currency')||'KES').toUpperCase(),travel_interests:fd.getAll('travel_interests').map(String).slice(0,10),updated_at:new Date().toISOString()};
  if(payload.home_airport&&!/^[A-Z]{3}$/.test(payload.home_airport))throw new Error('Enter a valid three-letter IATA airport code, such as NBO.');
  await rest('songa_traveller_profiles','',{method:'POST',body:payload,prefer:'resolution=merge-duplicates,return=minimal'});
  state.travellerProfile=payload;
}
async function startWhatsAppLink(form){
  if(!state.user)throw new Error('Sign in before connecting WhatsApp.');
  const phone=String(new FormData(form).get('phone')||'').trim();
  const data=await fn(CONFIG.whatsappLinkFunction,{action:'start',phone});
  if(!data.ok)throw new Error(data.message||'WhatsApp verification could not be started.');
  await loadWhatsAppStatus();
}
async function verifyWhatsAppLink(form){
  const fd=new FormData(form);const phone=String(fd.get('phone')||'').trim();const code=String(fd.get('code')||'').trim();
  const data=await fn(CONFIG.whatsappLinkFunction,{action:'verify',phone,code});
  if(!data.ok)throw new Error(data.message||'WhatsApp verification failed.');
  await loadWhatsAppStatus();
}
async function saveWhatsAppPreferences(form){
  const fd=new FormData(form);const consent=fd.get('consent')==='on';
  await fn(CONFIG.whatsappLinkFunction,{action:'preferences',consent,preferences:{notifyDelayChanges:fd.get('notifyDelayChanges')==='on',notifyCancellationDiversion:fd.get('notifyCancellationDiversion')==='on',notifyDepartureChanges:fd.get('notifyDepartureChanges')==='on',notifyArrivalUpdates:fd.get('notifyArrivalUpdates')==='on'}});
  await loadWhatsAppStatus();
}
function localDatePlus(days=0) {
  const d=new Date(); d.setDate(d.getDate()+days);
  const offset=d.getTimezoneOffset(); return new Date(d.getTime()-offset*60000).toISOString().slice(0,10);
}
function journeyFlightDate(text) {
  const explicit=String(text).match(/\b(20\d{2}-\d{2}-\d{2})\b/); if(explicit)return explicit[1];
  if(/\btomorrow\b/i.test(text))return localDatePlus(1);
  if(/\btoday\b|\btonight\b/i.test(text))return localDatePlus(0);
  return TODAY;
}
function looksLikeStayRequest(text) {
  return /\b(stay|airbnb|apartment|rental|rentals|bedroom|\d+\s*br\b|bedsitter|studio|villa|hotel|house|accommodation|short[ -]?stay|long[ -]?term|guest house|holiday home|cottage)\b/i.test(text);
}
function looksLikeFlightRequest(text) {
  return /\b(track|check|search|status|watch)\b.{0,24}\bflight\b|\bflight\b.{0,24}\b(status|delayed|delay|cancelled|canceled|diverted|boarding)\b|\b(delayed|cancelled|canceled|diverted)\s+flight\b/i.test(text) || /\b[A-Z]{1,3}\s?\d{1,4}\b/i.test(text);
}
async function handleJourneyMessage(text) {
  const message=String(text||'').trim(); if(!message||state.aiBusy)return;
  state.aiMessages.push({role:'user',content:message}); state.aiBusy=true; render(); scrollAi();
  try {
    const flightMatch=message.match(/\b([A-Z]{1,3}\s?\d{1,4})\b/i);
    if(looksLikeStayRequest(message) && flightMatch) {
      if(!READY)throw new Error('Songa needs its existing Supabase connection before it can check flight data and published stays together.');
      const flightNumber=flightMatch[1].toUpperCase().replace(/\s+/g,'');
      const date=journeyFlightDate(message);
      const flightData=await fn(CONFIG.flightSearchFunction,{flightNumber,travelDate:date});
      const flights=(flightData.flights||[]).map(normalizeFlight); state.flightResults=flights;
      if(flights[0]){state.selectedFlight=flights[0];sessionStorage.setItem('songa-selected-flight',JSON.stringify(flights[0]));}
      state.homeFilters=parseStayBrief(message); rememberStaySearch(state.homeFilters);
      if(!state.homeFilters.q && flights[0]?.destination?.city && flights[0].destination.city!=='Destination unavailable')state.homeFilters.q=flights[0].destination.city;
      if(!state.homeFilters.q){state.aiMessages.push({role:'assistant',content:`I checked ${flightNumber}${flights.length?' and found provider flight information':''}. Which city or neighbourhood should I search for your stay?` ,flights});return;}
      await loadHomes();
      const allMatches=filterHomeInventory(state.homes,state.homeFilters); const matches=allMatches.slice(0,4);
      const queryLabel=[state.homeFilters.q,state.homeFilters.bedrooms?`${state.homeFilters.bedrooms}+ bedrooms`:'',state.homeFilters.type,state.homeFilters.period==='month'?'monthly':state.homeFilters.period==='night'?'short stay':state.homeFilters.period==='week'?'weekly':''].filter(Boolean).join(' · ');
      const flightText=flights.length?`I found provider information for ${flightNumber} on ${date}.`:`I could not find a provider result for ${flightNumber} on ${date}.`;
      const stayText=matches.length?`I also found ${allMatches.length} published stay${allMatches.length===1?'':'s'} around ${queryLabel}.`:`I checked published SongaHomes listings around ${queryLabel}, but none matched all your filters yet.`;
      state.aiMessages.push({role:'assistant',content:`${flightText} ${stayText} Only published property records are shown below.`,flights,homes:matches,homeSearch:true});
    } else if(looksLikeStayRequest(message)) {
      state.homeFilters=parseStayBrief(message); rememberStaySearch(state.homeFilters);
      if(!state.homeFilters.q){state.aiMessages.push({role:'assistant',content:'Where are you looking to stay? Share a city or neighbourhood, plus your budget and whether you need a nightly, weekly or monthly stay. I will match that against published SongaHomes listings.'});return;}
      await loadHomes();
      const allMatches=filterHomeInventory(state.homes,state.homeFilters); const matches=allMatches.slice(0,4);
      const queryLabel=[state.homeFilters.q,state.homeFilters.bedrooms?`${state.homeFilters.bedrooms}+ bedrooms`:'',state.homeFilters.type,state.homeFilters.period==='month'?'monthly':state.homeFilters.period==='night'?'short stay':state.homeFilters.period==='week'?'weekly':''].filter(Boolean).join(' · ');
      let reply='I checked the published SongaHomes inventory';
      if(queryLabel)reply+=` for ${queryLabel}`;
      reply+=`. ${matches.length?`I found ${allMatches.length} matching ${allMatches.length===1?'listing':'listings'}. Here are the first ${matches.length}.`:'I could not find a published listing that matches every filter yet. You can loosen the location, bedroom or budget requirements.'}`;
      if(!READY)reply='SongaHomes is not connected to its listing database in this deployment yet. Once the existing Supabase connection and Homes migration are active, I can search real published properties here.';
      state.aiMessages.push({role:'assistant',content:reply,homes:READY?matches:[],homeSearch:true});
    } else if(looksLikeFlightRequest(message)) {
      const match=flightMatch;
      if(!match) {
        const reply=/delayed|delay|cancel|divert/i.test(message)
          ? 'Tell me the airline, flight number, route and the latest message you received. I can help you interpret the situation and identify the next things to check. For a live status lookup, include the flight number and travel date.'
          : 'Which flight should I look up? Send the airline flight number (for example KQ100, EK720 or BA63) and, if you know it, the travel date. I will check the latest available provider information.';
        state.aiMessages.push({role:'assistant',content:reply});
      } else {
        if(!READY)throw new Error('Flight search is not connected in this deployment yet.');
        const flightNumber=match[1].toUpperCase().replace(/\s+/g,''); const date=journeyFlightDate(message);
        const data=await fn(CONFIG.flightSearchFunction,{flightNumber,travelDate:date});
        const flights=(data.flights||[]).map(normalizeFlight); state.flightResults=flights; if(flights[0]){state.selectedFlight=flights[0];sessionStorage.setItem('songa-selected-flight',JSON.stringify(flights[0]));}
        state.aiMessages.push({role:'assistant',content:flights.length?`I found ${flights.length} provider result${flights.length===1?'':'s'} for ${flightNumber} on ${date}. The status and update time are shown below.`:`I could not find a matching provider result for ${flightNumber} on ${date}. Check the flight number and date, or try again closer to departure.`,flights});
      }
    } else {
      if(!READY)throw new Error('The Songa AI service is not connected in this deployment. You can still use the direct flight and published-stay search once their service configuration is enabled.');
      const payload={messages:state.aiMessages.slice(-10).map(m=>({role:m.role,content:m.content})),premium:false,flight:state.selectedFlight?{flightNumber:state.selectedFlight.flightNumber,airline:state.selectedFlight.airline,origin:state.selectedFlight.origin,destination:state.selectedFlight.destination,date:state.selectedFlight.date,dataMode:'live',status:state.selectedFlight.status,source:state.selectedFlight.source,lastUpdatedAt:state.selectedFlight.lastUpdatedAt}:null,traveller:state.travellerProfile?{homeAirport:state.travellerProfile.home_airport,preferredCurrency:state.travellerProfile.preferred_currency,travelInterests:state.travellerProfile.travel_interests}:null};
      const data=await fn(CONFIG.aiFunction,payload); state.aiMessages.push({role:'assistant',content:data.reply||'I could not prepare a response just now.'});
    }
  } catch(e) { state.aiMessages.push({role:'assistant',content:`I couldn't complete that just now. ${e.message}`}); }
  finally {state.aiBusy=false;render();scrollAi();}
}

async function sendAI(text) {
  if(!READY)throw new Error('Songa AI needs the existing Supabase Edge Function configuration.');
  state.aiMessages.push({role:'user',content:text}); state.aiBusy=true; render();
  try {
    const payload={messages:state.aiMessages.slice(-10).map(m=>({role:m.role,content:m.content})),premium:false,flight:state.selectedFlight?{flightNumber:state.selectedFlight.flightNumber,airline:state.selectedFlight.airline,origin:state.selectedFlight.origin,destination:state.selectedFlight.destination,date:state.selectedFlight.date,dataMode:'live',status:state.selectedFlight.status,source:state.selectedFlight.source,lastUpdatedAt:state.selectedFlight.lastUpdatedAt}:null};
    const data=await fn(CONFIG.aiFunction,payload);state.aiMessages.push({role:'assistant',content:data.reply||'I could not prepare a response just now.'});
  } catch(e){state.aiMessages.push({role:'assistant',content:`I couldn't reach the connected assistant service. ${e.message}`});}
  finally{state.aiBusy=false;render();scrollAi();}
}
async function routeAction(action,el) {
  try {
    if(action==='songa-feed-filter'){songaFeedUI.filter=['For You','Air','Homes','Dreams','Live'].includes(el.dataset.filter)?el.dataset.filter:'For You';songaFeedUI.commentPost='';render();}
    else if(action==='songa-feed-like'){const id=String(el.dataset.id||'');if(!id)return;if(songaFeedUI.likes.has(id))songaFeedUI.likes.delete(id);else songaFeedUI.likes.add(id);persistSongaFeedStore();const active=songaFeedUI.likes.has(id);el.classList.toggle('is-active',active);const icon=el.querySelector('span');if(icon)icon.textContent=active?'♥':'♡';}
    else if(action==='songa-feed-save'){const id=String(el.dataset.id||'');if(!id)return;if(songaFeedUI.saves.has(id))songaFeedUI.saves.delete(id);else songaFeedUI.saves.add(id);persistSongaFeedStore();const active=songaFeedUI.saves.has(id);el.classList.toggle('is-active',active);const icon=el.querySelector('span');if(icon)icon.textContent=active?'▣':'◇';}
    else if(action==='songa-feed-follow'){const creator=String(el.dataset.creator||'');if(!creator)return;if(songaFeedUI.follows.has(creator))songaFeedUI.follows.delete(creator);else songaFeedUI.follows.add(creator);persistSongaFeedStore();el.classList.toggle('is-active',songaFeedUI.follows.has(creator));const icon=el.querySelector('span');if(icon)icon.textContent=songaFeedUI.follows.has(creator)?'✓':'＋';}
    else if(action==='songa-feed-comment'){songaFeedUI.commentPost=String(el.dataset.id||'');render();}
    else if(action==='songa-feed-close-comments'){songaFeedUI.commentPost='';render();}
    else if(action==='songa-feed-share'){const post=songaFeedPostById(String(el.dataset.id||''));const url=post?.sourceUrl||location.href;try{if(navigator.share)await navigator.share({title:post?.title||post?.name||'Songa travel post',url});else{await navigator.clipboard.writeText(url);notice('Link copied.');}}catch(e){if(e?.name!=='AbortError')notice('The share link could not be copied.','error');}}
    else if(action==='theme'){state.theme=state.theme==='dark'?'light':'dark';localStorage.setItem('songa-theme',state.theme);render();}
    else if(action==='new-journey'){state.aiMessages=[];state.aiBusy=false;state.notice='';state.error='';render();}
    else if(action==='journey-use-watch'){const f=state.watchlist.find(x=>x.id===el.dataset.id);if(f){state.selectedFlight=f;await handleJourneyMessage(`Help me review my saved journey ${f.flightNumber}.`);}}
    else if(action==='journey-discovery-flight'){const f=state.journeyDiscoveryFlights.find(x=>x.id===el.dataset.id);if(f){state.selectedFlight=f;sessionStorage.setItem('songa-selected-flight',JSON.stringify(f));routeTo('/flights/'+encodeURIComponent(f.flightNumber.replace(/\s+/g,'-'))+'/'+(f.date||TODAY));}}
    else if(action==='refresh-journey-discovery'){state.journeyDiscoveryLoading=true;render();await loadJourneyDiscovery(true);render();}
    else if(action==='menu'){state.menuOpen=!state.menuOpen;render();}
    else if(action==='app-coming-soon'){notice(`${el.dataset.feature||'This service'} is being prepared for the Songa 3.0 launch. We will add the official link when it is ready.`);}
    else if(action==='dismiss-notice'){state.notice='';state.error='';render();}
    else if(action==='analytics-accept'){state.analyticsConsent='accepted';localStorage.setItem('songa-analytics-consent','accepted');initAnalytics();recordPageView();render();}
    else if(action==='analytics-reject'){state.analyticsConsent='rejected';localStorage.setItem('songa-analytics-consent','rejected');if(typeof window.gtag==='function')window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});render();}
    else if(action==='analytics-reset'){state.analyticsConsent='';localStorage.removeItem('songa-analytics-consent');if(typeof window.gtag==='function')window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});render();}
    else if(action==='show-flight-search'){document.querySelector('.flight-search-form input[name=flightNumber]')?.focus();}
    else if(action==='auth-mode'){const form=document.getElementById('auth-form');if(form){form.dataset.mode=el.dataset.mode;const btn=form.querySelector('button[type=submit]');if(btn)btn.textContent=el.dataset.mode==='signup'?'Create account ↗':'Sign in ↗';form.querySelector('input[name=password]').autocomplete=el.dataset.mode==='signup'?'new-password':'current-password';}document.querySelectorAll('.account-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.mode===el.dataset.mode));}
    else if(action==='google-auth'){if(!READY)throw new Error('Supabase is not configured.');location.href=`${BASE}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(location.origin+location.pathname)}&apikey=${encodeURIComponent(ANON)}`;}
    else if(action==='forgot-password'){const email=document.querySelector('#auth-form input[name=email]')?.value;if(!email)throw new Error('Enter your email address first.');const r=await fetch(`${BASE}/auth/v1/recover`,{method:'POST',headers:{apikey:ANON,'Content-Type':'application/json'},body:JSON.stringify({email,redirect_to:location.origin+'/account'})});if(!r.ok)throw new Error('Password reset request could not be sent.');notice('Password reset instructions have been requested. Check your email.');}
    else if(action==='sign-out'){if(READY&&state.session)await fetch(`${BASE}/auth/v1/logout`,{method:'POST',headers:authHeaders()});state.user=null;state.session=null;localStorage.removeItem(SESSION_KEY);state.watchlist=[];routeTo('/');}
    else if(action==='watch-flight'){const id=el.dataset.id;const f=[...state.flightResults,state.selectedFlight].find(x=>x&&x.id===id);if(!f)throw new Error('Flight details are no longer available. Search again.');await addWatch(f);notice(`${f.flightNumber} has been added to My Flights.`);render();}
    else if(action==='unwatch-flight'){await removeWatch(el.dataset.id);notice('Flight removed from your active watchlist.');render();}
    else if(action==='refresh-watchlist'){await loadWatchlist();render();}
    else if(action==='whatsapp-refresh'){await loadWhatsAppStatus();render();}
    else if(action==='whatsapp-disconnect'){await fn(CONFIG.whatsappLinkFunction,{action:'disconnect'});await loadWhatsAppStatus();notice('WhatsApp has been disconnected from your Songa account.');render();}
    else if(action==='open-flight'){const id=el.dataset.id;state.selectedFlight=state.flightResults.find(x=>x.id===id)||state.watchlist.find(x=>x.id===id)||state.watchlist.find(x=>x.providerFlightId===id)||null;if(state.selectedFlight){sessionStorage.setItem('songa-selected-flight',JSON.stringify(state.selectedFlight));routeTo('/flights/'+encodeURIComponent(state.selectedFlight.flightNumber.replace(/\s+/g,'-'))+'/'+(state.selectedFlight.date||TODAY));} }
    else if(action==='clear-home-filters'){state.homeFilters={q:'',county:'',type:'',period:'',max:'',currency:'KES',guests:'',bedrooms:''};render();}
    else if(action==='homes-quick-filter'){state.homeFilters={...state.homeFilters,...(el.dataset.period?{period:el.dataset.period}:{}),...(el.dataset.bedrooms?{bedrooms:el.dataset.bedrooms}:{}),...(el.dataset.type?{type:el.dataset.type}:{})};render();}
    else if(action==='stay-brief-chip'){const input=document.getElementById('stay-brief');if(input){input.value=el.dataset.brief||'';input.focus();}}
    else if(action==='stay-voice'){
      const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
      if(!Speech){notice('Voice typing is not supported in this browser. Use your keyboard microphone or attach an audio note.','error');return;}
      const recognition=new Speech();recognition.lang=document.documentElement.lang||'en-US';recognition.interimResults=false;recognition.maxAlternatives=1;
      recognition.onresult=event=>{const input=document.getElementById('stay-brief');if(input){input.value=(input.value+' '+event.results[0][0].transcript).trim();input.focus();}};
      recognition.onerror=()=>notice('We could not hear that clearly. Please try again.','error');recognition.start();notice('Listening… describe the stay you have in mind.');
    }
    else if(action==='translate-language'){const lang=el.value||'en';if(lang!=='en')window.open('https://translate.google.com/translate?sl=auto&tl='+encodeURIComponent(lang)+'&u='+encodeURIComponent(location.href),'_blank','noopener');}
    else if(action==='admin-preset'){const form=document.getElementById('admin-property-form');if(!form)throw new Error('Property form is not available.');const set=(name,value)=>{const field=form.elements.namedItem(name);if(field&&value!==undefined)field.value=value;};set('property_type',el.dataset.type);set('rental_period',el.dataset.period);set('bedrooms',el.dataset.bedrooms);const title=form.elements.namedItem('title');if(title&&!title.value.trim()){const type=el.dataset.type||'Property';title.value=type==='Airbnb / Short stay'?'New short-stay property':`${el.dataset.bedrooms||''}-bedroom ${type}`.replace(/^-/,'');}form.scrollIntoView({behavior:'smooth',block:'start'});}
    else if(action==='admin-status-filter'){state.adminHomeStatus=el.dataset.status||'all';const list=document.getElementById('stay-admin-inventory');if(list)list.innerHTML=renderAdminHomeCards();document.querySelectorAll('[data-action=admin-status-filter]').forEach(b=>b.classList.toggle('active',b.dataset.status===state.adminHomeStatus));}
    else if(action==='homes-at-destination'){const city=state.selectedFlight?.destination?.city;const airport=state.selectedFlight?.destination?.code;state.homeFilters={...state.homeFilters,q:(city&&city!=='Destination unavailable'?city:airport)||'',county:'',type:'',period:'',max:''};routeTo('/homes');}
    else if(action==='host-edit'){state.editingHome=state.hostListings.find(x=>x.id===el.dataset.id)||null;routeTo('/host');}
    else if(action==='admin-edit'){state.editingHome=state.adminHomes.find(x=>x.id===el.dataset.id)||null;routeTo('/admin/homes');}
    else if(action==='cancel-home-edit'){state.editingHome=null;render();}
    else if(action==='verify-revenue'){const form=el.closest('form');const amount=Number(form?.elements.amount?.value);const currency=String(form?.elements.currency?.value||'').toUpperCase();if(!Number.isFinite(amount)||amount<=0||!/^[A-Z]{3}$/.test(currency))throw new Error('Enter a valid partner-confirmed amount and currency.');await rest('songa_revenue_events',`id=eq.${encodeURIComponent(el.dataset.id)}`,{method:'PATCH',body:{credited_amount:amount,credited_currency:currency,verified_at:new Date().toISOString()},prefer:'return=minimal'});await checkAdmin('admin-revenue');notice('Partner-confirmed revenue was recorded.');render();}
    else if(action==='enquiry-status'){await rest('songa_home_enquiries',`id=eq.${encodeURIComponent(el.dataset.id)}`,{method:'PATCH',body:{status:el.dataset.status},prefer:'return=minimal'});if(routeKind()==='admin-homes')await checkAdmin('admin-homes');else await loadHostListings();notice('Enquiry status updated.');render();}
    else if(action==='host-toggle'){const h=state.hostListings.find(x=>x.id===el.dataset.id);if(!h)throw new Error('Listing not found.');await rest('songa_homes',`id=eq.${encodeURIComponent(h.id)}&owner_id=eq.${encodeURIComponent(state.user.id)}`,{method:'PATCH',body:{available:!h.available},prefer:'return=minimal'});await loadHostListings();notice('Listing availability updated.');render();}
    else if(action==='admin-publish'){await rest('songa_homes',`id=eq.${encodeURIComponent(el.dataset.id)}`,{method:'PATCH',body:{status:el.dataset.status},prefer:'return=minimal'});await checkAdmin('admin-homes');notice(`Listing ${el.dataset.status==='published'?'published':'paused'}.`);render();}
    else if(action==='admin-feature'){await rest('songa_homes',`id=eq.${encodeURIComponent(el.dataset.id)}`,{method:'PATCH',body:{is_featured:el.dataset.feature==='true'},prefer:'return=minimal'});await checkAdmin('admin-homes');notice('Featured placement updated.');render();}
    else if(action==='partner'){await track('affiliate_click',el.dataset.partner,el.dataset.partner);}
  } catch(e){notice(e.message||'The action could not be completed. Please try again.','error');}
}
function handleRouteClick(event) {
  const journeyPrompt=event.target.closest('[data-journey-prompt]'); if(journeyPrompt){event.preventDefault();handleJourneyMessage(journeyPrompt.dataset.journeyPrompt||'');return;}
  const prompt=event.target.closest('[data-ai-prompt]'); if(prompt){event.preventDefault();const p=prompt.dataset.aiPrompt;routeTo('/ai');sendAI(p);return;}
  const routeLink=event.target.closest('[data-route]');
  if(routeLink){event.preventDefault();routeTo(routeLink.dataset.route);return;}
  const action=event.target.closest('[data-action]');if(action){event.preventDefault();routeAction(action.dataset.action,action);return;}
  const partner=event.target.closest('[data-partner]');if(partner){void track('affiliate_click',partner.dataset.partner,partner.dataset.partner);}
}
async function handleSubmit(event) {
  const form=event.target.closest('form[data-form]'); if(!form)return;
  event.preventDefault(); const kind=form.dataset.form;const fd=new FormData(form);
  try {
    if(kind==='flight-search'){await searchFlight(String(fd.get('flightNumber')||''),String(fd.get('travelDate')||TODAY));}
    else if(kind==='songa-feed-search'){
      const query=String(fd.get('query')||'').trim();
      if(!query) return;
      const flightMatch=query.match(/\\b([A-Z0-9]{2,3}\\s?\\d{2,4})\\b/i);
      if(flightMatch && /flight|track|status|\\b[A-Z]{2,3}\\s?\\d{2,4}\\b/i.test(query)){const number=flightMatch[1].replace(/\\s+/g,'').toUpperCase();state.flightQuery=number;routeTo('/flights/search');await searchFlight(number,TODAY);}
      else if(/home|stay|apartment|villa|hotel|rent|bedroom|accommodation|property|house|host/i.test(query)){state.homeFilters={...state.homeFilters,q:query};routeTo('/homes');}
      else {routeTo('/ai');await handleJourneyMessage(query);}
    }
    else if(kind==='songa-dream'){
      const brief=String(fd.get('brief')||'').trim();if(!brief)throw new Error('Describe the stay you have in mind.');
      songaFeedUI.dreams.unshift({id:'dream-'+Date.now(),brief,budget:Number(fd.get('budget')||0),currency:String(fd.get('currency')||'EUR'),travellers:Number(fd.get('travellers')||2),createdAt:new Date().toISOString()});
      persistSongaFeedStore();songaFeedUI.filter='Dreams';notice('Dream saved as a local preview. It is not yet visible to hosts or other travellers.');render();
    }
    else if(kind==='songa-feed-comment'){
      const postId=String(fd.get('postId')||'');const body=String(fd.get('comment')||'').trim();if(!postId||!body)return;
      if(!songaFeedUI.comments[postId])songaFeedUI.comments[postId]=[];
      songaFeedUI.comments[postId].unshift({body,author:state.travellerProfile?.display_name||'You',createdAt:new Date().toISOString()});
      persistSongaFeedStore();songaFeedUI.commentPost='';notice('Comment saved to this browser preview. It is not yet public.');render();
    }
    else if(kind==='homes-search'){state.homeFilters={...state.homeFilters,q:String(fd.get('q')||'').trim(),type:String(fd.get('type')||''),period:String(fd.get('period')||''),county:String(fd.get('county')||''),currency:String(fd.get('currency')||'KES'),max:String(fd.get('max')||''),bedrooms:String(fd.get('bedrooms')||''),guests:String(fd.get('guests')||'')};rememberStaySearch(state.homeFilters);routeTo('/homes');}
    else if(kind==='stay-ai-search'){const brief=String(fd.get('stay_brief')||'').trim();state.homeFilters={...state.homeFilters,...parseStayBrief(brief)};rememberStaySearch(state.homeFilters);routeTo('/homes');setTimeout(()=>notice(`Stay Intelligence applied your brief: ${brief}. Browse the published matches below.`),0);}
    else if(kind==='profile'){await saveTravellerProfile(form);notice('Your travel preferences have been saved.');render();}
    else if(kind==='whatsapp-start'){await startWhatsAppLink(form);notice('A WhatsApp verification message has been requested.');render();}
    else if(kind==='whatsapp-verify'){await verifyWhatsAppLink(form);notice('Your WhatsApp number is now verified. Choose the alerts you want to receive.');render();}
    else if(kind==='whatsapp-preferences'){await saveWhatsAppPreferences(form);notice('Your WhatsApp notification preferences have been updated.');render();}
    else if(kind==='auth'){
      const mode=form.dataset.mode||'signin';const email=String(fd.get('email')||'').trim();const password=String(fd.get('password')||'');
      const data=await authRequest(mode==='signup'?`signup?redirect_to=${encodeURIComponent(location.origin+'/account')}`:'token?grant_type=password', {email,password});
      if(!data.access_token){notice('Account created. Check your email to confirm the address, then sign in.');return;}
      state.user=data.user;await loadTravellerProfile();notice(mode==='signup'?'Your Songa account and traveller profile are ready.':'Welcome back to Songa. Your traveller profile has been refreshed.');await onRoute();
    }
    else if(kind==='host-property'){if(!state.user){routeTo('/account');throw new Error('Sign in before submitting a property.');}const wasEditing=Boolean(state.editingHome);await saveProperty(form,false,state.editingHome?.id||null);state.editingHome=null;await loadHostListings();notice(wasEditing?'Your changes have been saved and sent for review.':'Your free property listing has been submitted for Songa review.');render();}
    else if(kind==='admin-property'){if(!state.isHomesAdmin)throw new Error('Administrator permission is required.');const wasEditing=Boolean(state.editingHome);await saveProperty(form,true,state.editingHome?.id||null);state.editingHome=null;await checkAdmin('admin-homes');notice(wasEditing?'Property changes saved.':'Property saved to SongaHomes inventory.');render();}
    else if(kind==='home-enquiry'){await sendEnquiry(form);notice('Your enquiry has been sent. The host or listing contact can respond using the details you provided.');form.reset();}
    else if(kind==='ai'){const text=String(fd.get('message')||'').trim();if(text)await handleJourneyMessage(text);form.reset();}
  } catch(e){notice(e.message||'The request could not be completed.','error');}
}
function handleJourneyKeydown(event) {
  const input=event.target;
  if(input?.id==='journey-message-input' && event.key==='Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault(); input.form?.requestSubmit();
  }
}
function handleInput(event) {
  if(event.target?.id==='songa-language'||event.target?.id==='songa-global-language'){
    const lang=event.target.value||'en';
    if(lang!=='en')window.open('https://translate.google.com/translate?sl=auto&tl='+encodeURIComponent(lang)+'&u='+encodeURIComponent(location.href),'_blank','noopener');
    return;
  }
  if(event.target?.id==='stay-image-upload'||event.target?.id==='stay-audio-upload'){
    const note=document.getElementById('stay-attachment-note');
    if(note){const files=[...document.querySelectorAll('#stay-image-upload,#stay-audio-upload')].flatMap(x=>[...x.files]).map(x=>x.name);note.textContent=files.length?'Selected: '+files.join(' · '):'Type a description, attach a reference or use voice typing.';}
    return;
  }
  if(event.target.matches('.homes-filters input,.homes-filters select')){
    const f=event.target;state.homeFilters={...state.homeFilters,[f.name]:f.value};const g=document.getElementById('homes-grid');if(g)g.innerHTML=renderHomesCards();
  }
  if(event.target.matches('[name=admin-home-search]')){state.adminHomeSearch=event.target.value;const list=document.getElementById('stay-admin-inventory');if(list)list.innerHTML=renderAdminHomeCards();}
}
function init() {
  const hash = new URLSearchParams(location.hash.replace(/^#/,''));
  const accessToken=hash.get('access_token'); const refreshToken=hash.get('refresh_token'); const expiresIn=Number(hash.get('expires_in')||3600);
  if(accessToken){const s={access_token:accessToken,refresh_token:refreshToken,expires_at:Math.floor(Date.now()/1000)+expiresIn,user:null};localStorage.setItem(SESSION_KEY,JSON.stringify(s));state.session=s;history.replaceState({},'',location.pathname+location.search);}
  document.addEventListener('click',handleRouteClick);
  document.addEventListener('submit',handleSubmit);
  document.addEventListener('input',handleInput);
  document.addEventListener('change',handleInput);
  document.addEventListener('keydown',handleJourneyKeydown);
  window.addEventListener('popstate',()=>{state.route=location.pathname.replace(/\/$/,'')||'/';state.selectedHome=null;if(state.route.startsWith('/flights/')){try{state.selectedFlight=JSON.parse(sessionStorage.getItem('songa-selected-flight')||'null');}catch{state.selectedFlight=null;}}onRoute();});
  state.session=getSession();state.theme=localStorage.getItem('songa-theme')||'dark';
  if(state.route==='/homes'){const initialQuery=new URLSearchParams(location.search).get('q');if(initialQuery)state.homeFilters.q=initialQuery.slice(0,100);}
  if(state.route.startsWith('/flights/')){try{state.selectedFlight=JSON.parse(sessionStorage.getItem('songa-selected-flight')||'null');}catch{state.selectedFlight=null;}}
  loadCurrentUser().then(()=>onRoute());
}
init();
