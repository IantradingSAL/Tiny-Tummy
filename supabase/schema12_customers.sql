-- Tiny Tummy — schema 12: customer numbers (CU-000001…).
-- One row per customer (keyed by the normalised name the Finance page groups on). A number, once
-- given, never changes and is never reused. Numbers follow Finance → Settings → Document numbering
-- (row "Customer", counter customer:all) and are handed out by the tt-finance function only.
create table if not exists public.tt_fin_customers (
  id bigserial primary key,
  key text not null unique,
  number text not null unique,
  name text not null default '',
  created_at timestamptz not null default now()
);
alter table public.tt_fin_customers enable row level security;

-- Give a number to each customer of the list (in the order given) that has none yet; returns how many were added.
create or replace function public.tt_fin_customer_numbers(items jsonb, prefix text, pattern text, pad int, seq text)
returns integer language plpgsql security definer set search_path = public as $$
declare it jsonb; n bigint; k text; s text; num text; added int := 0; tries int;
begin
  perform pg_advisory_xact_lock(hashtext('tt_fin_customers'));
  for it in select value from jsonb_array_elements(coalesce(items, '[]'::jsonb)) loop
    k := lower(regexp_replace(btrim(coalesce(it->>'name', '')), '\s+', ' ', 'g'));
    if k = '' or exists (select 1 from tt_fin_customers where key = k) then continue; end if;
    tries := 0;
    loop
      n := tt_fin_next_seq(seq); s := n::text; tries := tries + 1;
      if length(s) < pad then s := lpad(s, pad, '0'); end if;
      num := left(replace(replace(pattern, '{PREFIX}', prefix), '{SEQ}', s), 40);
      exit when not exists (select 1 from tt_fin_customers where number = num) or tries > 1000;
    end loop;
    insert into tt_fin_customers(key, number, name) values (k, num, left(regexp_replace(btrim(it->>'name'), '\s+', ' ', 'g'), 160));
    added := added + 1;
  end loop;
  return added;
end $$;
revoke all on function public.tt_fin_customer_numbers(jsonb, text, text, int, text) from public, anon, authenticated;
