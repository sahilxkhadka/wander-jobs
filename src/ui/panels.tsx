import { useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { Minus, Plus, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandItem, CommandList } from "@/components/ui/command"
import { Slider } from "@/components/ui/slider"
import { Highlighter } from "@/components/magicui/highlighter"
import { InteractiveHoverButton } from "@/components/magicui/interactive-hover-button"
import { NumberTicker } from "@/components/magicui/number-ticker"
import { RippleButton } from "@/components/magicui/ripple-button"
import { TypingAnimation } from "@/components/magicui/typing-animation"
import { cn } from "@/lib/utils"
import { ASKS, AVERAGE, JOBS, PLACES, RANKED, SKILLS, WORLD, find, jobOf, type Place } from "../data/report"
import { fx } from "../sound"
import { ask, calm, get, hush, job, live, phone, put, say, split, useStore } from "../state"
import { COUNTRY, EARTH, hereId, LABELS } from "../world/globe"
import {
  blocksAt,
  cheerOn,
  chosen,
  confetti,
  fresh,
  globe,
  gone,
  lineAt,
  nextUp,
  range,
  rankOf,
  setOnCountry,
  setOnJob,
  setOnReveal,
  setOnStick,
  setOnSwap,
  skyAngle,
  stick,
  stoneAt,
  lineX,
  speakers,
  wideLine,
} from "../world/scenes"
import {
  above,
  an,
  seated,
  Bubble,
  Draggable,
  goTo,
  gsap,
  Panel,
  pill,
  Pin,
  Rise,
  Src,
  stage,
  Title,
  useGSAP,
  useLow,
  useMob,
} from "./kit"
import { Share, Star } from "./share"
import { Roadmap } from "./roadmap"
import { roadmapAt, ROADMAPS } from "../data/roadmaps"
import { findMe, planFor, setOnFound } from "./move"

const P3 = new THREE.Vector3()

/* 1 */
export function Start() {
  // Someone who comes back with a CV already read goes straight to what it said.
  const back = useStore((s) => !!s.cv && !s.cv.guess)
  return (
    <Panel id="start" label="Start" height={125}>
      {(on) => (
        <>
          <div className="copy top-[max(1.25rem,5svh)]!">
            <Title
              as="h1"
              on={on}
              className="max-w-[17ch] text-[clamp(2.1rem,9.2vw,4rem)]! sm:text-[min(6.5vw,11.2svh)]! sm:max-w-[21ch]"
            >
              Your tech job in 2032, acted out by 100 people
            </Title>
            <Rise on={on} className="mt-[2.2svh] max-w-[62ch] items-center gap-x-8 gap-y-4 sm:mt-[2.6svh] sm:flex">
              <p className="mb-4 max-w-[44ch] short:hidden sm:mb-0 sm:text-[1.1875rem]">
                See what 1,500 employers expect for your job, what AI already does in it, and which job could be next
                for you.
              </p>
              <InteractiveHoverButton
                onClick={() => goTo(back ? "move" : "job")}
                className={cn(
                  pill,
                  "shrink-0 border-0 bg-ink align-middle text-white [&_.bg-primary]:bg-you [&_.text-primary-foreground]:text-ink [&>div:first-child>div]:bg-you",
                )}
              >
                {back ? "See my next job" : "Find my job"}
              </InteractiveHoverButton>
              <button
                onClick={back ? () => goTo("job") : findMe}
                className={cn(
                  pill,
                  "ml-2.5 shrink-0 border-2 border-ink align-middle max-sm:px-5 hover:bg-ink hover:text-white sm:-ml-4",
                )}
              >
                {back ? "Start over" : "Use my CV"}
              </button>
            </Rise>
          </div>
          {on && <You />}
        </>
      )}
    </Panel>
  )
}
function You() {
  const [show, set] = useState(false)
  const said = useStore((s) => s.say)
  useEffect(() => {
    const t = setTimeout(() => set(true), calm ? 0 : 4300)
    return () => clearTimeout(t)
  }, [])
  return show && !said ? (
    <Pin clamp={12} at={(s) => above(s.crowd.all[s.crowd.you], 2.1)}>
      <Bubble>I’m you. Pick anyone up!</Bubble>
    </Pin>
  ) : null
}

/* 2 */
export function FindJob() {
  const query = useStore((s) => s.query)
  const busy = useStore((s) => s.busy)
  const act = useStore((s) => s.act)
  const [mine, setMine] = useState("") // the job your CV says you have
  const hits = useMemo(() => find(query), [query])
  const empty = query.trim() !== "" && !hits.length
  const pick = (id: string, cv = false) => {
    if (chosen.id) return
    const i = JOBS.findIndex((j) => j.id === id)
    const s = stage()
    chosen.id = id
    put({ job: id, picked: true, shrinking: jobOf(id).net < 0 })
    fx.yes()
    if (s) {
      s.crowd.be(i)
      const a = s.crowd.all[i]
      s.crowd.hop(a, 6)
      confetti.burst(a.x, 2.4, a.z + 0.3, 90)
    }
    say(i, cv ? "Found you!" : `Hi! I’m ${an(jobOf(id).one)} too.`, cv ? 2600 : 1700)
    // With a CV there are two good ways on, so the page asks.
    if (cv) {
      setMine(id)
      chosen.cv = true
      return void setTimeout(() => (chosen.id = ""), 1400)
    }
    setTimeout(
      () => {
        put({ query: "" })
        if (get().act === "job") goTo("years")
      },
      calm ? 300 : 1900,
    )
  }
  useEffect(() => {
    setOnJob(pick)
    setOnFound((id) => {
      chosen.id = ""
      put({ query: jobOf(id).one })
      setTimeout(() => pick(id, true), calm ? 0 : 1300)
    })
  }, [])
  useEffect(() => {
    if (act === "job" || !mine) return
    setMine("")
    put({ query: "" })
  }, [act])
  return (
    <Panel id="job" label="Find your job" height={150}>
      {(on) => (
        <>
          <div className="copy">
            {mine ? (
              <>
                <Title on={on} key="mine">{`You’re ${an(jobOf(mine).one)}`}</Title>
                <Rise on={on} className="mt-3 max-w-[34rem] sm:text-[1.1875rem]">
                  <p>That’s what your CV says, and I’ve found jobs you could move to.</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2.5 sm:mt-5">
                    <Button
                      onClick={() => {
                        fx.yes()
                        goTo("move")
                      }}
                      className={cn(pill, "bg-ink text-white hover:bg-you hover:text-ink max-sm:px-5")}
                    >
                      See my next job
                    </Button>
                    <Button
                      onClick={() => goTo("years")}
                      className={cn(
                        pill,
                        "border-2 border-ink bg-transparent text-ink hover:bg-ink hover:text-white max-sm:px-5",
                      )}
                    >
                      See 2032 first
                    </Button>
                  </div>
                  <button
                    onClick={() => {
                      fx.click()
                      setMine("")
                      chosen.cv = false
                      put({ query: "" })
                    }}
                    className="mt-3 block font-semibold underline decoration-2 underline-offset-4 hover:text-white"
                  >
                    That’s not my job
                  </button>
                </Rise>
              </>
            ) : (
              <>
                <Title on={on}>Find your sign</Title>
                <Rise on={on} className="mt-3 max-w-[28.75rem]">
                  <p className="sm:text-[1.1875rem]">Tap the person holding your job, or type it.</p>
                  <Command shouldFilter={false} className="mt-3 h-auto overflow-visible rounded-full bg-transparent">
                    <label className="flex h-14 items-center gap-3 rounded-full bg-white px-5 text-ink">
                      <Search className="size-5 shrink-0" aria-hidden />
                      <span className="sr">What do you do?</span>
                      <input
                        id="job-search"
                        value={query}
                        onChange={(e) => put({ query: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && hits[0]) {
                            e.currentTarget.blur()
                            pick(hits[0].id)
                          }
                        }}
                        placeholder="frontend, data, support…"
                        autoComplete="off"
                        enterKeyHint="go"
                        className="w-full bg-transparent text-[1.125rem] font-semibold outline-none placeholder:font-medium placeholder:text-ink/55"
                      />
                    </label>
                  </Command>
                  <p
                    aria-live="polite"
                    className="mt-2 -ml-2 min-h-6 w-fit rounded-full bg-[#ffa9cd] px-2 text-[.9375rem] font-semibold"
                  >
                    {empty ? (
                      "No sign for that one. Try data, web, security, design or support."
                    ) : query.trim() ? (
                      hits.length === 1 ? (
                        "Found one. Tap the sign."
                      ) : (
                        `${Math.min(hits.length, 6)} of them fit. Tap a sign.`
                      )
                    ) : busy === "read" ? (
                      "Reading your CV. It stays on your device."
                    ) : (
                      <button onClick={findMe} className="underline decoration-2 underline-offset-4 hover:text-white">
                        Or let your CV find it
                      </button>
                    )}
                  </p>
                </Rise>
              </>
            )}
          </div>
          <div className="sr">
            {JOBS.map((j) => (
              <button key={j.id} onClick={() => pick(j.id)}>
                {j.one}
              </button>
            ))}
          </div>
        </>
      )}
    </Panel>
  )
}

/* 3 */
const arcW = () => (phone.matches ? 0.41 : 0.46)
const yearOf = (p: number) => 2027 + Math.min(5, Math.floor(p * 5 + 0.02))
export function Years() {
  const id = useStore((s) => s.job)
  const j = jobOf(id)
  const [now, set] = useState({ g: 0, f: 0, p: 0 })
  const sun = useRef<HTMLDivElement>(null)
  const sky = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const f = () => {
      const p = live.years
      const k = { g: gone(p), f: fresh(p), p: p < 0.015 ? 0 : p > 0.985 ? 1 : 0.5 + yearOf(p) / 1e4 }
      set((o) => (o.g === k.g && o.f === k.f && o.p === k.p ? o : k))
      place()
    }
    const place = () => {
      const el = sun.current
      const b = sky.current
      if (!el || !b) return
      const a = skyAngle(live.years)
      const w = b.clientWidth
      const h = b.clientHeight
      el.style.transform = `translate(${w / 2 + Math.cos(a) * w * arcW()}px,${h - Math.sin(a) * h * 0.86}px)`
      el.setAttribute("aria-valuenow", String(yearOf(live.years)))
    }
    f()
    gsap.ticker.add(f)
    return () => gsap.ticker.remove(f)
  }, [id])
  const drag = (e: React.PointerEvent) => {
    const el = e.currentTarget as HTMLElement
    el.setPointerCapture(e.pointerId)
    const move = (x: PointerEvent) => {
      const b = sky.current!.getBoundingClientRect()
      const c = Math.max(-1, Math.min(1, (x.clientX - b.left - b.width / 2) / (b.width * arcW())))
      const a = Math.acos(c)
      goTo("years", Math.max(0, Math.min(1, (0.93 - a / Math.PI) / 0.86)))
    }
    const up = () => {
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerup", up)
      el.removeEventListener("pointercancel", up)
    }
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerup", up)
    el.addEventListener("pointercancel", up)
  }
  const total = 100 - now.g + now.f
  const start = now.p === 0
  const end = now.p === 1
  const year = start ? 2027 : end ? 2032 : Math.round((now.p - 0.5) * 1e4)
  const diff = total - 100
  return (
    <Panel id="years" label="Your job from 2027 to 2032" height={350}>
      {(on) => (
        <>
          <div
            ref={sky}
            className="absolute top-[11.125rem] right-0 left-0 h-[7.5rem] sm:top-[2svh] sm:right-[2%] sm:left-[36%] sm:h-[25svh]"
          >
            <svg className="absolute inset-0 size-full overflow-visible" aria-hidden>
              <Arc box={sky} />
            </svg>
            <div
              ref={sun}
              data-touch
              role="slider"
              tabIndex={0}
              aria-label="Year"
              aria-valuemin={2027}
              aria-valuemax={2032}
              onPointerDown={drag}
              onKeyDown={(e) => {
                const d =
                  e.key === "ArrowRight" || e.key === "ArrowUp"
                    ? 0.1
                    : e.key === "ArrowLeft" || e.key === "ArrowDown"
                      ? -0.1
                      : 0
                if (d) {
                  e.preventDefault()
                  goTo("years", Math.max(0, Math.min(1, live.years + d)))
                }
              }}
              className="group absolute -top-9 -left-9 z-10 size-18 cursor-grab touch-none rounded-full select-none outline-offset-8 active:cursor-grabbing"
            >
              <span className="absolute inset-1 rounded-full bg-[#ff4f2e] transition-transform duration-300 group-hover:scale-110 group-active:scale-95" />
              {start && <span className="absolute inset-1 animate-ping rounded-full bg-[#ff4f2e]/60" />}
              <span className="absolute inset-0 grid place-content-center text-[.9375rem] font-bold text-ink">
                {year}
              </span>
            </div>
          </div>
          <div className="copy sm:max-w-[32vw]">
            {start ? (
              <Title on={on} className="max-w-[12ch]">{`100 ${j.one} jobs today`}</Title>
            ) : (
              <h2 className="flex items-end gap-3">
                <span
                  className="big text-[5.25rem] sm:text-[min(14.5vw,25svh)]"
                  style={{
                    fontStretch: `${Math.round(Math.max(75, Math.min(125, 100 + diff * 1.1)))}%`,
                    transition: "font-stretch .35s",
                  }}
                >
                  {total}
                </span>
                {end && (
                  <Share className="mb-1.5 ml-auto h-11 rounded-full bg-white px-5 text-[1rem] font-bold text-ink hover:bg-you sm:hidden">
                    Share
                  </Share>
                )}
              </h2>
            )}
            <div className="mt-3 max-w-[40ch] sm:mt-6 sm:text-[1.25rem]" aria-live="polite">
              {start ? (
                <p>Each person here is one job. Drag the sun to 2032, or scroll, and see who’s still around.</p>
              ) : end ? (
                <>
                  <p>
                    By 2032,{" "}
                    <b>
                      {j.lose === 0
                        ? "none of them go away"
                        : `${j.lose} of the 100 ${j.lose === 1 ? "goes" : "go"} away`}
                    </b>{" "}
                    and <b>{j.add} new ones open</b>.{" "}
                    {Math.abs(diff - AVERAGE) <= 2
                      ? "That’s about the same as the average job, which grows to 106."
                      : diff > AVERAGE
                        ? "That beats the average job, which grows to 106."
                        : "The average job grows to 106."}
                  </p>
                </>
              ) : (
                <p>
                  {now.g} gone, {now.f} new.
                </p>
              )}
            </div>
            {end && (
              <Rise on className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 sm:mt-4">
                <Share className="font-semibold underline decoration-2 underline-offset-4 hover:text-you max-sm:hidden">
                  Share my result
                </Share>
              </Rise>
            )}
          </div>
          {on && now.g > 0 && (
            <Pin
              at={(s) =>
                s.mob
                  ? P3.set(4.6, 0, 6.1 + 2)
                  : P3.set(
                      -6.1 - 2.9 - (Math.min(3, Math.ceil(j.lose / 7)) - 1) * 0.68,
                      2.6,
                      6.1 - Math.min(6, now.g - 1) * 1.45,
                    )
              }
            >
              <div className="-translate-x-1/2 -translate-y-full rounded-full bg-ink px-4 py-1.5 font-bold whitespace-nowrap text-white">
                {now.g} gone
              </div>
            </Pin>
          )}
          {on && now.f > 0 && (
            <Pin
              at={(s) =>
                s.mob
                  ? P3.set(
                      4.2,
                      2.4,
                      -6.1 - (j.add > j.lose ? 2.1 + Math.floor(Math.max(0, now.f - now.g - 1) / 10) * 1.35 : 0),
                    )
                  : j.add > j.lose
                    ? P3.set(6.1 + 2.1 + Math.floor(Math.max(0, now.f - now.g - 1) / 10) * 0.68, 2.7, -6.1)
                    : P3.set(3, 2.7, -6.1)
              }
            >
              <div className="-translate-x-1/2 -translate-y-full rounded-full bg-[#ff4f2e] px-4 py-1.5 font-bold whitespace-nowrap text-ink">
                {now.f} new
              </div>
            </Pin>
          )}
        </>
      )}
    </Panel>
  )
}
function Arc({ box }: { box: React.RefObject<HTMLDivElement | null> }) {
  const [s, set] = useState([0, 0])
  useEffect(() => {
    const el = box.current!
    const ro = new ResizeObserver(() => set([el.clientWidth, el.clientHeight]))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const [w, h] = s
  const pt = (p: number, k = 1) => {
    const a = skyAngle(p)
    return [w / 2 + Math.cos(a) * w * arcW() * k, h - Math.sin(a) * h * 0.86 * k]
  }
  if (!w) return null
  return (
    <>
      <path
        d={`M${pt(0).join(" ")}${Array.from({ length: 40 }, (_, i) => "L" + pt((i + 1) / 40).join(" ")).join("")}`}
        fill="none"
        stroke="#fff"
        strokeOpacity=".6"
        strokeWidth="3"
        strokeDasharray="1 11"
        strokeLinecap="round"
      />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const [x, y] = pt(i / 5)
        return <circle key={i} cx={x} cy={y} r="5" fill="#fff" />
      })}
    </>
  )
}

