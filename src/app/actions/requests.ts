"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { ActionResult } from "./profile";

const sendSchema = z.object({
  teacherId: z.string().uuid(),
  skillId: z.string().uuid(),
  message: z.string().trim().min(10).max(1000),
});

/**
 * Sends an exchange request. Checked on the server: signed in, not to yourself, the recipient really
 * offers the skill, and no identical pending request exists.
 */
export async function sendExchangeRequest(input: unknown): Promise<ActionResult> {
  const parsed = sendSchema.safeParse(input);
  if (!parsed.success) return "invalid";
  if (!isSupabaseConfigured) return "unconfigured";
  try {
    const supabase = await createClient();
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) return "unauthorized";
    if (user.id === parsed.data.teacherId) return "invalid";

    const { data: offered } = await supabase
      .from("user_skills")
      .select("id")
      .eq("user_id", parsed.data.teacherId)
      .eq("skill_id", parsed.data.skillId)
      .eq("kind", "offer")
      .eq("is_available", true)
      .limit(1);
    if (!offered || offered.length === 0) return "invalid";

    const { data: existing } = await supabase
      .from("exchange_requests")
      .select("id")
      .eq("sender_id", user.id)
      .eq("recipient_id", parsed.data.teacherId)
      .eq("requested_skill_id", parsed.data.skillId)
      .eq("status", "pending")
      .limit(1);
    if (existing && existing.length > 0) return "duplicate";

    const { error } = await supabase.from("exchange_requests").insert({
      sender_id: user.id,
      recipient_id: parsed.data.teacherId,
      requested_skill_id: parsed.data.skillId,
      message: parsed.data.message,
    });
    if (error) return error.code === "23505" ? "duplicate" : "error";
    revalidatePath("/requests");
    return "success";
  } catch {
    return "error";
  }
}

const respondSchema = z.object({ id: z.string().uuid(), status: z.enum(["accepted", "rejected", "cancelled", "completed"]) });

/**
 * Changes a request's status. Rules enforced here AND by RLS once the migration is applied:
 * only the recipient accepts/rejects a pending request; only the sender cancels their own pending
 * request; either party marks an accepted request completed. You can never accept your own request.
 */
export async function setRequestStatus(input: unknown): Promise<ActionResult> {
  const parsed = respondSchema.safeParse(input);
  if (!parsed.success) return "invalid";
  if (!isSupabaseConfigured) return "unconfigured";
  try {
    const supabase = await createClient();
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) return "unauthorized";

    let query = supabase.from("exchange_requests").update({ status: parsed.data.status }).eq("id", parsed.data.id);
    switch (parsed.data.status) {
      case "accepted":
      case "rejected":
        query = query.eq("recipient_id", user.id).eq("status", "pending");
        break;
      case "cancelled":
        query = query.eq("sender_id", user.id).eq("status", "pending");
        break;
      case "completed":
        query = query.or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`).eq("status", "accepted");
        break;
    }
    const { data, error } = await query.select("id");
    if (error) return "error";
    if (!data || data.length === 0) return "unauthorized";
    revalidatePath("/requests");
    return "success";
  } catch {
    return "error";
  }
}
