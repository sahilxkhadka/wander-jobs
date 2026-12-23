// A tiny language model that runs on the visitor's own device: it turns a sentence into 256 numbers,
// so two sentences that mean the same thing land close together even when they share no words.
export type Meanings = { parts: number; size: number; words: string; scale: number[]; books: string; codes: string }
export type Brain = { read: (s: string) => Float32Array | null }

const bytes = (s: string) => {
  const b = atob(s)
  const n = b.length
  const a = new Uint8Array(n)
  for (let i = 0; i < n; i++) a[i] = b.charCodeAt(i)
  return a
}

export function wake(m: Meanings): Brain {
  const id = new Map<string, number>()
  const { parts, size, scale } = m
  m.words.split(" ").forEach((w, i) => id.set(w, i))
  const codes = bytes(m.codes)
  const books = new Int8Array(bytes(m.books).buffer)
  const dim = parts * size
  // Words are cut into the pieces the model knows, longest first.
  const cut = (w: string, add: (i: number) => void) => {
    for (let i = 0; i < w.length;) {
      let j = w.length
      let k: number | undefined
      for (; j > i; j--) if ((k = id.get((i ? "##" : "") + w.slice(i, j))) !== undefined) break
      if (k === undefined) return
      add(k)
      i = j
    }
  }
  const read = (s: string) => {
    const v = new Float32Array(dim)
    let n = 0
    for (const w of plain(s).match(/[a-z0-9]+|[!-/:-@[-`{-~]/g) ?? []) {
      cut(w.slice(0, 40), (i) => {
        n++
        for (let p = 0; p < parts; p++) {
          const at = (p * 256 + codes[i * parts + p]) * size
          const k = scale[p] / 127
          for (let d = 0; d < size; d++) v[p * size + d] += books[at + d] * k
        }
      })
    }
    if (!n) return null
    let l = 0
    for (let d = 0; d < dim; d++) l += v[d] * v[d]
    l = Math.sqrt(l) || 1
    for (let d = 0; d < dim; d++) v[d] /= l
    return v
  }
  return { read }
}
export const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
export const near = (a: Float32Array, b: Float32Array) => {
  let s = 0
  for (let i = 0; i < a.length; i++) s += a[i] * b[i]
  return s
}
