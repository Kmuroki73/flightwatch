import { cp, mkdir, readFile, readdir, stat, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const ASSETS = path.join(DIST, 'assets');
const today = new Date().toISOString().slice(0, 10);

const syntaxTargets = ['src/app.js','src/social-app.js','scripts/media-manifest.mjs','functions/homes/[slug].js','functions/sitemap.xml.js'];
for (const target of syntaxTargets) {
  const result = spawnSync(process.execPath, ['--check', path.join(ROOT, target)], { encoding: 'utf8' });
  if (result.status !== 0) {
    console.error('JavaScript syntax check failed: ' + target + '\n' + (result.stderr || result.stdout || result.error || 'Unknown syntax error'));
    process.exit(1);
  }
}

const pages = [
  {path:'/flights/fares',title:'Compare Recent Flight Prices | Songa',description:'Explore recently observed flight fares and check current prices with travel partners.',heading:'Compare recent flight prices.',body:'Search recent one-way fares by airport and date.',links:[['/travel-offers','Travel partners']]},
  {path:'/travel-offers',title:'Travel Partners | Songa',description:'Discover flight assistance, airport transfers, activities and travel eSIM partners.',heading:'Plan the rest of your trip.',body:'Explore travel services from Songa partner programmes.',links:[['/flights/fares','Compare flight prices']]},
  { path: '/', title: 'Songa | Live Flights, Flight Delays, Travel Stories & Homes', description: 'Track live flight status, discover flight delays and airport updates, share Jetlag travel stories, and find stays with Songa.', heading: 'Travel in motion.', body: 'Explore live flight updates, flight delays, airport experiences, traveller Jetlag stories and stays shared by hosts. Search a flight or share your journey.', links: [['/jetlag','Jetlag travel community'],['/flights/search','Search a flight'],['/homes','Homes'],['/host','Become a host']] },
  { path: '/flights/live', title: 'Live Airport Board & Flight Activity | Songa', description: 'Review provider-reported airport departures and arrivals, watch flights and understand disruption changes with Songa.', heading: 'Right now, around the world.', body: 'Explore provider-backed airport activity and search live departures or arrivals where FlightAware AeroAPI coverage is available.', links: [['/flights/search','Search by flight number'],['/disruptions','Disruption guidance'],['/my-journeys','My Flight Watch']] },
  { path: '/jetlag', title: 'Jetlag Travel Community | Flight Delays, Airport Experiences & Travel Stories | Songa', description: 'Share and discover flight delay updates, airport experiences, layovers, travel tips, destination stories and real traveller moments in Songa Jetlag.', heading: 'Every journey has a story.', body: 'Songa Jetlag is a travel community for flight updates, flight delays, airport experiences, layovers, missed connections, travel tips and destination stories. Share a text update in seconds, or add a photo or video when it helps tell your story.', links: [['/flights/search','Search live flight status'],['/disruptions','Flight delay and disruption guidance'],['/homes','Find a stay'],['/my-flights','My saved flights']] },
  { path: '/social', title: 'Songa Social | Travel Videos, Airports & Stays', description: 'Discover travel videos, airports, aircraft, destinations and published homes in the Songa visual travel feed.', heading: 'Stories from the way there.', body: 'Scroll travel videos, flight activity and published homes from the Songa travel community.', links: [['/flights/search','Search flights'],['/homes','Explore stays'],['/host','Become a host']] },
  { path: '/carpool', title: 'Songa Carpool | Share the Journey', description: 'Songa Carpool service information and journey coordination.', heading: 'Share the road.', body: 'Songa Carpool is a planned travel service. Booking and matching are not enabled until the service is connected.', links: [['/flights/search','Search flights'],['/homes','Explore stays']] },
  { path: '/cargo', title: 'Songa Cargo | Move What Matters', description: 'Songa Cargo service information and delivery coordination.', heading: 'Move what matters.', body: 'Songa Cargo is a planned travel service. Shipment booking and tracking are not enabled until the service is connected.', links: [['/flights/search','Search flights'],['/homes','Explore stays']] },
  { path: '/flights', title: 'Songa Flights | Live Flight Social Feed', description: 'Airport and aircraft videos with current FlightAware-powered flight status and disruption information.', heading: 'Flights in motion.', body: 'Watch flight moments and search current flight details.', links: [['/my-flights','My Flights'],['/','Live feed']] },
  { path: '/my-flights', title: 'My Flights | Songa', description: 'Follow your saved flights and manage disruption alerts.', heading: 'Your saved flights.', body: 'Keep saved journeys and alerts together.', links: [['/flights','Search flights'],['/','Live feed']] },
  { path: '/flights/search', title: 'Live Flight Search & Flight Status | Songa', description: 'Search flight numbers, review provider-backed flight status and keep your journey in view with Songa Flight Intelligence.', heading: 'Find your flight. Know what is happening.', body: 'Search a flight number and travel date to request the latest available information from Songa’s configured aviation provider. Data availability depends on the airline, route and provider coverage.', links: [['/my-journeys','My Flight Watch'],['/disruptions','Flight disruption guidance'],['/ai','Ask Songa AI']] },
  { path: '/disruptions', title: 'Flight Delays & Disruption Information | Songa', description: 'Understand provider-reported flight status changes and practical next steps. Confirm operational changes with your airline.', heading: 'When plans change, get clarity.', body: 'Songa helps travellers understand available flight status information and find relevant assistance. Flight status is not a guarantee, and legal eligibility or compensation outcomes are not determined by Songa.', links: [['/flights/search','Search a flight'],['/services','Travel assistance'],['/ai','Ask Songa AI']] },
  { path: '/ai', title: 'Songa AI Travel Companion | Songa', description: 'Ask Songa about a flight, travel disruption, destination or accommodation. AI guidance uses connected information where available.', heading: 'A clearer next move for your journey.', body: 'Ask Songa about flight status, travel planning, accommodation discovery and practical next steps. Answers depend on configured AI services and available verified data.', links: [['/flights/search','Flight search'],['/homes','Find a stay'],['/services','Travel services']] },

  { path: '/homes/nashipai-mara-river-view-villa', title: 'Nashipai Mara River View Villa | SongaHomes by Songa', description: 'Explore Nashipai Mara’s River View Villa in Lemek Conservancy. Contact the property directly to request current rates, availability and experience details.', heading: 'Nashipai Mara River View Villa.', body: 'A private River View Villa in Lemek Conservancy, Maasai Mara. Request current rates, dates, inclusions and safari experience details directly from Nashipai Mara at info@nashipaimara.com.', links: [['/homes','Explore SongaHomes'],['/homes/request','Send a stay request'],['mailto:info@nashipaimara.com','Contact Nashipai Mara']] },
  { path: '/go/planb/dreamer', title: 'Continue to Plan B as a Dreamer | Songa', description: 'Continue from Songa to Plan B Rentals to complete your separate Dreamer signup.', heading: 'Continue to Plan B as a Dreamer.', body: 'Songa is opening the Plan B partner destination. Your Plan B account, Dream and subscription terms are managed by Plan B.', links: [['/homes','Return to SongaHomes']], noindex: true },
  { path: '/go/planb/host', title: 'Continue to Plan B as a Host | Songa', description: 'Continue from Songa to Plan B Rentals to complete your separate Host signup.', heading: 'Continue to Plan B as a Host.', body: 'Songa is opening the Plan B partner destination. Your Plan B Host account and subscription terms are managed by Plan B.', links: [['/homes','Return to SongaHomes']], noindex: true },
  { path: '/homes/messages', title: 'SongaHomes Messages | Private Host Conversations', description: 'Sign in to continue private conversations with SongaHomes hosts about availability, rates and stay details.', heading: 'Your stay conversations.', body: 'A private inbox for SongaHomes guests and hosts. Sign in to review conversations and message about published properties.', links: [['/homes','Explore SongaHomes'],['/homes/listings','Browse stays']], noindex: true },
  { path: '/homes/request', title: 'Describe Your Ideal Stay | SongaHomes by Songa', description: 'Share your destination, dates, group size, budget and stay preferences with Songa. Your private request is separate from any Plan B signup.', heading: 'Tell us about the stay you have in mind.', body: 'Complete a private accommodation request with your destination, dates, group, budget and essentials. Songa will receive your enquiry; you can separately choose to continue to Plan B.', links: [['/homes','Back to SongaHomes'],['/privacy','Privacy'],['/terms','Terms']], noindex: true },
  { path: '/homes/host', title: 'Introduce Your Property | SongaHomes by Songa', description: 'Tell Songa about your accommodation business or property. Share your location, property type and existing booking channels.', heading: 'Introduce your property.', body: 'Send Songa a private host introduction. Keep your existing booking channels; Plan B account creation and its host subscription are handled separately on the partner website.', links: [['/homes','Back to SongaHomes'],['/privacy','Privacy'],['/terms','Terms']], noindex: true },
  { path: '/admin/staysbnb', title: 'SongaHomes Operations | Songa Admin', description: 'Private SongaHomes operations workspace.', heading: 'SongaHomes Operations.', body: 'This private workspace is available only to authorised Songa administrators.', links: [['/homes','Public SongaHomes']], noindex: true },
  { path: '/admin/staysbnb/growth', title: 'SongaHomes Growth & Affiliate Revenue | Songa Admin', description: 'Private SongaHomes affiliate and campaign reporting workspace.', heading: 'Growth and affiliate revenue.', body: 'This private workspace is available only to authorised Songa administrators.', links: [['/homes','Public SongaHomes']], noindex: true },
  { path: '/homes/listings', title: 'Published Homes & Stays | SongaHomes', description: 'Browse published SongaHomes holiday homes, furnished apartments and rentals. Filter by destination and contact hosts directly for current availability.', heading: 'Explore published homes.', body: 'Browse accommodation listings submitted by SongaHomes hosts. Search by destination, neighbourhood, property type and budget, then contact the host to confirm availability.', links: [['/homes','SongaHomes home'],['/homes/kenya','Homes in Kenya'],['/host','List your property']] },
  { path: '/homes', title: 'SongaHomes | Find Your Next Stay', description: 'Discover partner properties, holiday homes, furnished apartments and destination inspiration. Share your stay requirements or introduce your property to Songa.', heading: 'Find a place. Make yourself at home.', body: 'SongaHomes brings together partner stays, destination discovery and private traveller requests. Explore Nashipai Mara River View Villa, share your dates and budget, or introduce your property.', links: [['/homes/request','Find my stay'],['/homes/host','Introduce your property'],['/homes/nashipai-mara-river-view-villa','Nashipai Mara River View Villa'],['/homes/listings','Browse published homes']] },
  { path: '/homes/kenya', title: 'Homes & Rentals in Kenya | SongaHomes', description: 'Explore apartments, Airbnb-style stays, furnished rentals and holiday homes across Kenya. Free property listings for hosts.', heading: 'Discover homes across Kenya.', body: 'Search apartments, bedsitters, furnished rentals, holiday homes and short stays across Kenya’s counties, cities, estates and neighbourhoods.', links: [['/homes/nairobi','Nairobi apartments'],['/homes/mombasa','Mombasa stays'],['/homes/meru','Meru homes'],['/host','List a property free']] },
  { path: '/homes/nairobi', title: 'Apartments & Short Stays in Nairobi | SongaHomes', description: 'Discover Nairobi apartments, furnished rentals, short stays and homes. Browse listings and contact hosts directly.', heading: 'Find your Nairobi stay.', body: 'Explore furnished apartments, short-stay accommodation, bedsitters and long-term rentals across Nairobi. Search by property type, location and price.', links: [['/homes','All SongaHomes listings'],['/homes/short-stays','Short stays'],['/homes/rentals','Long-term rentals']] },
  { path: '/homes/mombasa', title: 'Holiday Homes & Rentals in Mombasa | SongaHomes', description: 'Explore Mombasa holiday homes, apartments, furnished rentals and coastal stays.', heading: 'Find a coastal stay in Mombasa.', body: 'Discover apartments, holiday homes and short stays in Mombasa and surrounding coastal areas. Listing details, rates and availability are supplied by hosts or approved partners.', links: [['/homes','Explore all homes'],['/homes/short-stays','Short stays'],['/host','List your property']] },
  { path: '/homes/meru', title: 'Homes & Rentals in Meru | SongaHomes', description: 'Discover homes, furnished apartments and short stays in Meru and surrounding towns.', heading: 'Find a place in Meru.', body: 'Explore local rentals, furnished apartments, guest accommodation and short stays around Meru. Hosts can list properties for free during launch.', links: [['/homes/listings','Explore Kenya'],['/homes/rentals','Long-term rentals'],['/host','List your property']] },
  { path: '/homes/kisumu', title: 'Apartments & Rentals in Kisumu | SongaHomes', description: 'Discover apartments, furnished rentals, short stays and houses in Kisumu, Kenya.', heading: 'Find your Kisumu stay.', body: 'Explore apartments, furnished rentals, family homes and short stays around Kisumu. Confirm pricing and availability with the property host.', links: [['/homes/listings','Explore Kenya'],['/homes/rentals','Long-term rentals'],['/host','List a property free']] },
  { path: '/homes/nakuru', title: 'Apartments & Rentals in Nakuru | SongaHomes', description: 'Explore apartments, houses, short stays and furnished rentals in Nakuru, Kenya.', heading: 'Find a place in Nakuru.', body: 'Browse property listings in Nakuru and nearby areas. Search short stays, furnished accommodation and long-term rental homes.', links: [['/homes/listings','Explore Kenya'],['/homes/short-stays','Short stays'],['/host','List a property free']] },
  { path: '/homes/kiambu', title: 'Homes & Rentals in Kiambu County | SongaHomes', description: 'Browse apartments, rentals and family homes in Kiambu County, Kenya.', heading: 'Find a home in Kiambu County.', body: 'Discover rental apartments, family houses and furnished stays across Kiambu County. Listing availability is supplied by the host.', links: [['/homes/nairobi','Nairobi homes'],['/homes/listings','Explore Kenya'],['/host','List a property free']] },
  { path: '/homes/nyeri', title: 'Homes & Rentals in Nyeri | SongaHomes', description: 'Discover accommodation, apartments and rentals in Nyeri, Kenya.', heading: 'Find a place in Nyeri.', body: 'Browse furnished accommodation, rentals and short stays in Nyeri and the surrounding highlands.', links: [['/homes/listings','Explore Kenya'],['/homes/meru','Meru homes'],['/host','List a property free']] },
  { path: '/homes/maasai-mara', title: 'Maasai Mara Safari Stays | SongaHomes', description: 'Explore independently operated safari camps and partner stays in the Maasai Mara. Confirm live rates, park access and availability directly with each property.', heading: 'Find a stay in the Maasai Mara.', body: 'Discover safari camps and lodges in the Maasai Mara, including independently operated properties. Confirm operating status, rates, park fees, room availability and inclusions directly with the property.', links: [['/homes','All SongaHomes stays'],['/homes/samburu','Samburu safari stays'],['/homes/nakuru','Nakuru stays']] },
  { path: '/homes/samburu', title: 'Samburu Safari Lodges & Stays | SongaHomes', description: 'Explore independently operated lodges and safari stays in Samburu and northern Kenya. Confirm rates and availability with each property.', heading: 'Explore Samburu stays.', body: 'Find safari lodges and independent accommodation around Samburu and northern Kenya. Confirm reserve access, rates, room availability and travel logistics directly with each property.', links: [['/homes','All SongaHomes stays'],['/homes/maasai-mara','Maasai Mara stays'],['/homes/nanyuki','Nanyuki stays']] },
  { path: '/homes/tsavo', title: 'Tsavo Holiday Stays & Rentals | SongaHomes', description: 'Discover holiday stays, furnished apartments and safari-area accommodation around Tsavo, Kenya. Check property details and availability with hosts.', heading: 'Find a stay around Tsavo.', body: 'Explore accommodation around Tsavo and nearby travel routes. Confirm location, rates, availability and property details directly with the host.', links: [['/homes/listings','Explore Kenya'],['/homes/short-stays','Short stays'],['/host','List your property']] },
  { path: '/homes/nanyuki', title: 'Holiday Homes & Rentals in Nanyuki | SongaHomes', description: 'Explore holiday homes, furnished apartments and stays in Nanyuki, Kenya.', heading: 'Find your Nanyuki stay.', body: 'Discover holiday homes, cottages, furnished rentals and accommodation around Nanyuki. Confirm details with the listing host.', links: [['/homes/listings','Explore Kenya'],['/homes/nyeri','Nyeri homes'],['/host','List a property free']] },
  { path: '/homes/naivasha', title: 'Holiday Homes & Rentals in Naivasha | SongaHomes', description: 'Discover holiday homes, cottages and furnished stays in Naivasha, Kenya.', heading: 'Find a Naivasha escape.', body: 'Explore cottages, holiday homes, apartments and furnished stays around Naivasha and Lake Naivasha.', links: [['/homes/listings','Explore Kenya'],['/homes/short-stays','Short stays'],['/host','List a property free']] },
  { path: '/homes/kilifi', title: 'Holiday Homes & Rentals in Kilifi | SongaHomes', description: 'Browse coastal holiday homes, apartments and rentals in Kilifi, Kenya.', heading: 'Find a coastal stay in Kilifi.', body: 'Explore coastal holiday homes, rentals and short stays in Kilifi. Property details and availability are provided by hosts or approved partners.', links: [['/homes/mombasa','Mombasa stays'],['/homes/short-stays','Short stays'],['/host','List a property free']] },
  { path: '/homes/diani', title: 'Diani Beach Holiday Homes & Stays | SongaHomes', description: 'Discover holiday apartments, villas and short stays around Diani Beach, Kenya.', heading: 'Find your Diani escape.', body: 'Browse holiday apartments, private villas and short stays in Diani Beach and the South Coast.', links: [['/homes/mombasa','Coastal stays'],['/homes/short-stays','Short stays'],['/host','List a property free']] },
  { path: '/homes/watamu', title: 'Watamu Holiday Homes & Stays | SongaHomes', description: 'Explore holiday homes, villas and short stays in Watamu, Kenya.', heading: 'Find your Watamu stay.', body: 'Discover beach houses, holiday villas and short stays around Watamu. Confirm dates, rates and house rules directly with the host.', links: [['/homes/kilifi','Kilifi homes'],['/homes/short-stays','Short stays'],['/host','List a property free']] },
  { path: '/homes/short-stays', title: 'Short-Stay Apartments & Holiday Homes | SongaHomes', description: 'Browse short-stay apartments, holiday homes, furnished rentals and guest houses in Kenya and internationally.', heading: 'Stay a night, a week or longer.', body: 'Find short stays and holiday accommodation across Kenya and destinations worldwide. Confirm dates, prices and house rules directly with the host or partner.', links: [['/homes','Browse all homes'],['/homes/nairobi','Nairobi stays'],['/homes/mombasa','Mombasa stays']] },
  { path: '/homes/rentals', title: 'Long-Term Rentals & Houses | SongaHomes', description: 'Explore apartments, houses, bedsitters and long-term rental listings across Kenya and international destinations.', heading: 'A home for the next chapter.', body: 'Browse rental listings for apartments, bedsitters, studios, family homes and furnished monthly stays. Filter by location, property type and budget.', links: [['/homes/kenya','Homes in Kenya'],['/homes/nairobi','Nairobi rentals'],['/host','List a rental free']] },
  { path: '/host', title: 'List Your Property for Free | SongaHomes Hosts', description: 'List apartments, holiday homes, furnished rentals and guest houses for free on SongaHomes. Reach travellers from Kenya and worldwide.', heading: 'List your property for free.', body: 'SongaHomes gives property owners and agents a place to present accommodation to travellers. Create an account, add property details and photographs, and submit your listing for review.', links: [['/homes','Discover SongaHomes'],['/homes/listings','Browse Kenya homes'],['/about','About Songa']] },
  { path: '/services', title: 'Travel Services & Assistance | Songa', description: 'Explore travel assistance and partner services connected to flight intelligence and your journey.', heading: 'Helpful services for the moments around your flight.', body: 'Explore travel assistance, accommodation discovery and approved partner services. Affiliate relationships are labelled, and referral clicks are not confirmed bookings or revenue.', links: [['/disruptions','Flight disruption information'],['/homes','SongaHomes'],['/flights/search','Flight search']] },
  { path: '/connect', title: 'Songa Connect | Travel & Accommodation Partners', description: 'Partner with Songa to reach travellers through accommodation discovery, guest enquiries and flight-aware arrival coordination.', heading: 'A better arrival for every guest.', body: 'Songa Connect is the partner layer for property hosts, accommodation providers and transfer businesses. Contact Songa to discuss a listing or a partner pilot.', links: [['/host','Host Studio'],['/homes','SongaHomes'],['mailto:partners@songa.co.ke','Contact Songa partnerships']] },
  { path: '/about', title: 'About Songa | Journey Intelligence', description: 'Songa connects flight intelligence, travel guidance and accommodation discovery for travellers in Kenya and around the world.', heading: 'The journey is more than the flight.', body: 'Songa brings together flight status information, travel guidance and accommodation discovery. The product is designed for travellers in Kenya and international markets, with free property listings during launch.', links: [['/flights/search','Flight intelligence'],['/homes','SongaHomes'],['/host','List a property']] },
  { path: '/privacy', title: 'Privacy & Data Use | Songa', description: 'Learn how Songa handles account details, flight watches, property enquiries, advertising preferences and personalisation.', heading: 'Your journey information remains yours.', body: 'Songa uses account details, saved flights, travel preferences, property listings and enquiries to provide the services requested. Personal itineraries are not sold to advertisers. Read the full privacy notice in the application and contact privacy@songa.co.ke for privacy requests.', links: [['/about','About Songa'],['/homes','SongaHomes'],['/account','Account']] },
  { path: '/terms', title: 'Terms of Use | Songa', description: 'Terms for using Songa flight intelligence, SongaHomes property discovery, partner referrals and enquiries.', heading: 'Using Songa.', body: 'Songa provides flight information from configured third-party providers and property details supplied by hosts or approved partners. Songa does not guarantee flight operations, property availability, pricing or booking outcomes. Confirm important details with airlines, hosts and booking partners.', links: [['/privacy','Privacy'],['/flights/search','Flight search'],['/homes','SongaHomes']] }  ,{ path: '/my-journeys', title: 'My Journeys & Flight Watch | Songa', description: 'View flights saved to your private Songa account and review the latest available provider information.', heading: 'Your watched flights, in one place.', body: 'Sign in to review your saved flights and the most recent information available from the configured flight provider.', links: [['/flights/search','Search a flight'],['/account','Sign in']] , noindex: true }
  ,{ path: '/account', title: 'Sign In or Create an Account | Songa', description: 'Access your Songa flight watchlist, saved journeys, property enquiries and host tools.', heading: 'Your Songa account.', body: 'Sign in or create an account to use private flight watch and property host features.', links: [['/privacy','Privacy'],['/terms','Terms']] , noindex: true }
  ,{ path: '/calendar', title: 'Travel Calendar | Songa', description: 'Keep your saved flight journeys organised with Songa.', heading: 'Your travel at a glance.', body: 'Sign in to see your saved journeys in your Songa calendar.', links: [['/my-journeys','My journeys'],['/account','Sign in']] , noindex: true }
  ,{ path: '/profile', title: 'Traveller Profile & Preferences | Songa', description: 'Manage your home airport, preferred currency and travel interests in your private Songa profile.', heading: 'Your journey, your preferences.', body: 'Manage the details used to personalise your own Songa experience. This private area is not indexed.', links: [['/my-journeys','My journeys'],['/privacy','Privacy']] , noindex: true }
  ,{ path: '/whatsapp', title: 'WhatsApp Flight Alerts | Songa', description: 'Connect WhatsApp to receive Songa flight updates after verifying your number and enabling notifications.', heading: 'Flight updates on WhatsApp.', body: 'Connect and verify your number, then choose which flight notifications you want. This private area is not indexed.', links: [['/my-journeys','My journeys'],['/privacy','Privacy']] , noindex: true }
  ,{ path: '/admin/homes', title: 'SongaHomes Property Administration', description: 'Private SongaHomes operations workspace.', heading: 'Property operations.', body: 'This workspace is available only to authorised SongaHomes administrators.', links: [['/homes','SongaHomes']] , noindex: true }
  ,{ path: '/admin/revenue', title: 'Songa Commercial Intelligence', description: 'Private Songa commercial attribution and verified revenue workspace.', heading: 'Revenue, with receipts.', body: 'This workspace is available only to authorised Songa administrators.', links: [['/about','About Songa']] , noindex: true }

];

await rm(DIST, { recursive: true, force: true });
await mkdir(ASSETS, { recursive: true });
await cp(path.join(ROOT,'src','index.html'), path.join(DIST,'index.html'));
await cp(path.join(ROOT,'src','social.css'), path.join(ASSETS,'app.css'));
await cp(path.join(ROOT,'src','social-app.js'), path.join(ASSETS,'app.js'));
await cp(path.join(ROOT,'public'), DIST, { recursive: true, filter: (src) => !src.endsWith('config.js') });
// Read the verified media manifest generated after FFmpeg normalisation.
const publicDir = path.join(ROOT, 'public');
let videoItems = [];
try {
  const manifest = JSON.parse(await readFile(path.join(publicDir,'media-manifest.json'),'utf8'));
  if (Array.isArray(manifest)) videoItems = manifest.filter(v => v && typeof v.name === 'string' && typeof v.url === 'string');
} catch { /* Cloudflare local builds can use the safe fallback below. */ }
if (!videoItems.length) {
  const videoNames = (await readdir(publicDir)).filter(name => /\.(mp4|webm|mov|m4v)$/i.test(name));
  videoItems = await Promise.all(videoNames.map(async name => {
    const size = (await stat(path.join(publicDir,name))).size;
    const lower = name.toLowerCase();
    const category = /^(flight|airport)[-_]/.test(lower) ? 'flight' : /^(home|stay|camp)[-_]/.test(lower) ? 'home' : 'travel';
    return {name,url:'/'+encodeURIComponent(name),size, duration:0, category,
      title:category==='flight'?'A flight moment':category==='home'?'A place to stay':'Travel in motion'};
  }));
}
videoItems.sort((a,b)=>Number(a.size||0)-Number(b.size||0) || Number(a.duration||0)-Number(b.duration||0));
await writeFile(path.join(DIST,'videos.json'),JSON.stringify(videoItems.map(v=>({
  name:v.name, title:v.title||'Travel in motion', category:v.category||'travel',
  size:Number(v.size||0), duration:Number(v.duration||0), url:v.url
})),null,2)+'\n');


// Browser-safe Supabase project configuration. The publishable key is intentionally public;
 // RLS and server-side function secrets remain the security boundary. Never put sb_secret/service_role here.
const SONGA_PUBLIC_SUPABASE_URL = 'https://qrvzpfdlyzmnzblaildz.supabase.co';
const SONGA_PUBLIC_SUPABASE_KEY = 'sb_publishable_xTFpb_109UT_WV-VpWWbxg_T8D_gcS0';
const envSupabaseUrl = process.env.VITE_SUPABASE_URL || '';
const publicConfig = {
  supabaseUrl: envSupabaseUrl.includes('qrvzpfdlyzmnzblaildz') ? envSupabaseUrl : SONGA_PUBLIC_SUPABASE_URL,
  supabaseAnonKey: SONGA_PUBLIC_SUPABASE_KEY,
  flightSearchFunction: process.env.VITE_FLIGHT_SEARCH_FUNCTION || 'flight-search',
  whatsappLinkFunction: process.env.VITE_WHATSAPP_LINK_FUNCTION || 'whatsapp-link',
  aiFunction: process.env.VITE_SONGA_AI_FUNCTION || 'songa-ai-assistant',
  whatsappLinkFunction: process.env.VITE_WHATSAPP_LINK_FUNCTION || 'whatsapp-link',
  // Default affiliate destination found in the active Songa source. Preserve it exactly; role-specific overrides may be set after advertiser approval.
  planBHomesUrl: process.env.VITE_PLANB_HOMES_URL || 'https://tt.planbrentals.com/c?c=41255&m=12&a=512363&r=&u=',
  planBDreamerUrl: process.env.VITE_PLANB_DREAMER_URL || process.env.VITE_PLANB_HOMES_URL || 'https://tt.planbrentals.com/c?c=41255&m=12&a=512363&r=&u=',
  planBHostUrl: process.env.VITE_PLANB_HOST_URL || process.env.VITE_PLANB_HOMES_URL || 'https://tt.planbrentals.com/c?c=41255&m=12&a=512363&r=&u=',
  airhelpUrl: process.env.VITE_AIRHELP_URL || 'https://airhelp.tpx.gr/n7vOlnPq',
  bookingAffiliateUrl: process.env.VITE_BOOKING_AFFILIATE_URL || '',
  carpoolingUrl: process.env.VITE_CARPOOLING_URL || '',
  cargoUrl: process.env.VITE_CARGO_URL || '',
  androidAppUrl: process.env.VITE_ANDROID_APP_URL || '',
  iosAppUrl: process.env.VITE_IOS_APP_URL || '',
  adsenseClient: process.env.VITE_ADSENSE_CLIENT || '',
  adsenseHomesSlot: process.env.VITE_ADSENSE_HOMES_SLOT || '',
  adsenseTravelSlot: process.env.VITE_ADSENSE_TRAVEL_SLOT || '',
  // Must remain false until an appropriate certified CMP/consent flow has been integrated and verified.
  adsenseCmpReady: process.env.VITE_ADSENSE_CMP_READY === 'true',
  supportWhatsApp: process.env.VITE_SUPPORT_WHATSAPP || '',
  googleSiteVerification: process.env.VITE_GOOGLE_SITE_VERIFICATION || '',
  ga4MeasurementId: process.env.VITE_GA4_ID || ''
};
if (!publicConfig.supabaseUrl || !publicConfig.supabaseAnonKey) {
  throw new Error('Missing public Supabase configuration. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (or legacy VITE_SUPABASE_ANON_KEY) in Cloudflare Pages build variables, then rebuild.');
}
if (publicConfig.supabaseAnonKey.startsWith('sb_secret_')) {
  throw new Error('A Supabase secret key cannot be used by the browser app. Set VITE_SUPABASE_PUBLISHABLE_KEY instead.');
}
if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(publicConfig.supabaseUrl.replace(/\/$/, ''))) {
  throw new Error('VITE_SUPABASE_URL must be the HTTPS URL of the intended Supabase project.');
}
await writeFile(path.join(DIST,'config.js'), `window.SONGA_CONFIG = ${JSON.stringify(publicConfig, null, 2)};\n`);

