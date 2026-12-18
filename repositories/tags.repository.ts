import type { UUID } from "@/types/note.types";
import type { Note } from "@/types/note.types";
import type { Tag } from "@/types/tag.types";

export type CreateTagInput = Pick<Tag, "name" | "color">;
export type UpdateTagInput = Partial<CreateTagInput>;

export interface TagsRepository {
  getAll(): Promise<Tag[]>;
  getById(id: UUID): Promise<Tag | null>;
  getNotesByTag(tagId: UUID): Promise<Note[]>;
  create(input: CreateTagInput): Promise<Tag>;
  update(id: UUID, input: UpdateTagInput): Promise<Tag | null>;
  delete(id: UUID): Promise<boolean>;
}
