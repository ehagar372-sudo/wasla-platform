import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getI18n } from "@/lib/i18n/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getMyRequests } from "@/lib/account/data";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { RequestList } from "@/components/account/request-list";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.account.requestsTitle, robots: { index: false } };
}

export default async function RequestsPage() {
  const { locale, t } = await getI18n();
  const a = t.account;
  if (!isSupabaseConfigured) redirect("/sign-in");
  const result = await getMyRequests(locale);
  if (!result) redirect("/sign-in?next=/requests");

  return (
    <Container className="py-10 sm:py-14">
      <div className="enter flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black sm:text-4xl">{a.requestsTitle}</h1>
          <p className="mt-2 max-w-2xl text-lg text-muted">{a.requestsText}</p>
        </div>
        <ButtonLink href="/account" variant="secondary" size="sm">{a.myAccount}</ButtonLink>
      </div>
      <div className="enter [--d:200ms] mx-auto mt-10 max-w-3xl">
        <RequestList items={result.items} />
      </div>
    </Container>
  );
}
