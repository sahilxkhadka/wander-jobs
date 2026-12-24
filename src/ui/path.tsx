import { useEffect, useRef, useState } from "react"
import { List } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { fx, toggleSound } from "../sound"
import { get, live } from "../state"
import { goTo, gsap } from "./kit"
import { Star } from "./share"
import { EXTRAS, PATH, STOPS, type Stop } from "./stops"

const clamp = (v: number) => Math.max(0, Math.min(1, v))
const CELLS: Stop[] = [...PATH, { id: EXTRAS[0].id, name: "More" }]

// The way through the page: a line along the bottom edge with you walking on it, and a menu with every stop.
export function Path({ light, act }: { light: boolean; act: string }) {
  const man = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const i = STOPS.findIndex((s) => s.id === act)
  const next = STOPS[i + 1] ?? PATH[PATH.length - 1]
  const [menu, setMenu] = useState(false)
  const [notes, setNotes] = useState(false)
  const [loud, setLoud] = useState(false)
  useEffect(() => {
    let x = 0
    let still = 0
    const f = () => {
      const el = man.current
      const r = rail.current
      if (!el || !r) return
      const k = STOPS.findIndex((s) => s.id === get().act)
      // The extras share the last stretch of the line.
      const past = k - PATH.length
      const at = past < 0 ? k + clamp(live.p) * 0.92 : PATH.length + ((past + clamp(live.p)) / EXTRAS.length) * 0.92
      const to = (at / CELLS.length) * r.clientWidth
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
        <i className="absolute inset-x-0 bottom-[1.4375rem] h-[3px] rounded-full bg-current opacity-35" />
        <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${CELLS.length},minmax(0,1fr))` }}>
          {CELLS.map(({ id, name }, k) => {
            const here = k === Math.min(i, PATH.length)
            return (
              <button
                key={id}
                onClick={() => {
                  fx.click()
                  goTo(id)
                }}
                aria-label={k < PATH.length ? name : "More from the report"}
                aria-current={here ? "step" : undefined}
                className="group relative h-full text-left"
              >
                <i
                  className={cn(
                    "absolute bottom-[1.125rem] left-0 size-[.8125rem] rounded-full border-[3px] border-current transition-colors",
                    k <= i ? "bg-current" : "bg-transparent",
                  )}
                />
                {/* On a phone only the stop you are at has room for its name. */}
                <span
                  className={cn(
                    "absolute -bottom-0.5 text-[.8125rem] font-semibold whitespace-nowrap transition-opacity",
                    k > 4 ? "max-sm:right-0" : "max-sm:left-0",
                    "sm:left-0",
                    here ? "opacity-100" : "opacity-75 group-hover:opacity-100 max-lg:opacity-0",
                  )}
                >
                  {here ? STOPS[i].name : name}
                </span>
              </button>
            )
          })}
        </div>
        <div ref={man} className="pointer-events-none absolute bottom-[1.4375rem] left-[-.4375rem]" aria-hidden>
          <Walker />
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 pb-0.5">
        <button
          onClick={() => setMenu(true)}
          className="flex h-11 items-center gap-2 rounded-full px-2.5 text-[.875rem] font-semibold whitespace-nowrap underline-offset-4 hover:underline"
        >
          <List className="size-5" aria-hidden />
          Menu
        </button>
        <Button
          onClick={() => goTo(next.id)}
          className="h-11 rounded-full bg-(--fg) px-5 text-[.9375rem] font-bold text-white hover:bg-you hover:text-ink [.light_&]:text-ink"
        >
          {i === PATH.length - 1 ? "More" : i === STOPS.length - 1 ? "My plan" : "Next"}
        </Button>
      </div>
      <Menu
        open={menu}
        close={() => setMenu(false)}
        act={act}
        loud={loud}
        sound={() => {
          const v = toggleSound(!loud)
          setLoud(v)
          if (v) fx.yes()
        }}
        sources={() => {
          setMenu(false)
          setNotes(true)
        }}
      />
      <Notes open={notes} set={setNotes} />
    </nav>
  )
}
// Every stop by name: your path first, and what else there is below it.
function Menu({
  open,
  close,
  act,
  loud,
  sound,
  sources,
}: {
  open: boolean
  close: () => void
  act: string
  loud: boolean
  sound: () => void
  sources: () => void
}) {
  const row = ({ id, name, about }: Stop) => (
    <li key={id}>
      <button
        onClick={() => {
          fx.click()
          close()
          goTo(id)
        }}
        aria-current={id === act ? "step" : undefined}
        className={cn(
          "-mx-3 block w-[calc(100%+1.5rem)] rounded-xl px-3 py-2 text-left leading-tight transition-colors hover:bg-you",
          id === act && "bg-you",
        )}
      >
        <b className="text-[1.125rem] font-extrabold">{name}</b>
        {about && <span className="block text-[.9375rem]">{about}</span>}
      </button>
    </li>
  )
  return (
    <Dialog open={open} onOpenChange={(v) => !v && close()}>
      <DialogContent className="max-h-[88svh] gap-0 overflow-y-auto rounded-[1.75rem] border-0 p-6 text-[1rem] text-ink sm:max-w-[46rem] sm:p-8">
        <DialogTitle className="text-[1.75rem] leading-none font-extrabold" style={{ fontStretch: "118%" }}>
          Where to?
        </DialogTitle>
        <DialogDescription className="sr-only">Every stop on this page</DialogDescription>
        <div className="mt-4 grid gap-x-12 gap-y-4 sm:grid-cols-[1fr_1.7fr]">
          <section>
            <h3 className="mb-1 font-semibold">About you</h3>
            <ol className="max-sm:grid max-sm:grid-flow-col max-sm:grid-cols-2 max-sm:grid-rows-3 max-sm:gap-x-6">
              {PATH.map(row)}
            </ol>
          </section>
          <section>
            <h3 className="mb-1 font-semibold">More from the report</h3>
            <ul>{EXTRAS.map(row)}</ul>
          </section>
        </div>
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t-2 border-ink/10 pt-4 font-semibold">
          <button onClick={sources} className="h-9 underline decoration-2 underline-offset-4">
            Sources
          </button>
          <button onClick={sound} aria-pressed={loud} className="h-9 underline decoration-2 underline-offset-4">
            {loud ? "Turn sound off" : "Turn sound on"}
          </button>
        </p>
      </DialogContent>
    </Dialog>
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
function Notes({ open, set }: { open: boolean; set: (v: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={set}>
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
          by Minish Lab, and a list of about 70 things tech jobs are made of. Only what was found in it is remembered on
          this device, not its words, and “Forget my CV” clears that too. The file itself is never sent. If you ask for
          a closer look, the text you see and agree to goes to Gemma 4, an open AI model by Google that runs on
          Cloudflare’s servers, and only comes back as a list of skills.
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
