import * as THREE from "three"
import { ASKS, JOBS, PLACES, RANKED, SKILLS, TASKS, find } from "../data/report"
import { ask, calm, get, job, live, phone, put, say, split } from "../state"
import { dice, type Agent } from "./crowd"
import { CLOSEST, Globe } from "./globe"
import { layer } from "./people"
import { floorText, shape, signs, stickers } from "./paint"
import { at, env, piece, poster, shadowOf } from "./poster"
import { Confetti, Desks, Robots, fill, rbox } from "./props"
import type { Ptr, Scene, Shot, Stage } from "./stage"

export const V = "#ff4f2e"
export const P = "#ffa9cd"
export const B = "#2b4bf2"
export const N = "#120c26"
const { clamp, damp, lerp } = THREE.MathUtils
const mix = <T>(list: T[], seed: number) => {
  const r = dice(seed)
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const M = new THREE.Matrix4()
const Q = new THREE.Quaternion()
const E = new THREE.Euler()
const T = new THREE.Vector3()
const S = new THREE.Vector3()
export const put3 = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, k = 1, ky = k, kz = k) =>
  M.compose(T.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, "YXZ")), S.set(k, ky, kz))
// Runs off to the nearest side and disappears.
export const exit = (a: Agent, s: Stage) => {
  if (a.tsize === 0) return
  const side = a.x < 0 ? -1 : 1
  a.tx = side * 40
  a.tz = a.z
  a.fast = 1.15
  if (Math.abs(a.x) > 30 || s.since > 2.2) a.tsize = 0
}
export const agentJob = (i: number) => JOBS[i % JOBS.length]
export const more = (n: number) => (n === 0 ? "no change" : `${Math.abs(n)} ${n > 0 ? "more" : "fewer"}`)

// The top of the frame: below the words, or lower if the scene looks better there.
export const under = (s: Stage, y0: number, gap = 1) =>
  Math.min(0.7, Math.max(y0, ((live.copy[s.scene.id] ?? 0) + gap * s.rem) / s.H))

/* The crowd spells out 2032, seen from above. */
const digits = [
  "M.3 1.9C.3-.6 4.4-.7 4.4 1.9 4.4 3.7 2.2 4.9.2 7L4.7 7",
  "M2.35 0C5.4 0 5.4 7 2.35 7-.7 7-.7 0 2.35 0",
  "M.3.9C1.4-.5 4.2-.3 4.2 1.7 4.2 3.1 2.9 3.4 1.8 3.4 3.3 3.4 4.7 3.9 4.7 5.2 4.7 7.5 1.3 7.6.1 6",
  "M.3 1.9C.3-.6 4.4-.7 4.4 1.9 4.4 3.7 2.2 4.9.2 7L4.7 7",
]
const word = digits.flatMap((d, k) => {
  const e = document.createElementNS("http://www.w3.org/2000/svg", "path")
  e.setAttribute("d", d)
  const L = e.getTotalLength()
  const loop = k === 1
  return range(25).map((i) => {
    const p = e.getPointAtLength((L * i) / (loop ? 25 : 24))
    return [k, p.x - 2.35, p.y - 3.5] as const
  })
})
export const spell = (a: Agent, seat: number, mob: boolean, dz = 0) => {
  const [k, x, z] = word[99 - seat]
  a.tx = mob ? (k % 2 ? 3.15 : -3.15) + x * 1.06 : (k - 1.5) * 6.5 + x * 1.08
  a.tz = (mob ? (k < 2 ? -4.5 : 4.5) + z * 1.02 : z) + dz
}
const START: Scene = {
  id: "start",
  floor: V,
  ink: "dark",
  push: 2.3,
  shot: (s) =>
    s.mob
      ? { at: [0.15, 0.4, 0], el: 1.02, w: 13.1, h: 15.4, box: [0.03, under(s, 0.4), 0.97, 0.9] }
      : { at: [0, 0.4, 0], el: 0.98, w: 26.5, h: 8, box: [0.04, under(s, 0.45), 0.96, 0.9] },
  sun: () => [-330, 250, 170],
  direct: (a, k, s) => {
    if (k > 99) return exit(a, s)
    if (a.size < 0.02 && a.tsize === 1 && s.time < 0.3 && !calm) {
      const g = a.seed * 6.28 + a.i
      a.x = Math.cos(g) * 26
      a.z = Math.sin(g) * 18
      a.size = 1
    }
    a.tsize = 1
    spell(a, k, s.mob)
    a.look = 1
    if (k === 0 && s.time < 2.6 && !calm) {
      a.tx = s.mob ? 9 : 17
      a.tz = s.mob ? 10 : 6
    } // you arrive last, into the last gap
  },
}

