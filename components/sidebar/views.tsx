"use client";

import { useNoteStore } from "@/store/note";
import { SYSTEM_VIEWS, isSystemView } from "@/types/view.types";
import { Button } from "@heroui/react";

export function MainViews() {
  const currentView = useNoteStore((s) => s.currentView);
  const setCurrentView = useNoteStore((s) => s.setCurrentView);

  return (
    <ul className="flex flex-col gap-2 mb-4">
      {SYSTEM_VIEWS.map((view) => {
        const Icon = view.icon;
        const isActive = isSystemView(currentView, view.id);
        return (
          <Button
            key={view.id}
            className="w-full flex justify-start items-center"
            variant={isActive ? "secondary" : "ghost"}
            onPress={() => setCurrentView({ kind: "system", id: view.id })}
          >
            <Icon size={16} />
            {view.name}
          </Button>
        );
      })}
    </ul>
  );
}
