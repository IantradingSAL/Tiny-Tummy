-- Tiny Tummy — Finance: fiscal year, document numbering, credit notes, proformas, receipts,
-- double-entry journal, payroll and the email center. Run after schema10_payments.sql.
-- Read and written only by the Edge Function tt-finance (service role). RLS on, no policies.

-- ── Documents: invoices, credit notes and proformas share tt_fin_invoices ──
alter table public.tt_fin_invoices add column if not exists doc_type text not null default 'invoice';
alter table public.tt_fin_invoices add column if not exists related_id bigint references public.tt_fin_invoices(id);
alter table public.tt_fin_invoices add column if not exists reason text not null default '';
alter table public.tt_fin_invoices add column if not exists due_date date;
alter table public.tt_fin_invoices add column if not exists fy text not null default '';
alter table public.tt_fin_invoices add column if not exists amount_paid numeric(12,2) not null default 0;
alter table public.tt_fin_invoices add column if not exists credited numeric(12,2) not null default 0;
alter table public.tt_fin_invoices add column if not exists journal_id bigint;
alter table public.tt_fin_invoices add column if not exists vat_lines jsonb not null default '[]'::jsonb;
alter table public.tt_fin_invoices drop constraint if exists tt_fin_invoices_status_check;
alter table public.tt_fin_invoices add constraint tt_fin_invoices_status_check
  check (status in ('issued', 'void', 'cancelled', 'open', 'converted', 'expired'));
alter table public.tt_fin_invoices drop constraint if exists tt_fin_invoices_pay_status;
alter table public.tt_fin_invoices add constraint tt_fin_invoices_pay_status
  check (pay_status in ('unpaid', 'partial', 'paid', 'refunded', 'credited'));
do $$ begin
  alter table public.tt_fin_invoices add constraint tt_fin_invoices_doc_type check (doc_type in ('invoice', 'credit_note', 'proforma'));
exception when duplicate_object then null; end $$;
create index if not exists tt_fin_invoices_related on public.tt_fin_invoices (related_id);
update public.tt_fin_invoices set fy = to_char(issued_at at time zone 'Asia/Beirut', 'YYYY') where fy = '';
update public.tt_fin_invoices set due_date = (issued_at at time zone 'Asia/Beirut')::date + 15 where due_date is null and doc_type = 'invoice';

