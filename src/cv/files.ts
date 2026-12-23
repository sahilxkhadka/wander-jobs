// Turns a dropped file into plain text. PDF, Word (.docx), OpenDocument, RTF, web pages and plain text.
import { strFromU8, unzipSync } from "fflate"

export type Why = "empty" | "scan" | "old" | "picture" | "locked" | "odd" | "big" | "nothing" | "slow" | "other"
export class Unreadable extends Error {
  why: Why
  constructor(why: Why) {
    super(why)
    this.why = why
  }
}
type Pdf = typeof import("pdfjs-dist")

const starts = (d: Uint8Array, ...b: number[]) => b.every((x, i) => d[i] === x)
const ascii = (d: Uint8Array, from: number, to: number) => String.fromCharCode(...d.subarray(from, to))
const tidy = (s: string) =>
  s
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()

export async function textOf(d: Uint8Array, pdf: () => Promise<Pdf>): Promise<string> {
  if (!d.length) throw new Unreadable("empty")
  if (d.length > 20e6) throw new Unreadable("big")
  const head = ascii(d, 0, Math.min(1024, d.length))
  if (head.includes("%PDF")) return fromPdf(d, await pdf())
  if (starts(d, 0x50, 0x4b, 3, 4)) return fromZip(d, pdf)
  if (starts(d, 0xd0, 0xcf, 0x11, 0xe0)) throw new Unreadable("old")
  if (head.startsWith("{\\rtf")) return tidy(fromRtf(new TextDecoder("windows-1252").decode(d)))
  if (
    starts(d, 0xff, 0xd8, 0xff) ||
    starts(d, 0x89, 0x50, 0x4e, 0x47) ||
    head.startsWith("GIF8") ||
    head.slice(8, 12) === "WEBP" ||
    /^....ftyp(hei|mif|avi)/.test(head)
  ) {
    throw new Unreadable("picture")
  }
  const zeros = d.subarray(0, 2000).reduce((n, x) => n + (x ? 0 : 1), 0)
  const wide = starts(d, 0xff, 0xfe) || starts(d, 0xfe, 0xff) || zeros > 200
  let t = new TextDecoder(wide ? (starts(d, 0xfe, 0xff) ? "utf-16be" : "utf-16le") : "utf-8").decode(d)
  if (!wide && (t.match(/\ufffd/g)?.length ?? 0) > 5) t = new TextDecoder("windows-1252").decode(d)
  const odd = t.slice(0, 3000).match(/[\u0000-\u0008\u000e-\u001f\ufffd]/g)?.length ?? 0
  if (odd > 30) throw new Unreadable("odd")
  return tidy(/<(html|body|div|p)[\s>]/i.test(t.slice(0, 4000)) ? fromMarkup(t) : t)
}

const names: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  bull: "•",
}
const plainText = (s: string) =>
  s
    .replace(/<[^>]*>/g, "")
    .replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (m, h, n, w) =>
      h ? String.fromCodePoint(parseInt(h, 16)) : n ? String.fromCodePoint(+n) : (names[w] ?? m),
    )
const fromMarkup = (s: string) =>
  plainText(
    s
      .replace(/<(script|style|head)[\s\S]*?<\/\1>/gi, "")
      .replace(/\s+/g, " ")
      .replace(/<li[^>]*>/gi, "\n• ")
      .replace(/<(br|\/p|\/div|\/li|\/h\d|\/tr|\/section|\/ul|\/ol)[^>]*>/gi, "\n")
      .replace(/<\/t[dh]>/gi, "   "),
  )

