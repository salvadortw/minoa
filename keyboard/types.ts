export type ShortcutDefinition = {
  key: string;
  description: string;
  meta?: boolean;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  preventDefault?: boolean;
};

export type ShortcutHandler = () => void;

export type ShortcutId =
  | "search.focus"
  | "create-tag-modal.open"
  | "note.create"
  | "menu-note.open"
  | "toggle-theme"
  | "shortcut-modal.open"
  | "note.trash"
  | "note.favorite";

export type ShortcutRegistration = {
  id: ShortcutId;
  handler: ShortcutHandler;
};
