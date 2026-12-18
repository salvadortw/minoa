"use client";

import { ThemeShortcut } from "@/components/common/theme-shortcut";
import { KeyboardProvider } from "@/keyboard/keyboard-provider";
import { ThemeProvider as NextThemesProvider } from "next-themes";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <KeyboardProvider>
        <ThemeShortcut />
        {children}
      </KeyboardProvider>
    </NextThemesProvider>
  );
}
