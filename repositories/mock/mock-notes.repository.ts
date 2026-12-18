import type {
  CreateNoteInput,
  NotesRepository,
  UpdateNoteInput,
} from "@/repositories/notes.repository";
import type { Note, NoteTag, UUID } from "@/types/note.types";
import type { NoteView } from "@/types/view.types";
import { MOCK_USER_ID } from "./mock-data";
import { mockState } from "./mock-store";

const { notes, noteTags, tags } = mockState;

const copy = <T>(value: T): T => structuredClone(value);
const timestamp = (): string => new Date().toISOString();

function findNote(id: UUID): Note | undefined {
  return notes.find((note) => note.id === id);
}

function hasTag(noteId: UUID, tagId: UUID): boolean {
  return noteTags.some(
    (relation) => relation.note_id === noteId && relation.tag_id === tagId,
  );
}

function matchesView(note: Note, view: NoteView): boolean {
  if (view.kind === "tag") {
    return note.status !== "trash" && hasTag(note.id, view.id);
  }

  switch (view.id) {
    case "all":
      return note.status === "active";
    case "favorite":
      return note.status === "active" && note.is_favorite;
    case "archive":
      return note.status === "archive";
    case "trash":
      return note.status === "trash";
  }
}

function matchesSearch(note: Note, normalizedQuery: string): boolean {
  return (
    note.title.toLocaleLowerCase().includes(normalizedQuery) ||
    note.content_text.toLocaleLowerCase().includes(normalizedQuery)
  );
}

export const mockNotesRepository: NotesRepository = {
  async getAll() {
    return copy(notes);
  },

  async getById(id) {
    const note = findNote(id);
    return note ? copy(note) : null;
  },

  async getByView(view) {
    return copy(notes.filter((note) => matchesView(note, view)));
  },

  async search(query, view) {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) {
      return copy(notes.filter((note) => matchesView(note, view)));
    }

    return copy(
      notes.filter(
        (note) => matchesView(note, view) && matchesSearch(note, normalized),
      ),
    );
  },

  async create(input: CreateNoteInput) {
    const createdAt = timestamp();
    const note: Note = {
      id: crypto.randomUUID(),
      user_id: MOCK_USER_ID,
      title: input.title,
      content: copy(input.content),
      content_text: input.content_text,
      status: "active",
      previous_status: null,
      is_favorite: false,
      trashed_at: null,
      created_at: createdAt,
      updated_at: createdAt,
    };
    notes.unshift(note);
    return copy(note);
  },

  async update(id, input: UpdateNoteInput) {
    const note = findNote(id);
    if (!note) return null;
    if (input.title !== undefined) note.title = input.title;
    if (input.content !== undefined) note.content = copy(input.content);
    if (input.content_text !== undefined)
      note.content_text = input.content_text;
    note.updated_at = timestamp();
    return copy(note);
  },

  async delete(id) {
    const index = notes.findIndex((note) => note.id === id);
    if (index === -1) return false;
    notes.splice(index, 1);
    for (let i = noteTags.length - 1; i >= 0; i -= 1) {
      if (noteTags[i].note_id === id) noteTags.splice(i, 1);
    }
    return true;
  },

  async toggleFavorite(id) {
    const note = findNote(id);
    if (!note) return null;
    note.is_favorite = !note.is_favorite;
    note.updated_at = timestamp();
    return copy(note);
  },

  async archive(id) {
    const note = findNote(id);
    if (!note || note.status !== "active") return null;
    note.previous_status = "active";
    note.status = "archive";
    note.updated_at = timestamp();
    return copy(note);
  },

  async unarchive(id) {
    const note = findNote(id);
    if (!note || note.status !== "archive") return null;
    note.status = note.previous_status ?? "active";
    note.previous_status = null;
    note.updated_at = timestamp();
    return copy(note);
  },

  async trash(id) {
    const note = findNote(id);
    if (!note) return null;
    if (note.status === "trash") return copy(note);
    note.previous_status = note.status;
    note.status = "trash";
    note.trashed_at = timestamp();
    note.updated_at = note.trashed_at;
    return copy(note);
  },

  async restore(id) {
    const note = findNote(id);
    if (!note || note.status !== "trash") return null;
    note.status = note.previous_status ?? "active";
    note.previous_status = null;
    note.trashed_at = null;
    note.updated_at = timestamp();
    return copy(note);
  },

  async getTagsByNote(noteId) {
    const tagIds = new Set(
      noteTags
        .filter((relation) => relation.note_id === noteId)
        .map((relation) => relation.tag_id),
    );
    return copy(tags.filter((tag) => tagIds.has(tag.id)));
  },

  async addTag(noteId, tagId) {
    if (!findNote(noteId) || !tags.some((tag) => tag.id === tagId)) return null;
    if (
      noteTags.some(
        (relation) => relation.note_id === noteId && relation.tag_id === tagId,
      )
    )
      return null;
    const relation: NoteTag = {
      note_id: noteId,
      tag_id: tagId,
      created_at: timestamp(),
    };
    noteTags.push(relation);
    return copy(relation);
  },

  async removeTag(noteId, tagId) {
    const index = noteTags.findIndex(
      (relation) => relation.note_id === noteId && relation.tag_id === tagId,
    );
    if (index === -1) return false;
    noteTags.splice(index, 1);
    return true;
  },
};
