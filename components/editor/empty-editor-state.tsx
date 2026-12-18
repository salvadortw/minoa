"use client";

import { SquarePen } from "lucide-react";

export function EmptyEditorState() {
  return (
    <section className="flex flex-col gap-2 justify-center text-center items-center h-screen">
      <div className="bg-background-tertiary p-2 rounded-full">
        <SquarePen size={22} />
      </div>

      <div>
        <h3 className="text-lg font-semibold">No hay nota activa</h3>
        <p className="text-sm text-muted">
          Presiona una nota de la lista o crea una.
        </p>
      </div>
    </section>
  );
}
