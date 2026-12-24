import type { Note, UUID } from "@/types/note.types";
import type { NoteView } from "@/types/view.types";

export function noteMatchesView(
  note: Note,
  view: NoteView,
  tagIds: readonly UUID[],
): boolean {
  if (view.kind === "tag") {
    return note.status !== "trash" && tagIds.includes(view.id);
  }

  switch (view.id) {
    case "all":
      return note.status === "active";
    case "favorite":
      return note.status === "active" && note.is_favorite;
    case "archive":
      return note.status === "archive";
    case "trash":
      return note.status === "trash";
  }
}
