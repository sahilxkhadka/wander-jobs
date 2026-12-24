import * as THREE from "three"
import { jobAt, movesOf, road } from "../cv/me"
import { JOBS } from "../data/report"
import { calm, get, live, put } from "../state"
import type { Agent } from "./crowd"
import { block, FONT, shape, sheet, texture } from "./paint"
import { layer } from "./people"
import { at, piece, poster, shadowOf } from "./poster"
import { fill, rbox } from "./props"
import { B, exit, put3, range, signSet, under } from "./scenes"
import type { Scene, Shot, Stage } from "./stage"

/* Hand over your CV and it gets cut into 28 job signs. Then you walk past them: the further you go, the longer you'd have to learn first. */
const { clamp, damp, lerp } = THREE.MathUtils
const group = new THREE.Group()
const { boards, faces } = signSet()
const P0 = new THREE.Vector3()
group.add(boards, faces)
const INK = "#1b1330"
const FRONT = 2.4

// Gates over the path, by months of learning: where one starts, what it says, and how you'd say it.
const GATES: [number, string, string][] = [
  [2, "Weeks", "a few weeks"],
  [4.5, "Months", "a few months"],
  [8, "Half a year", "half a year"],
  [14, "A year", "about a year"],
  [1e9, "Longer", "a few years"],
]
export const AFTER = GATES.map((g) => g[2])
export const within = (leg: number) => {
  const { cv } = get()
  return cv ? movesOf(cv).all.filter((f) => f.id !== cv.id && f.months < GATES[leg][0]).length : 0
}

// Who stands where: two columns on each side of the path, one on a phone, nearest first.
type Plan = {
  key: unknown
  mob: boolean
  at: Map<string, [number, number]>
  turn: Map<string, number>
  gates: (number | null)[]
  end: number
}
let plan: Plan = { key: 0, mob: false, at: new Map(), turn: new Map(), gates: [], end: 0 }
const arrange = (mob: boolean) => {
  const cv = get().cv
  if (plan.key === cv && plan.mob === mob) return plan
  plan = { key: cv, mob, at: new Map(), turn: new Map(), gates: GATES.map(() => null), end: 0 }
  if (!cv) return plan
  const cols = mob ? [-2.2, 2.2] : [-2.5, 2.5, -5.3, 5.3]
  const gap = mob ? 2.6 : 2.9
  let z = FRONT
  GATES.forEach(([max], g) => {
    const l = movesOf(cv).all.filter((f) => f.id !== cv.id && f.months < max && (!g || f.months >= GATES[g - 1][0]))
    if (!l.length) return
    plan.gates[g] = z - 1.6
    z -= 3.7
    l.forEach((f, i) => {
      const c = i % cols.length
      plan.at.set(f.id, [cols[c] * (g % 2 ? -1 : 1), z - Math.floor(i / cols.length) * gap + (c > 1 ? 0.5 : 0)])
      plan.turn.set(f.id, plan.turn.size)
    })
    z -= Math.floor((l.length - 1) / cols.length) * gap
  })
  plan.end = Math.min(FRONT, z + 4.4)
  return plan
}
const walked = () => lerp(FRONT, plan.end, clamp((live.p - 0.07) / 0.83, 0, 1))
// Before that, everyone crowds round to see what you're holding.
const ring = [false, true].map((mob) => {
  const out: [number, number][] = []
  const lim = mob ? 4.2 : 6.5
  for (let r = 0; r < 14 && out.length < (mob ? 36 : 60); r++) {
    const R = 2.7 + r * 1.12
    const n = Math.round(R * 2.7)
    for (let i = 0; i < n; i++) {
      const g = lerp(-1.72, 1.72, (i + (r % 2 ? 0.7 : 0.3)) / n)
      const x = Math.sin(g) * R * 1.12
      if (Math.abs(x) > 1.95 && Math.abs(x) < lim) out.push([x, -Math.cos(g) * R])
    }
  }
  return out
})

