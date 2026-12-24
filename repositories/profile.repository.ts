import type { Profile } from "@/types/user.types";

export type UpdateProfileInput = Pick<Profile, "username">;

export interface ProfileRepository {
  get(): Promise<Profile | null>;
  update(input: UpdateProfileInput): Promise<Profile>;
}
