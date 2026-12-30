"use client";

import { useNoteStore } from "@/store/note";
import { Note } from "@/types";
import { Button, Modal, toast } from "@heroui/react";

interface DeleteNoteModalProps {
  note: Note;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteNoteModal({
  note,
  open,
  onOpenChange,
}: DeleteNoteModalProps) {
  const deleteNote = useNoteStore((s) => s.deleteNote);
  const isDeleting = useNoteStore((s) => s.actionStatus.deleteNote.pending);
  const error = useNoteStore((s) => s.actionStatus.deleteNote.error);

  if (!note || !open) return null;

  const handleDelete = async () => {
    if (isDeleting) return;

    const deleted = await deleteNote(note.id);

    if (deleted) {
      onOpenChange(false);
      toast.success("Nota eliminada");
      return;
    }

    toast.danger("No se pudo eliminar la nota");
  };

  return (
    <Modal>
      <Modal.Backdrop
        isOpen={open}
        onOpenChange={(nextOpen) => {
          if (!isDeleting) onOpenChange(nextOpen);
        }}
      >
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-90 max-md:w-[calc(100vw-2rem)]">
            <Modal.CloseTrigger isDisabled={isDeleting} />
            <Modal.Header>
              <Modal.Heading>¿Eliminar nota?</Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              <p>Esta acción es irreversible.</p>
              {error && (
                <p role="alert" className="mt-2 text-sm text-danger">
                  {error}
                </p>
              )}
            </Modal.Body>
            <Modal.Footer className="max-md:flex-col max-md:items-stretch">
              <Button
                variant="ghost"
                isDisabled={isDeleting}
                onPress={() => {
                  if (isDeleting) return;
                  onOpenChange(false);
                }}
              >
                Cancelar
              </Button>
              <Button
                variant="danger"
                isDisabled={isDeleting}
                onPress={() => void handleDelete()}
              >
                {isDeleting ? "Eliminando..." : "Eliminar"}
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
