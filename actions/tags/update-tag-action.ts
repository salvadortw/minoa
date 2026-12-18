"use server";

import { mockTagsRepository } from "@/repositories/mock/mock-tags.repository";
import { TagColor } from "@/types";
import { UUID } from "@/types/note.types";
import { revalidatePath } from "next/cache";

interface UpdateTagInput {
  name: string;
  color: TagColor;
}

export async function updateTagAction(input: UpdateTagInput, id: UUID) {
  if (!id)
    return {
      success: false,
      error: "No se encontro la etiqueta",
    };

  try {
    if (!input.name) {
      return {
        success: false,
        error: "El nombre es obligatorio",
      };
    }

    await mockTagsRepository.update(id, input);

    revalidatePath("/", "layout");

    return {
      success: true,
      error: null,
    };
  } catch (error) {
    console.error("Error updating tag:", error);

    return {
      success: false,
      error: "No se pudo editar la etiqueta",
    };
  }
}
