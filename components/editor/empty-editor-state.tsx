"use client";

import { useNoteStore } from "@/store/note";
import { Button } from "@heroui/react";
import { SquarePen } from "lucide-react";

export function EmptyEditorState() {
  const setMobilePane = useNoteStore((s) => s.setMobilePane);

  return (
    <section className="flex flex-col gap-2 justify-center text-center items-center h-screen max-md:h-full max-md:min-h-0">
      <div className="bg-background-tertiary p-2 rounded-full">
        <SquarePen size={22} />
      </div>

      <div>
        <h3 className="text-lg font-semibold">No hay nota activa</h3>
        <p className="text-sm text-muted">
          Presiona una nota de la lista o crea una.
        </p>
      </div>

      <Button
        className="md:hidden mt-2"
        variant="secondary"
        size="sm"
        onPress={() => setMobilePane("notes")}
      >
        Ver notas
      </Button>
    </section>
  );
}
