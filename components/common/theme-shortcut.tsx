"use client";

import { useShortcut } from "@/keyboard/use-shortcut";
import { useTheme } from "next-themes";

export function ThemeShortcut() {
  const { resolvedTheme, setTheme } = useTheme();

  useShortcut("toggle-theme", () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  });

  return null;
}
