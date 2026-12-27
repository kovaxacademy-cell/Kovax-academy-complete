-- KOVAX ACADEMY — Supabase schema. Kole tout sa a nan Supabase > SQL Editor > Run.
create table if not exists settings (key text primary key, value jsonb not null, updated_at timestamptz default now());
create table if not exists content  (key text primary key, value text not null, updated_at timestamptz default now());
create table if not exists pages    (slug text primary key, title text not null default '', html text not null default '', published boolean default true, updated_at timestamptz default now());
create table if not exists visits (
  id bigserial primary key, created_at timestamptz default now(),
  path text, visitor_id text, session_id text, referrer text, country text, device text, ua text);
create index if not exists visits_created_idx on visits(created_at desc);
create table if not exists payments (
  id bigserial primary key, created_at timestamptz default now(),
  method text, status text default 'paid', amount numeric(10,2), currency text default 'USD',
  ref text unique, email text, name text, course text, country text, note text);
create table if not exists errors (
  id bigserial primary key, created_at timestamptz default now(),
  kind text, message text, page text, stack text, ua text, resolved boolean default false);
create index if not exists errors_created_idx on errors(created_at desc);

-- Sekirite: RLS aktive san okenn policy => navigatè a pa ka li/ekri dirèk.
-- Se sèlman API Vercel yo (service role key) ki touche done yo.
alter table settings enable row level security;
alter table content  enable row level security;
alter table pages    enable row level security;
alter table visits   enable row level security;
alter table payments enable row level security;
alter table errors   enable row level security;

-- Bucket piblik pou imaj admin lan upload
insert into storage.buckets (id, name, public) values ('site-media','site-media', true) on conflict (id) do nothing;

-- Mesaj (fòmilè + chat) pou admin lan
create table if not exists messages (
  id bigserial primary key, created_at timestamptz default now(),
  kind text, name text, email text, phone text, subject text, body text, data jsonb, read boolean default false);
create index if not exists messages_created_idx on messages(created_at desc);
alter table messages enable row level security;

-- Dwa service_role (gade tou supabase-fix.sql)
do $$
declare t text;
begin
  foreach t in array array['settings','content','pages','visits','payments','errors','messages'] loop
    execute format('grant all on table public.%I to service_role', t);
    execute format('drop policy if exists "service_all" on public.%I', t);
    execute format('create policy "service_all" on public.%I for all to service_role using (true) with check (true)', t);
  end loop;
end $$;
grant usage, select on all sequences in schema public to service_role;
notify pgrst, 'reload schema';


-- ===== Market (admin /admin/market) — deja egzekite sou Supabase =====
create table if not exists market_products (
  id text primary key, type text not null default 'book' check (type in ('book','video','prompt','premium','bundle')),
  title text not null, cat text default '', price numeric(10,2) not null check (price >= 0), old_price numeric(10,2),
  img text, description text default '', meta jsonb not null default '[]', badge text default '',
  file_path text, access_url text, active boolean not null default true, sort int not null default 100,
  created_at timestamptz default now(), updated_at timestamptz default now());
create table if not exists market_orders (
  id bigserial primary key, created_at timestamptz default now(), ref text unique not null,
  email text, name text, country text, items jsonb not null default '[]', amount numeric(10,2), currency text default 'USD',
  status text not null default 'unverified' check (status in ('paid','unverified','refunded','failed')), note text);
alter table market_products enable row level security;
alter table market_orders enable row level security;
revoke all on market_products, market_orders from anon, authenticated;
grant all on market_products, market_orders to service_role;
grant usage, select on sequence market_orders_id_seq to service_role;
insert into storage.buckets (id,name,public) values ('market-files','market-files',false) on conflict (id) do nothing;
create or replace function kovax_usage() returns json language sql security definer set search_path = '' as $$
  select json_build_object('db', pg_catalog.pg_database_size(pg_catalog.current_database()),
   'files', (select coalesce(sum((metadata->>'size')::bigint),0) from storage.objects)) $$;
revoke all on function kovax_usage() from public, anon, authenticated;
grant execute on function kovax_usage() to service_role;
alter table payments add column if not exists phone text, add column if not exists proof text, add column if not exists info_sent_at timestamptz;
alter table market_orders add column if not exists phone text, add column if not exists proof text, add column if not exists method text default 'paypal', add column if not exists info_sent_at timestamptz;
alter table market_products add column if not exists files jsonb not null default '[]';
