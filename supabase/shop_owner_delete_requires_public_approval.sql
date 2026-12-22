-- Restrict shop-owner product deletion to currently approved/public shops.
-- The owner must be assigned to the shop, and the shop must remain in the
-- public approved-shop directory (which is synchronized with approval status).

drop policy if exists "Assigned owners can delete prices in their shop" on public.shop_products;
create policy "Assigned owners can delete prices in their shop"
on public.shop_products
for delete
to authenticated
using (
  exists (
    select 1
    from public.shop_owner_users o
    join public.public_shop_directory d on d.shop_id = o.shop_id
    where o.user_id = (select auth.uid())
      and o.shop_id = shop_products.shop_id
  )
);

notify pgrst, 'reload schema';