const reads = (busy: string) => busy === "read" || busy === "ask"
/* The sheet you hold up. Blank while it waits, full of words once it's yours. */
const PW = 3.2
const PH = 4.2
const HANDS = 1.6
const LINES: [number, number][] = [
  [158, 150],
  [190, 330],
  [216, 300],
  [242, 338],
  [268, 214],
  [312, 172],
  [344, 338],
  [370, 310],
  [396, 250],
  [440, 132],
  [472, 330],
  [498, 288],
  [524, 316],
]
const pages = [false, true].map((full) => {
  const c = document.createElement("canvas")
  c.width = 420
  c.height = 552
  return {
    full,
    tex: texture(c),
    draw: (name = "Your CV") => {
      const g = c.getContext("2d")!
      g.fillStyle = "#fff"
      g.fillRect(0, 0, 420, 552)
      g.fillStyle = g.strokeStyle = INK
      if (full) {
        g.fillStyle = "#ffd11a"
        g.fillRect(36, 34, 88, 92)
        g.fillStyle = INK
        g.beginPath()
        g.arc(80, 70, 17, 0, 7)
        g.fill()
        g.beginPath()
        g.roundRect(52, 92, 56, 34, [24, 24, 0, 0])
        g.fill()
        g.font = `800 34px ${FONT}`
        g.textBaseline = "alphabetic"
        let t = name
        while (t && g.measureText(t).width > 246) t = t.slice(0, -1)
        g.fillText(t === name ? t : t.trim() + "…", 144, 78)
        g.fillRect(144, 98, 128, 11)
        for (const [y, w] of LINES) g.fillRect(36, y, w, w < 180 ? 14 : 8)
      } else {
        g.lineWidth = 7
        g.setLineDash([24, 17])
        g.beginPath()
        g.roundRect(24, 24, 372, 504, 22)
        g.stroke()
        g.setLineDash([])
        block(g, "Your|CV", 210, 186, 270, 210)
        g.lineWidth = 20
        g.lineCap = g.lineJoin = "round"
        g.beginPath()
        g.moveTo(210, 318)
        g.lineTo(210, 448)
        g.moveTo(152, 394)
        g.lineTo(210, 452)
        g.lineTo(268, 394)
        g.stroke()
      }
    },
  }
})
pages.forEach((p) => p.draw())
export const nameSheet = (name: string) => {
  pages[1].draw(name)
  pages[1].tex.needsUpdate = true
}
const paper = new THREE.Mesh(
  (() => {
    const g = piece(new THREE.PlaneGeometry(PW, PH, 1, 10), 0, at(0, PH / 2, 0))
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getY(i) / PH) * Math.PI) * -0.16)
    g.computeVertexNormals()
    return g
  })(),
  poster({ map: pages[0].tex, side: THREE.DoubleSide }),
)
shadowOf(paper)
group.add(paper)
// A yellow marker runs along the lines while the crowd is reading.
const MARKS = [1, 3, 6, 8, 10]
const ink = new THREE.InstancedMesh(
  new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0),
  new THREE.MeshBasicMaterial({
    color: "#ffd11a",
    transparent: true,
    premultipliedAlpha: true,
    blending: THREE.MultiplyBlending,
    depthWrite: false,
    toneMapped: false,
  }),
  MARKS.length,
)
ink.frustumCulled = false
ink.renderOrder = 2
paper.add(ink)
// Each strip of the sheet flies to someone and unfolds into their sign.
const CUT = 28
const strips = fill(layer(piece(new THREE.BoxGeometry(1, 1, 0.03)), CUT), "#ffffff")
const leaves = (turn: number) => 0.4 + turn * 0.045
const FLY = 0.62
group.add(strips)

const say = sheet(GATES.length, 2, 512, 150, (g, i, w, h) => {
  g.fillStyle = INK
  g.fillRect(0, 0, w, h)
  g.fillStyle = "#fff"
  block(g, GATES[i][1], w / 2, h / 2, w * 0.84, h * 0.6)
})
const beam = fill(layer(piece(rbox(1, 0.72, 0.1, 0.02, 1)), 5), INK)
const words = layer(
  piece(new THREE.PlaneGeometry(1, 0.68)),
  5,
  false,
  poster({ map: say.tex, atlas: true, flat: true }),
)
const posts = fill(layer(piece(new THREE.CylinderGeometry(0.05, 0.05, 1, 8), 0, at(0, 0.5, 0)), 10), INK)
words.geometry.setAttribute(
  "aUv",
  new THREE.InstancedBufferAttribute(new Float32Array(GATES.flatMap((_, i) => say.uv(i))), 4),
)
group.add(beam, words, posts)
const dashes = GATES.map(() => {
  const m = shape(20, 0.13, 1024, (c, w, h) => {
    c.fillStyle = "#fff"
    for (let x = 0; x < w; x += 34) c.fillRect(x, 0, 19, h)
  })
  group.add(m)
  return { m, k: 0 }
})

