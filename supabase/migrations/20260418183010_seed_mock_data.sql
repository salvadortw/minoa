-- Seed mock data for the first existing auth user.
-- Runs as no-op when there is no user yet. Safe to re-run (idempotent).

create or replace function public.seed_mock_data(p_user_id uuid default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := p_user_id;
begin
  if v_user_id is null then
    select id into v_user_id
    from auth.users
    order by created_at asc
    limit 1;
  end if;

  if v_user_id is null then
    raise notice 'seed_mock_data: no auth.users found, skipping';
    return;
  end if;

  -- Ensure profile exists (trigger should have created it)
  insert into public.profiles (id, username)
  values (v_user_id, 'J Dilla')
  on conflict (id) do nothing;

  insert into public.tags (id, owner_id, name, name_normalized, color, created_at, updated_at)
  values
    ('b0000000-0000-4000-8000-000000000001', v_user_id, 'Trabajo',   'trabajo',   '#fbf8cc', '2026-01-01T08:00:00.000Z', '2026-01-01T08:00:00.000Z'),
    ('b0000000-0000-4000-8000-000000000002', v_user_id, 'Personal',  'personal',  '#ffcfd2', '2026-01-01T08:01:00.000Z', '2026-01-02T08:00:00.000Z'),
    ('b0000000-0000-4000-8000-000000000003', v_user_id, 'Ideas',     'ideas',     '#f1c0e8', '2026-01-01T08:02:00.000Z', '2026-01-01T08:02:00.000Z'),
    ('b0000000-0000-4000-8000-000000000004', v_user_id, 'Urgente',   'urgente',   '#cfbaf0', '2026-01-01T08:03:00.000Z', '2026-01-03T08:00:00.000Z'),
    ('b0000000-0000-4000-8000-000000000005', v_user_id, 'Lecturas',  'lecturas',  '#a3c4f3', '2026-01-01T08:04:00.000Z', '2026-01-01T08:04:00.000Z'),
    ('b0000000-0000-4000-8000-000000000006', v_user_id, 'Proyectos', 'proyectos', '#90dbf4', '2026-01-01T08:05:00.000Z', '2026-01-05T08:00:00.000Z'),
    ('b0000000-0000-4000-8000-000000000007', v_user_id, 'Salud',     'salud',     '#98f5e1', '2026-01-01T08:06:00.000Z', '2026-01-01T08:06:00.000Z'),
    ('b0000000-0000-4000-8000-000000000008', v_user_id, 'Viajes',    'viajes',    '#b9fbc0', '2026-01-01T08:07:00.000Z', '2026-01-01T08:07:00.000Z')
  on conflict (id) do nothing;

  insert into public.notes (id, owner_id, title, content, content_text, status, previous_status, is_favorite, trashed_at, created_at, updated_at)
  values
    ('c0000000-0000-4000-8000-000000000001', v_user_id, 'Plan de la semana',
      '{"type":"doc","content":[{"type":"heading","attrs":{"level":1},"content":[{"type":"text","text":"Plan de la semana"}]},{"type":"paragraph","content":[{"type":"text","text":"Reunión de equipo el martes y revisión del proyecto el jueves."}]}]}'::jsonb,
      'Plan de la semana Reunión de equipo el martes y revisión del proyecto el jueves.',
      'active', null, true, null, '2026-01-05T09:00:00.000Z', '2026-01-06T10:30:00.000Z'),
    ('c0000000-0000-4000-8000-000000000002', v_user_id, '',
      '{"type":"doc","content":[{"type":"paragraph"}]}'::jsonb,
      '',
      'active', null, false, null, '2026-01-07T09:00:00.000Z', '2026-01-07T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000003', v_user_id, 'Recordatorio de la reunión',
      '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","marks":[{"type":"bold"}],"text":"Recordatorio:"},{"type":"text","text":" preparar las notas antes de la reunión."}]}]}'::jsonb,
      'Recordatorio: preparar las notas antes de la reunión.',
      'active', null, true, null, '2026-01-10T09:00:00.000Z', '2026-02-02T11:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000004', v_user_id, 'Informe detallado del proyecto de migración de datos y su documentación técnica completa para el equipo',
      '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Este informe resume la migración de datos, los riesgos identificados, las decisiones tomadas y los próximos pasos para el equipo de desarrollo durante los siguientes meses."}]},{"type":"paragraph","content":[{"type":"text","text":"La documentación técnica incluye esquemas, ejemplos de consultas, convenciones de nombres y una checklist de validación que debe revisarse antes de cada despliegue en producción."}]}]}'::jsonb,
      'Este informe resume la migración de datos, los riesgos identificados, las decisiones tomadas y los próximos pasos para el equipo de desarrollo durante los siguientes meses. La documentación técnica incluye esquemas, ejemplos de consultas, convenciones de nombres y una checklist de validación que debe revisarse antes de cada despliegue en producción.',
      'active', null, false, null, '2026-01-12T09:00:00.000Z', '2026-03-15T12:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000005', v_user_id, 'Tareas del proyecto',
      '{"type":"doc","content":[{"type":"bulletList","content":[{"type":"listItem","content":[{"type":"paragraph","content":[{"type":"text","text":"Definir alcance"}]}]},{"type":"listItem","content":[{"type":"paragraph","content":[{"type":"text","text":"Repartir tareas"}]}]}]}]}'::jsonb,
      'Definir alcance Repartir tareas',
      'active', null, false, null, '2026-01-15T09:00:00.000Z', '2026-01-16T09:30:00.000Z'),
    ('c0000000-0000-4000-8000-000000000006', v_user_id, 'Pasos para publicar',
      '{"type":"doc","content":[{"type":"orderedList","attrs":{"start":1},"content":[{"type":"listItem","content":[{"type":"paragraph","content":[{"type":"text","text":"Ejecutar las pruebas"}]}]},{"type":"listItem","content":[{"type":"paragraph","content":[{"type":"text","text":"Revisar los cambios"}]}]}]}]}'::jsonb,
      'Ejecutar las pruebas Revisar los cambios',
      'active', null, false, null, '2026-01-20T09:00:00.000Z', '2026-02-21T10:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000007', v_user_id, 'Cita para la lectura',
      '{"type":"doc","content":[{"type":"blockquote","content":[{"type":"paragraph","content":[{"type":"text","text":"La lectura siempre empieza por una pregunta sencilla."}]}]}]}'::jsonb,
      'La lectura siempre empieza por una pregunta sencilla.',
      'active', null, false, null, '2026-02-01T09:00:00.000Z', '2026-02-02T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000008', v_user_id, 'Consulta útil',
      '{"type":"doc","content":[{"type":"codeBlock","attrs":{"language":"sql"},"content":[{"type":"text","text":"select id, title from notes where status = ''active'';"}]}]}'::jsonb,
      'select id, title from notes where status = ''active'';',
      'active', null, false, null, '2026-02-05T09:00:00.000Z', '2026-02-05T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000009', v_user_id, 'Dirección de la oficina',
      '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Calle Mayor 12"},{"type":"hardBreak"},{"type":"text","text":"Planta segunda, sala de reuniones."}]}]}'::jsonb,
      'Calle Mayor 12 Planta segunda, sala de reuniones.',
      'active', null, false, null, '2026-02-10T09:00:00.000Z', '2026-02-12T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000010', v_user_id, 'Esquema anidado',
      '{"type":"doc","content":[{"type":"bulletList","content":[{"type":"listItem","content":[{"type":"paragraph","content":[{"type":"text","text":"Grupo principal"}]},{"type":"bulletList","content":[{"type":"listItem","content":[{"type":"paragraph","content":[{"type":"text","text":"Detalle anidado"}]}]}]}]}]}]}'::jsonb,
      'Grupo principal Detalle anidado',
      'active', null, false, null, '2026-02-15T09:00:00.000Z', '2026-03-01T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000011', v_user_id, 'Nota restaurada del archivo',
      '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Esta nota vuelve a estar activa después de "},{"type":"text","marks":[{"type":"italic"}],"text":"archivarse"},{"type":"text","text":"."}]}]}'::jsonb,
      'Esta nota vuelve a estar activa después de archivarse.',
      'active', 'archive', false, null, '2026-02-20T09:00:00.000Z', '2026-04-04T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000012', v_user_id, 'Palabras con acentos',
      '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Árbol, canción, información, ñandú y único."}]}]}'::jsonb,
      'Árbol, canción, información, ñandú y único.',
      'active', null, false, null, '2026-03-01T09:00:00.000Z', '2026-03-01T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000013', v_user_id, 'Archivo de la reunión',
      '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Documentos guardados después de la reunión."}]}]}'::jsonb,
      'Documentos guardados después de la reunión.',
      'archive', null, true, null, '2026-03-05T09:00:00.000Z', '2026-05-05T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000014', v_user_id, 'Borrador archivado',
      '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Borrador que ya no está en la vista principal."}]}]}'::jsonb,
      'Borrador que ya no está en la vista principal.',
      'archive', 'active', false, null, '2026-03-10T09:00:00.000Z', '2026-06-10T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000015', v_user_id, 'Sin etiquetas',
      '{"type":"doc","content":[{"type":"paragraph"}]}'::jsonb,
      '',
      'archive', null, false, null, '2026-03-15T09:00:00.000Z', '2026-03-15T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000016', v_user_id, 'Control de salud',
      '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Recordatorio de la revisión médica anual."}]}]}'::jsonb,
      'Recordatorio de la revisión médica anual.',
      'archive', 'active', true, null, '2026-04-01T09:00:00.000Z', '2026-07-01T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000017', v_user_id, 'Nota descartada',
      '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Descartada por error, se puede restaurar."}]}]}'::jsonb,
      'Descartada por error, se puede restaurar.',
      'trash', 'active', true, '2026-08-11T09:00:00.000Z', '2026-04-10T09:00:00.000Z', '2026-08-10T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000018', v_user_id, 'Archivo antiguo en papelera',
      '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Estaba archivado antes de ir a la papelera."}]}]}'::jsonb,
      'Estaba archivado antes de ir a la papelera.',
      'trash', 'archive', false, '2026-09-21T09:00:00.000Z', '2026-04-20T09:00:00.000Z', '2026-09-20T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000019', v_user_id, 'Sin etiquetas en papelera',
      '{"type":"doc","content":[{"type":"paragraph"}]}'::jsonb,
      '',
      'trash', 'active', false, '2026-10-02T09:00:00.000Z', '2026-05-01T09:00:00.000Z', '2026-10-01T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000020', v_user_id, 'Ideas descartadas de la reunión',
      '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Ideas de la reunión que finalmente "},{"type":"text","marks":[{"type":"strike"}],"text":"se descartaron"},{"type":"text","text":" pero siguen disponibles en la papelera."}]}]}'::jsonb,
      'Ideas de la reunión que finalmente se descartaron pero siguen disponibles en la papelera.',
      'trash', 'active', true, '2026-11-11T09:00:00.000Z', '2026-05-10T09:00:00.000Z', '2026-11-10T09:00:00.000Z')
  on conflict (id) do nothing;

  insert into public.note_tags (note_id, tag_id, owner_id, created_at)
  values
    ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', v_user_id, '2026-01-08T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000004', v_user_id, '2026-01-08T09:01:00.000Z'),
    ('c0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000004', v_user_id, '2026-01-11T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000002', v_user_id, '2026-01-14T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000003', v_user_id, '2026-01-14T09:01:00.000Z'),
    ('c0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000001', v_user_id, '2026-01-17T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000006', v_user_id, '2026-01-17T09:01:00.000Z'),
    ('c0000000-0000-4000-8000-000000000006', 'b0000000-0000-4000-8000-000000000003', v_user_id, '2026-01-22T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000007', 'b0000000-0000-4000-8000-000000000002', v_user_id, '2026-02-03T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000007', 'b0000000-0000-4000-8000-000000000003', v_user_id, '2026-02-03T09:01:00.000Z'),
    ('c0000000-0000-4000-8000-000000000008', 'b0000000-0000-4000-8000-000000000006', v_user_id, '2026-02-06T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000009', 'b0000000-0000-4000-8000-000000000008', v_user_id, '2026-02-11T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000010', 'b0000000-0000-4000-8000-000000000001', v_user_id, '2026-02-16T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000010', 'b0000000-0000-4000-8000-000000000002', v_user_id, '2026-02-16T09:01:00.000Z'),
    ('c0000000-0000-4000-8000-000000000010', 'b0000000-0000-4000-8000-000000000003', v_user_id, '2026-02-16T09:02:00.000Z'),
    ('c0000000-0000-4000-8000-000000000011', 'b0000000-0000-4000-8000-000000000005', v_user_id, '2026-02-21T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000013', 'b0000000-0000-4000-8000-000000000001', v_user_id, '2026-03-06T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000013', 'b0000000-0000-4000-8000-000000000004', v_user_id, '2026-03-06T09:01:00.000Z'),
    ('c0000000-0000-4000-8000-000000000014', 'b0000000-0000-4000-8000-000000000006', v_user_id, '2026-03-11T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000016', 'b0000000-0000-4000-8000-000000000007', v_user_id, '2026-04-02T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000016', 'b0000000-0000-4000-8000-000000000002', v_user_id, '2026-04-02T09:01:00.000Z'),
    ('c0000000-0000-4000-8000-000000000017', 'b0000000-0000-4000-8000-000000000002', v_user_id, '2026-04-11T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000018', 'b0000000-0000-4000-8000-000000000008', v_user_id, '2026-04-21T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000018', 'b0000000-0000-4000-8000-000000000005', v_user_id, '2026-04-21T09:01:00.000Z'),
    ('c0000000-0000-4000-8000-000000000020', 'b0000000-0000-4000-8000-000000000003', v_user_id, '2026-05-11T09:00:00.000Z'),
    ('c0000000-0000-4000-8000-000000000020', 'b0000000-0000-4000-8000-000000000004', v_user_id, '2026-05-11T09:01:00.000Z')
  on conflict (note_id, tag_id) do nothing;
end;
$$;

do $$
begin
  perform public.seed_mock_data();
end;
$$;

create or replace function public.seed_mock_data_on_first_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from auth.users) = 1 then
    perform public.seed_mock_data(new.id);
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_seed_mock_data on auth.users;
create trigger on_auth_user_seed_mock_data
after insert on auth.users
for each row execute function public.seed_mock_data_on_first_user();
