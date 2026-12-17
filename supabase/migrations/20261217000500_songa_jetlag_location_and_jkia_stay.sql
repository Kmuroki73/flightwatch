-- Songa final polish: optional post location and JKIA airport partner stay.
alter table public.songa_social_posts add column if not exists location_label text;
create index if not exists songa_social_posts_location_idx
  on public.songa_social_posts(location_label)
  where location_label is not null;

-- Replace the generic Nairobi apartment placeholder with a real airport-area hotel.
-- Crowne Plaza Nairobi Airport is listed within the JKIA complex. Confirm rates and
-- availability directly with the hotel; Songa does not represent live inventory here.
do $$
declare v_owner uuid;
begin
  select user_id into v_owner
  from public.songa_homes_admins
  where role in ('super_admin','homes_admin')
  order by case when role='super_admin' then 0 else 1 end, created_at
  limit 1;

  if v_owner is not null then
    insert into public.songa_homes (
      owner_id,title,description,city,country,address,property_type,currency,nightly_rate,
      bedrooms,bathrooms,max_guests,amenities,host_type,host_display_name,contact_email,
      contact_phone,available,status,slug,rental_period,county,neighborhood,listing_source,
      partner_listing_url,is_featured,price_note
    ) values (
      v_owner,'Crowne Plaza Nairobi Airport',
      'An airport hotel within the Jomo Kenyatta International Airport complex, suited to transit stays, early departures and late arrivals. Contact the hotel directly for current room rates, availability, airport transfers and facilities.',
      'Nairobi','Kenya','Jomo Kenyatta International Airport, First Freight Lane, Nairobi, Kenya',
      'Airport hotel','KES',null,0,0,2,
      array['Airport location','Airport transfer assistance','Hotel accommodation'],
      'professional','Crowne Plaza Nairobi Airport','', '+254 709 222999',
      true,'published','crowne-plaza-nairobi-airport','night','Nairobi','JKIA',
      'partner','https://www.ihg.com/crowneplaza/hotels/us/en/nairobi/nboap/hoteldetail',true,
      'Contact hotel for current rates'
    )
    on conflict (slug) where slug is not null do update set
      title=excluded.title,description=excluded.description,address=excluded.address,
      contact_phone=excluded.contact_phone,partner_listing_url=excluded.partner_listing_url,
      available=true,status='published',is_featured=true,price_note=excluded.price_note;
  end if;
end $$;
