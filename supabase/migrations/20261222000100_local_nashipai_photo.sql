-- Serve the supplied Nashipai photo from Songa's own site.
update public.songa_stay_partner_properties
set image_urls = array_prepend(
  'https://songa.co.ke/images/stays/nashipai-mara-river-view-villa-golden-hour.webp',
  array_remove(coalesce(image_urls, '{}'::text[]), 'https://songa.co.ke/images/stays/nashipai-mara-river-view-villa-golden-hour.webp')
)
where slug = 'nashipai-mara-river-view-villa';
