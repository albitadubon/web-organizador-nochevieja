-- Ejecutar en SQL Editor de Supabase. Compatible con la tabla room_state antigua.
create table if not exists public.room_state (
  room_code text not null,
  state_key text not null default 'legacy',
  data jsonb not null default 'null'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.room_state add column if not exists state_key text;
update public.room_state set state_key = 'legacy' where state_key is null;
alter table public.room_state alter column state_key set not null;

do $$
begin
  if exists (
    select 1 from pg_constraint
    where conrelid = 'public.room_state'::regclass and conname = 'room_state_pkey'
  ) then
    alter table public.room_state drop constraint room_state_pkey;
  end if;
end $$;

alter table public.room_state add constraint room_state_pkey primary key (room_code, state_key);
alter table public.room_state enable row level security;
drop policy if exists "Permitir lectura y escritura por sala" on public.room_state;
create policy "Permitir lectura y escritura por sala"
  on public.room_state for all using (true) with check (true);

-- RLS policies do not grant SQL privileges. Anonymous visitors use Postgres role `anon`.
grant select, insert, update, delete on table public.room_state to anon;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'room_state'
  ) then
    alter publication supabase_realtime add table public.room_state;
  end if;
end $$;
