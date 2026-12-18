export type NoteSort =
  | "title-asc"
  | "title-desc"
  | "updated-desc"
  | "updated-asc"
  | "created-desc"
  | "created-asc";

export const DEFAULT_NOTE_SORT: NoteSort = "updated-desc";

export interface NoteSortOption {
  id: NoteSort;
  label: string;
}

export const NOTE_SORT_OPTIONS: NoteSortOption[] = [
  { id: "title-asc", label: "Título A-Z" },
  { id: "title-desc", label: "Título Z-A" },
  { id: "updated-desc", label: "Modificación: reciente" },
  { id: "updated-asc", label: "Modificación: antigua" },
  { id: "created-desc", label: "Creación: reciente" },
  { id: "created-asc", label: "Creación: antigua" },
];
