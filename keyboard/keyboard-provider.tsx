"use client";

import { useCallback, useEffect, useRef } from "react";

import { KeyboardContext } from "./keyboard-context";
import { SHORTCUTS } from "./shortcuts";
import { ShortcutHandler, ShortcutId } from "./types";

export function KeyboardProvider({ children }: { children: React.ReactNode }) {
  const handlers = useRef(new Map<ShortcutId, ShortcutHandler>());

  const register = useCallback((id: ShortcutId, handler: ShortcutHandler) => {
    handlers.current.set(id, handler);

    return () => {
      if (handlers.current.get(id) === handler) {
        handlers.current.delete(id);
      }
    };
  }, []);

  useEffect(() => {
    const isMac =
      navigator?.platform === "macOS" ||
      /Mac|iPhone|iPad/.test(navigator.platform);

    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target;

      const isEditable =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

      const hasModifier = isMac ? event.metaKey : event.ctrlKey;

      if (!hasModifier || event.repeat) return;

      const key = event.key.toLowerCase();

      const shortcutEntry = Object.entries(SHORTCUTS).find(([, shortcut]) => {
        const modifierMatches =
          hasModifier &&
          !!shortcut.shift === event.shiftKey &&
          !!shortcut.alt === event.altKey;

        const keyMatches = shortcut.key.toLowerCase() === key;

        return modifierMatches && keyMatches;
      });

      if (!shortcutEntry) return;

      const [id, shortcut] = shortcutEntry;

      if (isEditable && !event.metaKey && !event.ctrlKey) {
        return;
      }

      const handler = handlers.current.get(id as ShortcutId);

      if (!handler) return;

      if (shortcut.preventDefault !== false) {
        event.preventDefault();
      }

      handler();
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <KeyboardContext.Provider value={{ register }}>
      {children}
    </KeyboardContext.Provider>
  );
}
