-- Harden public catalog reads and customer submissions against private shops RLS.
-- Price reports and reviews must reference an approved public directory entry.
drop policy if exists "Customers can submit price reports" on public.price_issue_reports;
create policy "Customers can submit price reports"
on public.price_issue_reports
for insert to anon, authenticated
with check (
  status = 'pending'
  and length(trim(report_reason)) between 1 and 500
  and exists (
    select 1 from public.public_shop_directory d
    where d.shop_id = price_issue_reports.shop_id
  )
);

drop policy if exists "Customers can submit pending reviews" on public.shop_reviews;
create policy "Customers can submit pending reviews"
on public.shop_reviews
for insert to anon, authenticated
with check (
  status = 'pending'
  and length(trim(customer_name)) between 2 and 60
  and rating between 1 and 5
  and length(trim(review)) between 5 and 500
  and exists (
    select 1 from public.public_shop_directory d
    where d.shop_id = shop_reviews.shop_id
  )
);

-- The invoker view must join the narrow public directory, not private shop rows.
create or replace view public.public_price_history
with (security_invoker = true)
as
select
  h.id,
  h.shop_product_id,
  h.shop_id,
  h.product_name,
  h.unit,
  h.price,
  h.recorded_at,
  d.shop_name,
  d.area
from public.shop_price_history h
join public.public_shop_directory d on d.shop_id = h.shop_id;

revoke all on public.public_price_history from public;
grant select on public.public_price_history to anon, authenticated;

notify pgrst, 'reload schema';
