"use client";

import { EmptyState } from "@/components/notes/empty-state";
import { NoteItem } from "@/components/notes/note-item";
import { SkeletonNotes } from "@/components/notes/skeleton-notes";
import { useShortcut } from "@/keyboard/use-shortcut";
import { useNoteStore } from "@/store/note";
import {
  SYSTEM_VIEWS,
  isSystemView,
  type SystemViewId,
} from "@/types/view.types";
import { Search, Tag as TagIcon } from "lucide-react";
import { useEffect } from "react";

const EMPTY_STATES: Record<
  SystemViewId,
  { title: string; description: string }
> = {
  all: {
    title: "Aún no tienes notas",
    description: "Crea tu primera nota para empezar.",
  },
  favorite: {
    title: "No hay notas favoritas",
    description: "Marca notas con la estrella para verlas aquí.",
  },
  archive: {
    title: "No hay notas archivadas",
    description: "Archiva notas para guardarlas sin eliminarlas.",
  },
  trash: {
    title: "La papelera está vacía",
    description: "Las notas que muevas aquí aparecerán en este lugar.",
  },
};

export function NoteList() {
  const currentView = useNoteStore((s) => s.currentView);
  const activeNote = useNoteStore((s) => s.currentActiveNote);
  const notes = useNoteStore((s) => s.notes);
  const searchQuery = useNoteStore((s) => s.searchQuery);
  const loadNotes = useNoteStore((s) => s.loadNotes);
  const createNote = useNoteStore((s) => s.createNote);
  const trashNote = useNoteStore((s) => s.trashNote);
  const toggleFavoriteNote = useNoteStore((s) => s.toggleFavoriteNote);
  const isSearching = useNoteStore((s) => s.actionStatus.searchNotes.pending);
  const isLoading = useNoteStore((s) => s.actionStatus.loadNotes.pending);
  const error = useNoteStore(
    (s) => s.actionStatus.loadNotes.error ?? s.actionStatus.searchNotes.error,
  );

  useShortcut("note.trash", () => {
    if (activeNote) {
      void trashNote(activeNote.id);
    }
  });

  useShortcut("note.favorite", () => {
    if (activeNote) {
      void toggleFavoriteNote(activeNote.id);
    }
  });

  useEffect(() => {
    void loadNotes(currentView);
  }, [currentView, loadNotes]);

  const systemView =
    currentView.kind === "system"
      ? SYSTEM_VIEWS.find((item) => item.id === currentView.id)
      : null;
  const showSkeleton = isLoading || isSearching;
  const isEmpty = notes.length === 0 && !showSkeleton && !error;
  const showSearchEmpty = isEmpty && searchQuery.length > 0;
  const showViewEmpty = isEmpty && !searchQuery;

  return (
    <section className="h-screen overflow-y-auto scrollbar-thumb-background-secondary">
      {showSkeleton && <SkeletonNotes />}
      {error && (
        <p role="alert" className="pb-2 text-sm text-danger">
          {error}
        </p>
      )}

      {showSearchEmpty && (
        <EmptyState
          icon={Search}
          title={`No se encontraron resultados para '${searchQuery}'`}
          description="Prueba con otra búsqueda."
        />
      )}

      {showViewEmpty && systemView && (
        <EmptyState
          icon={systemView.icon}
          title={EMPTY_STATES[systemView.id].title}
          description={EMPTY_STATES[systemView.id].description}
          action={
            isSystemView(currentView, "all")
              ? {
                  label: "Crear nota",
                  onPress: () => void createNote(),
                }
              : undefined
          }
        />
      )}

      {showViewEmpty && currentView.kind === "tag" && (
        <EmptyState
          icon={TagIcon}
          title="No hay notas con esta etiqueta"
          description="Añade esta etiqueta a una nota activa."
        />
      )}

      {!showSkeleton && notes.length > 0 && (
        <ul className="flex flex-col gap-2">
          {notes.map((note) => (
            <NoteItem key={note.id} note={note} />
          ))}
        </ul>
      )}
    </section>
  );
}
