-- Harden exchange_requests RLS. NOT YET APPLIED to the database: review first.
--
-- Problem (verified against the live project): policy "requests update by parties" lets EITHER party
-- update ANY column of a request. A sender can therefore accept their own request, or rewrite the
-- recipient, skill or message of an existing row.
--
-- Fix, all additive/replacing policies only, no data is changed or deleted:
--  1. Recipient may only move a PENDING request to accepted/rejected.
--  2. Sender may only move their own PENDING request to cancelled.
--  3. Only the status column is updatable at all (column-level grant).
--  4. Recipient may later mark an accepted request completed (either party can, see below).
--  5. At most one pending request per sender/recipient/skill (live table has 0 rows, so safe).
--  6. A request can only be addressed to a member who actually offers that skill and is available.

drop policy if exists "requests update by parties" on public.exchange_requests;

create policy "requests recipient accepts or rejects" on public.exchange_requests
  for update to authenticated
  using (recipient_id = (select auth.uid()) and status = 'pending')
  with check (recipient_id = (select auth.uid()) and status in ('accepted','rejected'));

create policy "requests sender cancels" on public.exchange_requests
  for update to authenticated
  using (sender_id = (select auth.uid()) and status = 'pending')
  with check (sender_id = (select auth.uid()) and status = 'cancelled');

create policy "requests parties complete" on public.exchange_requests
  for update to authenticated
  using ((sender_id = (select auth.uid()) or recipient_id = (select auth.uid())) and status = 'accepted')
  with check ((sender_id = (select auth.uid()) or recipient_id = (select auth.uid())) and status = 'completed');

revoke update on public.exchange_requests from authenticated;
grant update (status) on public.exchange_requests to authenticated;

create unique index if not exists exchange_requests_one_pending_idx
  on public.exchange_requests (sender_id, recipient_id, requested_skill_id) where status = 'pending';

drop policy if exists "requests insert as sender" on public.exchange_requests;
create policy "requests insert as sender" on public.exchange_requests
  for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and status = 'pending'
    and exists (
      select 1 from public.user_skills us
      where us.user_id = recipient_id and us.skill_id = requested_skill_id
        and us.kind = 'offer' and us.is_available
    )
  );
