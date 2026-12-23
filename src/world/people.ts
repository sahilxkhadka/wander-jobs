import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { at, piece, poster, shadowOf } from "./poster"

export const HIP = 0.76
export const SHOULDER = 0.52
export const NECK = 0.6
const join = (...g: THREE.BufferGeometry[]) => mergeGeometries(g)!
const smooth = (pts: [number, number][], n: number): [number, number][] =>
  new THREE.CatmullRomCurve3(
    pts.map(([r, y]) => new THREE.Vector3(r, y, 0)),
    false,
    "catmullrom",
    0.4,
  )
    .getPoints(n)
    .map((v) => [Math.max(v.x, 0.001), v.y])
const SHIRT: [number, number][] = [
  [0.001, -0.06],
  [0.16, -0.05],
  [0.195, 0.05],
  [0.19, 0.24],
  [0.225, 0.42],
  [0.2, 0.54],
  [0.09, 0.6],
  [0.001, 0.61],
]
const COAT: [number, number][] = [
  [0.001, -0.34],
  [0.27, -0.33],
  [0.25, -0.16],
  [0.19, 0.1],
  [0.185, 0.26],
  [0.22, 0.42],
  [0.195, 0.54],
  [0.09, 0.6],
  [0.001, 0.61],
]
const HY = 0.205 // the head hangs off the neck, so its origin is the neck

