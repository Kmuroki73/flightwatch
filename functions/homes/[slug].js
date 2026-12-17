const RESERVED = new Set([
  'kenya', 'nairobi', 'mombasa', 'meru', 'kisumu', 'nakuru', 'kiambu', 'nyeri',
  'nanyuki', 'naivasha', 'kilifi', 'diani', 'watamu', 'short-stays', 'rentals'
]);

const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

const safeImage = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
};

const xmlSafe = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
}[char]));

function jsonLd(home, canonical, image) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    name: home.title,
    description: String(home.description || '').slice(0, 500),
    url: canonical,
    image: image ? [image] : undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: home.city || undefined,
      addressRegion: home.county || undefined,
      addressCountry: home.country || undefined
    },
    numberOfRooms: home.bedrooms || undefined,
    amenityFeature: Array.isArray(home.amenities)
      ? home.amenities.slice(0, 20).map((name) => ({ '@type': 'LocationFeatureSpecification', name }))
      : undefined,
    priceRange: `${home.currency || 'KES'} ${home.nightly_rate} / ${home.rental_period || 'night'}`,
    makesOffer: {
      '@type': 'Offer',
      price: Number(home.nightly_rate),
      priceCurrency: home.currency || 'KES',
      availability: 'https://schema.org/LimitedAvailability'
    }
  };
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function propertyHtml(home, image) {
  const location = [home.neighborhood, home.city, home.county, home.country].filter(Boolean).join(', ');
  const period = home.rental_period === 'month' ? 'per month' : home.rental_period === 'week' ? 'per week' : 'per night';
  const imageBlock = image
    ? `<figure><img src="${escapeHtml(image)}" alt="${escapeHtml(home.title)} accommodation in ${escapeHtml(home.city || home.country)}" width="1200" height="800" fetchpriority="high"><figcaption>Property photography supplied by the listing host or partner.</figcaption></figure>`
    : '';
  return `<main id="main-content" class="seo-fallback seo-property"><article><p><strong>SongaHomes · Property listing</strong></p><h1>${escapeHtml(home.title)}</h1><p><strong>${escapeHtml(location)}</strong></p>${imageBlock}<p>${escapeHtml(home.description || 'Accommodation listing on SongaHomes.')}</p><p><strong>${escapeHtml(home.currency || 'KES')} ${escapeHtml(home.nightly_rate)} ${period}</strong></p><ul><li>${Number(home.bedrooms || 0)} bedrooms</li><li>${Number(home.bathrooms || 0)} bathrooms</li><li>Capacity: ${Number(home.max_guests || 2)} guests</li></ul><p>Listing details, prices and availability are supplied by the host or authorised listing partner. Contact the host to confirm dates, total cost and house rules. A SongaHomes enquiry is not a booking confirmation.</p><p><a href="/homes">Browse SongaHomes</a> · <a href="/host">List a property for free</a></p></article></main>`;
}

async function getHome(env, slug) {
  const base = String(env.SUPABASE_URL || env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
  const key = env.SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || '';
  if (!base || !key) return null;
  const query = new URLSearchParams({
    select: 'id,title,description,city,country,county,neighborhood,property_type,currency,nightly_rate,rental_period,bedrooms,bathrooms,max_guests,amenities,slug,images:songa_home_images(public_url,sort_order)',
    slug: `eq.${slug}`,
    status: 'eq.published',
    available: 'eq.true',
    limit: '1'
  });
  const response = await fetch(`${base}/rest/v1/songa_homes?${query}`, {
    headers: key.startsWith('sb_publishable_') ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` }
  });
  if (!response.ok) return null;
  const rows = await response.json();
  return Array.isArray(rows) ? rows[0] || null : null;
}

export async function onRequest(context) {
  const slug = String(context.params.slug || '').toLowerCase();
  if (!slug || RESERVED.has(slug) || slug.includes('/')) return context.next();

  let home;
  try {
    home = await getHome(context.env, slug);
  } catch {
    return context.next();
  }
  if (!home) return context.next();

  const response = await context.next();
  if (!response.ok) return response;
  const html = await response.text();
  const canonical = `https://songa.co.ke/homes/${encodeURIComponent(home.slug || home.id)}`;
  const title = `${home.title} in ${home.city}, ${home.country} | SongaHomes`;
  const description = String(home.description || `Explore ${home.title} on SongaHomes.`).replace(/\s+/g, ' ').slice(0, 155);
  const image = (Array.isArray(home.images) ? home.images : [])
    .slice().sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0))
    .map((item) => safeImage(item.public_url)).find(Boolean) || '';

  let output = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`)
    .replace(/<meta name="description"[^>]*>/i, `<meta name="description" content="${escapeHtml(description)}">`)
    .replace(/<meta name="robots"[^>]*>/i, '<meta name="robots" content="index,follow">')
    .replace(/<meta property="og:title"[^>]*>/i, `<meta property="og:title" content="${escapeHtml(title)}">`)
    .replace(/<meta property="og:description"[^>]*>/i, `<meta property="og:description" content="${escapeHtml(description)}">`)
    .replace(/<meta property="og:url"[^>]*>/i, `<meta property="og:url" content="${escapeHtml(canonical)}">`)
    .replace(/<link rel="canonical"[^>]*>/i, `<link rel="canonical" href="${escapeHtml(canonical)}">`);

  if (image) {
    output = output.replace(/<meta property="og:image"[^>]*>/i, `<meta property="og:image" content="${escapeHtml(image)}">`);
  }
  const structured = `<script type="application/ld+json" id="songa-property-jsonld">${jsonLd(home, canonical, image)}</script>`;
  output = output.replace('</head>', `${structured}\n</head>`);

  // Use a stable marker so the full property summary is visible to crawlers before JavaScript runs.
  const scriptMarker = '<script type="module" src="/assets/app.js"></script>';
  const scriptIndex = output.indexOf(scriptMarker);
  const appStart = output.indexOf('<div id="app"');
  if (appStart >= 0 && scriptIndex > appStart) {
    output = output.slice(0, appStart)
      + `<div id="app">${propertyHtml(home, image)}</div>\n  `
      + output.slice(scriptIndex);
  }

  const headers = new Headers(response.headers);
  headers.set('Content-Type', 'text/html; charset=utf-8');
  headers.set('Cache-Control', 'public, max-age=60, s-maxage=600');
  headers.set('X-Robots-Tag', 'index, follow');
  return new Response(output, { status: response.status, headers });
}
