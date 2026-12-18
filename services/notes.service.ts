import { repositories } from "@/repositories";
import type {
  NotesRepository,
  UpdateNoteInput as RepositoryUpdateNoteInput,
} from "@/repositories/notes.repository";
import type { Note, UUID } from "@/types/note.types";
import type { Tag } from "@/types/tag.types";
import type { NoteView } from "@/types/view.types";
import { contentToText } from "@/utils/note-content";
import type { JSONContent } from "@tiptap/core";

export const DEFAULT_NOTE_TITLE = "Sin título";

export interface CreateNoteInput {
  title?: string;
  content?: JSONContent;
}

export type UpdateNoteInput = Partial<CreateNoteInput>;

export interface NotesService {
  list(view: NoteView): Promise<Note[]>;
  search(query: string, view: NoteView): Promise<Note[]>;
  getById(id: UUID): Promise<Note | null>;
  create(input?: CreateNoteInput): Promise<Note>;
  update(id: UUID, input: UpdateNoteInput): Promise<Note | null>;
  delete(id: UUID): Promise<boolean>;
  toggleFavorite(id: UUID): Promise<Note | null>;
  archive(id: UUID): Promise<Note | null>;
  unarchive(id: UUID): Promise<Note | null>;
  trash(id: UUID): Promise<Note | null>;
  restore(id: UUID): Promise<Note | null>;
  getTagsByNote(noteId: UUID): Promise<Tag[]>;
  assignTag(noteId: UUID, tagId: UUID): Promise<Tag[] | null>;
  unassignTag(noteId: UUID, tagId: UUID): Promise<Tag[]>;
}

const byRecent = (a: Note, b: Note): number => b.updated_at.localeCompare(a.updated_at);

export function createNotesService(repository: NotesRepository): NotesService {
  return {
    async list(view) {
      return (await repository.getByView(view)).sort(byRecent);
    },

    async search(query, view) {
      return (await repository.search(query, view)).sort(byRecent);
    },

    getById(id) {
      return repository.getById(id);
    },

    create(input = {}) {
      const title = input.title?.trim() || DEFAULT_NOTE_TITLE;
      const content: JSONContent = input.content ?? {
        type: "doc",
        content: [{ type: "paragraph" }],
      };

      return repository.create({
        title,
        content,
        content_text: contentToText(content),
      });
    },

    update(id, input) {
      const patch: RepositoryUpdateNoteInput = {};

      if (input.title !== undefined) {
        patch.title = input.title.trim() || DEFAULT_NOTE_TITLE;
      }

      if (input.content !== undefined) {
        patch.content = input.content;
        patch.content_text = contentToText(input.content);
      }

      return repository.update(id, patch);
    },

    delete(id) {
      return repository.delete(id);
    },

    toggleFavorite(id) {
      return repository.toggleFavorite(id);
    },

    archive(id) {
      return repository.archive(id);
    },

    unarchive(id) {
      return repository.unarchive(id);
    },

    trash(id) {
      return repository.trash(id);
    },

    restore(id) {
      return repository.restore(id);
    },

    getTagsByNote(noteId) {
      return repository.getTagsByNote(noteId);
    },

    async assignTag(noteId, tagId) {
      const relation = await repository.addTag(noteId, tagId);
      if (!relation) return null;
      return repository.getTagsByNote(noteId);
    },

    async unassignTag(noteId, tagId) {
      await repository.removeTag(noteId, tagId);
      return repository.getTagsByNote(noteId);
    },
  };
}

export const notesService: NotesService = createNotesService(repositories.notes);
