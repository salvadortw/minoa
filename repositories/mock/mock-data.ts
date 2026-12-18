import type { Note, NoteTag, UUID } from "@/types/note.types";
import type { Tag } from "@/types/tag.types";
import type { Profile } from "@/types/user.types";

export const MOCK_USER_ID: UUID = "a0000000-0000-4000-8000-000000000001";

export const mockProfile: Profile = {
  id: MOCK_USER_ID,
  username: "J Dilla",
  created_at: "2026-01-01T08:00:00.000Z",
  updated_at: "2026-02-01T08:00:00.000Z",
};

export const mockTags: Tag[] = [
  {
    id: "b0000000-0000-4000-8000-000000000001",
    user_id: MOCK_USER_ID,
    name: "Trabajo",
    color: "#fbf8cc",
    created_at: "2026-01-01T08:00:00.000Z",
    updated_at: "2026-01-01T08:00:00.000Z",
  },
  {
    id: "b0000000-0000-4000-8000-000000000002",
    user_id: MOCK_USER_ID,
    name: "Personal",
    color: "#ffcfd2",
    created_at: "2026-01-01T08:01:00.000Z",
    updated_at: "2026-01-02T08:00:00.000Z",
  },
  {
    id: "b0000000-0000-4000-8000-000000000003",
    user_id: MOCK_USER_ID,
    name: "Ideas",
    color: "#f1c0e8",
    created_at: "2026-01-01T08:02:00.000Z",
    updated_at: "2026-01-01T08:02:00.000Z",
  },
  {
    id: "b0000000-0000-4000-8000-000000000004",
    user_id: MOCK_USER_ID,
    name: "Urgente",
    color: "#cfbaf0",
    created_at: "2026-01-01T08:03:00.000Z",
    updated_at: "2026-01-03T08:00:00.000Z",
  },
  {
    id: "b0000000-0000-4000-8000-000000000005",
    user_id: MOCK_USER_ID,
    name: "Lecturas",
    color: "#a3c4f3",
    created_at: "2026-01-01T08:04:00.000Z",
    updated_at: "2026-01-01T08:04:00.000Z",
  },
  {
    id: "b0000000-0000-4000-8000-000000000006",
    user_id: MOCK_USER_ID,
    name: "Proyectos",
    color: "#90dbf4",
    created_at: "2026-01-01T08:05:00.000Z",
    updated_at: "2026-01-05T08:00:00.000Z",
  },
  {
    id: "b0000000-0000-4000-8000-000000000007",
    user_id: MOCK_USER_ID,
    name: "Salud",
    color: "#98f5e1",
    created_at: "2026-01-01T08:06:00.000Z",
    updated_at: "2026-01-01T08:06:00.000Z",
  },
  {
    id: "b0000000-0000-4000-8000-000000000008",
    user_id: MOCK_USER_ID,
    name: "Viajes",
    color: "#b9fbc0",
    created_at: "2026-01-01T08:07:00.000Z",
    updated_at: "2026-01-01T08:07:00.000Z",
  },
];

