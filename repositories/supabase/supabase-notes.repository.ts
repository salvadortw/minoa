import type {
  CreateNoteInput,
  NotesRepository,
  UpdateNoteInput,
} from "@/repositories/notes.repository";
import type { Note, NoteTag, UUID } from "@/types/note.types";
import type { NoteView } from "@/types/view.types";
import { createClient } from "@/utils/supabase/client";

const NOTE_SELECT =
  "id, user_id:owner_id, title, content, content_text, status, previous_status, is_favorite, trashed_at, created_at, updated_at";

async function requireUserId() {
  const supabase = createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error("No hay sesión activa");
  return { supabase, userId: data.user.id };
}

function mapNoteRow(row: unknown): Note {
  const note = row as Note & { owner_id?: string };
  return { ...note, user_id: note.user_id ?? (note.owner_id as string) };
}

async function getTagNoteIds(tagId: UUID): Promise<UUID[]> {
  const { supabase } = await requireUserId();
  const { data, error } = await supabase
    .from("note_tags")
    .select("note_id")
    .eq("tag_id", tagId);
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => r.note_id as string);
}

type SupabaseBrowserClient = ReturnType<typeof createClient>;

function escapeIlike(value: string): string {
  return value.replace(/[\\%_]/g, (character) => `\\${character}`);
}

async function getViewQueryFactory(
  supabase: SupabaseBrowserClient,
  view: NoteView,
) {
  let taggedNoteIds: UUID[] | null = null;
  if (view.kind === "tag") {
    taggedNoteIds = await getTagNoteIds(view.id);
    if (taggedNoteIds.length === 0) return null;
  }

  return () => {
    let query = supabase.from("notes").select(NOTE_SELECT);

    if (taggedNoteIds) {
      return query.in("id", taggedNoteIds).neq("status", "trash");
    }

    switch (view.id) {
      case "all":
        query = query.eq("status", "active");
        break;
      case "favorite":
        query = query.eq("status", "active").eq("is_favorite", true);
        break;
      case "archive":
        query = query.eq("status", "archive");
        break;
      case "trash":
        query = query.eq("status", "trash");
        break;
    }
    return query;
  };
}

