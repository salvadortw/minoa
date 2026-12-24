-- Minoa initial schema
-- Notes/tags/profiles with owner-based RLS

create extension if not exists pgcrypto;

create or replace function public.normalize_tag_name(value text)
returns text
language sql
immutable
as $$
  select lower(btrim(translate(
    value,
    'ÁÉÍÓÚÜÑáéíóúüñÀÈÌÒÙàèìòùÂÊÎÔÛâêîôûÄËÏÖÜäëïöüÇç',
    'AEIOUUNaeiouunAEIOUaeiouAEIOUaeiouAEIOUaeiouCc'
  )));
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles for select
using (id = auth.uid());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles for insert
with check (id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles for update
using (id = auth.uid())
with check (id = auth.uid());

-- Create profile row from auth.users metadata
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_username text;
begin
  v_username := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'username'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Usuario'
  );

  insert into public.profiles (id, username)
  values (new.id, v_username)
  on conflict (id) do update
    set username = excluded.username,
        updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Tags
create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  name text not null,
  name_normalized text not null,
  color text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tags_name_not_blank check (char_length(trim(name)) > 0),
  constraint tags_color_hex check (color ~ '^#[0-9a-fA-F]{6}$'),
  constraint tags_owner_name_normalized_unique unique (owner_id, name_normalized)
);

create index if not exists tags_owner_id_idx on public.tags(owner_id);
create index if not exists tags_owner_created_at_idx on public.tags(owner_id, created_at desc);

drop trigger if exists tags_set_updated_at on public.tags;
create trigger tags_set_updated_at
before update on public.tags
for each row execute function public.set_updated_at();

create or replace function public.set_tag_name_normalized()
returns trigger
language plpgsql
as $$
begin
  new.name_normalized := public.normalize_tag_name(new.name);
  return new;
end;
$$;

drop trigger if exists tags_set_name_normalized on public.tags;
create trigger tags_set_name_normalized
before insert or update of name on public.tags
for each row execute function public.set_tag_name_normalized();

alter table public.tags enable row level security;

drop policy if exists "tags_select_own" on public.tags;
create policy "tags_select_own"
on public.tags for select
using (owner_id = auth.uid());

drop policy if exists "tags_insert_own" on public.tags;
create policy "tags_insert_own"
on public.tags for insert
with check (owner_id = auth.uid());

drop policy if exists "tags_update_own" on public.tags;
create policy "tags_update_own"
on public.tags for update
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

drop policy if exists "tags_delete_own" on public.tags;
create policy "tags_delete_own"
on public.tags for delete
using (owner_id = auth.uid());

-- Notes
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null default '',
  content jsonb not null default '{"type":"doc","content":[{"type":"paragraph"}]}'::jsonb,
  content_text text not null default '',
  status text not null default 'active',
  previous_status text null,
  is_favorite boolean not null default false,
  trashed_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint notes_status_check check (status in ('active', 'archive', 'trash')),
  constraint notes_previous_status_check check (previous_status is null or previous_status in ('active', 'archive')),
  constraint notes_trash_state_check check (
    (status = 'trash' and trashed_at is not null)
    or (status <> 'trash' and trashed_at is null)
  )
);

create index if not exists notes_owner_id_idx on public.notes(owner_id);
create index if not exists notes_owner_updated_at_idx on public.notes(owner_id, updated_at desc);
create index if not exists notes_owner_status_idx on public.notes(owner_id, status);

drop trigger if exists notes_set_updated_at on public.notes;
create trigger notes_set_updated_at
before update on public.notes
for each row execute function public.set_updated_at();

alter table public.notes enable row level security;

drop policy if exists "notes_select_own" on public.notes;
create policy "notes_select_own"
on public.notes for select
using (owner_id = auth.uid());

drop policy if exists "notes_insert_own" on public.notes;
create policy "notes_insert_own"
on public.notes for insert
with check (owner_id = auth.uid());

drop policy if exists "notes_update_own" on public.notes;
create policy "notes_update_own"
on public.notes for update
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

drop policy if exists "notes_delete_own" on public.notes;
create policy "notes_delete_own"
on public.notes for delete
using (owner_id = auth.uid());