async function fromZip(d: Uint8Array, pdf: () => Promise<Pdf>) {
  let z: Record<string, Uint8Array>
  try {
    z = unzipSync(d, {
      filter: (f) =>
        /^(word\/document\d*\.xml|content\.xml|QuickLook\/Preview\.pdf|preview\.pdf)$/i.test(f.name) &&
        f.originalSize < 60e6,
    })
  } catch {
    throw new Unreadable("odd")
  }
  const key = Object.keys(z)
  const word = key.find((k) => k.startsWith("word/"))
  const open = z["content.xml"]
  const look = key.find((k) => /\.pdf$/i.test(k))
  if (word) {
    // Text boxes are stored twice, once for old versions of Word.
    const x = strFromU8(z[word])
      .replace(/<mc:Fallback>[\s\S]*?<\/mc:Fallback>/g, "")
      .replace(/<w:(del|instrText)[ >][\s\S]*?<\/w:\1>/g, "")
    const t = tidy(
      plainText(
        x
          .replace(/<w:numPr>[\s\S]*?<\/w:pPr>/g, "• ")
          .replace(/<w:tab\/>|<w:ptab[^>]*>/g, "   ")
          .replace(/<w:(br|cr)[^>]*>|<\/w:p>/g, "\n")
          .replace(/<\/w:tc>/g, "   "),
      ),
    )
    if (!t) throw new Unreadable("scan")
    return t
  }
  if (open) {
    const t = tidy(
      plainText(
        strFromU8(open)
          .replace(/<text:(tab|s)[^>]*>/g, "   ")
          .replace(/<text:list-item[^>]*>/g, "• ")
          .replace(/<text:line-break\/>|<\/text:(p|h)>/g, "\n"),
      ),
    )
    if (!t) throw new Unreadable("scan")
    return t
  }
  if (look) return fromPdf(z[look], await pdf()) // Apple Pages keeps a picture-perfect copy inside
  throw new Unreadable("odd")
}

const fromRtf = (s: string) => {
  let out = ""
  let skip = 0
  const stack: number[] = []
  for (const m of s.matchAll(
    /\\'([\da-f]{2})|\\u(-?\d+) ?\??|\\([a-z]+)(-?\d+)? ?|\\([^a-z\d])|([{}])|([^\\{}\r\n]+)/gi,
  )) {
    if (m[6] === "{") {
      stack.push(skip)
    } else if (m[6] === "}") {
      skip = stack.pop() ?? 0
    } else if (
      m[5] === "*" ||
      (m[3] && /^(fonttbl|colortbl|stylesheet|info|pict|header|footer|themedata|generator|listtable)$/.test(m[3]))
    ) {
      skip = 1
    } else if (skip) continue
    else if (m[1]) out += new TextDecoder("windows-1252").decode(new Uint8Array([parseInt(m[1], 16)]))
    else if (m[2]) out += String.fromCharCode((+m[2] + 65536) % 65536)
    else if (m[3]) {
      out += /^(par|line|sect|page|row)$/.test(m[3])
        ? "\n"
        : m[3] === "tab" || m[3] === "cell"
          ? "   "
          : m[3] === "bullet"
            ? "• "
            : ""
    } else if (m[5]) out += /[\\{}]/.test(m[5]) ? m[5] : m[5] === "~" ? " " : ""
    else if (m[7]) out += m[7]
  }
  return out
}

async function fromPdf(d: Uint8Array, lib: Pdf) {
  let doc
  try {
    doc = await lib.getDocument({
      data: d,
      disableFontFace: true,
      useSystemFonts: false,
      useWorkerFetch: false,
      verbosity: 0,
    } as Parameters<Pdf["getDocument"]>[0]).promise
  } catch (e) {
    throw new Unreadable((e as Error)?.name === "PasswordException" ? "locked" : "odd")
  }
  const pages: string[] = []
  for (let n = 1; n <= Math.min(doc.numPages, 12); n++) {
    const { items } = await (await doc.getPage(n)).getTextContent()
    let out = ""
    let y = 0
    let end = 0
    let size = 10
    for (const it of items) {
      if (!("str" in it)) continue
      const [, b, , k, x, yy] = it.transform as number[]
      const s = Math.hypot(b, k) || it.height || size
      if (!it.str.trim() && !it.width) continue
      if (out) {
        const dy = Math.abs(yy - y)
        const gap = x - end
        if (dy > Math.max(s, size) * 0.5) out += dy > Math.max(s, size) * 2.1 ? "\n\n" : "\n"
        else if (gap > s * 1.8 || gap < -s * 3) out += "   "
        else if (gap > s * 0.14 && !/\s$/.test(out) && !/^\s/.test(it.str)) out += " "
      }
      out += it.str
      y = yy
      end = x + it.width
      size = s
    }
    pages.push(out)
  }
  void doc.cleanup()
  // Headings set with wide gaps come out as "S K I L L S".
  const t = tidy(
    pages
      .join("\n\n")
      .split("\n")
      .map((l) => {
        const w = l.trim().split(/\s+/)
        return w.length > 4 && w.filter((c) => c.length === 1).length / w.length > 0.75
          ? l
              .trim()
              .split(/\s{2,}/)
              .map((p) => p.replace(/\s/g, ""))
              .join(" ")
          : l
      })
      .join("\n"),
  )
  if (t.replace(/\s/g, "").length < 40) throw new Unreadable("scan")
  return t
}
