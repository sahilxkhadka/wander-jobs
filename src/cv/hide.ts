// The version of a CV that may be sent, after a yes: without the name, contact details and personal details, as far as
// they can be spotted. The visitor sees this text and can change it before anything leaves the browser.
import { plain } from "./brain"
import { HEAD, spans, titled } from "./read"

const MAIL = /[\p{L}\p{N}._%+-]+\s?@\s?[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/giu
const LINK =
  /(?:https?:\/\/|www\.)\S+|\b(?:[a-z0-9-]+\.)*(?:linkedin|github|gitlab|behance|dribbble|medium|facebook|twitter|x|t)\.(?:com|net|me|io)\/\S*|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|org|net|io|dev|me|info|co|app|np|in|uk|de)\/\S+/gi
const CALL = /(?:\+|\(|\b)\d[\d\s().-]{5,}\d\b/g
// Lines that only say who someone is: "Date of birth: ...".
const ABOUT =
  /^\W*(?:(?:full |first |last |sur)?name|date of birth|d\.?o\.?b\.?|birth ?(?:day|date|place)|born|age|gender|sex|nationality|citizenship|marital status|married|religion|caste|father|mother|spouse|husband|wife|passport|national id|driving licen[cs]e no|(?:permanent |temporary |current |home )?address|location|phone|tel|telephone|mobile(?: no| number)?|cell|contact(?: no| number)?|e-?mail|skype|whatsapp|viber|linkedin|github|website|portfolio)(?:'s)?(?: name)?\s*[:|–-]/i
const STREET =
  /\b\d{1,5}[a-z]?,?\s+(?:[\p{L}.'-]+\s+){0,3}(?:street|st|road|rd|avenue|ave|lane|ln|drive|dr|court|ct|way|square|marg|tole)\b\.?/iu
const HELLO = /\b([Mm]y name is|I am|I['’]m)\s+\p{Lu}[\p{L}'’-]+(?:\s\p{Lu}[\p{L}'’-]+)*(?=\s*[,.])/gu
const PAPER = /^(?:curriculum vitae|resume|résumé|cv)$/i

const heading = (t: string) => {
  const h = plain(t)
    .replace(/[^a-z&+ ]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
  return HEAD.find((x) => x[1].test(h))?.[0]
}
const phone = (m: string) => {
  const n = m.replace(/\D/g, "").length
  if (/^\d{1,3}(?: \d{3})+$/.test(m)) return false // 1 200 000
  return n >= 7 && n <= 15 && !spans(m).all && !/^(?:19|20)\d\d\s*[-–.]\s*(?:19|20)\d\d$/.test(m.trim())
}
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
const wordy = (t: string) => t.split(/\s+/).filter(Boolean)
const looksLikeName = (t: string) => {
  const w = wordy(t)
  return w.length > 1 && w.length < 5 && w.every((x) => /^\p{Lu}[\p{L}.'’-]*$/u.test(x)) && !titled(t) && !heading(t)
}

export function hide(text: string): string {
  const raw: string[] = []
  for (const l of text
    .normalize("NFKC")
    .replace(/[\u200b-\u200d\ufeff\u00ad]/g, "")
    .split(/\r\n?|\n/)
    .map((l) => l.replace(/[ \t\u00a0]+/g, " ").trim())
    .filter(Boolean)) {
    // A sentence that was broken over two lines is one line again, the way read.ts does it.
    const last = raw[raw.length - 1]
    if (last && last.length > 45 && !/[.:;!?]$/.test(last) && /^[a-z(&]/.test(l)) raw[raw.length - 1] = last + " " + l
    else raw.push(l)
  }
  // The name is what comes first, before any heading or job title.
  let name = ""
  for (const l of raw.slice(0, 4)) {
    const bit = l.split(/\s+[-–—|•,]\s+|[,|•]/)[0].trim()
    if (PAPER.test(bit)) continue
    if (looksLikeName(bit)) name = bit
    break
  }
  // In a CV with a side column it can come later, right above the job title.
  if (!name) {
    const work = raw.findIndex((l) => l.length < 48 && heading(l) === "work")
    name = raw.slice(0, work < 0 ? 40 : work).find((l, i) => looksLikeName(l) && titled(raw[i + 1] ?? "")) ?? ""
  }
  const said = text.match(/^\W*(?:full )?name\s*[:|–-]\s*(.{3,40})$/im)?.[1].trim()
  const own = [name, said ?? ""].filter((n) => n.length > 2)
  const out: string[] = []
  let top = true
  let skip = false
  let refs = false
  raw.forEach((l, i) => {
    const h = l.length < 48 ? heading(l) : undefined
    if (h) {
      top = false
      // Referees, hobbies and personal details say nothing about work, and often name other people.
      skip = h === "other" && !/certif|licen|award|hono|public|language/i.test(l)
      refs = /refer/i.test(l)
      if (!skip) out.push(l)
      return
    }
    // Contact details in a side column have no end of their own, so the next job or sentence ends them.
    if (skip && !refs && (titled(l) || wordy(l).length > 8)) skip = false
    if (skip || ABOUT.test(l)) return
    let t = l.replace(MAIL, " ").replace(LINK, " ")
    t = t.replace(CALL, (m) => (phone(m) ? " " : m))
    t = t.replace(HELLO, (m, a: string) => (titled(m) ? m : a + " …"))
    const full = t
    for (const n of own) t = t.replace(new RegExp(esc(n).replace(/\s+/g, "\\s+"), "giu"), " ")
    const named = t !== full
    if (top) t = t.replace(STREET, " ")
    t = t
      .replace(/\(\s*\)|\[\s*\]/g, " ")
      .replace(/(?:\s*[|•·,;]\s*){2,}/g, ", ")
      .replace(/^[\s|•·,;:–—-]+(?=[^\s])|[\s|•·,;:–—-]+$/g, "")
      .replace(/\s+/g, " ")
      .trim()
    // Above the first heading, a few words that don't name a job are usually a place or the rest of a name.
    if (top && !named && i < 8 && wordy(t).length < 5 && !titled(t) && !/\d{4}/.test(t)) return
    if (/[\p{L}\p{N}]{2}/u.test(t)) out.push(t)
  })
  return out.join("\n").slice(0, 9000)
}
