"use client";

import { useShortcut } from "@/keyboard/use-shortcut";
import { useNoteStore } from "@/store/note";
import { FieldError, SearchField, Spinner } from "@heroui/react";
import { useEffect, useRef, useState } from "react";

const SEARCH_DELAY = 350;

function SearchNotesField() {
  const inputRef = useRef<HTMLInputElement>(null);
  const searchQuery = useNoteStore((s) => s.searchQuery);
  const searchNotes = useNoteStore((s) => s.searchNotes);
  const isSearching = useNoteStore((s) => s.actionStatus.searchNotes.pending);
  const error = useNoteStore((s) => s.actionStatus.searchNotes.error);
  const [query, setQuery] = useState(searchQuery);
  const mounted = useRef(false);
  const lastDispatched = useRef(searchQuery);

  useShortcut("search.focus", () => {
    inputRef.current?.focus();
  });

  useEffect(() => {
    if (searchQuery === lastDispatched.current) return;
    lastDispatched.current = searchQuery;
    setQuery(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }

    if (query === lastDispatched.current) return;

    const timeout = setTimeout(() => {
      lastDispatched.current = query;
      void searchNotes(query);
    }, SEARCH_DELAY);

    return () => clearTimeout(timeout);
  }, [query, searchNotes]);

  return (
    <div className="flex flex-col gap-1">
      <SearchField value={query} onChange={setQuery}>
        <SearchField.Group>
          {isSearching ? (
            <SearchField.SearchIcon>
              <Spinner size="sm" />
            </SearchField.SearchIcon>
          ) : (
            <SearchField.SearchIcon />
          )}
          <SearchField.Input ref={inputRef} placeholder="Buscar notas..." />
          <SearchField.ClearButton />
        </SearchField.Group>
        <FieldError />
      </SearchField>
      {error && (
        <span role="alert" className="text-xs text-danger">
          {error}
        </span>
      )}
    </div>
  );
}

export function SearchNotes() {
  const currentView = useNoteStore((s) => s.currentView);

  return <SearchNotesField key={`${currentView.kind}:${currentView.id}`} />;
}
