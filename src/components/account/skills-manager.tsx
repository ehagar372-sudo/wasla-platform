"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { addUserSkill, deleteUserSkill, updateUserSkill } from "@/app/actions/skills";
import { useI18n } from "@/lib/i18n/provider";
import { levels, type Level } from "@/lib/types";
import type { CatalogSkill, MySkill } from "@/lib/account/data";
import { Button } from "@/components/ui/button";
import { Feedback, noticeFor, type Notice } from "./feedback";

function LevelSelect({ id, value, onChange }: { id: string; value: Level | null; onChange: (v: Level | null) => void }) {
  const { t } = useI18n();
  return (
    <select id={id} className="field" value={value ?? ""} onChange={(e) => onChange((e.target.value || null) as Level | null)}>
      <option value="">{t.account.noLevel}</option>
      {levels.map((l) => (
        <option key={l} value={l}>{t.common.levels[l]}</option>
      ))}
    </select>
  );
}

function SkillRow({ skill }: { skill: MySkill }) {
  const { t } = useI18n();
  const a = t.account;
  const [level, setLevel] = useState<Level | null>(skill.level);
  const [description, setDescription] = useState(skill.description);
  const [isAvailable, setAvailable] = useState(skill.isAvailable);
  const [notice, setNotice] = useState<Notice>(null);
  const [pending, start] = useTransition();
  const dirty = level !== skill.level || description !== skill.description || isAvailable !== skill.isAvailable;

  return (
    <li className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-bold">{skill.title}</h3>
        <button
          type="button"
          disabled={pending}
          aria-label={`${a.remove}: ${skill.title}`}
          onClick={() => {
            if (!window.confirm(a.confirmRemove)) return;
            start(async () => setNotice(noticeFor(await deleteUserSkill(skill.id), a, a.removed)));
          }}
          className="grid size-9 place-items-center rounded-full text-danger transition-colors hover:bg-danger/15"
        >
          <Trash2 className="size-4" aria-hidden="true" />
        </button>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {skill.kind === "offer" && (
          <div>
            <label htmlFor={`lv-${skill.id}`} className="field-label">{a.level}</label>
            <LevelSelect id={`lv-${skill.id}`} value={level} onChange={setLevel} />
          </div>
        )}
        <div className={skill.kind === "offer" ? "" : "sm:col-span-2"}>
          <label htmlFor={`ds-${skill.id}`} className="field-label">{a.description}</label>
          <input id={`ds-${skill.id}`} className="field" maxLength={800} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
          <input type="checkbox" className="size-4 accent-[var(--primary)]" checked={isAvailable} onChange={(e) => setAvailable(e.target.checked)} />
          {a.available}
        </label>
        <Button
          size="sm"
          variant="secondary"
          disabled={!dirty || pending}
          onClick={() => {
            setNotice(null);
            start(async () => setNotice(noticeFor(await updateUserSkill({ id: skill.id, level: skill.kind === "offer" ? level : null, description, isAvailable }), a, a.saved)));
          }}
        >
          {pending ? a.saving : a.save}
        </Button>
      </div>
      <Feedback notice={notice} />
    </li>
  );
}

function AddSkill({ catalog }: { catalog: CatalogSkill[] }) {
  const { t } = useI18n();
  const a = t.account;
  const [skillId, setSkillId] = useState("");
  const [kind, setKind] = useState<"offer" | "want">("offer");
  const [level, setLevel] = useState<Level | null>(null);
  const [description, setDescription] = useState("");
  const [notice, setNotice] = useState<Notice>(null);
  const [pending, start] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    start(async () => {
      const result = await addUserSkill({ skillId, kind, level: kind === "offer" ? level : null, description });
      setNotice(noticeFor(result, a, a.added));
      if (result === "success") {
        setSkillId("");
        setDescription("");
        setLevel(null);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-6">
      <h3 className="text-lg font-bold">{a.addTitle}</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="add-skill" className="field-label">{a.chooseSkill}</label>
          <select id="add-skill" required className="field" value={skillId} onChange={(e) => setSkillId(e.target.value)}>
            <option value="">—</option>
            {catalog.map((s) => (
              <option key={s.id} value={s.id}>{s.category ? `${s.category} · ${s.title}` : s.title}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="add-kind" className="field-label">{a.kind}</label>
          <select id="add-kind" className="field" value={kind} onChange={(e) => setKind(e.target.value as "offer" | "want")}>
            <option value="offer">{a.kindOffer}</option>
            <option value="want">{a.kindWant}</option>
          </select>
        </div>
        {kind === "offer" && (
          <div>
            <label htmlFor="add-level" className="field-label">{a.level}</label>
            <LevelSelect id="add-level" value={level} onChange={setLevel} />
          </div>
        )}
        <div className={kind === "offer" ? "" : "sm:col-span-2"}>
          <label htmlFor="add-desc" className="field-label">{a.description}</label>
          <input id="add-desc" className="field" maxLength={800} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
      </div>
      <Button type="submit" disabled={pending || !skillId}>{pending ? a.adding : a.add}</Button>
      <Feedback notice={notice} />
    </form>
  );
}

export function SkillsManager({ skills, catalog }: { skills: MySkill[]; catalog: CatalogSkill[] }) {
  const { t } = useI18n();
  const a = t.account;
  const groups = [
    { kind: "offer" as const, title: a.offers, empty: a.noOffers },
    { kind: "want" as const, title: a.wants, empty: a.noWants },
  ];
  return (
    <div className="space-y-8">
      {groups.map((g) => {
        const items = skills.filter((s) => s.kind === g.kind);
        return (
          <section key={g.kind} aria-labelledby={`grp-${g.kind}`}>
            <h2 id={`grp-${g.kind}`} className="mb-4 text-xl font-bold">{g.title}</h2>
            {items.length > 0 ? (
              <ul className="grid gap-4">{items.map((s) => <SkillRow key={`${s.id}-${s.level}-${s.description}-${s.isAvailable}`} skill={s} />)}</ul>
            ) : (
              <p className="card p-6 text-muted">{g.empty}</p>
            )}
          </section>
        );
      })}
      <AddSkill catalog={catalog} />
    </div>
  );
}