export const mockNotes: Note[] = [
  {
    id: "c0000000-0000-4000-8000-000000000001",
    user_id: MOCK_USER_ID,
    title: "Plan de la semana",
    content: {
      type: "doc",
      content: [
        { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Plan de la semana" }] },
        {
          type: "paragraph",
          content: [{ type: "text", text: "Reunión de equipo el martes y revisión del proyecto el jueves." }],
        },
      ],
    },
    content_text: "Plan de la semana Reunión de equipo el martes y revisión del proyecto el jueves.",
    status: "active",
    previous_status: null,
    is_favorite: true,
    trashed_at: null,
    created_at: "2026-01-05T09:00:00.000Z",
    updated_at: "2026-01-06T10:30:00.000Z",
  },
  {
    id: "c0000000-0000-4000-8000-000000000002",
    user_id: MOCK_USER_ID,
    title: "",
    content: { type: "doc", content: [{ type: "paragraph" }] },
    content_text: "",
    status: "active",
    previous_status: null,
    is_favorite: false,
    trashed_at: null,
    created_at: "2026-01-07T09:00:00.000Z",
    updated_at: "2026-01-07T09:00:00.000Z",
  },
  {
    id: "c0000000-0000-4000-8000-000000000003",
    user_id: MOCK_USER_ID,
    title: "Recordatorio de la reunión",
    content: {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", marks: [{ type: "bold" }], text: "Recordatorio:" },
            { type: "text", text: " preparar las notas antes de la reunión." },
          ],
        },
      ],
    },
    content_text: "Recordatorio: preparar las notas antes de la reunión.",
    status: "active",
    previous_status: null,
    is_favorite: true,
    trashed_at: null,
    created_at: "2026-01-10T09:00:00.000Z",
    updated_at: "2026-02-02T11:00:00.000Z",
  },
  {
    id: "c0000000-0000-4000-8000-000000000004",
    user_id: MOCK_USER_ID,
    title: "Informe detallado del proyecto de migración de datos y su documentación técnica completa para el equipo",
    content: {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "Este informe resume la migración de datos, los riesgos identificados, las decisiones tomadas y los próximos pasos para el equipo de desarrollo durante los siguientes meses.",
            },
          ],
        },
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "La documentación técnica incluye esquemas, ejemplos de consultas, convenciones de nombres y una checklist de validación que debe revisarse antes de cada despliegue en producción.",
            },
          ],
        },
      ],
    },
    content_text:
      "Este informe resume la migración de datos, los riesgos identificados, las decisiones tomadas y los próximos pasos para el equipo de desarrollo durante los siguientes meses. La documentación técnica incluye esquemas, ejemplos de consultas, convenciones de nombres y una checklist de validación que debe revisarse antes de cada despliegue en producción.",
    status: "active",
    previous_status: null,
    is_favorite: false,
    trashed_at: null,
    created_at: "2026-01-12T09:00:00.000Z",
    updated_at: "2026-03-15T12:00:00.000Z",
  },
  {
    id: "c0000000-0000-4000-8000-000000000005",
    user_id: MOCK_USER_ID,
    title: "Tareas del proyecto",
    content: {
      type: "doc",
      content: [
        {
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [{ type: "paragraph", content: [{ type: "text", text: "Definir alcance" }] }],
            },
            {
              type: "listItem",
              content: [{ type: "paragraph", content: [{ type: "text", text: "Repartir tareas" }] }],
            },
          ],
        },
      ],
    },
    content_text: "Definir alcance Repartir tareas",
    status: "active",
    previous_status: null,
    is_favorite: false,
    trashed_at: null,
    created_at: "2026-01-15T09:00:00.000Z",
    updated_at: "2026-01-16T09:30:00.000Z",
  },
  {
    id: "c0000000-0000-4000-8000-000000000006",
    user_id: MOCK_USER_ID,
    title: "Pasos para publicar",
    content: {
      type: "doc",
      content: [
        {
          type: "orderedList",
          attrs: { start: 1 },
          content: [
            {
              type: "listItem",
              content: [{ type: "paragraph", content: [{ type: "text", text: "Ejecutar las pruebas" }] }],
            },
            {
              type: "listItem",
              content: [{ type: "paragraph", content: [{ type: "text", text: "Revisar los cambios" }] }],
            },
          ],
        },
      ],
    },
    content_text: "Ejecutar las pruebas Revisar los cambios",
    status: "active",
    previous_status: null,
    is_favorite: false,
    trashed_at: null,
    created_at: "2026-01-20T09:00:00.000Z",
    updated_at: "2026-02-21T10:00:00.000Z",
  },
  {
    id: "c0000000-0000-4000-8000-000000000007",
    user_id: MOCK_USER_ID,
    title: "Cita para la lectura",
    content: {
      type: "doc",
      content: [
        {
          type: "blockquote",
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: "La lectura siempre empieza por una pregunta sencilla." }],
            },
          ],
        },
      ],
    },
    content_text: "La lectura siempre empieza por una pregunta sencilla.",
    status: "active",
    previous_status: null,
    is_favorite: false,
    trashed_at: null,
    created_at: "2026-02-01T09:00:00.000Z",
    updated_at: "2026-02-02T09:00:00.000Z",
  },
  {
    id: "c0000000-0000-4000-8000-000000000008",
    user_id: MOCK_USER_ID,
    title: "Consulta útil",
    content: {
      type: "doc",
      content: [
        {
          type: "codeBlock",
          attrs: { language: "sql" },
          content: [{ type: "text", text: "select id, title from notes where status = 'active';" }],
        },
      ],
    },
    content_text: "select id, title from notes where status = 'active';",
    status: "active",
    previous_status: null,
    is_favorite: false,
    trashed_at: null,
    created_at: "2026-02-05T09:00:00.000Z",
    updated_at: "2026-02-05T09:00:00.000Z",
  },
  {
    id: "c0000000-0000-4000-8000-000000000009",
    user_id: MOCK_USER_ID,
    title: "Dirección de la oficina",
    content: {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "Calle Mayor 12" },
            { type: "hardBreak" },
            { type: "text", text: "Planta segunda, sala de reuniones." },
          ],
        },
      ],
    },
    content_text: "Calle Mayor 12 Planta segunda, sala de reuniones.",
    status: "active",
    previous_status: null,
    is_favorite: false,
    trashed_at: null,
    created_at: "2026-02-10T09:00:00.000Z",
    updated_at: "2026-02-12T09:00:00.000Z",
  },
  {
    id: "c0000000-0000-4000-8000-000000000010",
    user_id: MOCK_USER_ID,
    title: "Esquema anidado",
    content: {
      type: "doc",
      content: [
        {
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [
                { type: "paragraph", content: [{ type: "text", text: "Grupo principal" }] },
                {
                  type: "bulletList",
                  content: [
                    {
                      type: "listItem",
                      content: [{ type: "paragraph", content: [{ type: "text", text: "Detalle anidado" }] }],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    content_text: "Grupo principal Detalle anidado",
    status: "active",
    previous_status: null,
    is_favorite: false,
    trashed_at: null,
    created_at: "2026-02-15T09:00:00.000Z",
    updated_at: "2026-03-01T09:00:00.000Z",
  },
  {
    id: "c0000000-0000-4000-8000-000000000011",
    user_id: MOCK_USER_ID,
    title: "Nota restaurada del archivo",
    content: {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "Esta nota vuelve a estar activa después de " },
            { type: "text", marks: [{ type: "italic" }], text: "archivarse" },
            { type: "text", text: "." },
          ],
        },
      ],
    },
    content_text: "Esta nota vuelve a estar activa después de archivarse.",
    status: "active",
    previous_status: "archive",
    is_favorite: false,
    trashed_at: null,
    created_at: "2026-02-20T09:00:00.000Z",
    updated_at: "2026-04-04T09:00:00.000Z",
  },
  {
    id: "c0000000-0000-4000-8000-000000000012",
    user_id: MOCK_USER_ID,
    title: "Palabras con acentos",
    content: {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "Árbol, canción, información, ñandú y único." }] }],
    },
    content_text: "Árbol, canción, información, ñandú y único.",
    status: "active",
    previous_status: null,
    is_favorite: false,
    trashed_at: null,
    created_at: "2026-03-01T09:00:00.000Z",
    updated_at: "2026-03-01T09:00:00.000Z",
  },
  {
    id: "c0000000-0000-4000-8000-000000000013",
    user_id: MOCK_USER_ID,
    title: "Archivo de la reunión",
    content: {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "Documentos guardados después de la reunión." }] }],
    },
    content_text: "Documentos guardados después de la reunión.",
    status: "archive",
    previous_status: null,
    is_favorite: true,
    trashed_at: null,
    created_at: "2026-03-05T09:00:00.000Z",
    updated_at: "2026-05-05T09:00:00.000Z",
  },
  {
    id: "c0000000-0000-4000-8000-000000000014",
    user_id: MOCK_USER_ID,
    title: "Borrador archivado",
    content: {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "Borrador que ya no está en la vista principal." }] }],
    },
    content_text: "Borrador que ya no está en la vista principal.",
    status: "archive",
    previous_status: "active",
    is_favorite: false,
    trashed_at: null,
    created_at: "2026-03-10T09:00:00.000Z",
    updated_at: "2026-06-10T09:00:00.000Z",
  },
  {
    id: "c0000000-0000-4000-8000-000000000015",
    user_id: MOCK_USER_ID,
    title: "Sin etiquetas",
    content: { type: "doc", content: [{ type: "paragraph" }] },
    content_text: "",
    status: "archive",
    previous_status: null,
    is_favorite: false,
    trashed_at: null,
    created_at: "2026-03-15T09:00:00.000Z",
    updated_at: "2026-03-15T09:00:00.000Z",
  },
  {
    id: "c0000000-0000-4000-8000-000000000016",
    user_id: MOCK_USER_ID,
    title: "Control de salud",
    content: {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "Recordatorio de la revisión médica anual." }] }],
    },
    content_text: "Recordatorio de la revisión médica anual.",
    status: "archive",
    previous_status: "active",
    is_favorite: true,
    trashed_at: null,
    created_at: "2026-04-01T09:00:00.000Z",
    updated_at: "2026-07-01T09:00:00.000Z",
  },
  {
    id: "c0000000-0000-4000-8000-000000000017",
    user_id: MOCK_USER_ID,
    title: "Nota descartada",
    content: {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "Descartada por error, se puede restaurar." }] }],
    },
    content_text: "Descartada por error, se puede restaurar.",
    status: "trash",
    previous_status: "active",
    is_favorite: true,
    trashed_at: "2026-08-11T09:00:00.000Z",
    created_at: "2026-04-10T09:00:00.000Z",
    updated_at: "2026-08-10T09:00:00.000Z",
  },
  {
    id: "c0000000-0000-4000-8000-000000000018",
    user_id: MOCK_USER_ID,
    title: "Archivo antiguo en papelera",
    content: {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "Estaba archivado antes de ir a la papelera." }] }],
    },
    content_text: "Estaba archivado antes de ir a la papelera.",
    status: "trash",
    previous_status: "archive",
    is_favorite: false,
    trashed_at: "2026-09-21T09:00:00.000Z",
    created_at: "2026-04-20T09:00:00.000Z",
    updated_at: "2026-09-20T09:00:00.000Z",
  },
  {
    id: "c0000000-0000-4000-8000-000000000019",
    user_id: MOCK_USER_ID,
    title: "Sin etiquetas en papelera",
    content: { type: "doc", content: [{ type: "paragraph" }] },
    content_text: "",
    status: "trash",
    previous_status: "active",
    is_favorite: false,
    trashed_at: "2026-10-02T09:00:00.000Z",
    created_at: "2026-05-01T09:00:00.000Z",
    updated_at: "2026-10-01T09:00:00.000Z",
  },
  {
    id: "c0000000-0000-4000-8000-000000000020",
    user_id: MOCK_USER_ID,
    title: "Ideas descartadas de la reunión",
    content: {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "Ideas de la reunión que finalmente " },
            { type: "text", marks: [{ type: "strike" }], text: "se descartaron" },
            { type: "text", text: " pero siguen disponibles en la papelera." },
          ],
        },
      ],
    },
    content_text: "Ideas de la reunión que finalmente se descartaron pero siguen disponibles en la papelera.",
    status: "trash",
    previous_status: "active",
    is_favorite: true,
    trashed_at: "2026-11-11T09:00:00.000Z",
    created_at: "2026-05-10T09:00:00.000Z",
    updated_at: "2026-11-10T09:00:00.000Z",
  },
];

