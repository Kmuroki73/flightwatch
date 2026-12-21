-- Staybnb public property presentation: one owner-authorised partner property plus four destination guides.
-- Destination guides are not named hotels, bookable inventory, or claims of availability.

create table if not exists public.songa_stay_partner_properties (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  listing_kind text not null default 'partner_property' check (listing_kind in ('partner_property','destination_guide')),
  title text not null check (char_length(trim(title)) between 3 and 160),
  subtitle text,
  destination text not null,
  country text not null default 'Kenya',
  property_type text not null default 'stay',
  description text not null check (char_length(trim(description)) between 20 and 3000),
  highlights text[] not null default '{}',
  image_urls text[] not null default '{}',
  contact_email text,
  inquiry_url text,
  pricing_label text not null default 'Request rates and availability',
  is_bookable boolean not null default false,
  photo_permission_confirmed boolean not null default false,
  source_url text,
  status text not null default 'draft' check (status in ('draft','published','paused')),
  sort_rank integer not null default 100,
  is_featured boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists songa_stay_partner_properties_public_idx
  on public.songa_stay_partner_properties(status, sort_rank, is_featured desc);
alter table public.songa_stay_partner_properties enable row level security;
grant select on public.songa_stay_partner_properties to anon, authenticated;
grant insert, update, delete on public.songa_stay_partner_properties to authenticated;

create policy "Published Staybnb partner stays are public"
on public.songa_stay_partner_properties for select to anon, authenticated
using (status='published');

create policy "Stay admins can manage partner stay presentation"
on public.songa_stay_partner_properties for all to authenticated
using (public.songa_is_homes_admin())
with check (public.songa_is_homes_admin());

insert into public.songa_stay_partner_properties
(slug,listing_kind,title,subtitle,destination,country,property_type,description,highlights,image_urls,contact_email,inquiry_url,pricing_label,is_bookable,photo_permission_confirmed,source_url,status,sort_rank,is_featured)
values
(
 'nashipai-mara-river-view-villa','partner_property','Nashipai Mara · River View Villa','A private place to come home to the Mara','Lemek Conservancy, Maasai Mara','Kenya','Boutique eco-luxury safari hotel',
 'A private River View Villa in Lemek Conservancy, shaped around light, quiet and the living landscape. Nashipai Mara describes generous indoor and outdoor spaces, warm natural materials, private deck living and personal attention from its team. Guests can enquire directly about dates, rates and safari experiences shaped by the season.',
 array['Private River View Villa','Private outdoor living spaces','Warm natural materials and lighting','Private deck and conservancy views','Seasonal safari experiences — confirm inclusions directly'],
 array[
  'https://www.nashipaimara.com/images/property/nashipai-mara-river-view-villa-golden-hour.webp',
  'https://www.nashipaimara.com/images/property/nashipai-mara-river-view-villa-daylight.webp',
  'https://www.nashipaimara.com/images/suites/nashipai-mara-tent-suite-interior.webp'
 ],
 'info@nashipaimara.com','https://www.nashipaimara.com/stay','Request rates and availability',false,true,'https://www.nashipaimara.com/stay','published',1,true
),
(
 'diani-coast-stay-inspiration','destination_guide','Coastal stays on the South Coast','Slow mornings by the Indian Ocean','Diani and Kenya’s South Coast','Kenya','Destination inspiration',
 'Explore coastal stay ideas around Diani and the South Coast. This is a destination guide, not a specific hotel or confirmed property. Share your dates, group size and preferences with Songa to request suitable accommodation options.',
 array['Beach escapes','Family and group trips','Long-weekend ideas','Request a stay matching your budget'],
 array['https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1400&q=88'],
 null,null,'Explore stay ideas',false,false,null,'published',2,false
),
(
 'naivasha-lakeside-stay-inspiration','destination_guide','Naivasha lakeside retreats','A quieter escape in the Rift Valley','Lake Naivasha and the Great Rift Valley','Kenya','Destination inspiration',
 'Explore lakeside and countryside stay ideas around Naivasha. This is a destination guide, not a specific hotel or confirmed property. Tell Songa what you need and request suitable stays for your dates.',
 array['Lakeside weekends','Nature and outdoor escapes','Couples and family trips','Flexible date requests'],
 array['https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1400&q=88'],
 null,null,'Explore stay ideas',false,false,null,'published',3,false
),
(
 'nairobi-city-stay-inspiration','destination_guide','Nairobi city stays','Work trips, stopovers and city weekends','Nairobi','Kenya','Destination inspiration',
 'Explore city stay ideas in Nairobi for work trips, airport stopovers and weekends. This is a destination guide, not a specific hotel or confirmed property. Share your location, dates and requirements to request suitable accommodation.',
 array['Business trips','Airport stopovers','Serviced-apartment requests','Short and extended stays'],
 array['https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=88'],
 null,null,'Explore stay ideas',false,false,null,'published',4,false
),
(
 'mara-conservancy-stay-inspiration','destination_guide','Mara and conservancy escapes','Plan around the wild, not a fixed itinerary','Maasai Mara ecosystem','Kenya','Destination inspiration',
 'Explore safari stay ideas around the Maasai Mara ecosystem and nearby conservancies. This is a destination guide, not a named camp, hotel or confirmed property. Request a stay around your preferred dates, group size and safari interests.',
 array['Safari stay requests','Migration-season planning','Private and family trips','Ask about seasonal experiences'],
 array['https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1400&q=88'],
 null,null,'Explore stay ideas',false,false,null,'published',5,false
)
on conflict (slug) do update set
 listing_kind=excluded.listing_kind,title=excluded.title,subtitle=excluded.subtitle,destination=excluded.destination,
 country=excluded.country,property_type=excluded.property_type,description=excluded.description,
 highlights=excluded.highlights,image_urls=excluded.image_urls,contact_email=excluded.contact_email,
 inquiry_url=excluded.inquiry_url,pricing_label=excluded.pricing_label,is_bookable=excluded.is_bookable,
 photo_permission_confirmed=excluded.photo_permission_confirmed,source_url=excluded.source_url,
 status=excluded.status,sort_rank=excluded.sort_rank,is_featured=excluded.is_featured,updated_at=now();
