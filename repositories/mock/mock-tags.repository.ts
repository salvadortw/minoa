import type {
  CreateTagInput,
  TagsRepository,
  UpdateTagInput,
} from "@/repositories/tags.repository";
import type { UUID } from "@/types/note.types";
import { MOCK_USER_ID } from "./mock-data";
import { mockState } from "./mock-store";

const { notes, noteTags, tags } = mockState;

const copy = <T>(value: T): T => structuredClone(value);
const timestamp = (): string => new Date().toISOString();

export const mockTagsRepository: TagsRepository = {
  async getAll() {
    return copy(tags);
  },

  async getById(id) {
    const tag = tags.find((item) => item.id === id);
    return tag ? copy(tag) : null;
  },

  async getNotesByTag(tagId) {
    const noteIds = new Set(
      noteTags
        .filter((relation) => relation.tag_id === tagId)
        .map((relation) => relation.note_id),
    );
    return copy(
      notes.filter((note) => note.status === "active" && noteIds.has(note.id)),
    );
  },

  async create(input: CreateTagInput) {
    const createdAt = timestamp();
    const tag = {
      id: crypto.randomUUID(),
      user_id: MOCK_USER_ID,
      name: input.name.trim(),
      color: input.color,
      created_at: createdAt,
      updated_at: createdAt,
    };
    tags.push(tag);
    return copy(tag);
  },

  async update(id: UUID, input: UpdateTagInput) {
    const tag = tags.find((item) => item.id === id);
    if (!tag) return null;
    if (input.name !== undefined) tag.name = input.name;
    if (input.color !== undefined) tag.color = input.color;
    tag.updated_at = timestamp();
    return copy(tag);
  },

  async delete(id) {
    const index = tags.findIndex((tag) => tag.id === id);
    if (index === -1) return false;
    tags.splice(index, 1);
    for (let i = noteTags.length - 1; i >= 0; i -= 1) {
      if (noteTags[i].tag_id === id) noteTags.splice(i, 1);
    }
    return true;
  },
};
