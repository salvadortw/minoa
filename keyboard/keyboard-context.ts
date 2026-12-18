"use client";

import { createContext, useContext } from "react";

import { ShortcutId, ShortcutHandler } from "./types";

type KeyboardContextType = {
  register: (id: ShortcutId, handler: ShortcutHandler) => () => void;
};

export const KeyboardContext = createContext<KeyboardContextType | null>(null);

export function useKeyboardContext() {
  const context = useContext(KeyboardContext);

  if (!context) {
    throw new Error("useKeyboardContext must be used inside KeyboardProvider");
  }

  return context;
}