/* Stepping stones between you and the job you're looking at. The yellow ones you can stand on already, the rest are still under water. */
export const ROAD = 11
const stones = fill(layer(piece(new THREE.CylinderGeometry(0.86, 0.94, 0.4, 32), 0, at(0, 0.2, 0)), ROAD), "#ffffff")
group.add(stones)
const rise = range(ROAD).map(() => 0)
const pace = (n: number) => Math.min(1.72, 12.8 / Math.max(1, n - 1))
export const roadAt = (i: number, n: number, mob: boolean): [number, number] => {
  if (mob) return [i % 2 ? -2.3 : -3.4, 6.2 - i * pace(n)]
  const u = i / Math.max(1, n - 1)
  return [lerp(-8.4, 6.5, u), lerp(2.5, -2.3, u) + (i % 2 ? -0.95 : 0.95)]
}
const startAt = (mob: boolean): [number, number] => (mob ? [-2.6, 8.3] : [-10.5, 2.5])
const goalAt = (mob: boolean, n: number): [number, number] =>
  mob ? [-2.3, 6.2 - (n - 1) * pace(n) - 2.3] : [9.3, -2.7]
let way = { to: "", foot: -1, want: -1, edge: false }
export const walkTo = (i: number) => {
  way.want = i
}
const theRoad = () => {
  const { cv, to } = get()
  return cv && to ? road(movesOf(cv), to) : []
}

let seen: unknown = 0
let t0 = -99
let size = 0
let sorry: unknown = ""
let tNo = -99
const signs = range(28).map(() => ({ y: 0.72, k: 0 }))
const YELLOW = new THREE.Color("#ffd11a")
const WHITE = new THREE.Color("#ffffff")
const FAINT = new THREE.Color("#6f86ff")
const wrong = (s: Stage) => s.time - tNo // seconds since a file turned out not to be a CV
const age = (s: Stage) => s.time - t0
const landed = (id: string, s: Stage) => age(s) > leaves(plan.turn.get(id) ?? 0) + FLY
const isYou = (a: Agent, s: Stage) => a.i === s.crowd.you
// You become the person whose job your CV says you have. Without one of the 28 jobs you stand there as yourself. The two of them trade places, so nobody jumps.
export const standIn = (s: Stage | null) => {
  if (!s) return
  const { cv, job } = get()
  const i = cv ? (cv.id ? jobAt(cv.id) : 28) : jobAt(job)
  const a = s.crowd.all[s.crowd.you]
  const b = s.crowd.all[i]
  if (a === b) return
  if (get().act === "move") {
    for (const k of ["x", "y", "z", "vx", "vz", "face", "armL", "armR", "outL", "outR", "size"] as const) {
      ;[a[k], b[k]] = [b[k], a[k]]
    }
  }
  s.crowd.be(i)
  s.crowd.dress(s.scene.floor, true)
}