/* 28 people hold up signs with job names. */
export const sh = signs(JOBS.map((j) => j.sign))
const order = mix(range(JOBS.length), 11)
export const signSet = () => {
  const boards = layer(piece(rbox(2.6, 1.12, 0.07, 0.03, 1)), 28)
  const faces = layer(piece(new THREE.PlaneGeometry(2.52, 1.08)), 28, false, poster({ map: sh.tex, atlas: true }))
  faces.geometry.setAttribute(
    "aUv",
    new THREE.InstancedBufferAttribute(new Float32Array(range(28).flatMap((i) => sh.uv(i))), 4),
  )
  boards.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 400)
  return { boards, faces }
}
const { boards, faces } = signSet()
const bs = range(28).map(() => ({ y: 0, k: 0 }))
const signG = new THREE.Group()
signG.add(boards, faces)
export const chosen = { id: "", cv: false } // cv: your CV picked it, so the others step aside
// The sign counts as part of the person, so tapping either one works.
const caster = new THREE.Raycaster()
const signUnder = (ray: THREE.Ray | null, a: Agent | null, s: Stage) => {
  if (ray) {
    caster.ray.copy(ray)
    const h = caster.intersectObject(boards, false)[0]
    if (h?.instanceId != null) return s.crowd.all[h.instanceId]
  }
  return a && a.i < 28 ? a : null
}
let rows: { key: string; hits: string[] } = { key: "", hits: [] }
const hits = () => {
  const q = get().query.trim()
  if (q !== rows.key) {
    rows = {
      key: q,
      hits: q
        ? find(q)
            .slice(0, 6)
            .map((j) => j.id)
        : [],
    }
  }
  return rows.hits
}
const SIGNS: Scene = {
  id: "job",
  floor: P,
  ink: "dark",
  group: signG,
  push: 0,
  enter: () => {
    chosen.id = ""
    chosen.cv = false
  },
  shot: (s) => {
    const h = hits().length
    const m: Shot = s.mob
      ? {
          at: [0, 1.5, h ? 13.6 : lerp(-5.2, 4.6, clamp(live.p, 0, 1))],
          el: 0.62,
          w: 9.5,
          h: h ? 7 : 11,
          box: [0.01, under(s, h ? 0.36 : 0.27), 0.99, 0.9],
        }
      : {
          at: [0, 1.5, h ? 3.4 : -0.3],
          el: 0.62,
          w: h ? 15 : 25.4,
          h: h ? 7.6 : 10.2,
          box: [0.02, under(s, 0.25, 0), 0.98, 0.91],
        }
    return m
  },
  sun: () => [-220, 330, 260],
  direct: (a, _k, s) => {
    if (a.i >= 28) return exit(a, s)
    const cols = s.mob ? 3 : 7
    const gap = s.mob ? 3.02 : 3.15
    const dz = s.mob ? 2.75 : 3.5
    const n = order.indexOf(a.i)
    const r = Math.floor(n / cols)
    const c = n % cols
    const h = hits()
    const j = h.indexOf(JOBS[a.i].id)
    const any = get().query.trim() !== ""
    a.tsize = 1
    a.look = 0.6
    a.fast = 1.1
    a.tx = s.mob ? (r === 9 ? 0 : (c - 1) * gap) : (c - 3) * gap + (r % 2 ? 0.3 : -0.3) * (r === 3 ? 0 : 1)
    a.tz = (r - (s.mob ? 4.5 : 1.5)) * dz
    if (any && j >= 0) {
      const w = Math.min(h.length, s.mob ? 2 : 3)
      const rr = Math.floor(j / w)
      a.tx = ((j % w) - (Math.min(w, h.length - rr * w) - 1) / 2) * 3.4
      a.tz = (s.mob ? 17.6 : 6.6) - rr * 2.6
    }
    if (any && j < 0) {
      a.tz -= 3
      if (s.mob || chosen.cv) a.tsize = 0
    }
    a.pose = chosen.id ? (chosen.id === JOBS[a.i].id ? "cheer" : "idle") : any && j < 0 ? "sit" : "hold"
  },
  tick: (dt, s, on) => {
    for (let i = 0; i < 28; i++) {
      const a = s.crowd.all[i]
      const b = bs[i]
      const held = a.pose === "hold" || a.pose === "cheer"
      const hot = s.hot === a && s.scene === SIGNS
      const gone = !!chosen.id
      b.y = damp(b.y, held ? 2.36 + (hot ? 0.28 : 0) + Math.sin(s.time * 1.7 + i) * 0.03 : 0.72, 9, dt)
      b.k = damp(b.k, s.scene === SIGNS && !gone ? 1 : 0, 9, dt)
      const k = b.k * (hot ? 1.12 : 1) * Math.min(1, on * 1.4) * a.size
      const f = a.face
      const rz = Math.sin(s.time * 1.3 + i * 2) * 0.025
      const up = a.pose === "sit" ? 0.42 : 0.02
      boards.setMatrixAt(i, put3(a.x + Math.sin(f) * up, a.y + b.y, a.z + Math.cos(f) * up, -0.12, f, rz, k))
      faces.setMatrixAt(
        i,
        put3(a.x + Math.sin(f) * (up + 0.045), a.y + b.y + 0.004, a.z + Math.cos(f) * (up + 0.045), -0.12, f, rz, k),
      )
    }
    boards.instanceMatrix.needsUpdate = true
    faces.instanceMatrix.needsUpdate = true
  },
  hold: false,
  hover: (a, p, s) => {
    s.hot = signUnder(p.ray, a, s)
    return s.hot ? "pointer" : ""
  },
  tap: (a, _p, s) => {
    const h = signUnder(s.lastRay, a, s)
    if (h) onJob(JOBS[h.i].id)
    return true
  },
}
export let onJob: (id: string) => void = () => {}
export const setOnJob = (f: typeof onJob) => {
  onJob = f
}

