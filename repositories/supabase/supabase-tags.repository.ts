import type {
  CreateTagInput,
  TagsRepository,
  UpdateTagInput,
} from "@/repositories/tags.repository";
import type { Tag } from "@/types/tag.types";
import type { UUID } from "@/types/note.types";
import { createClient } from "@/utils/supabase/client";
import { normalizeTagName } from "@/utils/tag-name";

async function requireUserId() {
  const supabase = createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error("No hay sesión activa");
  return { supabase, userId: data.user.id };
}

export const supabaseTagsRepository: TagsRepository = {
  async getAll() {
    const { supabase } = await requireUserId();
    const { data, error } = await supabase
      .from("tags")
      .select("id, user_id:owner_id, name, color, created_at, updated_at")
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as Tag[];
  },

  async getById(id) {
    const { supabase } = await requireUserId();
    const { data, error } = await supabase
      .from("tags")
      .select("id, user_id:owner_id, name, color, created_at, updated_at")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as unknown as Tag | null) ?? null;
  },

  async getNotesByTag(tagId) {
    const { supabase } = await requireUserId();
    const { data: relations, error: relError } = await supabase
      .from("note_tags")
      .select("note_id")
      .eq("tag_id", tagId);
    if (relError) throw new Error(relError.message);
    const noteIds = (relations ?? []).map((r) => r.note_id as string);
    if (noteIds.length === 0) return [];

    const { data, error } = await supabase
      .from("notes")
      .select(
        "id, user_id:owner_id, title, content, content_text, status, previous_status, is_favorite, trashed_at, created_at, updated_at",
      )
      .in("id", noteIds)
      .eq("status", "active");
    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as import("@/types/note.types").Note[];
  },

  async create(input: CreateTagInput) {
    const { supabase, userId } = await requireUserId();
    const name = input.name.trim();
    const { data, error } = await supabase
      .from("tags")
      .insert({
        owner_id: userId,
        name,
        name_normalized: normalizeTagName(name),
        color: input.color,
      })
      .select("id, user_id:owner_id, name, color, created_at, updated_at")
      .single();
    if (error) throw new Error(error.message);
    return data as unknown as Tag;
  },

  async update(id: UUID, input: UpdateTagInput) {
    const { supabase } = await requireUserId();
    const patch: Record<string, unknown> = {};
    if (input.name !== undefined) {
      const name = input.name.trim();
      patch.name = name;
      patch.name_normalized = normalizeTagName(name);
    }
    if (input.color !== undefined) patch.color = input.color;

    const { data, error } = await supabase
      .from("tags")
      .update(patch)
      .eq("id", id)
      .select("id, user_id:owner_id, name, color, created_at, updated_at")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as unknown as Tag | null) ?? null;
  },

  async delete(id) {
    const { supabase } = await requireUserId();
    const { error, count } = await supabase
      .from("tags")
      .delete({ count: "exact" })
      .eq("id", id);
    if (error) throw new Error(error.message);
    return (count ?? 0) > 0;
  },
};
