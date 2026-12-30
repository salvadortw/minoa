"use client";

import { useNoteStore } from "@/store/note";
import { Header } from "@/components/sidebar/header";
import { Button } from "@heroui/react";
import { Menu } from "lucide-react";

export function MobileTopBar() {
  const setMobileDrawerOpen = useNoteStore((s) => s.setMobileDrawerOpen);

  return (
    <header className="md:hidden flex items-center gap-2 h-14 shrink-0 border-b bg-background-tertiary px-3">
      <Button
        variant="ghost"
        isIconOnly
        size="sm"
        aria-label="Abrir menú"
        onPress={() => setMobileDrawerOpen(true)}
      >
        <Menu />
      </Button>
      <Header />
    </header>
  );
}