// Every body part, built as finely as asked: 1 holds up in a close-up, 0.5 is plenty for a figure the size of a thumb.
function build(f: number) {
  const seg = (n: number, min = 5) => Math.max(min, Math.round(n * f))
  const S = (r: number, w = 14, h = 10) => new THREE.SphereGeometry(r, seg(w), seg(h, 4))
  const caps = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, f < 0.9 ? 1 : 2, seg(8), 1)
  const dome = (r: number, t: number, w = 16) => new THREE.SphereGeometry(r, seg(w, 8), seg(7, 4), 0, Math.PI * 2, 0, t)
  const lathe = (p: [number, number][], n = 15) =>
    new THREE.LatheGeometry(
      p.map(([r, y]) => new THREE.Vector2(r, y)),
      seg(n, 8),
    )
  const ring = (r: number, t: number, n: number, arc = Math.PI * 2) =>
    new THREE.TorusGeometry(r, t, f < 0.9 ? 3 : 4, seg(n, 6), arc)
  const top = at(0, HY + 0.014, -0.012, -0.6, 0, 0.07)
  const cap0 = dome(0.187, Math.PI * 0.54)
  return {
    leg: join(
      piece(caps(0.082, 0.5), 0, at(0, -0.36, 0)),
      piece(S(0.1, 10, 6), 1, at(0, -0.69, 0.055, 0, 0, 0, 0.95, 0.66, 1.62)),
    ),
    arm: join(piece(caps(0.062, 0.43), 0, at(0, -0.24, 0)), piece(S(0.076, 8, 6), 1, at(0, -0.53, 0.01))),
    shirt: piece(lathe(smooth(SHIRT, seg(12, 8))), 0, at(0, 0, 0, 0, 0, 0, 1.06, 1, 0.78)),
    coat: piece(lathe(smooth(COAT, seg(12, 9))), 0, at(0, 0, 0, 0, 0, 0, 1.06, 1, 0.84)),
    head: join(
      piece(new THREE.CylinderGeometry(0.066, 0.075, 0.16, seg(9), 1, true), 0, at(0, 0.03, 0)),
      piece(S(0.17, 18, 12), 0, at(0, HY, 0, 0, 0, 0, 0.97, 1.07, 0.98)),
      piece(S(0.04, 6, 4), 0, at(-0.166, HY - 0.01, 0)),
      piece(S(0.04, 6, 4), 0, at(0.166, HY - 0.01, 0)),
      piece(S(0.028, 6, 4), 0, at(0, HY - 0.018, 0.166)),
    ),
    eyes: join(
      piece(S(0.021, 8, 5), 2, at(-0.062, 0, 0.152, 0, 0, 0, 0.9, 1.3, 0.5)),
      piece(S(0.021, 8, 5), 2, at(0.062, 0, 0.152, 0, 0, 0, 0.9, 1.3, 0.5)),
    ),
    mouth: piece(ring(0.036, 0.0085, 8, Math.PI), 2, at(0, 0, 0, 0, 0, Math.PI)),
    specs: join(
      piece(ring(0.044, 0.0085, 13), 2, at(-0.063, HY + 0.02, 0.163)),
      piece(ring(0.044, 0.0085, 13), 2, at(0.063, HY + 0.02, 0.163)),
      piece(new THREE.BoxGeometry(0.04, 0.012, 0.01), 2, at(0, HY + 0.025, 0.172)),
    ),
    hair: [
      join(piece(cap0, 0, top), piece(S(0.075, 9, 6), 0, at(0.06, HY + 0.155, 0.075, 0, 0, -0.5, 1.5, 0.62, 0.9))), // short, with a quiff
      join(piece(cap0, 0, top), piece(S(0.1, 12, 8), 0, at(0, HY + 0.19, -0.1))), // bun
      join(piece(cap0, 0, top), piece(caps(0.062, 0.2), 0, at(0, HY - 0.07, -0.205, 0.22))), // ponytail
      join(
        piece(
          new THREE.SphereGeometry(0.192, seg(14, 9), seg(10, 7), Math.PI * 0.86, Math.PI * 1.28, 0, Math.PI * 0.86),
          0,
          at(0, HY + 0.006, -0.012, 0, 0, 0, 1.03, 1.12, 1.03),
        ),
        piece(cap0, 0, top),
      ), // bob
      join(piece(S(0.235, 17, 11), 0, at(0, HY + 0.1, -0.075, 0, 0, 0, 1.05, 0.95, 0.95))), // round afro
      join(
        piece(dome(0.19, Math.PI * 0.47), 0, at(0, HY + 0.02, 0, -0.1)),
        piece(
          new THREE.CylinderGeometry(0.115, 0.115, 0.018, seg(16, 9)),
          0,
          at(0, HY + 0.045, 0.16, 0.08, 0, 0, 1, 1, 1.25),
        ),
      ), // cap
      join(
        piece(
          new THREE.SphereGeometry(0.202, seg(15, 9), seg(11, 7), Math.PI * 0.78, Math.PI * 1.44, 0, Math.PI * 0.92),
          0,
          at(0, HY + 0.004, -0.004, 0, 0, 0, 1.02, 1.1, 1.06),
        ),
        piece(dome(0.2, Math.PI * 0.36), 0, at(0, HY + 0.018, -0.004, -0.16, 0, 0, 1.02, 1.08, 1.05)),
        piece(
          lathe([
            [0.17, 0.03],
            [0.21, -0.06],
            [0.24, -0.15],
          ]),
          0,
          at(0, 0, -0.01, 0, 0, 0, 1, 1, 0.86),
        ),
      ), // headscarf
      join(
        piece(
          new THREE.SphereGeometry(0.182, seg(14, 8), seg(7), 0, Math.PI, Math.PI * 0.6, Math.PI * 0.36),
          0,
          at(0, HY + 0.004, 0.004, 0, 0, 0, 1, 1.08, 1.02),
        ),
      ), // bald, with a beard
      join(
        piece(dome(0.194, Math.PI * 0.46), 0, at(0, HY + 0.026, 0, -0.12)),
        piece(
          new THREE.TorusGeometry(0.183, 0.026, seg(6, 4), seg(18, 11)),
          1,
          at(0, HY + 0.045, 0, Math.PI / 2 - 0.12),
        ),
        piece(S(0.046, 8, 6), 1, at(0, HY + 0.225, -0.022)),
      ), // bobble hat
    ],
  }
}
const kits: ReturnType<typeof build>[] = []
const kit = (k: number) => (kits[k] ??= build([0.5, 0.75, 1][k]))
// Shadows only need the outline, so they come from a rougher set.
const stick = (r: number, l: number, foot: THREE.BufferGeometry) =>
  join(piece(new THREE.CylinderGeometry(r, r, l, 5, 1, true), 0, at(0, -l / 2, 0)), foot)
