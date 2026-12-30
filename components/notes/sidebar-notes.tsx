"use client";

import { NoteList } from "@/components/notes/note-list";
import { SearchNotes } from "@/components/notes/search-notes";
import { ViewHeader } from "@/components/notes/view-header";
import { useNoteStore } from "@/store/note";

export function SidebarNotes() {
  const mobilePane = useNoteStore((s) => s.mobilePane);
  const mobileVisible = mobilePane === "notes";

  return (
    <aside
      className={`hidden md:flex flex-col gap-4 max-w-80 w-full bg-background-secondary border-r h-screen p-4 ${
        mobileVisible
          ? "max-md:flex max-md:flex-1 max-md:min-h-0 max-md:h-full max-md:max-w-none max-md:border-r-0 max-md:p-3"
          : "max-md:hidden"
      }`}
    >
      <ViewHeader />
      <SearchNotes />
      <NoteList />
    </aside>
  );
}
