import type { Note, NoteTag, UUID } from "@/types/note.types";
import type { Tag } from "@/types/tag.types";
import type { NoteView } from "@/types/view.types";

export type CreateNoteInput = Pick<Note, "title" | "content" | "content_text">;
export type UpdateNoteInput = Partial<CreateNoteInput>;

export interface NotesRepository {
  getAll(): Promise<Note[]>;
  getById(id: UUID): Promise<Note | null>;
  getByView(view: NoteView): Promise<Note[]>;
  search(query: string, view: NoteView): Promise<Note[]>;
  create(input: CreateNoteInput): Promise<Note>;
  update(id: UUID, input: UpdateNoteInput): Promise<Note | null>;
  delete(id: UUID): Promise<boolean>;
  toggleFavorite(id: UUID): Promise<Note | null>;
  archive(id: UUID): Promise<Note | null>;
  unarchive(id: UUID): Promise<Note | null>;
  trash(id: UUID): Promise<Note | null>;
  restore(id: UUID): Promise<Note | null>;
  getTagsByNote(noteId: UUID): Promise<Tag[]>;
  addTag(noteId: UUID, tagId: UUID): Promise<NoteTag | null>;
  removeTag(noteId: UUID, tagId: UUID): Promise<boolean>;
}
