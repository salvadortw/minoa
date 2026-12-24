"use client";

import { CreateTagModal } from "@/components/sidebar/create-tag-modal";
import { useNoteStore } from "@/store/note";
import { Tag } from "@/types";
import { UUID } from "@/types/note.types";
import { Button, Dropdown, Label } from "@heroui/react";
import { Ellipsis, Pencil, Trash } from "lucide-react";
import { useState } from "react";

export function TagList() {
  const [selectedTag, setSelectedTag] = useState<Tag | null>(null);
  const tags = useNoteStore((s) => s.tags);
  const deleteTag = useNoteStore((s) => s.deleteTag);
  const currentView = useNoteStore((s) => s.currentView);
  const setView = useNoteStore((s) => s.setCurrentView);
  const isLoading = useNoteStore((s) => s.actionStatus.loadTags.pending);
  const error = useNoteStore((s) => s.actionStatus.loadTags.error);

  const handleDeleteTag = (id: UUID) => {
    void deleteTag(id);
  };

  return (
    <div className="flex flex-col gap-1">
      {isLoading && <span className="text-sm text-muted">Cargando...</span>}
      {!isLoading && tags.length === 0 && <span>No hay etiquetas aún</span>}
      {error && (
        <span role="alert" className="text-sm text-danger">
          {error}
        </span>
      )}
      {tags.map((tag) => {
        const isActive =
          currentView.kind === "tag" && currentView.id === tag.id;

        return (
          <div key={tag.id} className="flex justify-between items-center">
            <Button
              variant={isActive ? "secondary" : "ghost"}
              size="sm"
              className="flex justify-start items-center w-full"
              onPress={() => setView({ kind: "tag", id: tag.id })}
            >
              <span
                className="size-2 inline-block rounded-full"
                style={{ backgroundColor: `${tag.color}` }}
              ></span>
              {tag.name}
            </Button>

            <Dropdown>
              <Button
                aria-label="Menu"
                variant="ghost"
                isIconOnly
                size="sm"
                className="text-muted"
              >
                <Ellipsis />
              </Button>
              <Dropdown.Popover>
                <Dropdown.Menu>
                  <Dropdown.Item
                    textValue="Editar etiqueta"
                    onPress={() => setSelectedTag(tag)}
                  >
                    <Pencil className="size-4 shrink-0 text-muted" />
                    <Label>Editar</Label>
                  </Dropdown.Item>

                  <Dropdown.Item
                    textValue="Eliminar etiqueta"
                    variant="danger"
                    onPress={() => handleDeleteTag(tag.id)}
                  >
                    <Trash className="size-4 shrink-0 text-danger" />
                    <Label>Eliminar</Label>
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          </div>
        );
      })}

      {selectedTag && (
        <CreateTagModal
          open={!!selectedTag}
          onOpenChange={(open) => {
            if (!open) setSelectedTag(null);
          }}
          mode="edit"
          tag={selectedTag}
        />
      )}
    </div>
  );
}
