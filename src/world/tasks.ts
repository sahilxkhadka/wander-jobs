// Your eight main tasks, a desk each. Where people already hand the work to an AI, a robot sits there with them.
import * as THREE from "three"
import { dutiesOf } from "../data/tasks"
import { get, put } from "../state"
import { Desks, Robots } from "./props"
import { exit, range, under, V } from "./scenes"
import type { Scene, Stage } from "./stage"

const damp = THREE.MathUtils.damp
const N = 8
const group = new THREE.Group()
const desks = new Desks(N)
const robots = new Robots(N)
group.add(desks.group, robots.group)

const cols = (mob: boolean) => (mob ? 2 : 4)
export const deskAt = (n: number, mob: boolean): [x: number, z: number] => {
  const c = cols(mob)
  const across = (n % c) - (c - 1) / 2
  const row = Math.floor(n / c)
  return mob ? [across * 5.9, (row - 1.5) * 4.1] : [across * 4.7, (row - 0.5) * 5.6]
}
const size = range(N).map(() => 0)

export const DUTY: Scene = {
  id: "tasks",
  floor: V,
  ink: "dark",
  group,
  push: 0.8,
  leave: () => put({ duty: -1 }),
  shot: (s) =>
    s.mob
      ? {
          at: [0, 0.5, 0.2],
          el: 0.86,
          w: 10.6,
          h: 11.9,
          box: [0.02, under(s, 0.3, 0.55), 0.98, s.H < 700 ? 0.84 : 0.88],
        }
      : {
          at: [0, 0.7, 0.3],
          el: 0.62,
          w: 18.6,
          h: 6.6,
          box: [0.03, under(s, 0.34, 0.55), 0.97, s.H < 520 ? 0.84 : 0.82],
        },
  sun: () => [-240, 330, 220],
  direct: (a, k, s) => {
    if (k > N) return exit(a, s)
    a.tsize = 1
    const open = get().duty
    if (k === 0) {
      // You walk over to the task that is open. Until then you wait between the rows.
      const [x, z] = deskAt(Math.max(0, open), s.mob)
      a.tx = open < 0 ? 0 : x - 1.15
      a.tz = open < 0 ? (s.mob ? 1.3 : 0.4) : z - 0.15
      a.look = 0.7
      if (open >= 0) a.pose = "listen"
      return
    }
    const [x, z] = deskAt(k - 1, s.mob)
    a.tx = x - 0.12
    a.tz = z - 0.62
    a.tf = 0
    a.still = true
    a.pose = "type"
  },
  tick: (dt, s, on) => {
    const list = dutiesOf(get().job)
    range(N).forEach((n) => {
      const [x, z] = deskAt(n, s.mob)
      const here = s.scene === DUTY && s.since > 0.5 + n * 0.12 && list[n].ai
      const open = get().duty === n
      size[n] = damp(size[n], here ? (open ? 1.12 : 0.92) : 0, 9, dt)
      desks.set(n, x, z, on)
      const hop = Math.abs(Math.sin(s.time * (open ? 7 : 2) + n)) * (open ? 0.22 : 0.03)
      robots.set(n, x + 0.92, hop, z - 0.35, -0.25 + Math.sin(s.time * 0.8 + n) * 0.14, size[n] * on)
    })
    desks.done()
    robots.done()
  },
  hover: (a, p, s) => (taskUnder(a && s.crowd.seat(a.i), p.ground, s) >= 0 ? "pointer" : ""),
  tap: (a, p, s) => {
    const n = taskUnder(a && s.crowd.seat(a.i), p, s)
    if (n >= 0) openTask(n, s)
    return n >= 0
  },
}
function taskUnder(seat: number | null, p: THREE.Vector3 | null, s: Stage) {
  if (seat != null && seat > 0 && seat <= N) return seat - 1
  if (!p) return -1
  return range(N).findIndex((n) => {
    const [x, z] = deskAt(n, s.mob)
    return Math.abs(p.x - x) < 1.6 && Math.abs(p.z - z) < 1.4
  })
}
/** Opens one of the eight tasks, and sends you over to it. */
export function openTask(n: number, s: Stage | null) {
  put({ duty: get().duty === n ? -1 : n })
  const a = s?.crowd.all.find((x) => s.crowd.seat(x.i) === n + 1)
  if (a) s!.crowd.hop(a, 3)
}
