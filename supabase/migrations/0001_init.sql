-- Data center thermal simulation: schema
-- Run via Supabase CLI (supabase db push) or paste into the SQL editor.

create table if not exists public.racks (
  id text primary key,
  label text not null,
  position_x real not null,
  position_z real not null,
  rotation_y real not null default 0,
  rack_units int not null default 20
);

create table if not exists public.servers (
  id text primary key,
  rack_id text not null references public.racks(id) on delete cascade,
  slot_index int not null,
  model text not null,
  max_power_watts int not null default 600,
  unique (rack_id, slot_index)
);

create table if not exists public.thermal_readings (
  id bigserial primary key,
  server_id text not null references public.servers(id) on delete cascade,
  recorded_at timestamptz not null,
  inlet_temp_c real not null,
  cpu_temp_c real not null,
  cpu_utilization real not null,
  power_watts real not null,
  fan_rpm int not null,
  status text not null check (status in ('ok','warning','critical'))
);

create index if not exists thermal_readings_recorded_at_idx
  on public.thermal_readings (recorded_at);
create index if not exists thermal_readings_server_recorded_at_idx
  on public.thermal_readings (server_id, recorded_at);

-- Permissive RLS for the demo. Tighten before any real use.
alter table public.racks enable row level security;
alter table public.servers enable row level security;
alter table public.thermal_readings enable row level security;

drop policy if exists "public_read_racks" on public.racks;
create policy "public_read_racks" on public.racks for select using (true);

drop policy if exists "public_read_servers" on public.servers;
create policy "public_read_servers" on public.servers for select using (true);

drop policy if exists "public_read_readings" on public.thermal_readings;
create policy "public_read_readings" on public.thermal_readings
  for select using (true);