const low = {
  leg: stick(0.085, 0.72, piece(new THREE.OctahedronGeometry(0.11), 0, at(0, -0.69, 0.055, 0, 0, 0, 0.95, 0.66, 1.62))),
  arm: stick(0.065, 0.5, piece(new THREE.OctahedronGeometry(0.085), 0, at(0, -0.53, 0.01))),
  shirt: piece(
    new THREE.LatheGeometry(
      [
        [0.17, -0.05],
        [0.195, 0.1],
        [0.225, 0.42],
        [0.09, 0.6],
      ].map(([r, y]) => new THREE.Vector2(r, y)),
      7,
    ),
    0,
    at(0, 0, 0, 0, 0, 0, 1.06, 1, 0.78),
  ),
  coat: piece(
    new THREE.LatheGeometry(
      [
        [0.27, -0.33],
        [0.19, 0.1],
        [0.22, 0.42],
        [0.09, 0.6],
      ].map(([r, y]) => new THREE.Vector2(r, y)),
      7,
    ),
    0,
    at(0, 0, 0, 0, 0, 0, 1.06, 1, 0.84),
  ),
  head: piece(new THREE.SphereGeometry(0.178, 9, 6), 0, at(0, HY, 0)),
}
const tag = join(
  piece(new THREE.BoxGeometry(0.1, 0.13, 0.012), 0, at(0, 0.22, 0.158)),
  piece(new THREE.BoxGeometry(0.056, 0.02, 0.014), 2, at(0, 0.2, 0.16)),
)
const strap = join(
  piece(new THREE.BoxGeometry(0.014, 0.3, 0.01), 0, at(-0.045, 0.41, 0.166, -0.13, 0, 0.27)),
  piece(new THREE.BoxGeometry(0.014, 0.3, 0.01), 0, at(0.045, 0.41, 0.166, -0.13, 0, -0.27)),
)
const box = join(
  piece(new THREE.BoxGeometry(0.5, 0.32, 0.36), 0),
  piece(new THREE.CapsuleGeometry(0.02, 0.2, 1, 5, 1), 1, at(0.13, 0.22, 0.03, 0.2, 0, -0.3)),
  piece(new THREE.SphereGeometry(0.075, 8, 6), 1, at(0.17, 0.35, 0.05)),
)

export type Layer = THREE.InstancedMesh & { c2: THREE.InstancedBufferAttribute; fx: THREE.InstancedBufferAttribute }
// Many copies of one shape. The shadow uses the same shape unless it gets a simpler one.
export function layer(
  geo: THREE.BufferGeometry,
  n: number,
  shadow: boolean | THREE.BufferGeometry = true,
  mat = poster(),
): Layer {
  const g = geo.clone()
  const m = new THREE.InstancedMesh(g, mat, n) as unknown as Layer
  m.c2 = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3)
  m.fx = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)
  for (let i = 0; i < n; i++) {
    m.fx.setX(i, -99)
    m.setColorAt(i, new THREE.Color("#fff"))
    m.setMatrixAt(i, ZERO)
  }
  g.setAttribute("aC2", m.c2)
  g.setAttribute("aFx", m.fx)
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  m.frustumCulled = false
  if (shadow) shadowOf(m, shadow === true ? undefined : shadow)
  return m
}
export const ZERO = new THREE.Matrix4().makeScale(0, 0, 0)
const swap = (m: Layer, geo: THREE.BufferGeometry) => {
  const g = geo.clone()
  g.setAttribute("aC2", m.c2)
  g.setAttribute("aFx", m.fx)
  m.geometry.dispose()
  m.geometry = g
}