/* 4 */
const QS = ["Why is this happening?", "What would you do?", "How do I compare?"]
export function Ask() {
  const mob = useMob()
  const id = useStore((s) => s.job)
  const who = useStore((s) => s.speaker)
  const j = jobOf(id)
  const top = 28 - rankOf(id)
  const d = j.net - AVERAGE
  const lines = [
    j.why,
    j.tip,
    `The average job goes from 100 to ${100 + AVERAGE}. Yours goes to ${100 + j.net}, so you’re ${d > 2 ? "ahead" : d < -2 ? "behind" : "about level"}. Of the 28 tech jobs here, ${top === 1 ? "yours grows the most" : top === 28 ? "yours shrinks the most" : `yours is number ${top} for growth`}.`,
  ]
  const pick = (n: number) => {
    put({ speaker: n })
    fx.talk(n / 3)
    const s = stage()
    const a = s && seated(s, speakers[n])
    if (a) s!.crowd.hop(a, 3.4)
  }
  return (
    <Panel id="ask" label="Ask three people" height={190}>
      {(on) => (
        <>
          <div className="copy sm:max-w-[34vw]">
            <Title on={on}>Three people want a word</Title>
            <Rise on={on} className="mt-3 sm:mt-5 sm:text-[1.25rem]">
              <p className="max-w-[32ch]">Tap one to hear them out. They know {j.many}.</p>
              <Src className="mt-3 hidden max-w-[34ch] sm:block">
                The first answer is from the report, pages {j.page}. The advice is this site’s, not the report’s.
              </Src>
            </Rise>
          </div>
          {on &&
            [0, 1, 2].map((n) => (
              <Pin
                key={n}
                clamp={14}
                at={(s) => {
                  const a = seated(s, speakers[n])
                  return s.mob && n !== who ? (a && a.size > 0.4 ? P3.set(a.x, a.y, a.z + 0.2) : null) : above(a, 1.98)
                }}
                className={n === who ? "z-30" : ""}
              >
                {n === who ? (
                  <Bubble
                    key={"a" + id}
                    className="w-[min(28.75rem,calc(100vw-1.75rem))] max-w-none px-5 py-4 text-[1.0625rem] sm:w-[30.5vw] sm:px-[1.7vw] sm:py-5 sm:text-[1.3rem]"
                  >
                    <span className="relative block">
                      <span className="invisible" aria-hidden>
                        {lines[n]}
                      </span>
                      <span className="sr">{lines[n]}</span>
                      <span aria-hidden className="absolute inset-0">
                        {calm ? (
                          lines[n]
                        ) : (
                          <TypingAnimation
                            duration={13}
                            showCursor={false}
                            startOnView={false}
                            className="leading-[inherit] tracking-normal"
                          >
                            {lines[n]}
                          </TypingAnimation>
                        )}
                      </span>
                    </span>
                  </Bubble>
                ) : (
                  <Bubble key="q" tail={mob ? "up" : "down"} className="p-0">
                    <button
                      onClick={() => pick(n)}
                      className="max-w-[min(5.875rem,24vw-2px)] rounded-[1.375rem] px-2 py-2.5 text-[.875rem] leading-tight font-semibold hover:bg-you sm:max-w-[13.2vw] sm:px-[1.3vw] sm:py-3.5 sm:text-[1.0625rem]"
                    >
                      {QS[n]}
                    </button>
                  </Bubble>
                )}
              </Pin>
            ))}
        </>
      )}
    </Panel>
  )
}

