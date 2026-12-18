"use server";

import { mockTagsRepository } from "@/repositories/mock/mock-tags.repository";
import { TagColor } from "@/types";
import { revalidatePath } from "next/cache";

interface CreateTagInput {
  name: string;
  color: TagColor;
}

export async function createTagAction(input: CreateTagInput) {
  try {
    if (!input.name) {
      return {
        success: false,
        error: "El nombre es obligatorio",
      };
    }

    await mockTagsRepository.create(input);

    revalidatePath("/", "layout");

    return {
      success: true,
      error: null,
    };
  } catch (error) {
    console.error("Error creating tag:", error);

    return {
      success: false,
      error: "No se pudo crear la etiqueta",
    };
  }
}