/* 100 jobs, five years. The sun is the handle and the shadows are the clock. */
const G = 1.35
const half = 4.5 * G
const leaveOrder = mix(
  range(99).map((i) => i + 1),
  5,
)
const rank = new Map(leaveOrder.map((seat, i) => [seat, i]))
const yearsG = new THREE.Group()
{
  const pad = half + 0.95
  const box = shape(pad * 2, pad * 2, 1400, (g, w, h) => {
    g.strokeStyle = "#fff"
    g.lineWidth = 9
    g.setLineDash([26, 20])
    g.strokeRect(6, 6, w - 12, h - 12)
    g.fillStyle = "rgba(255,255,255,.55)"
    for (let i = 0; i < 100; i++) {
      g.beginPath()
      g.arc(
        w / 2 + ((i % 10) - 4.5) * G * (w / (pad * 2)),
        h / 2 + (Math.floor(i / 10) - 4.5) * G * (h / (pad * 2)),
        9,
        0,
        7,
      )
      g.fill()
    }
  })
  const t = floorText("100 jobs today", 5.6, "#ffffff")
  t.position.set(-pad + 2.9, 0.007, pad + 0.55)
  yearsG.add(box, t)
}
const spot = (i: number): [number, number] => [((i % 10) - 4.5) * G, (Math.floor(i / 10) - 4.5) * G]
const seatSpot = (seat: number) => (seat === 0 ? 74 : seat <= 74 ? seat - 1 : seat) // you stand near the front
export const gone = (p = live.years) => Math.round(clamp((p - 0.08) / 0.8, 0, 1) * job().lose)
export const fresh = (p = live.years) => Math.round(clamp((p - 0.12) / 0.8, 0, 1) * job().add)
const yearsPlace = (a: Agent, k: number, s: Stage, p: number, tint = true) => {
  const j = job()
  const g = gone(p)
  const f = fresh(p)
  const c = s.crowd
  a.tsize = 1
  if (k < 100) {
    const r = rank.get(k) ?? 999
    if (r < g) {
      // gone: they pack a box and wait outside the line
      const col = s.mob ? r % 9 : Math.floor(r / 7)
      const row = s.mob ? Math.floor(r / 9) : r % 7
      a.tx = s.mob ? (col - 4) * 1.5 : -half - 2.9 - col * 1.35
      a.tz = s.mob ? half + 3.5 + row * 1.35 : half - row * 1.45
      a.pose = Math.hypot(a.tx - a.x, a.tz - a.z) > 0.5 || a.seed < 0.5 ? "box" : "sulk"
      a.tf = s.mob ? 0 : 0.5
      if (tint) c.tint(a.i, "#1b1330")
    } else {
      const [x, z] = spot(seatSpot(k))
      a.tx = x
      a.tz = z
      if (tint) c.tint(a.i, a.i % 3 ? "#ffffff" : "#a9ccff")
    }
  } else {
    const n = k - 100
    if (n >= f) {
      if (a.tsize && a.size > 0.02) {
        a.tx = s.mob ? a.seed * 10 - 5 : 32
        a.tz = s.mob ? -24 : a.seed * 12 - 9
        if (Math.abs(a.x) > 24 || Math.abs(a.z) > 20) a.tsize = 0
      } else {
        a.tsize = 0
        a.tx = s.mob ? a.seed * 10 - 5 : 30
        a.tz = s.mob ? -22 : a.seed * 12 - 9
      }
      return
    }
    if (n < Math.min(g, j.lose)) {
      const [x, z] = spot(seatSpot(leaveOrder[n]))
      a.tx = x
      a.tz = z
    } else {
      const o = n - Math.min(g, j.lose)
      a.tx = s.mob ? ((o % 10) - 4.5) * G : half + 2.1 + Math.floor(o / 10) * G
      a.tz = s.mob ? -half - 2.1 - Math.floor(o / 10) * G : -half + (o % 10) * G
    }
    if (tint) c.tint(a.i, V)
  }
}
const frameYears = (s: Stage): Shot => {
  const j = job()
  const over = Math.max(0, j.add - j.lose)
  if (s.mob) {
    const back = -half - 1.4 - (over ? 1 + Math.ceil(over / 10) * G : 0)
    const front = half + 1.6 + (j.lose ? 2 + Math.ceil(j.lose / 9) * 1.35 : 0)
    return {
      at: [0, 0.6, (back + front) / 2],
      el: 0.8,
      w: 15.2,
      h: (front - back) * 0.72 + 1.3,
      box: [0.02, 0.4, 0.98, 0.9],
    }
  }
  const l = -half - 1.3 - (j.lose ? 2 + Math.ceil(j.lose / 7) * 1.35 : 0)
  const r = half + 1.3 + (over ? 1.4 + Math.ceil(over / 10) * G : 0)
  return { at: [(l + r) / 2, 0.6, 0.3], el: 0.66, w: r - l, h: 10.6, box: [0.35, 0.24, 0.985, 0.93] }
}
export const skyAngle = (p: number) => Math.PI * (0.93 - 0.86 * p)
const YEARS: Scene = {
  id: "years",
  floor: B,
  ink: "light",
  group: yearsG,
  push: 1.4,
  shot: frameYears,
  sun: () => {
    const a = skyAngle(live.years)
    return [Math.cos(a) * 420, Math.sin(a) * 340 + 90, 170]
  },
  direct: (a, k, s) => yearsPlace(a, k, s, live.years),
  tick: (_dt, _s, on) => {
    yearsG.children.forEach((c) => {
      ;((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = on
    })
  },
}

/* Three people step out of the crowd to talk. */
export const speakers = [3, 2, 1] // seats
const TALK: Scene = {
  id: "ask",
  floor: B,
  ink: "light",
  push: 0,
  shot: (s) =>
    s.mob
      ? { at: [0, 1.0, 9.6], el: 0.13, w: 5.45, h: 2.5, box: [0.02, 0.48, 0.98, 0.75], fov: 30 }
      : { at: [0.1, 1.0, 9.6], el: 0.13, w: 9.8, h: 2.5, box: [0.35, 0.55, 0.985, 0.92], fov: 30 },
  sun: () => [300, 300, 260],
  direct: (a, k, s) => {
    const n = speakers.indexOf(k)
    if (n >= 0) {
      const who = get().speaker
      const on = who === n
      const wait = [0, 1, 2].filter((m) => m !== who).indexOf(n)
      const mark = s.mob ? -0.78 : -1.85
      a.tsize = 1
      a.look = 0.7
      a.fast = 1.25
      a.pose = on ? "talk" : "listen"
      a.tx = on ? mark : s.mob ? 0.62 + wait * 1.5 : 1.7 + wait * 2.42
      a.tz = on ? 10.3 : 9
      if (!on) a.tf = Math.atan2(mark - a.tx, 3.4)
      s.crowd.tint(a.i, [P, "#ffffff", V][n])
      return
    }
    if (k > 99) return exit(a, s)
    yearsPlace(a, k, s, 0)
    a.tx = a.tx * 1.5 + (s.mob ? 0 : 1)
    a.tz = a.tz * 1.2 - 7
    if (k === 0) {
      a.tx = s.mob ? -2.05 : -4.05
      a.tz = s.mob ? 9.7 : 9.9
      a.tf = 1.05
    }
    a.look = 0
  },
  hover: (a, _p, s) => (a && speakers.includes(s.crowd.seat(a.i)) ? "pointer" : ""),
  tap: (a, _p, s) => {
    const n = a ? speakers.indexOf(s.crowd.seat(a.i)) : -1
    if (n >= 0) {
      put({ speaker: n })
      s.crowd.hop(a!, 3.4)
    }
    return n >= 0
  },
}

/* All 28 jobs in one line. Blocks are growth, holes are losses. */
const STEP = 2.2
const RISE = 0.075
const lineG = new THREE.Group()
export const lineX = (r: number) => (r - 13.5) * STEP
const blocks = fill(layer(piece(rbox(1.5, 1, 1.5, 0.05, 1), 0, at(0, 0.5, 0)), 28), "#ffffff")
lineG.add(blocks)
RANKED.forEach((j, r) => {
  if (j.net < 0) {
    const h = shape(1.7, 1.5, 256, (g, w, hh) => {
      g.fillStyle = "#360814"
      g.beginPath()
      g.ellipse(w / 2, hh / 2, w / 2 - 2, hh / 2 - 2, 0, 0, 7)
      g.fill()
      g.save()
      g.clip()
      g.fillStyle = "#8d1f22"
      g.beginPath()
      g.ellipse(w / 2, hh / 2, w / 2, hh / 2, 0, 0, 7)
      g.ellipse(w / 2, hh * 0.68, w / 2, hh / 2, 0, 0, 7, true)
      g.fill("evenodd")
      g.restore()
    })
    h.position.set(lineX(r), 0.02, 0)
    lineG.add(h)
  }
})
export const wideLine = () => live.p < 0.07
export const lineAt = () => {
  const p = clamp((live.p - 0.1) / 0.84, 0, 1)
  const m = phone.matches ? 1.3 : 6.4
  return lerp(lineX(0) + m, lineX(27) - m, p)
}
export const rankOf = (id: string) => RANKED.findIndex((j) => j.id === id)
const bh = RANKED.map(() => 0)
const LINE: Scene = {
  id: "line",
  floor: V,
  ink: "dark",
  group: lineG,
  push: 0,
  unit: true,
  shot: (s) => {
    const wide = wideLine()
    if (wide) {
      return s.mob
        ? { at: [-4.8, 1.2, 0], az: -1.22, el: 0.34, w: 24.5, h: 27, box: [0.02, under(s, 0.26), 0.98, 0.83] }
        : {
            at: [-7, 1.2, 0],
            az: -0.82,
            el: 0.3,
            w: 49.5,
            h: 20,
            box: [0.02, under(s, 0.2, s.H < 560 ? 1 : -2), 0.98, 0.9],
          }
    }
    return s.mob
      ? {
          at: [lineAt(), 2.1, 0],
          el: 0.2,
          w: 5.5,
          h: 6.6,
          box: [0.02, under(s, 0.24, 3), 0.98, Math.min(0.76, 1 - (s.edge + 5 * s.rem) / s.H)],
        }
      : s.H < 520
        ? {
            at: [lineAt(), 2.35, 0],
            el: 0.2,
            w: 12,
            h: 5.5,
            box: [0.01, under(s, 0.3, 0.4), 0.99, 1 - (s.edge + 3.6 * s.rem) / s.H],
          }
        : {
            at: [lineAt(), 2.2, 0],
            el: 0.2,
            w: 17.6,
            h: 6.6,
            box: [0.01, under(s, 0.3), 0.99, Math.min(0.8, 1 - (s.edge + 5 * s.rem) / s.H)],
          }
  },
  sun: () => [-260, 330, 240],
  direct: (a, _k, s) => {
    if (a.i >= 28) return exit(a, s)
    const r = rankOf(JOBS[a.i].id)
    const n = JOBS[a.i].net
    a.tsize = 1
    a.tx = lineX(r)
    a.tz = 0
    a.still = true
    if (Math.abs(a.x - a.tx) < 0.7 && Math.abs(a.z) < 0.7) {
      a.ty = n * RISE * (n < 0 ? 0.95 : 1)
    } else a.ty = 0
    a.look = 1
    a.pose = n > 30 ? "cheer" : n < 0 ? "up" : "idle"
    if (n > 30 && !a.air && a.pose === "cheer" && Math.abs(a.tx - lineAt()) > 9) a.pose = "idle"
  },
  tick: (dt, s, on) => {
    const me = get().job
    RANKED.forEach((j, r) => {
      const a = s.crowd.all[JOBS.indexOf(j)]
      const here = s.scene === LINE && Math.abs(a.x - lineX(r)) < 0.9
      bh[r] = damp(bh[r], here && j.net > 0 ? j.net * RISE : 0, 7, dt)
      blocks.setMatrixAt(r, put3(lineX(r), -0.02, 0, 0, 0, 0, bh[r] > 0.01 ? on : 0, Math.max(0.001, bh[r]), on))
      blocks.setColorAt(r, new THREE.Color(j.id === me ? "#ffd11a" : "#ffffff"))
    })
    blocks.instanceMatrix.needsUpdate = true
    blocks.instanceColor!.needsUpdate = true
    lineG.children.forEach((c) => {
      if (c !== blocks) c.scale.setScalar(on)
    })
  },
  down: () => true,
  drag: (p, s) => s.onScrub(-p.dx / (s.mob ? 1500 : 2600)),
  hover: (a) => (a && a.i < 28 ? "pointer" : "ew-resize"),
  tap: (a, _p, s) => {
    if (a && a.i < 28) {
      s.crowd.hop(a, 4)
      onSwap(a.i)
    }
    return true
  },
}
export let onSwap: (i: number) => void = () => {}
export const setOnSwap = (f: typeof onSwap) => {
  onSwap = f
}

/* 100 employers in a half circle. Sweep a hand across them to guess. */
export const seats: [number, number, number][] = []
{
  const R = [3.7, 4.9, 6.1, 7.3, 8.5, 9.7]
  const n = [10, 12, 15, 18, 21, 24]
  R.forEach((r, k) => {
    for (let i = 0; i < n[k]; i++) {
      const a = Math.PI * (1 - (i + 0.5) / n[k])
      seats.push([a, Math.cos(a) * r, -Math.sin(a) * r])
    }
  })
  seats.sort((a, b) => b[0] - a[0])
}
const GW = 12.9
const gridSeat = (n: number): [number, number] => [(Math.floor(n / 10) - 4.5) * 1.29, 3.3 - (n % 10) * 1.32]
export const guessAt = (g: THREE.Vector3 | null, mob = false) => {
  if (!g) return get().guess
  if (mob) return clamp(Math.round((g.x / GW + 0.5) * 100), 0, 100)
  const a = g.z > 0.6 ? (g.x < 0 ? Math.PI : 0) : Math.atan2(Math.max(0, -g.z), g.x)
  return clamp(Math.round((1 - a / Math.PI) * 100), 0, 100)
}
const wedgeMat = new THREE.MeshBasicMaterial({
  color: "#ffffff",
  transparent: true,
  opacity: 0.5,
  depthWrite: false,
  toneMapped: false,
})
const wedge = new THREE.Mesh(new THREE.BufferGeometry(), wedgeMat)
wedge.renderOrder = 1
wedge.position.y = 0.006
wedge.frustumCulled = false
const askG = new THREE.Group()
askG.add(wedge)
let wd = 0
let wave = 9
const setWedge = (k: number, mob: boolean) => {
  const g = mob
    ? new THREE.PlaneGeometry(GW * k + 0.0001, 13.6)
    : new THREE.RingGeometry(2.7, 10.6, 64, 1, Math.PI * (1 - k), Math.PI * k + 0.0001)
  g.rotateX(-Math.PI / 2)
  if (mob) g.translate(-GW / 2 + (GW * k) / 2, 0, -2.7)
  wedge.geometry.dispose()
  wedge.geometry = g
}
const POLL: Scene = {
  id: "employers",
  floor: P,
  ink: "dark",
  group: askG,
  push: 0,
  hold: false,
  enter: () => {
    wave = 0
  },
  shot: (s) =>
    s.mob
      ? {
          at: [0, 0.4, -2],
          el: 0.8,
          w: 13.8,
          h: 11.5,
          box: [0.01, under(s, 0.27), 0.99, 1 - (s.edge + 6.5 * s.rem) / s.H],
        }
      : { at: [0, 0.4, -4.4], el: 0.7, w: 21.6, h: 10, box: [0.37, 0.1, 0.99, 0.92] },
  sun: () => [240, 300, 260],
  direct: (a, k, s) => {
    if (k > 100) return exit(a, s)
    a.tsize = 1
    if (k === 0) {
      a.tx = 0
      a.tz = s.mob ? 5.7 : 0.4
      a.tf = Math.PI
      a.pose = get().open ? "idle" : "talk"
      return
    }
    const n = k - 1
    const [t, sx, sz] = seats[n]
    const [x, z] = s.mob ? gridSeat(n) : [sx, sz]
    const u = s.mob ? (Math.floor(n / 10) + 0.5) / 10 : 1 - t / Math.PI
    const st = get()
    const up = st.open ? ask().n : st.guess
    a.tx = x
    a.tz = z
    a.tf = Math.atan2(-x, (s.mob ? 7 : 0.8) - z)
    s.crowd.tint(a.i, n % 5 === 0 ? "#2b4bf2" : n % 3 ? "#1b1330" : "#ffffff")
    const w = (wave - 0.9) / 1.3
    a.pose = wave < 2.6 ? (Math.abs(u - w) < 0.1 ? "up" : "idle") : n < up ? "up" : "idle"
  },
  tick: (dt, s, on) => {
    wave += dt
    const st = get()
    const to = wave < 2.6 ? 0 : (st.open ? ask().n : st.guess) / 100
    const was = wd
    wd = damp(wd, to, 12, dt)
    wedgeMat.opacity = 0.55 * on
    if (Math.abs(was - wd) > 0.0004 || s.since < 0.2) setWedge(Math.max(0.0001, wd), s.mob)
  },
  down: () => {
    if (get().open || get().asked >= ASKS.length) return false
    wave = 9
    return true
  },
  drag: (p, s) => {
    live.sweep = 1
    const g = guessAt(p.ground, s.mob)
    if (g !== get().guess) {
      put({ guess: g })
      onTick(g)
    }
  },
  up: () => {
    if (live.sweep) {
      live.sweep = 0
      onReveal()
    }
  },
  hover: () => (get().open ? "" : "ew-resize"),
  tap: (_a, g, s) => {
    if (!get().open && get().asked < ASKS.length) {
      put({ guess: guessAt(g, s.mob) })
      onReveal()
    }
    return true
  },
}
export let onReveal: () => void = () => {}
export let onTick: (n: number) => void = () => {}
export const setOnReveal = (f: () => void, t: (n: number) => void) => {
  onReveal = f
  onTick = t
}

/* A giant laptop lid and 17 stickers. */
const LID = { w: 12.4, d: 7.4, h: 0.55 }
const art = stickers(SKILLS)
const lapG = new THREE.Group()
const lid = new THREE.Mesh(piece(rbox(1, 1, 1, 0.04, 3)), poster({ color: "#2a2147" }))
shadowOf(lid)
const lip = new THREE.Mesh(piece(rbox(1, 1, 1, 0.04, 3)), poster({ color: "#c9c4e8" }))
shadowOf(lip)
const mark = shape(1.1, 1.1, 256, (g, w, h) => {
  g.fillStyle = "#ffffff"
  g.beginPath()
  g.arc(w / 2, h * 0.26, w * 0.17, 0, 7)
  g.fill()
  g.beginPath()
  g.roundRect(w * 0.24, h * 0.5, w * 0.52, h * 0.46, [w * 0.26, w * 0.26, 10, 10])
  g.fill()
})
;(mark.material as THREE.MeshBasicMaterial).color.set("#54488a")
const hint = floorText("Stickers go here", 6.4, "#ffffff")
;(hint.material as THREE.MeshBasicMaterial).color.set("#6b5ea6")
lapG.add(lip, lid, mark, hint)
const curl = (() => {
  const g = new THREE.PlaneGeometry(1, 330 / 512, 14, 9)
  g.rotateX(-Math.PI / 2)
  return g
})()
export type Sticker = {
  id: string
  m: THREE.Mesh
  w: number
  hx: number
  hz: number
  x: number
  y: number
  z: number
  tx: number
  ty: number
  tz: number
  rot: number
  held: boolean
  bend: number
  pop: number
}
export const STICK: Sticker[] = SKILLS.map((k, i) => {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: { uMap: { value: art.tex }, uBox: { value: new THREE.Vector4(...art.uv(i)) }, uBend: { value: 0 } },
    vertexShader: `uniform vec4 uBox; uniform float uBend; varying vec2 vU; varying float vL; void main(){ vU = uBox.xy + uv * uBox.zw; vec3 p = position; float e = max(0., p.x * .8 - p.z * .9 + .12); p.y += uBend * e * e * 1.5; p.x -= uBend * e * e * .35; vL = uBend * e; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader:
      `uniform sampler2D uMap; varying vec2 vU; varying float vL; void main(){ vec4 t = texture2D(uMap, vU); if (t.a < .5) discard; vec3 c = gl_FrontFacing ? t.rgb : vec3(.82); c *= 1. - clamp(vL * .55, 0., .4); gl_FragColor = vec4(c, 1.); #include <colorspace_fragment>\n }`.replace(
        "#include",
        "\n#include",
      ),
  })
  const m = new THREE.Mesh(curl, mat)
  const dark = new THREE.Mesh(
    curl,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendSrc: THREE.ZeroFactor,
      blendDst: THREE.SrcColorFactor,
      blendEquation: THREE.AddEquation,
      uniforms: {
        uMap: mat.uniforms.uMap,
        uBox: mat.uniforms.uBox,
        uBend: mat.uniforms.uBend,
        uLight: env.uLight,
        uCast: env.uCast,
        uLand: { value: 0.012 },
      },
      vertexShader: `uniform vec4 uBox; uniform vec3 uLight; uniform float uBend, uLand; varying vec2 vU; void main(){ vU = uBox.xy + uv * uBox.zw; vec3 p = position; float e = max(0., p.x * .8 - p.z * .9 + .12); p.y += uBend * e * e * 1.5; p.x -= uBend * e * e * .35; vec4 w = modelMatrix * vec4(p, 1.); w.xz = uLight.xz + (w.xz - uLight.xz) * ((uLight.y - uLand) / (uLight.y - max(w.y, uLand))); w.y = uLand; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform sampler2D uMap; uniform vec3 uCast; varying vec2 vU; void main(){ if (texture2D(uMap, vU).a < .5) discard; gl_FragColor = vec4(uCast, 1.);\n#include <colorspace_fragment>\n}`,
    }),
  )
  dark.renderOrder = 3
  dark.frustumCulled = false
  m.add(dark)
  m.renderOrder = 4
  lapG.add(m)
  return {
    id: k.id,
    m,
    w: 2.5 + (k.up / 77) * 1.2,
    hx: 0,
    hz: 0,
    x: 0,
    y: 0.03,
    z: 0,
    tx: 0,
    ty: 0.03,
    tz: 0,
    rot: (dice(i * 7 + 3)() - 0.5) * 0.34,
    held: false,
    bend: 0,
    pop: 0,
  }
})
let laid = ""
const layStickers = (mob: boolean) => {
  const key = String(mob)
  if (laid === key) return
  laid = key
  LID.w = mob ? 9.4 : 12.4
  LID.d = mob ? 5.6 : 7.4
  const z0 = LID.d / 2
  if (mob) {
    STICK.forEach((s, i) => {
      s.w = 2.3 + (SKILLS[i].up / 77) * 0.55
      const c = i % 4
      const r = Math.floor(i / 4)
      const n = r === 4 ? 1 : 4
      s.hx = (c - (n - 1) / 2) * 2.62
      s.hz = z0 + 1.7 + r * 1.92
    })
  } else {
    STICK.forEach((s, i) => {
      s.w = 2.35 + (SKILLS[i].up / 77) * 1.1
      const r = i < 5 ? 0 : i < 11 ? 1 : 2
      const c = r ? (i - 5) % 6 : i
      s.hx = r ? (c - 2.5) * 3.04 + (r === 1 ? 0.12 : -0.2) : (c - 2) * 3.62
      s.hz = r ? z0 - 0.28 + r * 1.98 : -z0 - 3.2
    })
  }
  STICK.forEach((s) => {
    s.x = s.hx
    s.z = s.hz
  })
}
const slots = new Map<string, [number, number]>()
const slotFor = (id: string) => {
  if (slots.has(id)) return slots.get(id)!
  const on = [...slots.values()]
  let best: [number, number] = [0, 0]
  let room = -1
  for (const n of [6, 8, 2, 12, 0, 4, 10, 14, 7, 1, 3, 11, 13, 5, 9]) {
    const x = (((n % 5) - 2) / 5) * LID.w * 0.98
    const z = ((Math.floor(n / 5) - 1) / 3) * LID.d * 0.94
    const free = Math.min(3, ...on.map((v) => Math.hypot(v[0] - x, (v[1] - z) * 1.5)))
    if (free > room + 0.01) {
      room = free
      best = [x, z]
    }
  }
  slots.set(id, best)
  return best
}
export const stick = (id: string, on: boolean, x?: number, z?: number) => {
  const st = get().stuck
  const s = STICK.find((k) => k.id === id)!
  if (on) {
    if (x != null && z != null) slots.set(id, [x, z])
    else slotFor(id)
    s.pop = 1
  } else slots.delete(id)
  put({ skill: id, stuck: on ? [...st.filter((k) => k !== id), id] : st.filter((k) => k !== id) })
  onStick(on, s)
}
export let onStick: (on: boolean, s: Sticker) => void = () => {}
export const setOnStick = (f: typeof onStick) => {
  onStick = f
}
const PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), -LID.h)
const hitP = new THREE.Vector3()
const overSticker = (p: Ptr) => {
  const h = p.ray.intersectPlane(PLANE, hitP)
  if (!h) return null
  let best: Sticker | null = null
  const st = get().stuck
  for (const s of STICK) {
    const on = st.includes(s.id)
    const q = on ? h : p.ground
    if (!q) continue
    if (
      Math.abs(q.x - s.x) < s.w * 0.47 &&
      Math.abs(q.z - s.z) < s.w * 0.31 &&
      (!best || st.indexOf(s.id) > st.indexOf(best.id))
    ) {
      best = s
    }
  }
  return best
}
let grabS: Sticker | null = null
let hotS: Sticker | null = null
const LAPTOP: Scene = {
  id: "laptop",
  floor: B,
  ink: "light",
  group: lapG,
  push: 0,
  hold: false,
  enter: () => {
    get().stuck.forEach((id) => slotFor(id))
  },
  leave: () => {
    grabS = null
    STICK.forEach((s) => (s.held = false))
  },
  shot: (s) =>
    s.mob
      ? { at: [0, 0.2, 4.7], el: 1.02, w: 10.9, h: 15.4, box: [0.01, under(s, 0.27, 0.6), 0.99, 0.905] }
      : { at: [0, 0.2, 0.55], el: 0.98, w: 19.4, h: 13.8, box: [0.345, 0.03, 0.99, 0.93] },
  sun: () => [-240, 330, 190],
  direct: (a, k, s) => {
    const n = s.mob ? 9 : 21
    if (k > n) return exit(a, s)
    a.tsize = 1
    const lx = LID.w / 2 + 0.75
    const lz = LID.d / 2 + 0.7
    if (s.mob) {
      a.tx = (k - n / 2) * 1.02
      a.tz = -lz + 0.05
    } else if (k < 11) {
      a.tx = ((k - 5) / 5) * lx
      a.tz = -lz
    } else {
      const e = k - 11
      a.tx = e % 2 ? lx : -lx
      a.tz = -lz + 1.25 + Math.floor(e / 2) * 1.35
    }
    a.tf = Math.atan2(-a.tx, -a.tz)
    const g = grabS ?? hotS
    if (g) a.tf = Math.atan2(g.x - a.x, g.z - a.z)
  },
  tick: (dt, s, on) => {
    layStickers(s.mob)
    const st = get().stuck
    const y = lerp(-LID.h * 1.6, 0, on)
    lid.scale.set(LID.w, LID.h * 0.5, LID.d)
    lid.position.set(0, y + LID.h * 0.75, 0)
    lip.scale.set(LID.w, LID.h * 0.48, LID.d)
    lip.position.set(0, y + LID.h * 0.24, 0)
    mark.position.set(0, y + LID.h + 0.012, -0.55)
    mark.scale.setScalar(on * 1.25)
    hint.position.set(0, y + LID.h + 0.012, 1)
    hint.scale.setScalar(LID.w / 12.4)
    ;(hint.material as THREE.MeshBasicMaterial).opacity = damp(
      (hint.material as THREE.MeshBasicMaterial).opacity,
      st.length ? 0 : on,
      8,
      dt,
    )
    ;(mark.material as THREE.MeshBasicMaterial).opacity = on
    STICK.forEach((k, i) => {
      const n = st.indexOf(k.id)
      const stuckOn = n >= 0
      const slot = slots.get(k.id)
      const next = !stuckOn && nextUp().includes(k.id)
      if (!k.held) {
        k.tx = stuckOn && slot ? slot[0] : k.hx
        k.tz = stuckOn && slot ? slot[1] : k.hz
        k.ty = stuckOn ? LID.h + 0.02 + n * 0.004 : 0.03
      }
      const far = Math.hypot(k.tx - k.x, k.tz - k.z)
      const fly = k.held ? 0 : Math.min(1.8, far * 0.45)
      const sp = k.held ? 20 : 8
      k.x = damp(k.x, k.tx, sp, dt)
      k.z = damp(k.z, k.tz, sp, dt)
      k.y = damp(k.y, k.ty + fly, far > 0.3 || k.held ? 10 : 16, dt)
      k.pop = damp(k.pop, 0, 5, dt)
      const hot = hotS === k || k.held
      k.bend = damp(k.bend, k.held ? 1.15 : hot ? 0.75 : fly > 0.2 ? 0.8 : 0, 10, dt)
      ;(k.m.material as THREE.ShaderMaterial).uniforms.uBend.value = k.bend
      const z =
        k.w *
        (1 +
          (hot ? 0.07 : 0) +
          k.pop * 0.18 +
          (next && s.scene === LAPTOP ? Math.max(0, Math.sin(s.time * 3 + i)) * 0.035 : 0)) *
        on
      k.m.position.set(k.x, k.y + 0.005 * i * (stuckOn ? 0 : 1), k.z)
      k.m.scale.set(z, z, z)
      k.m.rotation.y = k.rot * (k.held ? 0.3 : 1)
      k.m.renderOrder = 4 + (k.held ? 40 : n >= 0 ? n : 0)
      const sh = k.m.children[0] as THREE.Mesh
      const over = Math.abs(k.x) < LID.w / 2 && Math.abs(k.z) < LID.d / 2
      const land = over ? LID.h + 0.014 : 0.012
      sh.visible = k.y - land > 0.09
      ;(sh.material as THREE.ShaderMaterial).uniforms.uLand.value = land
    })
  },
  hover: (_a, p) => {
    const h = overSticker(p)
    if (h !== hotS) {
      hotS = h
      if (h) put({ skill: h.id })
    }
    return h ? "grab" : ""
  },
  down: (p) => {
    const h = overSticker(p)
    if (!h) return false
    grabS = h
    put({ skill: h.id })
    return true
  },
  drag: (p, s) => {
    if (!grabS) return
    const h = p.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.4), new THREE.Vector3())
    if (h) {
      grabS.held = true
      grabS.tx = h.x
      grabS.tz = h.z
      grabS.ty = 1.4
    }
    s.canvas.style.cursor = "grabbing"
  },
  up: () => {
    const g = grabS
    grabS = null
    if (!g || !g.held) return
    g.held = false
    const inX = Math.abs(g.x) < LID.w / 2 + 0.4
    const inZ = Math.abs(g.z) < LID.d / 2 + 0.4
    stick(
      g.id,
      inX && inZ,
      clamp(g.x, -LID.w / 2 + g.w * 0.4, LID.w / 2 - g.w * 0.4),
      clamp(g.z, -LID.d / 2 + g.w * 0.26, LID.d / 2 - g.w * 0.26),
    )
  },
  tap: (_a, _p, s) => {
    const g = hotS && s.scene === LAPTOP && !s.mob ? hotS : (grabS ?? lastTap)
    if (g) stick(g.id, !get().stuck.includes(g.id))
    hotS = null
    return !!g
  },
}
let lastTap: Sticker | null = null
{
  const d = LAPTOP.down!
  LAPTOP.down = (p, s) => {
    const r = d(p, s)
    lastTap = r ? grabS : null
    return r
  }
}
export const nextUp = () => {
  const st = get().stuck
  return SKILLS.filter((k) => !st.includes(k.id))
    .sort((a, b) => b.up + b.rare - a.up - a.rare)
    .slice(0, 3)
    .map((k) => k.id)
}

