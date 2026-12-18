import type {
  ProfileRepository,
  UpdateProfileInput,
} from "@/repositories/profile.repository";
import { mockProfile } from "./mock-data";

const profile = structuredClone(mockProfile);

const copy = <T>(value: T): T => structuredClone(value);

export const mockProfileRepository: ProfileRepository = {
  async get() {
    return copy(profile);
  },

  async update(input: UpdateProfileInput) {
    profile.username = input.username;
    profile.updated_at = new Date().toISOString();
    return copy(profile);
  },
};
