import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react"
import * as THREE from "three"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { Draggable } from "gsap/Draggable"
import { InertiaPlugin } from "gsap/InertiaPlugin"
import { useGSAP } from "@gsap/react"
import { cn } from "@/lib/utils"
import { calm, live, low, phone, useStore } from "../state"
import type { Agent } from "../world/crowd"
import type { Stage } from "../world/stage"

gsap.registerPlugin(ScrollTrigger, SplitText, Draggable, InertiaPlugin, useGSAP)
export { gsap, ScrollTrigger, Draggable, useGSAP }

export { an } from "../cv/words"
export const Src = ({ children, className }: { children: ReactNode; className?: string }) => (
  <p className={cn("text-[.875rem] leading-snug text-(--soft)", className)}>{children}</p>
)
export const pill = "h-13 rounded-full px-7 text-[1.0625rem] font-semibold"
let jump: (id: string, f?: number) => void = () => {}
export const setJump = (f: typeof jump) => {
  jump = f
}
export const goTo = (id: string, f?: number) => jump(id, f)

let the: Stage | null = null
export const setStage = (s: Stage | null) => {
  the = s
}
export const stage = () => the

// A piece of the page that follows a point in the 3D world.
export function Pin({
  at,
  clamp,
  className,
  children,
}: {
  at: (s: Stage) => THREE.Vector3 | null
  clamp?: number
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const fn = useRef(at)
  fn.current = at
  useEffect(() => {
    const s = stage()
    if (!s) return
    const el = ref.current!
    const p = { el, at: (x: Stage) => fn.current(x), clamp, w: 0, h: 0 }
    const ro = new ResizeObserver(() => {
      p.w = el.offsetWidth
      p.h = el.offsetHeight
    })
    if (clamp) ro.observe(el)
    s.pins.add(p)
    return () => {
      ro.disconnect()
      s.pins.delete(p)
    }
  }, [clamp])
  return (
    <div ref={ref} className={cn("pin", className)}>
      {children}
    </div>
  )
}
const v = new THREE.Vector3()
export const above = (a: Agent | undefined, h = 2.05) =>
  !a || a.size < 0.4 ? null : v.set(a.x, a.y + h * a.size - a.sit * 0.62, a.z)
export const seated = (s: Stage, seat: number) => s.crowd.all.find((a) => s.crowd.seat(a.i) === seat)

const useMedia = (m: MediaQueryList) =>
  useSyncExternalStore(
    (f) => {
      m.addEventListener("change", f)
      return () => m.removeEventListener("change", f)
    },
    () => m.matches,
  )
export const useMob = () => useMedia(phone)
export const useLow = () => useMedia(low)

// Speech bubble. The tail points down at someone's head, or up when the bubble hangs below them.
export function Bubble({
  children,
  className,
  tail = "down",
}: {
  children: ReactNode
  className?: string
  tail?: "down" | "up"
}) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    if (!calm) {
      gsap.from(ref.current, {
        scale: 0.2,
        opacity: 0,
        duration: 0.55,
        ease: "back.out(2.1)",
        transformOrigin: tail === "up" ? "50% -18%" : "50% 118%",
      })
    }
  }, [])
  return (
    <div className={cn("-translate-x-1/2", tail === "up" ? "pt-4" : "-translate-y-full pb-4")}>
      <div ref={ref} className={cn("say", className)} data-tail={tail}>
        {children}
      </div>
    </div>
  )
}

// Headline whose words climb in each time the scene opens or the words change.
export function Title({
  children,
  on,
  as: As = "h2",
  className,
}: {
  children: string
  on: boolean
  as?: "h1" | "h2"
  className?: string
}) {
  const ref = useRef<HTMLHeadingElement>(null)
  useGSAP(
    () => {
      if (!on || calm) return
      const s = SplitText.create(ref.current, { type: "words", wordsClass: "w", mask: "words", aria: "auto" })
      gsap.from(s.words, { yPercent: 115, rotate: 5, duration: 0.75, ease: "expo.out", stagger: 0.035 })
      return () => s.revert()
    },
    { dependencies: [on, children], revertOnUpdate: true },
  )
  return (
    <As ref={ref} key={children} className={cn("title", className)}>
      {children}
    </As>
  )
}
// Everything under the headline follows a beat later.
export function Rise({
  on,
  children,
  className,
  delay = 0.18,
}: {
  on: boolean
  children: ReactNode
  className?: string
  delay?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    if (on && !calm) {
      gsap.from(ref.current!.children, {
        y: 26,
        opacity: 0,
        duration: 0.6,
        ease: "power3.out",
        stagger: 0.07,
        delay,
        clearProps: "transform,opacity",
      })
    }
  }, [on])
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
export function Panel({
  id,
  label,
  height,
  children,
}: {
  id: string
  label: string
  height: number
  children: (on: boolean) => ReactNode
}) {
  const on = useStore((s) => s.act === id)
  const box = useRef<HTMLDivElement>(null)
  // The scene is framed below the words, however long they get.
  useEffect(() => {
    const el = box.current!.querySelector<HTMLElement>(".copy")
    if (!el) return
    const ro = new ResizeObserver(() => {
      live.copy[id] = el.offsetTop + el.offsetHeight
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [id])
  return (
    <section id={id} aria-label={label} style={{ height: `${height}svh` }}>
      <div ref={box} className={cn("panel", on && "on")} inert={!on}>
        {children(on)}
      </div>
    </section>
  )
}