/* The night shift. The pointer is a torch. */
const nightG = new THREE.Group()
const robots = new Robots(80)
const desks = new Desks(100)
nightG.add(robots.group, desks.group)
const cells = mix(range(100), 23)
const dx = range(100).map(() => 0)
const dz = range(100).map(() => 0)
const rx = range(80).map(() => ({ x: 0, z: 0, k: 0, on: false }))
export const blocksAt: { x: number; z: number; w: number }[] = [
  { x: 0, z: 0, w: 1 },
  { x: 0, z: 0, w: 1 },
  { x: 0, z: 0, w: 1 },
]
const deskAt = (n: number, mob: boolean): [number, number, 0 | 1 | 2] => {
  // n is a cell; returns x, z and which kind of job it is
  const [a, b] = split()
  const o = cells.indexOf(n)
  const kind = o < a ? 0 : o < a + b ? 1 : 2
  if (!get().lights) return [((n % 10) - 4.5) * 2.15, (Math.floor(n / 10) - 4.5) * 2.05, kind]
  const i = kind === 0 ? o : kind === 1 ? o - a : o - a - b
  const count = split()[kind]
  if (mob) {
    const cols = 11
    const rowsBefore = [0, Math.ceil(a / cols), Math.ceil(a / cols) + Math.ceil(b / cols)][kind]
    const z = (rowsBefore + Math.floor(i / cols)) * 1.62 + kind * 3.3 - 11.5
    blocksAt[kind].x = 0
    blocksAt[kind].z = rowsBefore * 1.62 + kind * 3.3 - 11.5 - 1.5
    return [((i % cols) - 5) * 1.56, z, kind]
  }
  const cols = [4, 5, 3]
  const x0 = [-11.1, -2.6, 7.8]
  const r = Math.floor(i / cols[kind])
  blocksAt[kind].x = x0[kind] + ((cols[kind] - 1) * 1.72) / 2
  blocksAt[kind].z = -7.6 - 1.6
  blocksAt[kind].w = count
  return [x0[kind] + (i % cols[kind]) * 1.72, r * 1.86 - 7.6, kind]
}
const kinds: (0 | 1 | 2)[] = range(100).map(() => 0)
const NIGHT: Scene = {
  id: "night",
  floor: N,
  ink: "light",
  group: nightG,
  push: 0,
  night: 1,
  hold: false,
  enter: () => {
    NIGHT.night = get().lights ? 0 : 1
  },
  shot: (s) =>
    get().lights
      ? s.mob
        ? { at: [0, 0.4, -1.9], el: 0.92, w: 17.4, h: 19.6, box: [0.02, under(s, 0.31), 0.98, 0.9] }
        : { at: [0.1, 0.5, -0.2], el: 0.74, w: 25.4, h: 17, box: [0.34, 0.05, 0.985, 0.93] }
      : s.mob
        ? { at: [0, 0.4, 0], el: 0.86, w: 16, h: 16.4, box: [0.0, under(s, 0.24), 1, 0.9] }
        : { at: [0, 0.4, 0], el: 0.74, w: 22.4, h: 15, box: [0.35, 0.04, 1, 0.97] },
  sun: () => {
    const t = NIGHT_T
    if (get().lights) return [-220, 330, 220]
    return [t.x + 0.4, 7.5, t.z + 2.2]
  },
  direct: (a, k, s) => {
    if (k > 99) return exit(a, s)
    const kind = kinds[k]
    const [x, z] = [dx[k], dz[k]]
    const w = kind === 1
    if (w && k % 7) {
      if (a.size < 0.02) {
        a.tsize = 0
        return
      }
      return exit(a, s)
    } // a person only looks in now and then
    a.tsize = 1
    a.still = true
    a.tx = x + (w ? 0.95 : kind === 0 ? -0.22 : 0)
    a.tz = z + (w ? 0.35 : -0.55)
    a.tf = w ? -2.6 : 0
    a.pose = w ? "listen" : "type"
    if (get().lights) a.look = 0
  },
  tick: (dt, s, on) => {
    NIGHT.night = get().lights ? 0 : 1
    // The torch follows the pointer, and wanders on its own until there is one.
    const p = s.aim
    const t = s.time
    const auto = !p
    const gx = p ? p.x : Math.sin(t * 0.55) * 6.6
    const gz = p ? p.z : Math.sin(t * 0.83 + 1) * 5
    NIGHT_T.x = damp(NIGHT_T.x, gx, auto ? 2 : 14, dt)
    NIGHT_T.z = damp(NIGHT_T.z, gz, auto ? 2 : 14, dt)
    if (s.scene === NIGHT) env.uTorch.value.set(NIGHT_T.x, NIGHT_T.z, s.mob ? 3.1 : 3.5)
    let r = 0
    for (let n = 0; n < 100; n++) {
      const [x, z, kind] = deskAt(n, s.mob)
      kinds[n] = kind
      if (s.since < 0.1 && s.scene === NIGHT) {
        dx[n] = x
        dz[n] = z
      }
      dx[n] = damp(dx[n], x, 4.5, dt)
      dz[n] = damp(dz[n], z, 4.5, dt)
      desks.set(n, dx[n], dz[n], on)
    }
    // Every AI-run job has a robot at the desk. In shared jobs a small one stands beside the person.
    const own = range(100).filter((n) => kinds[n] === 1)
    const help = range(100).filter((n) => kinds[n] === 0)
    ;[...own, ...help].slice(0, 80).forEach((n, i) => {
      const q = rx[i]
      const big = kinds[n] === 1
      const tx = dx[n] + (big ? 0 : 0.62)
      const tz = dz[n] - 0.6
      if (!q.on) {
        q.x = tx
        q.z = tz
        q.on = true
      }
      q.x = damp(q.x, tx, 5, dt)
      q.z = damp(q.z, tz, 5, dt)
      q.k = damp(q.k, big ? 1.06 : 0.74, 6, dt)
      robots.set(i, q.x, Math.abs(Math.sin(t * 2 + i)) * 0.03, q.z, Math.sin(t * 0.8 + i) * 0.16, q.k * on)
      r = i + 1
    })
    for (; r < 80; r++) robots.set(r, 0, -50, 0, 0, 0)
    robots.done()
    desks.done()
  },
  hover: (a) => (a ? "pointer" : get().lights ? "" : "none"),
  tap: (a, _p, s) => {
    if (a) {
      const k = kinds[s.crowd.seat(a.i)]
      s.crowd.hop(a, 3)
      say(a.i, k === 2 ? "Nobody has decided yet what AI does to my job." : TASKS[(a.i * 5) % 9][1])
    }
    return true
  },
}
const NIGHT_T = new THREE.Vector3(0, 0, 0)

