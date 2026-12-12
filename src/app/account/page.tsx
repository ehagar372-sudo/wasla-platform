import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getI18n } from "@/lib/i18n/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAccount } from "@/lib/account/data";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { ProfileForm } from "@/components/account/profile-form";
import { SkillsManager } from "@/components/account/skills-manager";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.account.metaTitle, robots: { index: false } };
}

export default async function AccountPage() {
  const { locale, t } = await getI18n();
  const a = t.account;
  if (!isSupabaseConfigured) redirect("/sign-in");
  const account = await getAccount(locale);
  if (!account) redirect("/sign-in?next=/account");

  return (
    <Container className="py-10 sm:py-14">
      <div className="enter flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black sm:text-4xl">{a.title}</h1>
          <p className="mt-2 max-w-2xl text-lg text-muted">{a.text}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href={`/profile/${account.profile.id}`} variant="secondary" size="sm">{a.viewProfile}</ButtonLink>
          <ButtonLink href="/requests" size="sm">{a.requestsLink}</ButtonLink>
        </div>
      </div>
      <div className="enter [--d:200ms] mt-10 grid items-start gap-10 lg:grid-cols-[1fr_1.2fr]">
        <ProfileForm profile={account.profile} />
        <div>
          <h2 className="sr-only">{a.skillsTitle}</h2>
          <SkillsManager skills={account.skills} catalog={account.catalog} />
        </div>
      </div>
      <p className="sr-only"><Link href="/requests">{a.requestsLink}</Link></p>
    </Container>
  );
}
