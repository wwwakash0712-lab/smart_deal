-- Restrict anonymous reads to the public shop directory fields only.
-- Shop registration still needs to insert private owner/contact fields.
revoke all on table public.shops from anon;
grant insert (shop_name, owner_name, mobile, address, area, products, status)
on table public.shops to anon;
grant select (id, shop_name, area, products, created_at, status)
on table public.shops to anon;

notify pgrst, 'reload schema';
