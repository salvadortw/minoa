import { repositories } from "@/repositories";
import type {
  ProfileRepository,
  UpdateProfileInput,
} from "@/repositories/profile.repository";
import type { Profile } from "@/types/user.types";

export interface ProfileService {
  get(): Promise<Profile | null>;
  update(input: UpdateProfileInput): Promise<Profile>;
}

export function createProfileService(repository: ProfileRepository): ProfileService {
  return {
    get() {
      return repository.get();
    },

    update(input) {
      return repository.update({ username: input.username.trim() });
    },
  };
}

export const profileService: ProfileService = createProfileService(repositories.profile);
