"use client";

import { ClearTrashModal } from "@/components/notes/clear-trash-modal";
import { NoteSortDropdown } from "@/components/notes/note-sort-dropdown";
import { useShortcut } from "@/keyboard/use-shortcut";
import { useNoteStore } from "@/store/note";
import { SYSTEM_VIEWS, isSystemView } from "@/types/view.types";
import { Button, toast } from "@heroui/react";
import { Pencil, RotateCcw, Shredder } from "lucide-react";
import { useState } from "react";

export function ViewHeader() {
  const [openClearTrash, setOpenClearTrash] = useState(false);
  const currentView = useNoteStore((s) => s.currentView);
  const notes = useNoteStore((s) => s.notes);
  const tags = useNoteStore((s) => s.tags);
  const createNote = useNoteStore((s) => s.createNote);
  const restoreTrash = useNoteStore((s) => s.restoreTrash);
  const isCreating = useNoteStore((s) => s.actionStatus.createNote.pending);
  const isLoading = useNoteStore((s) => s.actionStatus.loadNotes.pending);
  const loadError = useNoteStore((s) => s.actionStatus.loadNotes.error);
  const isClearing = useNoteStore((s) => s.actionStatus.clearTrash.pending);
  const isRestoring = useNoteStore((s) => s.actionStatus.restoreTrash.pending);
  const error = useNoteStore(
    (s) => s.actionStatus.createNote.error ?? s.actionStatus.restoreTrash.error,
  );
  const systemView =
    currentView.kind === "system"
      ? SYSTEM_VIEWS.find((item) => item.id === currentView.id)
      : null;
  const tagName =
    currentView.kind === "tag"
      ? (tags.find((tag) => tag.id === currentView.id)?.name ?? "Etiqueta")
      : null;
  const viewName = systemView?.name ?? tagName ?? "Notas";
  const canManageTrash =
    isSystemView(currentView, "trash") &&
    !isLoading &&
    !loadError &&
    notes.length > 0 &&
    !isClearing &&
    !isRestoring;

  useShortcut("note.create", () => {
    if (currentView.kind === "system" && systemView?.id === "all") {
      void createNote();
    }
  });

  const handleRestoreTrash = async () => {
    if (!canManageTrash) return;

    const restored = await restoreTrash();

    if (restored) {
      toast.success("Papelera restaurada");
      return;
    }

    toast.danger("No se pudo restaurar la papelera");
  };

  return (
    <>
      <header className="flex justify-between items-center">
        <div>
          <h3 className="font-medium">{viewName}</h3>
          {isCreating && <span className="text-xs text-muted">Creando...</span>}
          {isRestoring && (
            <span className="text-xs text-muted">Restaurando...</span>
          )}
          {error && (
            <span role="alert" className="text-xs text-danger">
              {error}
            </span>
          )}
        </div>

        <div className="flex gap-1">
          {isSystemView(currentView, "all") && (
            <Button
              isIconOnly
              size="sm"
              variant="secondary"
              aria-label="Crear nota"
              isDisabled={isCreating}
              onPress={() => {
                if (isCreating) return;
                void createNote();
              }}
            >
              <Pencil />
            </Button>
          )}

          <NoteSortDropdown />

          {isSystemView(currentView, "trash") && (
            <>
              <Button
                isIconOnly
                size="sm"
                variant="danger-soft"
                aria-label="Vaciar papelera"
                isDisabled={!canManageTrash}
                onPress={() => {
                  if (!canManageTrash) return;
                  setOpenClearTrash(true);
                }}
              >
                <Shredder />
              </Button>
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label="Restaurar la papelera"
                isDisabled={!canManageTrash}
                onPress={() => void handleRestoreTrash()}
              >
                <RotateCcw />
              </Button>
            </>
          )}
        </div>
      </header>

      <ClearTrashModal
        open={!!openClearTrash}
        onOpenChange={setOpenClearTrash}
      />
    </>
  );
}