-- Note tags (join)
create table if not exists public.note_tags (
  note_id uuid not null references public.notes(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  primary key (note_id, tag_id)
);

create index if not exists note_tags_owner_id_idx on public.note_tags(owner_id);
create index if not exists note_tags_tag_id_idx on public.note_tags(tag_id);
create index if not exists note_tags_note_id_idx on public.note_tags(note_id);

create or replace function public.set_note_tag_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_note_owner uuid;
  v_tag_owner uuid;
begin
  select owner_id into v_note_owner from public.notes where id = new.note_id;
  select owner_id into v_tag_owner from public.tags where id = new.tag_id;

  if v_note_owner is null or v_tag_owner is null or v_note_owner <> v_tag_owner then
    raise exception 'La nota y la etiqueta deben pertenecer al mismo usuario';
  end if;

  new.owner_id := v_note_owner;
  return new;
end;
$$;

drop trigger if exists note_tags_set_owner on public.note_tags;
create trigger note_tags_set_owner
before insert or update of note_id, tag_id, owner_id on public.note_tags
for each row execute function public.set_note_tag_owner();

alter table public.note_tags enable row level security;

drop policy if exists "note_tags_select_own" on public.note_tags;
create policy "note_tags_select_own"
on public.note_tags for select
using (owner_id = auth.uid());

drop policy if exists "note_tags_insert_own" on public.note_tags;
create policy "note_tags_insert_own"
on public.note_tags for insert
with check (
  owner_id = auth.uid()
  and exists (select 1 from public.notes n where n.id = note_id and n.owner_id = auth.uid())
  and exists (select 1 from public.tags t where t.id = tag_id and t.owner_id = auth.uid())
);

drop policy if exists "note_tags_delete_own" on public.note_tags;
create policy "note_tags_delete_own"
on public.note_tags for delete
using (owner_id = auth.uid());

create or replace function public.toggle_note_favorite(p_note_id uuid)
returns public.notes
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_note public.notes;
begin
  select * into v_note from public.notes
  where id = p_note_id and owner_id = auth.uid()
  for update;
  if not found then return null; end if;

  update public.notes
  set is_favorite = not is_favorite, updated_at = now()
  where id = p_note_id
  returning * into v_note;
  return v_note;
end;
$$;

create or replace function public.archive_note(p_note_id uuid)
returns public.notes
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_note public.notes;
begin
  select * into v_note from public.notes
  where id = p_note_id and owner_id = auth.uid()
  for update;
  if not found or v_note.status <> 'active' then return null; end if;

  update public.notes
  set previous_status = 'active', status = 'archive', updated_at = now()
  where id = p_note_id
  returning * into v_note;
  return v_note;
end;
$$;

create or replace function public.unarchive_note(p_note_id uuid)
returns public.notes
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_note public.notes;
begin
  select * into v_note from public.notes
  where id = p_note_id and owner_id = auth.uid()
  for update;
  if not found or v_note.status <> 'archive' then return null; end if;

  update public.notes
  set status = coalesce(v_note.previous_status, 'active'),
      previous_status = null,
      updated_at = now()
  where id = p_note_id
  returning * into v_note;
  return v_note;
end;
$$;

create or replace function public.trash_note(p_note_id uuid)
returns public.notes
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_note public.notes;
begin
  select * into v_note from public.notes
  where id = p_note_id and owner_id = auth.uid()
  for update;
  if not found then return null; end if;
  if v_note.status = 'trash' then return v_note; end if;

  update public.notes
  set previous_status = v_note.status,
      status = 'trash',
      trashed_at = now(),
      updated_at = now()
  where id = p_note_id
  returning * into v_note;
  return v_note;
end;
$$;

create or replace function public.restore_note(p_note_id uuid)
returns public.notes
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_note public.notes;
begin
  select * into v_note from public.notes
  where id = p_note_id and owner_id = auth.uid()
  for update;
  if not found or v_note.status <> 'trash' then return null; end if;

  update public.notes
  set status = coalesce(v_note.previous_status, 'active'),
      previous_status = null,
      trashed_at = null,
      updated_at = now()
  where id = p_note_id
  returning * into v_note;
  return v_note;
end;
$$;

revoke all on function public.toggle_note_favorite(uuid) from public;
revoke all on function public.archive_note(uuid) from public;
revoke all on function public.unarchive_note(uuid) from public;
revoke all on function public.trash_note(uuid) from public;
revoke all on function public.restore_note(uuid) from public;
grant execute on function public.toggle_note_favorite(uuid) to authenticated;
grant execute on function public.archive_note(uuid) to authenticated;
grant execute on function public.unarchive_note(uuid) to authenticated;
grant execute on function public.trash_note(uuid) to authenticated;
grant execute on function public.restore_note(uuid) to authenticated;
