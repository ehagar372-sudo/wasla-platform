import { CheckCircle2, TriangleAlert } from "lucide-react";
import type { ActionResult } from "@/app/actions/profile";
import type { Dict } from "@/lib/i18n/dictionaries";

export type Notice = { ok: boolean; text: string } | null;

export function noticeFor(result: ActionResult, a: Dict["account"], okText: string): Notice {
  if (result === "success") return { ok: true, text: okText };
  const map: Record<Exclude<ActionResult, "success">, string> = {
    invalid: a.invalid,
    unauthorized: a.unauthorized,
    unconfigured: a.unconfigured,
    duplicate: a.duplicate,
    error: a.error,
  };
  return { ok: false, text: map[result] };
}

export function Feedback({ notice }: { notice: Notice }) {
  if (!notice) return null;
  const Icon = notice.ok ? CheckCircle2 : TriangleAlert;
  return (
    <p
      role={notice.ok ? "status" : "alert"}
      className={`enter enter-fade mt-4 flex items-start gap-3 rounded-2xl p-4 text-sm leading-7 ${notice.ok ? "bg-success/15" : "bg-danger/15"}`}
    >
      <Icon className={`mt-1 size-4 shrink-0 ${notice.ok ? "text-success" : "text-danger"}`} aria-hidden="true" />
      {notice.text}
    </p>
  );
}
