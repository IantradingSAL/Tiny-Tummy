-- Tiny Tummy — parents, children, doctors (schema7_care.sql)
-- Real accounts (Supabase Auth, email + password) for parents and doctors.
--   • A parent sees and edits only their own children.
--   • A doctor signs up, is "pending" until Tiny Tummy approves them, then appears in the
--     directory (name, specialty, clinic, area, distance) for parents who are signed in.
--   • A parent shares a child with a doctor (and can revoke it at any time). The doctor then
--     reads the child's record and adds notes, growth, vaccines, and updates allergies
--     (every allergy change is logged with who and when).
-- Every rule is enforced here with row-level security; the web pages only display.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.tt_parents (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  full_name  text not null default '',
  phone      text not null default '',
  area       text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.tt_doctors (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  full_name      text not null,
  specialty      text not null default 'Pediatrician',
  phone          text not null default '',
  whatsapp       text not null default '',
  email          text not null default '',
  clinic_name    text not null default '',
  clinic_address text not null default '',
  area           text not null default '',
  lat            double precision,
  lng            double precision,
  license_no     text not null default '',
  languages      text not null default '',
  bio            text not null default '',
  status         text not null default 'pending' check (status in ('pending','approved','rejected','suspended')),
  review_note    text not null default '',
  reviewed_at    timestamptz,
  created_at     timestamptz not null default now()
);

create table if not exists public.tt_kids (
  id          uuid primary key default gen_random_uuid(),
  parent_id   uuid not null references auth.users(id) on delete cascade,
  first_name  text not null,
  last_name   text not null default '',
  dob         date,
  sex         text not null default '',
  allergies   text[] not null default '{}',
  conditions  text not null default '',
  notes       text not null default '',
  created_at  timestamptz not null default now()
);
create index if not exists tt_kids_parent_idx on public.tt_kids(parent_id);

create table if not exists public.tt_kid_doctors (
  kid_id     uuid not null references public.tt_kids(id) on delete cascade,
  doctor_id  uuid not null references public.tt_doctors(user_id) on delete cascade,
  status     text not null default 'active' check (status in ('active','revoked')),
  created_at timestamptz not null default now(),
  revoked_at timestamptz,
  primary key (kid_id, doctor_id)
);
create index if not exists tt_kid_doctors_doctor_idx on public.tt_kid_doctors(doctor_id);

create table if not exists public.tt_kid_notes (
  id          uuid primary key default gen_random_uuid(),
  kid_id      uuid not null references public.tt_kids(id) on delete cascade,
  author_id   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author_role text not null default 'doctor',
  body        text not null check (length(body) between 1 and 5000),
  created_at  timestamptz not null default now()
);
create index if not exists tt_kid_notes_kid_idx on public.tt_kid_notes(kid_id, created_at desc);

create table if not exists public.tt_kid_growth (
  id          uuid primary key default gen_random_uuid(),
  kid_id      uuid not null references public.tt_kids(id) on delete cascade,
  measured_on date not null default current_date,
  weight_kg   numeric(5,2),
  height_cm   numeric(5,1),
  head_cm     numeric(5,1),
  author_id   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author_role text not null default 'parent',
  created_at  timestamptz not null default now()
);
create index if not exists tt_kid_growth_kid_idx on public.tt_kid_growth(kid_id, measured_on);

create table if not exists public.tt_kid_vaccines (
  id          uuid primary key default gen_random_uuid(),
  kid_id      uuid not null references public.tt_kids(id) on delete cascade,
  name        text not null,
  due_on      date,
  given_on    date,
  note        text not null default '',
  author_id   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author_role text not null default 'parent',
  created_at  timestamptz not null default now()
);
create index if not exists tt_kid_vaccines_kid_idx on public.tt_kid_vaccines(kid_id);

create table if not exists public.tt_kid_allergy_log (
  id          bigserial primary key,
  kid_id      uuid not null references public.tt_kids(id) on delete cascade,
  before      text[] not null default '{}',
  after       text[] not null default '{}',
  author_id   uuid,
  author_role text not null default '',
  created_at  timestamptz not null default now()
);

-- ── helpers (security definer: they read past RLS, but only answer yes/no) ──
create or replace function public.tt_is_parent_of(p_kid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from tt_kids k where k.id = p_kid and k.parent_id = auth.uid());
$$;
create or replace function public.tt_is_doctor_of(p_kid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from tt_kid_doctors s join tt_doctors d on d.user_id = s.doctor_id
                 where s.kid_id = p_kid and s.doctor_id = auth.uid() and s.status = 'active' and d.status = 'approved');
$$;
create or replace function public.tt_role_on(p_kid uuid) returns text
language sql stable security definer set search_path = public as $$
  select case when tt_is_parent_of(p_kid) then 'parent' when tt_is_doctor_of(p_kid) then 'doctor' else '' end;
$$;
-- A parent's contact details are visible to the doctors of their children.
create or replace function public.tt_is_doctor_of_parent(p_parent uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from tt_kids k where k.parent_id = p_parent and tt_is_doctor_of(k.id));
$$;

-- ── doctors cannot approve themselves ──
create or replace function public.tt_doctors_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;   -- the server (service role) and SQL admins
  if tg_op = 'INSERT' then
    new.user_id := auth.uid(); new.status := 'pending'; new.review_note := ''; new.reviewed_at := null;
  else
    new.user_id := old.user_id; new.status := old.status; new.review_note := old.review_note; new.reviewed_at := old.reviewed_at;
  end if;
  return new;
end $$;
drop trigger if exists tt_doctors_guard on public.tt_doctors;
create trigger tt_doctors_guard before insert or update on public.tt_doctors for each row execute function public.tt_doctors_guard();

-- ── authorship is always the signed-in person, role from their link to the child ──
create or replace function public.tt_stamp_author() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null then
    new.author_id := auth.uid();
    new.author_role := tt_role_on(new.kid_id);
  end if;
  return new;
end $$;
drop trigger if exists tt_kid_notes_stamp on public.tt_kid_notes;
create trigger tt_kid_notes_stamp before insert on public.tt_kid_notes for each row execute function public.tt_stamp_author();
drop trigger if exists tt_kid_growth_stamp on public.tt_kid_growth;
create trigger tt_kid_growth_stamp before insert on public.tt_kid_growth for each row execute function public.tt_stamp_author();
drop trigger if exists tt_kid_vaccines_stamp on public.tt_kid_vaccines;
create trigger tt_kid_vaccines_stamp before insert on public.tt_kid_vaccines for each row execute function public.tt_stamp_author();

-- ── a child's owner never changes; every allergy change is logged ──
create or replace function public.tt_kids_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if auth.uid() is not null then new.parent_id := auth.uid(); end if;
    return new;
  end if;
  new.parent_id := old.parent_id; new.created_at := old.created_at;
  if new.allergies is distinct from old.allergies then
    insert into tt_kid_allergy_log (kid_id, before, after, author_id, author_role)
    values (old.id, old.allergies, new.allergies, auth.uid(), tt_role_on(old.id));
  end if;
  return new;
end $$;
drop trigger if exists tt_kids_guard on public.tt_kids;
create trigger tt_kids_guard before insert or update on public.tt_kids for each row execute function public.tt_kids_guard();

-- A doctor may change only the allergies of a child shared with them (not name, birth date…).
create or replace function public.tt_doctor_set_allergies(p_kid uuid, p_allergies text[]) returns text[]
language plpgsql security definer set search_path = public as $$
begin
  if not tt_is_doctor_of(p_kid) then raise exception 'not allowed'; end if;
  update tt_kids set allergies = coalesce(p_allergies, '{}') where id = p_kid;
  return coalesce(p_allergies, '{}');
end $$;

-- ── row-level security ──
alter table public.tt_parents          enable row level security;
alter table public.tt_doctors          enable row level security;
alter table public.tt_kids             enable row level security;
alter table public.tt_kid_doctors      enable row level security;
alter table public.tt_kid_notes        enable row level security;
alter table public.tt_kid_growth       enable row level security;
alter table public.tt_kid_vaccines     enable row level security;
alter table public.tt_kid_allergy_log  enable row level security;

revoke all on public.tt_parents, public.tt_doctors, public.tt_kids, public.tt_kid_doctors, public.tt_kid_notes,
  public.tt_kid_growth, public.tt_kid_vaccines, public.tt_kid_allergy_log from anon;
grant select, insert, update, delete on public.tt_parents, public.tt_doctors, public.tt_kids, public.tt_kid_doctors,
  public.tt_kid_notes, public.tt_kid_growth, public.tt_kid_vaccines to authenticated;
grant select on public.tt_kid_allergy_log to authenticated;
revoke all on function public.tt_doctor_set_allergies(uuid, text[]) from public, anon;
grant execute on function public.tt_doctor_set_allergies(uuid, text[]) to authenticated;

-- parents
drop policy if exists "parent self" on public.tt_parents;
create policy "parent self" on public.tt_parents for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "parent seen by their doctors" on public.tt_parents;
create policy "parent seen by their doctors" on public.tt_parents for select to authenticated
  using (tt_is_doctor_of_parent(user_id));

-- doctors: the directory shows approved doctors; a doctor sees and edits their own profile
drop policy if exists "doctor directory" on public.tt_doctors;
create policy "doctor directory" on public.tt_doctors for select to authenticated
  using (status = 'approved' or user_id = auth.uid()
         or exists (select 1 from tt_kid_doctors s where s.doctor_id = tt_doctors.user_id and tt_is_parent_of(s.kid_id)));
drop policy if exists "doctor own insert" on public.tt_doctors;
create policy "doctor own insert" on public.tt_doctors for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "doctor own update" on public.tt_doctors;
create policy "doctor own update" on public.tt_doctors for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- kids
drop policy if exists "kids read" on public.tt_kids;
create policy "kids read" on public.tt_kids for select to authenticated
  using (parent_id = auth.uid() or tt_is_doctor_of(id));
drop policy if exists "kids parent insert" on public.tt_kids;
create policy "kids parent insert" on public.tt_kids for insert to authenticated with check (parent_id = auth.uid());
drop policy if exists "kids parent update" on public.tt_kids;
create policy "kids parent update" on public.tt_kids for update to authenticated using (parent_id = auth.uid()) with check (parent_id = auth.uid());
drop policy if exists "kids parent delete" on public.tt_kids;
create policy "kids parent delete" on public.tt_kids for delete to authenticated using (parent_id = auth.uid());

-- sharing: the parent shares with an approved doctor and can revoke; the doctor sees their list
drop policy if exists "share read" on public.tt_kid_doctors;
create policy "share read" on public.tt_kid_doctors for select to authenticated
  using (tt_is_parent_of(kid_id) or doctor_id = auth.uid());
drop policy if exists "share parent insert" on public.tt_kid_doctors;
create policy "share parent insert" on public.tt_kid_doctors for insert to authenticated
  with check (tt_is_parent_of(kid_id) and exists (select 1 from tt_doctors d where d.user_id = doctor_id and d.status = 'approved'));
drop policy if exists "share parent update" on public.tt_kid_doctors;
create policy "share parent update" on public.tt_kid_doctors for update to authenticated
  using (tt_is_parent_of(kid_id)) with check (tt_is_parent_of(kid_id));
drop policy if exists "share parent delete" on public.tt_kid_doctors;
create policy "share parent delete" on public.tt_kid_doctors for delete to authenticated using (tt_is_parent_of(kid_id));

-- notes: written by the child's doctors, read by the parent and the doctors
drop policy if exists "notes read" on public.tt_kid_notes;
create policy "notes read" on public.tt_kid_notes for select to authenticated
  using (tt_is_parent_of(kid_id) or tt_is_doctor_of(kid_id));
drop policy if exists "notes doctor insert" on public.tt_kid_notes;
create policy "notes doctor insert" on public.tt_kid_notes for insert to authenticated with check (tt_is_doctor_of(kid_id));
drop policy if exists "notes author edit" on public.tt_kid_notes;
create policy "notes author edit" on public.tt_kid_notes for update to authenticated
  using (author_id = auth.uid() and tt_is_doctor_of(kid_id)) with check (author_id = auth.uid());
drop policy if exists "notes author delete" on public.tt_kid_notes;
create policy "notes author delete" on public.tt_kid_notes for delete to authenticated using (author_id = auth.uid());

-- growth and vaccines: parent and the child's doctors
drop policy if exists "growth read" on public.tt_kid_growth;
create policy "growth read" on public.tt_kid_growth for select to authenticated using (tt_is_parent_of(kid_id) or tt_is_doctor_of(kid_id));
drop policy if exists "growth insert" on public.tt_kid_growth;
create policy "growth insert" on public.tt_kid_growth for insert to authenticated with check (tt_is_parent_of(kid_id) or tt_is_doctor_of(kid_id));
drop policy if exists "growth delete own" on public.tt_kid_growth;
create policy "growth delete own" on public.tt_kid_growth for delete to authenticated using (author_id = auth.uid() or tt_is_parent_of(kid_id));

drop policy if exists "vaccines read" on public.tt_kid_vaccines;
create policy "vaccines read" on public.tt_kid_vaccines for select to authenticated using (tt_is_parent_of(kid_id) or tt_is_doctor_of(kid_id));
drop policy if exists "vaccines insert" on public.tt_kid_vaccines;
create policy "vaccines insert" on public.tt_kid_vaccines for insert to authenticated with check (tt_is_parent_of(kid_id) or tt_is_doctor_of(kid_id));
drop policy if exists "vaccines update" on public.tt_kid_vaccines;
create policy "vaccines update" on public.tt_kid_vaccines for update to authenticated
  using (tt_is_parent_of(kid_id) or tt_is_doctor_of(kid_id)) with check (tt_is_parent_of(kid_id) or tt_is_doctor_of(kid_id));
drop policy if exists "vaccines delete own" on public.tt_kid_vaccines;
create policy "vaccines delete own" on public.tt_kid_vaccines for delete to authenticated using (author_id = auth.uid() or tt_is_parent_of(kid_id));

drop policy if exists "allergy log read" on public.tt_kid_allergy_log;
create policy "allergy log read" on public.tt_kid_allergy_log for select to authenticated using (tt_is_parent_of(kid_id) or tt_is_doctor_of(kid_id));

-- The signed-in person's own contact details from the Shopify store (matched by their confirmed
-- email), used by family.html to fill an empty profile (name, mobile, area). Returns nothing for
-- anyone else's email; not callable without signing in. (Applied 02/12/2026.)
create or replace function public.tt_my_store_contact()
returns table (full_name text, phone text, city text, address text)
language sql stable security definer set search_path = public as $$
  select c.name, c.phone, c.city, c.address
  from tt_shopify_customers c
  join auth.users u on u.id = auth.uid()
  where u.email_confirmed_at is not null
    and u.email is not null
    and lower(c.email) = lower(u.email)
  order by c.orders_count desc nulls last, c.shopify_updated_at desc
  limit 1
$$;
revoke all on function public.tt_my_store_contact() from public, anon;
grant execute on function public.tt_my_store_contact() to authenticated;
