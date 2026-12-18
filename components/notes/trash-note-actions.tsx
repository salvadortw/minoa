"use client";

import { DeleteNoteModal } from "@/components/notes/delete-note-modal";
import { useNoteStore } from "@/store/note";
import { Note } from "@/types";
import { Button, toast } from "@heroui/react";
import { useState } from "react";

export function TrashNoteActions({ note }: { note: Note }) {
  const [openDeleteNote, setOpenDeleteNote] = useState(false);
  const restoreNote = useNoteStore((s) => s.restoreNote);
  const isRestoring = useNoteStore((s) => s.actionStatus.restoreNote.pending);
  const isDeleting = useNoteStore((s) => s.actionStatus.deleteNote.pending);
  const error = useNoteStore((s) => s.actionStatus.restoreNote.error);
  const isBusy = isRestoring || isDeleting;

  const handleRestore = async () => {
    if (isBusy) return;

    const restored = await restoreNote(note.id);
    if (restored) {
      toast.success("Nota restaurada");
      return;
    }

    toast.danger("No se pudo restaurar la nota");
  };

  return (
    <>
      <section className="grid gap-2 justify-center items-center p-4 rounded-sm border border-soft-danger mb-2">
        <span className="text-sm text-muted">
          Esta nota solo esta disponible en <strong>modo lectura</strong>
        </span>

        <div className="flex gap-2 justify-center">
          <Button
            variant="outline"
            isDisabled={isBusy}
            onPress={() => void handleRestore()}
          >
            {isRestoring ? "Restaurando..." : "Restaurar"}
          </Button>
          <Button
            variant="danger"
            isDisabled={isBusy}
            onPress={() => {
              if (isBusy) return;
              setOpenDeleteNote(true);
            }}
          >
            {isDeleting ? "Eliminando..." : "Eliminar"}
          </Button>
        </div>

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
      </section>

      <DeleteNoteModal
        note={note}
        open={!!openDeleteNote}
        onOpenChange={setOpenDeleteNote}
      />
    </>
  );
}
