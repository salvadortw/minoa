import { ShortcutDefinition, ShortcutId } from "./types";

export const SHORTCUTS: Record<ShortcutId, ShortcutDefinition> = {
  "search.focus": {
    key: "k",
    description: "Enfocar buscador",
    meta: true,
  },

  "create-tag-modal.open": {
    key: "o",
    description: "Abrir modal de etiquetas",
    meta: true,
    shift: true,
  },

  "note.create": {
    key: "n",
    description: "Crear nueva nota",
    meta: true,
    shift: true,
  },

  "menu-note.open": {
    key: "i",
    description: "Abrir menú de notas",
    meta: true,
  },

  "toggle-theme": {
    key: "d",
    description: "Cambiar tema",
    meta: true,
  },

  "shortcut-modal.open": {
    key: "a",
    description: "Abrir modal de atajos",
    meta: true,
    shift: true,
  },

  "note.trash": {
    key: "Delete",
    description: "Mover nota a la papelera",
    meta: true,
  },

  "note.favorite": {
    key: "f",
    description: "Añadir/Quitar nota a favorito",
  },
};

export const SHORTCUTS_LIST = Object.entries(SHORTCUTS).map(
  ([id, shortcut]) => ({
    id,
    ...shortcut,
  }),
);
