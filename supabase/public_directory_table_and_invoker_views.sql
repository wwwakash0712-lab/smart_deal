-- Replace SECURITY DEFINER public views with a narrow public directory table.
-- This keeps private shop registration data protected while public views remain
-- SECURITY INVOKER and therefore do not trigger security-definer-view lint.

create table if not exists public.public_shop_directory (
  shop_id uuid primary key references public.shops(id) on delete cascade,
  shop_name text not null,
  area text not null,
  products text,
  created_at timestamptz not null,
  latitude double precision,
  longitude double precision
);

alter table public.public_shop_directory enable row level security;
revoke all on public.public_shop_directory from public, anon, authenticated;
grant select on public.public_shop_directory to anon, authenticated;

drop policy if exists "Public can read public shop directory" on public.public_shop_directory;
create policy "Public can read public shop directory"
on public.public_shop_directory for select to anon, authenticated using (true);

create or replace function public.sync_public_shop_directory()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    delete from public.public_shop_directory where shop_id = old.id;
    return old;
  end if;
  if new.status = 'approved' then
    insert into public.public_shop_directory (shop_id, shop_name, area, products, created_at, latitude, longitude)
    values (new.id, new.shop_name, new.area, new.products, new.created_at, new.latitude, new.longitude)
    on conflict (shop_id) do update set shop_name=excluded.shop_name, area=excluded.area,
      products=excluded.products, created_at=excluded.created_at,
      latitude=excluded.latitude, longitude=excluded.longitude;
  else
    delete from public.public_shop_directory where shop_id = new.id;
  end if;
  return new;
end;
$$;
revoke all on function public.sync_public_shop_directory() from public, anon, authenticated;

drop trigger if exists sync_public_shop_directory_trigger on public.shops;
create trigger sync_public_shop_directory_trigger
 after insert or update of status, shop_name, area, products, created_at, latitude, longitude or delete
 on public.shops for each row execute function public.sync_public_shop_directory();

insert into public.public_shop_directory (shop_id, shop_name, area, products, created_at, latitude, longitude)
select id, shop_name, area, products, created_at, latitude, longitude from public.shops where status='approved'
on conflict (shop_id) do update set shop_name=excluded.shop_name, area=excluded.area,
 products=excluded.products, created_at=excluded.created_at, latitude=excluded.latitude, longitude=excluded.longitude;

create or replace view public.approved_shops with (security_invoker=true) as
select shop_id as id, shop_name, area, products, created_at, latitude, longitude from public.public_shop_directory;

create or replace view public.public_shop_prices with (security_invoker=true) as
select sp.id, sp.shop_id, sp.product_name, sp.category, sp.unit, sp.price, sp.updated_at,
 sp.stock_status, d.shop_name, d.area
from public.shop_products sp join public.public_shop_directory d on d.shop_id=sp.shop_id;

revoke all on public.approved_shops from public;
grant select on public.approved_shops to anon, authenticated;
revoke all on public.public_shop_prices from public;
grant select on public.public_shop_prices to anon, authenticated;
revoke select (owner_name, mobile, address) on public.shops from anon;
grant select (id, shop_name, area, products, created_at, status, latitude, longitude) on public.shops to anon;
notify pgrst, 'reload schema';
