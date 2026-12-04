-- Tiny Tummy — Invoice payments: "Pay by card" links through MontyPay Checkout, and manual payments.
-- Run after schema8_finance.sql. Read and written only by the Edge Function tt-finance (service role).
-- RLS is on with no policies: the public anon key can read or write none of these tables.
--
-- Flow: staff copy an invoice's pay link (pay.html?i=<pay_token>) → the customer opens it and presses
-- "Pay by card" → tt-finance creates a MontyPay Checkout session (one row in tt_fin_payments) → the
-- customer pays on MontyPay's page → MontyPay POSTs a signed callback → the invoice becomes PAID.
-- Card numbers never reach Tiny Tummy: MontyPay's hosted page takes them.

alter table public.tt_fin_invoices add column if not exists pay_status text not null default 'unpaid';
alter table public.tt_fin_invoices add column if not exists paid_at timestamptz;
alter table public.tt_fin_invoices add column if not exists paid_amount numeric(12,2);
alter table public.tt_fin_invoices add column if not exists pay_method text not null default '';
alter table public.tt_fin_invoices add column if not exists pay_ref text not null default '';
alter table public.tt_fin_invoices add column if not exists pay_token text;
do $$ begin
  alter table public.tt_fin_invoices add constraint tt_fin_invoices_pay_status check (pay_status in ('unpaid', 'paid', 'refunded'));
exception when duplicate_object then null; end $$;
create unique index if not exists tt_fin_invoices_pay_token on public.tt_fin_invoices (pay_token) where pay_token is not null;

-- One row per MontyPay Checkout session (a customer can try more than once).
-- order_number is what MontyPay knows the attempt by: <invoice number>-<attempt>, e.g. TT-2026-00012-1.
create table if not exists public.tt_fin_payments (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  invoice_id bigint not null references public.tt_fin_invoices(id),
  provider text not null default 'montypay',
  order_number text not null unique,
  amount numeric(12,2) not null,
  currency text not null,
  status text not null default 'created' check (status in ('created', 'pending', 'paid', 'failed', 'refunded', 'void')),
  payment_id text,
  redirect_url text,
  card text not null default '',
  reason text not null default ''
);
create index if not exists tt_fin_payments_invoice on public.tt_fin_payments (invoice_id);

-- Every callback received, as sent (card numbers arrive masked). Duplicates are ignored on (payment, type, status).
create table if not exists public.tt_fin_pay_events (
  id bigserial primary key,
  received_at timestamptz not null default now(),
  payment_id text not null default '',
  order_number text not null default '',
  type text not null default '',
  status text not null default '',
  order_status text not null default '',
  valid boolean not null default false,
  body jsonb not null default '{}'::jsonb
);
create unique index if not exists tt_fin_pay_events_dedupe on public.tt_fin_pay_events (payment_id, type, status) where valid;

alter table public.tt_fin_payments enable row level security;
alter table public.tt_fin_pay_events enable row level security;

-- Non-secret payment settings. The MontyPay merchant key, password and Checkout URL are Edge Function
-- secrets (MONTYPAY_MERCHANT_KEY, MONTYPAY_PASSWORD, MONTYPAY_CHECKOUT_URL), never stored here.
insert into public.tt_fin_settings(key, value) values
  ('payments', '{"card_enabled":false,"digest":"md5","whish_note":""}')
on conflict (key) do nothing;
