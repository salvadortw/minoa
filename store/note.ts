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
import { noteMatchesView } from "@/utils/note-view";
import {
  failOptimisticToast,
  finishOptimisticToast,
  startOptimisticToast,
  type OptimisticToastSuccess,
} from "@/utils/optimistic-toast";
import { sortNotes } from "@/utils/sort-notes";
import { hasSameTagName, normalizeTagName } from "@/utils/tag-name";
import { toast, type ButtonProps } from "@heroui/react";
import { Undo2 } from "lucide-react";
import { createElement } from "react";
import { create } from "zustand";
import { DEFAULT_NOTE_TITLE } from "@/services/notes.service";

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
  "signIn",
  "signUp",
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
    ACTION_KEYS.map((key) => [
      key,
      { pending: key === "loadNotes", error: null },
    ]),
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
  mobilePane: "notes" | "editor";
  mobileDrawerOpen: boolean;
  actionStatus: ActionStatusMap;
  setCurrentView: (view: NoteView) => void;
  setCurrentActiveNote: (note: Note) => void;
  setMobilePane: (pane: "notes" | "editor") => void;
  setMobileDrawerOpen: (open: boolean) => void;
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
  restoreNote: (
    id: UUID,
    options?: { silent?: boolean },
  ) => Promise<Note | null>;
  clearTrash: () => Promise<boolean>;
  restoreTrash: () => Promise<boolean>;
  createTag: (input: CreateTagInput) => Promise<Tag | null>;
  createTagAndAssign: (noteId: UUID, input: CreateTagInput) => Promise<boolean>;
  updateTag: (id: UUID, input: UpdateTagInput) => Promise<boolean>;
  deleteTag: (id: UUID) => Promise<boolean>;
  assignTagToNote: (noteId: UUID, tagId: UUID) => Promise<boolean>;
  unassignTagFromNote: (noteId: UUID, tagId: UUID) => Promise<boolean>;
  loadProfile: () => Promise<void>;
  updateProfile: (input: UpdateProfileInput) => Promise<boolean>;
  signIn: (input: { email: string; password: string }) => Promise<boolean>;
  signUp: (input: {
    username: string;
    email: string;
    password: string;
  }) => Promise<boolean>;
  logout: () => Promise<boolean>;
}

const EMPTY_TAG_IDS: UUID[] = [];

const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : "Error inesperado";

