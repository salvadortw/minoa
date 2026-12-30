"use client";

import { useNoteStore } from "@/store/note";
import type { UUID } from "@/types/note.types";
import { Chip } from "@heroui/react";

const EMPTY_TAG_IDS: UUID[] = [];

export function TagChip({ noteId }: { noteId: UUID }) {
  const tagIds = useNoteStore((s) => s.tagIdsByNote[noteId] ?? EMPTY_TAG_IDS);
  const tags = useNoteStore((s) => s.tags);
  const noteTags = tagIds.flatMap((tagId) => {
    const tag = tags.find((item) => item.id === tagId);
    return tag ? [tag] : [];
  });

  return (
    <div className="line-clamp-1 flex gap-1 max-md:min-w-0 max-md:overflow-hidden">
      {noteTags.map((tag) => (
        <Chip key={tag.id} size="sm" variant="soft" color="accent">
          {tag.name}
        </Chip>
      ))}
    </div>
  );
}
