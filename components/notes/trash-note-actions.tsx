"use client";

import { DeleteNoteModal } from "@/components/notes/delete-note-modal";
import { useNoteStore } from "@/store/note";
import { Note } from "@/types";
import { Button } from "@heroui/react";
import { useState } from "react";

export function TrashNoteActions({ note }: { note: Note }) {
  const [openDeleteNote, setOpenDeleteNote] = useState(false);
  const restoreNote = useNoteStore((s) => s.restoreNote);
  const isDeleting = useNoteStore((s) => s.actionStatus.deleteNote.pending);

  const handleRestore = () => {
    void restoreNote(note.id);
  };

  return (
    <>
      <section className="grid gap-2 justify-center items-center p-4 rounded-sm border border-soft-danger mb-2">
        <span className="text-sm text-muted">
          Esta nota solo esta disponible en <strong>modo lectura</strong>
        </span>

        <div className="flex gap-2 justify-center">
          <Button variant="outline" onPress={() => handleRestore()}>
            Restaurar
          </Button>
          <Button
            variant="danger"
            isDisabled={isDeleting}
            onPress={() => {
              if (isDeleting) return;
              setOpenDeleteNote(true);
            }}
          >
            {isDeleting ? "Eliminando..." : "Eliminar"}
          </Button>
        </div>
      </section>

      <DeleteNoteModal
        note={note}
        open={!!openDeleteNote}
        onOpenChange={setOpenDeleteNote}
      />
    </>
  );
}
