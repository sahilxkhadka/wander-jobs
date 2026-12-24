// Reads a CV beside the page, so the crowd keeps moving. If the browser won't allow a worker, the page runs the same code itself.
import { wake, type Brain, type Meanings } from "./brain"
import { textOf, Unreadable, type Why } from "./files"
import { kindOf, type Like } from "./kind"
import { hide } from "./hide"
import { understand, type Reading } from "./read"

export type Ask = { base: string; file?: ArrayBuffer; text?: string; sure?: boolean } // sure: they told us it is a CV
export type Tell = { step: "open" | "read" } | { done: Reading } | { fail: Why; like?: Like; maybe?: boolean }
type Page = typeof globalThis & {
  cvPdf?: typeof import("pdfjs-dist")
  importScripts?: (u: string) => void
  cvRead?: typeof run
}
const me = globalThis as Page
const alone = typeof document === "undefined"

const pdf = async (base: string) => {
  if (!me.cvPdf) {
    const src = base + "pdf.js"
    if (alone) me.importScripts!(src)
    else {
      await new Promise((ok, no) => {
        const s = document.createElement("script")
        s.src = src
        s.charset = "utf-8"
        s.onload = ok
        s.onerror = no
        document.head.append(s)
      })
    }
  }
  return me.cvPdf!
}
let brain: Promise<{ b: Brain; usual: Record<string, [number, number]> } | null> | null = null
const learn = (base: string) =>
  (brain ??= fetch(base + "meanings.json")
    .then((r) => {
      if (!r.ok) throw 0
      return r.json()
    })
    .then((m: Meanings & { usual: Record<string, [number, number]> }) => ({ b: wake(m), usual: m.usual }))
    .catch(() => {
      brain = null
      return null
    }))

async function run(ask: Ask, tell: (t: Tell) => void) {
  try {
    tell({ step: "open" })
    const mind = learn(ask.base)
    const text = ask.text ?? (await textOf(new Uint8Array(ask.file!), () => pdf(ask.base)))
    tell({ step: "read" })
    if (text.replace(/\s/g, "").length < 30) throw new Unreadable("nothing")
    if (!ask.sure) {
      const k = kindOf(text)
      if (k.is !== "cv") return tell({ fail: "other", like: k.like, maybe: k.is === "maybe" })
    }
    const m = await mind
    const r = understand(text.slice(0, 60000), m?.b ?? null, m?.usual)
    if (Object.keys(r.have).length < 2 && !r.title) throw new Unreadable("nothing")
    tell({ done: { ...r, send: hide(text) } })
  } catch (e) {
    tell({ fail: e instanceof Unreadable ? e.why : "odd" })
  }
}
if (alone) onmessage = (e: MessageEvent<Ask>) => run(e.data, (t) => postMessage(t))
else me.cvRead = run