/* 5 */
export function LineUp() {
  const id = useStore((s) => s.job)
  const [hot, setHot] = useState(-1)
  const mine = JOBS.findIndex((j) => j.id === id)
  const h = hot >= 0 ? JOBS[hot] : null
  useEffect(() => {
    setOnSwap((i) => {
      fx.pop()
      setHot(i)
    })
  }, [])
  useEffect(() => setHot(-1), [id])
  const swap = () => {
    const s = stage()
    if (!h) return
    put({ job: h.id, shrinking: h.net < 0 })
    s?.crowd.be(hot)
    if (s) {
      const a = s.crowd.all[hot]
      s.crowd.hop(a, 6)
      confetti.burst(a.x, a.y + 2, a.z + 0.4, 70)
    }
    fx.yes()
  }
  const line = (n: number) => (n === 0 ? "stays at 100" : `${Math.abs(n)} ${n > 0 ? "more" : "fewer"}`)
  return (
    <Panel id="line" label="All 28 jobs in a line" height={350}>
      {(on) => (
        <>
          <div className="copy">
            <Title on={on}>Where you stand</Title>
            <Rise on={on} className="mt-3 sm:text-[1.25rem]">
              <p className="max-w-[56ch]">
                Everyone on a block gets more jobs by 2032. Everyone in a hole gets fewer. Drag the line, and tap
                someone to swap places.
              </p>
            </Rise>
          </div>
          {on &&
            JOBS.map((j, i) => (
              <Pin
                key={j.id}
                at={(s) => {
                  const x = lineX(rankOf(j.id))
                  return wideLine() || Math.abs(x - lineAt()) > (s.mob ? 4.6 : 12) ? null : P3.set(x, 0, 1.05)
                }}
              >
                <button
                  onClick={() => {
                    setHot(i)
                    fx.pop()
                    const s = stage()
                    s?.crowd.hop(s.crowd.all[i], 4)
                  }}
                  style={{ width: "calc(var(--u) * 2.14px)" }}
                  className="pointer-events-auto block -translate-x-1/2 pt-2 text-center leading-tight text-ink"
                >
                  <b
                    className={cn(
                      "block text-[1.0625rem] font-extrabold whitespace-nowrap sm:text-[min(1.3125rem,calc(var(--u)*.27px))] short:text-[.75rem]",
                      i === mine && "mx-auto w-fit rounded-full bg-you px-2",
                    )}
                  >
                    {line(j.net)}
                  </b>
                  <span className="block text-[.8125rem] font-semibold sm:text-[min(.9375rem,calc(var(--u)*.2px))] short:text-[.625rem]">
                    {j.one}
                  </span>
                </button>
              </Pin>
            ))}
          {on &&
            stage() &&
            [RANKED[0], RANKED[27]].map((j) => (
              <Pin
                key={"end" + j.id}
                clamp={12}
                at={(s) =>
                  !wideLine()
                    ? null
                    : j.net < 0
                      ? P3.set(lineX(0), s.mob ? 0 : 1.05, s.mob ? 1.2 : 0)
                      : above(s.crowd.all[JOBS.indexOf(j)], 2.2)
                }
              >
                <p
                  className={cn(
                    "-translate-x-1/2 -translate-y-full text-center leading-tight font-semibold whitespace-nowrap",
                    j.net < 0 && "max-sm:translate-y-2 sm:-translate-x-[62%]",
                  )}
                >
                  <b className="block text-[1.3rem] font-extrabold">{line(j.net)}</b>
                  {j.one}
                </p>
              </Pin>
            ))}
          {on &&
            (h && hot !== mine ? (
              <Pin key={"h" + hot} clamp={14} at={(s) => above(s.crowd.all[hot], 2.1)} className="z-30">
                <Bubble className="max-w-[18.75rem] text-center">
                  <p>
                    {h.net > 0
                      ? `For every 100 of us, ${h.net} more by 2032.`
                      : `For every 100 of us, ${-h.net} fewer by 2032.`}
                  </p>
                  <RippleButton
                    rippleColor="#ff4f2e"
                    onClick={swap}
                    className="pointer-events-auto mx-auto mt-2.5 h-11 rounded-full border-0 bg-you px-5 font-bold text-ink"
                  >
                    Swap places
                  </RippleButton>
                </Bubble>
              </Pin>
            ) : (
              <Pin
                key={"m" + mine}
                clamp={14}
                at={(s) =>
                  wideLine()
                    ? above(s.crowd.all[mine], 2.2)
                    : Math.abs(lineX(rankOf(id)) - lineAt()) > (s.mob ? 3.6 : 9.6)
                      ? null
                      : above(s.crowd.all[mine], 2.1)
                }
              >
                <Bubble>{`You’re here, number ${28 - rankOf(id)} of 28`}</Bubble>
              </Pin>
            ))}
        </>
      )}
    </Panel>
  )
}

