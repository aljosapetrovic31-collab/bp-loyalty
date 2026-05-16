-- =========================================================
-- BP Loyalty — Supabase schema
-- Run this in the Supabase SQL editor on a fresh project.
-- =========================================================

-- Required extension for gen_random_uuid()
create extension if not exists pgcrypto;

-- =========================================================
-- profiles: one row per auth.users row
-- =========================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create index if not exists profiles_role_idx on public.profiles (role);

-- Auto-create a profile when a user is created in auth.users
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =========================================================
-- transactions: append-only point ledger
-- =========================================================
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount_rsd integer not null default 0,
  points integer not null,
  kind text not null check (kind in ('purchase', 'manual_adjust')),
  note text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists transactions_user_idx on public.transactions (user_id, created_at desc);

-- =========================================================
-- catalog_items
-- =========================================================
create table if not exists public.catalog_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price_rsd integer not null check (price_rsd >= 0),
  image_path text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists catalog_items_active_idx on public.catalog_items (is_active, sort_order);

-- =========================================================
-- View: total points per user
-- =========================================================
create or replace view public.user_points as
  select
    p.id as user_id,
    coalesce(sum(t.points), 0)::int as total_points
  from public.profiles p
  left join public.transactions t on t.user_id = p.id
  group by p.id;

grant select on public.user_points to authenticated;

-- =========================================================
-- Helper: is_admin
-- =========================================================
create or replace function public.is_admin(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = uid and role = 'admin'
  );
$$;

-- =========================================================
-- Row Level Security
-- =========================================================
alter table public.profiles enable row level security;
alter table public.transactions enable row level security;
alter table public.catalog_items enable row level security;

-- profiles: user can read/update own row, admins can read all.
drop policy if exists "profiles self read" on public.profiles;
create policy "profiles self read" on public.profiles
  for select using (auth.uid() = id or public.is_admin(auth.uid()));

drop policy if exists "profiles self update" on public.profiles;
create policy "profiles self update" on public.profiles
  for update using (auth.uid() = id)
  with check (
    auth.uid() = id
    -- prevent customers from promoting themselves
    and role = (select role from public.profiles where id = auth.uid())
  );

drop policy if exists "profiles self insert" on public.profiles;
create policy "profiles self insert" on public.profiles
  for insert with check (auth.uid() = id);

-- transactions: user can read their own; only RPCs (definer) can insert
drop policy if exists "transactions self read" on public.transactions;
create policy "transactions self read" on public.transactions
  for select using (auth.uid() = user_id or public.is_admin(auth.uid()));

-- catalog_items: any authenticated user can read active items; admins read all and write
drop policy if exists "catalog read active" on public.catalog_items;
create policy "catalog read active" on public.catalog_items
  for select using (is_active = true or public.is_admin(auth.uid()));

drop policy if exists "catalog admin insert" on public.catalog_items;
create policy "catalog admin insert" on public.catalog_items
  for insert with check (public.is_admin(auth.uid()));

drop policy if exists "catalog admin update" on public.catalog_items;
create policy "catalog admin update" on public.catalog_items
  for update using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

drop policy if exists "catalog admin delete" on public.catalog_items;
create policy "catalog admin delete" on public.catalog_items
  for delete using (public.is_admin(auth.uid()));

-- =========================================================
-- RPCs (admin-only) for crediting/adjusting points
-- =========================================================
create or replace function public.credit_points(target_user uuid, amount_rsd integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  pts integer;
begin
  if not public.is_admin(auth.uid()) then
    raise exception 'not authorized';
  end if;
  if amount_rsd is null or amount_rsd <= 0 then
    raise exception 'amount must be positive';
  end if;
  if not exists (select 1 from public.profiles where id = target_user) then
    raise exception 'customer not found';
  end if;
  pts := amount_rsd;  -- 1 RSD = 1 point
  insert into public.transactions (user_id, amount_rsd, points, kind, note, created_by)
    values (target_user, amount_rsd, pts, 'purchase', null, auth.uid());
  return pts;
end;
$$;

create or replace function public.adjust_points(target_user uuid, delta integer, note text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin(auth.uid()) then
    raise exception 'not authorized';
  end if;
  if delta is null or delta = 0 then
    raise exception 'delta must be non-zero';
  end if;
  if not exists (select 1 from public.profiles where id = target_user) then
    raise exception 'customer not found';
  end if;
  insert into public.transactions (user_id, amount_rsd, points, kind, note, created_by)
    values (target_user, 0, delta, 'manual_adjust', note, auth.uid());
  return delta;
end;
$$;

-- list_customers: admin-only view of all customers with totals and email
create or replace function public.list_customers()
returns table (
  id uuid,
  full_name text,
  email text,
  total_points integer,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin(auth.uid()) then
    raise exception 'not authorized';
  end if;
  return query
    select
      p.id,
      p.full_name,
      u.email::text,
      coalesce((select sum(t.points) from public.transactions t where t.user_id = p.id), 0)::int as total_points,
      p.created_at
    from public.profiles p
    join auth.users u on u.id = p.id
    where p.role = 'customer'
    order by p.created_at desc;
end;
$$;

grant execute on function public.credit_points(uuid, integer) to authenticated;
grant execute on function public.adjust_points(uuid, integer, text) to authenticated;
grant execute on function public.list_customers() to authenticated;

-- =========================================================
-- Storage bucket for catalog images (PUBLIC for read)
-- =========================================================
insert into storage.buckets (id, name, public)
  values ('catalog', 'catalog', true)
  on conflict (id) do nothing;

-- Storage policies: public read; only admins can write/update/delete.
drop policy if exists "catalog images public read" on storage.objects;
create policy "catalog images public read" on storage.objects
  for select using (bucket_id = 'catalog');

drop policy if exists "catalog images admin write" on storage.objects;
create policy "catalog images admin write" on storage.objects
  for insert with check (bucket_id = 'catalog' and public.is_admin(auth.uid()));

drop policy if exists "catalog images admin update" on storage.objects;
create policy "catalog images admin update" on storage.objects
  for update using (bucket_id = 'catalog' and public.is_admin(auth.uid()))
  with check (bucket_id = 'catalog' and public.is_admin(auth.uid()));

drop policy if exists "catalog images admin delete" on storage.objects;
create policy "catalog images admin delete" on storage.objects
  for delete using (bucket_id = 'catalog' and public.is_admin(auth.uid()));

-- =========================================================
-- Done.
-- After running this:
-- 1. Register a normal account via the app (this triggers a profile row).
-- 2. Promote that account to admin:
--      update public.profiles set role='admin' where id='<USER_UUID>';
-- =========================================================
