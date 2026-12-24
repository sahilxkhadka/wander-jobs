import * as THREE from "three"
import { cn } from "@/lib/utils"
import { ADS_DATE, ADS_PLACES, adsFor, BUREAU, verdict } from "../data/opinions"
import { jobOf } from "../data/report"
import { fx } from "../sound"
import { put, useStore } from "../state"
import { campAt, hear } from "../world/agree"
import { an, Panel, Pin, Rise, Src, stage, Title } from "./kit"

const P3 = new THREE.Vector3()
const day = new Date(ADS_DATE + "T12:00").toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
})

export function Agree() {
  const { job: id, voice, adsIn } = useStore()
  const j = jobOf(id)
  const us = BUREAU[id]
  const ads = adsFor(id, adsIn)
  const within = ADS_PLACES.find((p) => p[0] === adsIn)![2]
  const all = [
    { who: "The report", n: 100 + j.net, what: "jobs in 2032, worldwide" },
    { who: "US labour bureau", n: Math.round(100 + us.change), what: "jobs in 2035, in the US" },
    { who: "Job ads today", n: ads.now, what: `ads now, in ${within}` },
  ]
  const says = [
    "The World Economic Forum asked 1,500 big employers around the world what they expect from 2027 to 2032. These are opinions, and small firms are missing.",
    `The US Bureau of Labor Statistics works out how the American economy may change from 2025 to 2035. ${us.near ? `It doesn’t count ${j.many}. The closest it has is ${us.group}.` : `It counts this job under ${us.group}.`}`,
    `${ads.name} job ads on Indeed in ${within}. For every 100 in February 2020 there were ${ads.now} on ${day}, and ${ads.before} a year earlier. This is hiring now, not a forecast.`,
  ]
  const press = (n: number) => {
    fx.pop()
    hear(n, stage())
  }
  return (
    <Panel id="agree" label="What other sources say" height={200}>
      {(on) => (
        <>
          <div className="copy">
            <Title on={on}>{verdict(j)}</Title>
            <Rise on={on} className="mt-2 sm:mt-4 sm:text-[1.25rem]">
              <p className="max-w-[60ch] short:max-w-[80ch] short:text-[1rem]" aria-live="polite">
                {voice >= 0
                  ? says[voice]
                  : `Two forecasts and today’s job ads for ${an(j.one)}, each starting from 100. A block means more, a hole means fewer. Tap a crowd to hear why.`}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 sm:mt-4" role="group" aria-label="Job ads in">
                <span className="mr-1.5 text-[.9375rem] font-semibold [@media(max-width:699px)_and_(max-height:700px)]:hidden">
                  Show job ads in
                </span>
                {ADS_PLACES.map(([place, name]) => (
                  <button
                    key={place}
                    aria-pressed={place === adsIn}
                    onClick={() => {
                      fx.click()
                      put({ adsIn: place, voice: 2 })
                    }}
                    className={cn(
                      "h-9 rounded-full px-3 text-[.9375rem] font-bold transition-colors sm:px-4",
                      place === adsIn ? "bg-ink text-white" : "bg-white/55 hover:bg-white",
                    )}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </Rise>
          </div>
          {on &&
            all.map((x, n) => (
              <Pin
                key={n}
                at={(s) => {
                  const [cx, cz] = campAt(n, s.mob)
                  return s.mob ? P3.set(cx + 3.65, 0.4, cz) : P3.set(cx, 0, cz + 3)
                }}
              >
                <button
                  onClick={() => press(n)}
                  aria-pressed={voice === n}
                  className="pointer-events-auto block max-sm:-translate-y-1/2 sm:-translate-x-1/2"
                >
                  <Label {...x} on={voice === n} />
                </button>
              </Pin>
            ))}
          <Src className="absolute right-5 bottom-[5.8rem] left-5 hidden sm:block sm:left-[4.2vw] short:hidden">
            Sources: report page 24, US Bureau of Labor Statistics table 1.2, Indeed Hiring Lab (CC BY 4.0).
          </Src>
        </>
      )}
    </Panel>
  )
}
function Label({ who, n, what, on }: { who: string; n: number; what: string; on: boolean }) {
  return (
    <span
      className={cn(
        "flex flex-col items-center rounded-2xl px-3 py-1 text-center leading-tight whitespace-nowrap max-sm:items-start max-sm:px-2 max-sm:text-left max-sm:whitespace-normal max-sm:w-[7.6rem] short:py-0.5",
        on && "bg-white",
      )}
    >
      <b
        className="text-[2rem] leading-none font-extrabold tabular-nums sm:text-[min(4vw,7svh)] short:text-[1.5rem]"
        style={{ fontStretch: "118%" }}
      >
        {n}
      </b>
      <span className="text-[.875rem] sm:mt-0.5 sm:text-[1.0625rem] short:text-[.8125rem]">
        <b className="block font-extrabold">{who}</b>
        {what}
      </span>
    </span>
  )
}
