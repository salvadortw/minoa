"use client";

import { DrawerMenuActions } from "@/components/editor/drawer-menu-actions";
import { EmptyEditorState } from "@/components/editor/empty-editor-state";
import TiptapEditor from "@/components/editor/tiptap-editor";
import { TrashNoteActions } from "@/components/notes/trash-note-actions";
import { useShortcut } from "@/keyboard/use-shortcut";
import { useNoteStore } from "@/store/note";
import { Button } from "@heroui/react";
import { EllipsisVertical } from "lucide-react";
import { useState } from "react";

export function EditorContainer() {
  const [openMenu, setOpenMenu] = useState<boolean | null>(false);
  const activeNote = useNoteStore((s) => s.currentActiveNote);
  const isSaving = useNoteStore((s) => s.actionStatus.updateNote.pending);
  const saveError = useNoteStore((s) => s.actionStatus.updateNote.error);

  useShortcut("menu-note.open", () => {
    if (activeNote) {
      setOpenMenu(true);
    }
  });

  if (!activeNote) {
    return <EmptyEditorState />;
  }

  return (
    <>
      <section className="flex flex-col p-2">
        {activeNote.status === "trash" && (
          <TrashNoteActions note={activeNote} />
        )}

        {activeNote.status !== "trash" && (
          <header className="flex items-center gap-2 justify-end">
            {(isSaving || saveError) && (
              <span className="text-xs text-muted">
                {isSaving ? "Guardando..." : saveError}
              </span>
            )}
            <Button
              variant="ghost"
              isIconOnly
              size="sm"
              aria-label="Menú de acciones"
              onPress={() => setOpenMenu(true)}
            >
              <EllipsisVertical />
            </Button>
          </header>
        )}
        <main>
          <TiptapEditor />
        </main>
      </section>

      {activeNote && openMenu && (
        <DrawerMenuActions
          note={activeNote}
          open={!!activeNote || openMenu}
          onOpenChange={setOpenMenu}
        />
      )}
    </>
  );
}
