import { useEffect } from "react"
import { cn } from "@/lib/utils"
import { fx } from "./sound"
import { get, hush, job, live, put, say, useStore } from "./state"
import { SCENES } from "./world/all"
import { agentJob } from "./world/scenes"
import { above, an, Bubble, Pin, ScrollTrigger, setJump, stage, useGSAP } from "./ui/kit"
import { Agree } from "./ui/agree"
import { Move, useDrop } from "./ui/move"
import { Path } from "./ui/path"
import { STOPS } from "./ui/stops"
import { Duties } from "./ui/tasks"
import { Ask, Employers, FindJob, Laptop, LineUp, Next, Night, Start, World, Years } from "./ui/panels"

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
    STOPS.forEach(({ id }) =>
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
        <Duties />
        <Move />
        <Next />
        <Ask />
        <Agree />
        <LineUp />
        <Employers />
        <Laptop />
        <Night />
        <World />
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
