"use server";

import { mockTagsRepository } from "@/repositories/mock/mock-tags.repository";
import { revalidatePath } from "next/cache";

export async function deleteTagAction(id: string) {
  try {
    if (!id) {
      return {
        success: false,
        error: "No se encontro la etiqueta",
      };
    }

    await mockTagsRepository.delete(id);

    revalidatePath("/", "layout");

    return {
      success: true,
    };
  } catch (error) {
    console.error("Error deleting tag:", error);

    return {
      success: false,
      error: "No se pudo eliminar la etiqueta",
    };
  }
}
