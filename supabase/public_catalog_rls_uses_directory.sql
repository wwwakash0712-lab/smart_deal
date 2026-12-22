-- Public catalog and review RLS must reference the narrow public directory,
-- not the private shops table (whose authenticated SELECT is admin/owner only).
drop policy if exists "Public can read prices from approved shops" on public.shop_products;
create policy "Public can read prices from approved shops" on public.shop_products
for select to anon, authenticated using (exists (
 select 1 from public.public_shop_directory d where d.shop_id=shop_products.shop_id
));

drop policy if exists "Public can read history for approved shops" on public.shop_price_history;
create policy "Public can read history for approved shops" on public.shop_price_history
for select to anon, authenticated using (exists (
 select 1 from public.public_shop_directory d where d.shop_id=shop_price_history.shop_id
));

drop policy if exists "Public can read approved shop reviews" on public.shop_reviews;
create policy "Public can read approved shop reviews" on public.shop_reviews
for select to anon using (status='approved' and exists (
 select 1 from public.public_shop_directory d where d.shop_id=shop_reviews.shop_id
));

drop policy if exists "Authenticated users can read permitted shop reviews" on public.shop_reviews;
create policy "Authenticated users can read permitted shop reviews" on public.shop_reviews
for select to authenticated using (
 (status='approved' and exists (
  select 1 from public.public_shop_directory d where d.shop_id=shop_reviews.shop_id
 )) or exists (select 1 from public.admin_users a where a.user_id=(select auth.uid()))
);
notify pgrst, 'reload schema';
