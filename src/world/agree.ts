// Three crowds for three sources. Each stands on a block when there is more work, or in a hole when there is less.
import * as THREE from "three"
import { ADS_PLACES, adsFor, BUREAU } from "../data/opinions"
import { get, job, put } from "../state"
import { hereId } from "./globe"
import { shape } from "./paint"
import { layer } from "./people"
import { at, piece } from "./poster"
import { fill, rbox } from "./props"
import type { Scene, Stage } from "./stage"
import { exit, P, put3, range, under } from "./scenes"

const damp = THREE.MathUtils.damp
const clamp = THREE.MathUtils.clamp
const EACH = 33
const WIDE = 6.9
const DEEP = 4.7

/** How far each source is from 100: the report, the US bureau, and job ads against early 2020. */
export const changes = () => [job().net, BUREAU[job().id].change, adsFor(job().id, get().adsIn).now - 100]
export const campAt = (n: number, mob: boolean): [x: number, z: number] =>
  mob ? [0, (n - 1) * 6.4] : [(n - 1) * 8.6, 0]
const height = (n: number) => clamp(n * 0.065, -1.35, 2.7)

// A round huddle, evenly filled from the middle outwards.
const huddle = range(EACH).map((i) => {
  const r = Math.sqrt((i + 0.5) / EACH)
  const a = i * 2.39996
  return [Math.cos(a) * r * (WIDE / 2 - 0.55), Math.sin(a) * r * (DEEP / 2 - 0.45)]
})

const group = new THREE.Group()
const blocks = fill(layer(piece(rbox(WIDE, 1, DEEP, 0.07, 1), 0, at(0, 0.5, 0)), 3), "#ffffff")
const holes = range(3).map(() =>
  shape(WIDE + 0.5, DEEP + 0.4, 700, (g, w, h) => {
    const oval = (y: number, color: string) => {
      g.fillStyle = color
      g.beginPath()
      g.ellipse(w / 2, y, w / 2 - 2, h / 2 - 2, 0, 0, 7)
      g.fill()
    }
    oval(h / 2, "#a83c74")
    g.save()
    g.clip()
    oval(h * 0.62, "#5b1440")
    g.restore()
  }),
)
group.add(blocks, ...holes)
const tall = [0, 0, 0]

const HOME: Record<number, string> = { 840: "US", 826: "GB", 276: "DE", 250: "FR", 124: "CA", 36: "AU" }
export const homeAds = () => HOME[hereId()] ?? ADS_PLACES[0][0]

const camp = (seat: number) => (seat > 0 && seat < 1 + EACH * 3 ? (seat - 1) % 3 : -1)
export const AGREE: Scene = {
  id: "agree",
  floor: P,
  ink: "dark",
  group,
  push: 0.8,
  leave: () => put({ voice: -1 }),
  shot: (s) =>
    s.mob
      ? { at: [1.7, 0.9, 0], el: 0.78, w: 12, h: 14, box: [0.02, under(s, 0.3, 0.6), 0.98, 0.9] }
      : {
          at: [0, 0.9, 1.1],
          el: 0.42,
          w: 25.4,
          h: 7.6,
          box: [0.03, under(s, 0.42, 0.6), 0.97, s.H < 520 ? 0.72 : 0.78],
        },
  sun: () => [-240, 330, 220],
  direct: (a, k, s) => {
    const n = camp(k)
    if (n < 0 && k !== 0) return exit(a, s)
    a.tsize = 1
    if (k === 0) {
      // You stand in front, between the first two.
      a.tx = s.mob ? 3.1 : -4.3
      a.tz = s.mob ? 3.4 : 3.1
      a.look = 0.7
      return
    }
    const [x, z] = campAt(n, s.mob)
    const [dx, dz] = huddle[Math.floor((k - 1) / 3)]
    const change = changes()[n]
    a.tx = x + dx
    a.tz = z + dz
    a.look = 0.6
    const there = Math.abs(a.x - x) < WIDE / 2 && Math.abs(a.z - z) < DEEP / 2
    a.ty = there ? height(change) : 0
    const happy = change > 2 && a.seed > 0.45
    a.pose = !there ? "idle" : change < -2 ? (a.seed > 0.6 ? "no" : "listen") : happy ? "up" : "idle"
    s.crowd.tint(a.i, n === get().voice ? "#ffffff" : SHIRTS[n])
  },
  tick: (dt, s, on) => {
    changes().forEach((change, n) => {
      const [x, z] = campAt(n, s.mob)
      const here = s.scene === AGREE && s.since > 0.5
      tall[n] = damp(tall[n], here ? height(change) : 0, 7, dt)
      const up = Math.max(0, tall[n])
      blocks.setMatrixAt(n, put3(x, -0.02, z, 0, 0, 0, up > 0.01 ? on : 0, Math.max(0.001, up), on))
      holes[n].position.set(x, 0.012, z)
      holes[n].scale.setScalar(tall[n] < -0.01 ? on * Math.min(1, -tall[n] * 5) : 0.0001)
    })
    blocks.instanceMatrix.needsUpdate = true
  },
  hover: (a, p, s) => (campUnder(a && s.crowd.seat(a.i), p.ground, s) >= 0 ? "pointer" : ""),
  tap: (a, p, s) => {
    const n = campUnder(a && s.crowd.seat(a.i), p, s)
    if (n >= 0) hear(n, s)
    return n >= 0
  },
}
const SHIRTS = ["#2b4bf2", "#1b1330", "#ff4f2e"]

function campUnder(seat: number | null, p: THREE.Vector3 | null, s: Stage) {
  if (seat != null && camp(seat) >= 0) return camp(seat)
  if (!p) return -1
  return range(3).findIndex((n) => {
    const [x, z] = campAt(n, s.mob)
    return Math.abs(p.x - x) < WIDE / 2 && Math.abs(p.z - z) < DEEP / 2
  })
}
/** Lets one of the three explain itself. */
export function hear(n: number, s: Stage | null) {
  put({ voice: get().voice === n ? -1 : n })
  s?.crowd.all.forEach((a) => {
    if (camp(s.crowd.seat(a.i)) === n && a.seed > 0.4) s.crowd.hop(a, 2 + a.seed * 2)
  })
}