// Keeps you at the bottom edge of the picture, wherever you've walked to, with at least so much of the road ahead in sight.
const follow = (s: Stage, z: number, el: number, wide: number, ahead: number, box: Shot["box"]): Shot => {
  const k = ((box[3] - box[1]) * s.H) / ((box[2] - box[0]) * s.W)
  const w = Math.max(wide, ahead / k)
  const h = w * k
  const f = Math.tan((13 * Math.PI) / 180) * (box[3] - box[1])
  const y = 1.5
  const d = h / (2 * f)
  return {
    at: [0, y, z - (f * (d + y * Math.sin(el)) - y * Math.cos(el)) / (Math.sin(el) + f * Math.cos(el))],
    el,
    w,
    h,
    box,
  }
}
const crowdShot = (s: Stage): Shot => {
  arrange(s.mob)
  const foot = 1 - (s.edge + (s.mob ? 5.6 : 6.4) * s.rem) / s.H
  if (get().cv && !get().busy && age(s) > 1.3) {
    const z = s.crowd.all[s.crowd.you].z
    return s.mob
      ? follow(s, z, 0.6, 8, 7.8, [0.01, under(s, 0.14), 0.99, foot])
      : follow(s, z, 0.56, 16.8, 6, [0.365, 0.02, 0.995, foot])
  }
  return s.mob
    ? { at: [0, 2.5, FRONT - 1.6], el: 0.4, w: 9.4, h: 8.4, box: [0.01, under(s, 0.27), 0.99, 0.91] }
    : { at: [0, 2.9, FRONT - 1.4], el: 0.4, w: 13.6, h: 8.4, box: [0.36, 0.05, 0.99, 0.9] }
}
// On a phone, people wait behind the words until you get to them.
const tucked = (x: number, y: number, z: number, s: Stage) =>
  s.mob && s.project(P0.set(x, y, z)).y < (live.copy.move ?? 0) + 2