/* 6 */
export function Employers() {
  const { asked, guess, open, said } = useStore()
  const q = ASKS[Math.min(asked, ASKS.length - 1)]
  const over = asked >= ASKS.length
  const close = said.filter((g, i) => Math.abs(g - ASKS[i].n) <= 10).length
  const reveal = () => {
    const st = get()
    if (st.open || st.asked >= ASKS.length) return
    put({ open: true, said: [...st.said, st.guess] })
    const good = Math.abs(st.guess - ask().n) <= 10
    if (good) {
      fx.yes()
      confetti.burst(0, 1.5, -3, 120, 1.3)
      stage()?.crowd.all.forEach((a) => {
        if (a.seed < 0.35) stage()!.crowd.do(a, "cheer", 1.4)
      })
    } else fx.click()
  }
  useEffect(() => setOnReveal(reveal, fx.tick), [])
  const next = () => {
    put({ asked: asked + 1, open: false, guess: asked + 1 < ASKS.length ? 50 : 0 })
    fx.pop()
  }
  return (
    <Panel id="employers" label="Ask 100 employers" height={210}>
      {(on) => (
        <>
          <div className="copy sm:max-w-[34vw]">
            <p className="mb-2 font-semibold sm:mb-4 sm:text-[1.25rem]">
              {over ? "That was all six." : "Now the crowd is 100 employers."}
            </p>
            {over ? (
              <Title on={on}>
                {close >= 4 ? "You know them well" : close >= 2 ? "Not bad at all" : "They surprise everyone"}
              </Title>
            ) : (
              <Title on={on} className="text-[1.75rem]! sm:text-[min(3.9vw,6.9svh)]!">
                {q.q}
              </Title>
            )}
            <div className="mt-3 min-h-[5.75rem] sm:mt-6 sm:min-h-[12.5rem] sm:text-[1.25rem]" aria-live="polite">
              {over ? (
                <>
                  <p>
                    You were within 10 on {close} of {ASKS.length}.
                  </p>
                  <Button
                    onClick={() => put({ asked: 0, open: false, guess: 50, said: [] })}
                    className={cn(pill, "mt-4")}
                  >
                    Ask them again
                  </Button>
                </>
              ) : open ? (
                <>
                  <p className="max-w-[36ch]">
                    <b>
                      {guess === q.n
                        ? `Exactly ${q.n}.`
                        : Math.abs(guess - q.n) <= 3
                          ? `Spot on, it’s ${q.n}.`
                          : Math.abs(guess - q.n) <= 10
                            ? `Close, it’s ${q.n}.`
                            : `You said ${guess}. It’s ${q.n}.`}
                    </b>{" "}
                    {q.say}
                  </p>
                  <div className="mt-3 flex items-center gap-5 sm:mt-5">
                    <RippleButton
                      rippleColor="#ff4f2e"
                      onClick={next}
                      className={cn(pill, "border-0 bg-ink text-white")}
                    >
                      {asked < ASKS.length - 1 ? "Ask another" : "How did I do?"}
                    </RippleButton>
                    <Src>Page {q.page}</Src>
                  </div>
                </>
              ) : (
                <p className="max-w-[30ch]">Sweep across them to make hands go up. Let go when it looks right.</p>
              )}
            </div>
          </div>
          {on && !over && (
            <Pin at={(s) => P3.set(0, 0, s.mob ? 6.9 : 1.5)}>
              <div className="-translate-x-1/2 text-center">
                <span
                  className={cn(
                    "big block text-[4.75rem] sm:text-[min(9.4vw,16.5svh)] transition-colors",
                    open ? "text-[#c4210a]" : "text-ink",
                  )}
                >
                  {open ? (
                    <NumberTicker
                      key={asked}
                      value={q.n}
                      startValue={guess}
                      className="tracking-[inherit] text-inherit"
                    />
                  ) : (
                    guess
                  )}
                </span>
              </div>
            </Pin>
          )}
          <div className="sr">
            <span>Your guess</span>
            <Slider
              aria-label="Your guess out of 100"
              value={[guess]}
              disabled={open}
              onValueChange={([v]) => put({ guess: v })}
              className="w-56"
            />
            <button onClick={reveal}>Show the answer</button>
          </div>
        </>
      )}
    </Panel>
  )
}

