-- Add two independently operated Nairobi stays with verified official websites.
insert into public.songa_stay_partner_properties
(slug,listing_kind,title,subtitle,destination,country,property_type,description,highlights,image_urls,inquiry_url,pricing_label,is_bookable,photo_permission_confirmed,source_url,status,sort_rank,is_featured)
values
('lantern-serviced-apartments-nairobi','external_property','Lantern Serviced Apartments','Fully furnished studios and one- and two-bedroom apartments','Ngara, Nairobi','Kenya','Serviced apartments','Lantern’s official website lists 53 furnished studios, one-bedroom and two-bedroom apartments in Ngara, Nairobi, with kitchens, Wi-Fi and 24/7 security. Its published room-only rates start at KES 4,000 per night; prices and availability can change, so reconfirm directly.','{"53 furnished rooms","Studios, 1BR and 2BR","Equipped kitchens","24/7 reception and security"}','{}','https://lantern.co.ke/our-apartments/','From KES 4,000/night on published site · reconfirm',false,false,'https://lantern.co.ke/','published',11,false),
('khweza-bed-and-breakfast-nairobi','external_property','Khweza Bed & Breakfast','A relaxed city B&B with rooftop dining and breakfast','Ngara, Nairobi','Kenya','Bed & breakfast','Khweza’s official website describes a budget-friendly bed-and-breakfast hotel on Ngara Road, a short distance from Nairobi city centre, with free Wi-Fi, breakfast and a rooftop restaurant. Confirm current rates, room availability and inclusions directly.','{"Bed & breakfast","Rooftop restaurant","Free Wi-Fi","Ngara Road location"}','{}','https://khweza.com/','Check current rates with Khweza',false,false,'https://khweza.com/','published',12,false)
on conflict (slug) do update set
  listing_kind=excluded.listing_kind,title=excluded.title,subtitle=excluded.subtitle,destination=excluded.destination,country=excluded.country,
  property_type=excluded.property_type,description=excluded.description,highlights=excluded.highlights,inquiry_url=excluded.inquiry_url,
  pricing_label=excluded.pricing_label,is_bookable=false,photo_permission_confirmed=false,source_url=excluded.source_url,
  status='published',sort_rank=excluded.sort_rank,is_featured=false,updated_at=now();

alter table public.songa_ad_campaigns alter column landing_path set default '/homes';
update public.songa_ad_campaigns set landing_path='/homes' where landing_path='/staysbnb';