export type Body = {
  x: number
  y: number
  z: number
  face: number
  lean: number
  tilt: number
  size: number
  squash: number
  legL: number
  legR: number
  armL: number
  armR: number
  outL: number
  outR: number
  yaw: number
  nod: number
  blink: number
  talk: number
  bend: number
  box: number
  dim: number
}
export class People {
  group = new THREE.Group()
  legs: Layer
  arms: Layer
  shirts: Layer
  coats: Layer
  heads: Layer
  eyes: Layer
  mouths: Layer
  specs: Layer
  tags: Layer
  straps: Layer
  boxes: Layer
  hairs: Layer[]
  hairOf: number[]
  wear: { body: number; specs: number; tag: number }[]
  style: { coat: boolean; hair: number; specs: boolean; tag: boolean; wide: number; tall: number }[]
  private carried = 0
  private last = 0
  private lastOf: Map<Layer, number>
  constructor(
    public n: number,
    rnd: () => number,
    tidy = false,
  ) {
    const g = kit(0)
    const pick = [0, 0, 0, 1, 2, 3, 3, 4, 5, 6, 7, 8, 0, 2, 4, 1]
    this.style = Array.from({ length: n }, () => ({
      coat: rnd() < 0.24,
      hair: pick[Math.floor(rnd() * pick.length)],
      specs: rnd() < 0.24,
      tag: rnd() < 0.4,
      wide: 0.92 + rnd() * 0.26,
      tall: 0.92 + rnd() * 0.15,
    }))
    if (tidy) {
      this.style.forEach((s) => {
        s.tag = false
        s.specs = false
      })
    }
    let nc = 0
    let ns = 0
    let np = 0
    let nt = 0
    this.wear = this.style.map((s) => ({
      body: s.coat ? nc++ : ns++,
      specs: s.specs ? np++ : -1,
      tag: s.tag ? nt++ : -1,
    }))
    const sh = (x: THREE.BufferGeometry) => (tidy ? false : x) // nobody sees the shadows of the tiny people on the globe
    this.legs = layer(g.leg, n * 2, sh(low.leg))
    this.arms = layer(g.arm, n * 2, sh(low.arm))
    this.shirts = layer(g.shirt, ns || 1, sh(low.shirt))
    this.coats = layer(g.coat, nc || 1, sh(low.coat))
    this.heads = layer(g.head, n, sh(low.head))
    this.eyes = layer(g.eyes, n, false)
    this.mouths = layer(g.mouth, n, false)
    this.specs = layer(g.specs, np || 1, false)
    this.tags = layer(tag, nt || 1, false)
    this.straps = layer(strap, nt || 1, false)
    this.boxes = layer(box, tidy ? 1 : 40, !tidy)
    const card = new THREE.Color("#d99a5b")
    for (let i = 0; i < this.boxes.instanceMatrix.count; i++) {
      this.boxes.setColorAt(i, card)
      this.boxes.c2.setXYZ(i, 0.03, 0.42, 0.17)
    }
    this.hairOf = Array(n).fill(0)
    this.hairs = g.hair.map((x, h) => {
      let k = 0
      this.style.forEach((s, i) => {
        if (s.hair === h) this.hairOf[i] = k++
      })
      return layer(x, Math.max(k, 1), sh(x))
    })
    this.lastOf = new Map(
      [this.shirts, this.coats, this.specs, this.tags, this.straps, ...this.hairs].map((l) => [l, 0]),
    )
    this.group.add(
      this.legs,
      this.arms,
      this.shirts,
      this.coats,
      this.heads,
      this.eyes,
      this.mouths,
      this.specs,
      this.tags,
      this.straps,
      this.boxes,
      ...this.hairs,
    )
  }
  // Swaps in rounder or rougher body parts. The colours stay where they are.
  detail(k: number) {
    const g = kit(k)
    swap(this.legs, g.leg)
    swap(this.arms, g.arm)
    swap(this.shirts, g.shirt)
    swap(this.coats, g.coat)
    swap(this.heads, g.head)
    swap(this.eyes, g.eyes)
    swap(this.mouths, g.mouth)
    swap(this.specs, g.specs)
    this.hairs.forEach((l, i) => swap(l, g.hair[i]))
  }
  paint(
    i: number,
    c: {
      shirt: THREE.Color
      under: THREE.Color
      pants: THREE.Color
      shoes: THREE.Color
      skin: THREE.Color
      hair: THREE.Color
      stripes: number
      bare: boolean
    },
  ) {
    const st = this.style[i]
    const b = st.coat ? this.coats : this.shirts
    for (const k of [i * 2, i * 2 + 1]) {
      this.legs.setColorAt(k, c.pants)
      this.legs.c2.setXYZ(k, c.shoes.r, c.shoes.g, c.shoes.b)
      this.arms.setColorAt(k, c.shirt)
      this.arms.c2.setXYZ(k, c.skin.r, c.skin.g, c.skin.b)
      this.arms.fx.setX(k, c.bare ? -0.13 : -0.4)
    }
    const w = this.wear[i].body
    b.setColorAt(w, c.shirt)
    b.c2.setXYZ(w, c.under.r, c.under.g, c.under.b)
    b.fx.setY(w, c.stripes)
    this.heads.setColorAt(i, c.skin)
    const h = this.hairs[st.hair]
    const k = this.hairOf[i]
    h.setColorAt(k, c.hair)
    h.c2.setXYZ(k, c.under.r, c.under.g, c.under.b)
  }
  painted() {
    for (const l of [this.legs, this.arms, this.shirts, this.coats, this.heads, ...this.hairs]) {
      l.instanceColor!.needsUpdate = true
      l.c2.needsUpdate = true
      l.fx.needsUpdate = true
    }
  }
  private R = new THREE.Matrix4()
  private T = new THREE.Matrix4()
  private H = new THREE.Matrix4()
  private M = new THREE.Matrix4()
  private q = new THREE.Quaternion()
  private e = new THREE.Euler()
  private v = new THREE.Vector3()
  private s = new THREE.Vector3()
  private mk(
    out: THREE.Matrix4,
    x: number,
    y: number,
    z: number,
    rx: number,
    ry: number,
    rz: number,
    sx = 1,
    sy = sx,
    sz = sx,
    order: THREE.EulerOrder = "YXZ",
  ) {
    this.e.set(rx, ry, rz, order)
    return out.compose(this.v.set(x, y, z), this.q.setFromEuler(this.e), this.s.set(sx, sy, sz))
  }
  pose(i: number, b: Body, root?: THREE.Matrix4) {
    const { R, T, H, M } = this
    const st = this.style[i]
    const we = this.wear[i]
    if (b.size < 0.02) {
      this.hide(i)
      return
    }
    // People at the end of the list are often off stage, so remember where the last one in use sits.
    const seen = (l: Layer, k: number) => {
      if (k >= this.lastOf.get(l)!) this.lastOf.set(l, k + 1)
    }
    if (i >= this.last) this.last = i + 1
    seen(st.coat ? this.coats : this.shirts, we.body)
    seen(this.hairs[st.hair], this.hairOf[i])
    if (we.specs >= 0) seen(this.specs, we.specs)
    if (we.tag >= 0) {
      seen(this.tags, we.tag)
      seen(this.straps, we.tag)
    }
    const w = b.size * (1 + (1 - b.squash) * 0.6)
    this.mk(R, b.x, b.y, b.z, b.lean, b.face, b.tilt, w, b.size * st.tall * b.squash, w)
    if (root) R.premultiply(root)
    this.legs.setMatrixAt(i * 2, M.multiplyMatrices(R, this.mk(T, -0.095, HIP, 0, b.legL, 0, 0)))
    this.legs.setMatrixAt(i * 2 + 1, M.multiplyMatrices(R, this.mk(T, 0.095, HIP, 0, b.legR, 0, 0)))
    const torso = H.multiplyMatrices(R, this.mk(T, 0, HIP - 0.02, 0, b.bend, 0, 0))
    const on = st.coat ? this.coats : this.shirts
    on.setMatrixAt(we.body, M.multiplyMatrices(torso, this.mk(T, 0, 0, 0, 0, 0, 0, st.wide, 1, st.wide)))
    if (we.tag >= 0) {
      this.tags.setMatrixAt(we.tag, M)
      this.straps.setMatrixAt(we.tag, M)
    }
    const sh = 0.218 * st.wide + 0.02
    this.arms.setMatrixAt(
      i * 2,
      M.multiplyMatrices(torso, this.mk(T, -sh, SHOULDER, 0, b.armL, 0, -b.outL, 1, 1, 1, "ZXY")),
    )
    this.arms.setMatrixAt(
      i * 2 + 1,
      M.multiplyMatrices(torso, this.mk(T, sh, SHOULDER, 0, b.armR, 0, b.outR, 1, 1, 1, "ZXY")),
    )
    if (b.box > 0.02 && this.carried < this.boxes.instanceMatrix.count) {
      this.boxes.setMatrixAt(this.carried++, M.multiplyMatrices(torso, this.mk(T, 0, 0.24, 0.42, -b.bend, 0, 0, b.box)))
    }
    H.multiply(this.mk(T, 0, NECK - 0.02, 0, b.nod, b.yaw, 0, 1.12))
    this.heads.setMatrixAt(i, H)
    this.hairs[st.hair].setMatrixAt(this.hairOf[i], H)
    if (we.specs >= 0) this.specs.setMatrixAt(we.specs, H)
    this.eyes.setMatrixAt(i, M.multiplyMatrices(H, this.mk(T, 0, HY + 0.02, 0, 0, 0, 0, 1, b.blink, 1)))
    this.mouths.setMatrixAt(
      i,
      M.multiplyMatrices(H, this.mk(T, 0, HY - 0.072, 0.152, 0.25, 0, 0, 1, 0.75 + b.talk * 1.5, 1)),
    )
  }
  hide(i: number) {
    const we = this.wear[i]
    const st = this.style[i]
    ;(st.coat ? this.coats : this.shirts).setMatrixAt(we.body, ZERO)
    if (we.specs >= 0) this.specs.setMatrixAt(we.specs, ZERO)
    if (we.tag >= 0) {
      this.tags.setMatrixAt(we.tag, ZERO)
      this.straps.setMatrixAt(we.tag, ZERO)
    }
    for (const l of [this.heads, this.eyes, this.mouths]) l.setMatrixAt(i, ZERO)
    for (const l of [this.legs, this.arms]) {
      l.setMatrixAt(i * 2, ZERO)
      l.setMatrixAt(i * 2 + 1, ZERO)
    }
    this.hairs[this.style[i].hair].setMatrixAt(this.hairOf[i], ZERO)
  }
  posed() {
    this.boxes.count = this.carried
    this.legs.count = this.arms.count = this.last * 2
    this.heads.count = this.eyes.count = this.mouths.count = this.last
    this.lastOf.forEach((n, l) => {
      l.count = n
      this.lastOf.set(l, 0)
    })
    this.carried = this.last = 0
    for (const l of [
      this.legs,
      this.arms,
      this.shirts,
      this.coats,
      this.heads,
      this.eyes,
      this.mouths,
      this.specs,
      this.tags,
      this.straps,
      this.boxes,
      ...this.hairs,
    ]) {
      l.instanceMatrix.needsUpdate = l.count > 0
    }
  }
}
