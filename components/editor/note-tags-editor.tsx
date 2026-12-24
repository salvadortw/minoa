"use client";

import { useNoteStore } from "@/store/note";
import { Tag, TAG_COLORS } from "@/types/tag.types";
import { UUID } from "@/types/note.types";
import { hasSameTagName, normalizeTagName } from "@/utils/tag-name";
import {
  Button,
  ComboBox,
  EmptyState,
  Input,
  Label,
  ListBox,
  toast,
} from "@heroui/react";
import { Plus, X } from "lucide-react";
import { useMemo, useState, type Key } from "react";

const EMPTY_TAG_IDS: UUID[] = [];
const CREATE_TAG_ID = "__create_tag__";

interface NoteTagsEditorProps {
  noteId: UUID;
}

export function NoteTagsEditor({ noteId }: NoteTagsEditorProps) {
  const tags = useNoteStore((s) => s.tags);
  const tagIds = useNoteStore((s) => s.tagIdsByNote[noteId] ?? EMPTY_TAG_IDS);
  const assignTagToNote = useNoteStore((s) => s.assignTagToNote);
  const unassignTagFromNote = useNoteStore((s) => s.unassignTagFromNote);
  const createTagAndAssign = useNoteStore((s) => s.createTagAndAssign);
  const [query, setQuery] = useState("");

  const selectedTags = useMemo(
    () =>
      tagIds.flatMap((tagId) => {
        const tag = tags.find((item) => item.id === tagId);
        return tag ? [tag] : [];
      }),
    [tagIds, tags],
  );

  const normalizedQuery = normalizeTagName(query);
  const availableTags = useMemo(
    () =>
      tags.filter(
        (tag) =>
          !tagIds.includes(tag.id) &&
          (!normalizedQuery ||
            normalizeTagName(tag.name).includes(normalizedQuery)),
      ),
    [tags, tagIds, normalizedQuery],
  );

  const exactMatch = normalizedQuery
    ? tags.find((tag) => hasSameTagName(tag.name, query))
    : undefined;
  const canCreate = normalizedQuery.length > 0 && !exactMatch;

  const handleAssignExisting = (tag: Tag) => {
    if (tagIds.includes(tag.id)) {
      setQuery("");
      return;
    }

    void assignTagToNote(noteId, tag.id).then((assigned) => {
      if (assigned) setQuery("");
    });
  };

  const handleCreateAndAssign = () => {
    const name = query.trim();
    if (!name) return;

    if (tags.some((tag) => hasSameTagName(tag.name, name))) {
      toast.danger("Ya existe una etiqueta con ese nombre");
      return;
    }

    void createTagAndAssign(noteId, {
      name,
      color: TAG_COLORS[0],
    }).then((created) => {
      if (created) setQuery("");
    });
  };

  const handleUnassign = (tagId: UUID) => {
    void unassignTagFromNote(noteId, tagId);
  };

  const handleAction = (key: Key | null) => {
    if (key === null) return;

    if (key === CREATE_TAG_ID) {
      handleCreateAndAssign();
      return;
    }

    const tag = tags.find((item) => item.id === String(key));
    if (tag) handleAssignExisting(tag);
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter" || !canCreate) return;

    event.preventDefault();
    handleCreateAndAssign();
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {selectedTags.length > 0 ? (
          selectedTags.map((tag) => (
            <div
              key={tag.id}
              className="inline-flex items-center gap-1 rounded-full bg-surface-secondary px-2 py-1 text-xs"
            >
              <span
                className="size-2 rounded-full shrink-0"
                style={{ backgroundColor: tag.color }}
                aria-hidden="true"
              />
              <span>{tag.name}</span>
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label={`Quitar ${tag.name}`}
                className="size-5 min-w-5 p-0"
                onPress={() => handleUnassign(tag.id)}
              >
                <X className="size-3" />
              </Button>
            </div>
          ))
        ) : (
          <span className="text-sm text-muted">Sin etiquetas</span>
        )}
      </div>

      <ComboBox
        aria-label="Agregar etiqueta"
        className="w-full"
        inputValue={query}
        onInputChange={setQuery}
        menuTrigger="focus"
        allowsEmptyCollection
      >
        <ComboBox.InputGroup>
          <Input
            placeholder="Agregar etiqueta..."
            onKeyDown={handleInputKeyDown}
          />
          <ComboBox.Trigger />
        </ComboBox.InputGroup>
        <ComboBox.Popover>
          <ListBox
            aria-label="Etiquetas disponibles"
            onAction={handleAction}
            renderEmptyState={() =>
              canCreate ? (
                <EmptyState className="p-2 text-sm text-muted">
                  Presiona Enter para crearla
                </EmptyState>
              ) : (
                <EmptyState className="p-2 text-sm text-muted">
                  {normalizedQuery
                    ? "No hay coincidencias"
                    : "No hay etiquetas disponibles"}
                </EmptyState>
              )
            }
          >
            {canCreate ? (
              <ListBox.Item id={CREATE_TAG_ID} textValue={query.trim()}>
                <Plus className="size-4 shrink-0" />
                <Label>{`Crear "${query.trim()}"`}</Label>
              </ListBox.Item>
            ) : null}
            {availableTags.map((tag) => (
              <ListBox.Item key={tag.id} id={tag.id} textValue={tag.name}>
                <span
                  className="size-2 rounded-full shrink-0"
                  style={{ backgroundColor: tag.color }}
                  aria-hidden="true"
                />
                <Label>{tag.name}</Label>
              </ListBox.Item>
            ))}
          </ListBox>
        </ComboBox.Popover>
      </ComboBox>
    </div>
  );
}
