-- Tiny Tummy — clinical record for the Family portal and the doctor space (family.html, doctor.html).
-- Adds: structured allergies / intolerances / conditions / medications, visits and appointments
-- (with SOAP notes and vitals), development milestones, birth details, and each doctor's own pick-lists.
-- Same access rules as schema7_care.sql: the parent and the doctors the child is shared with.

-- Birth details (parent edits; a doctor may set them through tt_doctor_update_kid)
alter table public.tt_kids add column if not exists birth_weight_kg numeric(4,2);
alter table public.tt_kids add column if not exists birth_length_cm numeric(4,1);
alter table public.tt_kids add column if not exists gestation_weeks smallint check (gestation_weeks between 22 and 44);
alter table public.tt_kids add column if not exists blood_type text not null default '';

-- A doctor's own additions to the pick-lists (allergens, conditions, medications, visit reasons…)
alter table public.tt_doctors add column if not exists lists jsonb not null default '{}'::jsonb;

-- ── allergies, intolerances, conditions, medications ──
create table if not exists public.tt_kid_conditions (
  id          uuid primary key default gen_random_uuid(),
  kid_id      uuid not null references public.tt_kids(id) on delete cascade,
  kind        text not null check (kind in ('allergy','intolerance','condition','medication')),
  name        text not null check (length(name) between 1 and 120),
  severity    text not null default '' check (severity in ('','mild','moderate','severe')),
  reaction    text not null default '',
  detail      text not null default '',
  since       date,
  status      text not null default 'active' check (status in ('active','resolved')),
  author_id   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author_role text not null default 'parent',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists tt_kid_conditions_kid on public.tt_kid_conditions (kid_id);

-- ── visits and appointments (scheduled by the doctor; the family sees them) ──
create table if not exists public.tt_kid_visits (
  id           uuid primary key default gen_random_uuid(),
  kid_id       uuid not null references public.tt_kids(id) on delete cascade,
  doctor_id    uuid not null default auth.uid() references public.tt_doctors(user_id) on delete cascade,
  scheduled_at timestamptz not null,
  duration_min smallint not null default 20,
  kind         text not null default 'Check-up',
  status       text not null default 'scheduled' check (status in ('scheduled','done','cancelled','missed')),
  reason       text not null default '',
  complaint    text not null default '',
  findings     text not null default '',
  diagnosis    text not null default '',
  plan         text not null default '',
  vitals       jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists tt_kid_visits_kid on public.tt_kid_visits (kid_id, scheduled_at);
create index if not exists tt_kid_visits_doctor on public.tt_kid_visits (doctor_id, scheduled_at);

-- ── development milestones ──
create table if not exists public.tt_kid_milestones (
  kid_id      uuid not null references public.tt_kids(id) on delete cascade,
  key         text not null check (length(key) between 1 and 60),
  achieved_on date not null default current_date,
  note        text not null default '',
  author_id   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author_role text not null default 'parent',
  created_at  timestamptz not null default now(),
  primary key (kid_id, key)
);

-- authorship stamped by the server
drop trigger if exists tt_kid_conditions_stamp on public.tt_kid_conditions;
create trigger tt_kid_conditions_stamp before insert on public.tt_kid_conditions for each row execute function public.tt_stamp_author();
drop trigger if exists tt_kid_milestones_stamp on public.tt_kid_milestones;
create trigger tt_kid_milestones_stamp before insert on public.tt_kid_milestones for each row execute function public.tt_stamp_author();

-- a visit always belongs to the doctor who creates it
create or replace function public.tt_visits_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null then
    if tg_op = 'INSERT' then new.doctor_id := auth.uid(); else new.doctor_id := old.doctor_id; new.kid_id := old.kid_id; end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists tt_visits_guard on public.tt_kid_visits;
create trigger tt_visits_guard before insert or update on public.tt_kid_visits for each row execute function public.tt_visits_guard();

-- The child's allergy list used by the kitchen (tt_kids.allergies) follows the active allergies and
-- intolerances, so every meal check keeps working; each change is logged by tt_kids_guard.
create or replace function public.tt_conditions_sync() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' then new.updated_at := now(); new.kid_id := old.kid_id; end if;
  return coalesce(new, old);
end $$;
create or replace function public.tt_conditions_after() returns trigger
language plpgsql security definer set search_path = public as $$
declare k uuid := coalesce(new.kid_id, old.kid_id);
begin
  update tt_kids set allergies = coalesce((
    select array_agg(distinct lower(c.name) order by lower(c.name)) from tt_kid_conditions c
    where c.kid_id = k and c.status = 'active' and c.kind in ('allergy','intolerance')), '{}')
  where id = k;
  return null;
end $$;
drop trigger if exists tt_conditions_before on public.tt_kid_conditions;
create trigger tt_conditions_before before update on public.tt_kid_conditions for each row execute function public.tt_conditions_sync();
drop trigger if exists tt_conditions_after on public.tt_kid_conditions;
create trigger tt_conditions_after after insert or update or delete on public.tt_kid_conditions for each row execute function public.tt_conditions_after();

-- existing allergy lists become structured rows (once)
insert into public.tt_kid_conditions (kid_id, kind, name, author_id, author_role)
select k.id, 'allergy', a, k.parent_id, 'parent'
from public.tt_kids k, unnest(k.allergies) a
where not exists (select 1 from public.tt_kid_conditions c where c.kid_id = k.id and lower(c.name) = lower(a));

-- A doctor may set the clinical birth details of a child shared with them (not name or birth date).
create or replace function public.tt_doctor_update_kid(p_kid uuid, p_birth_weight numeric, p_birth_length numeric, p_gestation smallint, p_blood text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not tt_is_doctor_of(p_kid) then raise exception 'not allowed'; end if;
  update tt_kids set birth_weight_kg = p_birth_weight, birth_length_cm = p_birth_length,
    gestation_weeks = p_gestation, blood_type = coalesce(p_blood, '') where id = p_kid;
end $$;
revoke all on function public.tt_doctor_update_kid(uuid, numeric, numeric, smallint, text) from public, anon;
grant execute on function public.tt_doctor_update_kid(uuid, numeric, numeric, smallint, text) to authenticated;

-- ── row-level security ──
alter table public.tt_kid_conditions enable row level security;
alter table public.tt_kid_visits     enable row level security;
alter table public.tt_kid_milestones enable row level security;
revoke all on public.tt_kid_conditions, public.tt_kid_visits, public.tt_kid_milestones from anon;
grant select, insert, update, delete on public.tt_kid_conditions, public.tt_kid_visits, public.tt_kid_milestones to authenticated;

drop policy if exists "conditions read" on public.tt_kid_conditions;
create policy "conditions read" on public.tt_kid_conditions for select to authenticated using (tt_is_parent_of(kid_id) or tt_is_doctor_of(kid_id));
drop policy if exists "conditions write" on public.tt_kid_conditions;
create policy "conditions write" on public.tt_kid_conditions for insert to authenticated with check (tt_is_parent_of(kid_id) or tt_is_doctor_of(kid_id));
drop policy if exists "conditions update" on public.tt_kid_conditions;
create policy "conditions update" on public.tt_kid_conditions for update to authenticated
  using (tt_is_parent_of(kid_id) or tt_is_doctor_of(kid_id)) with check (tt_is_parent_of(kid_id) or tt_is_doctor_of(kid_id));
drop policy if exists "conditions delete" on public.tt_kid_conditions;
create policy "conditions delete" on public.tt_kid_conditions for delete to authenticated using (author_id = auth.uid() or tt_is_parent_of(kid_id));

drop policy if exists "visits read" on public.tt_kid_visits;
create policy "visits read" on public.tt_kid_visits for select to authenticated using (tt_is_parent_of(kid_id) or tt_is_doctor_of(kid_id) or doctor_id = auth.uid());
drop policy if exists "visits doctor insert" on public.tt_kid_visits;
create policy "visits doctor insert" on public.tt_kid_visits for insert to authenticated with check (tt_is_doctor_of(kid_id));
drop policy if exists "visits doctor update" on public.tt_kid_visits;
create policy "visits doctor update" on public.tt_kid_visits for update to authenticated
  using (doctor_id = auth.uid() and tt_is_doctor_of(kid_id)) with check (doctor_id = auth.uid());
drop policy if exists "visits doctor delete" on public.tt_kid_visits;
create policy "visits doctor delete" on public.tt_kid_visits for delete to authenticated using (doctor_id = auth.uid());

drop policy if exists "milestones read" on public.tt_kid_milestones;
create policy "milestones read" on public.tt_kid_milestones for select to authenticated using (tt_is_parent_of(kid_id) or tt_is_doctor_of(kid_id));
drop policy if exists "milestones write" on public.tt_kid_milestones;
create policy "milestones write" on public.tt_kid_milestones for insert to authenticated with check (tt_is_parent_of(kid_id) or tt_is_doctor_of(kid_id));
drop policy if exists "milestones delete" on public.tt_kid_milestones;
create policy "milestones delete" on public.tt_kid_milestones for delete to authenticated using (tt_is_parent_of(kid_id) or tt_is_doctor_of(kid_id));

-- growth: also editable by its author (a measurement typed wrongly)
drop policy if exists "growth update own" on public.tt_kid_growth;
create policy "growth update own" on public.tt_kid_growth for update to authenticated
  using (author_id = auth.uid() and (tt_is_parent_of(kid_id) or tt_is_doctor_of(kid_id))) with check (author_id = auth.uid());

-- ── voice notes (applied 02/12/2026): audio in the private bucket care-voice, path <kid_id>/<file>;
--    only the child's doctors can read or add them; the author deletes. ──
create table if not exists public.tt_kid_voice (
  id uuid primary key default gen_random_uuid(),
  kid_id uuid not null references public.tt_kids(id) on delete cascade,
  visit_id uuid references public.tt_kid_visits(id) on delete set null,
  doctor_id uuid not null default auth.uid() references public.tt_doctors(user_id) on delete cascade,
  path text not null, duration_s integer not null default 0, transcript text not null default '',
  created_at timestamptz not null default now());
-- RLS: "voice doctors read" / "voice doctor insert" (tt_is_doctor_of), author update/delete;
-- trigger tt_voice_guard keeps doctor_id, kid_id and path; function tt_path_kid(path);
-- storage policies "tt care voice read/insert" (tt_is_doctor_of(tt_path_kid(name))) and "tt care voice delete" (owner).

-- ── photos (applied 02/12/2026): tt_kids.photo_path (profile picture) and tt_kid_photos (album);
--    private bucket care-photos, path <kid_id>/<file>; parent and the child's doctors read and add;
--    the author or the parent deletes. Policies "photos read/insert/update/delete" and
--    storage policies "tt care photos read/insert/delete" (tt_is_parent_of / tt_is_doctor_of(tt_path_kid(name))). ──
alter table public.tt_kids add column if not exists photo_path text not null default '';
create table if not exists public.tt_kid_photos (
  id uuid primary key default gen_random_uuid(),
  kid_id uuid not null references public.tt_kids(id) on delete cascade,
  path text not null, caption text not null default '', taken_on date not null default current_date,
  author_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author_role text not null default 'parent', created_at timestamptz not null default now());