/* 7 */
export function Laptop() {
  const { stuck, skill, cv } = useStore()
  const byCv = !!cv && !cv.guess && !skill && cv.added.some((k) => stuck.includes(k))
  const k = SKILLS.find((s) => s.id === skill)
  const next = SKILLS.filter((s) => nextUp().includes(s.id)).sort((a, b) => b.up + b.rare - a.up - a.rare)
  const touch = stuck.length > 0 || skill !== ""
  useEffect(
    () =>
      setOnStick((on, s) => {
        if (on) fx.pop()
        else fx.peel()
        const st = stage()
        if (on && st) {
          setTimeout(() => {
            if (!confetti || get().act !== "laptop") return
            st.crowd.all.forEach((a) => {
              if (a.size > 0.5 && Math.hypot(a.x - s.tx, a.z - s.tz) < 5.5) st.crowd.do(a, "cheer", 1.1)
            })
          }, 260)
        }
      }),
    [],
  )
  return (
    <Panel id="laptop" label="Skills on your laptop" height={210}>
      {(on) => (
        <>
          <div className="copy sm:max-w-[32vw]">
            <Title on={on}>What’s on your laptop?</Title>
            <Rise on={on} className="mt-3 sm:mt-5 sm:text-[1.25rem]">
              <p className={cn("max-w-[36ch]", touch && !byCv && "hidden sm:block short:hidden")}>
                {byCv
                  ? "Your CV put these on. Add what it missed, or peel off what’s wrong."
                  : "Stick on what you’re already good at. The bigger the sticker, the more employers want it."}
              </p>
              <div aria-live="polite" className="sm:mt-6 sm:min-h-[9.375rem]">
                {k && (
                  <div key={k.id} className="animate-in fade-in slide-in-from-left-4 max-w-[38ch] duration-300">
                    <b className="text-[1.15em] font-extrabold">{k.name}</b>
                    <p className="max-sm:text-[.9375rem]">
                      {k.now} in 100 employers need it today, and at least {k.up} expect to need it more.{" "}
                      {k.rare >= 20
                        ? `${k.rare} struggle to find people who have it.`
                        : `Only ${k.rare} struggle to find it.`}{" "}
                      <span className="hidden sm:inline">{k.more}</span>
                    </p>
                  </div>
                )}
              </div>
              <p className="mt-3 max-w-[38ch] font-semibold max-sm:hidden short:hidden">
                {stuck.length >= SKILLS.length ? (
                  "That’s every sticker there is."
                ) : (
                  <>
                    {stuck.length ? "Worth learning next: " : "In demand most: "}
                    {next.map((s, i) => (
                      <span key={s.id}>
                        {i ? (i < next.length - 1 ? ", " : i > 1 ? ", and " : " and ") : ""}
                        <Highlighter
                          key={s.id}
                          action="underline"
                          color="#ffd11a"
                          strokeWidth={3}
                          iterations={1}
                          multiline
                        >
                          {s.name.toLowerCase().replace(/\bai\b/g, "AI")}
                        </Highlighter>
                      </span>
                    ))}
                    .
                  </>
                )}
              </p>
              <Src className="mt-4 hidden sm:block short:hidden">
                17 of the report’s 34 skills. Pages 37, 38, 43, 45 and 50.
              </Src>
            </Rise>
          </div>
          <div className="sr">
            {SKILLS.map((s) => (
              <button
                key={s.id}
                aria-pressed={stuck.includes(s.id)}
                onFocus={() => put({ skill: s.id })}
                onClick={() => stick(s.id, !stuck.includes(s.id))}
              >
                {s.name}
              </button>
            ))}
          </div>
        </>
      )}
    </Panel>
  )
}

