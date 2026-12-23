-- Services marketplace schema snapshot.
-- Applied to the Smart Deal Supabase project in three migrations:
-- services_marketplace_foundation, services_provider_registration_rpc,
-- services_marketplace_column_security and services_marketplace_rls_correlation_hardening.
-- Kept separate from the existing Products tables.

create table public.service_categories (
 id uuid primary key default gen_random_uuid(), slug text not null unique check(slug ~ '^[a-z0-9-]+$'),
 name text not null check(length(trim(name)) between 2 and 80), icon text not null default '🛠️',
 sort_order integer not null default 0, is_active boolean not null default true, created_at timestamptz not null default now()
);
create table public.service_providers (
 id uuid primary key default gen_random_uuid(), created_by uuid not null references auth.users(id) on delete restrict,
 display_name text not null check(length(trim(display_name)) between 2 and 120),
 provider_type text not null check(provider_type in ('individual','business')),
 description text not null check(length(trim(description)) between 20 and 2000),
 service_areas text[] not null default '{}' check(cardinality(service_areas) between 1 and 20),
 public_contact_opt_in boolean not null default false, public_contact_value text,
 approval_status text not null default 'pending' check(approval_status in ('pending','approved','rejected','suspended')),
 is_active boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check((public_contact_opt_in=false and public_contact_value is null) or (public_contact_opt_in=true and public_contact_value is not null and length(trim(public_contact_value)) between 5 and 120))
);
create table public.service_provider_private (
 provider_id uuid primary key references public.service_providers(id) on delete cascade,
 contact_name text not null check(length(trim(contact_name)) between 2 and 120),
 contact_phone text not null check(length(trim(contact_phone)) between 8 and 20),
 contact_email text, verification_notes text, updated_at timestamptz not null default now()
);
create table public.service_provider_users (
 provider_id uuid not null references public.service_providers(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 role text not null default 'owner' check(role in ('owner','manager')), created_at timestamptz not null default now(),
 primary key(provider_id,user_id)
);
create table public.service_listings (
 id uuid primary key default gen_random_uuid(), provider_id uuid not null references public.service_providers(id) on delete cascade,
 category_id uuid not null references public.service_categories(id) on delete restrict,
 title text not null check(length(trim(title)) between 3 and 120),
 description text not null check(length(trim(description)) between 10 and 1500),
 pricing_mode text not null check(pricing_mode in ('fixed','quote','both')), fixed_price numeric(12,2), price_unit text,
 price_label text check(price_label in ('fixed','starting_at')), is_active boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check((pricing_mode='quote' and fixed_price is null and price_unit is null and price_label is null)
 or (pricing_mode in ('fixed','both') and fixed_price>0 and length(trim(coalesce(price_unit,''))) between 2 and 80 and price_label is not null))
);
create table public.service_quote_requests (
 id uuid primary key default gen_random_uuid(), customer_id uuid not null references auth.users(id) on delete restrict,
 listing_id uuid not null references public.service_listings(id) on delete restrict,
 job_description text not null check(length(trim(job_description)) between 10 and 2000),
 service_area text not null check(length(trim(service_area)) between 2 and 120), preferred_time text,
 contact_name text not null check(length(trim(contact_name)) between 2 and 120),
 contact_phone text not null check(length(trim(contact_phone)) between 8 and 20), contact_address text,
 status text not null default 'pending' check(status in ('pending','responded','accepted','declined','expired','cancelled')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.service_quotes (
 id uuid primary key default gen_random_uuid(), request_id uuid not null references public.service_quote_requests(id) on delete cascade,
 provider_id uuid not null references public.service_providers(id) on delete cascade,
 amount numeric(12,2) not null check(amount>0), visit_fee numeric(12,2) check(visit_fee is null or visit_fee>=0),
 scope text not null check(length(trim(scope)) between 5 and 1000), notes text, valid_until timestamptz,
 status text not null default 'sent' check(status in ('sent','accepted','declined','expired')),
 created_at timestamptz not null default now(), unique(request_id,provider_id)
);
create table public.service_reviews (
 id uuid primary key default gen_random_uuid(), customer_id uuid not null references auth.users(id) on delete restrict,
 provider_id uuid not null references public.service_providers(id) on delete cascade,
 listing_id uuid references public.service_listings(id) on delete set null,
 rating integer not null check(rating between 1 and 5),
 review text not null check(length(trim(review)) between 5 and 1000),
 moderation_status text not null default 'pending' check(moderation_status in ('pending','approved','rejected')),
 created_at timestamptz not null default now()
);
create table public.service_reports (
 id uuid primary key default gen_random_uuid(), reporter_id uuid references auth.users(id) on delete set null,
 provider_id uuid references public.service_providers(id) on delete cascade,
 listing_id uuid references public.service_listings(id) on delete cascade,
 reason text not null check(length(trim(reason)) between 3 and 120), details text,
 status text not null default 'pending' check(status in ('pending','reviewed','dismissed')),
 created_at timestamptz not null default now(), check(provider_id is not null or listing_id is not null)
);

create index service_providers_created_by_idx on public.service_providers(created_by);
create index service_providers_status_idx on public.service_providers(approval_status,is_active);
create index service_listings_discovery_idx on public.service_listings(category_id,is_active,provider_id);
create index service_quote_requests_customer_idx on public.service_quote_requests(customer_id,status,created_at desc);
create index service_quote_requests_listing_idx on public.service_quote_requests(listing_id,status,created_at desc);
create index service_quotes_request_idx on public.service_quotes(request_id);
create index service_quotes_provider_idx on public.service_quotes(provider_id,created_at desc);
create index service_reviews_provider_idx on public.service_reviews(provider_id,moderation_status);
create index service_reports_status_idx on public.service_reports(status,created_at desc);

insert into public.service_categories(slug,name,icon,sort_order) values
('electrician','Electrician','⚡',1),('plumber','Plumber','🚰',2),('ac-service','AC service & repair','❄️',3),
('appliance-repair','Washing machine & refrigerator repair','🧰',4),('two-wheeler-mechanic','Two-wheeler mechanic','🛵',5),
('home-cleaning','Home cleaning','🧹',6) on conflict(slug) do update set name=excluded.name,icon=excluded.icon,sort_order=excluded.sort_order,is_active=true;

alter table public.service_categories enable row level security;
alter table public.service_providers enable row level security;
alter table public.service_provider_private enable row level security;
alter table public.service_provider_users enable row level security;
alter table public.service_listings enable row level security;
alter table public.service_quote_requests enable row level security;
alter table public.service_quotes enable row level security;
alter table public.service_reviews enable row level security;
alter table public.service_reports enable row level security;

revoke all on public.service_categories,public.service_providers,public.service_provider_private,public.service_provider_users,public.service_listings,public.service_quote_requests,public.service_quotes,public.service_reviews,public.service_reports from public,anon,authenticated;
grant select on public.service_categories to anon,authenticated;
grant insert on public.service_providers to authenticated;
revoke select on public.service_providers from anon,authenticated;
grant update(display_name,provider_type,description,service_areas,public_contact_opt_in,public_contact_value,updated_at,approval_status,is_active) on public.service_providers to authenticated;
grant select(id,display_name,provider_type,description,service_areas,public_contact_opt_in,public_contact_value,approval_status,is_active,created_at,updated_at) on public.service_providers to anon,authenticated;
grant select on public.service_provider_private to authenticated;
grant insert(provider_id,contact_name,contact_phone,contact_email,updated_at) on public.service_provider_private to authenticated;
grant update(contact_name,contact_phone,contact_email,updated_at) on public.service_provider_private to authenticated;
grant select on public.service_provider_users to authenticated;
revoke insert on public.service_provider_users from authenticated;
grant select,insert,update,delete on public.service_listings to authenticated;
grant select,insert on public.service_quote_requests to authenticated;
grant update(status,updated_at) on public.service_quote_requests to authenticated;
grant select,insert on public.service_quotes to authenticated;
grant update(amount,visit_fee,scope,notes,valid_until,status) on public.service_quotes to authenticated;
grant select,insert on public.service_reviews to anon,authenticated;
grant update(moderation_status) on public.service_reviews to authenticated;
grant select,insert on public.service_reports to authenticated;
grant update(status) on public.service_reports to authenticated;

create policy service_categories_public_read on public.service_categories for select to anon,authenticated using(is_active);
create policy service_providers_public_read on public.service_providers for select to anon,authenticated using(approval_status='approved' and is_active);
create policy service_providers_owner_read on public.service_providers for select to authenticated using(exists(select 1 from public.service_provider_users u where u.provider_id=service_providers.id and u.user_id=(select auth.uid())));
create policy service_providers_owner_insert on public.service_providers for insert to authenticated with check(created_by=(select auth.uid()) and approval_status='pending' and is_active=false);
create policy service_providers_owner_update on public.service_providers for update to authenticated using(exists(select 1 from public.service_provider_users u where u.provider_id=service_providers.id and u.user_id=(select auth.uid()) and u.role='owner')) with check(exists(select 1 from public.service_provider_users u where u.provider_id=service_providers.id and u.user_id=(select auth.uid()) and u.role='owner'));
create policy service_providers_admin_all on public.service_providers for all to authenticated using(exists(select 1 from public.admin_users a where a.user_id=(select auth.uid()))) with check(exists(select 1 from public.admin_users a where a.user_id=(select auth.uid())));

create policy service_provider_private_owner_read on public.service_provider_private for select to authenticated using(exists(select 1 from public.service_provider_users u where u.provider_id=service_provider_private.provider_id and u.user_id=(select auth.uid())));
create policy service_provider_private_owner_insert on public.service_provider_private for insert to authenticated with check(exists(select 1 from public.service_provider_users u where u.provider_id=service_provider_private.provider_id and u.user_id=(select auth.uid())));
create policy service_provider_private_owner_update on public.service_provider_private for update to authenticated using(exists(select 1 from public.service_provider_users u where u.provider_id=service_provider_private.provider_id and u.user_id=(select auth.uid()))) with check(exists(select 1 from public.service_provider_users u where u.provider_id=service_provider_private.provider_id and u.user_id=(select auth.uid())));
create policy service_provider_private_admin_all on public.service_provider_private for all to authenticated using(exists(select 1 from public.admin_users a where a.user_id=(select auth.uid()))) with check(exists(select 1 from public.admin_users a where a.user_id=(select auth.uid())));

create policy service_provider_users_self_read on public.service_provider_users for select to authenticated using(user_id=(select auth.uid()) or exists(select 1 from public.admin_users a where a.user_id=(select auth.uid())));
create policy service_provider_users_admin_all on public.service_provider_users for all to authenticated using(exists(select 1 from public.admin_users a where a.user_id=(select auth.uid()))) with check(exists(select 1 from public.admin_users a where a.user_id=(select auth.uid())));

create policy service_listings_public_read on public.service_listings for select to anon,authenticated using(is_active and exists(select 1 from public.service_providers p where p.id=provider_id and p.approval_status='approved' and p.is_active));
create policy service_listings_provider_read on public.service_listings for select to authenticated using(exists(select 1 from public.service_provider_users u where u.provider_id=service_listings.provider_id and u.user_id=(select auth.uid())));
create policy service_listings_provider_insert on public.service_listings for insert to authenticated with check(is_active=false and exists(select 1 from public.service_provider_users u join public.service_providers p on p.id=u.provider_id where u.provider_id=service_listings.provider_id and u.user_id=(select auth.uid()) and p.approval_status='approved' and p.is_active));
create policy service_listings_provider_update on public.service_listings for update to authenticated using(exists(select 1 from public.service_provider_users u where u.provider_id=service_listings.provider_id and u.user_id=(select auth.uid()))) with check(exists(select 1 from public.service_provider_users u where u.provider_id=service_listings.provider_id and u.user_id=(select auth.uid())));
create policy service_listings_provider_delete on public.service_listings for delete to authenticated using(exists(select 1 from public.service_provider_users u where u.provider_id=service_listings.provider_id and u.user_id=(select auth.uid())));
create policy service_listings_admin_all on public.service_listings for all to authenticated using(exists(select 1 from public.admin_users a where a.user_id=(select auth.uid()))) with check(exists(select 1 from public.admin_users a where a.user_id=(select auth.uid())));

create policy service_quote_requests_customer_read on public.service_quote_requests for select to authenticated using(customer_id=(select auth.uid()));
create policy service_quote_requests_customer_insert on public.service_quote_requests for insert to authenticated with check(customer_id=(select auth.uid()) and exists(select 1 from public.service_listings l join public.service_providers p on p.id=l.provider_id where l.id=listing_id and l.is_active and p.approval_status='approved' and p.is_active));
create policy service_quote_requests_provider_read on public.service_quote_requests for select to authenticated using(exists(select 1 from public.service_listings l join public.service_provider_users u on u.provider_id=l.provider_id where l.id=listing_id and u.user_id=(select auth.uid())));
create policy service_quote_requests_customer_update on public.service_quote_requests for update to authenticated using(customer_id=(select auth.uid())) with check(customer_id=(select auth.uid()) and status in('cancelled','accepted'));

create policy service_quotes_customer_read on public.service_quotes for select to authenticated using(exists(select 1 from public.service_quote_requests r where r.id=request_id and r.customer_id=(select auth.uid())));
create policy service_quotes_provider_read on public.service_quotes for select to authenticated using(exists(select 1 from public.service_provider_users u where u.provider_id=service_quotes.provider_id and u.user_id=(select auth.uid())));
create policy service_quotes_provider_insert on public.service_quotes for insert to authenticated with check(exists(select 1 from public.service_quote_requests r join public.service_listings l on l.id=r.listing_id join public.service_provider_users u on u.provider_id=l.provider_id where r.id=request_id and l.provider_id=service_quotes.provider_id and u.user_id=(select auth.uid())));
create policy service_quotes_provider_update on public.service_quotes for update to authenticated using(exists(select 1 from public.service_provider_users u where u.provider_id=service_quotes.provider_id and u.user_id=(select auth.uid()))) with check(exists(select 1 from public.service_provider_users u where u.provider_id=service_quotes.provider_id and u.user_id=(select auth.uid())));

create policy service_reviews_public_read on public.service_reviews for select to anon,authenticated using(moderation_status='approved' and exists(select 1 from public.service_providers p where p.id=provider_id and p.approval_status='approved' and p.is_active));
create policy service_reviews_customer_insert on public.service_reviews for insert to authenticated with check(customer_id=(select auth.uid()) and moderation_status='pending');
create policy service_reviews_admin_all on public.service_reviews for all to authenticated using(exists(select 1 from public.admin_users a where a.user_id=(select auth.uid()))) with check(exists(select 1 from public.admin_users a where a.user_id=(select auth.uid())));
create policy service_reports_customer_insert on public.service_reports for insert to authenticated with check(reporter_id=(select auth.uid()) and status='pending');
create policy service_reports_reporter_read on public.service_reports for select to authenticated using(reporter_id=(select auth.uid()));
create policy service_reports_admin_all on public.service_reports for all to authenticated using(exists(select 1 from public.admin_users a where a.user_id=(select auth.uid()))) with check(exists(select 1 from public.admin_users a where a.user_id=(select auth.uid())));

create or replace function public.set_service_updated_at() returns trigger language plpgsql set search_path='' as $$ begin new.updated_at=now(); return new; end; $$;
create trigger service_providers_updated_at before update on public.service_providers for each row execute function public.set_service_updated_at();
create trigger service_listings_updated_at before update on public.service_listings for each row execute function public.set_service_updated_at();
create trigger service_quote_requests_updated_at before update on public.service_quote_requests for each row execute function public.set_service_updated_at();

create or replace function public.guard_service_moderation_fields() returns trigger language plpgsql set search_path='' as $$
begin
 if not exists(select 1 from public.admin_users a where a.user_id=(select auth.uid())) then
  if tg_table_name='service_providers' and (new.approval_status is distinct from old.approval_status or new.is_active is distinct from old.is_active) then raise exception 'Only administrators can change provider approval or activation'; end if;
  if tg_table_name='service_listings' and new.is_active is distinct from old.is_active then raise exception 'Only administrators can publish or hide service listings'; end if;
 end if;
 return new;
end; $$;
create trigger guard_service_provider_moderation before update on public.service_providers for each row execute function public.guard_service_moderation_fields();
create trigger guard_service_listing_moderation before update on public.service_listings for each row execute function public.guard_service_moderation_fields();

create or replace function public.register_service_provider(
 p_display_name text,p_provider_type text,p_description text,p_service_areas text[],
 p_contact_name text,p_contact_phone text,p_contact_email text default null,
 p_public_contact_opt_in boolean default false,p_public_contact_value text default null
) returns uuid language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid(); v_provider uuid;
begin
 if v_user is null then raise exception 'Authentication required'; end if;
 if length(trim(coalesce(p_display_name,''))) not between 2 and 120 then raise exception 'Invalid provider name'; end if;
 if p_provider_type not in('individual','business') then raise exception 'Invalid provider type'; end if;
 if length(trim(coalesce(p_description,''))) not between 20 and 2000 then raise exception 'Description must be 20-2000 characters'; end if;
 if coalesce(cardinality(p_service_areas),0) not between 1 and 20 then raise exception 'Select at least one service area'; end if;
 if length(trim(coalesce(p_contact_name,''))) not between 2 and 120 or length(trim(coalesce(p_contact_phone,''))) not between 8 and 20 then raise exception 'Valid private contact details are required'; end if;
 if p_public_contact_opt_in and length(trim(coalesce(p_public_contact_value,''))) not between 5 and 120 then raise exception 'Public contact value is required when opting in'; end if;
 insert into public.service_providers(created_by,display_name,provider_type,description,service_areas,public_contact_opt_in,public_contact_value)
 values(v_user,trim(p_display_name),p_provider_type,trim(p_description),p_service_areas,p_public_contact_opt_in,case when p_public_contact_opt_in then trim(p_public_contact_value) else null end) returning id into v_provider;
 insert into public.service_provider_private(provider_id,contact_name,contact_phone,contact_email) values(v_provider,trim(p_contact_name),trim(p_contact_phone),nullif(trim(coalesce(p_contact_email,'')),''));
 insert into public.service_provider_users(provider_id,user_id,role) values(v_provider,v_user,'owner');
 return v_provider;
end; $$;
revoke all on function public.register_service_provider(text,text,text,text[],text,text,text,boolean,text) from public,anon;
grant execute on function public.register_service_provider(text,text,text,text[],text,text,text,boolean,text) to authenticated;
