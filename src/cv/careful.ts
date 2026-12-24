// The careful reading: a language model on a server reads the text the visitor agreed to send. It only says which
// abilities it saw and in which line. Which jobs fit is still worked out here, by the same code as always.
import type { Proof } from "./read"
import { MADE_OF } from "./know"

export type Seen = { id: string; line: string; level: number }
export type No = "full" | "often" | "down"

const URL = "api/read"
let on: Promise<boolean> | null = null
/** Whether this copy of the site has careful reading set up. */
export const able = () =>
  (on ??= fetch(URL)
    .then((r) => r.json())
    .then((x: { on?: boolean }) => x.on === true)
    .catch(() => false))

export async function carefully(text: string): Promise<{ found: Seen[] } | { fail: No }> {
  try {
    const r = await fetch(URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout(50000),
    })
    const x = (await r.json()) as { found?: Seen[]; fail?: No }
    return x.found ? { found: x.found } : { fail: x.fail ?? "down" }
  } catch {
    return { fail: "down" }
  }
}

const SURE = [0, 0.42, 0.74, 0.92]
/** Both readings together. What both saw is surest. What only the quick one saw counts for less, except the tools it knows by name. */
export function both(have: Record<string, Proof>, found: Seen[], job = ""): Record<string, Proof> {
  const out: Record<string, Proof> = {}
  const heart = new Set((MADE_OF[job] ?? []).filter((x) => x[1] === 3).map((x) => x[0]))
  for (const [id, p] of Object.entries(have)) {
    out[id] = { ...p, s: heart.has(id) ? p.s : p.s * 0.6 }
  }
  for (const { id, line, level } of found) {
    const old = have[id]
    const s = SURE[level] ?? 0
    out[id] = {
      s: old ? Math.min(1, 1 - (1 - Math.max(s, old.s)) * (1 - Math.min(s, old.s) * 0.4)) : s,
      line,
      hit: old?.hit ?? "",
    }
  }
  return out
}
