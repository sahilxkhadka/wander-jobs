import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { fx, toggleSound } from "./sound"
import { get, hush, job, live, put, say, useStore } from "./state"
import { SCENES } from "./world/all"
import { agentJob } from "./world/scenes"
import { above, an, Bubble, goTo, gsap, Pin, ScrollTrigger, setJump, stage, useGSAP } from "./ui/kit"
import { Agree } from "./ui/agree"
import { Move, useDrop } from "./ui/move"
import { Star } from "./ui/share"
import { Duties } from "./ui/tasks"
import { Ask, Employers, FindJob, Laptop, LineUp, Next, Night, Start, World, Years } from "./ui/panels"

const STOPS: [string, string][] = [
  ["start", "Start"],
  ["job", "Your job"],
  ["years", "To 2032"],
  ["ask", "Ask around"],
  ["agree", "Second opinion"],
  ["line", "Line-up"],
  ["employers", "Employers"],
  ["laptop", "Your laptop"],
  ["tasks", "Your tasks"],
  ["night", "Night shift"],
  ["world", "The world"],
  ["move", "Next move"],
  ["next", "Next steps"],
]
const clamp = (v: number) => Math.max(0, Math.min(1, v))

export default function App() {
  const act = useStore((s) => s.act)
  const flat = useStore((s) => s.flat)
  const light = SCENES.find((s) => s.id === act)?.ink === "light"
  const bubble = useStore((s) => s.say)
  useGSAP(() => {
    const read = (id: string, p: number) => {
      live.p = p
      if (id === "years") live.years = clamp((p - 0.1) / 0.74)
    }
    STOPS.forEach(([id]) =>
      ScrollTrigger.create({
        trigger: "#" + id,
        start: "top 50%",
        end: "bottom 50%",
        onToggle: (t) => {
          if (t.isActive && get().act !== id) {
            put({ act: id })
            hush()
            stage()?.go(id)
          }
          if (t.isActive) read(id, t.progress)
        },
        onUpdate: (t) => read(id, t.progress),
      }),
    )
    setJump((id, f) => {
      const e = document.getElementById(id)
      if (!e) return
      const h = innerHeight
      const p = id === "years" && f != null ? 0.1 + f * 0.74 : (f ?? 0.045)
      scrollTo({ top: id === "start" ? 0 : e.offsetTop - h / 2 + e.offsetHeight * p + 2, behavior: "instant" })
      ScrollTrigger.update()
    })
    const s = stage()
    if (s) {
      s.onScrub = (d) => {
        const e = document.getElementById("line")!
        scrollTo({
          top: Math.max(
            e.offsetTop - innerHeight / 2 + e.offsetHeight * 0.075,
            Math.min(e.offsetTop - innerHeight / 2 + e.offsetHeight * 0.97, scrollY + d * e.offsetHeight),
          ),
          behavior: "instant",
        })
      }
      s.crowd.onLand = (a, h) => {
        if (h > 6) fx.thud(h)
        void a
      }
      s.onSay = (a) => {
        const k = s.crowd.seat(a.i)
        const id = get().act
        const j = agentJob(a.i)
        fx.talk(a.seed)
        const t =
          id === "start"
            ? a.i === s.crowd.you
              ? "I’m you!"
              : `I’m ${an(j.one)}. 100 of us now, ${100 + j.net} in 2032.`
            : id === "years"
              ? k > 99
                ? "I’m new. My job opens up before 2032."
                : a.pose === "box" || a.pose === "sulk"
                  ? `I’m one of the ${job().lose} jobs that go.`
                  : a.i === s.crowd.you
                    ? "Still here!"
                    : "I’m still here in 2032."
              : id === "world"
                ? a.pose === "lift"
                  ? "It’s heavier than it looks."
                  : "Spin it!"
                : id === "next"
                  ? k === 0
                    ? "Here we go."
                    : "Go on, jump!"
                  : "Hello!"
        say(a.i, t)
      }
    }
    if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh())
    put({ ready: true })
  }, [])
  const file = useDrop()
  useEffect(() => {
    if (flat) document.body.style.background = SCENES.find((s) => s.id === act)?.floor ?? ""
  }, [flat, act])
  return (
    <div className={cn(light && "light", flat && "flat")}>
      <main className="relative text-(--fg)">
        <Start />
        <FindJob />
        <Years />
        <Ask />
        <Agree />
        <LineUp />
        <Employers />
        <Laptop />
        <Duties />
        <Night />
        <World />
        <Move />
        <Next />
      </main>
      {bubble && (
        <Pin key={bubble.k} clamp={12} className="z-40" at={(s) => above(s.crowd.all[bubble.i], 2.08)}>
          <Bubble className="text-ink">{bubble.text}</Bubble>
        </Pin>
      )}
      <Path light={light} act={act} />
      {file}
      {flat && (
        <p className="fixed right-4 bottom-20 left-4 z-50 rounded-2xl bg-white p-3.5 text-ink">
          This browser has 3D turned off, so the crowd can’t come. The words and numbers still work.
        </p>
      )}
    </div>
  )
}

