"use client";

import { useNoteStore } from "@/store/note";
import { TagColor } from "@/types";
import { Tag, TAG_COLORS } from "@/types/tag.types";
import { Button, Input, Label, Modal, Surface, TextField } from "@heroui/react";
import { useEffect, useState, useTransition } from "react";

interface CreateTagModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  tag?: Tag;
}

export function CreateTagModal({
  open,
  onOpenChange,
  mode,
  tag,
}: CreateTagModalProps) {
  const [color, setColor] = useState<TagColor>(TAG_COLORS[0]);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>("");
  const [isPending, startTransition] = useTransition();
  const createTag = useNoteStore((s) => s.createTag);
  const updateTag = useNoteStore((s) => s.updateTag);
  const isEdit = mode === "edit";
  const actionError = useNoteStore((s) =>
    isEdit ? s.actionStatus.updateTag.error : s.actionStatus.createTag.error,
  );

  useEffect(() => {
    if (!open) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setName(isEdit && tag ? tag.name : "");
    setColor(isEdit && tag ? tag.color : TAG_COLORS[0]);
    setError(null);
  }, [open, tag, isEdit]);

  function handleClose() {
    if (isPending) return;
    onOpenChange(false);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (isPending) return;

    const trimmedName = name.trim();

    setError(null);

    if (!trimmedName) {
      setError("El nombre es obligatorio");
      return;
    }

    if (isEdit && !tag) {
      setError("No se encontró la etiqueta");
      return;
    }

    startTransition(async () => {
      try {
        const saved =
          mode === "edit"
            ? await updateTag(tag!.id, { name: trimmedName, color })
            : await createTag({ name: trimmedName, color });

        if (!saved) {
          setError("No se pudo guardar la etiqueta. Inténtalo nuevamente.");
          return;
        }

        onOpenChange(false);
      } catch {
        setError("Ocurrió un error inesperado. Inténtalo nuevamente.");
      }
    });
  }

  return (
    <div>
      <Modal>
        <Modal.Backdrop
          isOpen={open}
          onOpenChange={(nextOpen) => {
            if (!isPending) onOpenChange(nextOpen);
          }}
        >
          <Modal.Container placement="auto">
            <Modal.Dialog className="sm:max-w-md">
              <Modal.CloseTrigger isDisabled={isPending} />
              <Modal.Header>
                <Modal.Heading>
                  {isEdit ? "Editar etiqueta" : "Crear etiqueta"}
                </Modal.Heading>
              </Modal.Header>
              <Modal.Body className="p-2">
                <Surface variant="default">
                  <form
                    onSubmit={handleSubmit}
                    id="tag-form"
                    className="flex flex-col gap-4"
                  >
                    <div>
                      <TextField
                        className="w-full"
                        name="name"
                        value={name}
                        onChange={(value) => {
                          setName(value);
                          setError(null);
                        }}
                        type="text"
                        variant="secondary"
                        isDisabled={isPending}
                      >
                        <Label>Nombre</Label>
                        <Input placeholder="Música" />
                      </TextField>
                    </div>

                    <div className="flex flex-col gap-1">
                      <Label>Color</Label>
                      <div className="flex gap-2">
                        {TAG_COLORS.map((item: TagColor) => {
                          return (
                            <Button
                              key={item}
                              size="md"
                              type="button"
                              variant={color === item ? "secondary" : "ghost"}
                              aria-label={`Seleccionar color ${item}`}
                              aria-pressed={color === item}
                              onPress={() => {
                                if (isPending) return;
                                setColor(item);
                              }}
                              isIconOnly
                              isDisabled={isPending}
                            >
                              <span
                                className="size-6 rounded-full inline-block"
                                style={{ backgroundColor: `${item}` }}
                              ></span>
                            </Button>
                          );
                        })}
                      </div>
                    </div>

                    {(error || actionError) && (
                      <p role="alert" className="text-sm text-danger">
                        {error ?? actionError}
                      </p>
                    )}
                  </form>
                </Surface>
              </Modal.Body>
              <Modal.Footer>
                <Button
                  variant="secondary"
                  onPress={handleClose}
                  isDisabled={isPending}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  form="tag-form"
                  isDisabled={isPending || !name.trim()}
                >
                  {isPending
                    ? isEdit
                      ? "Guardando..."
                      : "Creando..."
                    : isEdit
                      ? "Guardar cambios"
                      : "Crear etiqueta"}
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  );
}
