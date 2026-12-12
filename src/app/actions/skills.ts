"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { ActionResult } from "./profile";

const level = z.enum(["beginner", "intermediate", "advanced", "expert"]).nullable();
const description = z.string().trim().max(800);

const addSchema = z.object({
  skillId: z.string().uuid(),
  kind: z.enum(["offer", "want"]),
  level,
  description,
});
const updateSchema = z.object({ id: z.string().uuid(), level, description, isAvailable: z.boolean() });

async function currentUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data.user };
}

/** Adds an offered or wanted skill to the signed-in member. Duplicates are rejected by the unique constraint. */
export async function addUserSkill(input: unknown): Promise<ActionResult> {
  const parsed = addSchema.safeParse(input);
  if (!parsed.success) return "invalid";
  if (!isSupabaseConfigured) return "unconfigured";
  try {
    const { supabase, user } = await currentUser();
    if (!user) return "unauthorized";
    const { error } = await supabase.from("user_skills").insert({
      user_id: user.id,
      skill_id: parsed.data.skillId,
      kind: parsed.data.kind,
      level: parsed.data.kind === "offer" ? parsed.data.level : null,
      description: parsed.data.description || null,
    });
    if (error) return error.code === "23505" ? "duplicate" : "error";
    revalidatePath("/", "layout");
    return "success";
  } catch {
    return "error";
  }
}

/** Edits one of the member's own entries (the user_id filter plus RLS make other members' rows unreachable). */
export async function updateUserSkill(input: unknown): Promise<ActionResult> {
  const parsed = updateSchema.safeParse(input);
  if (!parsed.success) return "invalid";
  if (!isSupabaseConfigured) return "unconfigured";
  try {
    const { supabase, user } = await currentUser();
    if (!user) return "unauthorized";
    const { data, error } = await supabase
      .from("user_skills")
      .update({
        level: parsed.data.level,
        description: parsed.data.description || null,
        is_available: parsed.data.isAvailable,
      })
      .eq("id", parsed.data.id)
      .eq("user_id", user.id)
      .select("id");
    if (error) return "error";
    if (!data || data.length === 0) return "unauthorized";
    revalidatePath("/", "layout");
    return "success";
  } catch {
    return "error";
  }
}

export async function deleteUserSkill(id: unknown): Promise<ActionResult> {
  const parsed = z.string().uuid().safeParse(id);
  if (!parsed.success) return "invalid";
  if (!isSupabaseConfigured) return "unconfigured";
  try {
    const { supabase, user } = await currentUser();
    if (!user) return "unauthorized";
    const { data, error } = await supabase
      .from("user_skills")
      .delete()
      .eq("id", parsed.data)
      .eq("user_id", user.id)
      .select("id");
    if (error) return "error";
    if (!data || data.length === 0) return "unauthorized";
    revalidatePath("/", "layout");
    return "success";
  } catch {
    return "error";
  }
}
