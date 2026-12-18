"use client";

import { useEffect, useRef } from "react";

import { useKeyboardContext } from "./keyboard-context";
import { ShortcutHandler, ShortcutId } from "./types";

export function useShortcut(id: ShortcutId, handler: ShortcutHandler) {
  const { register } = useKeyboardContext();

  const handlerRef = useRef(handler);

  // Mantener siempre la última versión del handler.
  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    return register(id, () => handlerRef.current());
  }, [id, register]);
}
