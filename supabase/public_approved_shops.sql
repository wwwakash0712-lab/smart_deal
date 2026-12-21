-- Public, privacy-safe directory of approved Smart Deal shops.
-- Exposes only shop name, area and products; never exposes owner name, mobile or street address.

drop policy if exists "Public can read approved shops" on public.shops;
create policy "Public can read approved shops"
on public.shops
for select
to anon
using (status = 'approved');

-- A narrow SECURITY DEFINER predicate lets authenticated customers verify
-- public shop approval without granting them access to private shops columns.
create or replace function public.is_approved_shop(p_shop_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.shops
    where id = p_shop_id and status = 'approved'
  );
$$;
revoke all on function public.is_approved_shop(uuid) from public;
grant execute on function public.is_approved_shop(uuid) to anon, authenticated;

grant select (id, shop_name, area, products, created_at, status)
on public.shops to anon;

create or replace view public.approved_shops
with (security_invoker = false)
as
select id, shop_name, area, products, created_at
from public.shops
where status = 'approved';

-- The view exposes only the public projection above; its owner reads the base table.
revoke all on public.approved_shops from public;
grant select on public.approved_shops to anon, authenticated;
