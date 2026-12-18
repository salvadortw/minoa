"use client";

import { DEFAULT_NOTE_TITLE } from "@/services/notes.service";
import { useNoteStore } from "@/store/note";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef, useState } from "react";

const SAVE_DELAY = 600;

const TiptapEditor = () => {
  const note = useNoteStore((s) => s.currentActiveNote);
  const updateNote = useNoteStore((s) => s.updateNote);
  const isSaving = useNoteStore((s) => s.actionStatus.updateNote.pending);
  const saveError = useNoteStore((s) => s.actionStatus.updateNote.error);
  const [title, setTitle] = useState(note?.title ?? "");
  const titleRef = useRef<HTMLTextAreaElement>(null);

  const noteId = note?.id;
  const noteTitle = note?.title;
  const noteContent = note?.content;

  const editor = useEditor({
    extensions: [StarterKit],
    content: noteContent || "",
    immediatelyRender: false,
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTitle(noteTitle ?? "");
  }, [noteId, noteTitle]);

  useEffect(() => {
    const element = titleRef.current;
    if (!element) return;

    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  }, [title, noteId]);

  useEffect(() => {
    if (!editor) return;

    editor.commands.setContent(noteContent || "", { emitUpdate: false });
  }, [editor, noteId, noteContent]);

  useEffect(() => {
    if (!editor || !noteId) return;

    let timeout: ReturnType<typeof setTimeout> | undefined;
    let dirty = false;

    const saveContent = () => {
      dirty = false;
      void updateNote(noteId, { content: editor.getJSON() });
    };

    const scheduleSave = () => {
      dirty = true;
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => {
        timeout = undefined;
        saveContent();
      }, SAVE_DELAY);
    };

    const flush = () => {
      if (!dirty) return;
      if (timeout) {
        clearTimeout(timeout);
        timeout = undefined;
      }
      saveContent();
    };

    editor.on("update", scheduleSave);
    editor.on("blur", flush);

    return () => {
      editor.off("update", scheduleSave);
      editor.off("blur", flush);

      if (timeout) {
        clearTimeout(timeout);
        timeout = undefined;
        saveContent();
      }
    };
  }, [editor, noteId, updateNote]);

  useEffect(() => {
    if (!noteId) return;

    const nextTitle = title.trim() || DEFAULT_NOTE_TITLE;
    if (nextTitle === noteTitle) return;

    const timeout = setTimeout(() => {
      void updateNote(noteId, { title });
    }, SAVE_DELAY);

    return () => clearTimeout(timeout);
  }, [title, noteId, noteTitle, updateNote]);

  if (!note) return null;

  return (
    <div className="w-full px-4">
      <textarea
        ref={titleRef}
        rows={1}
        placeholder={DEFAULT_NOTE_TITLE}
        className="outline-0 border-0 text-4xl font-bold p-0 w-full resize-none overflow-hidden bg-transparent wrap-break-word"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            editor?.commands.focus();
          }
        }}
        onBlur={() => {
          if ((title.trim() || DEFAULT_NOTE_TITLE) !== note.title) {
            void updateNote(note.id, { title });
          }
        }}
        readOnly={note.status === "trash"}
      />

      {(isSaving || saveError) && (
        <span className="text-xs text-muted">
          {isSaving ? "Guardando..." : saveError}
        </span>
      )}

      <div className="prose prose-invert max-w-none">
        <EditorContent editor={editor} readOnly={note.status === "trash"} />
      </div>
    </div>
  );
};

export default TiptapEditor;