// The way through the page: a line along the bottom edge with you walking on it.
function Path({ light, act }: { light: boolean; act: string }) {
  const man = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const i = STOPS.findIndex((s) => s[0] === act)
  const next = STOPS[i + 1]
  const [loud, setLoud] = useState(false)
  useEffect(() => {
    let x = 0
    let still = 0
    const f = () => {
      const el = man.current
      const r = rail.current
      if (!el || !r) return
      const k = STOPS.findIndex((s) => s[0] === get().act)
      const to = ((k + clamp(live.p) * 0.92) / STOPS.length) * r.clientWidth
      const d = to - x
      x += d * 0.14
      still = Math.abs(d) > 1.5 ? 0 : still + 1
      el.classList.toggle("walking", still < 8)
      el.style.transform = `translateX(${x.toFixed(1)}px)`
      const flip = el.firstElementChild as SVGElement
      if (Math.abs(d) > 1.5) flip.style.transform = d < 0 ? "scaleX(-1)" : ""
    }
    gsap.ticker.add(f)
    return () => gsap.ticker.remove(f)
  }, [])
  return (
    <nav
      aria-label="Scenes"
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 flex items-end gap-4 px-5 pb-3 text-(--fg) sm:gap-8 sm:px-[4.2vw] sm:pb-4",
        light && "light",
      )}
    >
      <div ref={rail} className="relative h-12 min-w-0 flex-1">
        <i className="absolute inset-x-0 bottom-[1.1875rem] h-[3px] rounded-full bg-current opacity-35 sm:bottom-[1.4375rem]" />
        <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${STOPS.length},minmax(0,1fr))` }}>
          {STOPS.map(([id, name], k) => (
            <button
              key={id}
              onClick={() => {
                fx.click()
                goTo(id)
              }}
              aria-label={name}
              aria-current={id === act ? "step" : undefined}
              className="group relative h-full text-left"
            >
              <i
                className={cn(
                  "absolute bottom-[.875rem] left-0 size-[.8125rem] rounded-full border-[3px] border-current transition-colors sm:bottom-[1.125rem]",
                  k <= i ? "bg-current" : "bg-transparent",
                )}
              />
              <span
                className={cn(
                  "absolute -bottom-0.5 left-0 text-[.8125rem] font-semibold whitespace-nowrap transition-opacity max-sm:hidden",
                  k === i ? "opacity-100" : "opacity-75 group-hover:opacity-100 max-xl:opacity-0",
                )}
              >
                {name}
              </span>
            </button>
          ))}
        </div>
        <div
          ref={man}
          className="pointer-events-none absolute bottom-[1.1875rem] left-[-.4375rem] sm:bottom-[1.4375rem]"
          aria-hidden
        >
          <Walker />
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 pb-0.5">
        <Notes />
        <button
          onClick={() => {
            const v = toggleSound(!loud)
            setLoud(v)
            if (v) fx.yes()
          }}
          aria-pressed={loud}
          className="h-11 rounded-full px-2.5 text-[.875rem] font-semibold whitespace-nowrap underline-offset-4 hover:underline max-sm:hidden"
        >
          {loud ? "Sound on" : "Sound off"}
        </button>
        {next && (
          <Button
            onClick={() => goTo(next[0])}
            className="h-11 rounded-full bg-(--fg) px-5 text-[.9375rem] font-bold text-white hover:bg-you hover:text-ink [.light_&]:text-ink"
          >
            Next
          </Button>
        )}
      </div>
    </nav>
  )
}
const Walker = () => (
  <svg width="28" height="44" viewBox="0 0 28 44" style={{ transition: "transform .2s" }}>
    <g className="la">
      <path d="M14 27v13" stroke="#1b1330" strokeWidth="5" strokeLinecap="round" />
    </g>
    <g className="lb">
      <path d="M14 27v13" stroke="#1b1330" strokeWidth="5" strokeLinecap="round" />
    </g>
    <rect x="8" y="15.5" width="12" height="15" rx="5.5" fill="#ffd11a" stroke="#1b1330" strokeWidth="1.4" />
    <circle cx="14.4" cy="10" r="5.6" fill="#dc9a6c" stroke="#1b1330" strokeWidth="1.4" />
    <path d="M8.4 9.6a6 6 0 0 1 12 0z" fill="#ffd11a" stroke="#1b1330" strokeWidth="1.4" />
    <circle cx="14.4" cy="2.9" r="2" fill="#fff" stroke="#1b1330" strokeWidth="1.2" />
    <circle cx="17.4" cy="11" r=".95" fill="#1b1330" />
  </svg>
)

const A = ({ href, children }: { href: string; children: string }) => (
  <a className="font-semibold underline underline-offset-4" href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </a>
)
function Notes() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="h-11 rounded-full px-2.5 text-[.875rem] font-semibold whitespace-nowrap underline-offset-4 hover:underline">
          Sources
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[86svh] gap-3 overflow-y-auto rounded-[1.75rem] border-0 p-6 text-[1rem] leading-snug sm:max-w-[35rem] sm:p-8">
        <DialogTitle className="text-[1.75rem] leading-none font-extrabold" style={{ fontStretch: "118%" }}>
          How far to trust this
        </DialogTitle>
        <DialogDescription className="text-[1rem] text-ink">
          The report asked over 1,500 employers what they expect. They have 500 or more staff each, so startups are
          missing. Fast growth can still mean few jobs, because specialist jobs start small.
        </DialogDescription>
        <p>
          The job counts were measured from a chart on page 24 that prints no numbers, so allow about one either way.
          Country numbers come from smaller groups of employers.
        </p>
        <p>
          The second opinions are the{" "}
          <A href="https://www.bls.gov/emp/tables/emp-by-detailed-occupation.htm">US Bureau of Labor Statistics</A>{" "}
          forecast for 2025 to 2035 and job ads counted by{" "}
          <A href="https://github.com/hiring-lab/job_postings_tracker">Indeed Hiring Lab</A> (CC BY 4.0), refreshed
          every week. The three count different things in different places, so compare the direction, not the exact
          number.
        </p>
        <p>
          The eight tasks are the ones people in each job rate as most important, from the{" "}
          <A href="https://www.onetcenter.org/database.html">O*NET 31.1 Database</A> by the U.S. Department of Labor,
          Employment and Training Administration (USDOL/ETA), used under the CC BY 4.0 license. O*NET® is a trademark of
          USDOL/ETA. We put the tasks in our own words, and USDOL/ETA has not approved, endorsed, or tested these
          modifications.
        </p>
        <p>
          The robots come from the{" "}
          <A href="https://huggingface.co/datasets/Anthropic/EconomicIndex">Anthropic Economic Index</A> (CC BY), which
          looks at what people used Claude for at work in August and November 2025. It covers one company’s AI. A task
          without a robot wasn’t seen much, which doesn’t mean AI can’t do it.
        </p>
        <p>
          The advice in the speech bubbles and the five steps are this site’s own reading. The report gives no career
          advice.
        </p>
        <p>
          Your CV is read inside your browser by a small open-source language model,{" "}
          <a
            className="font-semibold underline underline-offset-4"
            href="https://huggingface.co/minishlab/potion-base-8M"
            target="_blank"
            rel="noopener"
          >
            potion-base-8M
          </a>{" "}
          by Minish Lab, and a list of about 70 things tech jobs are made of. The file is never sent anywhere. Only what
          was found in it is remembered on this device, not its words, and “Forget my CV” clears that too.
        </p>
        <p>
          What each job is made of, how long it might take to learn and who comes up as a match are this site’s own
          guesses. Treat them as a place to start.
        </p>
        <p>
          The roadmaps are on{" "}
          <a
            className="font-semibold underline underline-offset-4"
            href="https://roadmap.sh/roadmaps"
            target="_blank"
            rel="noopener noreferrer"
          >
            roadmap.sh
          </a>
          , which isn’t connected to this site. Opening one tells it nothing about you or your CV. Jobs without a
          roadmap of their own there get the closest one.
        </p>
        <p>
          Main source: World Economic Forum,{" "}
          <a
            className="font-semibold underline underline-offset-4"
            href="https://www.weforum.org/reports/the-future-of-jobs-report-2027/"
            target="_blank"
            rel="noopener"
          >
            Future of Jobs Report 2027
          </a>
          . This is an independent summary and isn’t connected to the Forum or any other source here. The country guess
          on the globe comes from your browser’s clock and stays in your browser.
        </p>
        <p>The whole site is open source, so you can check all of this yourself, or make it better.</p>
        <Star className="justify-self-start" />
      </DialogContent>
    </Dialog>
  )
}
