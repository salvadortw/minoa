"use client";

import { useEffect, useRef } from "react";

import { useKeyboardContext } from "./keyboard-context";
import { ShortcutHandler, ShortcutId } from "./types";

export function useShortcut(id: ShortcutId, handler: ShortcutHandler) {
  const { register } = useKeyboardContext();

  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    return register(id, () => handlerRef.current());
  }, [id, register]);
}
