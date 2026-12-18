import { appGateway } from "@/gateways";
import type {
  AppGateway,
  CreateNoteInput,
  CreateTagInput,
  UpdateNoteInput,
  UpdateProfileInput,
  UpdateTagInput,
} from "@/gateways/app.gateway";
import type { Note, UUID } from "@/types/note.types";
import { DEFAULT_NOTE_SORT, type NoteSort } from "@/types/note-sort.types";
import type { Tag } from "@/types/tag.types";
import type { Profile } from "@/types/user.types";
import {
  DEFAULT_NOTE_VIEW,
  isSameNoteView,
  isSystemView,
  type NoteView,
} from "@/types/view.types";
import { sortNotes } from "@/utils/sort-notes";
import { hasSameTagName } from "@/utils/tag-name";
import { create } from "zustand";

export const ACTION_KEYS = [
  "loadNotes",
  "loadTags",
  "searchNotes",
  "createNote",
  "updateNote",
  "deleteNote",
  "toggleFavoriteNote",
  "archiveNote",
  "unarchiveNote",
  "trashNote",
  "restoreNote",
  "clearTrash",
  "restoreTrash",
  "createTag",
  "updateTag",
  "deleteTag",
  "assignTag",
  "unassignTag",
  "loadProfile",
  "updateProfile",
  "login",
  "logout",
] as const;

export type ActionKey = (typeof ACTION_KEYS)[number];

export interface ActionStatus {
  pending: boolean;
  error: string | null;
}

export type ActionStatusMap = Record<ActionKey, ActionStatus>;

const createInitialActionStatus = (): ActionStatusMap =>
  Object.fromEntries(
    ACTION_KEYS.map((key) => [key, { pending: false, error: null }]),
  ) as ActionStatusMap;

interface NoteState {
  currentView: NoteView;
  currentActiveNote: Note | null;
  notes: Note[];
  tags: Tag[];
  tagIdsByNote: Record<UUID, UUID[]>;
  profile: Profile | null;
  sort: NoteSort;
  searchQuery: string;
  actionStatus: ActionStatusMap;
  setCurrentView: (view: NoteView) => void;
  setCurrentActiveNote: (note: Note) => void;
  setSort: (sort: NoteSort) => void;
  loadNotes: (view: NoteView) => Promise<void>;
  loadTags: () => Promise<void>;
  searchNotes: (query: string) => Promise<void>;
  createNote: (input?: CreateNoteInput) => Promise<Note | null>;
  updateNote: (id: UUID, input: UpdateNoteInput) => Promise<Note | null>;
  deleteNote: (id: UUID) => Promise<boolean>;
  toggleFavoriteNote: (id: UUID) => Promise<Note | null>;
  archiveNote: (id: UUID) => Promise<Note | null>;
  unarchiveNote: (id: UUID) => Promise<Note | null>;
  trashNote: (id: UUID) => Promise<Note | null>;
  restoreNote: (id: UUID) => Promise<Note | null>;
  clearTrash: () => Promise<boolean>;
  restoreTrash: () => Promise<boolean>;
  createTag: (input: CreateTagInput) => Promise<Tag | null>;
  updateTag: (id: UUID, input: UpdateTagInput) => Promise<boolean>;
  deleteTag: (id: UUID) => Promise<boolean>;
  assignTagToNote: (noteId: UUID, tagId: UUID) => Promise<boolean>;
  unassignTagFromNote: (noteId: UUID, tagId: UUID) => Promise<boolean>;
  loadProfile: () => Promise<void>;
  updateProfile: (input: UpdateProfileInput) => Promise<boolean>;
  login: (input: UpdateProfileInput) => Promise<boolean>;
  logout: () => Promise<boolean>;
}

const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : "Error inesperado";

const syncActiveNote = (notes: Note[], activeNote: Note | null): Note | null => {
  if (!activeNote) return null;
  return notes.find((note) => note.id === activeNote.id) ?? activeNote;
};

