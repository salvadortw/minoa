import { NoteList } from "@/components/notes/note-list";
import { SearchNotes } from "@/components/notes/search-notes";
import { ViewHeader } from "@/components/notes/view-header";

export function SidebarNotes() {
  return (
    <aside className="flex flex-col gap-4 max-w-80 w-full bg-background-secondary border-r h-screen p-4">
      <ViewHeader />
      <SearchNotes />
      <NoteList />
    </aside>
  );
}
