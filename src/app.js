/* Songa 3.0 — dependency-light application shell. Real data is always labelled as such. */
const CONFIG = Object.assign({
  supabaseUrl: '', supabaseAnonKey: '', flightSearchFunction: 'flight-search', aiFunction: 'songa-ai-assistant',
  whatsappLinkFunction: 'whatsapp-link', planBHomesUrl: '', airhelpUrl: '', bookingAffiliateUrl: '',
  adsenseClient: '', adsenseHomesSlot: '', adsenseTravelSlot: '', adsenseCmpReady: false, supportWhatsApp: '', ga4MeasurementId: ''
}, window.SONGA_CONFIG || {});
const BASE = String(CONFIG.supabaseUrl || '').replace(/\/$/, '');
const ANON = CONFIG.supabaseAnonKey || '';
const READY = Boolean(BASE && ANON);
const SESSION_KEY = 'songa-v40-session';
const TODAY = new Date().toISOString().slice(0, 10);
const KENYAN_COUNTIES = ['Baringo','Bomet','Bungoma','Busia','Elgeyo-Marakwet','Embu','Garissa','Homa Bay','Isiolo','Kajiado','Kakamega','Kericho','Kiambu','Kilifi','Kirinyaga','Kisii','Kisumu','Kitui','Kwale','Laikipia','Lamu','Machakos','Makueni','Mandera','Marsabit','Meru','Migori','Mombasa','Murang’a','Nairobi','Nakuru','Nandi','Narok','Nyamira','Nyandarua','Nyeri','Samburu','Siaya','Taita-Taveta','Tana River','Tharaka-Nithi','Trans Nzoia','Turkana','Uasin Gishu','Vihiga','Wajir','West Pokot'];
const PROPERTY_TYPES = ['Apartment','Bedsitter','Studio','Villa','Holiday home','Furnished apartment','Townhouse','House','Guest house','Hotel','Serviced apartment','Cottage','Room','Other'];
const RENTAL_PERIODS = [{v:'night',t:'Per night'},{v:'week',t:'Per week'},{v:'month',t:'Per month'}];
const IMAGE_FALLBACKS = [
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=82',
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=82',
  'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=82',
  'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1200&q=82'
];
const SEO = {
  '/': ['Songa | Flight Intelligence, Travel Planning & SongaHomes','Track flights, receive travel updates and discover accommodation in Kenya and around the world. One intelligent travel companion.','Flight intelligence and accommodation discovery, connected.'],
  '/flights/search': ['Live Flight Search & Flight Status | Songa','Search flight numbers, view provider-backed flight status and keep your journey in view with Songa Flight Intelligence.','Search a flight and understand what is happening before you travel.'],
  '/my-journeys': ['My Flights & Flight Watchlist | Songa','Keep watched flights together, review journey status and return to the flights that matter to you.','Your watched flights, in one place.'],
  '/disruptions': ['Flight Delays & Disruption Information | Songa','Understand provider-reported flight status changes and practical next steps. Always verify operational decisions with your airline.','Clearer information when a journey changes.'],
  '/ai': ['Songa AI Travel Companion | Songa','Ask Songa about a flight, travel disruption, destination or accommodation. AI guidance uses connected information where available.','A more informed next step for your journey.'],
  '/homes': ['SongaHomes | Find Apartments, Rentals & Holiday Homes','Discover short stays, furnished apartments, holiday homes, hotels and long-term rentals in Kenya and worldwide.','Find a place. Make yourself at home.'],
  '/homes/kenya': ['Homes & Rentals in Kenya | SongaHomes','Explore apartments, Airbnb-style stays, furnished rentals and holiday homes across Kenya. Free property listings for hosts.','Discover stays across Kenya.'],
  '/homes/nairobi': ['Apartments & Short Stays in Nairobi | SongaHomes','Discover Nairobi apartments, furnished rentals, short stays and homes. Browse listings and contact hosts directly.','Find your Nairobi stay.'],
  '/homes/mombasa': ['Holiday Homes & Rentals in Mombasa | SongaHomes','Explore Mombasa holiday homes, apartments, furnished rentals and coastal stays.','Find a coastal stay in Mombasa.'],
  '/homes/meru': ['Homes & Rentals in Meru | SongaHomes','Discover homes, furnished apartments and short stays in Meru and surrounding towns.','Find a place in Meru.'],
  '/homes/kisumu': ['Apartments & Rentals in Kisumu | SongaHomes','Discover apartments, furnished rentals, short stays and houses in Kisumu, Kenya.','Find your Kisumu stay.'],
  '/homes/nakuru': ['Apartments & Rentals in Nakuru | SongaHomes','Explore apartments, houses, short stays and furnished rentals in Nakuru, Kenya.','Find a place in Nakuru.'],
  '/homes/kiambu': ['Homes & Rentals in Kiambu County | SongaHomes','Browse apartments, rentals and family homes in Kiambu County, Kenya.','Find a home in Kiambu County.'],
  '/homes/nyeri': ['Homes & Rentals in Nyeri | SongaHomes','Discover accommodation, apartments and rentals in Nyeri, Kenya.','Find a place in Nyeri.'],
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
  '/admin/homes': ['SongaHomes Property Administration','Private SongaHomes operations workspace.','Property operations.'],
  '/admin/revenue': ['Songa Commercial Intelligence','Private Songa commercial attribution and verified revenue workspace.','Revenue, with receipts.'],
  '/connect': ['Songa Connect | Travel & Accommodation Partners','Partner with Songa for accommodation listings, guest enquiries and arrival coordination.','A better arrival for every guest.']
};
const state = {
  route: location.pathname.replace(/\/$/,'') || '/', user: null, session: null, busy: false, notice: '', error: '',
  flightQuery: '', flightDate: TODAY, flightResults: [], selectedFlight: null, watchlist: [], homes: [], homesLoaded: false,
  homeFilters: {q:'',county:'',type:'',period:'',max:'',currency:'KES',guests:'',bedrooms:''}, selectedHome: null, hostListings: [], hostEnquiries: [], editingHome: null, isHomesAdmin: false,
  adminHomes: [], adminEnquiries: [], revenueEvents: [], aiMessages: [], aiBusy: false, travellerProfile: null, whatsappConnection: null, whatsappConfigured: false, analyticsConsent: localStorage.getItem('songa-analytics-consent') || '', menuOpen: false, theme: localStorage.getItem('songa-theme') || 'dark'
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
  const homeLandingRoutes=['/homes/kenya','/homes/nairobi','/homes/mombasa','/homes/meru','/homes/kisumu','/homes/nakuru','/homes/kiambu','/homes/nyeri','/homes/nanyuki','/homes/naivasha','/homes/kilifi','/homes/diani','/homes/watamu','/homes/short-stays','/homes/rentals'];
  if (path.startsWith('/homes/') && !homeLandingRoutes.includes(path)) return 'home-detail';
  const map={'/':'home','/flights':'flight-search','/flights/search':'flight-search','/search':'flight-search','/my-journeys':'watchlist','/watchlist':'watchlist','/disruptions':'disruptions','/ai':'ai','/copilot':'ai','/homes':'homes','/homes/kenya':'homes','/homes/nairobi':'homes','/homes/mombasa':'homes','/homes/meru':'homes','/homes/kisumu':'homes','/homes/nakuru':'homes','/homes/kiambu':'homes','/homes/nyeri':'homes','/homes/nanyuki':'homes','/homes/naivasha':'homes','/homes/kilifi':'homes','/homes/diani':'homes','/homes/watamu':'homes','/homes/short-stays':'homes','/homes/rentals':'homes','/host':'host','/host/list-your-property':'host','/admin/homes':'admin-homes','/admin/revenue':'admin-revenue','/services':'services','/account':'account','/profile':'profile','/whatsapp':'whatsapp','/about':'about','/privacy':'privacy','/terms':'terms','/calendar':'calendar','/connect':'connect'};
  return map[path]||'not-found';
}
async function onRoute() {
  const homePreset={'/homes/nairobi':'Nairobi','/homes/mombasa':'Mombasa','/homes/meru':'Meru','/homes/kisumu':'Kisumu','/homes/nakuru':'Nakuru','/homes/kiambu':'Kiambu','/homes/nyeri':'Nyeri','/homes/nanyuki':'Nanyuki','/homes/naivasha':'Naivasha','/homes/kilifi':'Kilifi','/homes/diani':'Diani','/homes/watamu':'Watamu'};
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
function topbar() {
  const nav=[['/flights/search','Flights'],['/homes','SongaHomes'],['/my-journeys','My journeys'],['/ai','Songa AI'],['/whatsapp','WhatsApp'],['/services','Travel services']];
  return `<header class="topbar"><a class="brand" href="/" data-route="/"><span class="brand-icon">S<span>.</span></span><span class="brand-name">songa<small>JOURNEY INTELLIGENCE</small></span></a><nav class="main-nav ${state.menuOpen?'open':''}">${nav.map(([href,label])=>`<a href="${href}" data-route="${href}" class="${state.route===href || (href==='/homes'&&state.route.startsWith('/homes'))?'active':''}">${label}</a>`).join('')}</nav><div class="top-actions"><button class="theme-btn" data-action="theme" aria-label="Toggle theme">${state.theme==='dark'?'☼':'◐'}</button><a class="account-btn" href="/account" data-route="/account">${state.user?esc((state.user.email||'Account').split('@')[0]):'Sign in'}</a><button class="mobile-menu" data-action="menu" aria-label="Open navigation">☰</button></div></header>`;
}
function footer() {
  return `<footer class="footer"><div class="footer-brand"><a class="brand" href="/" data-route="/"><span class="brand-icon">S<span>.</span></span><span class="brand-name">songa<small>JOURNEY INTELLIGENCE</small></span></a><p>Know your journey. Find your stay. Travel smarter.</p></div><div><b>Explore</b><a href="/flights/search" data-route="/flights/search">Flight search</a><a href="/my-journeys" data-route="/my-journeys">Flight Watch</a><a href="/homes" data-route="/homes">SongaHomes</a><a href="/services" data-route="/services">Travel services</a><a href="/whatsapp" data-route="/whatsapp">WhatsApp alerts</a></div><div><b>For property owners</b><a href="/host" data-route="/host">List your property free</a><a href="/host" data-route="/host">Host dashboard</a><a href="/homes/kenya" data-route="/homes/kenya">Homes in Kenya</a></div><div><b>Songa</b><a href="/about" data-route="/about">About</a><a href="/privacy" data-route="/privacy">Privacy</a><a href="/terms" data-route="/terms">Terms</a><a href="mailto:hello@songa.co.ke">Contact</a><span class="footer-note">Flight information is supplied by connected providers when available. Confirm operational details with your airline.</span></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} Songa. All rights reserved.</span><span>Built for Kenya. Open to the world.</span></div></footer>`;
}
function analyticsConsentBanner(){
  if(!CONFIG.ga4MeasurementId||state.analyticsConsent)return '';
  return `<aside class="consent-banner" role="dialog" aria-label="Optional analytics choice"><div><b>Help us improve Songa</b><p>Optional analytics help us understand which journeys and property searches are useful. We do not sell personal flight histories. You can continue with essential functionality only.</p><a href="/privacy" data-route="/privacy">Privacy details</a></div><div class="consent-actions"><button class="btn btn-outline" data-action="analytics-reject">Essential only</button><button class="btn btn-primary" data-action="analytics-accept">Allow analytics</button></div></aside>`;
}
function shell(content) {
  const banner=state.notice?`<div class="notice ${state.error?'error':''}" role="status">${esc(state.notice)}<button data-action="dismiss-notice">×</button></div>`:'';
  return `${topbar()}${banner}<main id="main-content">${content}</main>${footer()}${analyticsConsentBanner()}<nav class="mobile-dock"><a href="/flights/search" data-route="/flights/search">✈<small>Flights</small></a><a href="/homes" data-route="/homes">⌂<small>Homes</small></a><a href="/my-journeys" data-route="/my-journeys">◉<small>Watch</small></a><a href="/ai" data-route="/ai">✦<small>AI</small></a><a href="/account" data-route="/account">◌<small>Account</small></a></nav>`;
}
function homePage() {
  const hasProvider=READY;
  return `<section class="hero-home"><div class="hero-glow"></div><div class="hero-copy"><div class="eyebrow"><span class="pulse-dot"></span> GLOBAL JOURNEY INTELLIGENCE</div><h1>Know your journey.<br><em>Find your stay.</em></h1><p class="hero-lede">A clearer way to travel. Track what is happening with your flight, stay one step ahead and discover a place that feels right when you arrive.</p><div class="hero-ctas"><a class="btn btn-primary" href="/flights/search" data-route="/flights/search">Explore flight intelligence <span>↗</span></a><a class="btn btn-outline" href="/homes" data-route="/homes">Discover SongaHomes</a></div><div class="hero-proof"><span>✦ Flight intelligence</span><span>⌂ Homes in Kenya & worldwide</span><span>◈ Free property listings</span></div></div><div class="hero-visual"><div class="earth-orbit"><div class="earth-globe"></div><span class="orbit orbit-a"></span><span class="orbit orbit-b"></span><span class="orbit-point point-a">NBO</span><span class="orbit-point point-b">LHR</span><span class="orbit-point point-c">DXB</span></div><div class="telemetry-card"><div class="telemetry-top"><span><i></i> SONGA FLIGHT INTELLIGENCE</span><small>${hasProvider?'CONNECTED':'READY TO CONNECT'}</small></div><div class="telemetry-route"><span>NBO</span><div class="route-line"><i></i><small>GLOBAL ROUTES</small></div><span>WORLD</span></div><div class="telemetry-bottom"><span>FLIGHT WATCH</span><strong>Every journey, in view.</strong><a href="/flights/search" data-route="/flights/search">Track a flight ↗</a></div></div></div></section>
  <section class="home-search-wrap"><div class="search-tabs"><button class="active" data-action="show-flight-search">${icon('plane')} Flight intelligence</button><button data-route="/homes">${icon('home')} Find a stay</button></div><form class="flight-search-form" data-form="flight-search"><label><span>FLIGHT NUMBER</span><input name="flightNumber" placeholder="e.g. KQ100 or BA63" value="${esc(state.flightQuery)}" required maxlength="12" autocomplete="off"></label><label><span>TRAVEL DATE</span><input name="travelDate" type="date" value="${esc(state.flightDate)}" required></label><button class="btn btn-primary" type="submit">Search flight <span>↗</span></button></form><div class="search-caption"><span>Search supported commercial flights</span><span>${READY?'Connected to Songa flight services':'Connect Songa to your existing Supabase project to enable live search'}</span></div></section>
  <section class="section-block"><div class="section-heading"><div><div class="eyebrow">THE SONGA DIFFERENCE</div><h2>One journey. <em>Connected decisions.</em></h2><p>Flight intelligence and accommodation discovery should work together, not in separate tabs.</p></div><a class="text-link" href="/about" data-route="/about">Discover Songa ↗</a></div><div class="feature-grid"><article class="feature-card feature-flight"><div class="feature-art art-radar"><span class="radar-ring"></span><span class="radar-sweep"></span><b>NBO</b></div><div class="feature-content"><span class="eyebrow">01 / FLIGHT INTELLIGENCE</span><h3>Know what is happening.</h3><p>Search a flight, follow its status and keep the journey details together. Provider data is labelled with its source and freshness.</p><a href="/flights/search" data-route="/flights/search">Track a flight ↗</a></div></article><article class="feature-card feature-homes"><div class="feature-art art-home"></div><div class="feature-content"><span class="eyebrow">02 / SONGAHOMES</span><h3>Arrive somewhere you love.</h3><p>Discover apartments, short stays, holiday homes and long-term rentals in Kenya and across the world.</p><a href="/homes" data-route="/homes">Explore homes ↗</a></div></article><article class="feature-card feature-ai"><div class="feature-art art-ai"><div class="ai-orb">✦</div><span>YOUR JOURNEY, UNDERSTOOD</span></div><div class="feature-content"><span class="eyebrow">03 / SONGA AI</span><h3>Make the next move clearer.</h3><p>Ask practical questions about your flight, disruption or destination using Songa's connected travel services.</p><a href="/ai" data-route="/ai">Meet Songa AI ↗</a></div></article></div></section>
  <section class="section-block homes-preview"><div class="section-heading"><div><div class="eyebrow">SONGAHOMES / KENYA + WORLDWIDE</div><h2>Find your kind <em>of stay.</em></h2><p>From city apartments to coastal escapes. Browse real listings published by hosts and partners.</p></div><a class="text-link" href="/homes" data-route="/homes">Explore all homes ↗</a></div><div id="home-preview-grid" class="home-preview-grid"><div class="loading-card">Loading published stays…</div></div><div class="free-listing-band"><div><span class="eyebrow">FOR HOSTS, LANDLORDS & AGENTS</span><h3>List your property. <em>For free.</em></h3><p>Reach travellers planning their next journey. Free listings at launch, with no listing package required.</p></div><a class="btn btn-primary" href="/host" data-route="/host">List a property free ↗</a></div></section>
  <section class="section-block journey-strip"><div class="eyebrow">BUILT AROUND THE WAY YOU TRAVEL</div><h2>From take-off to <em>check-in.</em></h2><div class="journey-steps"><div><b>01</b><span class="step-icon">✈</span><h3>Search</h3><p>Find the flight and the information that matters.</p></div><div><b>02</b><span class="step-icon">◉</span><h3>Watch</h3><p>Keep your flight in view and return to your journey.</p></div><div><b>03</b><span class="step-icon">⌂</span><h3>Discover</h3><p>Explore accommodation around your destination.</p></div><div><b>04</b><span class="step-icon">✦</span><h3>Move smarter</h3><p>Use connected services to plan your next step.</p></div></div></section>`;
}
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
  return `<article class="property-card"><a class="property-image" href="${href}" data-route="${href}" style="${img?`background-image:url('${safeURL(img)}')`:''}"><span class="property-tag">${esc(home.property_type||'Stay')}</span>${home.is_featured?'<span class="featured-tag">FEATURED</span>':''}</a><div class="property-info"><div class="property-title-row"><h3><a href="${href}" data-route="${href}">${esc(home.title)}</a></h3><span class="save-dot">⌂</span></div><p class="property-location">⌖ ${esc(home.neighborhood||home.city||'')} ${home.county?`, ${esc(home.county)}`:''}, ${esc(home.country||'')}</p><div class="property-facts"><span>${Number(home.bedrooms||0)} beds</span><span>${Number(home.bathrooms||0)} baths</span><span>${Number(home.max_guests||2)} guests</span></div><div class="property-price"><strong>${money(home.nightly_rate,home.currency||'KES')}</strong><small>${rental} · host listed</small></div></div></article>`;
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
function aiPage() {
  return `<section class="page-shell ai-page">${pageTitle('SONGA AI / TRAVEL COMPANION','Let’s make your next<br><em>move clearer.</em>','Ask about a flight, a disruption, a destination or a place to stay. Songa uses its connected data where available.')}<div class="ai-shell"><div class="ai-chat-head"><div class="ai-mark">✦</div><div><b>Songa AI</b><small>Travel companion · verified data where connected</small></div><span class="ai-online">${READY?'CONNECTED':'SETUP REQUIRED'}</span></div><div id="ai-messages" class="ai-messages">${state.aiMessages.length?state.aiMessages.map(m=>`<div class="ai-message ${m.role}"><small>${m.role==='user'?'YOU':'SONGA'}</small><p>${esc(m.content)}</p></div>`).join(''):'<div class="ai-welcome"><span>✦</span><h3>What would make your journey easier?</h3><p>Ask about a flight status, prepare for a disruption or discover accommodation near your destination.</p><div class="prompt-chips"><button data-ai-prompt="How can I keep track of a flight?">How Flight Watch works</button><button data-ai-prompt="What should I check before booking a short stay?">Plan a stay</button><button data-ai-prompt="My flight is delayed. What should I do next?">A flight is delayed</button></div></div>'}</div><form class="ai-composer" data-form="ai"><textarea name="message" rows="2" maxlength="1200" placeholder="Ask Songa about your journey…" required></textarea><button class="btn btn-primary" ${state.aiBusy?'disabled':''}>${state.aiBusy?'Thinking…':'Send ↗'}</button></form><p class="ai-footnote">AI guidance is informational. It does not book, rebook, cancel, refund or submit claims. Verify operational decisions with your airline.</p></div></section>`;
}
function homesPage() {
  const f=state.homeFilters; const route=state.route;
  const preset=route==='/homes/nairobi'?'Nairobi':route==='/homes/mombasa'?'Mombasa':route==='/homes/meru'?'Meru':'';
  const presetType=route==='/homes/short-stays'?'Short stays':route==='/homes/rentals'?'Long-term rentals':'';
  return `<section class="homes-hero"><div class="homes-hero-copy"><div class="eyebrow">SONGAHOMES / KENYA + THE WORLD</div><h1>Find a place.<br><em>Make yourself at home.</em></h1><p>Discover apartments, short stays, furnished rentals and holiday homes connected to the way you travel.</p><div class="homes-trust"><span>⌂ Free listings at launch</span><span>◎ Kenya + worldwide</span><span>◈ Direct host enquiries</span></div></div><div class="homes-hero-image"></div></section><section class="homes-search-section"><form data-form="homes-search" class="homes-search-form"><label><span>WHERE DO YOU WANT TO STAY?</span><input name="q" value="${esc(f.q||preset)}" placeholder="City, neighbourhood or county"></label><label><span>PROPERTY TYPE</span><select name="type"><option value="">All types</option>${PROPERTY_TYPES.map(t=>`<option ${f.type===t?'selected':''}>${esc(t)}</option>`).join('')}</select></label><label><span>RENTAL STYLE</span><select name="period"><option value="">Any duration</option><option value="night" ${f.period==='night'?'selected':''}>Short stay / nightly</option><option value="week" ${f.period==='week'?'selected':''}>Weekly</option><option value="month" ${f.period==='month'?'selected':''}>Long-term / monthly</option></select></label><button class="btn btn-primary">Find homes ↗</button></form><div class="county-quicklinks"><span>Explore Kenya:</span><a href="/homes/nairobi" data-route="/homes/nairobi">Nairobi</a><a href="/homes/mombasa" data-route="/homes/mombasa">Mombasa</a><a href="/homes/meru" data-route="/homes/meru">Meru</a><a href="/homes/kenya" data-route="/homes/kenya">All Kenya</a><a href="/homes/short-stays" data-route="/homes/short-stays">Short stays</a><a href="/homes/rentals" data-route="/homes/rentals">Long-term rentals</a></div></section><section class="homes-results-section"><div class="results-head"><div><div class="eyebrow">DISCOVER / PUBLISHED LISTINGS</div><h2>${f.q||preset?`Places around ${esc(f.q||preset)}`:'Places to stay, wherever you’re going.'}</h2><p id="homes-count">${state.homesLoaded?`${state.homes.length} published listings`:'Loading published listings…'}</p></div><a class="btn btn-outline" href="/host" data-route="/host">List your property free ↗</a></div><div class="homes-layout"><aside class="homes-filters"><b>Refine your search</b><label>County / region<select name="county"><option value="">All counties</option>${KENYAN_COUNTIES.map(c=>`<option ${f.county===c?'selected':''}>${esc(c)}</option>`).join('')}</select></label><div class="form-grid-2"><label>Price currency<select name="currency">${['KES','USD','EUR','GBP','TZS','UGX','AED'].map(c=>`<option ${String(f.currency||'KES').toUpperCase()===c?'selected':''}>${c}</option>`).join('')}</select></label><label>Maximum price<input name="max" type="number" min="0" value="${esc(f.max)}" placeholder="Any budget"></label></div><div class="form-grid-2"><label>Guests<input name="guests" type="number" min="1" max="50" value="${esc(f.guests)}" placeholder="Any"></label><label>Bedrooms<input name="bedrooms" type="number" min="0" max="30" value="${esc(f.bedrooms)}" placeholder="Any"></label></div><button class="btn btn-outline" data-action="clear-home-filters" type="button">Clear filters</button><div class="filter-note">Price limits apply only to listings in the selected currency. Only published listings are shown; availability is supplied by the host or approved partner.</div></aside><div class="homes-grid-wrap"><div id="homes-grid" class="homes-grid">${state.homesLoaded?renderHomesCards():`<div class="loading-card">Discovering published stays…</div>`}</div></div></div></section><section class="planb-partner-strip"><div><div class="eyebrow">SONGAHOMES PARTNER NETWORK</div><h3>More places. <em>More possibilities.</em></h3><p>Partner inventory can appear alongside direct host listings when the provider has authorised the data or referral link.</p></div>${CONFIG.planBHomesUrl?`<a class="btn btn-outline" href="${safeURL(CONFIG.planBHomesUrl)}" target="_blank" rel="noopener sponsored" data-partner="planb">Explore Plan B homes ↗</a>`:'<span class="muted-note">Partner inventory links are added after commercial approval.</span>'}</section>${adSlot('homes')}`;
}
function renderHomesCards() {
  const f=state.homeFilters; const list=state.homes.filter(h=>{
    const text=[h.title,h.description,h.city,h.county,h.neighborhood,h.country,h.property_type].join(' ').toLowerCase();
    if(f.q&&!text.includes(f.q.toLowerCase()))return false;
    if(f.county&&!String(h.county||'').toLowerCase().includes(f.county.toLowerCase()))return false;
    if(f.type&&h.property_type!==f.type)return false;
    if(f.period&&h.rental_period!==f.period)return false;
    if(f.max&&(String(h.currency||'KES').toUpperCase()!==String(f.currency||'KES').toUpperCase()||Number(h.nightly_rate)>Number(f.max)))return false;
    if(f.guests&&Number(h.max_guests||0)<Number(f.guests))return false;
    if(f.bedrooms&&Number(h.bedrooms||0)<Number(f.bedrooms))return false;
    return true;
  });
  const count=document.getElementById('homes-count'); if(count)count.textContent=`${list.length} published ${list.length===1?'listing':'listings'}`;
  if(!list.length)return `<div class="empty-preview"><span>⌂</span><strong>No matching homes yet.</strong><p>Try a wider search or check back as new hosts join. Property owners can list free during launch.</p><a href="/host" data-route="/host">List your property free ↗</a></div>`;
  return list.map(propertyCard).join('');
}
async function loadHomes() {
  state.homesLoaded=false; const el=document.getElementById('homes-grid'); if(el)el.innerHTML='<div class="loading-card">Discovering published stays…</div>';
  if(!READY){state.homes=[];state.homesLoaded=true;if(el)el.innerHTML='<div class="empty-preview"><span>⌂</span><strong>Homes discovery needs a database connection.</strong><p>Connect the existing Songa Supabase project and apply the SongaHomes migration to publish property listings.</p><a href="/host" data-route="/host">Prepare a free listing ↗</a></div>';return;}
  try { state.homes=await rest('songa_homes','select=id,title,description,city,country,address,property_type,currency,nightly_rate,bedrooms,bathrooms,max_guests,amenities,host_type,host_display_name,available,status,created_at,slug,rental_period,county,neighborhood,contact_phone,whatsapp_number,listing_source,partner_listing_url,is_featured,latitude,longitude,images:songa_home_images(public_url,sort_order)&status=eq.published&available=eq.true&order=is_featured.desc,created_at.desc&limit=100'); }
  catch(e){state.homes=[];state.notice='SongaHomes could not load listings: '+e.message;}
  state.homesLoaded=true; const g=document.getElementById('homes-grid');if(g)g.innerHTML=renderHomesCards();
}
async function loadHomeDetail() {
  const slug=decodeURIComponent(state.route.split('/').pop()||'');
  if(!READY){render();return;}
  try {
    let rows=await rest('songa_homes',`select=id,title,description,city,country,address,property_type,currency,nightly_rate,bedrooms,bathrooms,max_guests,amenities,host_type,host_display_name,available,status,created_at,slug,rental_period,county,neighborhood,contact_phone,whatsapp_number,listing_source,partner_listing_url,is_featured,latitude,longitude,images:songa_home_images(public_url,sort_order)&slug=eq.${encodeURIComponent(slug)}&status=eq.published&available=eq.true&limit=1`);
    if(!rows.length && /^[0-9a-f-]{30,}$/i.test(slug))rows=await rest('songa_homes',`select=id,title,description,city,country,address,property_type,currency,nightly_rate,bedrooms,bathrooms,max_guests,amenities,host_type,host_display_name,available,status,created_at,slug,rental_period,county,neighborhood,contact_phone,whatsapp_number,listing_source,partner_listing_url,is_featured,latitude,longitude,images:songa_home_images(public_url,sort_order)&id=eq.${encodeURIComponent(slug)}&status=eq.published&available=eq.true&limit=1`);
    state.selectedHome=rows[0]||null;
    if(state.selectedHome)updateHomeSEO(state.selectedHome);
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
  return `<section class="page-shell homes-detail-shell"><a class="back-link" href="/homes" data-route="/homes">← Back to SongaHomes</a><div class="detail-heading"><div><div class="eyebrow">${esc(h.property_type||'ACCOMMODATION')} / ${esc(h.city)}, ${esc(h.country)}</div><h1>${esc(h.title)}</h1><p>⌖ ${esc(h.neighborhood||h.address||h.city)}${h.county?`, ${esc(h.county)}`:''}, ${esc(h.country)}</p></div><span class="listing-origin">${esc(sourceLabel(h.listing_source))}</span></div><div class="property-gallery">${gallery}</div><div class="property-detail-layout"><div class="property-main-info"><div class="property-facts large-facts"><span>${Number(h.bedrooms||0)} bedrooms</span><span>${Number(h.bathrooms||0)} bathrooms</span><span>Up to ${Number(h.max_guests||2)} guests</span></div><h2>About this place</h2><p class="property-description">${esc(h.description)}</p><h3>What this place offers</h3><div class="amenities-list">${(h.amenities||[]).map(x=>`<span>${esc(x)}</span>`).join('')||'<span>Contact host for amenities and facilities.</span>'}</div><div class="host-summary"><div class="host-avatar">${esc(String(h.host_display_name||'H').slice(0,1).toUpperCase())}</div><div><b>${esc(h.host_display_name||'Property host')}</b><small>${h.host_type==='professional'?'Professional host':'Host supplied listing'}</small></div></div><p class="data-note">Pricing, availability and property details are supplied by the host or listing partner. Songa has not confirmed a reservation. Contact the host to verify dates, total cost, facilities and house rules.</p></div><aside class="enquiry-card"><div class="price-kicker">HOST-ADVERTISED PRICE</div><strong>${money(h.nightly_rate,h.currency||'KES')}</strong><small>${h.rental_period==='month'?'per month':h.rental_period==='week'?'per week':'per night'}</small>${h.partner_listing_url?`<a class="btn btn-primary full-width" target="_blank" rel="noopener sponsored" data-partner="${esc(h.listing_source||'partner')}" href="${safeURL(h.partner_listing_url)}">Continue with ${esc(h.listing_source==='planb'?'Plan B partner':'accommodation partner')} ↗</a><p class="form-help">Availability, final pricing and booking are handled by the external partner. Songa has not confirmed a reservation.</p>`:`<form data-form="home-enquiry" data-property="${esc(h.id)}"><label>Your name<input name="name" value="${esc(state.user?.user_metadata?.full_name||'')}" required></label><label>Email<input type="email" name="email" value="${esc(state.user?.email||'')}" required></label><label>Phone / WhatsApp<input name="phone" placeholder="+254…"></label><label>Message<textarea name="message" rows="3" placeholder="Hello, I would like to enquire about availability…" required></textarea></label><button class="btn btn-primary full-width">Send enquiry ↗</button></form>`}${whatsapp?`<a class="btn btn-outline full-width" target="_blank" rel="noopener" href="https://wa.me/${whatsapp}?text=${encodeURIComponent('Hello, I found '+h.title+' on SongaHomes and would like to enquire.')}">WhatsApp host</a>`:''}${phone?`<a class="text-link" href="tel:${esc(phone)}">Call host</a>`:''}</aside></div></section>`;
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
  <div class="form-grid-2"><label>Property type<select name="property_type">${PROPERTY_TYPES.map(x=>`<option ${selected(home.property_type||'Apartment',x)}>${esc(x)}</option>`).join('')}</select></label><label>Rental period<select name="rental_period">${RENTAL_PERIODS.map(x=>`<option value="${x.v}" ${selected(home.rental_period||'night',x.v)}>${x.t}</option>`).join('')}</select></label></div>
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
function adminHomesPage() {
  if(!state.user)return accessRequired('Sign in to access Homes administration.');
  if(!state.isHomesAdmin)return `<section class="page-shell"><div class="empty-state"><span>◈</span><h2>Administrator access required.</h2><p>This workspace is restricted to authorised Songa administrators. Admin status is verified by the Supabase database, not by a browser setting.</p><a href="/" data-route="/" class="btn btn-outline">Return home</a></div></section>`;
  return `<section class="page-shell admin-page"><div class="dashboard-heading"><div><div class="eyebrow">SONGA COMMAND / HOMES</div><h1>Property operations.</h1><p>Add, review and manage properties across Kenya and international markets.</p></div><span class="admin-pill">ADMIN</span></div><div class="host-stat-grid"><div><small>TOTAL LISTINGS</small><b>${state.adminHomes.length}</b></div><div><small>PUBLISHED</small><b>${state.adminHomes.filter(h=>h.status==='published').length}</b></div><div><small>NEEDS REVIEW</small><b>${state.adminHomes.filter(h=>h.status!=='published').length}</b></div></div><div class="admin-layout"><form data-form="admin-property" class="panel-form"><div class="eyebrow">${state.editingHome?'EDIT PROPERTY':'ADD A PROPERTY'}</div><h3>${state.editingHome?'Update a SongaHomes listing.':'Publish a property on SongaHomes.'}</h3><p>Use this desk to onboard local and international hosts. Confirm that you have permission to publish each listing.</p>${propertyFormFields(true,state.editingHome||{})}<label>Listing source<select name="listing_source"><option value="admin" ${state.editingHome?.listing_source==='admin'?'selected':''}>SongaHomes curated</option><option value="direct_host" ${state.editingHome?.listing_source==='direct_host'?'selected':''}>Direct host</option><option value="planb" ${state.editingHome?.listing_source==='planb'?'selected':''}>Plan B partner (approved inventory only)</option><option value="affiliate" ${state.editingHome?.listing_source==='affiliate'?'selected':''}>Other affiliate / partner</option><option value="kwako_import" ${state.editingHome?.listing_source==='kwako_import'?'selected':''}>Legacy inventory import</option></select></label><label>Partner listing URL (optional)<input name="partner_listing_url" type="url" value="${esc(state.editingHome?.partner_listing_url||'')}" placeholder="https://…"></label><label>Property photos<input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple></label><small class="form-help">${state.editingHome?'Optional when editing; existing photos stay on the listing.':'Add at least one photo. Up to 8 images, JPEG/PNG/WebP, max 8 MB each.'}</small><label class="check-line"><input name="publish_now" type="checkbox" checked> Publish after saving</label><div class="form-grid-2"><button class="btn btn-primary full-width">${state.editingHome?'Save changes ↗':'Save property ↗'}</button>${state.editingHome?'<button type="button" class="btn btn-outline full-width" data-action="cancel-home-edit">Cancel editing</button>':''}</div></form><div class="admin-listings"><div class="eyebrow">PROPERTY INVENTORY</div><h3>All listings</h3><div class="admin-table-wrap"><table class="data-table"><thead><tr><th>Property</th><th>Location</th><th>Source</th><th>Status</th><th>Action</th></tr></thead><tbody>${state.adminHomes.map(h=>`<tr><td><b>${esc(h.title)}</b><small>${money(h.nightly_rate,h.currency)} / ${esc(h.rental_period||'night')}</small></td><td>${esc(h.city)}, ${esc(h.country)}</td><td>${esc(sourceLabel(h.listing_source))}</td><td>${statusBadge(h.status)}</td><td><button data-action="admin-edit" data-id="${esc(h.id)}">Edit</button> <button data-action="admin-publish" data-id="${esc(h.id)}" data-status="${h.status==='published'?'paused':'published'}">${h.status==='published'?'Pause':'Publish'}</button> <button data-action="admin-feature" data-id="${esc(h.id)}" data-feature="${!h.is_featured}">${h.is_featured?'Unfeature':'Feature'}</button></td></tr>`).join('')||'<tr><td colspan="5">No properties have been added yet.</td></tr>'}</tbody></table></div></div></div><div class="panel-card enquiry-panel"><div class="eyebrow">TRAVELLER INTEREST</div><h3>Marketplace enquiries</h3>${renderEnquiryRows(state.adminEnquiries,true)}</div></section>`;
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
  return `<section class="page-shell account-page"><div class="account-layout"><div class="account-copy">${pageTitle('SONGA ACCOUNT / PRIVATE BY DESIGN','Keep your journey<br><em>in view.</em>','Sign in to save flights, manage property listings and follow your enquiries across devices.')}<p class="account-promise">◈ Your private travel data stays connected to your account. Songa does not sell personal flight histories to advertisers.</p></div><div class="account-card"><div class="account-tabs"><button class="active" data-action="auth-mode" data-mode="signin">Sign in</button><button data-action="auth-mode" data-mode="signup">Create account</button></div><form data-form="auth" id="auth-form"><label>Email address<input type="email" name="email" autocomplete="email" required></label><label>Password<input type="password" name="password" autocomplete="current-password" minlength="8" required></label><button class="btn btn-primary full-width">Sign in ↗</button><button type="button" class="text-link" data-action="forgot-password">Forgot password?</button></form><div class="auth-divider"><span>OR</span></div><button class="btn btn-outline full-width" data-action="google-auth">Continue with Google</button><p class="form-help">Google sign-in must be enabled in the existing Supabase Auth project.</p></div></div></section>`;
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
  try{const rows=await rest('songa_traveller_profiles',`select=user_id,display_name,home_airport,preferred_currency,travel_interests,updated_at&user_id=eq.${encodeURIComponent(state.user.id)}&limit=1`);state.travellerProfile=rows[0]||{preferred_currency:'KES',travel_interests:[]};}
  catch(e){state.travellerProfile={preferred_currency:'KES',travel_interests:[]};state.notice='Travel preferences are not available until the personalisation migration is applied.';}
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
  app.innerHTML=shell(body); document.documentElement.dataset.theme=state.theme;
  if(CONFIG.adsenseClient&&CONFIG.adsenseCmpReady===true&&document.querySelector('.adsbygoogle')) { loadAdsense(); }
  if(kind==='home')loadPreviewHomes();
  if(kind==='homes'&&state.homesLoaded) {const g=document.getElementById('homes-grid');if(g)g.innerHTML=renderHomesCards();}
  if(kind==='ai')scrollAi();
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
    if(action==='theme'){state.theme=state.theme==='dark'?'light':'dark';localStorage.setItem('songa-theme',state.theme);render();}
    else if(action==='menu'){state.menuOpen=!state.menuOpen;render();}
    else if(action==='dismiss-notice'){state.notice='';state.error='';render();}
    else if(action==='analytics-accept'){state.analyticsConsent='accepted';localStorage.setItem('songa-analytics-consent','accepted');initAnalytics();recordPageView();render();}
    else if(action==='analytics-reject'){state.analyticsConsent='rejected';localStorage.setItem('songa-analytics-consent','rejected');if(typeof window.gtag==='function')window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});render();}
    else if(action==='analytics-reset'){state.analyticsConsent='';localStorage.removeItem('songa-analytics-consent');if(typeof window.gtag==='function')window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});render();}
    else if(action==='show-flight-search'){document.querySelector('.flight-search-form input[name=flightNumber]')?.focus();}
    else if(action==='auth-mode'){const form=document.getElementById('auth-form');if(form){form.dataset.mode=el.dataset.mode;const btn=form.querySelector('button[type=submit]');btn.textContent=el.dataset.mode==='signup'?'Create account ↗':'Sign in ↗';form.querySelector('input[name=password]').autocomplete=el.dataset.mode==='signup'?'new-password':'current-password';}document.querySelectorAll('.account-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.mode===el.dataset.mode));}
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
    else if(kind==='homes-search'){state.homeFilters={...state.homeFilters,q:String(fd.get('q')||'').trim(),type:String(fd.get('type')||''),period:String(fd.get('period')||'')};routeTo('/homes');}
    else if(kind==='profile'){await saveTravellerProfile(form);notice('Your travel preferences have been saved.');render();}
    else if(kind==='whatsapp-start'){await startWhatsAppLink(form);notice('A WhatsApp verification message has been requested.');render();}
    else if(kind==='whatsapp-verify'){await verifyWhatsAppLink(form);notice('Your WhatsApp number is now verified. Choose the alerts you want to receive.');render();}
    else if(kind==='whatsapp-preferences'){await saveWhatsAppPreferences(form);notice('Your WhatsApp notification preferences have been updated.');render();}
    else if(kind==='auth'){
      const mode=form.dataset.mode||'signin';const email=String(fd.get('email')||'').trim();const password=String(fd.get('password')||'');
      const data=await authRequest(mode==='signup'?`signup?redirect_to=${encodeURIComponent(location.origin+'/account')}`:'token?grant_type=password', {email,password});
      if(!data.access_token){notice('Account created. Check your email to confirm the address, then sign in.');return;}
      state.user=data.user;notice(mode==='signup'?'Your Songa account is ready.':'Welcome back to Songa.');await onRoute();
    }
    else if(kind==='host-property'){if(!state.user){routeTo('/account');throw new Error('Sign in before submitting a property.');}const wasEditing=Boolean(state.editingHome);await saveProperty(form,false,state.editingHome?.id||null);state.editingHome=null;await loadHostListings();notice(wasEditing?'Your changes have been saved and sent for review.':'Your free property listing has been submitted for Songa review.');render();}
    else if(kind==='admin-property'){if(!state.isHomesAdmin)throw new Error('Administrator permission is required.');const wasEditing=Boolean(state.editingHome);await saveProperty(form,true,state.editingHome?.id||null);state.editingHome=null;await checkAdmin('admin-homes');notice(wasEditing?'Property changes saved.':'Property saved to SongaHomes inventory.');render();}
    else if(kind==='home-enquiry'){await sendEnquiry(form);notice('Your enquiry has been sent. The host or listing contact can respond using the details you provided.');form.reset();}
    else if(kind==='ai'){const text=String(fd.get('message')||'').trim();if(text)await sendAI(text);}
  } catch(e){notice(e.message||'The request could not be completed.','error');}
}
function handleInput(event) {
  if(event.target.matches('.homes-filters input,.homes-filters select')){
    const f=event.target;state.homeFilters={...state.homeFilters,[f.name]:f.value};const g=document.getElementById('homes-grid');if(g)g.innerHTML=renderHomesCards();
  }
}
function init() {
  const hash = new URLSearchParams(location.hash.replace(/^#/,''));
  const accessToken=hash.get('access_token'); const refreshToken=hash.get('refresh_token'); const expiresIn=Number(hash.get('expires_in')||3600);
  if(accessToken){const s={access_token:accessToken,refresh_token:refreshToken,expires_at:Math.floor(Date.now()/1000)+expiresIn,user:null};localStorage.setItem(SESSION_KEY,JSON.stringify(s));state.session=s;history.replaceState({},'',location.pathname+location.search);}
  document.addEventListener('click',handleRouteClick);
  document.addEventListener('submit',handleSubmit);
  document.addEventListener('input',handleInput);
  document.addEventListener('change',handleInput);
  window.addEventListener('popstate',()=>{state.route=location.pathname.replace(/\/$/,'')||'/';state.selectedHome=null;if(state.route.startsWith('/flights/')){try{state.selectedFlight=JSON.parse(sessionStorage.getItem('songa-selected-flight')||'null');}catch{state.selectedFlight=null;}}onRoute();});
  state.session=getSession();state.theme=localStorage.getItem('songa-theme')||'dark';
  if(state.route==='/homes'){const initialQuery=new URLSearchParams(location.search).get('q');if(initialQuery)state.homeFilters.q=initialQuery.slice(0,100);}
  if(state.route.startsWith('/flights/')){try{state.selectedFlight=JSON.parse(sessionStorage.getItem('songa-selected-flight')||'null');}catch{state.selectedFlight=null;}}
  loadCurrentUser().then(()=>onRoute());
}
init();
