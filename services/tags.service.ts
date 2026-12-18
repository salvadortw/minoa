import { repositories } from "@/repositories";
import type {
  CreateTagInput,
  TagsRepository,
  UpdateTagInput,
} from "@/repositories/tags.repository";
import type { Note } from "@/types/note.types";
import type { Tag } from "@/types/tag.types";
import type { UUID } from "@/types/note.types";

export interface TagsService {
  list(): Promise<Tag[]>;
  getById(id: UUID): Promise<Tag | null>;
  getNotesByTag(tagId: UUID): Promise<Note[]>;
  create(input: CreateTagInput): Promise<Tag>;
  update(id: UUID, input: UpdateTagInput): Promise<Tag | null>;
  delete(id: UUID): Promise<boolean>;
}

const byRecent = (a: Note, b: Note): number => b.updated_at.localeCompare(a.updated_at);

export function createTagsService(repository: TagsRepository): TagsService {
  return {
    list() {
      return repository.getAll();
    },

    getById(id) {
      return repository.getById(id);
    },

    async getNotesByTag(tagId) {
      return (await repository.getNotesByTag(tagId)).sort(byRecent);
    },

    create(input) {
      return repository.create({ name: input.name.trim(), color: input.color });
    },

    update(id, input) {
      return repository.update(id, {
        ...input,
        ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      });
    },

    delete(id) {
      return repository.delete(id);
    },
  };
}

export const tagsService: TagsService = createTagsService(repositories.tags);
