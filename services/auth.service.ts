import { repositories } from "@/repositories";
import type {
  ProfileRepository,
  UpdateProfileInput,
} from "@/repositories/profile.repository";
import type { Profile } from "@/types/user.types";

export interface AuthService {
  login(input: UpdateProfileInput): Promise<Profile>;
  logout(): Promise<void>;
}

export function createAuthService(
  profileRepository: ProfileRepository,
): AuthService {
  return {
    login(input) {
      const username = input.username.trim();

      if (!username) {
        return Promise.reject(new Error("El nombre de usuario es obligatorio"));
      }

      return profileRepository.update({ username });
    },

    logout() {
      return Promise.resolve();
    },
  };
}

export const authService: AuthService = createAuthService(repositories.profile);