export const MOVE: Scene = {
  id: "move",
  floor: B,
  ink: "light",
  group,
  push: 0,
  unit: true,
  hold: false,
  enter: () => {
    seen = get().cv
    t0 = -99
    way = { to: "", foot: -1, want: -1, edge: false }
  },
  shot: (s) =>
    !get().to
      ? crowdShot(s)
      : s.mob
        ? { at: [0, 0.7, -0.7], el: 0.86, w: 10, h: 15.8, box: [0.01, under(s, 0.3, 0.7), 0.99, 0.91] }
        : {
            at: [-0.3, 0.9, 0.2],
            el: 0.52,
            w: 23.4,
            h: 8.6,
            box: [0.01, under(s, 0.36, 0.4), 0.99, 1 - (s.edge + 2 * s.rem) / s.H],
          },
  sun: () => [-230, 330, 230],
  direct: (a, seat, s) => {
    const { cv, to, busy } = get()
    const me = isYou(a, s)
    const id = JOBS[a.i]?.id
    const p = arrange(s.mob)
    if (to) {
      const list = theRoad()
      const n = list.length
      const g = goalAt(s.mob, n)
      if (me) {
        const known = list.filter((x) => x.known).length
        const place = (i: number) => (i < 0 ? startAt(s.mob) : roadAt(i, n, s.mob))
        if (way.to !== to) way = { to, foot: -1, want: known - 1, edge: false }
        const [x, z] = place(way.foot)
        a.tsize = 1
        a.tx = x
        a.tz = z
        a.ty = way.foot < 0 ? 0 : 0.4
        a.still = true
        a.look = 0.5
        a.fast = 1.5
        a.tf = way.edge ? null : Math.atan2(g[0] - a.x, g[1] - a.z)
        if (!a.air && Math.hypot(x - a.x, z - a.z) < 0.35 && s.since > 0.3) {
          if (way.foot !== way.want) {
            way.foot += Math.sign(way.want - way.foot)
            const [X, Z] = place(way.foot)
            const t = 0.46
            a.ty = way.foot < 0 ? 0 : 0.4
            a.tx = X
            a.tz = Z
            if (calm) {
              a.x = X
              a.z = Z
            } else {
              a.vy = 4.1
              a.air = true
              a.vx = (X - a.x) / t
              a.vz = (Z - a.z) / t
            }
          } else if (!way.edge) {
            way.edge = true
            tell.edge()
          }
        }
        a.pose = way.edge && known === n ? "cheer" : "idle"
        return
      }
      if (id === to && to !== cv?.id) {
        a.tsize = 1
        a.tx = g[0]
        a.tz = g[1]
        a.look = 0.6
        a.fast = 1.5
        a.pose = "hold"
        return
      }
      a.tsize = 0
      return
    }
    way.to = ""
    const open = !!cv && !busy
    const t = age(s)
    if (!open || id || me) a.tsize = 1
    a.look = 0.6
    a.fast = 1.2
    if (me) {
      a.still = true
      a.tf = null
      a.tx = 0
      a.tz = open && t > 2 ? walked() : FRONT
      a.fast = 1.7
      a.pose = !open || t < 1.7 ? "hold" : t < 3 ? "cheer" : "idle"
      return
    }
    if (open && id && landed(id, s)) {
      const [x, z] = p.at.get(id) ?? [0, 0]
      a.tx = x
      a.tz = z
      a.tf = Math.hypot(x - a.x, z - a.z) < 1 ? -x * 0.02 : null
      a.pose = JOBS[a.i].net < 0 ? "sit" : "hold"
      if (z > s.crowd.all[s.crowd.you].z + 1.3 || tucked(x, 3.4, z, s)) a.tsize = 0
      return
    }
    // Everyone without a sign leaves, below the words.
    if (open && !id && t > 0.7) {
      a.tx = a.x < 0 ? -24 : 24
      a.tz = 14
      a.tf = null
      if (s.since > 2.4) a.tsize = 0
      return
    }
    const spot = ring[+s.mob][seat - 1]
    if (!spot) return exit(a, s)
    // They press in while they read, and reach up when a file is on its way.
    const k = reads(busy) ? 0.9 : 1
    const y = s.crowd.all[s.crowd.you]
    a.tx = spot[0] * k + (a.seed - 0.5) * 0.4
    a.tz = FRONT + spot[1] * k
    a.tf = Math.atan2(y.x - a.x, FRONT + 3.4 - a.z)
    a.look = 0.2
    a.fast = 1.4
    a.pose = busy === "drag" ? "cheer" : wrong(s) < 1.7 + a.seed * 0.5 ? "no" : "idle"
  },
  tick: (dt, s, on) => {
    const { cv, to, busy, leg } = get()
    const here = s.scene === MOVE
    const me = s.crowd.you
    const you = s.crowd.all[me]
    const p = arrange(s.mob)
    const open = !!cv && !busy
    if (here && seen !== cv) {
      seen = cv
      const show = !!cv && !calm
      t0 = show ? s.time : s.time - 60
      if (show) s.since = 0.4
    }
    // The wrong kind of file: the crowd shakes its head, and the sheet goes back to asking.
    const bad = get().odd ?? get().fail
    if (bad !== sorry) {
      sorry = bad
      tNo = bad && here && !calm ? s.time : -99
    }
    const t = age(s)
    if (here && !to) {
      let g = -1
      if (open) {
        p.gates.forEach((z, i) => {
          if (z != null && you.z < z) g = i
        })
      }
      if (g !== leg) put({ leg: g })
    }
    // Now and then someone jumps to see over the others.
    if (here && !open && !calm && Math.random() < dt * 1.4) {
      const a = s.crowd.all[Math.floor(Math.random() * 60)]
      if (a.i !== me && a.size > 0.9) s.crowd.hop(a, 3 + Math.random())
    }
    const goal = goalAt(s.mob, theRoad().length)
    for (let i = 0; i < 28; i++) {
      const a = s.crowd.all[i]
      const id = JOBS[i].id
      const own = i === me
      const hot = here && s.hot === a
      const high = a.pose === "hold" || a.pose === "cheer"
      const b = signs[i]
      const fly = open && t < 4 && !own ? (t - leaves(p.turn.get(id) ?? 0)) / FLY : 2
      // Your own job's sign only shows up at the end of its road.
      const show = here && (own ? to !== "" && to === cv?.id : to ? id === to : open && landed(id, s))
      b.k = show && fly < 1.4 ? 1 : damp(b.k, show ? 1 : 0, 9, dt)
      b.y = own
        ? 0.75
        : damp(
            b.y,
            high || (open && fly < 1.2) ? 2.36 + (hot ? 0.26 : 0) + Math.sin(s.time * 1.7 + i) * 0.03 : 0.72,
            9,
            dt,
          )
      const x = own ? goal[0] : a.x
      const z = own ? goal[1] : a.z
      const f = own ? 0 : a.face
      const k = b.k * (hot ? 1.1 : 1) * Math.min(1, on * 1.4) * (own ? 1 : a.size)
      const rz = Math.sin(s.time * 1.3 + i * 2) * 0.025
      const up = a.pose === "sit" ? 0.42 : 0.02
      const y = (own ? 0 : a.y) + b.y
      boards.setMatrixAt(i, put3(x + Math.sin(f) * up, y, z + Math.cos(f) * up, -0.12, f, rz, k))
      faces.setMatrixAt(
        i,
        put3(x + Math.sin(f) * (up + 0.045), y + 0.004, z + Math.cos(f) * (up + 0.045), -0.12, f, rz, k),
      )
      if (here && fly > 0 && fly < 1) {
        const e = fly * fly * (3 - 2 * fly)
        const from = HANDS + PH * (1 - ((p.turn.get(id) ?? 0) + 0.5) / CUT)
        const spin = Math.sin(fly * Math.PI)
        strips.setMatrixAt(
          i,
          put3(
            lerp(you.x, a.x, e),
            lerp(from, a.y + 2.36, e) + spin * 1.5,
            lerp(you.z + 0.1, a.z, e),
            spin * 2.4,
            lerp(0, a.face, e) + spin * (i % 2 ? 1.4 : -1.4),
            spin * 0.7,
            lerp(PW, 2.6, e),
            lerp(PH / CUT, 1.12, e * e),
            1,
          ),
        )
        if (fly > 0.9) s.crowd.hop(a, 2.6)
      } else strips.setMatrixAt(i, put3(0, -9, 0, 0, 0, 0, 0.0001))
    }
    boards.instanceMatrix.needsUpdate = faces.instanceMatrix.needsUpdate = strips.instanceMatrix.needsUpdate = true
    // The sheet gets shorter with every strip that leaves.
    const no = wrong(s)
    const cut = open ? 1 - clamp((t - leaves(0)) / (leaves(CUT) - leaves(0)), 0, 1) : 1
    const held = here && !to && (!open || cut > 0)
    size = held && open ? 1 : damp(size, held ? (busy === "drag" ? 1.1 : 1) : 0, 9, dt)
    ;(paper.material as THREE.ShaderMaterial).uniforms.uMap.value = pages[+(reads(busy) || open || no < 1.5)].tex
    const k = size * on * (no < 1.9 ? Math.min(1, Math.abs(no - 1.5) / 0.2) : 1)
    const wob = reads(busy)
      ? Math.sin(s.time * 15) * 0.02
      : no < 1.5
        ? Math.sin(no * 17) * 0.13 * (1 - no / 1.5)
        : Math.sin(s.time * 1.6) * 0.025
    const toss = busy === "drag" ? Math.sin(s.time * 9) * 0.04 : 0
    paper.position.set(you.x, you.y + HANDS, you.z + 0.12)
    paper.rotation.set(-0.14, 0, wob + toss)
    paper.scale.set(Math.max(1e-4, k), Math.max(1e-4, k * cut), Math.max(1e-4, k))
    paper.visible = k * cut > 0.01
    const reading = reads(busy) || (open && t < 2)
    read = reading ? read + dt : 0
    ink.visible = reading
    MARKS.forEach((l, i) => {
      const [y, w] = LINES[l]
      const q = open ? 1 : clamp(((read % 2.4) - 0.2 - i * 0.24) / 0.2, 0, 1)
      const u = PW / 420
      ink.setMatrixAt(
        i,
        put3((36 - 210 - 6) * u, PH - (y + 4) * u, 0.02, 0, 0, 0, Math.max(1e-4, (w + 12) * u * q), 26 * u, 1),
      )
    })
    ink.instanceMatrix.needsUpdate = true
    // Gates.
    const wide = s.mob ? 1.95 : 2.5
    dashes.forEach((x, i) => {
      const z = p.gates[i] ?? 0
      const up =
        here && open && !to && p.gates[i] != null && t > 2.1 + i * 0.12 && z < you.z + 1.4 && !tucked(0, 4.3, z, s)
      x.k = damp(x.k, up ? 1 : 0, 8, dt)
      const e = x.k * on
      const H = 3.62 * e
      beam.setMatrixAt(i, put3(0, H + 0.3, z, 0, 0, 0, wide * Math.max(1e-4, e), Math.max(1e-4, e), Math.max(1e-4, e)))
      words.setMatrixAt(i, put3(0, H + 0.3, z + 0.056, 0, 0, 0, wide * 0.96 * Math.max(1e-4, e), Math.max(1e-4, e), 1))
      for (const q of [0, 1]) {
        posts.setMatrixAt(
          i * 2 + q,
          put3((q ? 1 : -1) * (wide / 2 - 0.1), 0, z, 0, 0, 0, Math.max(1e-4, e), Math.max(1e-4, H), Math.max(1e-4, e)),
        )
      }
      x.m.position.z = z
      x.m.scale.x = (s.mob ? 7.4 : 13.6) / 20
      ;(x.m.material as THREE.MeshBasicMaterial).opacity = e
      x.m.visible = e > 0.01
    })
    beam.instanceMatrix.needsUpdate = words.instanceMatrix.needsUpdate = posts.instanceMatrix.needsUpdate = true
    // Stones.
    const list = here ? theRoad() : []
    const lit = get().stone
    for (let i = 0; i < ROAD; i++) {
      const x = list[i]
      rise[i] = damp(rise[i], !x ? 0 : x.known ? 1 : x.id === lit ? 0.9 : 0.24, x ? 9 : 14, dt)
      const [px, pz] = roadAt(i, list.length, s.mob)
      const k = rise[i] > 0.012 && x ? on : 0
      const r = k * (s.mob ? Math.min(0.9, pace(list.length) * 0.62) : 1)
      stones.setMatrixAt(i, put3(px, 0, pz, 0, 0, 0, r, Math.max(1e-3, rise[i]) * k, r))
      stones.setColorAt(i, x?.known ? YELLOW : x && x.id === lit ? WHITE : FAINT)
    }
    stones.instanceMatrix.needsUpdate = true
    stones.instanceColor!.needsUpdate = true
  },
  hover: (a, p, s) => {
    const { to, cv } = get()
    s.hot = null
    if (to) return stoneAt(p.ground, s) >= 0 ? "pointer" : ""
    if (!cv) return hitPaper(p.ray) ? "pointer" : ""
    const h = holder(p.ray, a, s)
    s.hot = h
    tell.peek(h ? JOBS[h.i].id : "")
    return h ? "pointer" : ""
  },
  tap: (a, p, s) => {
    const { cv, to, busy } = get()
    if (busy) return true
    if (to) {
      const i = stoneAt(p, s)
      if (i >= 0) tell.stone(i)
      else if (a && !isYou(a, s)) s.crowd.hop(a, 4)
      return true
    }
    if (!cv) {
      if ((s.lastRay && hitPaper(s.lastRay)) || (a && isYou(a, s))) tell.paper()
      else if (a) s.crowd.hop(a, 4)
      return true
    }
    const h = a && isYou(a, s) ? a : holder(s.lastRay, a, s)
    if (h && JOBS[h.i] && (!isYou(h, s) || cv.id)) tell.visit(JOBS[h.i].id)
    return true
  },
}
let read = 0
const caster = new THREE.Raycaster()
const hitPaper = (r: THREE.Ray) => {
  caster.ray.copy(r)
  return caster.intersectObject(paper, false).length > 0
}
const holder = (r: THREE.Ray | null, a: Agent | null, s: Stage) => {
  if (r) {
    caster.ray.copy(r)
    const h = caster.intersectObject(boards, false)[0]
    if (h?.instanceId != null && h.instanceId !== s.crowd.you) return s.crowd.all[h.instanceId]
  }
  return a && a.i < 28 && a.i !== s.crowd.you ? a : null
}
const stoneAt = (p: THREE.Vector3 | null, s: Stage) => {
  const n = theRoad().length
  return p
    ? (range(n).find((i) => {
        const [x, z] = roadAt(i, n, s.mob)
        return Math.hypot(p.x - x, p.z - z) < (s.mob ? 0.8 : 1)
      }) ?? -1)
    : -1
}
// What the page wants to hear about.
type Tell = {
  paper: () => void
  visit: (id: string) => void
  peek: (id: string) => void
  stone: (i: number) => void
  edge: () => void
}
const nothing = () => {}
let tell: Tell = { paper: nothing, visit: nothing, peek: nothing, stone: nothing, edge: nothing }
export const listen = (t: Tell) => {
  tell = t
}
