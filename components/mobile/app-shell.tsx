"use client";

import { EditorContainer } from "@/components/editor/editor-container";
import { SidebarNotes } from "@/components/notes/sidebar-notes";
import { Sidebar } from "@/components/sidebar/sidebar";
import { useNoteStore } from "@/store/note";
import { MobileSidebarDrawer } from "./mobile-sidebar-drawer";
import { MobileTopBar } from "./mobile-top-bar";
import { useIsMobile } from "./use-is-mobile";

export function AppShell() {
  const isMobile = useIsMobile();
  const mobilePane = useNoteStore((s) => s.mobilePane);

  return (
    <>
      {isMobile && (
        <>
          <MobileTopBar />
          <MobileSidebarDrawer />
        </>
      )}
      <div className="flex max-md:h-[calc(100dvh-3.5rem)] max-md:flex-col max-md:overflow-hidden">
        {!isMobile && <Sidebar />}
        <SidebarNotes />
        <div
          className={`flex-1 w-full h-screen bg-background-secondary ${
            mobilePane === "editor"
              ? "max-md:flex max-md:h-full max-md:min-h-0"
              : "max-md:hidden"
          }`}
        >
          <EditorContainer />
        </div>
      </div>
    </>
  );
}
