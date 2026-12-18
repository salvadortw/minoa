import {
  Archive,
  Star,
  StickyNote,
  Trash,
  type LucideIcon,
} from "lucide-react";

export type SystemViewId = "all" | "favorite" | "archive" | "trash";

export type NoteView =
  | { kind: "system"; id: SystemViewId }
  | { kind: "tag"; id: string };

export interface SystemView {
  id: SystemViewId;
  name: string;
  icon: LucideIcon;
}

export const SYSTEM_VIEWS: SystemView[] = [
  { id: "all", name: "Todas las notas", icon: StickyNote },
  { id: "favorite", name: "Favoritas", icon: Star },
  { id: "archive", name: "Archivadas", icon: Archive },
  { id: "trash", name: "Papelera", icon: Trash },
];

export const DEFAULT_NOTE_VIEW: NoteView = { kind: "system", id: "all" };

export function isSameNoteView(a: NoteView, b: NoteView): boolean {
  return a.kind === b.kind && a.id === b.id;
}

export function isSystemView(
  view: NoteView,
  id: SystemViewId,
): boolean {
  return view.kind === "system" && view.id === id;
}
