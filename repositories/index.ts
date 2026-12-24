import { mockNotesRepository } from "./mock/mock-notes.repository";
import { mockProfileRepository } from "./mock/mock-profile.repository";
import { mockTagsRepository } from "./mock/mock-tags.repository";
import type { NotesRepository } from "./notes.repository";
import type { ProfileRepository } from "./profile.repository";
import { supabaseNotesRepository } from "./supabase/supabase-notes.repository";
import { supabaseProfileRepository } from "./supabase/supabase-profile.repository";
import { supabaseTagsRepository } from "./supabase/supabase-tags.repository";
import type { TagsRepository } from "./tags.repository";

export interface Repositories {
  notes: NotesRepository;
  tags: TagsRepository;
  profile: ProfileRepository;
}

export type DataSource = "mock" | "supabase";

export function createRepositories(dataSource: DataSource): Repositories {
  if (dataSource === "supabase") {
    return {
      notes: supabaseNotesRepository,
      tags: supabaseTagsRepository,
      profile: supabaseProfileRepository,
    };
  }

  return {
    notes: mockNotesRepository,
    tags: mockTagsRepository,
    profile: mockProfileRepository,
  };
}

const configuredDataSource: DataSource =
  process.env.NEXT_PUBLIC_DATA_SOURCE === "supabase" ? "supabase" : "mock";

export const repositories: Repositories = createRepositories(configuredDataSource);
