-- Songa marketplace compatibility: allow the review state used by Host Studio.
-- Initial Nashipai Mara River View Villa partner listing.
alter table public.songa_homes drop constraint if exists songa_homes_status_check;
alter table public.songa_homes add constraint songa_homes_status_check
  check (status in ('draft','pending_review','published','paused'));

do $$
declare v_owner uuid;
begin
  select id into v_owner from auth.users where lower(email)='owenroki73@gmail.com' limit 1;
  if v_owner is not null then
    insert into public.songa_homes (
      owner_id,title,description,city,country,address,property_type,currency,nightly_rate,
      bedrooms,bathrooms,max_guests,amenities,host_type,host_display_name,contact_email,
      available,status,slug,rental_period,county,neighborhood,contact_phone,
      listing_source,partner_listing_url,is_featured,review_note
    ) values (
      v_owner,
      'Nashipai Mara · River View Villa',
      'A private boutique eco-luxury stay in Lemek Conservancy within the Maasai Mara ecosystem. The River View Villa pairs warm natural interiors and private outdoor living with wide Mara views, fireside evenings and access to guided game drives, sundowners, bush dining and Maasai community experiences. Contact Nashipai Mara directly to confirm availability and current rates.',
      'Maasai Mara','Kenya','Lemek Conservancy','Villa','KES',2000,
      0,0,2,
      array['Private accommodation','River views','Game drives','Sundowners','Bush dining','Maasai cultural experiences'],
      'professional','Nashipai Mara','info@nashipaimara.com',
      true,'published','nashipai-mara-river-view-villa','night','Narok','Lemek Conservancy',
      '+254 114 270450','admin','https://www.nashipaimara.com/',true,'KES 2,000/night is the user-requested Songa display price; verify the current official rate with Nashipai Mara before confirming bookings.'
    )
    on conflict (slug) where slug is not null do update set
      title=excluded.title,description=excluded.description,city=excluded.city,country=excluded.country,
      address=excluded.address,property_type=excluded.property_type,host_display_name=excluded.host_display_name,
      contact_email=excluded.contact_email,contact_phone=excluded.contact_phone,amenities=excluded.amenities,
      partner_listing_url=excluded.partner_listing_url,is_featured=true,available=true,status='published',review_note=excluded.review_note;
  end if;
end $$;
