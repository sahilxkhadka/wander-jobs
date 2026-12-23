import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { at, piece, poster } from "./poster"
import { layer, type Layer } from "./people"

const join = (...g: THREE.BufferGeometry[]) => mergeGeometries(g)!
const rbox = (w: number, h: number, d: number, r = 0.05, s = 2) => new RoundedBoxGeometry(w, h, d, s, r)
export const fill = (l: Layer, c: string, c2 = "#ffffff") => {
  const a = new THREE.Color(c)
  const b = new THREE.Color(c2)
  for (let i = 0; i < l.instanceMatrix.count; i++) {
    l.setColorAt(i, a)
    l.c2.setXYZ(i, b.r, b.g, b.b)
  }
  l.instanceColor!.needsUpdate = true
  l.c2.needsUpdate = true
  return l
}

// A friendly robot: body, screen face, arms and one fat wheel. Tone 2 is ink.
const robotG = join(
  piece(rbox(0.56, 0.6, 0.44, 0.11, 1), 0, at(0, 0.72, 0)),
  piece(rbox(0.62, 0.44, 0.46, 0.12, 1), 0, at(0, 1.29, 0)),
  piece(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 8, 1, true), 1, at(0, 1.04, 0)),
  piece(new THREE.BoxGeometry(0.5, 0.29, 0.06), 2, at(0, 1.3, 0.222)),
  piece(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 5, 1, true), 1, at(0, 1.58, 0)),
  piece(new THREE.SphereGeometry(0.055, 7, 5), 1, at(0, 1.7, 0)),
  piece(new THREE.CylinderGeometry(0.25, 0.25, 0.26, 14), 2, at(0, 0.25, 0, 0, 0, Math.PI / 2)),
  piece(new THREE.CylinderGeometry(0.11, 0.11, 0.28, 8), 1, at(0, 0.25, 0, 0, 0, Math.PI / 2)),
  piece(new THREE.CapsuleGeometry(0.06, 0.3, 1, 6, 1), 1, at(-0.35, 0.76, 0.12, -0.85)),
  piece(new THREE.CapsuleGeometry(0.06, 0.3, 1, 6, 1), 1, at(0.35, 0.76, 0.12, -0.85)),
  piece(new THREE.BoxGeometry(0.3, 0.05, 0.02), 1, at(0, 0.8, 0.225)),
)
const robotS = join(
  piece(new THREE.BoxGeometry(0.52, 0.6, 0.4), 0, at(0, 0.72, 0)),
  piece(new THREE.BoxGeometry(0.58, 0.44, 0.42), 0, at(0, 1.29, 0)),
  piece(new THREE.CylinderGeometry(0.25, 0.25, 0.26, 7, 1, true), 0, at(0, 0.25, 0, 0, 0, Math.PI / 2)),
  piece(new THREE.OctahedronGeometry(0.06), 0, at(0, 1.7, 0)),
)
const eyeG = new THREE.CapsuleGeometry(0.034, 0.05, 2, 6, 1)
const robotEyes = join(
  piece(eyeG, 0, at(-0.1, 1.31, 0.262, 0, 0, 0, 1, 1, 0.4)),
  piece(eyeG, 0, at(0.1, 1.31, 0.262, 0, 0, 0, 1, 1, 0.4)),
)
export class Robots {
  group = new THREE.Group()
  body: Layer
  eyes: Layer
  constructor(n: number) {
    this.body = fill(layer(robotG, n, robotS), "#ffffff", "#ff4f2e")
    this.eyes = fill(layer(robotEyes, n, false), "#7dffd0")
    for (let i = 0; i < n; i++) this.eyes.fx.setXYZW(i, -99, 0, 1, 0)
    this.group.add(this.body, this.eyes)
  }
  private M = new THREE.Matrix4()
  private q = new THREE.Quaternion()
  private e = new THREE.Euler()
  private v = new THREE.Vector3()
  private s = new THREE.Vector3()
  set(i: number, x: number, y: number, z: number, f: number, k: number, lean = 0) {
    this.M.compose(this.v.set(x, y, z), this.q.setFromEuler(this.e.set(lean, f, 0, "YXZ")), this.s.set(k, k, k))
    this.body.setMatrixAt(i, this.M)
    this.eyes.setMatrixAt(i, this.M)
  }
  done() {
    this.body.instanceMatrix.needsUpdate = true
    this.eyes.instanceMatrix.needsUpdate = true
  }
}

