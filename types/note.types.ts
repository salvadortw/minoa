import type { JSONContent } from "@tiptap/core";
export type UUID = string;
export type NoteStatus = "active" | "archive" | "trash";
export interface Note {
  id: UUID;
  user_id: UUID;
  title: string;
  content: JSONContent;
  content_text: string;
  status: NoteStatus;
  previous_status: Exclude<NoteStatus, "trash"> | null;
  is_favorite: boolean;
  trashed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface NoteTag {
  note_id: UUID;
  tag_id: UUID;
  created_at: string;
}