export function createNoteStore(gateway: AppGateway) {
  let notesRequestId = 0;

  return create<NoteState>()((set, get) => {
    const start = (key: ActionKey) =>
      set((state) => ({
        actionStatus: {
          ...state.actionStatus,
          [key]: { pending: true, error: null },
        },
      }));

    const succeed = (key: ActionKey) =>
      set((state) => ({
        actionStatus: {
          ...state.actionStatus,
          [key]: { pending: false, error: null },
        },
      }));

    const fail = (key: ActionKey, error: unknown) =>
      set((state) => ({
        actionStatus: {
          ...state.actionStatus,
          [key]: { pending: false, error: errorMessage(error) },
        },
      }));

    const getTagIdsByNote = async (notes: Note[]) => {
      const entries = await Promise.all(
        notes.map(async (note) => {
          const tags = await gateway.getTagsByNote(note.id);
          return [note.id, tags.map((tag) => tag.id)] as const;
        }),
      );
      return Object.fromEntries(entries);
    };

    return {
      currentView: DEFAULT_NOTE_VIEW,
      currentActiveNote: null,
      notes: [],
      tags: [],
      tagIdsByNote: {},
      profile: null,
      sort: DEFAULT_NOTE_SORT,
      searchQuery: "",
      actionStatus: createInitialActionStatus(),

      setCurrentView: (view) => set({ currentView: view, searchQuery: "" }),
      setCurrentActiveNote: (note) => set({ currentActiveNote: note }),
      setSort: (sort) =>
        set((state) => ({ sort, notes: sortNotes(state.notes, sort) })),

      loadNotes: async (view) => {
        const requestId = ++notesRequestId;
        succeed("searchNotes");
        start("loadNotes");

        try {
          const notes = await gateway.listNotes(view);
          const sortedNotes = sortNotes(notes, get().sort);
          const tagIdsByNote = await getTagIdsByNote(sortedNotes);

          if (requestId !== notesRequestId) return;

          if (!isSameNoteView(get().currentView, view)) {
            succeed("loadNotes");
            return;
          }

          set((state) => ({
            notes: sortedNotes,
            tagIdsByNote,
            searchQuery: "",
            currentActiveNote: syncActiveNote(
              sortedNotes,
              state.currentActiveNote,
            ),
          }));
          succeed("loadNotes");
        } catch (error) {
          if (requestId !== notesRequestId) return;
          fail("loadNotes", error);
        }
      },

      loadTags: async () => {
        start("loadTags");
        try {
          const tags = await gateway.listTags();
          set({ tags });
          succeed("loadTags");
        } catch (error) {
          fail("loadTags", error);
        }
      },

      searchNotes: async (query) => {
        const trimmedQuery = query.trim();
        const view = get().currentView;

        if (!trimmedQuery) {
          succeed("searchNotes");
          set({ searchQuery: "" });
          await get().loadNotes(view);
          return;
        }

        const requestId = ++notesRequestId;
        succeed("loadNotes");
        start("searchNotes");

        try {
          const notes = await gateway.searchNotes(trimmedQuery, view);
          const sortedNotes = sortNotes(notes, get().sort);
          const tagIdsByNote = await getTagIdsByNote(sortedNotes);

          if (requestId !== notesRequestId) return;

          set((state) => ({
            notes: sortedNotes,
            tagIdsByNote,
            searchQuery: trimmedQuery,
            currentActiveNote: syncActiveNote(
              sortedNotes,
              state.currentActiveNote,
            ),
          }));
          succeed("searchNotes");
        } catch (error) {
          if (requestId !== notesRequestId) return;
          fail("searchNotes", error);
        }
      },

      createNote: async (input) => {
        start("createNote");

        try {
          const note = await gateway.createNote(input);
          const view = get().currentView;
          const isAllView = isSystemView(view, "all");

          set((state) => ({
            notes: isAllView
              ? sortNotes([note, ...state.notes], state.sort)
              : state.notes,
            tagIdsByNote: { ...state.tagIdsByNote, [note.id]: [] },
            currentActiveNote: note,
          }));

          succeed("createNote");

          if (isAllView) {
            void get().loadNotes(view);
          }

          return note;
        } catch (error) {
          fail("createNote", error);
          return null;
        }
      },

      updateNote: async (id, input) => {
        start("updateNote");

        try {
          const updatedNote = await gateway.updateNote(id, input);
          if (!updatedNote) {
            succeed("updateNote");
            return null;
          }

          set((state) => ({
            notes: sortNotes(
              state.notes.map((note) => (note.id === id ? updatedNote : note)),
              state.sort,
            ),
            currentActiveNote:
              state.currentActiveNote?.id === id
                ? updatedNote
                : state.currentActiveNote,
          }));
          succeed("updateNote");
          return updatedNote;
        } catch (error) {
          fail("updateNote", error);
          return null;
        }
      },

      deleteNote: async (id) => {
        start("deleteNote");

        try {
          const deleted = await gateway.deleteNote(id);
          if (!deleted) {
            succeed("deleteNote");
            return false;
          }

          set((state) => ({
            notes: state.notes.filter((note) => note.id !== id),
            tagIdsByNote: Object.fromEntries(
              Object.entries(state.tagIdsByNote).filter(
                ([noteId]) => noteId !== id,
              ),
            ),
            currentActiveNote:
              state.currentActiveNote?.id === id
                ? null
                : state.currentActiveNote,
          }));
          succeed("deleteNote");
          return true;
        } catch (error) {
          fail("deleteNote", error);
          return false;
        }
      },

      toggleFavoriteNote: async (id) => {
        start("toggleFavoriteNote");

        try {
          const updatedNote = await gateway.toggleFavoriteNote(id);
          if (!updatedNote) {
            succeed("toggleFavoriteNote");
            return null;
          }

          const view = get().currentView;
          set((state) => ({
            notes: state.notes.map((note) =>
              note.id === id ? updatedNote : note,
            ),
            currentActiveNote:
              state.currentActiveNote?.id === id
                ? updatedNote
                : state.currentActiveNote,
          }));
          succeed("toggleFavoriteNote");
          void get().loadNotes(view);
          return updatedNote;
        } catch (error) {
          fail("toggleFavoriteNote", error);
          return null;
        }
      },

      archiveNote: async (id) => {
        start("archiveNote");

        try {
          const updatedNote = await gateway.archiveNote(id);
          if (!updatedNote) {
            succeed("archiveNote");
            return null;
          }

          const view = get().currentView;
          set((state) => ({
            notes: state.notes.map((note) =>
              note.id === id ? updatedNote : note,
            ),
            currentActiveNote:
              state.currentActiveNote?.id === id
                ? updatedNote
                : state.currentActiveNote,
          }));
          succeed("archiveNote");
          void get().loadNotes(view);
          return updatedNote;
        } catch (error) {
          fail("archiveNote", error);
          return null;
        }
      },

      unarchiveNote: async (id) => {
        start("unarchiveNote");

        try {
          const updatedNote = await gateway.unarchiveNote(id);
          if (!updatedNote) {
            succeed("unarchiveNote");
            return null;
          }

          const view = get().currentView;
          set((state) => ({
            notes: state.notes.map((note) =>
              note.id === id ? updatedNote : note,
            ),
            currentActiveNote:
              state.currentActiveNote?.id === id
                ? updatedNote
                : state.currentActiveNote,
          }));
          succeed("unarchiveNote");
          void get().loadNotes(view);
          return updatedNote;
        } catch (error) {
          fail("unarchiveNote", error);
          return null;
        }
      },

      trashNote: async (id) => {
        start("trashNote");

        try {
          const note = await gateway.trashNote(id);
          if (!note) {
            succeed("trashNote");
            return null;
          }

          const view = get().currentView;
          set((state) => ({
            notes: state.notes.filter((item) => item.id !== id),
            currentActiveNote:
              state.currentActiveNote?.id === id
                ? null
                : state.currentActiveNote,
          }));
          succeed("trashNote");
          void get().loadNotes(view);
          return note;
        } catch (error) {
          fail("trashNote", error);
          return null;
        }
      },

      restoreNote: async (id) => {
        start("restoreNote");

        try {
          const note = await gateway.restoreNote(id);
          if (!note) {
            succeed("restoreNote");
            return null;
          }

          const view = get().currentView;
          set((state) => ({
            notes: state.notes.filter((item) => item.id !== id),
            currentActiveNote:
              state.currentActiveNote?.id === id
                ? null
                : state.currentActiveNote,
          }));
          succeed("restoreNote");
          void get().loadNotes(view);
          return note;
        } catch (error) {
          fail("restoreNote", error);
          return null;
        }
      },

      clearTrash: async () => {
        const ids = get()
          .notes.filter((note) => note.status === "trash")
          .map((note) => note.id);

        if (ids.length === 0) return true;

        start("clearTrash");

        try {
          const results = await Promise.all(
            ids.map((id) => gateway.deleteNote(id)),
          );

          if (!results.every(Boolean)) {
            fail("clearTrash", new Error("No se pudieron eliminar todas las notas"));
            return false;
          }

          set((state) => ({
            notes: state.notes.filter((note) => !ids.includes(note.id)),
            tagIdsByNote: Object.fromEntries(
              Object.entries(state.tagIdsByNote).filter(
                ([noteId]) => !ids.includes(noteId),
              ),
            ),
            currentActiveNote:
              state.currentActiveNote && ids.includes(state.currentActiveNote.id)
                ? null
                : state.currentActiveNote,
          }));
          succeed("clearTrash");
          return true;
        } catch (error) {
          fail("clearTrash", error);
          return false;
        }
      },

      restoreTrash: async () => {
        const ids = get()
          .notes.filter((note) => note.status === "trash")
          .map((note) => note.id);

        if (ids.length === 0) return true;

        start("restoreTrash");

        try {
          const results = await Promise.all(
            ids.map((id) => gateway.restoreNote(id)),
          );

          if (results.some((note) => !note)) {
            fail("restoreTrash", new Error("No se pudieron restaurar todas las notas"));
            return false;
          }

          const view = get().currentView;
          set((state) => ({
            notes: state.notes.filter((note) => !ids.includes(note.id)),
            currentActiveNote:
              state.currentActiveNote && ids.includes(state.currentActiveNote.id)
                ? null
                : state.currentActiveNote,
          }));
          succeed("restoreTrash");
          void get().loadNotes(view);
          return true;
        } catch (error) {
          fail("restoreTrash", error);
          return false;
        }
      },

      createTag: async (input) => {
        const name = input.name.trim();
        if (!name) {
          fail("createTag", new Error("El nombre es obligatorio"));
          return null;
        }

        if (get().tags.some((tag) => hasSameTagName(tag.name, name))) {
          fail("createTag", new Error("Ya existe una etiqueta con ese nombre"));
          return null;
        }

        start("createTag");
        try {
          const created = await gateway.createTag({ ...input, name });
          set((state) => ({ tags: [...state.tags, created] }));
          succeed("createTag");
          return created;
        } catch (error) {
          fail("createTag", error);
          return null;
        }
      },

      updateTag: async (id, input) => {
        const name = input.name?.trim();
        if (name !== undefined && !name) {
          fail("updateTag", new Error("El nombre es obligatorio"));
          return false;
        }

        if (
          name &&
          get().tags.some(
            (tag) => tag.id !== id && hasSameTagName(tag.name, name),
          )
        ) {
          fail("updateTag", new Error("Ya existe una etiqueta con ese nombre"));
          return false;
        }

        start("updateTag");
        try {
          const updated = await gateway.updateTag(id, {
            ...input,
            ...(name !== undefined ? { name } : {}),
          });
          if (!updated) {
            succeed("updateTag");
            return false;
          }
          set((state) => ({
            tags: state.tags.map((tag) => (tag.id === id ? updated : tag)),
          }));
          succeed("updateTag");
          return true;
        } catch (error) {
          fail("updateTag", error);
          return false;
        }
      },

      deleteTag: async (id) => {
        start("deleteTag");
        try {
          const deleted = await gateway.deleteTag(id);
          if (!deleted) {
            succeed("deleteTag");
            return false;
          }
          set((state) => {
            const nextView =
              state.currentView.kind === "tag" && state.currentView.id === id
                ? DEFAULT_NOTE_VIEW
                : state.currentView;

            return {
              tags: state.tags.filter((tag) => tag.id !== id),
              tagIdsByNote: Object.fromEntries(
                Object.entries(state.tagIdsByNote).map(([noteId, tagIds]) => [
                  noteId,
                  tagIds.filter((tagId) => tagId !== id),
                ]),
              ),
              currentView: nextView,
            };
          });
          succeed("deleteTag");
          return true;
        } catch (error) {
          fail("deleteTag", error);
          return false;
        }
      },

      assignTagToNote: async (noteId, tagId) => {
        start("assignTag");
        try {
          const tags = await gateway.assignTag(noteId, tagId);
          if (!tags) {
            fail("assignTag", new Error("No se pudo asignar la etiqueta"));
            return false;
          }

          set((state) => ({
            tagIdsByNote: {
              ...state.tagIdsByNote,
              [noteId]: tags.map((tag) => tag.id),
            },
          }));
          succeed("assignTag");
          return true;
        } catch (error) {
          fail("assignTag", error);
          return false;
        }
      },

      unassignTagFromNote: async (noteId, tagId) => {
        start("unassignTag");
        try {
          const tags = await gateway.unassignTag(noteId, tagId);

          set((state) => ({
            tagIdsByNote: {
              ...state.tagIdsByNote,
              [noteId]: tags.map((tag) => tag.id),
            },
          }));
          succeed("unassignTag");
          return true;
        } catch (error) {
          fail("unassignTag", error);
          return false;
        }
      },

      loadProfile: async () => {
        start("loadProfile");
        try {
          const profile = await gateway.getProfile();
          set({ profile });
          succeed("loadProfile");
        } catch (error) {
          fail("loadProfile", error);
        }
      },

      updateProfile: async (input) => {
        start("updateProfile");
        try {
          const profile = await gateway.updateProfile(input);
          set({ profile });
          succeed("updateProfile");
          return true;
        } catch (error) {
          fail("updateProfile", error);
          return false;
        }
      },

      login: async (input) => {
        start("login");
        try {
          const profile = await gateway.login(input);
          set({ profile });
          succeed("login");
          return true;
        } catch (error) {
          fail("login", error);
          return false;
        }
      },

      logout: async () => {
        start("logout");
        try {
          await gateway.logout();
          set({ profile: null });
          succeed("logout");
          return true;
        } catch (error) {
          fail("logout", error);
          return false;
        }
      },
    };
  });
}

export const useNoteStore = createNoteStore(appGateway);
