"use client";

import { useNoteStore } from "@/store/note";
import { Button, Modal, toast } from "@heroui/react";

interface ClearTrashModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ClearTrashModal({ open, onOpenChange }: ClearTrashModalProps) {
  const clearTrash = useNoteStore((s) => s.clearTrash);
  const isClearing = useNoteStore((s) => s.actionStatus.clearTrash.pending);
  const error = useNoteStore((s) => s.actionStatus.clearTrash.error);

  if (!open) return null;

  const handleClear = async () => {
    if (isClearing) return;

    const cleared = await clearTrash();

    if (cleared) {
      onOpenChange(false);
      toast.success("Papelera vaciada");
      return;
    }

    toast.danger("No se pudo vaciar la papelera");
  };

  return (
    <Modal>
      <Modal.Backdrop
        isOpen={open}
        onOpenChange={(nextOpen) => {
          if (!isClearing) onOpenChange(nextOpen);
        }}
      >
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-90 max-md:w-[calc(100vw-2rem)]">
            <Modal.CloseTrigger isDisabled={isClearing} />
            <Modal.Header>
              <Modal.Heading>¿Limpiar papelera?</Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              <p>
                Esto eliminará todas las notas, pero mantendrá tus etiquetas.
              </p>
              {error && (
                <p role="alert" className="mt-2 text-sm text-danger">
                  {error}
                </p>
              )}
            </Modal.Body>
            <Modal.Footer className="max-md:flex-col max-md:items-stretch">
              <Button
                variant="ghost"
                isDisabled={isClearing}
                onPress={() => {
                  if (isClearing) return;
                  onOpenChange(false);
                }}
              >
                Cancelar
              </Button>
              <Button
                variant="danger"
                isDisabled={isClearing}
                onPress={() => void handleClear()}
              >
                {isClearing ? "Limpiando..." : "Limpiar papelera"}
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
