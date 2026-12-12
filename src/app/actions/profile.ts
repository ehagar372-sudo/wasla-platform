"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type ActionResult = "success" | "invalid" | "unauthorized" | "unconfigured" | "duplicate" | "error";

const schema = z.object({
  displayName: z.string().trim().min(2).max(80),
  bio: z.string().trim().max(600),
  availability: z.string().trim().max(200),
  interests: z.string().max(600),
  isPublic: z.boolean(),
});

/** Updates the signed-in member's own profile. The id comes from the session, never from the client. */
export async function updateProfile(input: unknown): Promise<ActionResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return "invalid";
  if (!isSupabaseConfigured) return "unconfigured";

  const interests = [
    ...new Set(
      parsed.data.interests
        .split(/[,،\n]/)
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ];
  if (interests.length > 12 || interests.some((i) => i.length > 40)) return "invalid";

  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return "unauthorized";
    const { error } = await supabase
      .from("profiles")
      .update({
        display_name: parsed.data.displayName,
        bio: parsed.data.bio || null,
        availability: parsed.data.availability || null,
        interests,
        is_public: parsed.data.isPublic,
      })
      .eq("id", data.user.id);
    if (error) return "error";
    revalidatePath("/", "layout");
    return "success";
  } catch {
    return "error";
  }
}
