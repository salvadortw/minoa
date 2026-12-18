"use client";

import { useNoteStore } from "@/store/note";
import { NOTE_SORT_OPTIONS } from "@/types/note-sort.types";
import { Button, Dropdown, Label } from "@heroui/react";
import { ArrowDownUp, Check } from "lucide-react";

export function NoteSortDropdown() {
  const sort = useNoteStore((s) => s.sort);
  const setSort = useNoteStore((s) => s.setSort);
  const hasNotes = useNoteStore((s) => s.notes.length > 0);

  return (
    <Dropdown>
      <Button
        isIconOnly
        size="sm"
        variant="ghost"
        aria-label="Ordenar lista de notas"
        isDisabled={!hasNotes}
      >
        <ArrowDownUp />
      </Button>
      <Dropdown.Popover>
        <Dropdown.Menu>
          {NOTE_SORT_OPTIONS.map((option) => (
            <Dropdown.Item
              key={option.id}
              textValue={option.label}
              onPress={() => {
                if (!hasNotes) return;
                setSort(option.id);
              }}
            >
              {sort === option.id ? (
                <Check className="size-4 shrink-0 text-accent" />
              ) : (
                <span className="size-4 shrink-0" />
              )}
              <Label>{option.label}</Label>
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}
