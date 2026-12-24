import { create } from "zustand"
import { ASKS, JOBS, SKILLS, WORK, jobOf } from "./data/report"
import type { Me } from "./cv/me"
import type { Like } from "./cv/kind"

const load = <T>(k: string, d: T): T => {
  try {
    const v = JSON.parse(localStorage.getItem("tj-" + k)!)
    return v ?? d
  } catch {
    return d
  }
}
const save = (k: string, v: unknown) => {
  try {
    localStorage.setItem("tj-" + k, JSON.stringify(v))
  } catch {
    /* private window */
  }
}
// Narrow or upright screens get the phone layout. The same rule is in index.css.
export const phone = matchMedia(
  "not (((min-width:700px) and (min-aspect-ratio:9/10)) or ((min-width:560px) and (min-aspect-ratio:3/2)))",
)
// A phone on its side: hardly any height for speech bubbles.
export const low = matchMedia("(max-height:520px)")
export const calm = matchMedia("(prefers-reduced-motion:reduce)").matches

export type State = {
  act: string
  job: string
  picked: boolean
  query: string
  speaker: number
  asked: number
  guess: number
  open: boolean
  said: number[]
  stuck: string[]
  skill: string
  lights: boolean
  shrinking: boolean
  place: string
  voice: number // whose forecast is explaining itself, -1 for nobody
  duty: number // which of your eight tasks is open, -1 for none
  adsIn: string // where the job ads are counted
  country: number
  zoom: 0 | 1 | 2 // the globe: from afar, closer, as close as it gets
  done: string[]
  end: boolean
  say: { i: number; text: string; k: number } | null
  ready: boolean
  flat: boolean
  // odd: the last file didn't look like a CV. was: the CV that was here before it.
  // Your next move: what the CV said, what the page is doing with it, whose way you are looking at, which stone is open, the move being planned, and how far you have walked.
  cv: Me | null
  busy: "" | "drag" | "read" | "ask"
  fail: string
  note: string // why the careful reading didn't happen
  odd: { like: Like; maybe: boolean } | null
  was: Me | null
  to: string
  stone: string
  goal: string
  leg: number
}
const job0 = load("role", "")
const known = JOBS.some((j) => j.id === job0)
const cv0 = load<Me | null>("cv", null)
const goal0 = load("goal", "")
export const useStore = create<State>(() => ({
  act: "start",
  job: known ? job0 : "swe",
  picked: known,
  query: "",
  speaker: 0,
  asked: 0,
  guess: 50,
  open: false,
  said: [],
  stuck: load<string[]>("stickers", []).filter((s) => SKILLS.some((k) => k.id === s)),
  skill: "",
  lights: false,
  shrinking: known && jobOf(job0).net < 0,
  place: "",
  voice: -1,
  duty: -1,
  adsIn: "US",
  country: 0,
  zoom: 0,
  done: load<string[]>("steps", []),
  end: false,
  say: null,
  ready: false,
  flat: false,
  cv: cv0?.have ? { ...cv0, lines: [], added: cv0.added ?? [] } : null,
  busy: "",
  fail: "",
  note: "",
  odd: null,
  was: null,
  to: "",
  stone: "",
  leg: -1,
  goal: JOBS.some((j) => j.id === goal0) ? goal0 : "",
}))
export const get = useStore.getState
export const put = (s: Partial<State>) => {
  useStore.setState(s)
  if ("job" in s) save("role", s.job)
  if ("stuck" in s) save("stickers", s.stuck)
  if ("done" in s) save("steps", s.done)
  if ("goal" in s) save("goal", s.goal)
  // Only what was found is kept for the next visit, never the words of the CV.
  if ("cv" in s) {
    if (s.cv) {
      save("cv", {
        ...s.cv,
        lines: [],
        send: undefined,
        have: Object.fromEntries(Object.entries(s.cv.have).map(([k, v]) => [k, { s: v.s, line: "", hit: "" }])),
      })
    } else {
      try {
        localStorage.removeItem("tj-cv")
      } catch {
        /* private window */
      }
    }
  }
}
// Values that move every frame stay out of React.
export const live = { p: 0, sweep: 0, years: 0, copy: {} as Record<string, number> } // copy: where the words end, in pixels from the top
export const job = () => jobOf(get().job)
export const ask = () => ASKS[Math.min(get().asked, ASKS.length - 1)]
export const split = () => WORK[get().shrinking ? "shrinking" : "growing"]
let bub = 0
let off = 0
export const say = (i: number, text: string, ms = 4200) => {
  clearTimeout(off)
  put({ say: { i, text, k: ++bub } })
  off = window.setTimeout(() => put({ say: null }), ms)
}
export const hush = () => {
  clearTimeout(off)
  if (get().say) put({ say: null })
}