export const mockNoteTags: NoteTag[] = [
  {
    note_id: "c0000000-0000-4000-8000-000000000001",
    tag_id: "b0000000-0000-4000-8000-000000000001",
    created_at: "2026-01-08T09:00:00.000Z",
  },
  {
    note_id: "c0000000-0000-4000-8000-000000000001",
    tag_id: "b0000000-0000-4000-8000-000000000004",
    created_at: "2026-01-08T09:01:00.000Z",
  },
  {
    note_id: "c0000000-0000-4000-8000-000000000003",
    tag_id: "b0000000-0000-4000-8000-000000000004",
    created_at: "2026-01-11T09:00:00.000Z",
  },
  {
    note_id: "c0000000-0000-4000-8000-000000000004",
    tag_id: "b0000000-0000-4000-8000-000000000002",
    created_at: "2026-01-14T09:00:00.000Z",
  },
  {
    note_id: "c0000000-0000-4000-8000-000000000004",
    tag_id: "b0000000-0000-4000-8000-000000000003",
    created_at: "2026-01-14T09:01:00.000Z",
  },
  {
    note_id: "c0000000-0000-4000-8000-000000000005",
    tag_id: "b0000000-0000-4000-8000-000000000001",
    created_at: "2026-01-17T09:00:00.000Z",
  },
  {
    note_id: "c0000000-0000-4000-8000-000000000005",
    tag_id: "b0000000-0000-4000-8000-000000000006",
    created_at: "2026-01-17T09:01:00.000Z",
  },
  {
    note_id: "c0000000-0000-4000-8000-000000000006",
    tag_id: "b0000000-0000-4000-8000-000000000003",
    created_at: "2026-01-22T09:00:00.000Z",
  },
  {
    note_id: "c0000000-0000-4000-8000-000000000007",
    tag_id: "b0000000-0000-4000-8000-000000000005",
    created_at: "2026-02-03T09:00:00.000Z",
  },
  {
    note_id: "c0000000-0000-4000-8000-000000000008",
    tag_id: "b0000000-0000-4000-8000-000000000001",
    created_at: "2026-02-07T09:00:00.000Z",
  },
  {
    note_id: "c0000000-0000-4000-8000-000000000010",
    tag_id: "b0000000-0000-4000-8000-000000000001",
    created_at: "2026-02-18T09:00:00.000Z",
  },
  {
    note_id: "c0000000-0000-4000-8000-000000000010",
    tag_id: "b0000000-0000-4000-8000-000000000005",
    created_at: "2026-02-18T09:01:00.000Z",
  },
  {
    note_id: "c0000000-0000-4000-8000-000000000011",
    tag_id: "b0000000-0000-4000-8000-000000000003",
    created_at: "2026-02-22T09:00:00.000Z",
  },
  {
    note_id: "c0000000-0000-4000-8000-000000000013",
    tag_id: "b0000000-0000-4000-8000-000000000001",
    created_at: "2026-03-07T09:00:00.000Z",
  },
  {
    note_id: "c0000000-0000-4000-8000-000000000016",
    tag_id: "b0000000-0000-4000-8000-000000000004",
    created_at: "2026-04-03T09:00:00.000Z",
  },
  {
    note_id: "c0000000-0000-4000-8000-000000000016",
    tag_id: "b0000000-0000-4000-8000-000000000007",
    created_at: "2026-04-03T09:01:00.000Z",
  },
  {
    note_id: "c0000000-0000-4000-8000-000000000017",
    tag_id: "b0000000-0000-4000-8000-000000000004",
    created_at: "2026-04-12T09:00:00.000Z",
  },
  {
    note_id: "c0000000-0000-4000-8000-000000000018",
    tag_id: "b0000000-0000-4000-8000-000000000006",
    created_at: "2026-04-22T09:00:00.000Z",
  },
  {
    note_id: "c0000000-0000-4000-8000-000000000020",
    tag_id: "b0000000-0000-4000-8000-000000000002",
    created_at: "2026-05-12T09:00:00.000Z",
  },
];
