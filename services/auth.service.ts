import { repositories } from "@/repositories";
import type {
  ProfileRepository,
  UpdateProfileInput,
} from "@/repositories/profile.repository";
import type { Profile } from "@/types/user.types";
import { createClient } from "@/utils/supabase/client";

export interface SignInInput {
  email: string;
  password: string;
}

export interface SignUpInput {
  username: string;
  email: string;
  password: string;
}

export interface AuthService {
  getProfile(): Promise<Profile | null>;
  signIn(input: SignInInput): Promise<Profile>;
  signUp(input: SignUpInput): Promise<Profile>;
  updateProfile(input: UpdateProfileInput): Promise<Profile>;
  logout(): Promise<void>;
}

const useSupabase = process.env.NEXT_PUBLIC_DATA_SOURCE === "supabase";

function requireUsername(username: string): string {
  const trimmed = username.trim();
  if (!trimmed) {
    throw new Error("El nombre de usuario es obligatorio");
  }
  return trimmed;
}

async function requireProfile(
  profileRepository: ProfileRepository,
): Promise<Profile> {
  const profile = await profileRepository.get();
  if (!profile) {
    throw new Error("No hay sesión activa");
  }
  return profile;
}

export function createAuthService(
  profileRepository: ProfileRepository,
): AuthService {
  if (!useSupabase) {
    return {
      async getProfile() {
        return profileRepository.get();
      },
      async signIn() {
        return requireProfile(profileRepository);
      },
      async signUp(input) {
        return profileRepository.update({
          username: requireUsername(input.username),
        });
      },
      async updateProfile(input) {
        return profileRepository.update({
          username: requireUsername(input.username),
        });
      },
      async logout() {
        return Promise.resolve();
      },
    };
  }

  return {
    async getProfile() {
      return profileRepository.get();
    },

    async signIn(input) {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: input.email.trim(),
        password: input.password,
      });
      if (error) throw new Error(error.message);
      return requireProfile(profileRepository);
    },

    async signUp(input) {
      const username = requireUsername(input.username);
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: input.email.trim(),
        password: input.password,
        options: {
          data: { username },
        },
      });
      if (error) throw new Error(error.message);
      if (!data.user) throw new Error("No se pudo crear el usuario");

      if (!data.session) {
        throw new Error(
          "Revisa tu correo para confirmar la cuenta antes de iniciar sesión",
        );
      }

      const profile = await profileRepository.get();
      if (profile) {
        if (profile.username !== username) {
          return profileRepository.update({ username });
        }
        return profile;
      }

      return profileRepository.update({ username });
    },

    async updateProfile(input) {
      return profileRepository.update({
        username: requireUsername(input.username),
      });
    },

    async logout() {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();
      if (error) throw new Error(error.message);
    },
  };
}

export const authService: AuthService = createAuthService(repositories.profile);
