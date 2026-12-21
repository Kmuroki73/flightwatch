-- Seed the exact TradeTracker destination currently shipped by Songa.
create unique index if not exists songa_affiliate_links_network_campaign_role_country_uidx
on public.songa_affiliate_links(network,network_campaign_id,role,country_code);
-- Keep status pending_review until Kenya eligibility and current advertiser terms are confirmed.
insert into public.songa_affiliate_links
(partner,network,network_campaign_id,role,country_code,affiliate_url,eligible_countries,allowed_traffic,status,terms_url,notes)
values
('planb','tradetracker','41255','both','ALL',
 'https://tt.planbrentals.com/c?c=41255&m=12&a=512363&r=&u=',
 '{}','{}','pending_review','https://www.planbrentals.com/affiliates',
 'Exact generic destination found in the active Songa build. No role-specific Dreamer/Host URLs were found in source. Preserve this URL unchanged; confirm TradeTracker Kenya territory eligibility, paid social/video permissions and permitted sub-ID convention before advertising.')
on conflict do nothing;