export const supabaseNotesRepository: NotesRepository = {
  async getAll() {
    const { supabase } = await requireUserId();
    const { data, error } = await supabase
      .from("notes")
      .select(NOTE_SELECT)
      .order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as Note[];
  },

  async getById(id) {
    const { supabase } = await requireUserId();
    const { data, error } = await supabase
      .from("notes")
      .select(NOTE_SELECT)
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as unknown as Note | null) ?? null;
  },

  async getByView(view) {
    const { supabase } = await requireUserId();
    const buildQuery = await getViewQueryFactory(supabase, view);
    if (!buildQuery) return [];

    const { data, error } = await buildQuery().order("updated_at", {
      ascending: false,
    });
    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as Note[];
  },

  async search(queryText, view) {
    const normalized = queryText.trim();
    if (!normalized) return this.getByView(view);

    const { supabase } = await requireUserId();
    const buildQuery = await getViewQueryFactory(supabase, view);
    if (!buildQuery) return [];

    const pattern = `%${escapeIlike(normalized)}%`;
    const [titleResult, contentResult] = await Promise.all([
      buildQuery()
        .ilike("title", pattern)
        .order("updated_at", { ascending: false }),
      buildQuery()
        .ilike("content_text", pattern)
        .order("updated_at", { ascending: false }),
    ]);
    if (titleResult.error) throw new Error(titleResult.error.message);
    if (contentResult.error) throw new Error(contentResult.error.message);

    const notes = new Map<string, Note>();
    for (const row of [...(titleResult.data ?? []), ...(contentResult.data ?? [])]) {
      const note = mapNoteRow(row);
      notes.set(note.id, note);
    }
    return [...notes.values()].sort((a, b) =>
      b.updated_at.localeCompare(a.updated_at),
    );
  },

  async create(input: CreateNoteInput) {
    const { supabase, userId } = await requireUserId();
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from("notes")
      .insert({
        owner_id: userId,
        title: input.title,
        content: input.content,
        content_text: input.content_text,
        status: "active",
        previous_status: null,
        is_favorite: false,
        trashed_at: null,
        created_at: now,
        updated_at: now,
      })
      .select(NOTE_SELECT)
      .single();
    if (error) throw new Error(error.message);
    return data as unknown as Note;
  },

  async update(id, input: UpdateNoteInput) {
    const { supabase } = await requireUserId();
    const patch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (input.title !== undefined) patch.title = input.title;
    if (input.content !== undefined) patch.content = input.content;
    if (input.content_text !== undefined) patch.content_text = input.content_text;

    const { data, error } = await supabase
      .from("notes")
      .update(patch)
      .eq("id", id)
      .select(NOTE_SELECT)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as unknown as Note | null) ?? null;
  },

  async delete(id) {
    const { supabase } = await requireUserId();
    const { error, count } = await supabase
      .from("notes")
      .delete({ count: "exact" })
      .eq("id", id);
    if (error) throw new Error(error.message);
    return (count ?? 0) > 0;
  },

  async toggleFavorite(id) {
    const { supabase } = await requireUserId();
    const { data, error } = await supabase
      .rpc("toggle_note_favorite", { p_note_id: id })
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapNoteRow(data) : null;
  },

  async archive(id) {
    const { supabase } = await requireUserId();
    const { data, error } = await supabase
      .rpc("archive_note", { p_note_id: id })
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapNoteRow(data) : null;
  },

  async unarchive(id) {
    const { supabase } = await requireUserId();
    const { data, error } = await supabase
      .rpc("unarchive_note", { p_note_id: id })
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapNoteRow(data) : null;
  },

  async trash(id) {
    const { supabase } = await requireUserId();
    const { data, error } = await supabase
      .rpc("trash_note", { p_note_id: id })
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapNoteRow(data) : null;
  },

  async restore(id) {
    const { supabase } = await requireUserId();
    const { data, error } = await supabase
      .rpc("restore_note", { p_note_id: id })
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapNoteRow(data) : null;
  },

  async addTag(noteId, tagId) {
    const { supabase } = await requireUserId();
    const { data, error } = await supabase
      .from("note_tags")
      .insert({ note_id: noteId, tag_id: tagId })
      .select("note_id, tag_id, created_at")
      .maybeSingle();
    if (error && error.code !== "23505") throw new Error(error.message);
    if (data) return data as unknown as NoteTag;

    const { data: existing, error: existingError } = await supabase
      .from("note_tags")
      .select("note_id, tag_id, created_at")
      .eq("note_id", noteId)
      .eq("tag_id", tagId)
      .maybeSingle();
    if (existingError) throw new Error(existingError.message);
    return (existing as unknown as NoteTag | null) ?? null;
  },

  async removeTag(noteId, tagId) {
    const { supabase } = await requireUserId();
    const { error, count } = await supabase
      .from("note_tags")
      .delete({ count: "exact" })
      .eq("note_id", noteId)
      .eq("tag_id", tagId);
    if (error) throw new Error(error.message);
    return (count ?? 0) > 0;
  },

  async getTagsByNote(noteId) {
    const { supabase } = await requireUserId();
    const { data: relations, error: relError } = await supabase
      .from("note_tags")
      .select("tag_id")
      .eq("note_id", noteId);
    if (relError) throw new Error(relError.message);
    const tagIds = (relations ?? []).map((r) => r.tag_id as string);
    if (tagIds.length === 0) return [];

    const { data, error } = await supabase
      .from("tags")
      .select("id, user_id:owner_id, name, color, created_at, updated_at")
      .in("id", tagIds)
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as import("@/types/tag.types").Tag[];
  },
};
