-- Tighten Staybnb intake date pairing and ensure explicit consent timestamps are stored.

alter table public.songa_stay_requests
  drop constraint if exists songa_stay_requests_check;
alter table public.songa_stay_requests
  drop constraint if exists songa_stay_requests_date_pair_check;
alter table public.songa_stay_requests
  add constraint songa_stay_requests_date_pair_check
  check (
    (check_in is null and check_out is null)
    or (check_in is not null and check_out is not null and check_out > check_in)
  );

drop policy if exists "Stay requests are submitted with contact consent" on public.songa_stay_requests;
create policy "Stay requests are submitted with contact consent"
on public.songa_stay_requests for insert to anon, authenticated
with check (
  status = 'new'
  and contact_consent = true
  and contact_consent_at is not null
  and (created_by is null or created_by = (select auth.uid()))
  and char_length(trim(requester_email)) between 5 and 254
  and position('@' in trim(requester_email)) > 1
  and position('.' in split_part(trim(requester_email),'@',2)) > 1
  and position(' ' in trim(requester_email)) = 0
);

drop policy if exists "Host leads are submitted with contact consent" on public.songa_stay_host_leads;
create policy "Host leads are submitted with contact consent"
on public.songa_stay_host_leads for insert to anon, authenticated
with check (
  status = 'new'
  and contact_consent = true
  and contact_consent_at is not null
  and (created_by is null or created_by = (select auth.uid()))
  and char_length(trim(contact_email)) between 5 and 254
  and position('@' in trim(contact_email)) > 1
  and position('.' in split_part(trim(contact_email),'@',2)) > 1
  and position(' ' in trim(contact_email)) = 0
);
