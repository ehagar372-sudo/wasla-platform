"use client";

import { useState, useTransition } from "react";
import { updateProfile } from "@/app/actions/profile";
import { useI18n } from "@/lib/i18n/provider";
import type { MyProfile } from "@/lib/account/data";
import { Button } from "@/components/ui/button";
import { Feedback, noticeFor, type Notice } from "./feedback";

export function ProfileForm({ profile }: { profile: MyProfile }) {
  const { t } = useI18n();
  const a = t.account;
  const [values, setValues] = useState({
    displayName: profile.displayName,
    bio: profile.bio,
    availability: profile.availability,
    interests: profile.interests.join(", "),
    isPublic: profile.isPublic,
  });
  const [notice, setNotice] = useState<Notice>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof typeof values>(k: K, v: (typeof values)[K]) => setValues((s) => ({ ...s, [k]: v }));

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    start(async () => setNotice(noticeFor(await updateProfile(values), a, a.saved)));
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-5 p-6 sm:p-8">
      <h2 className="text-xl font-bold">{a.profileTitle}</h2>
      <div>
        <label htmlFor="acc-email" className="field-label">{a.email}</label>
        <input id="acc-email" className="field text-start" value={profile.email} readOnly dir="ltr" />
      </div>
      <div>
        <label htmlFor="acc-name" className="field-label">{a.displayName}</label>
        <input id="acc-name" className="field" required minLength={2} maxLength={80} value={values.displayName} onChange={(e) => set("displayName", e.target.value)} />
      </div>
      <div>
        <label htmlFor="acc-bio" className="field-label">{a.bio}</label>
        <textarea id="acc-bio" rows={4} maxLength={600} className="field resize-y" value={values.bio} onChange={(e) => set("bio", e.target.value)} />
      </div>
      <div>
        <label htmlFor="acc-av" className="field-label">{a.availability}</label>
        <input id="acc-av" className="field" maxLength={200} placeholder={a.availabilityHint} value={values.availability} onChange={(e) => set("availability", e.target.value)} />
      </div>
      <div>
        <label htmlFor="acc-int" className="field-label">{a.interests}</label>
        <input id="acc-int" className="field" aria-describedby="acc-int-hint" value={values.interests} onChange={(e) => set("interests", e.target.value)} />
        <p id="acc-int-hint" className="mt-1.5 text-sm text-muted">{a.interestsHint}</p>
      </div>
      <label className="flex cursor-pointer items-start gap-3">
        <input type="checkbox" className="mt-1.5 size-5 accent-[var(--primary)]" checked={values.isPublic} onChange={(e) => set("isPublic", e.target.checked)} />
        <span>
          <span className="block font-semibold">{a.isPublic}</span>
          <span className="block text-sm text-muted">{a.isPublicHint}</span>
        </span>
      </label>
      <Button type="submit" size="lg" disabled={pending}>{pending ? a.saving : a.save}</Button>
      <Feedback notice={notice} />
    </form>
  );
}