/* 8 */
const GROUPS = [
  ["work with AI at their side", "#ffa9cd"],
  ["are run by AI, with a person checking in", "#ff4f2e"],
  ["barely use AI, or nobody knows yet", "#a9ccff"],
] as const
export function Night() {
  const { lights, shrinking } = useStore()
  const n = split()
  const cord = useRef<HTMLButtonElement>(null)
  const flick = () => {
    const v = !get().lights
    put({ lights: v })
    hush()
    fx.click()
  }
  useGSAP(() => {
    const el = cord.current
    if (!el) return
    let far = 0
    const d = Draggable.create(el, {
      type: "y",
      bounds: { minY: 0, maxY: 120 },
      edgeResistance: 0.8,
      onPress: () => {
        far = 0
      },
      onDrag() {
        far = Math.max(far, this.y)
      },
      onRelease() {
        gsap.to(el, { y: 0, duration: 1.1, ease: "elastic.out(1,.28)" })
        if (far > 34) flick()
      },
      onClick: () => {
        gsap.fromTo(el, { y: 46 }, { y: 0, duration: 1.1, ease: "elastic.out(1,.28)" })
        flick()
      },
    })
    return () => {
      d[0].kill()
    }
  }, [])
  return (
    <Panel id="night" label="Who works in 2032" height={220}>
      {(on) => (
        <>
          <div className="copy max-sm:pr-16 sm:max-w-[32vw]">
            <Title on={on} key={lights ? "l" : "d"}>
              {lights ? (shrinking ? "Jobs that are shrinking" : "Jobs that are growing") : "It’s 2032. Who’s working?"}
            </Title>
            <Rise on={on} className="mt-3 sm:mt-5 sm:text-[1.25rem]">
              <p className="max-w-[34ch]">
                {lights
                  ? shrinking
                    ? "Out of 100 of them, AI is expected to run nearly half, start to finish. Tap someone and ask what they do all day."
                    : "Out of 100 of them, the biggest group still has a person at the desk, with AI helping. Tap someone and ask what they do all day."
                  : "Shine your light over the desks. Then pull the cord to see everyone."}
              </p>
              {lights ? (
                <Button
                  onClick={() => {
                    hush()
                    put({ shrinking: !shrinking })
                    fx.pop()
                  }}
                  className={cn(pill, "mt-4 bg-white text-ink hover:bg-you sm:mt-6")}
                >
                  {shrinking ? "Show growing jobs" : "Show shrinking jobs"}
                </Button>
              ) : (
                <span />
              )}
              <Src className="mt-5 hidden max-w-[36ch] sm:block">
                What employers expect by 2032. Pages 93 and 96. Testers and DevOps are furthest along. Systems engineers
                keep AI as a helper.
              </Src>
            </Rise>
          </div>
          <button
            ref={cord}
            aria-label={lights ? "Turn the lights off" : "Turn the lights on"}
            aria-pressed={lights}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                flick()
              }
            }}
            className="group absolute -top-[8.125rem] right-5 z-30 flex w-14 touch-none flex-col items-center sm:right-auto sm:left-[57.3%] sm:-ml-7"
          >
            <i className="h-[12.8125rem] w-[3px] bg-white sm:h-[14.375rem]" />
            <i className="-mt-1 size-9 rounded-full bg-you transition-transform group-hover:scale-110" />
            <span className="mt-1.5 font-bold whitespace-nowrap">{lights ? "Off" : "Pull"}</span>
          </button>
          {on &&
            lights &&
            GROUPS.map(([t, c], i) => (
              <Pin key={i + String(shrinking)} at={() => P3.set(blocksAt[i].x, 1.2, blocksAt[i].z)}>
                <div className="flex -translate-x-1/2 -translate-y-full items-center gap-2.5 sm:block sm:w-[11.875rem] sm:text-center">
                  <b className="big text-[2.875rem] sm:text-[min(6.4vw,11svh)]" style={{ color: c }}>
                    <NumberTicker value={n[i]} className="tracking-[inherit] text-inherit" />
                  </b>
                  <p className="text-[.875rem] leading-tight font-semibold max-sm:w-[13.125rem] sm:mt-3 sm:text-[1rem]">
                    {t}
                  </p>
                </div>
              </Pin>
            ))}
        </>
      )}
    </Panel>
  )
}

