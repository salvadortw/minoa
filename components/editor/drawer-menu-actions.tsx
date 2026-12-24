import { NoteTagsEditor } from "@/components/editor/note-tags-editor";
import { useNoteStore } from "@/store/note";
import { Note } from "@/types";
import { UUID } from "@/types/note.types";
import { formatNoteDateTime } from "@/utils/format-note-date";
import { countWords } from "@/utils/note-content";
import { Button, Drawer, Switch } from "@heroui/react";
import { Archive, Star, Trash } from "lucide-react";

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
  const tags = useNoteStore((s) => s.tags);
  const tagIds = useNoteStore((s) => s.tagIdsByNote[note.id] ?? EMPTY_TAG_IDS);

  if (!open || !note) return null;

  const tagNames = tagIds.flatMap((tagId) => {
    const tag = tags.find((item) => item.id === tagId);
    return tag ? [tag.name] : [];
  });
  const tagsLabel = tagNames.length > 0 ? tagNames.join(", ") : "—";
  const wordCount = countWords(note.content_text);
  const canEditTags = note.status !== "trash";

  const handleToggleArchive = (note: Note) => {
    if (note.status === "archive") {
      void unarchiveNote(note.id);
    } else {
      void archiveNote(note.id);
    }
  };

  const handleTrash = () => {
    void trashNote(note.id);
    onOpenChange(false);
  };

  return (
    <Drawer isOpen={open} onOpenChange={onOpenChange}>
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
                      onChange={() => {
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
                      onChange={() => handleToggleArchive(note)}
                    >
                      <Switch.Content>
                        <Switch.Control>
                          <Switch.Thumb />
                        </Switch.Control>
                      </Switch.Content>
                    </Switch>
                  </div>
                </section>

                {canEditTags && (
                  <section className="flex flex-col gap-2">
                    <h3 className="text-lg font-medium text-foreground">
                      Etiquetas
                    </h3>
                    <NoteTagsEditor noteId={note.id} />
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
                    <span className="wrap-break-word">{tagsLabel}</span>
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
                onPress={() => onOpenChange(false)}
              >
                Cerrar menú
              </Button>
              <Button
                className="w-full"
                variant="danger-soft"
                onPress={() => handleTrash()}
              >
                <Trash />
                Mover a papelera
              </Button>
            </Drawer.Footer>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}
