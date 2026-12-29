-- Garden data moved from the Airtable base "Garden Tracker".
-- airtable_id keeps each source record traceable and makes the import repeatable.
-- Names are not unique: the source has two plants called "Sunflower".

create table public.garden_sections (
  id uuid primary key default gen_random_uuid(),
  airtable_id text unique,
  name text not null,
  description text,
  size_sq_ft numeric check (size_sq_ft >= 0),
  photo_path text,
  created_at timestamptz not null default now()
);

create table public.garden_plants (
  id uuid primary key default gen_random_uuid(),
  airtable_id text unique,
  name text not null,
  latin_name text,
  notes text,
  care text,
  tags text[] not null default '{}',
  sprite_path text, -- object path in the garden-sprites bucket
  created_at timestamptz not null default now()
);

-- A plant can grow in several sections. position keeps Airtable's order.
create table public.garden_plant_sections (
  plant_id uuid not null references public.garden_plants (id) on delete cascade,
  section_id uuid not null references public.garden_sections (id) on delete cascade,
  position smallint not null default 0,
  primary key (plant_id, section_id)
);

create index garden_plant_sections_section_id_idx
  on public.garden_plant_sections (section_id);

-- Anyone can read; with no write policies, only the service role can write.
alter table public.garden_sections enable row level security;
alter table public.garden_plants enable row level security;
alter table public.garden_plant_sections enable row level security;

create policy "Public read" on public.garden_sections
  for select to anon, authenticated using (true);
create policy "Public read" on public.garden_plants
  for select to anon, authenticated using (true);
create policy "Public read" on public.garden_plant_sections
  for select to anon, authenticated using (true);

revoke all on public.garden_sections, public.garden_plants, public.garden_plant_sections
  from anon, authenticated;
grant select on public.garden_sections, public.garden_plants, public.garden_plant_sections
  to anon, authenticated;
grant all on public.garden_sections, public.garden_plants, public.garden_plant_sections
  to service_role;

-- Public bucket: files are served by URL without a listing policy.
insert into storage.buckets (id, name, public)
values ('garden-sprites', 'garden-sprites', true)
on conflict (id) do nothing;
