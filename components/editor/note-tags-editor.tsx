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
  Spinner,
  toast,
} from "@heroui/react";
import { Plus, X } from "lucide-react";
import { useMemo, useRef, useState, type Key } from "react";

const EMPTY_TAG_IDS: UUID[] = [];
const CREATE_TAG_ID = "__create_tag__";

interface NoteTagsEditorProps {
  noteId: UUID;
  isDisabled?: boolean;
}

export function NoteTagsEditor({ noteId, isDisabled }: NoteTagsEditorProps) {
  const tags = useNoteStore((s) => s.tags);
  const tagIds = useNoteStore((s) => s.tagIdsByNote[noteId] ?? EMPTY_TAG_IDS);
  const assignTagToNote = useNoteStore((s) => s.assignTagToNote);
  const unassignTagFromNote = useNoteStore((s) => s.unassignTagFromNote);
  const createTag = useNoteStore((s) => s.createTag);
  const isAssigning = useNoteStore((s) => s.actionStatus.assignTag.pending);
  const isUnassigning = useNoteStore((s) => s.actionStatus.unassignTag.pending);
  const isCreatingTag = useNoteStore((s) => s.actionStatus.createTag.pending);
  const [query, setQuery] = useState("");
  const submittingRef = useRef(false);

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
  const isBusy = isDisabled || isAssigning || isUnassigning || isCreatingTag;

  const handleAssignExisting = async (tag: Tag) => {
    if (isBusy || submittingRef.current) return;
    if (tagIds.includes(tag.id)) {
      setQuery("");
      return;
    }

    submittingRef.current = true;
    try {
      const assigned = await assignTagToNote(noteId, tag.id);
      if (assigned) {
        toast.success("Etiqueta agregada");
        setQuery("");
        return;
      }

      toast.danger("No se pudo agregar la etiqueta");
    } finally {
      submittingRef.current = false;
    }
  };

  const handleCreateAndAssign = async () => {
    const name = query.trim();
    if (!name || isBusy || submittingRef.current) return;

    if (tags.some((tag) => hasSameTagName(tag.name, name))) {
      toast.danger("Ya existe una etiqueta con ese nombre");
      return;
    }

    submittingRef.current = true;
    try {
      const created = await createTag({ name, color: TAG_COLORS[0] });
      if (!created) {
        toast.danger("No se pudo crear la etiqueta");
        return;
      }

      const assigned = await assignTagToNote(noteId, created.id);
      if (assigned) {
        toast.success("Etiqueta creada y agregada");
        setQuery("");
        return;
      }

      toast.danger("La etiqueta se creó, pero no se pudo agregar a la nota");
    } finally {
      submittingRef.current = false;
    }
  };

  const handleUnassign = async (tagId: UUID) => {
    if (isBusy || submittingRef.current) return;

    submittingRef.current = true;
    try {
      const removed = await unassignTagFromNote(noteId, tagId);
      if (removed) {
        toast.success("Etiqueta quitada");
        return;
      }

      toast.danger("No se pudo quitar la etiqueta");
    } finally {
      submittingRef.current = false;
    }
  };

  const handleAction = (key: Key | null) => {
    if (key === null || isBusy || submittingRef.current) return;

    if (key === CREATE_TAG_ID) {
      void handleCreateAndAssign();
      return;
    }

    const tag = tags.find((item) => item.id === String(key));
    if (tag) void handleAssignExisting(tag);
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    if (!canCreate || isBusy || submittingRef.current) return;

    event.preventDefault();
    void handleCreateAndAssign();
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
                isDisabled={isBusy}
                onPress={() => void handleUnassign(tag.id)}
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
        isDisabled={isBusy}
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
      {isCreatingTag ? (
        <div className="flex items-center gap-2 text-xs text-muted">
          <Spinner size="sm" />
          <span>Creando etiqueta...</span>
        </div>
      ) : null}
    </div>
  );
}