-- ── Receipts (money in) and refunds (money out), allocated to invoices ──
create table if not exists public.tt_fin_receipts (
  id bigserial primary key,
  number text not null unique,
  kind text not null default 'receipt' check (kind in ('receipt', 'refund')),
  date date not null,
  fy text not null,
  party text not null default '',
  method text not null,
  amount numeric(12,2) not null check (amount > 0),
  fee numeric(12,2) not null default 0,
  ref text not null default '',
  note text not null default '',
  allocations jsonb not null default '[]'::jsonb,       -- [{ invoice_id, number, amount }]
  status text not null default 'posted' check (status in ('posted', 'void')),
  void_reason text not null default '',
  source text not null default 'manual',                 -- manual | montypay
  payment_id text,
  journal_id bigint,
  created_by text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists tt_fin_receipts_date on public.tt_fin_receipts (date);

-- ── Chart of accounts and the journal ──
create table if not exists public.tt_fin_accounts (
  code text primary key,
  name text not null,
  type text not null check (type in ('asset', 'liability', 'equity', 'income', 'expense')),
  active boolean not null default true,
  system boolean not null default false
);
create table if not exists public.tt_fin_journal (
  id bigserial primary key,
  number text not null unique,
  date date not null,
  fy text not null,
  memo text not null default '',
  source text not null default 'manual',     -- manual | invoice | credit_note | receipt | refund | payroll | close | reversal
  source_key text unique,                    -- one posting per document / per month-close line
  status text not null default 'posted' check (status in ('posted', 'reversed')),
  reversal_of bigint references public.tt_fin_journal(id),
  created_by text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists public.tt_fin_journal_lines (
  id bigserial primary key,
  journal_id bigint not null references public.tt_fin_journal(id) on delete cascade,
  account text not null references public.tt_fin_accounts(code),
  debit numeric(14,2) not null default 0 check (debit >= 0),
  credit numeric(14,2) not null default 0 check (credit >= 0),
  memo text not null default '',
  party text not null default ''
);
create index if not exists tt_fin_journal_date on public.tt_fin_journal (date);
create index if not exists tt_fin_journal_lines_j on public.tt_fin_journal_lines (journal_id);
create index if not exists tt_fin_journal_lines_a on public.tt_fin_journal_lines (account);

-- Posts one balanced entry atomically. Refuses an unbalanced entry, an empty one, or a date in closed books.
create or replace function public.tt_fin_post_journal(j jsonb, lines jsonb)
returns bigint language plpgsql security definer set search_path = public as $$
declare jid bigint; d numeric := 0; c numeric := 0; l jsonb; lockd date;
begin
  select nullif(value->>'lock_before', '')::date into lockd from tt_fin_settings where key = 'fiscal';
  if lockd is not null and (j->>'date')::date < lockd then
    raise exception 'The books are closed before %: this entry cannot be dated %', lockd, j->>'date';
  end if;
  for l in select * from jsonb_array_elements(lines) loop
    d := d + coalesce((l->>'debit')::numeric, 0); c := c + coalesce((l->>'credit')::numeric, 0);
  end loop;
  if d <= 0 or round(d, 2) <> round(c, 2) then raise exception 'Entry not balanced: debit % / credit %', d, c; end if;
  insert into tt_fin_journal(number, date, fy, memo, source, source_key, reversal_of, created_by)
  values (j->>'number', (j->>'date')::date, j->>'fy', coalesce(j->>'memo', ''), coalesce(j->>'source', 'manual'),
          nullif(j->>'source_key', ''), nullif(j->>'reversal_of', '')::bigint, coalesce(j->>'created_by', ''))
  returning id into jid;
  insert into tt_fin_journal_lines(journal_id, account, debit, credit, memo, party)
  select jid, x->>'account', round(coalesce((x->>'debit')::numeric, 0), 2), round(coalesce((x->>'credit')::numeric, 0), 2),
         coalesce(x->>'memo', ''), coalesce(x->>'party', '')
  from jsonb_array_elements(lines) x
  where coalesce((x->>'debit')::numeric, 0) <> 0 or coalesce((x->>'credit')::numeric, 0) <> 0;
  return jid;
end $$;
revoke all on function public.tt_fin_post_journal(jsonb, jsonb) from public, anon, authenticated;

-- Next number in any sequence (invoice:2026, credit_note:2026-27, receipt:all…), atomically.
create or replace function public.tt_fin_next_seq(seq text)
returns bigint language plpgsql security definer set search_path = public as $$
declare n bigint;
begin
  insert into tt_fin_counters(name, value) values (seq, 1)
  on conflict (name) do update set value = tt_fin_counters.value + 1
  returning value into n;
  return n;
end $$;
revoke all on function public.tt_fin_next_seq(text) from public, anon, authenticated;
-- Earlier invoices were counted as invoice-YYYY: carry the counts over to the new names.
insert into public.tt_fin_counters(name, value)
  select 'invoice:' || substr(name, 9), value from public.tt_fin_counters where name ~ '^invoice-\d{4}$'
on conflict (name) do nothing;

-- ── Payroll ──
create table if not exists public.tt_fin_payroll (
  id bigserial primary key,
  month text not null check (month ~ '^\d{4}-\d{2}$'),
  employee text not null,
  role text not null default '',
  gross numeric(12,2) not null default 0,
  allowances numeric(12,2) not null default 0,
  nssf_employee numeric(12,2) not null default 0,
  nssf_employer numeric(12,2) not null default 0,
  other_deductions numeric(12,2) not null default 0,
  net numeric(12,2) not null default 0,
  hours numeric(8,2) not null default 0,
  paid_from text not null default '5120',
  journal_id bigint,
  status text not null default 'posted' check (status in ('posted', 'reversed')),
  created_by text not null default '',
  created_at timestamptz not null default now(),
  unique (month, employee)
);

-- ── Email center ──
create table if not exists public.tt_fin_emails (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  template text not null default '',
  invoice_id bigint,
  party text not null default '',
  to_email text not null,
  subject text not null,
  body text not null default '',
  status text not null default 'sent' check (status in ('sent', 'failed')),
  error text not null default '',
  provider_id text not null default '',
  sent_by text not null default ''
);
create index if not exists tt_fin_emails_inv on public.tt_fin_emails (invoice_id);

alter table public.tt_fin_receipts enable row level security;
alter table public.tt_fin_accounts enable row level security;
alter table public.tt_fin_journal enable row level security;
alter table public.tt_fin_journal_lines enable row level security;
alter table public.tt_fin_payroll enable row level security;
alter table public.tt_fin_emails enable row level security;

-- ── Chart of accounts (Lebanese plan comptable classes, simplified; editable in Finance → Settings) ──
insert into public.tt_fin_accounts(code, name, type, system) values
  ('1010', 'Share capital', 'equity', true),
  ('1200', 'Retained earnings', 'equity', true),
  ('3100', 'Stock — food and packaging', 'asset', true),
  ('4010', 'Suppliers', 'liability', true),
  ('4110', 'Customers (receivables)', 'asset', true),
  ('4210', 'Salaries payable', 'liability', true),
  ('4310', 'NSSF payable', 'liability', true),
  ('4426', 'VAT deductible (purchases)', 'asset', true),
  ('4427', 'VAT collected (sales)', 'liability', true),
  ('5110', 'Cheques to deposit', 'asset', true),
  ('5120', 'Bank', 'asset', true),
  ('5121', 'Card machine — to receive', 'asset', true),
  ('5122', 'MontyPay — to receive', 'asset', true),
  ('5123', 'Shopify payments — to receive', 'asset', true),
  ('5140', 'Whish / OMT wallet', 'asset', true),
  ('5300', 'Cash', 'asset', true),
  ('6010', 'Cost of food sold', 'expense', true),
  ('6020', 'Packaging', 'expense', true),
  ('6100', 'Rent, utilities and operating costs', 'expense', true),
  ('6230', 'Marketing', 'expense', true),
  ('6250', 'Delivery', 'expense', true),
  ('6270', 'Bank and payment fees', 'expense', true),
  ('6410', 'Salaries', 'expense', true),
  ('6450', 'NSSF — employer share', 'expense', true),
  ('7010', 'Sales — food', 'income', true),
  ('7580', 'Other income', 'income', true)
on conflict (code) do nothing;

-- ── Settings (editable in Finance → Settings) ──
insert into public.tt_fin_settings(key, value) values
  ('fiscal', '{"start_month":1,"start_day":1,"lock_before":""}'),
  ('numbering', '{"invoice":{"prefix":"TT","pattern":"{PREFIX}-{FY}-{SEQ}","pad":5,"reset":"fiscal"},"credit_note":{"prefix":"CN","pattern":"{PREFIX}-{FY}-{SEQ}","pad":5,"reset":"fiscal"},"proforma":{"prefix":"PF","pattern":"{PREFIX}-{FY}-{SEQ}","pad":4,"reset":"fiscal"},"receipt":{"prefix":"RC","pattern":"{PREFIX}-{FY}-{SEQ}","pad":5,"reset":"fiscal"},"journal":{"prefix":"JV","pattern":"{PREFIX}-{FY}-{SEQ}","pad":5,"reset":"fiscal"}}'),
  ('rules', '{"block_zero":true,"due_days":15,"proforma_valid_days":15,"allow_void":false}'),
  ('methods', '[{"code":"cash","label":"Cash","account":"5300","fee_pct":0,"enabled":true},{"code":"bank transfer","label":"Bank transfer","account":"5120","fee_pct":0,"enabled":true},{"code":"whish","label":"Whish","account":"5140","fee_pct":0,"enabled":true},{"code":"omt","label":"OMT","account":"5140","fee_pct":0,"enabled":true},{"code":"card (pos)","label":"Card machine","account":"5121","fee_pct":0,"enabled":true},{"code":"card (montypay)","label":"Card — MontyPay link","account":"5122","fee_pct":0,"enabled":true},{"code":"cheque","label":"Cheque","account":"5110","fee_pct":0,"enabled":true},{"code":"other","label":"Other","account":"5120","fee_pct":0,"enabled":true}]'),
  ('email', '{"sender_name":"Tiny Tummy","sender_email":"","reply_to":"","reminder_days":[3,10,30]}'),
  ('payroll', '{"nssf_employee_pct":3,"nssf_employer_pct":22.5,"default_paid_from":"5120"}')
on conflict (key) do nothing;
