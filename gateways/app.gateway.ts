import type { UpdateProfileInput } from "@/repositories/profile.repository";
import type { CreateTagInput, UpdateTagInput } from "@/repositories/tags.repository";
import type {
  CreateNoteInput,
  UpdateNoteInput,
} from "@/services/notes.service";
import type { Note, UUID } from "@/types/note.types";
import type { Tag } from "@/types/tag.types";
import type { Profile } from "@/types/user.types";
import type { NoteView } from "@/types/view.types";

export type {
  CreateNoteInput,
  UpdateNoteInput,
} from "@/services/notes.service";
export type { UpdateProfileInput } from "@/repositories/profile.repository";
export type { CreateTagInput, UpdateTagInput } from "@/repositories/tags.repository";

export interface AppGateway {
  listNotes(view: NoteView): Promise<Note[]>;
  searchNotes(query: string, view: NoteView): Promise<Note[]>;
  getNoteById(id: UUID): Promise<Note | null>;
  createNote(input?: CreateNoteInput): Promise<Note>;
  updateNote(id: UUID, input: UpdateNoteInput): Promise<Note | null>;
  deleteNote(id: UUID): Promise<boolean>;
  toggleFavoriteNote(id: UUID): Promise<Note | null>;
  archiveNote(id: UUID): Promise<Note | null>;
  unarchiveNote(id: UUID): Promise<Note | null>;
  trashNote(id: UUID): Promise<Note | null>;
  restoreNote(id: UUID): Promise<Note | null>;
  getTagsByNote(noteId: UUID): Promise<Tag[]>;
  assignTag(noteId: UUID, tagId: UUID): Promise<Tag[] | null>;
  unassignTag(noteId: UUID, tagId: UUID): Promise<Tag[]>;
  listTags(): Promise<Tag[]>;
  getTagById(id: UUID): Promise<Tag | null>;
  getNotesByTag(tagId: UUID): Promise<Note[]>;
  createTag(input: CreateTagInput): Promise<Tag>;
  updateTag(id: UUID, input: UpdateTagInput): Promise<Tag | null>;
  deleteTag(id: UUID): Promise<boolean>;
  getProfile(): Promise<Profile>;
  updateProfile(input: UpdateProfileInput): Promise<Profile>;
  login(input: UpdateProfileInput): Promise<Profile>;
  logout(): Promise<void>;
}
