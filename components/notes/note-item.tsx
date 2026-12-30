import { TagChip } from "@/components/notes/tag-chip";
import { useNoteStore } from "@/store/note";
import { Note } from "@/types";
import { formatNoteUpdatedAt } from "@/utils/format-note-date";
import { Archive, Star } from "lucide-react";

export function NoteItem({ note }: { note: Note }) {
  const setActiveNote = useNoteStore((s) => s.setCurrentActiveNote);
  const activeNote = useNoteStore((s) => s.currentActiveNote);
  return (
    <article
      className={`flex flex-col gap-2 rounded-md p-2 cursor-pointer transition-all max-md:min-w-0 ${activeNote?.id === note.id ? "bg-accent-soft" : "hover:bg-background-tertiary"}`}
      role="button"
      onClick={() => setActiveNote(note)}
    >
      <header className="text-md font-medium line-clamp-1">
        {note.title || "Sin título"}
      </header>

      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted line-clamp-2">
          {note.content_text || "No hay contenido"}
        </p>
        <TagChip noteId={note.id} />
      </div>

      <footer className="flex items-center justify-between gap-2">
        <span className="text-sm text-muted">
          {formatNoteUpdatedAt(note.updated_at)}
        </span>

        <div className="flex items-center gap-1.5">
          {note.is_favorite && (
            <Star
              role="img"
              aria-label="Nota favorita"
              className="size-4 text-accent fill-current"
            />
          )}
          {note.status === "archive" && (
            <Archive
              role="img"
              aria-label="Nota archivada"
              className="size-4 text-muted"
            />
          )}
        </div>
      </footer>
    </article>
  );
}
