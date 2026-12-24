// Reads a CV more carefully, with a language model on Cloudflare Workers AI. Only runs after the visitor said yes.
// The text is passed on and forgotten: nothing here stores it or writes it to a log.
// Without the two settings below the page never offers this, and everything else works as before.
import { ask, MODELS, MOST, Refused } from "../server/ask.js"

const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token, CV_MODEL: model = MODELS[0] } = process.env
const on = !!account && !!token
const say = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } })

// A few readings per visitor, so one person can't use up everyone's free allowance. Kept in memory only.
const EACH = 5
const SPAN = 60 * 60 * 1000
const seen = new Map()
const often = (who) => {
  const now = Date.now()
  for (const [k, l] of seen) if (l.at(-1) < now - SPAN) seen.delete(k)
  const l = (seen.get(who) ?? []).filter((t) => t > now - SPAN)
  if (l.length >= EACH) return true
  seen.set(who, [...l, now])
  return false
}

/** Whether careful reading is set up here. */
export const GET = () => say({ on })

export async function POST(request) {
  if (!on) return say({ fail: "down" }, 503)
  const site = request.headers.get("sec-fetch-site")
  if (site && site !== "same-origin") return say({ fail: "down" }, 403)
  if (+(request.headers.get("content-length") ?? 0) > MOST * 5) return say({ fail: "down" }, 413)
  let text
  try {
    text = (await request.json()).text
  } catch {
    /* not JSON */
  }
  if (typeof text !== "string" || text.trim().length < 30) return say({ fail: "down" }, 400)
  if (often(request.headers.get("x-real-ip") ?? "")) return say({ fail: "often" }, 429)
  try {
    const { found } = await ask(text, { account, token, model })
    return say({ found })
  } catch (e) {
    const why = e instanceof Refused ? e.why : "down"
    // Only the status, because an error message could repeat part of the CV.
    if (why === "down") console.error("careful reading failed, status", e.status ?? 0)
    return say({ fail: why }, 503)
  }
}
