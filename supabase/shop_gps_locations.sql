-- Smart Deal GPS locations for approved shops.
-- Run once in Supabase SQL Editor as project owner.

alter table public.shops
  add column if not exists latitude double precision,
  add column if not exists longitude double precision;

alter table public.shops
  drop constraint if exists shops_latitude_range_check,
  drop constraint if exists shops_longitude_range_check;

alter table public.shops
  add constraint shops_latitude_range_check
    check (latitude is null or latitude between -90 and 90),
  add constraint shops_longitude_range_check
    check (longitude is null or longitude between -180 and 180);

-- Column-level grants keep owner edits limited to GPS and admin edits limited to status.
grant update (latitude, longitude) on public.shops to authenticated;
grant select (latitude, longitude) on public.shops to anon, authenticated;

-- One update policy covers the two authorized use cases; column grants enforce the field boundary.
drop policy if exists "Admins can approve or reject shops" on public.shops;
drop policy if exists "Owners can update GPS for their approved shop" on public.shops;
drop policy if exists "Admins or assigned owners can update permitted shop fields" on public.shops;
create policy "Admins or assigned owners can update permitted shop fields"
on public.shops
for update
to authenticated
using (
  exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
  or (
    status = 'approved'
    and exists (
      select 1 from public.shop_owner_users o
      where o.shop_id = shops.id and o.user_id = (select auth.uid())
    )
  )
)
with check (
  exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
  or (
    status = 'approved'
    and exists (
      select 1 from public.shop_owner_users o
      where o.shop_id = shops.id and o.user_id = (select auth.uid())
    )
  )
);

-- The invoker view reads only approved rows through the shops RLS policy.
create or replace view public.approved_shops
with (security_invoker = true)
as
select id, shop_name, area, products, created_at, latitude, longitude
from public.shops
where status = 'approved';

revoke all on public.approved_shops from public, anon, authenticated;
grant select on public.approved_shops to anon, authenticated;

notify pgrst, 'reload schema';
