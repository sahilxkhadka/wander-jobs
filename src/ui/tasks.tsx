import * as THREE from "three"
import { cn } from "@/lib/utils"
import { jobOf } from "../data/report"
import { dutiesOf, helped, listOf, type Duty } from "../data/tasks"
import { fx } from "../sound"
import { useStore } from "../state"
import { deskAt, openTask } from "../world/tasks"
import { an, Panel, Pin, Rise, Src, stage, Title } from "./kit"

const P3 = new THREE.Vector3()
const title = (n: number) =>
  n > 7
    ? "AI already helps with all 8 of your main tasks"
    : n === 1
      ? "AI helps with just 1 of your 8 main tasks"
      : `AI already helps with ${n} of your 8 main tasks`

export function Duties() {
  const { job: id, duty, flat } = useStore()
  const j = jobOf(id)
  const list = dutiesOf(id)
  const { who, near } = listOf(id)
  const open = list[duty]
  const press = (n: number) => {
    fx.pop()
    openTask(n, stage())
  }
  return (
    <Panel id="tasks" label="What AI already does" height={200}>
      {(on) => (
        <>
          <div className="copy">
            <Title on={on}>{title(helped(id))}</Title>
            <Rise on={on} className="mt-2 sm:mt-4 sm:text-[1.25rem]">
              <p className="max-w-[62ch] short:max-w-[84ch] short:text-[1rem]" aria-live="polite">
                {open ? (
                  <>
                    <b className="font-extrabold">{open.says}</b>{" "}
                    {open.ai
                      ? "People already hand this to Claude. Your part is asking well and checking the answer."
                      : "Few people were seen handing this to Claude. That can change, but today it’s on you."}
                  </>
                ) : (
                  <>
                    A robot means people were already giving that task to Claude in late 2025. Other AIs aren’t counted.{" "}
                    {near && `The US has no task list for ${an(j.one)}, so this is the one for ${who}. `}
                    Tap a desk.
                  </>
                )}
              </p>
            </Rise>
          </div>
          {on &&
            list.map((d, n) => (
              <Pin
                key={n}
                at={(s) => {
                  const [x, z] = deskAt(n, s.mob)
                  return P3.set(x, 0, z + 0.42)
                }}
              >
                <div className="-translate-x-1/2">
                  <Sign {...d} on={duty === n} press={() => press(n)} flat={flat} />
                </div>
              </Pin>
            ))}
          <Src className="absolute right-5 bottom-[5.8rem] left-5 hidden sm:block sm:left-[4.2vw] short:hidden">
            Sources: O*NET 31.1 by the US Department of Labor, Anthropic Economic Index (both CC BY).
          </Src>
        </>
      )}
    </Panel>
  )
}
function Sign({ sign, ai, on, press, flat }: Duty & { on: boolean; press: () => void; flat?: boolean }) {
  return (
    <button
      onClick={press}
      aria-pressed={on}
      className={cn(
        "pointer-events-auto block min-h-8 rounded-full px-3 py-0.5 text-[.9375rem] leading-tight font-extrabold whitespace-nowrap transition-colors sm:px-4 sm:text-[1.125rem] short:min-h-7 short:text-[.875rem]",
        on ? "bg-white" : flat ? "bg-white/40" : "hover:bg-white/50",
      )}
    >
      {sign}
      <span className={cn(!flat && "sr-only")}>{ai ? ", AI helps" : ", only people"}</span>
    </button>
  )
}
