import { NoteTagsEditor } from "@/components/editor/note-tags-editor";
import { useNoteStore } from "@/store/note";
import { Note } from "@/types";
import { UUID } from "@/types/note.types";
import { formatNoteDateTime } from "@/utils/format-note-date";
import { countWords } from "@/utils/note-content";
import { Button, Drawer, Switch, toast } from "@heroui/react";
import { Archive, Star, Trash, Undo2 } from "lucide-react";

const EMPTY_TAG_IDS: UUID[] = [];

interface DrawerMenuActionsProps {
  note: Note;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DrawerMenuActions({
  note,
  open,
  onOpenChange,
}: DrawerMenuActionsProps) {
  const toggleFavorite = useNoteStore((s) => s.toggleFavoriteNote);
  const archiveNote = useNoteStore((s) => s.archiveNote);
  const unarchiveNote = useNoteStore((s) => s.unarchiveNote);
  const trashNote = useNoteStore((s) => s.trashNote);
  const restoreNote = useNoteStore((s) => s.restoreNote);
  const tags = useNoteStore((s) => s.tags);
  const tagIds = useNoteStore((s) => s.tagIdsByNote[note.id] ?? EMPTY_TAG_IDS);
  const isFavoritePending = useNoteStore(
    (s) => s.actionStatus.toggleFavoriteNote.pending,
  );
  const isArchivePending = useNoteStore(
    (s) => s.actionStatus.archiveNote.pending,
  );
  const isUnarchivePending = useNoteStore(
    (s) => s.actionStatus.unarchiveNote.pending,
  );
  const isTrashPending = useNoteStore((s) => s.actionStatus.trashNote.pending);
  const isTagMutationPending = useNoteStore(
    (s) =>
      s.actionStatus.assignTag.pending ||
      s.actionStatus.unassignTag.pending ||
      s.actionStatus.createTag.pending,
  );
  const error = useNoteStore(
    (s) =>
      s.actionStatus.toggleFavoriteNote.error ??
      s.actionStatus.archiveNote.error ??
      s.actionStatus.unarchiveNote.error ??
      s.actionStatus.trashNote.error,
  );
  const isBusy =
    isFavoritePending ||
    isArchivePending ||
    isUnarchivePending ||
    isTrashPending ||
    isTagMutationPending;

  if (!open || !note) return null;

  const tagNames = tagIds.flatMap((tagId) => {
    const tag = tags.find((item) => item.id === tagId);
    return tag ? [tag.name] : [];
  });
  const tagsLabel = tagNames.length > 0 ? tagNames.join(", ") : "—";
  const wordCount = countWords(note.content_text);
  const canEditTags = note.status !== "trash";

  const handleToggleArchive = (note: Note) => {
    if (isBusy) return;

    if (note.status === "archive") {
      void unarchiveNote(note.id);
    } else {
      void archiveNote(note.id);
    }
  };

  const handleTrash = async () => {
    if (isBusy) return;

    const trashed = await trashNote(note.id);

    if (!trashed) {
      toast.danger("No se pudo mover la nota a la papelera");
      return;
    }

    onOpenChange(false);

    let toastKey = "";

    toastKey = toast.success("Nota movida a la papelera", {
      timeout: 6000,
      actionProps: {
        variant: "ghost",
        size: "sm",
        isIconOnly: true,
        "aria-label": "Deshacer",
        children: <Undo2 className="size-4" />,
        onPress: async () => {
          toast.close(toastKey);

          const restored = await restoreNote(trashed.id);

          if (restored) {
            toast.success("Nota restaurada");
            return;
          }

          toast.danger("No se pudo restaurar la nota");
        },
      },
    });
  };
  return (
    <Drawer
      isOpen={open}
      onOpenChange={(nextOpen) => {
        if (!isBusy) onOpenChange(nextOpen);
      }}
    >
      <Drawer.Backdrop>
        <Drawer.Content placement="right">
          <Drawer.Dialog>
            <Drawer.Header>
              <Drawer.Heading className="text-2xl">Menú</Drawer.Heading>
            </Drawer.Header>
            <Drawer.Body>
              <main className="flex flex-col gap-6">
                <section className="flex flex-col gap-2">
                  <h3 className="text-lg font-medium text-foreground">
                    Acciones
                  </h3>

                  <div className="flex justify-between items-center">
                    <div className="flex gap-1.5 items-center">
                      <Star size={16} />

                      <span className="text-foreground font-medium text-sm">
                        Favorita
                      </span>
                    </div>
                    <Switch
                      isSelected={note.is_favorite}
                      isDisabled={isBusy}
                      onChange={() => {
                        if (isBusy) return;
                        void toggleFavorite(note.id);
                      }}
                    >
                      <Switch.Content>
                        <Switch.Control>
                          <Switch.Thumb />
                        </Switch.Control>
                      </Switch.Content>
                    </Switch>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex gap-1.5 items-center">
                      <Archive size={16} />
                      <span className="text-foreground font-medium text-sm">
                        Archivar
                      </span>
                    </div>
                    <Switch
                      isSelected={note.status === "archive"}
                      isDisabled={isBusy}
                      onChange={() => handleToggleArchive(note)}
                    >
                      <Switch.Content>
                        <Switch.Control>
                          <Switch.Thumb />
                        </Switch.Control>
                      </Switch.Content>
                    </Switch>
                  </div>

                  {error && (
                    <p role="alert" className="text-sm text-danger">
                      {error}
                    </p>
                  )}
                </section>

                {canEditTags && (
                  <section className="flex flex-col gap-2">
                    <h3 className="text-lg font-medium text-foreground">
                      Etiquetas
                    </h3>
                    <NoteTagsEditor noteId={note.id} isDisabled={isBusy} />
                  </section>
                )}

                <section className="flex flex-col gap-2">
                  <h3 className="text-lg font-medium text-foreground">
                    Información
                  </h3>

                  <div className="flex gap-2">
                    <span className="font-medium text-foreground">ID: </span>
                    <span className="font-mono text-sm break-all">
                      {note.id}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <span className="font-medium text-foreground">
                      Fecha de creación:{" "}
                    </span>
                    <span>{formatNoteDateTime(note.created_at)}</span>
                  </div>

                  <div className="flex gap-2">
                    <span className="font-medium text-foreground">
                      Última modificación:{" "}
                    </span>
                    <span>{formatNoteDateTime(note.updated_at)}</span>
                  </div>

                  <div className="flex gap-2">
                    <span className="font-medium text-foreground">
                      Etiquetas:{" "}
                    </span>
                    <span className="break-words">{tagsLabel}</span>
                  </div>

                  <div className="flex gap-2">
                    <span className="font-medium text-foreground">
                      Palabras:{" "}
                    </span>
                    <span>{wordCount}</span>
                  </div>
                </section>
              </main>
            </Drawer.Body>
            <Drawer.Footer className="">
              <Button
                className="w-full"
                variant="outline"
                isDisabled={isBusy}
                onPress={() => {
                  if (isBusy) return;
                  onOpenChange(false);
                }}
              >
                Cerrar menú
              </Button>
              <Button
                className="w-full"
                variant="danger-soft"
                isDisabled={isBusy}
                onPress={() => void handleTrash()}
              >
                <Trash />
                {isTrashPending ? "Moviendo..." : "Mover a papelera"}
              </Button>
            </Drawer.Footer>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}