/* The world, held up by the crowd. */
const globe = new Globe()
const worldG = new THREE.Group()
worldG.add(globe.group)
const GY = 6.95
let spin = 0
let tip = 0
const PLANET: Scene = {
  id: "world",
  floor: P,
  ink: "dark",
  group: worldG,
  push: 1.2,
  hold: true,
  enter: () => {
    while (!drawMap());
  },
  shot: (s) =>
    s.mob
      ? {
          at: [0, 6.6, 0],
          el: 0.1,
          w: 11.6,
          h: 13.6,
          box: [0.02, 0.165, 0.98, Math.min(0.635, 1 - ((live.copy.facts ?? 0) + 6.4 * s.rem) / s.H)],
        }
      : { at: [0, 6.0, 0], el: 0.1, w: 15, h: 13.4, box: [0.42, 0.03, 0.99, 0.93] },
  sun: () => [-240, 300, 260],
  direct: (a, k, s) => {
    if (k > (s.mob ? 14 : 62)) return exit(a, s)
    a.tsize = 1
    if (k < 15) {
      const g = (k / 15) * 6.283
      a.tx = Math.sin(g) * 2.15
      a.tz = Math.cos(g) * 2.15
      a.pose = "lift"
      a.tf = g
      a.still = true
      return
    }
    const g = k * 2.4
    const r = 4.2 + ((k * 7) % 11) * 0.42
    a.tx = Math.sin(g) * r * 1.25
    a.tz = Math.cos(g) * r * 0.8 - 1
    a.look = 0
    a.tf = Math.atan2(-a.tx, -a.tz)
  },
  tick: (dt, s, on) => {
    if (!globe.held && !globe.aim) {
      const slow = Math.exp(-dt * Math.min(9, 1.4 + globe.zoom * 1.2))
      spin *= slow
      tip *= slow
      if (s.scene === PLANET && !get().place && globe.zoom < 1.2 && Math.abs(spin) < 0.12) spin = 0.12
      globe.turn(spin * dt, tip * dt)
    }
    // A finger that stops before it lets go doesn't throw the globe.
    if (globe.held) {
      spin *= Math.exp(-dt * 12)
      tip *= Math.exp(-dt * 12)
    }
    globe.group.position.y = lerp(-8, GY + Math.sin(s.time * 1.5) * 0.05, on)
    globe.tick(dt, s.time, s)
    const zoom = globe.zoomTo > 9.9 ? 2 : globe.zoomTo > 1.01 ? 1 : 0
    if (get().zoom !== zoom) put({ zoom })
  },
  hover: (_a, p, s) => {
    const c = globe.hit(p.ray)
    globe.hover = c ? (globe.near(s, p.x, p.y, 9)[0]?.id ?? c.id) : 0
    return c ? (globe.hover ? "pointer" : "grab") : ""
  },
  leave: () => {
    globe.zoomTo = 1
    globe.held = false
  },
  // Close up, one finger moves the map every way. From afar, up and down still scroll the page.
  grips: () => globe.zoomTo > 1.15,
  pinch: (by, p, s) => {
    const c = s.project(T.copy(globe.group.position))
    globe.aim = null
    spin = tip = 0
    globe.scale(by, p.x - c.x, p.y - c.y)
    globe.pull(p.dx, p.dy)
  },
  down: (p) => {
    if (!globe.hit(p.ray)) return false
    globe.held = true
    globe.aim = null
    spin = tip = 0
    return true
  },
  drag: (p, s) => {
    const dy = s.mob && !PLANET.grips!() ? 0 : p.dy
    globe.pull(p.dx, dy)
    // A push keeps going a little, and less so from close by.
    const k = 60 / globe.px / globe.zoom
    spin = damp(spin, clamp(p.dx * k, -4, 4), 20, 0.016)
    tip = damp(tip, clamp(dy * k, -4, 4), 20, 0.016)
  },
  up: () => {
    globe.held = false
  },
  tap: (a, _p, s) => {
    const c = s.lastRay && globe.hit(s.lastRay)
    if (!c) return !a
    const { x, y, mouse } = s.lastTap
    const people = globe.near(s, x, y, mouse ? 9 : 22)
    // A finger covers a lot of small countries at once. Then the globe comes closer, and the next tap decides.
    if (!mouse && globe.zoomTo < CLOSEST * 0.9) {
      const around = new Set(
        range(8).map((i) => globe.hit(s.rayAt(x + Math.cos(i * 0.785) * 13, y + Math.sin(i * 0.785) * 13))?.id ?? 0),
      )
      around.delete(0)
      around.delete(c.id)
      const clear = people.length && people[0].d < 8 && (people[1]?.d ?? 99) > 16
      if (!clear && (people.length > 1 || around.size > 1)) {
        globe.glide(2.6, c.lon, c.lat)
        return true
      }
    }
    const id = people[0]?.id ?? c.id
    if (id) onCountry(id)
    return true
  },
}
export let onCountry: (id: number) => void = () => {}
export const setOnCountry = (f: typeof onCountry) => {
  onCountry = f
}
// A sharper map only where there are the pixels and the power for it.
export const drawMap = (fine = false) => globe.ready(fine ? 4096 : 2048)
export { globe, PLACES }

