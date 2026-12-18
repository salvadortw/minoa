import type { Note } from "@/types/note.types";
import type { NoteSort } from "@/types/note-sort.types";

const titleCollator = new Intl.Collator("es", { sensitivity: "base" });

const compareDates = (a: string, b: string): number =>
  new Date(a).getTime() - new Date(b).getTime();

export function sortNotes(notes: Note[], sort: NoteSort): Note[] {
  return [...notes].sort((a, b) => {
    switch (sort) {
      case "title-asc":
        return titleCollator.compare(a.title, b.title);
      case "title-desc":
        return titleCollator.compare(b.title, a.title);
      case "updated-desc":
        return compareDates(b.updated_at, a.updated_at);
      case "updated-asc":
        return compareDates(a.updated_at, b.updated_at);
      case "created-desc":
        return compareDates(b.created_at, a.created_at);
      case "created-asc":
        return compareDates(a.created_at, b.created_at);
    }
  });
}
