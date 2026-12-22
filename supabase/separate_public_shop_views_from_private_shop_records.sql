-- Separate public directory reads from private admin/shop-owner registration data.
-- Public views expose only approved shop fields; their owner is postgres and
-- they intentionally run with view-owner privileges (security_invoker=false).
drop policy if exists "Authenticated users can read permitted shops" on public.shops;
create policy "Admins and assigned owners can read shop records"
on public.shops
for select
to authenticated
using (
  exists (
    select 1 from public.admin_users a
    where a.user_id = (select auth.uid())
  )
  or exists (
    select 1 from public.shop_owner_users o
    where o.shop_id = shops.id
      and o.user_id = (select auth.uid())
  )
);

alter view public.approved_shops set (security_invoker = false);
alter view public.public_shop_prices set (security_invoker = false);

revoke all on public.approved_shops from public;
grant select on public.approved_shops to anon, authenticated;
revoke all on public.public_shop_prices from public;
grant select on public.public_shop_prices to anon, authenticated;

notify pgrst, 'reload schema';