/* Five stepping stones to 2032. */
const nextG = new THREE.Group()
const stoneL = fill(layer(piece(new THREE.CylinderGeometry(1.32, 1.42, 0.42, 40), 0, at(0, 0.21, 0)), 5), "#ffffff")
nextG.add(stoneL)
const goal = floorText("2032", 9.6, "#ffffff")
nextG.add(goal)
export const stoneAt = (i: number, mob: boolean): [number, number] =>
  mob ? [i % 2 ? 3.35 : -3.35, 7.2 - i * 3.6] : [-9.1 + i * 4.05, 3.3 - i * 1.02 + (i % 2 ? 0.55 : 0)]
const sk = [0, 0, 0, 0, 0]
const NEXT: Scene = {
  id: "next",
  floor: V,
  ink: "dark",
  group: nextG,
  push: 1.3,
  unit: true,
  shot: (s) =>
    get().end
      ? { ...START.shot(s) }
      : s.mob
        ? { at: [0, 0.6, -0.9], el: 0.86, w: 11.6, h: 18.4, box: [0.02, under(s, 0.3, 1.5), 0.98, 0.91] }
        : {
            at: [0.9, 0.7, 0.4],
            el: 0.6,
            w: 25.8,
            h: 10,
            box: [0.01, under(s, 0.24, s.H < 520 ? 0.2 : -1), 0.99, 1 - (s.edge + 2.6 * s.rem) / s.H],
          },
  sun: () => [-300, 280, 210],
  direct: (a, k, s) => {
    if (k > 99) return exit(a, s)
    a.tsize = 1
    if (get().end) {
      spell(a, k, s.mob)
      a.look = 1
      if (s.since < 60 && a.seed < 0.4) a.pose = "cheer"
      return
    }
    const n = get().done.length
    if (k === 0) {
      const [x, z] = n ? stoneAt(Math.min(n, 5) - 1, s.mob) : s.mob ? [-0.6, 10.2] : [-11, 1.6]
      a.still = true
      const d = Math.hypot(x - a.x, z - a.z)
      a.tx = x
      a.tz = z
      if (d > 1.6 && !a.air && !a.held) {
        a.vy = 5.4
        a.air = true
        const t = 0.64
        a.vx = clamp(x - a.x, -9, 9) / t
        a.vz = clamp(z - a.z, -9, 9) / t
      }
      a.ty = n ? 0.42 : 0
      a.pose = n >= 5 ? "cheer" : "idle"
      return
    }
    // Everyone else lines the path and cheers you on.
    const m = k - 1
    if (s.mob) {
      if (k > 22) return exit(a, s)
      a.tx = ((m % 11) - 5) * 1.05 + (Math.floor(m / 11) % 2 ? 0.3 : 0)
      a.tz = -11.9 - Math.floor(m / 11) * 1.15
    } else {
      const row = m % 4
      const f = Math.floor(m / 4) / 24
      const x = -13.6 + f * 29 + (row % 2) * 0.6
      a.tx = x
      a.tz = 0.1 - (x + 9.1) * 0.25 - row * 1.18
    }
    a.tf = null
    const you = s.crowd.all[s.crowd.you]
    a.tf = Math.atan2(you.x - a.x, you.z - a.z)
    if (n && s.since > 0.6 && Math.hypot(you.x - a.x, you.z - a.z) < 5.5 && cheerT > 0) a.pose = "cheer"
  },
  tick: (dt, s, on) => {
    cheerT -= dt
    const n = get().done.length
    const e = get().end ? 0 : 1
    for (let i = 0; i < 5; i++) {
      sk[i] = damp(sk[i], on * e, 6 - i * 0.7, dt)
      const [x, z] = stoneAt(i, s.mob)
      {
        const k = Math.max(0.001, sk[i])
        const wide = k * (s.mob ? 1.25 : 1)
        stoneL.setMatrixAt(i, put3(x, -0.45 * (1 - sk[i]), z, 0, 0, 0, wide, k, wide))
      }
      stoneL.setColorAt(i, new THREE.Color(i < n ? "#ffd11a" : "#ffffff"))
    }
    stoneL.instanceMatrix.needsUpdate = true
    stoneL.instanceColor!.needsUpdate = true
    goal.position.set(s.mob ? 0 : 11.3, 0.007, s.mob ? -10.1 : -1.7)
    goal.scale.setScalar(on * e * (s.mob ? 0.5 : 0.5))
    ;(goal.material as THREE.MeshBasicMaterial).opacity = on * e
  },
}
let cheerT = 0
export const cheerOn = () => {
  cheerT = 2.4
}

export const confetti = new Confetti()
export const SCENES = [START, SIGNS, YEARS, TALK, LINE, POLL, LAPTOP, NIGHT, PLANET, NEXT]
