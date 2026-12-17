const xmlEscape = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
}[char]));

export async function onRequest(context) {
  const base = String(context.env.SUPABASE_URL || context.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
  const key = context.env.SUPABASE_PUBLISHABLE_KEY || context.env.VITE_SUPABASE_PUBLISHABLE_KEY || context.env.SUPABASE_ANON_KEY || context.env.VITE_SUPABASE_ANON_KEY || '';
  const fallback = await context.next();
  if (!base || !key) return fallback;

  try {
    const query = new URLSearchParams({
      select: 'slug,updated_at,created_at',
      status: 'eq.published',
      available: 'eq.true',
      slug: 'not.is.null',
      order: 'updated_at.desc',
      limit: '1000'
    });
    const response = await fetch(`${base}/rest/v1/songa_homes?${query}`, {
      headers: key.startsWith('sb_publishable_') ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` }
    });
    if (!response.ok) return fallback;
    const homes = await response.json();
    if (!Array.isArray(homes) || !homes.length) return fallback;

    const original = await fallback.text();
    const known = new Set([...original.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]));
    const dynamic = homes.map((home) => {
      const loc = `https://songa.co.ke/homes/${encodeURIComponent(home.slug)}`;
      if (known.has(loc)) return '';
      const date = (home.updated_at || home.created_at || '').slice(0, 10);
      return `<url><loc>${xmlEscape(loc)}</loc>${date ? `<lastmod>${xmlEscape(date)}</lastmod>` : ''}<changefreq>weekly</changefreq><priority>0.75</priority></url>`;
    }).filter(Boolean).join('');
    if (!dynamic) return fallback;
    const combined = original.replace('</urlset>', `${dynamic}</urlset>`);
    const headers = new Headers(fallback.headers);
    headers.set('Content-Type', 'application/xml; charset=utf-8');
    headers.set('Cache-Control', 'public, max-age=300, s-maxage=1800');
    return new Response(combined, { status: 200, headers });
  } catch {
    return fallback;
  }
}
