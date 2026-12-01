-- Tiny Tummy — Analytics, costing, VAT and invoices (dashboard → Analytics).
-- Read and written only by the Edge Function tt-finance (service role, staff access code).
-- RLS is on with no policies: the public anon key can read or write none of these tables.

-- Settings: company details printed on invoices, VAT rate, cost assumptions.
create table if not exists public.tt_fin_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Monthly figures typed in by staff: marketing spend per channel (for CAC), operating costs,
-- VAT paid on purchases (input VAT). month = 'YYYY-MM'.
create table if not exists public.tt_fin_monthly (
  month text not null check (month ~ '^\d{4}-\d{2}$'),
  kind text not null check (kind in ('marketing', 'opex', 'input_vat')),
  label text not null default '',
  amount numeric(12,2) not null default 0,
  note text not null default '',
  updated_at timestamptz not null default now(),
  primary key (month, kind, label)
);

-- Tax invoices issued from orders. Numbers are sequential and never reused (a void keeps its number).
create table if not exists public.tt_fin_invoices (
  id bigserial primary key,
  number text not null unique,
  issued_at timestamptz not null default now(),
  order_id text,
  order_name text,
  bill_to jsonb not null default '{}'::jsonb,
  lines jsonb not null default '[]'::jsonb,
  currency text not null default 'USD',
  vat_rate numeric(5,2) not null,
  subtotal numeric(12,2) not null,
  vat numeric(12,2) not null,
  total numeric(12,2) not null,
  status text not null default 'issued' check (status in ('issued', 'void')),
  void_reason text not null default '',
  issued_by text not null default '',
  request_id bigint
);
create index if not exists tt_fin_invoices_order on public.tt_fin_invoices (order_id);

-- Invoice details sent by customers from the website (invoice.html).
create table if not exists public.tt_fin_invoice_requests (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  order_ref text not null,
  company text not null,
  vat_no text not null default '',
  address text not null default '',
  contact_name text not null default '',
  email text not null default '',
  phone text not null default '',
  note text not null default '',
  status text not null default 'new' check (status in ('new', 'done', 'rejected')),
  invoice_id bigint references public.tt_fin_invoices(id),
  handled_at timestamptz
);

create table if not exists public.tt_fin_counters (name text primary key, value bigint not null);

-- Next invoice number, atomically: PREFIX-YYYY-00001 (restarts each year).
create or replace function public.tt_fin_next_invoice(prefix text)
returns text language plpgsql security definer set search_path = public as $$
declare y text := to_char(now() at time zone 'Asia/Beirut', 'YYYY'); n bigint;
begin
  insert into tt_fin_counters(name, value) values ('invoice-' || y, 1)
  on conflict (name) do update set value = tt_fin_counters.value + 1
  returning value into n;
  return coalesce(nullif(prefix, ''), 'TT') || '-' || y || '-' || lpad(n::text, 5, '0');
end $$;
revoke all on function public.tt_fin_next_invoice(text) from public, anon, authenticated;

alter table public.tt_fin_settings enable row level security;
alter table public.tt_fin_monthly enable row level security;
alter table public.tt_fin_invoices enable row level security;
alter table public.tt_fin_invoice_requests enable row level security;
alter table public.tt_fin_counters enable row level security;

insert into public.tt_fin_settings(key, value) values
  ('company', '{"legal_name":"Tiny Tummy","vat_no":"","address":"","phone":"","email":"","footer":"Thank you for choosing Tiny Tummy."}'),
  ('tax', '{"vat_rate":11,"prices_include_vat":true,"invoice_prefix":"TT"}'),
  ('costs', '{"default_food_cost_pct":35,"packaging_per_order":1.5,"delivery_per_order":3,"payment_fee_pct":0}')
on conflict (key) do nothing;
