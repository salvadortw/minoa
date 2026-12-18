import type { Note, NoteTag } from "@/types/note.types";
import type { Tag } from "@/types/tag.types";
import { mockNoteTags, mockNotes, mockTags } from "./mock-data";

export const mockState = {
  notes: structuredClone(mockNotes) as Note[],
  noteTags: structuredClone(mockNoteTags) as NoteTag[],
  tags: structuredClone(mockTags) as Tag[],
};
