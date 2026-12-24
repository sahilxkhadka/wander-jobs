import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { RippleButton } from "@/components/magicui/ripple-button"
import { cn } from "@/lib/utils"
import { able, both, carefully, type No } from "../cv/careful"
import { readCv, warm } from "../cv/client"
import type { Why } from "../cv/files"
import type { Like } from "../cv/kind"
import { MADE_OF, SHOWN } from "../cv/know"
import { KNOWN, span } from "../cv/match"
import { inside } from "../cv/words"
import { ability, bestLine, fromCv, fromGuess, jobAt, movesOf, road, short, stickersOf, type Me } from "../cv/me"
import { jobOf } from "../data/report"
import { fx } from "../sound"
import { calm, get, low, phone, put, useStore } from "../state"
import { AFTER, listen, nameSheet, roadAt, standIn, walkTo, within } from "../world/move"
import { confetti } from "../world/scenes"
import { Roadmap, RoadmapNote } from "./roadmap"
import {
  above,
  an,
  Bubble,
  goTo,
  Panel,
  pill,
  Pin,
  Rise,
  ScrollTrigger,
  Src,
  stage,
  Title,
  useLow,
  useMob,
} from "./kit"

const SORRY: Record<Exclude<Why, "other">, string> = {
  empty: "That file is empty.",
  scan: "That one is a picture of a page, so there are no words in it to read. Paste the text instead.",
  old: "That’s the old Word format. Save it as .docx or PDF, or paste the text.",
  picture: "That’s a photo, and I can’t read words in photos. Paste the text instead.",
  locked: "That file has a password on it. Save a copy without one, or paste the text.",
  odd: "I can’t open that kind of file. PDF, Word and plain text work.",
  big: "That file is over 20 MB. Save a smaller copy, or paste the text.",
  nothing: "I couldn’t find any work in there. Is it the right file? You can also paste the text.",
  slow: "That took too long. Try again, or paste the text.",
}
// When the file isn't a CV: what it looks like, and what to do about it.
const LOOKS: Record<Like, [string, string]> = {
  ad: ["That looks like a job ad", "Drop your own CV and see which jobs are within reach."],
  letter: ["That looks like a letter", "Drop the CV that goes with it."],
  bill: ["That looks like a bill", "I need your CV, the one with your jobs and dates in it."],
  law: ["That looks like a contract", "I need your CV, the one with your jobs and dates in it."],
  paper: ["That looks like a report", "I need your CV, the one with your jobs and dates in it."],
  advice: ["That’s about writing CVs", "I need your own CV."],
  school: ["That looks like schoolwork", "I need your CV, the one with your jobs and dates in it."],
  code: ["That looks like code", "I need your CV, the one with your jobs and dates in it."],
  "": ["That doesn’t look like a CV", "I’m looking for the one with your jobs, dates and skills in it."],
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
let input: HTMLInputElement | null = null
let quick = false
let found: (id: string) => void = () => {}
export const choose = () => {
  quick = false
  warm()
  input?.click()
}
// From the first two scenes: the CV finds your sign first, and from there it is one tap to your next job.
export const findMe = () => {
  choose()
  quick = true
}
export const setOnFound = (f: typeof found) => {
  found = f
}

// From a dropped file to a crowd holding signs.
let turn = 0
let last: File | string = ""
async function take(from: File | string, find = false, sure = false) {
  const mine = ++turn
  const was = get().cv ?? get().was
  const t = performance.now()
  nameSheet(typeof from === "string" ? "Your CV" : from.name.replace(/\.\w+$/, ""))
  goTo(find ? "job" : "move")
  last = from
  put({ busy: "read", fail: "", note: "", odd: null, to: "", stone: "" })
  fx.pop()
  const r = await readCv(from, sure)
  await wait(Math.max(0, (calm ? 0 : 1700) - (performance.now() - t)))
  if (mine !== turn) return
  if ("fail" in r) {
    // The CV from before stays in the browser, so a wrong file never costs you your results.
    goTo("move")
    useStore.setState({
      busy: "",
      fail: r.fail === "other" ? "" : SORRY[r.fail],
      odd: r.fail === "other" ? { like: r.like ?? "", maybe: !!r.maybe } : null,
      cv: null,
      was,
    })
    fx.no()
    return
  }
  settle(fromCv(r.done), find)
}
// The careful reading. Only runs when the visitor pressed yes, with the text they saw.
const NO: Record<No, string> = {
  full: "The careful reader is full for today, so this is still the quick reading.",
  often: "You’ve had a few careful readings already. Try again in an hour.",
  down: "The careful reader didn’t answer, so this is still the quick reading.",
}
async function closer(text: string) {
  const me = get().cv
  if (!me || me.guess) return
  const mine = ++turn
  put({ busy: "ask", note: "", to: "", stone: "" })
  fx.pop()
  const r = await carefully(text)
  if (mine !== turn) return
  if ("fail" in r) {
    put({ busy: "", note: NO[r.fail] })
    standIn(stage())
    return fx.no()
  }
  const have = both(me.have, r.found, me.id)
  const more = Object.keys(have).filter((k) => have[k].s >= KNOWN && (me.have[k]?.s ?? 0) < KNOWN).length
  settle({ ...me, have, close: more, send: undefined })
}
const stay = () => {
  turn++
  put({ busy: "" })
  standIn(stage())
  fx.click()
}
function settle(me: Me, find = false) {
  if (!me.guess) {
    const { stuck, cv } = get()
    const own = stickersOf(me)
    me.added = own.filter((k) => !stuck.includes(k) || cv?.added.includes(k))
    put({ stuck: [...new Set([...stuck, ...own])] })
  }
  const next = {
    cv: me,
    busy: "",
    fail: "",
    note: "",
    odd: null,
    was: null,
    to: "",
    stone: "",
    goal: movesOf(me).picks.near.id,
    done: [],
    end: false,
  } as const
  if (find && me.id && get().act === "job") {
    put({ ...next, done: [] })
    return found(me.id)
  }
  if (me.id && !me.guess) put({ job: me.id, picked: true, shrinking: jobOf(me.id).net < 0 })
  goTo("move")
  const s = stage()
  const you = s?.crowd.all[s.crowd.you]
  const at = you && [you.x, you.z]
  put({ ...next, done: [] })
  standIn(s)
  fx.yes()
  if (at && !calm) confetti.burst(at[0], 5, at[1], 90)
}
// Without a CV the page starts from the job you picked, so there is always something to see. Whoever starts over gets the
// question instead, until they pick another job.
let over = ""
const guess = () => {
  const { cv, busy, fail, odd, was, picked, job, stuck } = get()
  if (!picked || busy || fail || odd || was || over === job) return
  if (cv && (!cv.guess || cv.id === job)) return
  const me = fromGuess(job, stuck)
  put({ cv: me, to: "", stone: "", goal: movesOf(me).picks.near.id, done: [], end: false })
}
const forget = () => {
  over = get().job
  const { cv, stuck } = get()
  put({
    cv: null,
    to: "",
    stone: "",
    goal: "",
    done: [],
    fail: "",
    note: "",
    odd: null,
    was: null,
    stuck: stuck.filter((k) => !cv?.added.includes(k)),
  })
  standIn(stage())
  goTo("move")
  fx.peel()
}
const undo = () => {
  const { was } = get()
  if (was) {
    put({ cv: was, was: null, fail: "", odd: null })
    standIn(stage())
    fx.yes()
  }
}
const visit = (id: string) => {
  const s = stage()
  if (s) s.since = 0
  put({ to: id, stone: "", goal: id, done: id === get().goal ? get().done : [] })
  fx.pop()
}
const back = () => {
  put({ to: "", stone: "" })
  fx.click()
}

// A file can be dropped anywhere on the page. In this scene it can also be pasted.
export function useDrop() {
  useEffect(() => {
    let out = 0
    const file = (e: DragEvent) => e.dataTransfer?.types.includes("Files")
    const over = (e: DragEvent) => {
      if (!file(e)) return
      e.preventDefault()
      e.dataTransfer!.dropEffect = "copy"
      clearTimeout(out)
      out = window.setTimeout(() => {
        if (get().busy === "drag") put({ busy: "" })
      }, 600)
      if (get().busy) return
      warm()
      if (get().act !== "move") goTo("move")
      put({ busy: "drag", to: "", stone: "", fail: "" })
    }
    const drop = (e: DragEvent) => {
      if (!file(e)) return
      e.preventDefault()
      clearTimeout(out)
      const f = e.dataTransfer!.files[0]
      if (f) void take(f)
      else put({ busy: "" })
    }
    const paste = (e: ClipboardEvent) => {
      if (get().act !== "move" || (e.target as HTMLElement).closest?.("input,textarea")) return
      const f = e.clipboardData?.files[0]
      const t = e.clipboardData?.getData("text") ?? ""
      if (f || t.length > 80) void take(f ?? t)
    }
    addEventListener("dragenter", over)
    addEventListener("dragover", over)
    addEventListener("drop", drop)
    addEventListener("paste", paste)
    return () => {
      removeEventListener("dragenter", over)
      removeEventListener("dragover", over)
      removeEventListener("drop", drop)
      removeEventListener("paste", paste)
    }
  }, [])
  return (
    <input
      ref={(e) => {
        input = e
      }}
      type="file"
      hidden
      aria-label="Your CV"
      accept=".pdf,.docx,.doc,.odt,.rtf,.txt,.md,.html,.pages"
      onChange={(e) => {
        const f = e.target.files?.[0]
        e.target.value = ""
        if (f) void take(f, quick)
      }}
    />
  )
}

const PICKS = [
  ["near", "Closest match"],
  ["best", "Growing fast"],
  ["brave", "Boldest jump"],
] as const
const list = (l: string[]) => l.map((x, i) => (i ? (i === l.length - 1 ? " and " : ", ") : "") + x).join("")
// What you're best at: well proven, hard to learn, and part of the job you have.
const strong = (me: Me) => {
  const own = Object.fromEntries(MADE_OF[me.id] ?? [])
  const v = ([id, p]: [string, { s: number }]) => p.s + ability[id].size * 0.12 + (own[id] ?? 0) * 0.15
  return Object.entries(me.have)
    .filter(([, p]) => p.s >= 0.5)
    .sort((a, b) => v(b) - v(a))
    .slice(0, 3)
    .map(([id]) => inside(ability[id].name))
}
const years = (n: number) => (n < 0.8 ? "" : n < 1.5 ? "a year of work" : `${Math.round(n)} years of work`)
const quiet = "font-semibold underline decoration-2 underline-offset-4 hover:text-you"
const P = new THREE.Vector3()

export function Move() {
  const { act, cv, busy, fail, note, odd, was, to, stone, leg, flat, picked } = useStore()
  const mob = useMob()
  const slim = useLow() || mob
  const [write, setWrite] = useState(false)
  const [peek, setPeek] = useState("")
  const [can, setCan] = useState(false)
  const [show, setShow] = useState(false)
  const send = useRef<HTMLTextAreaElement>(null)
  const text = useRef<HTMLTextAreaElement>(null)
  const m = cv && !busy ? movesOf(cv) : null
  const fit = m && to ? m.by[to] : null
  const job = to ? jobOf(to) : null
  const way = m && to ? road(m, to) : []
  const known = way.filter((x) => x.known).length
  const open = way.findIndex((x) => x.id === stone)
  const n = m && leg >= 0 ? within(leg) : 0
  const found = m ? PICKS.filter(([k]) => m.picks[k]) : []
  const tap = (i: number) => {
    const x = road(movesOf(get().cv!), get().to)[i]
    fx.pop()
    if (x.known) walkTo(i)
    put({ stone: x.id })
  }
  useEffect(
    () =>
      listen({
        paper: choose,
        visit,
        peek: setPeek,
        stone: tap,
        edge: () => {
          const { cv, to, stone } = get()
          if (!cv || !to || stone) return
          // The first thing to learn opens by itself, except on a small screen, where it would replace the words you're reading.
          const next = road(movesOf(cv), to).find((x) => !x.known)
          const s = stage()
          if (next) {
            if (!phone.matches && !low.matches) put({ stone: next.id })
          } else if (s && !calm) {
            const y = s.crowd.all[s.crowd.you]
            confetti.burst(y.x, 2.6, y.z, 90)
          }
        },
      }),
    [],
  )
  useEffect(() => {
    if (act === "move") {
      guess()
      standIn(stage())
      if (!get().cv) warm()
    } else {
      const s = stage()
      const i = jobAt(get().job)
      if (s && s.crowd.you !== i) s.crowd.be(i)
    }
  }, [act])
  const own = !!cv?.send
  useEffect(() => {
    if (own) void able().then(setCan)
  }, [own])
  useEffect(() => {
    ScrollTrigger.refresh()
  }, [!cv && !picked])
  // What the open stone says: the proof from your CV, or the first thing to do.
  const said = () => {
    const a = ability[stone]
    const h = cv!.have[stone]
    if (!way[open].known) return a.start
    if (cv!.guess) return "I’m guessing you do this already. Your CV would tell me for sure."
    if (h.line.length > 12) return `Your CV says: “${short(h.line)}”`
    return !h.hit
      ? "Your CV shows this one."
      : h.hit === cv!.title
        ? `You’ve worked as ${an(inside(h.hit))}, so this one is yours.`
        : `Your CV mentions ${h.hit}.`
  }
  return (
    <Panel id="move" label="Your next move" height={cv || picked ? (mob ? 240 : 210) : 160}>
      {(on) => (
        <>
          <div className={cn("copy", !to && "sm:max-w-[33vw] short:max-w-[41vw]")}>
            {fit && job ? (
              <>
                <Title on={on} key={to}>{`${to === cv!.id ? "Staying" : "Becoming"} ${an(job.one)}`}</Title>
                <Rise on={on} className="mt-2 sm:mt-4 sm:text-[1.25rem]">
                  <div aria-live="polite" className="grid max-w-[66ch] *:[grid-area:1/1]">
                    <p className={cn(slim && open >= 0 && "invisible")}>
                      You already do{" "}
                      <b>
                        {known} of the {way.length} things
                      </b>{" "}
                      this job is made of.{" "}
                      {known < way.length && (
                        <>
                          The rest might take <b>{span(fit.months)}</b> of learning{!slim && " on the side"}.{" "}
                        </>
                      )}
                      {slim && !mob
                        ? ""
                        : job.net > 0
                          ? `By 2032 there’ll be ${job.net} more of these jobs for every 100.`
                          : `But by 2032, ${-job.net} of every 100 of these jobs will be gone.`}
                      {slim && " Tap a stone to see how to start."}
                    </p>
                    {slim && open >= 0 && (
                      <p key={stone} className="animate-in fade-in slide-in-from-left-3 duration-300">
                        <b>{ability[stone].name}.</b> {said()}
                      </p>
                    )}
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-2 sm:mt-4 sm:gap-x-5">
                    <RippleButton
                      rippleColor="#ff4f2e"
                      onClick={() => {
                        fx.yes()
                        goTo("next")
                      }}
                      className="h-11 rounded-full border-0 bg-white px-6 font-bold text-ink hover:bg-you max-sm:px-5 sm:h-12"
                    >
                      {to === cv!.id || mob ? "Plan it" : "Plan this move"}
                    </RippleButton>
                    <Roadmap id={to} brief className="border-2 border-white hover:bg-white hover:text-ink" />
                    <button onClick={back} className={quiet}>
                      Back to the list
                    </button>
                  </div>
                  <RoadmapNote
                    id={to}
                    brief
                    className="mt-2 max-w-[60ch] sm:mt-3 [@media(max-width:699px)_and_(max-height:700px)]:hidden"
                  />
                </Rise>
              </>
            ) : m ? (
              <>
                <Title on={on} key="who">
                  {found.length > 1 ? `${found.length} jobs you could do next` : "A job you could do next"}
                </Title>
                {/* On a phone the words make room once you start walking. */}
                <Rise on={on} className={cn("mt-2 sm:mt-4 sm:text-[1.125rem]", leg >= 0 && "max-sm:hidden")}>
                  <p className="max-w-[44ch] leading-snug [@media(max-width:699px)_and_(max-height:700px)]:hidden short:hidden">
                    {cv!.guess
                      ? `A guess from being ${an(jobOf(cv!.id).one)}. Your CV makes it sharper.`
                      : `From your CV: ${[cv!.title, years(cv!.years)].filter(Boolean).join(", ") || "no job title I know"}. ${mob ? "S" : "You’re s"}trongest in ${list(strong(cv!).slice(0, mob ? 2 : 3))}.`}
                    {!cv!.english && " I read English best, so this may be off."}
                  </p>
                  <ul className="mt-2 max-w-[30rem] divide-y-2 divide-white/25 sm:mt-4 short:mt-1 short:max-w-[19.5rem]">
                    {found.map(([k, t]) => {
                      const { id, months } = m.picks[k]!
                      return (
                        <li key={k} className="flex items-center justify-between gap-3">
                          <button
                            onClick={() => visit(id)}
                            className="group min-w-0 flex-1 py-1.5 text-left leading-tight sm:py-2.5 short:py-1"
                          >
                            <span className="block text-[.875rem] text-(--soft) sm:text-[1rem]">
                              {k === "near" ? "Closest" : t}, {slim ? span(months).replace("about ", "") : span(months)}
                            </span>
                            <b className="text-[1.0625rem] font-extrabold underline decoration-2 underline-offset-4 group-hover:text-you sm:text-[1.375rem] short:text-[1.0625rem]">
                              {jobOf(id).one.replace(/^./, (c) => c.toUpperCase())}
                            </b>
                          </button>
                          <Roadmap
                            id={id}
                            tiny
                            className="h-10 border-2 border-white px-3.5 text-[.9375rem] hover:bg-white hover:text-ink sm:h-11 sm:px-5 short:h-9 short:px-3.5"
                          />
                        </li>
                      )
                    })}
                  </ul>
                  {(note || cv!.close !== undefined) && (
                    <p
                      role="status"
                      className="mt-1.5 max-w-[44ch] text-[.9375rem] leading-snug font-bold text-you sm:mt-3 sm:text-[1rem] short:mt-1 short:max-w-[19.5rem] short:text-[.8125rem]"
                    >
                      {note ||
                        (cv!.close
                          ? `Read twice. The second look found ${cv!.close} more thing${cv!.close === 1 ? "" : "s"} you can do.`
                          : "Read twice. The second look found nothing new.")}
                    </p>
                  )}
                  <p className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[.9375rem] sm:mt-4 sm:text-[1rem] short:mt-1.5">
                    {cv!.guess ? (
                      <Button
                        onClick={choose}
                        className="h-11 rounded-full bg-white px-5 text-[1rem] font-bold text-ink hover:bg-you short:h-9"
                      >
                        Use my CV instead
                      </Button>
                    ) : (
                      <>
                        {can && cv!.send && !note && (
                          <Button
                            onClick={() => {
                              setShow(true)
                              fx.click()
                            }}
                            className="h-11 rounded-full bg-white px-5 text-[1rem] font-bold text-ink hover:bg-you short:h-9 short:px-4 short:text-[.9375rem]"
                          >
                            Read it more carefully
                          </Button>
                        )}
                        <button className={quiet} onClick={choose}>
                          Use another CV
                        </button>
                      </>
                    )}
                    <button
                      className={quiet}
                      onClick={() => {
                        if (!cv!.guess) return forget()
                        warm()
                        setWrite(true)
                      }}
                    >
                      {cv!.guess ? "Paste it" : "Forget my CV"}
                    </button>
                  </p>
                </Rise>
              </>
            ) : busy === "ask" ? (
              <>
                <Title on={on} key="ask">
                  Reading it again, slowly
                </Title>
                <div className="mt-2 max-w-[34ch] sm:mt-5 sm:text-[1.25rem]">
                  <p>An AI model is going through it line by line. It usually takes a few seconds.</p>
                  <button className={cn(quiet, "mt-3 text-[1rem]")} onClick={stay}>
                    Skip it
                  </button>
                </div>
              </>
            ) : busy === "read" ? (
              <>
                <Title on={on} key="read">
                  Reading your CV
                </Title>
                <p className="mt-2 max-w-[34ch] sm:mt-5 sm:text-[1.25rem]">It stays right here on your device.</p>
              </>
            ) : (
              <>
                <Title on={on} key={busy + (odd ? odd.like + odd.maybe : "")}>
                  {busy
                    ? "Drop it here!"
                    : odd
                      ? odd.maybe
                        ? "Is that your CV?"
                        : LOOKS[odd.like][0]
                      : "Who could you be next?"}
                </Title>
                <Rise on={on} className="mt-2 sm:mt-5 sm:text-[1.25rem]">
                  {fail ? (
                    <p role="alert" className="max-w-[38ch] font-bold text-you">
                      {fail}
                    </p>
                  ) : odd && !busy ? (
                    <p role="alert" className="max-w-[38ch]">
                      {odd.maybe
                        ? (odd.like
                            ? `${LOOKS[odd.like][0]} to me, but I’m not sure.`
                            : "I can’t find the usual things in it, like jobs with dates.") +
                          " If it is your CV, I’ll read it anyway."
                        : LOOKS[odd.like][1]}
                    </p>
                  ) : (
                    <p className="max-w-[38ch]">
                      {slim
                        ? "Hand over your CV and see which jobs are within reach, and what you’d have to learn."
                        : "Drop your CV anywhere on this page. You’ll see which jobs are within reach, and what you’d have to learn."}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-3 sm:mt-6 short:mt-3 short:gap-2">
                    {odd?.maybe && !busy && (
                      <Button
                        onClick={() => void take(last, false, true)}
                        className={cn(
                          pill,
                          "bg-white text-ink hover:bg-you max-sm:h-12 max-sm:px-5 short:h-11 short:px-4 short:text-[.9375rem]",
                        )}
                      >
                        Yes, read it
                      </Button>
                    )}
                    <Button
                      onClick={choose}
                      className={cn(
                        pill,
                        odd?.maybe && !busy
                          ? "border-2 border-white bg-transparent text-white hover:bg-white hover:text-ink max-sm:h-12 max-sm:px-5"
                          : "bg-white text-ink hover:bg-you max-sm:h-12",
                        "short:h-11 short:px-4 short:text-[.9375rem]",
                      )}
                    >
                      {odd?.maybe && !busy ? "Choose another" : "Choose my CV"}
                    </Button>
                    {!(odd?.maybe && !busy) && (
                      <Button
                        onClick={() => {
                          warm()
                          setWrite(true)
                        }}
                        className={cn(
                          pill,
                          "border-2 border-white bg-transparent text-white hover:bg-white hover:text-ink max-sm:h-12 max-sm:px-5 short:h-11 short:px-4 short:text-[.9375rem]",
                        )}
                      >
                        Paste it
                      </Button>
                    )}
                  </div>
                  <button
                    className={cn(quiet, "mt-3 block text-left text-[.9375rem] sm:mt-5 sm:text-[1rem] short:mt-3")}
                    onClick={() => (was ? undo() : settle(fromGuess(get().job, get().stuck)))}
                  >
                    {was ? "Back to the jobs from before" : "No CV here? Go by my job"}
                  </button>
                  <Src className="mt-2.5 max-w-[42ch] sm:mt-4 short:hidden">
                    It’s read in your browser. Nothing is sent unless you say yes, and it’s free.
                  </Src>
                </Rise>
              </>
            )}
          </div>
          {on &&
            m &&
            !to &&
            found.map(([k, t], i) => (
              <Pin
                key={k}
                clamp={8}
                at={(s) => {
                  const a = s.crowd.all[jobAt(m.picks[k]!.id)]
                  return s.since < 3 + i * 0.25 || a.size < 0.6 || a.i === s.crowd.you
                    ? null
                    : above(a, a.sit > 0.5 ? 1.9 : 2.95)
                }}
                className="z-20"
              >
                <button
                  onClick={() => visit(m.picks[k]!.id)}
                  className="tag block -translate-x-1/2 -translate-y-[84%] rounded-full bg-[#ffa9cd] px-[.8em] py-[.3em] text-[clamp(.6875rem,calc(var(--u)*.3px),.8125rem)] leading-tight font-bold whitespace-nowrap text-ink animate-in fade-in zoom-in-50 duration-300 hover:bg-white sm:text-[clamp(.75rem,calc(var(--u)*.36px),1.0625rem)]"
                >
                  {flat ? `${t}: ${jobOf(m.picks[k]!.id).one}` : t}
                </button>
              </Pin>
            ))}
          {on && m && !to && !mob && m.by[peek] && !PICKS.some(([k]) => m.picks[k]?.id === peek) && (
            <Pin key={"peek" + peek} clamp={8} at={(s) => above(s.crowd.all[jobAt(peek)], 3.3)} className="z-30">
              <Bubble className="text-center text-[1rem]">{`${span(m.by[peek].months).replace(/^./, (c) => c.toUpperCase())} of learning. ${Math.abs(jobOf(peek).net)} ${jobOf(peek).net < 0 ? "fewer" : "more"} jobs for every 100 by 2032.`}</Bubble>
            </Pin>
          )}
          {on && m && !to && !flat && (
            <Pin
              key={"leg" + leg}
              clamp={10}
              at={(s) => {
                const y = s.crowd.all[s.crowd.you]
                return s.since < 3.4 ? null : P.set(y.x, 0, y.z + 0.55)
              }}
              className="z-30"
            >
              <Bubble
                tail="up"
                className="max-w-none text-center max-sm:px-4 max-sm:text-[.9375rem] max-sm:whitespace-nowrap"
              >
                {leg < 0
                  ? mob
                    ? "Scroll and I’ll walk. Or tap anyone."
                    : "Scroll on and I’ll walk. Every step is time spent learning."
                  : n === m.all.length - (cv!.id ? 1 : 0)
                    ? `After ${AFTER[leg]}, you could be any of them.`
                    : mob
                      ? `After ${AFTER[leg]}: ${n} ${cv!.id ? "other " : ""}job${n === 1 ? "" : "s"}`
                      : `After ${AFTER[leg]}, ${n} ${cv!.id ? "other " : ""}${n === 1 ? "job is" : "jobs are"} within reach.`}
              </Bubble>
            </Pin>
          )}
          {on &&
            fit &&
            way.map((x, i) => (
              <Pin
                key={to + x.id}
                at={(s) => {
                  const [px, pz] = roadAt(i, way.length, s.mob)
                  return s.mob
                    ? P.set(-1.15, 0.2, pz)
                    : i % 2
                      ? Math.abs(s.crowd.all[s.crowd.you].x - px) < 0.4
                        ? P.set(px, 2.3, pz)
                        : P.set(px, 0.45, pz - 0.95)
                      : P.set(px, 0, pz + 1.12)
                }}
              >
                <button
                  onClick={() => tap(i)}
                  aria-pressed={x.id === stone}
                  className={cn(
                    "block leading-[1.12] font-bold text-balance max-sm:-translate-y-1/2 max-sm:py-1 max-sm:pr-6 max-sm:text-left max-sm:text-[clamp(.8125rem,calc(var(--u)*.46px),1.0625rem)] max-sm:whitespace-nowrap sm:w-[calc(var(--u)*3.2px)] sm:-translate-x-1/2 sm:py-1 sm:text-center sm:text-[clamp(.8125rem,calc(var(--u)*.31px),1.375rem)] short:text-[clamp(.625rem,calc(var(--u)*.31px),1rem)]",
                    !mob && i % 2 && "-translate-y-full",
                    x.known ? "text-you" : "text-white",
                    x.id === stone && (slim || !x.known ? "underline decoration-2 underline-offset-4" : "sm:opacity-0"),
                  )}
                >
                  {ability[x.id].name}
                </button>
              </Pin>
            ))}
          {on && fit && open >= 0 && !slim && (
            <Pin
              key={"stone" + stone}
              clamp={14}
              at={(s) => {
                const [x, z] = roadAt(open, way.length, false)
                return way[open].known
                  ? above(s.crowd.all[s.crowd.you], 2.05)
                  : to === cv!.id
                    ? P.set(x, 1, z)
                    : above(s.crowd.all[jobAt(to)], 3.1)
              }}
              className="z-30"
            >
              <Bubble className="max-w-[min(23rem,40vw)] text-[1.0625rem]">
                <b className="block">{ability[stone].name}</b>
                {said()}
              </Bubble>
            </Pin>
          )}
          {on && m && !to && (
            <div className="sr">
              <p>Everyone in line, nearest first</p>
              {m.all
                .filter((x) => x.id !== cv!.id)
                .map((x) => (
                  <button key={x.id} onClick={() => visit(x.id)}>
                    {jobOf(x.id).one}, {span(x.months)}
                  </button>
                ))}
            </div>
          )}
          <Dialog open={show} onOpenChange={setShow}>
            <DialogContent
              onOpenAutoFocus={(e) => {
                // Not the text, because that would open the keyboard on a phone.
                e.preventDefault()
                ;(e.currentTarget as HTMLElement).focus()
              }}
              className="outline-none max-h-[94svh] gap-3 overflow-y-auto rounded-[.5rem] border-0 p-5 text-[1rem] leading-snug sm:max-w-[40rem] sm:p-8 short:gap-2 short:p-5"
            >
              <DialogTitle className="pr-6 text-[1.75rem] leading-none font-extrabold" style={{ fontStretch: "118%" }}>
                Send this for a closer look?
              </DialogTitle>
              <DialogDescription className="text-[1rem] text-ink">
                An AI model on Cloudflare’s servers can spot skills you described in your own words. I took out the name
                and contact details I could find. Check it, and delete anything you’d rather keep.
              </DialogDescription>
              <textarea
                ref={send}
                rows={9}
                defaultValue={cv?.send}
                aria-label="The text that would be sent"
                className="max-h-[38svh] w-full resize-none rounded-lg border-2 border-ink/20 p-4 text-[.9375rem] leading-snug outline-none focus:border-ink short:max-h-[30svh] short:p-3"
              />
              <p className="text-[.9375rem]">
                It’s read once. Cloudflare says it{" "}
                <a
                  className="font-semibold underline underline-offset-4"
                  href="https://developers.cloudflare.com/workers-ai/platform/privacy/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  doesn’t keep it or train AI on it
                </a>
                .
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <Button
                  onClick={() => {
                    const t = send.current!.value.trim()
                    if (t.length < 30) return send.current!.focus()
                    setShow(false)
                    void closer(t)
                  }}
                  className={cn(pill, "max-sm:h-12 short:h-11")}
                >
                  Yes, send it
                </Button>
                <button
                  className="font-semibold underline decoration-2 underline-offset-4"
                  onClick={() => setShow(false)}
                >
                  No, keep it here
                </button>
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={write} onOpenChange={setWrite}>
            <DialogContent className="gap-3 rounded-[.5rem] border-0 p-6 text-[1rem] sm:max-w-[38rem] sm:p-8">
              <DialogTitle className="text-[1.75rem] leading-none font-extrabold" style={{ fontStretch: "118%" }}>
                Paste your CV
              </DialogTitle>
              <DialogDescription className="text-[1rem] text-ink">
                Or just write a few lines about what you’ve done. It’s read right here in your browser.
              </DialogDescription>
              <textarea
                ref={text}
                rows={9}
                aria-label="Your CV as text"
                placeholder={"Web developer, 2021 to now\nBuilt an online shop in React…"}
                className="max-h-[46svh] w-full resize-none rounded-lg border-2 border-ink/20 p-4 text-[1rem] leading-snug outline-none focus:border-ink"
              />
              <Button
                onClick={() => {
                  const t = text.current!.value.trim()
                  if (!t) return text.current!.focus()
                  setWrite(false)
                  void take(t)
                }}
                className={cn(pill, "justify-self-start")}
              >
                Read it
              </Button>
            </DialogContent>
          </Dialog>
        </>
      )}
    </Panel>
  )
}

/* The plan for the move you picked, one stone at a time. */
type Step = [id: string, title: string, text: string]
export function planFor(id: string): Step[] | null {
  const { cv } = get()
  if (!cv || !id) return null
  const j = jobOf(id)
  const m = movesOf(cv)
  const way = road(m, id)
  const top = way.find((x) => x.known)
  const line = cv.guess ? "" : bestLine(m, id)
  const first: Step = line
    ? [
        "say-" + id,
        "Put this line first",
        `It’s the line on your CV that says the most for this job: “${short(line, 110)}”`,
      ]
    : [
        "say-" + id,
        "Lead with what you have",
        top
          ? `Start your CV with ${inside(ability[top.id].name)}. It’s the biggest thing you bring to this job.`
          : "Write down three things you’ve done that someone else could check.",
      ]
  const learn = way
    .filter((x) => !x.known)
    .slice(0, 3)
    .map((x): Step => [
      "learn-" + x.id,
      `${SHOWN.has(x.id) ? "Practise" : "Learn"} ${inside(ability[x.id].name)}`,
      ability[x.id].start,
    ])
  const more: Step[] = [
    ["grow-" + id, "Grow where the job grows", j.tip],
    ["check", "Practise catching AI’s mistakes", "Checking AI’s work is one of the new jobs employers mention most."],
    [
      "ship",
      "Finish one thing you can show",
      "It counts for more than a certificate, and it’s more fun to talk about.",
    ],
  ]
  return [
    first,
    ...learn,
    ...more.slice(0, 3 - learn.length),
    [
      "try-" + id,
      "Try a slice of the job",
      `Offer to do one small piece of ${an(j.one)}’s work, at your job or for a friend. 64 in 100 employers count past work among the best ways to judge you.`,
    ],
  ]
}
