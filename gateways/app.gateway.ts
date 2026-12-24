import type { UpdateProfileInput } from "@/repositories/profile.repository";
import type { CreateTagInput, UpdateTagInput } from "@/repositories/tags.repository";
import type { SignInInput, SignUpInput } from "@/services/auth.service";
import { authService } from "@/services/auth.service";
import type {
  CreateNoteInput,
  UpdateNoteInput,
} from "@/services/notes.service";
import { notesService } from "@/services/notes.service";
import { tagsService } from "@/services/tags.service";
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
export type { SignInInput, SignUpInput } from "@/services/auth.service";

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
  getProfile(): Promise<Profile | null>;
  updateProfile(input: UpdateProfileInput): Promise<Profile>;
  signIn(input: SignInInput): Promise<Profile>;
  signUp(input: SignUpInput): Promise<Profile>;
  logout(): Promise<void>;
}

export const appGateway: AppGateway = {
  listNotes: (view) => notesService.list(view),
  searchNotes: (query, view) => notesService.search(query, view),
  getNoteById: (id) => notesService.getById(id),
  createNote: (input) => notesService.create(input),
  updateNote: (id, input) => notesService.update(id, input),
  deleteNote: (id) => notesService.delete(id),
  toggleFavoriteNote: (id) => notesService.toggleFavorite(id),
  archiveNote: (id) => notesService.archive(id),
  unarchiveNote: (id) => notesService.unarchive(id),
  trashNote: (id) => notesService.trash(id),
  restoreNote: (id) => notesService.restore(id),
  getTagsByNote: (noteId) => notesService.getTagsByNote(noteId),
  assignTag: (noteId, tagId) => notesService.assignTag(noteId, tagId),
  unassignTag: (noteId, tagId) => notesService.unassignTag(noteId, tagId),
  listTags: () => tagsService.list(),
  getTagById: (id) => tagsService.getById(id),
  getNotesByTag: (tagId) => tagsService.getNotesByTag(tagId),
  createTag: (input) => tagsService.create(input),
  updateTag: (id, input) => tagsService.update(id, input),
  deleteTag: (id) => tagsService.delete(id),
  getProfile: () => authService.getProfile(),
  updateProfile: (input) => authService.updateProfile(input),
  signIn: (input) => authService.signIn(input),
  signUp: (input) => authService.signUp(input),
  logout: () => authService.logout(),
};
