import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/lib/i18n/dictionaries";
import { asLevelValue } from "./level";
import type { Level } from "@/lib/types";

export interface MyProfile {
  id: string;
  email: string;
  displayName: string;
  bio: string;
  availability: string;
  interests: string[];
  isPublic: boolean;
}
export interface MySkill {
  id: string;
  skillId: string;
  title: string;
  kind: "offer" | "want";
  level: Level | null;
  description: string;
  isAvailable: boolean;
}
export interface CatalogSkill {
  id: string;
  title: string;
  category: string;
}
export type RequestStatus = "pending" | "accepted" | "rejected" | "cancelled" | "completed";
export interface MyRequest {
  id: string;
  direction: "received" | "sent";
  status: RequestStatus;
  message: string;
  createdAt: string;
  skill: string;
  otherId: string;
  otherName: string;
}

const name = (r: { name_ar: string; name_en: string }, l: Locale) => (l === "ar" ? r.name_ar : r.name_en);

export async function getAccount(locale: Locale) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) return null;

  const [profile, mine, catalog] = await Promise.all([
    supabase.from("profiles").select("display_name,bio,availability,interests,is_public").eq("id", user.id).maybeSingle(),
    supabase
      .from("user_skills")
      .select("id,skill_id,kind,level,description,is_available,skill:skills(name_ar,name_en)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("skills")
      .select("id,name_ar,name_en,category:skill_categories(name_ar,name_en,sort_order)")
      .order("name_en"),
  ]);
  if (profile.error || mine.error || catalog.error) throw new Error("account");

  const p = profile.data as { display_name: string | null; bio: string | null; availability: string | null; interests: string[] | null; is_public: boolean } | null;
  return {
    profile: {
      id: user.id,
      email: user.email ?? "",
      displayName: p?.display_name ?? "",
      bio: p?.bio ?? "",
      availability: p?.availability ?? "",
      interests: p?.interests ?? [],
      isPublic: p?.is_public ?? true,
    } satisfies MyProfile,
    skills: ((mine.data ?? []) as unknown as Array<{
      id: string; skill_id: string; kind: "offer" | "want"; level: string | null; description: string | null;
      is_available: boolean; skill: { name_ar: string; name_en: string } | null;
    }>).flatMap((r) =>
      r.skill
        ? [{ id: r.id, skillId: r.skill_id, title: name(r.skill, locale), kind: r.kind, level: asLevelValue(r.level), description: r.description ?? "", isAvailable: r.is_available } satisfies MySkill]
        : [],
    ),
    catalog: ((catalog.data ?? []) as unknown as Array<{
      id: string; name_ar: string; name_en: string; category: { name_ar: string; name_en: string } | null;
    }>).map((r) => ({ id: r.id, title: name(r, locale), category: r.category ? name(r.category, locale) : "" }) satisfies CatalogSkill),
  };
}

export async function getMyRequests(locale: Locale): Promise<{ userId: string; items: MyRequest[] } | null> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) return null;

  const { data, error } = await supabase
    .from("exchange_requests")
    .select(
      "id,status,message,created_at,sender_id,recipient_id,skill:skills!requested_skill_id(name_ar,name_en),sender:profiles!sender_id(display_name),recipient:profiles!recipient_id(display_name)",
    )
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw new Error("requests");

  const rows = (data ?? []) as unknown as Array<{
    id: string; status: RequestStatus; message: string | null; created_at: string; sender_id: string; recipient_id: string;
    skill: { name_ar: string; name_en: string } | null;
    sender: { display_name: string | null } | null;
    recipient: { display_name: string | null } | null;
  }>;
  return {
    userId: user.id,
    items: rows.map((r) => {
      const received = r.recipient_id === user.id;
      const other = received ? r.sender : r.recipient;
      return {
        id: r.id,
        direction: received ? "received" : "sent",
        status: r.status,
        message: r.message ?? "",
        createdAt: r.created_at,
        skill: r.skill ? name(r.skill, locale) : "—",
        otherId: received ? r.sender_id : r.recipient_id,
        otherName: other?.display_name?.trim() || "—",
      } satisfies MyRequest;
    }),
  };
}
