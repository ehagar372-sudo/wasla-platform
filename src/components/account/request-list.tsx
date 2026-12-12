"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { setRequestStatus } from "@/app/actions/requests";
import { useI18n } from "@/lib/i18n/provider";
import type { MyRequest } from "@/lib/account/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Feedback, noticeFor, type Notice } from "./feedback";

function RequestCard({ r }: { r: MyRequest }) {
  const { t, locale } = useI18n();
  const a = t.account;
  const [notice, setNotice] = useState<Notice>(null);
  const [pending, start] = useTransition();
  const act = (status: "accepted" | "rejected" | "cancelled" | "completed") =>
    start(async () => setNotice(noticeFor(await setRequestStatus({ id: r.id, status }), a, a.statusDone)));
  const date = new Date(r.createdAt).toLocaleDateString(locale === "ar" ? "ar" : "en", { dateStyle: "medium" });

  return (
    <li className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold">{r.skill}</h3>
        <Badge tone={r.status === "pending" ? "demo" : "soft"}>{a.status[r.status]}</Badge>
      </div>
      <p className="mt-1 text-sm text-muted">
        {r.direction === "received" ? a.from : a.to}:{" "}
        <Link href={`/profile/${r.otherId}`} className="font-semibold text-accent hover:underline">{r.otherName}</Link> · {date}
      </p>
      {r.message && <p className="mt-3 whitespace-pre-line leading-7">{r.message}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        {r.direction === "received" && r.status === "pending" && (
          <>
            <Button size="sm" disabled={pending} onClick={() => act("accepted")}>{a.accept}</Button>
            <Button size="sm" variant="secondary" disabled={pending} onClick={() => act("rejected")}>{a.reject}</Button>
          </>
        )}
        {r.direction === "sent" && r.status === "pending" && (
          <Button size="sm" variant="secondary" disabled={pending} onClick={() => act("cancelled")}>{a.cancel}</Button>
        )}
        {r.status === "accepted" && (
          <Button size="sm" variant="secondary" disabled={pending} onClick={() => act("completed")}>{a.complete}</Button>
        )}
      </div>
      <Feedback notice={notice} />
    </li>
  );
}

export function RequestList({ items }: { items: MyRequest[] }) {
  const { t } = useI18n();
  const a = t.account;
  const groups = [
    { dir: "received" as const, title: a.received, empty: a.noReceived },
    { dir: "sent" as const, title: a.sent, empty: a.noSent },
  ];
  return (
    <div className="space-y-10">
      {groups.map((g) => {
        const list = items.filter((i) => i.direction === g.dir);
        return (
          <section key={g.dir} aria-labelledby={`req-${g.dir}`}>
            <h2 id={`req-${g.dir}`} className="mb-4 text-xl font-bold">{g.title}</h2>
            {list.length > 0 ? <ul className="grid gap-4">{list.map((r) => <RequestCard key={`${r.id}-${r.status}`} r={r} />)}</ul> : <p className="card p-6 text-muted">{g.empty}</p>}
          </section>
        );
      })}
    </div>
  );
}
