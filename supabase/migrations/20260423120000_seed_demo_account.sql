-- Seed the demo account with the canonical 20 notes and 8 tags, independent of signup order.

create or replace function public.seed_demo_data(p_user_id uuid default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := p_user_id;
  v_template_id uuid;
  v_prefix text;
  v_md5 text;
begin
  if v_user_id is null then
    select id into v_user_id
    from auth.users
    where email = 'demo@minoa.app'
    order by created_at asc
    limit 1;
  end if;

  if v_user_id is null then
    raise notice 'seed_demo_data: demo@minoa.app not found, skipping';
    return;
  end if;

  if exists (select 1 from public.notes where owner_id = v_user_id)
     or exists (select 1 from public.tags where owner_id = v_user_id) then
    raise notice 'seed_demo_data: demo account already has data, skipping';
    return;
  end if;

  select id into v_template_id
  from auth.users
  where email = 'demo@email.test'
  order by created_at asc
  limit 1;

  if v_template_id is null then
    select owner_id into v_template_id
    from public.notes
    where id::text like 'c0000000-0000-4000-8000-%'
    limit 1;
  end if;

  if v_template_id is null then
    raise notice 'seed_demo_data: no template seed data found, skipping';
    return;
  end if;

  insert into public.profiles (id, username)
  values (v_user_id, 'Demo')
  on conflict (id) do nothing;

  v_md5 := md5(v_user_id::text);
  v_prefix := substr(v_md5, 1, 8) || '-' || substr(v_md5, 9, 4) || '-'
    || substr(v_md5, 13, 4) || '-' || substr(v_md5, 17, 4) || '-';

  insert into public.tags (id, owner_id, name, name_normalized, color, created_at, updated_at)
  select
    (v_prefix || substr(t.id::text, 25, 12))::uuid,
    v_user_id,
    t.name,
    t.name_normalized,
    t.color,
    t.created_at,
    t.updated_at
  from public.tags t
  where t.owner_id = v_template_id
    and t.id::text like 'b0000000-0000-4000-8000-%'
  on conflict (id) do nothing;

  insert into public.notes (
    id, owner_id, title, content, content_text, status,
    previous_status, is_favorite, trashed_at, created_at, updated_at
  )
  select
    (v_prefix || substr(n.id::text, 25, 12))::uuid,
    v_user_id,
    n.title,
    n.content,
    n.content_text,
    n.status,
    n.previous_status,
    n.is_favorite,
    n.trashed_at,
    n.created_at,
    n.updated_at
  from public.notes n
  where n.owner_id = v_template_id
    and n.id::text like 'c0000000-0000-4000-8000-%'
  on conflict (id) do nothing;

  insert into public.note_tags (note_id, tag_id, owner_id, created_at)
  select
    (v_prefix || substr(nt.note_id::text, 25, 12))::uuid,
    (v_prefix || substr(nt.tag_id::text, 25, 12))::uuid,
    v_user_id,
    nt.created_at
  from public.note_tags nt
  where nt.owner_id = v_template_id
    and nt.note_id::text like 'c0000000-0000-4000-8000-%'
    and nt.tag_id::text like 'b0000000-0000-4000-8000-%'
  on conflict (note_id, tag_id) do nothing;
end;
$$;

create or replace function public.seed_demo_data_on_user_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email = 'demo@minoa.app' then
    perform public.seed_demo_data(new.id);
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_seed_demo_data on auth.users;
create trigger on_auth_user_seed_demo_data
after insert on auth.users
for each row execute function public.seed_demo_data_on_user_created();

do $$
begin
  perform public.seed_demo_data();
end;
$$;