// Standing desk with an open laptop. The screen keeps glowing in the dark.
const slab = (w: number, h: number, d: number, tone: number, m: THREE.Matrix4) =>
  piece(new THREE.BoxGeometry(w, h, d), tone, m)
const deskG = join(
  slab(1.3, 0.07, 0.72, 0, at(0, 0.93, 0)),
  slab(0.07, 0.92, 0.5, 1, at(-0.55, 0.46, 0)),
  slab(0.07, 0.92, 0.5, 1, at(0.55, 0.46, 0)),
  slab(0.52, 0.025, 0.34, 2, at(0, 0.98, -0.08)),
  slab(0.52, 0.34, 0.025, 2, at(0, 1.14, 0.11, 0.26)),
)
const lampG = piece(new THREE.PlaneGeometry(0.46, 0.28), 0, at(0, 1.145, 0.094, 0.26, Math.PI))
export class Desks {
  group = new THREE.Group()
  desk: Layer
  glow: Layer
  constructor(n: number) {
    this.desk = fill(layer(deskG, n), "#ffffff", "#c9c4e8")
    this.glow = fill(layer(lampG, n, false, poster({ flat: true, side: THREE.DoubleSide })), "#a9ccff")
    for (let i = 0; i < n; i++) this.glow.fx.setXYZW(i, -99, 0, 1, 0)
    this.group.add(this.desk, this.glow)
  }
  private M = new THREE.Matrix4()
  set(i: number, x: number, z: number, k: number) {
    this.M.makeScale(k, k, k).setPosition(x, 0, z)
    this.desk.setMatrixAt(i, this.M)
    this.glow.setMatrixAt(i, this.M)
  }
  done() {
    this.desk.instanceMatrix.needsUpdate = true
    this.glow.instanceMatrix.needsUpdate = true
  }
}

// Paper squares that burst, flutter and stay on the floor for a while.
export class Confetti {
  mesh = layer(piece(new THREE.PlaneGeometry(0.2, 0.13)), 260, true, poster({ side: THREE.DoubleSide }))
  private p = Array.from({ length: 260 }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, a: 0, b: 0, s: 0, life: 0 }))
  private k = 0
  private on = false
  constructor() {
    this.mesh.visible = false
    const c = ["#ffd11a", "#ffffff", "#ffa9cd", "#2b4bf2", "#1b1330"]
    for (let i = 0; i < 260; i++) this.mesh.setColorAt(i, new THREE.Color(c[i % 5]))
  }
  burst(x: number, y: number, z: number, n = 60, pow = 1) {
    this.on = this.mesh.visible = true
    for (let i = 0; i < n; i++) {
      const q = this.p[(this.k = (this.k + 1) % 260)]
      const a = Math.random() * 7
      const r = Math.random() * 4.2 * pow
      Object.assign(q, {
        x,
        y,
        z,
        vx: Math.cos(a) * r,
        vz: Math.sin(a) * r,
        vy: (5 + Math.random() * 6) * pow,
        a: Math.random() * 6,
        b: Math.random() * 6,
        s: 5 + Math.random() * 8,
        life: 6 + Math.random() * 3,
      })
    }
  }
  private M = new THREE.Matrix4()
  private q = new THREE.Quaternion()
  private e = new THREE.Euler()
  private v = new THREE.Vector3()
  private s = new THREE.Vector3()
  tick(dt: number) {
    if (!this.on) return
    let any = false
    this.p.forEach((q, i) => {
      if (q.life > 0) {
        any = true
        q.life -= dt
        if (q.y > 0.03) {
          q.vy = Math.max(-2.2, q.vy - 11 * dt)
          q.vx *= 1 - dt * 1.1
          q.vz *= 1 - dt * 1.1
          q.x += q.vx * dt
          q.y += q.vy * dt
          q.z += q.vz * dt
          q.a += q.s * dt
          q.b += q.s * 0.7 * dt
        } else {
          q.y = 0.03
          q.a = -Math.PI / 2
          q.b = 0
        }
      }
      const k = Math.min(1, Math.max(0, q.life))
      this.mesh.setMatrixAt(
        i,
        this.M.compose(this.v.set(q.x, q.y, q.z), this.q.setFromEuler(this.e.set(q.a, 0, q.b)), this.s.set(k, k, k)),
      )
    })
    this.mesh.instanceMatrix.needsUpdate = true
    this.on = this.mesh.visible = any
  }
}
export { join, rbox }
