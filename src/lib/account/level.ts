import { levels, type Level } from "@/lib/types";

export function asLevelValue(value: unknown): Level | null {
  return typeof value === "string" && (levels as string[]).includes(value) ? (value as Level) : null;
}
