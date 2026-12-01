-- Tiny Tummy — Shopify connection (store fcc747-07.myshopify.com, app "Tiny Tummy Dashboard")
-- Run after the other schema files. Every table here is locked: RLS on, no policies, so only
-- the server (Edge Functions with the service role) can read or write them. The dashboard
-- reads the data through the Edge Function `tt-shopify`, which requires the staff access code.

-- The Admin API key (expiring, renewed automatically with the refresh token).
create table if not exists public.shopify_connection (
  shop text primary key,
  access_token text not null,
  scope text,
  refresh_token text,
  expires_at timestamptz,
  refresh_expires_at timestamptz,
  updated_at timestamptz not null default now()
);

-- Server settings: access_code_hash (sha256 of the staff access code), cron_secret.
create table if not exists public.tt_shopify_config (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.tt_shopify_products (
  id text primary key,                 -- Shopify GID
  handle text, title text, status text, product_type text, vendor text,
  total_inventory integer, price_min numeric, price_max numeric, currency text,
  image_url text, variants jsonb,
  shopify_updated_at timestamptz, synced_at timestamptz not null default now()
);

create table if not exists public.tt_shopify_customers (
  id text primary key,
  name text, email text, phone text, city text, address text,
  orders_count integer, amount_spent numeric, currency text, tags text[],
  shopify_created_at timestamptz, shopify_updated_at timestamptz,
  synced_at timestamptz not null default now()
);

create table if not exists public.tt_shopify_orders (
  id text primary key,
  name text,                           -- e.g. #1042
  created_at timestamptz, processed_at timestamptz, cancelled_at timestamptz,
  financial_status text, fulfillment_status text,
  total numeric, currency text,
  customer_id text, customer_name text, email text, phone text,
  ship_name text, ship_address text, ship_city text,
  line_items jsonb, items_count integer, note text, tags text[],
  shopify_updated_at timestamptz, synced_at timestamptz not null default now()
);
create index if not exists tt_shopify_orders_created on public.tt_shopify_orders (created_at desc);

create table if not exists public.tt_shopify_sync_log (
  id bigserial primary key,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  trigger text,                        -- 'cron' | 'dashboard'
  ok boolean,
  counts jsonb,
  error text
);

do $$
declare t text;
begin
  foreach t in array array['shopify_connection','tt_shopify_config','tt_shopify_products','tt_shopify_customers','tt_shopify_orders','tt_shopify_sync_log'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;
revoke all on sequence public.tt_shopify_sync_log_id_seq from anon, authenticated;

-- Secret used by the scheduled sync (generated once, never leaves the database).
insert into public.tt_shopify_config (key, value)
values ('cron_secret', encode(extensions.gen_random_bytes(24), 'hex'))
on conflict (key) do nothing;

-- Called by pg_cron: asks the Edge Function to sync, passing the cron secret in the body.
create or replace function public.tt_shopify_run_sync()
returns bigint
language plpgsql
security definer
set search_path = public, extensions
as $$
declare s text; req bigint;
begin
  select value into s from public.tt_shopify_config where key = 'cron_secret';
  select net.http_post(
    url := 'https://onjbwhkmmtqnymhjnplw.supabase.co/functions/v1/tt-shopify?action=sync',
    body := jsonb_build_object('cron_secret', s),
    headers := '{"Content-Type":"application/json"}'::jsonb,
    timeout_milliseconds := 120000
  ) into req;
  return req;
end $$;
revoke all on function public.tt_shopify_run_sync() from public, anon, authenticated;

-- Every 30 minutes.
select cron.unschedule(jobid) from cron.job where jobname = 'tt-shopify-sync';
select cron.schedule('tt-shopify-sync', '*/30 * * * *', $$select public.tt_shopify_run_sync()$$);

-- The staff access code is set separately (only its sha256 hash is stored):
--   insert into public.tt_shopify_config (key, value)
--   values ('access_code_hash', encode(extensions.digest('<the code>', 'sha256'), 'hex'))
--   on conflict (key) do update set value = excluded.value, updated_at = now();