/* 9 */
const vs = (n: number, w: number) => (Math.abs(n - w) <= 2 ? "about the same as everywhere" : `${w} worldwide`)
// One of the names that show up on the map close by. The globe decides which country it belongs to.
function Name({ i }: { i: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  return (
    <Pin
      at={() => {
        const l = globe.labels[i]
        if (l && ref.current && ref.current.textContent !== l.name) ref.current.textContent = l.name
        return l?.at ?? null
      }}
    >
      <span
        ref={ref}
        aria-hidden
        className="block -translate-x-1/2 text-[.8125rem] leading-none font-bold whitespace-nowrap text-ink [-webkit-text-stroke:3px_#fff] [paint-order:stroke_fill]"
      />
    </Pin>
  )
}
// Plus and minus, at the lower right of the ball.
function Zoom({ zoom }: { zoom: number }) {
  const go = (by: number) => {
    fx.click()
    globe.glide(by)
  }
  return (
    <Pin
      at={(s) => {
        const r = s.mob ? 0.98 : 0.86
        return P3.set(5.2 * r, s.mob ? -4.1 : -3.4, 0).add(globe.group.position)
      }}
    >
      <div className="pointer-events-auto flex -translate-x-1/2 -translate-y-1/2 flex-col gap-1.5">
        {(
          [
            ["Zoom in", Plus, 2, zoom > 1],
            ["Zoom out", Minus, 0.5, zoom < 1],
          ] as const
        ).map(([label, Icon, by, off]) => (
          <button
            key={label}
            aria-label={label}
            disabled={off}
            onClick={() => go(by)}
            className="grid size-11 place-items-center rounded-full bg-ink text-white transition-colors hover:bg-you hover:text-ink disabled:bg-ink/45 disabled:hover:text-white"
          >
            <Icon className="size-5" aria-hidden />
          </button>
        ))}
      </div>
    </Pin>
  )
}
export function World() {
  const { place, country, zoom, flat } = useStore()
  const p: Place | undefined = PLACES[place]
  const c = COUNTRY(country)
  const [q, setQ] = useState("")
  const [focus, setFocus] = useState(false)
  const names = useMemo(
    () =>
      Object.entries(EARTH.list)
        .filter(([, v]) => v[1])
        .map(([id, v]) => [+id, v[0]] as const)
        .sort((a, b) => a[1].localeCompare(b[1])),
    [],
  )
  const list = q.trim()
    ? names
        .filter(([, n]) => n.toLowerCase().includes(q.trim().toLowerCase()))
        .sort(
          (a, b) =>
            +b[1].toLowerCase().startsWith(q.trim().toLowerCase()) -
            +a[1].toLowerCase().startsWith(q.trim().toLowerCase()),
        )
        .slice(0, 5)
    : []
  const go = (id: number) => {
    const x = COUNTRY(id)
    globe.show(id)
    put({ country: id, place: x?.[1] ?? "" })
    setQ("")
    fx.pop()
  }
  useEffect(() => {
    setOnCountry(go)
  }, [])
  const act = useStore((s) => s.act)
  const foot = useRef<HTMLDivElement>(null)
  // On phones the facts sit under the globe, so the globe makes room for however many there are.
  useEffect(() => {
    const el = foot.current!
    const ro = new ResizeObserver(() => {
      live.copy.facts = el.offsetHeight
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    if (act === "world" && !get().country) {
      const id = hereId()
      if (id && COUNTRY(id)?.[1]) {
        setTimeout(() => {
          if (!get().country) go(id)
        }, 900)
      }
    }
  }, [act])
  const own = p && c && c[0] === p.name
  const where = own ? c![0] : p?.name
  const best = p?.jobs.find((x) => x[0] !== "AI and machine learning")
  return (
    <Panel id="world" label="Around the world" height={210}>
      {(on) => (
        <>
          <div className="copy sm:max-w-[38vw] short:max-w-[41vw]">
            <Title on={on} key={c?.[0] ?? "w"}>
              {c ? c[0] : "Where do you work?"}
            </Title>
            <Rise on={on} className="mt-2 max-w-[28.75rem] sm:mt-4">
              <div className="relative z-30 max-w-[21.25rem]">
                <Command shouldFilter={false} className="h-auto overflow-visible bg-transparent" label="Country">
                  <label className="flex h-12 items-center gap-3 rounded-full bg-white px-5 text-ink">
                    <Search className="size-5 shrink-0" aria-hidden />
                    <span className="sr">Country</span>
                    <input
                      id="country-search"
                      value={q}
                      onFocus={() => setFocus(true)}
                      onBlur={() => setTimeout(() => setFocus(false), 180)}
                      onChange={(e) => setQ(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && list[0]) {
                          e.preventDefault()
                          e.currentTarget.blur()
                          go(list[0][0])
                        }
                      }}
                      placeholder="Spin the world, or type"
                      autoComplete="off"
                      className="w-full bg-transparent text-[1.0625rem] font-semibold outline-none placeholder:font-medium placeholder:text-ink/60"
                    />
                  </label>
                  {focus && q.trim() && (
                    <CommandList className="absolute top-14 w-full rounded-[1.375rem] bg-white p-1.5 text-ink">
                      <CommandEmpty className="px-4 py-3 text-left">No country by that name.</CommandEmpty>
                      {list.map(([id, n]) => (
                        <CommandItem
                          key={id}
                          value={n}
                          onSelect={() => go(id)}
                          onPointerDown={() => go(id)}
                          className="rounded-2xl px-4 py-2.5 text-[1.0625rem] font-semibold data-[selected=true]:bg-you"
                        >
                          {n}
                        </CommandItem>
                      ))}
                    </CommandList>
                  )}
                </Command>
              </div>
            </Rise>
            <div aria-live="polite" className="hidden sm:block">
              {facts()}
            </div>
          </div>
          <div ref={foot} className="absolute inset-x-5 bottom-[5rem] sm:hidden">
            {facts()}
          </div>
          {on && zoom > 0 && range(LABELS).map((i) => <Name key={i} i={i} />)}
          {on && !flat && <Zoom zoom={zoom} />}
          {on && c && (
            <Pin
              clamp={12}
              at={(s) => {
                const v = globe.tip(P3)
                return v && s.mob && s.project(v).y < 160 ? null : v
              }}
            >
              <Bubble key={country} className="bg-ink text-[.9375rem] text-white">
                {p?.ai != null ? `100 AI jobs become ${100 + p.ai}` : own || p ? "Here!" : "Nothing on us, sorry"}
              </Bubble>
            </Pin>
          )}
        </>
      )}
    </Panel>
  )
  function facts() {
    if (!c) {
      return (
        <p className="mt-5 max-w-[34ch] sm:text-[1.25rem]">
          Every little person is a country in the report. Spin the globe and tap one, or zoom in where it’s crowded.
        </p>
      )
    }
    if (!p) {
      return (
        <p className="mt-5 max-w-[36ch] sm:text-[1.25rem]">The report has no numbers for {c[0]}. Try a neighbour.</p>
      )
    }
    return (
      <div
        key={country}
        className="animate-in fade-in slide-in-from-bottom-3 space-y-2.5 text-[.9688rem] leading-snug duration-500 sm:mt-6 sm:space-y-4 sm:text-[1.1875rem] short:mt-3 short:space-y-1.5 short:text-[.875rem]"
      >
        {!own && (
          <p>
            {c[0]} isn’t in the report on its own, so this is {where}.
          </p>
        )}
        <p>
          {p.ai != null ? (
            <>
              For every <b>100 AI jobs</b> today, expect <b>{100 + p.ai}</b> by 2032. Worldwide it’s {100 + WORLD.ai}.
            </>
          ) : (
            <>The report gives no figure for AI jobs here.</>
          )}
          {best && (
            <span className="max-sm:hidden">
              {" "}
              For{" "}
              {best[0]
                .toLowerCase()
                .replace("business intelligence", "BI analysts")
                .replace("digital transformation", "digital change leads")}
              , {best[1] === 0 ? "nothing changes" : `it’s ${100 + best[1]}`}.
            </span>
          )}
        </p>
        <p>
          <b>{p.churn} in 100 jobs</b> of any kind will be brand new or gone ({vs(p.churn, WORLD.churn)}).
        </p>
        <p>
          <b>{p.hiring} in 100 employers</b> expect more hiring in their field ({vs(p.hiring, WORLD.hiring)}).
        </p>
        <Src className="short:hidden">
          Pages {p.page} and {p.page + 1}
        </Src>
      </div>
    )
  }
}

/* 10 */
const SHORT: Record<string, string> = { ai: "AI", data: "building with AI" }
export function steps(): [string, string, string][] {
  const plan = planFor(get().goal)
  if (plan) return plan
  const j = job()
  const n = SKILLS.find((k) => k.id === nextUp()[0])
  const late = j.net < 0
  return [
    ["job-" + j.id, late ? "Start moving now" : "Follow the growth", j.tip],
    [
      "skill-" + (n?.id ?? "all"),
      n ? `Get good at ${SHORT[n.id] ?? n.name.toLowerCase()}` : "Keep your skills warm",
      !n
        ? "2 in 5 of the skills people use today will be different by 2032."
        : n.id === "ai"
          ? "It takes about 7 hours to get started, says Coursera. A third of employers struggle to hire for it."
          : n.id === "data"
            ? "About 136 hours to get started, says Coursera. A third of employers struggle to hire for it."
            : `${n.rare} in 100 employers struggle to find it, and more will need it by 2032.`,
    ],
    [
      "ship",
      "Finish one thing you can show",
      "64 in 100 employers count past work among the best ways to judge you. For a degree it’s 23.",
    ],
    ["check", "Practise catching AI’s mistakes", "Checking AI’s work is one of the new jobs employers mention most."],
    [
      "look",
      "Look outside tech companies",
      "Travel, consulting and telecoms expect AI jobs to grow faster than IT firms do.",
    ],
  ]
}
const copyText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // some embedded pages block the clipboard
    const box = document.createElement("textarea")
    box.value = text
    box.style.cssText = "position:fixed;opacity:0"
    document.body.append(box)
    box.select()
    const ok = document.execCommand("copy")
    box.remove()
    return ok
  }
}
const small = "max-sm:h-11 max-sm:px-4 max-sm:text-[1rem]" // so that two buttons fit side by side on a phone
export function Next() {
  const mob = useMob()
  const slim = useLow() || mob
  const { done, end, goal, cv } = useStore()
  const to = cv && goal && goal !== cv.id ? jobOf(goal) : null
  const way = cv ? goal : ""
  const list = steps()
  const id = useStore((s) => s.job)
  const n = Math.min(done.length, 5)
  const [copied, setCopied] = useState(false)
  const [there, setThere] = useState(true)
  const wait = useRef(0)
  const hop = (i: number) => {
    if (end) return
    const at = get().done.length
    const to = i + 1
    if (to === at) return
    put({
      done: steps()
        .slice(0, to)
        .map((s) => s[0]),
    })
    cheerOn()
    fx.pop()
    setThere(false)
    clearTimeout(wait.current)
    wait.current = window.setTimeout(() => setThere(true), calm ? 0 : 560)
    const s = stage()
    if (s) {
      const [x, z] = stoneAt(i, s.mob)
      setTimeout(() => confetti.burst(x, 1.2, z, to === 5 ? 160 : 34, to === 5 ? 1.4 : 0.8), 600)
    }
    if (to === 5) setTimeout(fx.yes, 650)
  }
  useEffect(() => {
    put({
      done: steps()
        .slice(0, Math.min(get().done.length, 5))
        .map((s) => s[0]),
    })
  }, [id, goal])
  const copy = () =>
    copyText(
      `${to ? `My five steps to becoming ${an(to.one)}` : `My five steps to 2032 as ${an(job().one)}`}\n\n${list.map((s, i) => `${i + 1}. ${s[1]}. ${s[2]}`).join("\n")}${way && `\n\n${ROADMAPS[way][1]} roadmap: ${roadmapAt(way)}`}`,
    ).then((ok) => {
      if (ok) {
        setCopied(true)
        setTimeout(() => setCopied(false), 1800)
      }
    })
  return (
    <Panel id="next" label="Five next steps" height={190}>
      {(on) => (
        <>
          <div className="copy">
            {end ? (
              <>
                <Title on={on} className="text-[2.4rem]! sm:text-[min(7vw,12svh)]!">
                  See you in 2032
                </Title>
                <Rise on={on} className="mt-4 flex flex-wrap gap-3 max-sm:gap-2">
                  <Share className={cn(pill, small, "bg-ink text-white hover:bg-white hover:text-ink")}>
                    Share my result
                  </Share>
                  <Button onClick={copy} className={cn(pill, small, "bg-white text-ink hover:bg-you")}>
                    {copied ? "Copied" : "Copy my steps"}
                  </Button>
                  {way && (
                    <Roadmap
                      id={way}
                      brief
                      className="border-2 border-ink max-sm:px-4 hover:bg-ink hover:text-white sm:h-13"
                    />
                  )}
                  <Button
                    onClick={() => {
                      put({ end: false, done: [] })
                      goTo("start")
                    }}
                    className={cn(pill, small, "bg-white text-ink hover:bg-you")}
                  >
                    Start again
                  </Button>
                  <Button onClick={() => goTo("ask")} className={cn(pill, small, "bg-white text-ink hover:bg-you")}>
                    More from the report
                  </Button>
                  <Star className="max-sm:px-4 sm:h-13" />
                </Rise>
              </>
            ) : (
              <>
                <Title on={on} key={goal}>
                  {to ? `Five steps to ${to.one}` : "Five steps from here"}
                </Title>
                <Rise
                  on={on}
                  className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-3 sm:max-w-[54vw] short:max-w-none short:gap-y-2 sm:gap-x-6 short:gap-x-3 sm:text-[1.25rem]"
                >
                  <p className="max-w-[48ch] short:w-full short:max-w-none short:text-[1rem]" aria-live="polite">
                    {slim && n
                      ? list[n - 1][2]
                      : n === 5
                        ? "You made it across. The crowd’s going wild."
                        : to
                          ? "Jump from stone to stone. This plan is this site’s own, built from what you can do already."
                          : "Jump from stone to stone. These are this site’s suggestions, based on the numbers."}
                  </p>
                  {slim && n < 5 && (
                    <Button onClick={() => hop(n)} className="h-11 rounded-full px-5 text-[1rem] font-bold">
                      {n ? "Next stone" : "First stone"}
                    </Button>
                  )}
                  {n === 5 && (
                    <RippleButton
                      rippleColor="#ff4f2e"
                      onClick={() => put({ end: true })}
                      className={cn(
                        pill,
                        "border-0 bg-ink text-white max-sm:h-11 max-sm:px-4 max-sm:text-[1rem] short:h-11 short:text-[1rem]",
                      )}
                    >
                      Gather everyone
                    </RippleButton>
                  )}
                  {way && <Roadmap id={way} brief className="border-2 border-ink hover:bg-ink hover:text-white" />}
                  {to && n === 0 && (
                    <button
                      onClick={() => {
                        fx.click()
                        put({ goal: "" })
                      }}
                      className="text-left text-[1rem] font-semibold underline decoration-2 underline-offset-4 hover:text-white"
                    >
                      {slim && !mob ? "Show general steps" : "Not switching? Show the general steps"}
                    </button>
                  )}
                </Rise>
              </>
            )}
          </div>
          {on &&
            !end &&
            list.map((s, i) => (
              <Pin
                key={i}
                at={(st) => {
                  const [x, z] = stoneAt(i, st.mob)
                  return st.mob ? P3.set(i % 2 ? -1.93 : 1.93, 0.2, z) : P3.set(x, 0, z + 1.45)
                }}
              >
                <button
                  onClick={() => hop(i)}
                  aria-current={i === n - 1 ? "step" : undefined}
                  className="pointer-events-auto block w-[min(48vw,12rem)] -translate-x-1/2 px-1 py-1.5 text-center text-[clamp(.875rem,calc(var(--u)*.6px),1.0625rem)] max-sm:-translate-y-1/2 leading-[1.12] font-extrabold text-balance sm:w-[calc(var(--u)*3.95px)] sm:text-[1.3125rem] short:text-[clamp(.75rem,calc(var(--u)*.45px),1.3125rem)]"
                >
                  {s[1]}
                </button>
              </Pin>
            ))}
          {on && !end && there && !slim && (
            <Pin key={"b" + n} clamp={14} at={(s) => above(s.crowd.all[s.crowd.you], 2.1)} className="z-30">
              <Bubble className="max-w-[min(20.625rem,86vw)] sm:text-[1.125rem]">
                <p aria-live="polite">{n ? list[n - 1][2] : "Ready when you are."}</p>
                {n < 5 && (
                  <button
                    onClick={() => hop(n)}
                    className="mt-2.5 h-10 rounded-full bg-you px-4.5 text-[1rem] font-bold hover:bg-ink hover:text-white"
                  >
                    {n ? "Next stone" : "Jump to the first stone"}
                  </button>
                )}
              </Bubble>
            </Pin>
          )}
        </>
      )}
    </Panel>
  )
}
