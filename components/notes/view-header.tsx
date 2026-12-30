"use client";

import { ClearTrashModal } from "@/components/notes/clear-trash-modal";
import { NoteSortDropdown } from "@/components/notes/note-sort-dropdown";
import { useShortcut } from "@/keyboard/use-shortcut";
import { useNoteStore } from "@/store/note";
import { SYSTEM_VIEWS, isSystemView } from "@/types/view.types";
import { Button, toast } from "@heroui/react";
import { Loader, Pencil, RotateCcw, Shredder } from "lucide-react";
import { useState } from "react";

export function ViewHeader() {
  const [openClearTrash, setOpenClearTrash] = useState(false);
  const currentView = useNoteStore((s) => s.currentView);
  const notes = useNoteStore((s) => s.notes);
  const tags = useNoteStore((s) => s.tags);
  const createNote = useNoteStore((s) => s.createNote);
  const restoreTrash = useNoteStore((s) => s.restoreTrash);
  const isLoading = useNoteStore((s) => s.actionStatus.loadNotes.pending);
  const loadError = useNoteStore((s) => s.actionStatus.loadNotes.error);
  const isClearing = useNoteStore((s) => s.actionStatus.clearTrash.pending);
  const isRestoring = useNoteStore((s) => s.actionStatus.restoreTrash.pending);
  const error = useNoteStore((s) => s.actionStatus.restoreTrash.error);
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
        <div className="max-md:min-w-0">
          <h3 className="font-medium max-md:truncate">{viewName}</h3>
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
              onPress={() => void createNote()}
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
                {isRestoring ? (
                  <Loader className="animate-spin" />
                ) : (
                  <RotateCcw />
                )}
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