const syncActiveNote = (
  notes: Note[],
  activeNote: Note | null,
): Note | null => {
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

    const inFlight = new Set<string>();

    const remapTempTag = (tempId: UUID, created: Tag) =>
      set((state) => ({
        tags: state.tags.map((tag) => (tag.id === tempId ? created : tag)),
        tagIdsByNote: Object.fromEntries(
          Object.entries(state.tagIdsByNote).map(([noteId, tagIds]) => [
            noteId,
            tagIds.map((tagId) => (tagId === tempId ? created.id : tagId)),
          ]),
        ),
        currentView:
          state.currentView.kind === "tag" && state.currentView.id === tempId
            ? { kind: "tag", id: created.id }
            : state.currentView,
      }));

    const removeTempTag = (tempId: UUID) =>
      set((state) => ({
        tags: state.tags.filter((tag) => tag.id !== tempId),
        tagIdsByNote: Object.fromEntries(
          Object.entries(state.tagIdsByNote).map(([noteId, tagIds]) => [
            noteId,
            tagIds.filter((tagId) => tagId !== tempId),
          ]),
        ),
        currentView:
          state.currentView.kind === "tag" && state.currentView.id === tempId
            ? DEFAULT_NOTE_VIEW
            : state.currentView,
      }));

    interface RunOptimisticConfig<T> {
      key: ActionKey;
      entityKey: string;
      pendingMessage: string;
      successMessage: OptimisticToastSuccess;
      errorMessage: string;
      apply: () => void;
      request: () => Promise<T>;
      commit: (result: T) => void;
      rollback: () => void;
      isEmpty?: (result: T) => boolean;
      silent?: boolean;
    }

    const runOptimistic = async <T>({
      key,
      entityKey,
      pendingMessage,
      successMessage,
      errorMessage,
      apply,
      request,
      commit,
      rollback,
      isEmpty,
      silent,
    }: RunOptimisticConfig<T>): Promise<T | null> => {
      const guardKey = `${key}:${entityKey}`;
      if (inFlight.has(guardKey)) return null;
      inFlight.add(guardKey);
      start(key);
      const toastKey = silent ? "" : startOptimisticToast(pendingMessage);
      apply();

      try {
        const result = await request();
        const empty = isEmpty
          ? isEmpty(result)
          : result == null || result === false;

        if (empty) {
          rollback();
          fail(key, errorMessage);
          if (!silent) failOptimisticToast(toastKey, errorMessage);
          return null;
        }

        commit(result);
        succeed(key);
        if (!silent) finishOptimisticToast(toastKey, successMessage);
        return result;
      } catch {
        rollback();
        fail(key, errorMessage);
        if (!silent) failOptimisticToast(toastKey, errorMessage);
        return null;
      } finally {
        inFlight.delete(guardKey);
      }
    };

    interface NoteOptimisticSnapshot {
      id: UUID;
      previousNote: Note | null;
      optimisticNote: Note;
      optimisticInNotes: boolean;
      previousIndex: number;
      previousActiveNote: Note | null;
      activeCleared: boolean;
    }

    const applyNoteSnapshot = (snapshot: NoteOptimisticSnapshot) => {
      set((state) => {
        const notes = [...state.notes];
        if (snapshot.optimisticInNotes) {
          const index = notes.findIndex((note) => note.id === snapshot.id);
          if (index === -1) {
            notes.splice(
              Math.min(Math.max(snapshot.previousIndex, 0), notes.length),
              0,
              snapshot.optimisticNote,
            );
          } else {
            notes[index] = snapshot.optimisticNote;
          }

          return {
            notes: sortNotes(notes, state.sort),
            currentActiveNote:
              snapshot.previousActiveNote &&
              state.currentActiveNote?.id === snapshot.id
                ? snapshot.optimisticNote
                : state.currentActiveNote,
          };
        }

        const index = notes.findIndex((note) => note.id === snapshot.id);
        if (index !== -1) notes.splice(index, 1);

        return {
          notes,
          currentActiveNote:
            snapshot.activeCleared &&
            state.currentActiveNote?.id === snapshot.id
              ? null
              : state.currentActiveNote,
        };
      });
    };

    const rollbackNoteSnapshot = (snapshot: NoteOptimisticSnapshot) => {
      set((state) => {
        const current = state.notes.find((note) => note.id === snapshot.id) ?? null;
        const expected = snapshot.optimisticInNotes
          ? snapshot.optimisticNote
          : null;
        if (current !== expected) return state;

        const notes = [...state.notes];
        const index = notes.findIndex((note) => note.id === snapshot.id);
        if (snapshot.previousNote) {
          if (index === -1) {
            notes.splice(
              Math.min(Math.max(snapshot.previousIndex, 0), notes.length),
              0,
              snapshot.previousNote,
            );
          } else {
            notes[index] = snapshot.previousNote;
          }
        } else if (index !== -1) {
          notes.splice(index, 1);
        }

        const activeAffected = snapshot.previousActiveNote?.id === snapshot.id;
        const activeMatches = snapshot.activeCleared
          ? state.currentActiveNote === null
          : state.currentActiveNote === snapshot.optimisticNote;

        return {
          notes: sortNotes(notes, state.sort),
          currentActiveNote:
            activeAffected && activeMatches
              ? snapshot.previousActiveNote
              : state.currentActiveNote,
        };
      });
    };

    const commitNoteSnapshot = (
      snapshot: NoteOptimisticSnapshot,
      note: Note,
    ) => {
      set((state) => {
        const notes = [...state.notes];
        const index = notes.findIndex((item) => item.id === snapshot.id);
        const shouldShow = noteMatchesView(
          note,
          state.currentView,
          state.tagIdsByNote[note.id] ?? EMPTY_TAG_IDS,
        );

        if (shouldShow) {
          if (index === -1) {
            notes.splice(
              Math.min(Math.max(snapshot.previousIndex, 0), notes.length),
              0,
              note,
            );
          } else {
            notes[index] = note;
          }
        } else if (index !== -1) {
          notes.splice(index, 1);
        }

        return {
          notes: sortNotes(notes, state.sort),
          currentActiveNote:
            snapshot.previousActiveNote &&
            state.currentActiveNote?.id === snapshot.id
              ? snapshot.activeCleared
                ? null
                : note
              : state.currentActiveNote,
        };
      });
    };

    interface RunNoteStatusConfig {
      key: ActionKey;
      id: UUID;
      request: () => Promise<Note | null>;
      patch: (previous: Note) => Partial<Note>;
      pendingMessage: string;
      successMessage: OptimisticToastSuccess;
      errorMessage: string;
      clearActive?: boolean;
      forceRemove?: boolean;
      silent?: boolean;
    }

    const runNoteStatusAction = async ({
      key,
      id,
      request,
      patch,
      pendingMessage,
      successMessage,
      errorMessage,
      clearActive,
      forceRemove,
      silent,
    }: RunNoteStatusConfig): Promise<Note | null> => {
      if (inFlight.has(`${key}:${id}`)) return null;

      const state = get();
      let previousNote =
        state.notes.find((note) => note.id === id) ??
        (state.currentActiveNote?.id === id ? state.currentActiveNote : null);

      if (!previousNote) {
        try {
          previousNote = await gateway.getNoteById(id);
        } catch {
          previousNote = null;
        }
      }

      if (!previousNote) {
        const message = "No se encontró la nota";
        fail(key, message);
        if (!silent) toast.danger(message);
        return null;
      }

      const optimisticNote: Note = {
        ...previousNote,
        ...patch(previousNote),
        updated_at: new Date().toISOString(),
      };
      const freshState = get();
      const previousIndex = freshState.notes.findIndex((note) => note.id === id);
      const previousActiveNote =
        freshState.currentActiveNote?.id === id
          ? freshState.currentActiveNote
          : null;
      const optimisticInNotes =
        !forceRemove &&
        noteMatchesView(
          optimisticNote,
          freshState.currentView,
          freshState.tagIdsByNote[id] ?? EMPTY_TAG_IDS,
        );

      const snapshot: NoteOptimisticSnapshot = {
        id,
        previousNote,
        optimisticNote,
        optimisticInNotes,
        previousIndex,
        previousActiveNote,
        activeCleared: Boolean(clearActive),
      };

      return runOptimistic<Note | null>({
        key,
        entityKey: id,
        pendingMessage,
        successMessage,
        errorMessage,
        apply: () => applyNoteSnapshot(snapshot),
        request,
        commit: (note) => {
          if (note) commitNoteSnapshot(snapshot, note);
        },
        rollback: () => rollbackNoteSnapshot(snapshot),
        silent,
      });
    };

    const undoTrashSuccess = (noteId: UUID, toastKey: string) => {
      const actionProps: ButtonProps = {
        variant: "ghost",
        size: "sm",
        isIconOnly: true,
        "aria-label": "Deshacer",
        children: createElement(Undo2, { className: "size-4" }),
        onPress: async () => {
          toast.close(toastKey);
          const restored = await get().restoreNote(noteId, { silent: true });
          if (restored) {
            toast.success("Nota restaurada");
            return;
          }
          toast.danger("No se pudo restaurar la nota");
        },
      };

      return {
        message: "Nota movida a la papelera",
        timeout: 6000,
        actionProps,
      };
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
      mobilePane: "notes",
      mobileDrawerOpen: false,
      actionStatus: createInitialActionStatus(),

      setCurrentView: (view) =>
        set((state) => ({
          currentView: view,
          searchQuery: "",
          mobilePane: "notes",
          mobileDrawerOpen: false,
          actionStatus: {
            ...state.actionStatus,
            loadNotes: { pending: true, error: null },
          },
        })),
      setCurrentActiveNote: (note) =>
        set({ currentActiveNote: note, mobilePane: "editor" }),
      setMobilePane: (mobilePane) => set({ mobilePane }),
      setMobileDrawerOpen: (mobileDrawerOpen) => set({ mobileDrawerOpen }),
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
        const state = get();
        const isAllView = isSystemView(state.currentView, "all");
        const now = new Date().toISOString();
        const tempId = crypto.randomUUID();
        const previousActiveNote = state.currentActiveNote;
        const previousMobilePane = state.mobilePane;

        const optimisticNote: Note = {
          id: tempId,
          user_id: state.profile?.id ?? "",
          title: DEFAULT_NOTE_TITLE,
          content: {
            type: "doc",
            content: [
              {
                type: "paragraph",
              },
            ],
          },
          content_text: "",
          status: "active",
          previous_status: null,
          is_favorite: false,
          trashed_at: null,
          created_at: now,
          updated_at: now,
        };

        return runOptimistic<Note>({
          key: "createNote",
          entityKey: "new",
          pendingMessage: "Creando nota...",
          successMessage: "Nota creada",
          errorMessage: "No se pudo crear la nota",
          apply: () =>
            set((current) => ({
              notes: isAllView
                ? sortNotes([optimisticNote, ...current.notes], current.sort)
                : current.notes,
              tagIdsByNote: { ...current.tagIdsByNote, [tempId]: [] },
              currentActiveNote: optimisticNote,
              mobilePane: "editor",
            })),
          request: () => gateway.createNote(input),
          commit: (note) =>
            set((current) => ({
              notes: isAllView
                ? sortNotes(
                    current.notes.map((item) =>
                      item.id === tempId ? note : item,
                    ),
                    current.sort,
                  )
                : current.notes,
              tagIdsByNote: {
                ...Object.fromEntries(
                  Object.entries(current.tagIdsByNote).filter(
                    ([noteId]) => noteId !== tempId,
                  ),
                ),
                [note.id]: current.tagIdsByNote[tempId] ?? [],
              },
              currentActiveNote:
                current.currentActiveNote?.id === tempId
                  ? note
                  : current.currentActiveNote,
            })),
          rollback: () =>
            set((current) => {
              const tagIdsByNote = { ...current.tagIdsByNote };
              delete tagIdsByNote[tempId];

              return {
                notes: isAllView
                  ? current.notes.filter((item) => item.id !== tempId)
                  : current.notes,
                tagIdsByNote,
                currentActiveNote:
                  current.currentActiveNote === optimisticNote
                    ? previousActiveNote
                    : current.currentActiveNote,
                mobilePane: previousMobilePane,
              };
            }),
        });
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

      toggleFavoriteNote: (id) =>
        runNoteStatusAction({
          key: "toggleFavoriteNote",
          id,
          request: () => gateway.toggleFavoriteNote(id),
          patch: (previous) => ({ is_favorite: !previous.is_favorite }),
          pendingMessage: "Actualizando favorita...",
          successMessage: "Favorita actualizada",
          errorMessage: "No se pudo actualizar la favorita",
        }),

      archiveNote: (id) =>
        runNoteStatusAction({
          key: "archiveNote",
          id,
          request: () => gateway.archiveNote(id),
          patch: () => ({ status: "archive", previous_status: "active" }),
          pendingMessage: "Archivando nota...",
          successMessage: "Nota archivada",
          errorMessage: "No se pudo archivar la nota",
        }),

      unarchiveNote: (id) =>
        runNoteStatusAction({
          key: "unarchiveNote",
          id,
          request: () => gateway.unarchiveNote(id),
          patch: (previous) => ({
            status: previous.previous_status ?? "active",
            previous_status: null,
          }),
          pendingMessage: "Desarchivando nota...",
          successMessage: "Nota desarchivada",
          errorMessage: "No se pudo desarchivar la nota",
        }),

      trashNote: (id) =>
        runNoteStatusAction({
          key: "trashNote",
          id,
          request: () => gateway.trashNote(id),
          patch: (previous) => ({
            status: "trash",
            previous_status:
              previous.status === "trash"
                ? previous.previous_status
                : previous.status,
            trashed_at: new Date().toISOString(),
          }),
          pendingMessage: "Moviendo nota a la papelera...",
          successMessage: (toastKey) => undoTrashSuccess(id, toastKey),
          errorMessage: "No se pudo mover la nota a la papelera",
          clearActive: true,
          forceRemove: true,
        }),

      restoreNote: (id, options) =>
        runNoteStatusAction({
          key: "restoreNote",
          id,
          request: () => gateway.restoreNote(id),
          patch: (previous) => ({
            status: previous.previous_status ?? "active",
            previous_status: null,
            trashed_at: null,
          }),
          pendingMessage: "Restaurando nota...",
          successMessage: "Nota restaurada",
          errorMessage: "No se pudo restaurar la nota",
          clearActive: true,
          silent: options?.silent,
        }),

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
            fail(
              "clearTrash",
              new Error("No se pudieron eliminar todas las notas"),
            );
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
              state.currentActiveNote &&
              ids.includes(state.currentActiveNote.id)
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
            fail(
              "restoreTrash",
              new Error("No se pudieron restaurar todas las notas"),
            );
            return false;
          }

          const view = get().currentView;
          set((state) => ({
            notes: state.notes.filter((note) => !ids.includes(note.id)),
            currentActiveNote:
              state.currentActiveNote &&
              ids.includes(state.currentActiveNote.id)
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
          fail("createTag", "El nombre es obligatorio");
          toast.danger("El nombre es obligatorio");
          return null;
        }

        if (get().tags.some((tag) => hasSameTagName(tag.name, name))) {
          const message = "Ya existe una etiqueta con ese nombre";
          fail("createTag", message);
          toast.danger(message);
          return null;
        }

        const tempId = crypto.randomUUID();
        const now = new Date().toISOString();
        const optimisticTag: Tag = {
          id: tempId,
          user_id: get().profile?.id ?? "",
          name,
          color: input.color,
          created_at: now,
          updated_at: now,
        };

        const created = await runOptimistic<Tag>({
          key: "createTag",
          entityKey: `create:${normalizeTagName(name)}`,
          pendingMessage: "Creando etiqueta...",
          successMessage: "Etiqueta creada",
          errorMessage: "No se pudo crear la etiqueta",
          apply: () =>
            set((state) => ({ tags: [...state.tags, optimisticTag] })),
          request: () => gateway.createTag({ ...input, name }),
          commit: (tag) => remapTempTag(tempId, tag),
          rollback: () => removeTempTag(tempId),
        });

        return created;
      },

      createTagAndAssign: async (noteId, input) => {
        const name = input.name.trim();
        if (!name) {
          fail("createTag", "El nombre es obligatorio");
          toast.danger("El nombre es obligatorio");
          return false;
        }

        if (get().tags.some((tag) => hasSameTagName(tag.name, name))) {
          const message = "Ya existe una etiqueta con ese nombre";
          fail("createTag", message);
          toast.danger(message);
          return false;
        }

        const guardKey = `createTag:create-and-assign:${noteId}:${normalizeTagName(name)}`;
        if (inFlight.has(guardKey)) return false;
        inFlight.add(guardKey);

        const tempId = crypto.randomUUID();
        const now = new Date().toISOString();
        const optimisticTag: Tag = {
          id: tempId,
          user_id: get().profile?.id ?? "",
          name,
          color: input.color,
          created_at: now,
          updated_at: now,
        };
        const previousTagIds = get().tagIdsByNote[noteId] ?? [];
        const optimisticTagIds = [...previousTagIds, tempId];

        start("createTag");
        const toastKey = startOptimisticToast("Creando y agregando etiqueta...");
        set((state) => ({
          tags: [...state.tags, optimisticTag],
          tagIdsByNote: { ...state.tagIdsByNote, [noteId]: optimisticTagIds },
        }));

        try {
          const created = await gateway.createTag({ ...input, name });
          remapTempTag(tempId, created);

          try {
            const tags = await gateway.assignTag(noteId, created.id);
            if (!tags) throw new Error("No se pudo asignar la etiqueta");

            set((state) => ({
              tagIdsByNote: {
                ...state.tagIdsByNote,
                [noteId]: tags.map((tag) => tag.id),
              },
            }));
            succeed("createTag");
            finishOptimisticToast(toastKey, "Etiqueta creada y agregada");
            return true;
          } catch {
            set((state) => {
              const currentIds = state.tagIdsByNote[noteId] ?? [];
              if (!currentIds.includes(created.id)) return state;
              return {
                tagIdsByNote: {
                  ...state.tagIdsByNote,
                  [noteId]: currentIds.filter((tagId) => tagId !== created.id),
                },
              };
            });
            const message =
              "La etiqueta se creó, pero no se pudo agregar a la nota";
            succeed("createTag");
            fail("assignTag", message);
            failOptimisticToast(toastKey, message);
            return false;
          }
        } catch {
          removeTempTag(tempId);
          fail("createTag", "No se pudo crear la etiqueta");
          failOptimisticToast(toastKey, "No se pudo crear la etiqueta");
          return false;
        } finally {
          inFlight.delete(guardKey);
        }
      },

      updateTag: async (id, input) => {
        const name = input.name?.trim();
        if (name !== undefined && !name) {
          fail("updateTag", "El nombre es obligatorio");
          toast.danger("El nombre es obligatorio");
          return false;
        }

        if (
          name &&
          get().tags.some(
            (tag) => tag.id !== id && hasSameTagName(tag.name, name),
          )
        ) {
          const message = "Ya existe una etiqueta con ese nombre";
          fail("updateTag", message);
          toast.danger(message);
          return false;
        }

        const previousTag = get().tags.find((tag) => tag.id === id);
        if (!previousTag) {
          const message = "No se encontró la etiqueta";
          fail("updateTag", message);
          toast.danger(message);
          return false;
        }

        const optimisticTag: Tag = {
          ...previousTag,
          ...(name !== undefined ? { name } : {}),
          ...(input.color !== undefined ? { color: input.color } : {}),
          updated_at: new Date().toISOString(),
        };
        const updated = await runOptimistic<Tag | null>({
          key: "updateTag",
          entityKey: id,
          pendingMessage: "Guardando etiqueta...",
          successMessage: "Etiqueta actualizada",
          errorMessage: "No se pudo guardar la etiqueta",
          apply: () =>
            set((state) => ({
              tags: state.tags.map((tag) =>
                tag.id === id ? optimisticTag : tag,
              ),
            })),
          request: () =>
            gateway.updateTag(id, {
              ...input,
              ...(name !== undefined ? { name } : {}),
            }),
          isEmpty: (result) => result === null,
          commit: (result) => {
            if (!result) return;
            set((state) => ({
              tags: state.tags.map((tag) => (tag.id === id ? result : tag)),
            }));
          },
          rollback: () =>
            set((state) => ({
              tags: state.tags.map((tag) =>
                tag === optimisticTag ? previousTag : tag,
              ),
            })),
        });

        return updated !== null;
      },

      deleteTag: async (id) => {
        const state = get();
        const previousTag = state.tags.find((tag) => tag.id === id);
        if (!previousTag) {
          const message = "No se encontró la etiqueta";
          fail("deleteTag", message);
          toast.danger(message);
          return false;
        }

        const previousIndex = state.tags.findIndex((tag) => tag.id === id);
        const previousView = state.currentView;
        const affectedTagIds = Object.fromEntries(
          Object.entries(state.tagIdsByNote).filter(([, tagIds]) =>
            tagIds.includes(id),
          ),
        );
        const optimisticTagIds = Object.fromEntries(
          Object.entries(state.tagIdsByNote).map(([noteId, tagIds]) => [
            noteId,
            tagIds.filter((tagId) => tagId !== id),
          ]),
        );

        const deleted = await runOptimistic<boolean>({
          key: "deleteTag",
          entityKey: id,
          pendingMessage: "Eliminando etiqueta...",
          successMessage: "Etiqueta eliminada",
          errorMessage: "No se pudo eliminar la etiqueta",
          apply: () =>
            set((current) => {
              const viewChanged =
                current.currentView.kind === "tag" &&
                current.currentView.id === id;
              return {
                tags: current.tags.filter((tag) => tag.id !== id),
                tagIdsByNote: optimisticTagIds,
                currentView: viewChanged
                  ? DEFAULT_NOTE_VIEW
                  : current.currentView,
                actionStatus: viewChanged
                  ? {
                      ...current.actionStatus,
                      loadNotes: { pending: true, error: null },
                    }
                  : current.actionStatus,
              };
            }),
          request: () => gateway.deleteTag(id),
          commit: () => {},
          rollback: () =>
            set((current) => {
              const tags = current.tags.some((tag) => tag.id === id)
                ? current.tags
                : [
                    ...current.tags.slice(0, previousIndex),
                    previousTag,
                    ...current.tags.slice(previousIndex),
                  ];

              const tagIdsByNote = { ...current.tagIdsByNote };
              for (const [noteId, previousIds] of Object.entries(
                affectedTagIds,
              )) {
                const currentIds = tagIdsByNote[noteId];
                if (!currentIds || currentIds.includes(id)) continue;
                const nextIds = [...currentIds];
                nextIds.splice(
                  Math.min(previousIds.indexOf(id), nextIds.length),
                  0,
                  id,
                );
                tagIdsByNote[noteId] = nextIds;
              }

              const viewRestored =
                isSameNoteView(current.currentView, DEFAULT_NOTE_VIEW) &&
                previousView.kind === "tag" &&
                previousView.id === id;

              return {
                tags,
                tagIdsByNote,
                currentView: viewRestored ? previousView : current.currentView,
                actionStatus: viewRestored
                  ? {
                      ...current.actionStatus,
                      loadNotes: { pending: true, error: null },
                    }
                  : current.actionStatus,
              };
            }),
        });

        return deleted === true;
      },

      assignTagToNote: async (noteId, tagId) => {
        const previousTagIds = get().tagIdsByNote[noteId] ?? [];
        const optimisticTagIds = [...previousTagIds, tagId];

        const tags = await runOptimistic<Tag[] | null>({
          key: "assignTag",
          entityKey: `${noteId}:${tagId}`,
          pendingMessage: "Agregando etiqueta...",
          successMessage: "Etiqueta agregada",
          errorMessage: "No se pudo agregar la etiqueta",
          apply: () =>
            set((state) => ({
              tagIdsByNote: {
                ...state.tagIdsByNote,
                [noteId]: optimisticTagIds,
              },
            })),
          request: () => gateway.assignTag(noteId, tagId),
          isEmpty: (result) => result === null,
          commit: (result) => {
            if (!result) return;
            set((state) => ({
              tagIdsByNote: {
                ...state.tagIdsByNote,
                [noteId]: result.map((tag) => tag.id),
              },
            }));
          },
          rollback: () =>
            set((state) =>
              state.tagIdsByNote[noteId] === optimisticTagIds
                ? {
                    tagIdsByNote: {
                      ...state.tagIdsByNote,
                      [noteId]: previousTagIds,
                    },
                  }
                : state,
            ),
        });

        return tags !== null;
      },

      unassignTagFromNote: async (noteId, tagId) => {
        const previousTagIds = get().tagIdsByNote[noteId] ?? [];
        const optimisticTagIds = previousTagIds.filter((id) => id !== tagId);

        const tags = await runOptimistic<Tag[]>({
          key: "unassignTag",
          entityKey: `${noteId}:${tagId}`,
          pendingMessage: "Quitando etiqueta...",
          successMessage: "Etiqueta quitada",
          errorMessage: "No se pudo quitar la etiqueta",
          apply: () =>
            set((state) => ({
              tagIdsByNote: {
                ...state.tagIdsByNote,
                [noteId]: optimisticTagIds,
              },
            })),
          request: () => gateway.unassignTag(noteId, tagId),
          commit: (result) =>
            set((state) => ({
              tagIdsByNote: {
                ...state.tagIdsByNote,
                [noteId]: result.map((tag) => tag.id),
              },
            })),
          rollback: () =>
            set((state) =>
              state.tagIdsByNote[noteId] === optimisticTagIds
                ? {
                    tagIdsByNote: {
                      ...state.tagIdsByNote,
                      [noteId]: previousTagIds,
                    },
                  }
                : state,
            ),
        });

        return tags !== null;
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

      signIn: async (input) => {
        start("signIn");
        try {
          const profile = await gateway.signIn(input);
          set({ profile });
          succeed("signIn");
          return true;
        } catch (error) {
          fail("signIn", error);
          return false;
        }
      },

      signUp: async (input) => {
        start("signUp");
        try {
          const profile = await gateway.signUp(input);
          set({ profile });
          succeed("signUp");
          return true;
        } catch (error) {
          fail("signUp", error);
          return false;
        }
      },

      logout: async () => {
        start("logout");
        try {
          await gateway.logout();
          set({
            profile: null,
            notes: [],
            tags: [],
            tagIdsByNote: {},
            currentActiveNote: null,
            searchQuery: "",
          });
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
