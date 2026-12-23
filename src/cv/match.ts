// Puts a person next to each of the 28 jobs: what they already do, what they'd have to learn, and how long that might take.
// The time is this site's own rough guess, in months of learning on the side.
import { ABILITIES, FAMILIES, MADE_OF } from "./know"
import { JOBS } from "../data/report"

export type Have = Record<string, { s: number }>
export type Fit = { id: string; fit: number; have: string[]; learn: string[]; months: number; net: number }
export type Picks = { near: Fit; best?: Fit; brave?: Fit }
const size = Object.fromEntries(ABILITIES.map((a) => [a.id, a.size]))
const COST = [[], [0, 0.3, 0.7, 1.4], [0, 0.8, 2, 4.5], [0, 1.8, 4, 9]] // months: how much the job leans on it, then how big it is
export const KNOWN = 0.5 // from here on we say "you already do this"

const ease = (id: string, have: Have) => {
  // 0 when it's all new, up to 0.6 when you know its neighbours
  let best = 0
  for (const f of FAMILIES) {
    if (f.includes(id)) {
      const l = f
        .filter((x) => x !== id)
        .map((x) => have[x]?.s ?? 0)
        .sort((a, b) => b - a)
      best = Math.max(best, (l[0] + l[1] + l[2]) / 3)
    }
  }
  return best * 0.6
}
export function fits(have: Have): Fit[] {
  return JOBS.map((j) => {
    let all = 0
    let got = 0
    let months = 0
    const h: [string, number][] = []
    const m: [string, number][] = []
    for (const [id, w] of MADE_OF[j.id]) {
      const s = Math.min(1, (have[id]?.s ?? 0) * 1.15)
      all += w
      got += w * s
      if ((have[id]?.s ?? 0) >= KNOWN) h.push([id, w * 10 + s])
      else m.push([id, w * 10 - size[id]])
      months += Math.max(0, 1 - s) * COST[w][size[id]] * (1 - ease(id, have))
    }
    const order = (l: [string, number][]) => l.sort((a, b) => b[1] - a[1]).map((x) => x[0])
    return {
      id: j.id,
      fit: got / all,
      have: order(h),
      learn: order(m),
      months: Math.round(months * 10) / 10,
      net: j.net,
    }
  }).sort((a, b) => a.months - b.months || b.fit - a.fit)
}
export const span = (m: number) =>
  m < 0.8
    ? "a few weeks"
    : m < 2
      ? "a month or two"
      : m < 4.5
        ? "a few months"
        : m < 8
          ? "about half a year"
          : m < 14
            ? "about a year"
            : m < 24
              ? "a year or two"
              : "a few years"

// Up to three moves: the closest match that isn't shrinking, one that's growing fast and still close, and a bold one.
// A move only counts when it uses something you can do already. If there isn't one, it's better to say nothing.
// Nobody is sent backwards from an engineering job to the help desk, or into running a department in their first years. Rare jobs, and running security, need a better reason.
const SENIOR: Record<string, number> = { sec: 5, dt: 5, prod: 2, pm: 2 }
const RARE: Record<string, number> = { bc: 0.15, sec: 0.12, rob: 0.1 }
export function picks(all: Fit[], now: string, years: number): Picks {
  const o = all.filter((f) => f.id !== now && !(f.id === "ict" && now) && years >= (SENIOR[f.id] ?? 0))
  const close = (f: Fit) => 1 / (1 + f.months / 9)
  const grow = (f: Fit) => (Math.min(f.net, 40) + 10) / 50
  const top = (l: Fit[], v: (f: Fit) => number): Fit | undefined =>
    l.sort((a, b) => v(b) - (RARE[b.id] ?? 0) - v(a) + (RARE[a.id] ?? 0))[0]
  const near = top(
    o.filter((f) => f.net > 0),
    (f) => close(f) * 0.8 + f.fit * 1.2 + grow(f) * 0.15,
  )!
  let best = top(
    o.filter((f) => f !== near && f.net >= 14 && f.months < 15 && f.fit >= 0.1 && f.have.length > 0),
    (f) => close(f) * 0.6 + f.fit * 1.4 + grow(f) * 0.5 + (f.have.length > 1 ? 0.15 : 0),
  )
  let brave = top(
    o.filter(
      (f) =>
        f !== near &&
        f !== best &&
        f.net >= 23 &&
        f.months > near.months &&
        f.months < 18 &&
        f.fit >= 0.1 &&
        f.have.length > 0,
    ),
    (f) => close(f) * 0.4 + f.fit * 1.2 + grow(f) * 0.8,
  )
  if (best && brave && best.months > brave.months) [best, brave] = [brave, best] // the longer way is the bolder one
  return { near, best, brave }
}
