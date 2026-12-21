-- Smart Deal: secure admin access and shop approval workflow
-- Run this in Supabase SQL Editor as the project owner.

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
revoke all on table public.admin_users from public, anon, authenticated;
grant select on table public.admin_users to authenticated;

-- Safe predicate used by public-facing RLS policies and review submissions.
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

-- Admins can only read their own membership record.
drop policy if exists "Admins can read their own admin record" on public.admin_users;
create policy "Admins can read their own admin record"
on public.admin_users
for select
to authenticated
using (user_id = (select auth.uid()));

-- Keep shop records private from anonymous visitors.
-- Anonymous visitors can submit pending registrations only.
alter table public.shops enable row level security;
revoke all on table public.shops from public, anon, authenticated;
grant insert on table public.shops to anon, authenticated;
grant select on table public.shops to authenticated;
grant update (status) on table public.shops to authenticated;

drop policy if exists "Public can submit pending shop registrations" on public.shops;
create policy "Public can submit pending shop registrations"
on public.shops
for insert
to anon, authenticated
with check (
  status = 'pending'
  and length(trim(shop_name)) between 2 and 120
  and length(trim(owner_name)) between 2 and 120
  and length(trim(mobile)) between 8 and 20
  and length(trim(address)) between 5 and 250
  and length(trim(area)) between 2 and 120
);

drop policy if exists "Admins can read shop registrations" on public.shops;
create policy "Admins can read shop registrations"
on public.shops
for select
to authenticated
using (
  exists (
    select 1
    from public.admin_users
    where admin_users.user_id = (select auth.uid())
  )
);

-- Shop status changes are constrained by both a column-level grant and admin-only RLS.
drop policy if exists "Admins can approve or reject shops" on public.shops;
create policy "Admins can approve or reject shops"
on public.shops
for update
to authenticated
using (
  exists (
    select 1 from public.admin_users
    where admin_users.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from public.admin_users
    where admin_users.user_id = (select auth.uid())
  )
);

-- The RPC runs as the caller; the admin-only UPDATE policy above enforces authorization.
create or replace function public.admin_review_shop(p_shop_id uuid, p_status text)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if auth.uid() is null or not exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  ) then
    raise exception 'Not authorized';
  end if;

  if p_status is null or p_status not in ('approved', 'rejected') then
    raise exception 'Invalid shop status';
  end if;

  update public.shops
  set status = p_status
  where id = p_shop_id and status = 'pending';

  if not found then
    raise exception 'Pending shop not found';
  end if;
end;
$$;

revoke all on function public.admin_review_shop(uuid, text) from public, anon, authenticated;
grant execute on function public.admin_review_shop(uuid, text) to authenticated;

-- After creating your admin user in Supabase Authentication > Users,
-- copy that user's UUID and run this separately:
-- insert into public.admin_users (user_id)
-- values ('PASTE_ADMIN_USER_UUID_HERE');
