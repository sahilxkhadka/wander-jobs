// The page's side of reading a CV: hands it to the worker, or reads it right here when workers aren't allowed.
import type { Ask, Tell } from "./worker"
import type { Why } from "./files"
import type { Reading } from "./read"
import type { Like } from "./kind"

export type Answer = { done: Reading } | { fail: Why; like?: Like; maybe?: boolean }

const base = () => new URL("cv/", document.baseURI).href
type Local = typeof globalThis & { cvRead?: (a: Ask, tell: (t: Tell) => void) => void }

// Fetches the language model early, while someone is still looking for their file.
let ready = false
export const warm = () => {
  if (ready || location.protocol === "file:") return
  ready = true
  void fetch(base() + "meanings.json", { priority: "low" } as RequestInit).catch(() => {
    ready = false
  })
}

/** Reads a CV, or says what the file is instead. With sure, it skips the question whether it is a CV at all. */
export async function readCv(input: File | string, sure = false): Promise<Answer> {
  if (typeof input !== "string" && input.size > 20e6) return { fail: "big" }
  let file: ArrayBuffer | undefined
  if (typeof input !== "string") {
    try {
      file = await input.arrayBuffer()
    } catch {
      return { fail: "odd" }
    }
  }
  const ask: Ask = { base: base(), file, text: typeof input === "string" ? input : undefined, sure }
  const slow = new Promise<Answer>((ok) => setTimeout(() => ok({ fail: "slow" }), 60000))
  return Promise.race([slow, beside(ask).catch(() => here(ask))])
}
const beside = (ask: Ask) =>
  new Promise<Answer>((ok, no) => {
    const w = new Worker(ask.base + "reader.js")
    let alive = false
    w.onmessage = (e: MessageEvent<Tell>) => {
      alive = true
      if ("done" in e.data || "fail" in e.data) {
        ok(e.data)
        w.terminate()
      }
    } // the PDF library says hello on the same line, so listen only for the answer
    w.onerror = () => {
      w.terminate()
      no()
    }
    setTimeout(() => {
      if (!alive) {
        w.terminate()
        no()
      }
    }, 12000)
    w.postMessage(ask)
  })
const here = async (ask: Ask) => {
  const me = globalThis as Local
  try {
    if (!me.cvRead) {
      await new Promise((ok, no) => {
        const s = document.createElement("script")
        s.src = ask.base + "reader.js"
        s.charset = "utf-8"
        s.onload = ok
        s.onerror = no
        document.head.append(s)
      })
    }
  } catch {
    return { fail: "slow" as Why }
  }
  return new Promise<Answer>((ok) =>
    me.cvRead!(ask, (t) => {
      if (!("step" in t)) ok(t)
    }),
  )
}
