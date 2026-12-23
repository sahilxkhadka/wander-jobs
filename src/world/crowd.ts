import * as THREE from "three"
import { People, layer, ZERO, type Body, type Layer } from "./people"

export const COUNT = 150 // 100 on stage, the rest are the new jobs that arrive
export type Pose =
  "idle" | "up" | "hold" | "lift" | "box" | "cheer" | "sit" | "wave" | "type" | "talk" | "listen" | "sulk" | "no"
export type Agent = Body & {
  i: number
  seed: number
  tx: number
  tz: number
  ty: number
  tf: number | null
  vx: number
  vy: number
  vz: number
  walk: number
  pose: Pose
  held: boolean
  air: boolean
  tsize: number
  want: number
  fast: number
  look: number
  next: number
  act: string
  actT: number
  sit: number
  warp: boolean
  tdim: number
  still: boolean
}
const C = (h: string) => new THREE.Color(h)
// Colours that only get read are made once.
const made = new Map<string, THREE.Color>()
const only = (h: string) => {
  let c = made.get(h)
  if (!c) made.set(h, (c = C(h)))
  return c
}
export const INK = "#1b1330"
export const YOU = "#ffd11a"
const SHIRTS: Record<string, string[]> = {
  "#ff4f2e": ["#ffffff", INK, "#ffb3d2", "#2b4bf2", "#ffffff", "#8b1238"],
  "#ffa9cd": ["#ffffff", INK, "#ff4f2e", "#2b4bf2", "#ffffff", "#8b1238"],
  "#2b4bf2": ["#ffffff", INK, "#ffa9cd", "#ff4f2e", "#ffffff", "#a9ccff"],
  "#120c26": ["#ffffff", "#6f8bff", "#ffa9cd", "#ff4f2e", "#ffffff", "#a9ccff"],
}
const PANTS = [INK, "#27306b", "#f1e9e4", "#4b2b3f", "#3d3a5c", INK]
const SHOES = ["#ffffff", INK, "#ff4f2e", "#ffffff"]
const SKIN = ["#ffdcc4", "#f4bd95", "#dc9a6c", "#b87346", "#8c5130", "#633a24"]
const HAIR = [INK, "#2f1a18", "#56301f", "#8b4a26", "#c98f58", "#c9c2d1", INK, "#2f1a18"]
const HATS = ["#ff4f2e", "#2b4bf2", "#ffffff", INK, "#ffa9cd"]
const TAU = Math.PI * 2
const damp = THREE.MathUtils.damp
const clamp = THREE.MathUtils.clamp
export const turn = (a: number, b: number) => {
  let d = (b - a) % TAU
  if (d > Math.PI) d -= TAU
  if (d < -Math.PI) d += TAU
  return d
}
export function dice(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export class Crowd {
  people: People
  all: Agent[]
  hat: Layer
  you = 0
  time = 0
  pointer = { on: false, x: 0, z: 0, push: 0 }
  eye = new THREE.Vector3(0, 6, 20)
  grab: { a: Agent; x: number; y: number; z: number } | null = null
  onLand: (a: Agent, hard: number) => void = () => {}
  private wear: {
    shirt: THREE.Color
    t: THREE.Color
    k: number
    pants: THREE.Color
    shoes: THREE.Color
    skin: THREE.Color
    hair: THREE.Color
    hatted: boolean
    stripes: number
    bare: boolean
  }[]
  private dirty = 1
  private floor = "#ff4f2e"
  constructor() {
    const r = dice(20321)
    const hats = dice(77)
    this.people = new People(COUNT, r)
    this.hat = layer(this.people.hairs[8].geometry, 1)
    this.hat.setColorAt(0, C(YOU))
    this.hat.c2.setXYZ(0, 1, 1, 1)
    this.people.group.add(this.hat)
    this.all = Array.from({ length: COUNT }, (_, i) => ({
      i,
      seed: r(),
      x: 0,
      y: 0,
      z: 0,
      tx: 0,
      tz: 0,
      ty: 0,
      tf: null,
      vx: 0,
      vy: 0,
      vz: 0,
      face: 0,
      lean: 0,
      tilt: 0,
      size: 0,
      tsize: 1,
      squash: 1,
      legL: 0,
      legR: 0,
      armL: 0,
      armR: 0,
      outL: 0.1,
      outR: 0.1,
      yaw: 0,
      nod: 0,
      blink: 1,
      talk: 0,
      bend: 0,
      box: 0,
      dim: 0,
      tdim: 0,
      walk: r() * 6,
      pose: "idle" as Pose,
      held: false,
      air: false,
      want: 0,
      fast: 1,
      look: 0,
      next: r() * 8,
      act: "",
      actT: 0,
      sit: 0,
      warp: true,
      still: false,
    }))
    this.wear = this.all.map((a) => {
      const st = this.people.style[a.i]
      const hatted = st.hair === 5 || st.hair === 6 || st.hair === 8
      return {
        shirt: C("#fff"),
        t: C("#fff"),
        k: Math.floor(r() * 6),
        pants: C(PANTS[Math.floor(r() * 6)]),
        shoes: C(SHOES[Math.floor(r() * 4)]),
        skin: C(SKIN[Math.floor(r() * 6)]),
        hair: C(hatted ? HATS[Math.floor(hats() * 5)] : HAIR[Math.floor(r() * 8)]),
        hatted,
        stripes: r() < 0.2 ? 7 + r() * 3 : 0,
        bare: r() < 0.42,
      }
    })
    this.dress("#ff4f2e", true)
  }
  // Shirts change with the floor so nobody disappears into it.
  dress(floor: string, now = false) {
    this.floor = floor
    this.wear.forEach((w, i) => {
      w.t.set(i === this.you ? YOU : (SHIRTS[floor] ?? SHIRTS["#ff4f2e"])[w.k])
      if (now) w.shirt.copy(w.t)
    })
    this.dirty = now ? 0.01 : 1.2
  }
  be(i: number) {
    this.you = i
    this.dress(this.floor)
  }
  tint(i: number, hex: string) {
    const t = only(i === this.you ? YOU : hex)
    if (!this.wear[i].t.equals(t)) {
      this.wear[i].t.copy(t)
      this.dirty = 1.2
    }
  }
  // For a picture: everyone lets go of what they were doing, and picks it up again afterwards.
  keep() {
    return {
      all: this.all.map((a) => ({ ...a })),
      shirts: this.wear.map((w) => [w.shirt.clone(), w.t.clone()]),
      self: { time: this.time, dirty: this.dirty, floor: this.floor, grab: this.grab },
      eye: this.eye.clone(),
      pointer: { ...this.pointer },
    }
  }
  gather() {
    this.grab = null
    for (const a of this.all) {
      Object.assign(a, { still: false, held: false, air: false, look: 0, tf: null, pose: "idle", act: "", actT: 0 })
      a.y = a.ty = a.vx = a.vy = a.vz = 0
    }
  }
  restore(was: ReturnType<Crowd["keep"]>) {
    this.all.forEach((a, i) => Object.assign(a, was.all[i]))
    this.wear.forEach((w, i) => {
      w.shirt.copy(was.shirts[i][0])
      w.t.copy(was.shirts[i][1])
    })
    Object.assign(this, was.self)
    this.dirty = Math.max(this.dirty, 0.01) // the shirts have to be painted back
    this.eye.copy(was.eye)
    Object.assign(this.pointer, was.pointer)
  }
  // Seat numbers: you always get the first one.
  seat(i: number) {
    return i === this.you ? 0 : i < this.you ? i + 1 : i
  }
  hop(a: Agent, v = 4) {
    if (!a.air && !a.held) {
      a.vy = v
      a.air = true
    }
  }
  do(a: Agent, act: string, t = 1.6) {
    a.act = act
    a.actT = t
  }

  step(dt: number) {
    this.time += dt
    const t = this.time
    const P = this.pointer
    if (this.dirty > 0) {
      this.dirty -= dt
      const k = this.dirty <= 0 ? 1 : 1 - Math.exp(-dt * 6)
      const f = only(this.floor)
      const white = only("#ffffff")
      const same = (c: THREE.Color) => (c.equals(f) ? white : c)
      this.wear.forEach((w, i) => {
        w.shirt.lerp(w.t, k)
        this.people.paint(i, {
          ...w,
          shoes: same(w.shoes),
          under: w.stripes && w.k !== 1 ? only(INK) : white,
          stripes: i === this.you ? 0 : w.stripes,
          hair: i === this.you && this.people.style[i].hair === 6 ? only(YOU) : same(w.hair),
        })
      })
      this.people.painted()
    }
    for (const a of this.all) {
      a.size = damp(a.size, a.tsize, 7, dt)
      if (a.size < 0.02 && a.tsize === 0) {
        a.x = a.tx
        a.z = a.tz
        a.vx = a.vz = 0
        a.y = a.ty
        continue
      }
      let gx = a.tx
      let gz = a.tz
      // A quick sweep parts the crowd. A slow pointer lets people stay put, so they can be picked up.
      if (P.on && P.push > 0.05 && !a.still) {
        const dx = a.x - P.x
        const dz = a.z - P.z
        const d = Math.hypot(dx, dz)
        if (d < P.push) {
          const k = (1 - d / P.push) * 0.5 * P.push
          gx += (dx / (d + 0.01)) * k
          gz += (dz / (d + 0.01)) * k
        }
      }
      const dx = gx - a.x
      const dz = gz - a.z
      const d = Math.hypot(dx, dz)
      let sp = 0
      if (a.held && this.grab?.a === a) {
        const g = this.grab
        const k = 1 - Math.exp(-dt * 16)
        const nx = (g.x - a.x) * k
        const ny = (g.y - a.y) * k
        const nz = (g.z - a.z) * k
        a.x += nx
        a.y += ny
        a.z += nz
        a.vx = damp(a.vx, nx / Math.max(dt, 0.001), 14, dt)
        a.vy = damp(a.vy, ny / Math.max(dt, 0.001), 14, dt)
        a.vz = damp(a.vz, nz / Math.max(dt, 0.001), 14, dt)
      } else if (a.air) {
        a.vy -= 17 * dt
        a.y += a.vy * dt
        a.x += a.vx * dt
        a.z += a.vz * dt
        if (a.y <= a.ty && a.vy < 0) {
          const h = -a.vy
          a.y = a.ty
          a.air = false
          a.vy = 0
          a.squash = clamp(1 - h * 0.045, 0.55, 1)
          a.vx *= 0.3
          a.vz *= 0.3
          this.onLand(a, h)
        }
      } else {
        const top = (2.6 + d * 0.95) * a.fast
        const want = Math.min(top, d * 5)
        const k = 1 - Math.exp(-dt * 9)
        a.vx += ((dx / (d + 1e-5)) * want - a.vx) * k
        a.vz += ((dz / (d + 1e-5)) * want - a.vz) * k
        a.x += a.vx * dt
        a.z += a.vz * dt
        a.y = damp(a.y, a.ty, 9, dt)
        sp = Math.hypot(a.vx, a.vz)
      }
      a.squash = damp(a.squash, 1, 10, dt)
      // Which way to face, and where to look.
      const go = sp > 0.7
      const eyeF = Math.atan2(this.eye.x - a.x, this.eye.z - a.z)
      const F = go ? Math.atan2(a.vx, a.vz) : (a.tf ?? eyeF)
      a.face += turn(a.face, F) * (1 - Math.exp(-dt * (go ? 12 : 7)))
      let ly = Math.sin(t * 0.5 + a.seed * 40) * 0.22
      let ln = Math.sin(t * 0.37 + a.seed * 90) * 0.05 + 0.02
      if (P.on && !go) {
        const pd = Math.hypot(P.x - a.x, P.z - a.z)
        if (pd < 9) {
          ly = clamp(turn(a.face, Math.atan2(P.x - a.x, P.z - a.z)), -1.15, 1.15) * clamp(1.4 - pd / 9, 0, 1)
          ln = 0.14
        }
      }
      if (a.look && !go) {
        ly = clamp(turn(a.face, eyeF), -1.1, 1.1)
        ln = -Math.min(
          0.75,
          Math.atan2(this.eye.y - a.y - 1.5, Math.hypot(this.eye.x - a.x, this.eye.z - a.z)) * a.look,
        )
      }
      a.yaw = damp(a.yaw, ly, 7, dt)
      a.nod = damp(a.nod, ln, 7, dt)
      const bl = (t * 0.9 + a.seed * 17) % 4.2
      a.blink = bl < 0.13 ? Math.abs(bl - 0.065) / 0.065 : 1
      // Walk cycle.
      a.walk += sp * dt * 3.5
      const stride = Math.min(1, sp / 3.2) * 0.95
      const sw = Math.sin(a.walk) * stride
      let L = sw
      let R = -sw
      let aL = -sw * 0.85
      let aR = sw * 0.85
      let oL = 0.1
      let oR = 0.1
      let sit = 0
      let bend = clamp(sp * 0.03, 0, 0.26)
      let box = 0
      let talk = 0
      let k = 11
      const s = a.seed * 9
      if (a.actT > 0) a.actT -= dt
      else a.act = ""
      const pose = a.act || a.pose
      if (a.held || (a.air && a.y - a.ty > 0.9)) {
        L = Math.sin(t * 13 + s) * 0.6
        R = -L
        aL = -2.3 + Math.sin(t * 11 + s) * 0.4
        aR = -2.3 - Math.sin(t * 12 + s) * 0.4
        oL = oR = -0.5
        bend = 0
        k = 18
        talk = 0.8
      } else if (pose === "up") {
        aR = -3.02 + Math.sin(t * 2.2 + s) * 0.05
        oR = -0.1 + Math.sin(t * 2 + s) * 0.07
      } else if (pose === "hold") {
        aL = aR = -2.86
        oL = oR = -0.16
      } else if (pose === "lift") {
        aL = aR = -2.95 + Math.sin(t * 3 + s) * 0.05
        oL = oR = -0.24
      } else if (pose === "box") {
        aL = aR = -1.12
        oL = oR = 0.02
        box = 1
        bend *= 0.3
      } else if (pose === "sulk") {
        sit = 1
        aL = aR = -0.55
        oL = oR = 0.05
        bend = 0.3
        a.nod = damp(a.nod, 0.4, 7, dt)
      } else if (pose === "cheer") {
        const w = Math.sin(t * 9 + s)
        aL = -2.8 + w * 0.25
        aR = -2.8 - w * 0.25
        oL = oR = -0.42
        talk = 0.7
        if (!a.air && Math.sin(t * 5 + s * 3) > 0.93) this.hop(a, 3 + a.seed * 1.5)
      } else if (pose === "sit") {
        sit = 1
        aL = aR = -0.6
      } else if (pose === "wave") {
        aR = -2.75
        oR = -0.2 + Math.sin(t * 10) * 0.42
        talk = 0.4
      } else if (pose === "type") {
        const w = Math.sin(t * 14 + s) * 0.09
        aL = -1.15 + w
        aR = -1.15 - w
        oL = oR = -0.1
        bend = 0.08
        a.nod = damp(a.nod, 0.26, 7, dt)
      } else if (pose === "talk") {
        aR = -0.95 + Math.sin(t * 5.3 + s) * 0.42
        oR = 0.3 + Math.sin(t * 3.7) * 0.2
        aL = -0.25 + Math.sin(t * 4.1) * 0.2
        talk = 0.45 + 0.55 * Math.sin(t * 19) * Math.sin(t * 7.3)
        a.nod = damp(a.nod, Math.sin(t * 4) * 0.08, 7, dt)
      } else if (pose === "listen") {
        oL = oR = 0.06
      } else if (pose === "no") {
        a.yaw += (Math.sin(t * 9 + s) * 0.75 - a.yaw) * Math.min(1, dt * 14)
        oL = oR = 0.06
      }
      if (sit) {
        L = R = -1.5
        L += a.seed * 0.12
        R -= a.seed * 0.1
      }
      const q = 1 - Math.exp(-dt * k)
      a.legL += (L - a.legL) * (sp > 0.5 ? 1 : q)
      a.legR += (R - a.legR) * (sp > 0.5 ? 1 : q)
      a.armL += (aL - a.armL) * q
      a.armR += (aR - a.armR) * q
      a.outL += (oL - a.outL) * q
      a.outR += (oR - a.outR) * q
      a.sit += (sit - a.sit) * q
      a.bend += (bend - a.bend) * q
      a.box += (box - a.box) * q
      a.talk = damp(a.talk, talk, 20, dt)
      a.tilt = a.held
        ? damp(a.tilt, clamp(-a.vx * 0.06, -0.7, 0.7), 10, dt)
        : damp(a.tilt, Math.sin(t * 1.1 + s) * 0.018, 8, dt)
      const bob = Math.abs(Math.cos(a.walk)) * stride * 0.07 + Math.sin(t * 1.7 + s) * 0.005
      const y = a.y
      a.y = y + bob - a.sit * 0.62
      this.people.pose(a.i, a)
      a.y = y
      if (a.i === this.you) {
        this.hat.setMatrixAt(
          0,
          a.size < 0.02 || this.people.style[a.i].hair === 6 ? ZERO : M.copy(this.headOf(a.i)).multiply(BIG),
        )
        this.hat.instanceMatrix.needsUpdate = true
      }
    }
    // Keep people from standing inside each other.
    const n = this.all
    for (let i = 0; i < n.length; i++) {
      const a = n[i]
      if (a.size < 0.5 || a.still) continue
      for (let j = i + 1; j < n.length; j++) {
        const b = n[j]
        if (b.size < 0.5 || b.still) continue
        const dx = b.x - a.x
        if (dx > 0.55 || dx < -0.55) continue
        const dz = b.z - a.z
        const d2 = dx * dx + dz * dz
        if (d2 < 0.3 && d2 > 1e-6 && Math.abs(a.y - b.y) < 0.6) {
          const d = Math.sqrt(d2)
          const k = ((0.55 - d) / d) * 0.25
          a.x -= dx * k
          a.z -= dz * k
          b.x += dx * k
          b.z += dz * k
        }
      }
    }
    this.people.posed()
  }
  private headM = new THREE.Matrix4()
  headOf(i: number) {
    this.people.heads.getMatrixAt(i, this.headM)
    return this.headM
  }
}
const M = new THREE.Matrix4()
const BIG = new THREE.Matrix4().makeScale(1.09, 1.07, 1.09).setPosition(0, -0.01, 0)