// Give each release a distinct application URL so browsers load matching assets.
const { createHash } = await import('node:crypto');
const revisionFor = bytes => createHash('sha256').update(bytes).digest('hex').slice(0,16);
const scriptBytes = await readFile(path.join(ASSETS,'app.js'));
const styleBytes = await readFile(path.join(ASSETS,'app.css'));
const appScriptUrl = '/assets/app-' + revisionFor(scriptBytes) + '.js';
const appStyleUrl = '/assets/app-' + revisionFor(styleBytes) + '.css';
await writeFile(path.join(DIST, appScriptUrl.slice(1)), scriptBytes);
await writeFile(path.join(DIST, appStyleUrl.slice(1)), styleBytes);
const base = (await readFile(path.join(DIST,'index.html'),'utf8'))
  .replace('/assets/app.js', appScriptUrl)
  .replace('/assets/app.css', appStyleUrl);
const escapeHtml = (v) => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fallback = (page) => {
  const links = (page.links||[]).map(([href,label]) => `<li><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`).join('');
  return `<main id="main-content" class="seo-fallback"><article><p><strong>Songa · Journey Intelligence</strong></p><h1>${escapeHtml(page.heading)}</h1><p>${escapeHtml(page.body)}</p><nav aria-label="Related Songa pages"><ul>${links}</ul></nav><p><a href="/">Return to Songa homepage</a></p></article></main>`;
};
for (const page of pages) {
  const route = page.path;
  const canonical = `https://songa.co.ke${route === '/' ? '/' : route}`;
  let html = base
    .replace(/<title>.*?<\/title>/s, `<title>${escapeHtml(page.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(">)/, `$1${escapeHtml(page.description)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(">)/, `$1${escapeHtml(page.title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(">)/, `$1${escapeHtml(page.description)}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(">)/, `$1${escapeHtml(canonical)}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(">)/, `$1${escapeHtml(canonical)}$2`)
    .replace(/<meta name="robots"[^>]*>/i, `<meta name="robots" content="${page.noindex ? 'noindex,follow' : 'index,follow'}">`);
  const appStart = html.indexOf('<div id="app"');
  const scriptMarker = `<script type="module" src="${appScriptUrl}"></script>`;
  const scriptIndex = html.indexOf(scriptMarker, appStart);
  if (appStart >= 0 && scriptIndex > appStart) {
    html = html.slice(0, appStart) + `<div id="app">${fallback(page)}</div>\n  ` + html.slice(scriptIndex);
  }
  if (publicConfig.googleSiteVerification) {
    html = html.replace('</head>', `  <meta name="google-site-verification" content="${escapeHtml(publicConfig.googleSiteVerification)}">\n</head>`);
  }
  const structured = {
    '@context':'https://schema.org',
    '@type': route.startsWith('/homes') ? 'CollectionPage' : 'WebPage',
    name: page.title,
    description: page.description,
    url: canonical,
    isPartOf: { '@id':'https://songa.co.ke/#website' },
    publisher: { '@id':'https://songa.co.ke/#organization' }
  };
  html = html.replace('</head>', `  <script type="application/ld+json" id="songa-page-jsonld">${JSON.stringify(structured).replace(/</g,'\\u003c')}</script>\n</head>`);
  const outDir = route === '/' ? DIST : path.join(DIST, route.slice(1));
  await mkdir(outDir,{recursive:true});
  await writeFile(path.join(outDir,'index.html'),html);
}

const sitemapPages = pages.filter(p => !p.noindex);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapPages.map(p=>`  <url><loc>https://songa.co.ke${p.path==='/'?'/':p.path}</loc><lastmod>${today}</lastmod><changefreq>${p.path.startsWith('/homes')?'daily':'weekly'}</changefreq><priority>${p.path==='/'?'1.0':p.path==='/homes'||p.path==='/flights/search'?'0.9':'0.7'}</priority></url>`).join('\n')}\n</urlset>\n`;
await writeFile(path.join(DIST,'sitemap.xml'),sitemap);
await writeFile(path.join(DIST,'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: https://songa.co.ke/sitemap.xml\n`);
await writeFile(path.join(DIST,'_redirects'), `/staysbnb /homes 301\n/staysbnb/* /homes/:splat 301\n/flights /index.html 200\n/jetlag /index.html 200\n/community /jetlag 301\n/my-flights /index.html 200\n/search /flights 301\n/watchlist /my-flights 301\n/my-journeys /my-flights 301\n/copilot /ai 301\n/host/list-your-property /host 301`);
await writeFile(path.join(DIST,'_routes.json'), JSON.stringify({version:1,include:['/homes/*','/sitemap.xml','/api/flights/search','/api/travel/*'],exclude:[]},null,2)+'\n');
await writeFile(path.join(DIST,'_headers'), `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: geolocation=(self), camera=(self), microphone=(self)\n  X-Frame-Options: SAMEORIGIN\n  Strict-Transport-Security: max-age=31536000; includeSubDomains\n/assets/*\n  Cache-Control: public, max-age=0, must-revalidate\n/config.js\n  Cache-Control: no-store\n/*.html\n  Cache-Control: public, max-age=0, must-revalidate\n/sitemap.xml\n  Cache-Control: public, max-age=300, s-maxage=1800\n`);
// Songa 5.0 release checks — active files are the video-first social app.
const builtIndex = await readFile(path.join(DIST,'index.html'),'utf8');
const builtApp = await readFile(path.join(ASSETS,'app.js'),'utf8');
const builtCss = await readFile(path.join(ASSETS,'app.css'),'utf8');
const builtVideos = JSON.parse(await readFile(path.join(DIST,'videos.json'),'utf8'));
const moduleScript = `<script type="module" src="${appScriptUrl}"></script>`;
const appOpen = builtIndex.indexOf('<div id="app">');
const scriptAt = builtIndex.indexOf(moduleScript);
const appContainer = appOpen >= 0 && scriptAt > appOpen ? builtIndex.slice(appOpen,scriptAt) : '';
const smokeErrors = [];
if (!appContainer.includes('class="seo-fallback"') || !appContainer.trimEnd().endsWith('</div>')) smokeErrors.push('Root app fallback container is missing or incomplete.');
if (scriptAt < 0 || !builtIndex.includes(`href="${appStyleUrl}"`)) smokeErrors.push('Application JavaScript or CSS reference is missing.');
for (const marker of ['Songa 5.0','function shell()','function videoCard(','function homeCard(','function flightCard(','flight-search','flight_watches','flightSearchOverlay','watch-search-flight','songa_homes','songa_social_posts','sg-host-auth-form','saveHostProfile','sg-edit-home-form','openEditHome','updateHostHome','approveHome','songa_home_enquiries','data-enquiry-status','songa_homes_admins','pending_review','sg-homes-search-intro','whatsapp-link','IntersectionObserver']) {
  if (!builtApp.includes(marker)) smokeErrors.push('Active Songa 5.0 app missing: ' + marker);
}
for (const marker of ['.sg-feed{','display:flex;flex-direction:column','width:100%','object-fit:contain','sg-full-width','sg-community-composer','sg-text-stage','sg-flight-search-dialog','sg-disruption-notice','.sg-overlay{','.sg-discovery-rail{','.sg-discovery-item{','.sg-host-hero','.sg-host-signup-panel','.sg-host-welcome','.sg-homes-search-intro','.sg-host-inbox','.sg-host-enquiry','.sg-host-row-actions','.sg-intel-ticker','.sb-hero','.sb-directory-link','.sb-directory-page','.sb-planb-process','.sb-affiliate-overview','.sg-chat-thread']) {
  if (!builtCss.includes(marker)) smokeErrors.push('Songa 5.0 responsive styling missing: ' + marker);
}
const visibleActions = new Set([...builtApp.matchAll(/data-action="([^"]+)"/g)].map(match => match[1]).filter(action => /^[a-z][a-z0-9-]*$/.test(action)));
const clickHandlers = new Set([...builtApp.matchAll(/kind==='([^']+)'/g)].map(match => match[1]));
for (const action of visibleActions) if (!clickHandlers.has(action)) smokeErrors.push('Visible button has no click handler: ' + action);
if (builtApp.includes('onclick=') || builtApp.includes('event.stopPropagation()')) smokeErrors.push('Inline event handling may block delegated modal controls.');
if (builtApp.includes('sg-play-retry') || builtApp.includes('Tap to play')) smokeErrors.push('Obsolete Tap to play overlay remains.');
for (const marker of [
  "Array.from(document.querySelectorAll('.sg-video'))",
  "function authConfigNotice()",
  "contains('sg-modal-backdrop')",
  "const redirectTo=location.origin+location.pathname+location.search;",
  "url.searchParams.set('redirect_to',redirectTo)",
  "ANON.startsWith('sb_publishable_')",
  "function discoveryRail()",
  "function shuffleVideosLightweightFirst(items)",
  "songa-last-lead-video-v1",
  "// Community updates lead the Live stream; new posts arrive over Realtime without a refresh.",
  "function startRealtime()",
  "function announcementMarkup()",
  "'quick-flight','flight','Search flight'",
  "'quick-stay','stay','Next Stay'",
  "'quick-planb','rental','Plan B Rentals'",
  "'quick-compensation','claim','Flight compensation'",
  "sizeA-sizeB",
  "songa-last-lead-video-v1"
]) {
  if (!builtApp.includes(marker)) smokeErrors.push('Songa 5.0 interaction safeguard missing: ' + marker);
}

if (!Array.isArray(builtVideos) || builtVideos.length === 0) smokeErrors.push('No video assets were catalogued from public/.');
const missingVideos = [];
let previousSize = -1;
const seenUrls = new Set();
for (const video of builtVideos) {
  try {
    const videoPath = path.join(DIST,video.name);
    const decodedName = decodeURIComponent(new URL(video.url,'https://songa.invalid').pathname.slice(1));
    if (decodedName !== video.name || !video.url.startsWith('/')) { missingVideos.push(video.name + ' (catalogue URL mismatch)'); continue; }
    if (seenUrls.has(video.url)) { missingVideos.push(video.name + ' (duplicate URL)'); continue; }
    seenUrls.add(video.url);
    const videoStat = await stat(videoPath);
    if (!videoStat.isFile() || videoStat.size < 1024) { missingVideos.push(video.name + ' (empty or too small)'); continue; }
    if (Number(video.size||0) && videoStat.size !== Number(video.size)) missingVideos.push(video.name + ' (manifest size mismatch)');
    if (Number(video.size||0) < previousSize) smokeErrors.push('Video catalogue is not sorted smallest-first.');
    previousSize = Number(video.size||videoStat.size);
    if (path.extname(video.name).toLowerCase() === '.mp4') {
      const bytes = await readFile(videoPath);
      if (bytes.toString('ascii',4,8) !== 'ftyp') missingVideos.push(video.name + ' (not an MP4 container)');
    }
  } catch { missingVideos.push(video.name + ' (missing from dist/)'); }
}
if (missingVideos.length) smokeErrors.push('Video asset verification failed: ' + missingVideos.join(', '));
if (builtCss.includes('.sg-snow-layer') || builtCss.includes('.sg-christmas-lights') || builtCss.includes('songaSnowfall')) smokeErrors.push('Seasonal snow/rain overlay must not ship on the Songa interface.');
if (!builtCss.includes('@media(min-width:1200px){#sg-main{max-width:1540px}.sg-feed{grid-template-columns:repeat(2,minmax(0,1fr))')) smokeErrors.push('Desktop video feed must use the two-column layout.');
if (smokeErrors.length) {
  console.error('Songa 5.0 release checks failed:\n' + smokeErrors.join('\n'));
  process.exit(1);
}
console.log('Songa 5.2 build checks passed: dedicated host onboarding, moderated multi-property publishing, keyword-searchable SongaHomes, full-width uncut video stages and community text/media feed. ' + builtVideos.length + ' media assets in smallest-first order.');
console.log('Cloudflare Pages release identity: branch=' + (process.env.CF_PAGES_BRANCH || 'unknown') + ' commit=' + (process.env.CF_PAGES_COMMIT_SHA || 'unknown'));

console.log(`Songa 5.0 built: ${pages.length} page routes (${sitemapPages.length} indexable sitemap routes), assets, runtime config, sitemap and security headers.`);
