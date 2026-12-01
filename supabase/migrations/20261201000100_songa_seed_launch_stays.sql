-- Seed two SongaHomes launch partners. Safe to re-run; no existing rows are overwritten.
-- A Songa homes administrator owns these curated partner listings.
alter table public.songa_homes add column if not exists price_note text;
alter table public.songa_homes alter column nightly_rate drop not null;
alter table public.songa_homes drop constraint if exists songa_homes_nightly_rate_check;
alter table public.songa_homes add constraint songa_homes_nightly_rate_check
  check (nightly_rate is null or nightly_rate > 0);

insert into public.songa_homes (
  owner_id,title,description,city,country,address,property_type,currency,nightly_rate,
  bedrooms,bathrooms,max_guests,amenities,host_type,host_display_name,contact_email,
  available,status,slug,rental_period,county,neighborhood,contact_phone,whatsapp_number,
  listing_source,is_featured,price_note
)
select a.user_id,
  'Rongai Tsavo Sentinel Studio Apartment',
  'A comfortable furnished studio apartment in Rongai, Tsavo Sentinel. The property video supplied to Songa shows a bright sleeping area, lounge seating, a window view, free Wi-Fi, kitchen facilities and a secure environment. Contact the host on 0728 341 237 or 0727 406 519 to confirm current availability, exact facilities and rates before travelling.',
  'Rongai','Kenya','Tsavo Sentinel, Rongai','Studio','KES',null,
  0,1,2,array['Free Wi-Fi','Kitchen facilities','Secure environment','Furnished studio'],
  'individual','Rongai Tsavo Sentinel Host','host-enquiries@songa.co.ke',
  true,'published','rongai-tsavo-sentinel-studio','night','Kajiado','Rongai',
  '+254728341237','254728341237','admin',true,'Contact host for current rates'
from public.songa_homes_admins a
where a.role in ('super_admin','homes_admin')
order by case when a.role='super_admin' then 0 else 1 end, a.created_at
limit 1
on conflict (slug) do nothing;

insert into public.songa_homes (
  owner_id,title,description,city,country,address,property_type,currency,nightly_rate,
  bedrooms,bathrooms,max_guests,amenities,host_type,host_display_name,contact_email,
  available,status,slug,rental_period,county,neighborhood,contact_phone,whatsapp_number,
  listing_source,partner_listing_url,is_featured,price_note
)
select a.user_id,
  'Nashipai Mara · River View Villa',
  'A boutique eco-luxury safari stay in Lemek Conservancy, Maasai Mara. Nashipai Mara describes its River View Villa as a private place with natural textures, quiet comfort and views across the living Mara. Guests can enquire about private safari stays and experiences directly with the Nashipai Mara team.',
  'Maasai Mara','Kenya','Lemek Conservancy','Safari lodge','KES',null,
  0,0,2,array['Private accommodation','Safari experiences','Conservancy setting','Direct host enquiries'],
  'professional','Nashipai Mara','info@nashipaimara.com',
  true,'published','nashipai-mara-river-view-villa','night','Narok','Lemek Conservancy',
  '+254114270450','254114270450','admin','https://www.nashipaimara.com/',true,'Contact Nashipai Mara for rates'
from public.songa_homes_admins a
where a.role in ('super_admin','homes_admin')
order by case when a.role='super_admin' then 0 else 1 end, a.created_at
limit 1
on conflict (slug) do nothing;

-- Keep these two partner listings published and discoverable without exposing private payment configuration.
