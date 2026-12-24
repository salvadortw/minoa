import type {
  ProfileRepository,
  UpdateProfileInput,
} from "@/repositories/profile.repository";
import type { Profile } from "@/types/user.types";
import { createClient } from "@/utils/supabase/client";

export const supabaseProfileRepository: ProfileRepository = {
  async get() {
    const supabase = createClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError) throw new Error(userError.message);
    const user = userData.user;
    if (!user) return null;

    const { data, error } = await supabase
      .from("profiles")
      .select("id, username, created_at, updated_at")
      .eq("id", user.id)
      .maybeSingle();

    if (error) throw new Error(error.message);

    return (data as Profile | null) ?? null;
  },

  async update(input: UpdateProfileInput) {
    const supabase = createClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError) throw new Error(userError.message);
    const user = userData.user;
    if (!user) throw new Error("No hay sesión activa");

    const fallbackUsername =
      (user.user_metadata?.username as string | undefined)?.trim() ||
      user.email?.split("@")[0] ||
      "Usuario";

    const { data, error } = await supabase
      .from("profiles")
      .upsert(
        {
          id: user.id,
          username: input.username.trim() || fallbackUsername,
        },
        { onConflict: "id" },
      )
      .select("id, username, created_at, updated_at")
      .single();

    if (error) throw new Error(error.message);
    return data as Profile;
  },
};
