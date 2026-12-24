import * as THREE from "three"
import { env, floorMat } from "./poster"
import { Crowd, type Agent } from "./crowd"
import { calm, phone } from "../state"

// A camera shot: look at a point from an angle, and fit a box of the world into a part of the screen.
export type Shot = {
  at: [number, number, number]
  az?: number
  el: number
  w: number
  h: number
  box: [number, number, number, number]
  fov?: number
}
export type Scene = {
  id: string
  floor: string
  ink: "dark" | "light"
  group?: THREE.Group
  push?: number
  night?: number
  unit?: boolean
  enter?: () => void
  leave?: () => void
  shot: (s: Stage) => Shot
  direct: (a: Agent, seat: number, s: Stage) => void
  tick?: (dt: number, s: Stage, on: number) => void
  sun?: (s: Stage) => [number, number, number]
  tap?: (a: Agent | null, p: THREE.Vector3 | null, s: Stage) => boolean | void
  down?: (p: Ptr, s: Stage) => boolean | void
  drag?: (p: Ptr, s: Stage) => void
  up?: (p: Ptr, s: Stage) => void
  hold?: boolean
  /** Two fingers: how much further apart they are than a moment ago, and where their middle is and went. */
  pinch?: (by: number, p: { x: number; y: number; dx: number; dy: number }, s: Stage) => void
  /** Whether one finger on the scene's own thing moves that thing up and down too, instead of the page. */
  grips?: () => boolean
  hover?: (a: Agent | null, p: Ptr, s: Stage) => string | void
}
export type Ptr = {
  x: number
  y: number
  dx: number
  dy: number
  ray: THREE.Ray
  ground: THREE.Vector3 | null
  mouse: boolean
}
// w and h are the size of the label, kept up to date by whoever made it, so that placing it never has to measure the page.
export type Pin = {
  el: HTMLElement
  at: (s: Stage) => THREE.Vector3 | null
  clamp?: number
  w: number
  h: number
  was?: string
}

// Four ways to draw the same thing, roughest first: sharpness on a desktop and on a phone, how round people are, and frames a second.
// The page starts on the one that suits the machine and steps down when frames take too long.
const LEVELS = [
  { dpr: 0.8, phone: 1, detail: 0, fps: 30 },
  { dpr: 1, phone: 1.25, detail: 0, fps: 60 },
  { dpr: 1.4, phone: 1.6, detail: 1, fps: 60 },
  { dpr: 1.75, phone: 2, detail: 2, fps: 60 },
]

const V = new THREE.Vector3()
const SHADE: Record<string, [string, string]> = {
  "#ff4f2e": ["#c9809c", "#c4707a"],
  "#ffa9cd": ["#c78fb4", "#d98bb0"],
  "#2b4bf2": ["#9c93e6", "#8f86cf"],
  "#120c26": ["#8d86d8", "#7f7ac0"],
}
const damp = THREE.MathUtils.damp
const nameOf = (g: WebGL2RenderingContext) =>
  String(g.getParameter(g.getExtension("WEBGL_debug_renderer_info")?.UNMASKED_RENDERER_WEBGL ?? g.RENDERER))

export class Stage {
  gl: THREE.WebGLRenderer
  world = new THREE.Scene()
  cam = new THREE.PerspectiveCamera(28, 1, 1, 500)
  crowd = new Crowd()
  W = 1
  H = 1
  mob = false
  rem = 16
  edge = 66
  private unit = 0
  calm = false
  time = 0
  t0 = 0
  scene!: Scene
  scenes: Scene[] = []
  on = new Map<Scene, number>()
  progress = 0
  pins = new Set<Pin>()
  private rush = 0 // how fast the pointer has been going, 0 to 1
  floor = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), floorMat)
  private cur: number[] | null = null
  private frame: ((s: Stage) => Shot) | null = null // a picture brings its own
  private raf = 0
  private last = 0
  private log: number[] = []
  private bad = 0
  private ptr: Ptr | null = null
  private pressed: {
    x: number
    y: number
    t: number
    a: Agent | null
    own: boolean
    id: number
    moved: boolean
  } | null = null
  private fingers = new Map<number, { x: number; y: number }>()
  private pinching = false
  private sun = new THREE.Vector3(300, 420, 160)
  hot: Agent | null = null
  snap = false
  onSay: (a: Agent) => void = () => {}
  onScrub: (d: number) => void = () => {}
  since = 0
  aim: THREE.Vector3 | null = null
  lastRay: THREE.Ray | null = null
  lastTap = { x: 0, y: 0, mouse: true }
  level = 3
  still = false
  busy = 0 // still: only draw while something is happening. busy: when that last was.
  constructor(public canvas: HTMLCanvasElement) {
    // Without a graphics card everything is drawn by the processor, and then smooth edges cost too much.
    const want = { stencil: true, antialias: true, powerPreference: "high-performance" as const }
    let context = canvas.getContext("webgl2", { ...want, failIfMajorPerformanceCaveat: true })
    const name = context ? nameOf(context) : ""
    const card = !!context && !/swiftshader|llvmpipe|softpipe|basic render|software/i.test(name)
    if (!card) {
      if (context) {
        const c = canvas.cloneNode() as HTMLCanvasElement
        canvas.replaceWith(c)
        this.canvas = canvas = c
      }
      context = canvas.getContext("webgl2", { ...want, antialias: false })
    }
    if (!context) throw new Error("no 3D here")
    this.gl = new THREE.WebGLRenderer({ canvas, context, stencil: true })
    const cores = navigator.hardwareConcurrency || 4
    const memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 6
    this.level = !card
      ? 0
      : /apple/i.test(name)
        ? 3
        : phone.matches
          ? cores <= 4 || memory <= 3
            ? 1
            : cores < 8 || memory < 8
              ? 2
              : 3
          : cores <= 2 || memory <= 2
            ? 1
            : cores <= 4 || memory <= 4
              ? 2
              : 3
    this.crowd.people.detail(LEVELS[this.level].detail)
    this.gl.toneMapping = THREE.NoToneMapping
    this.gl.setClearColor("#ff4f2e")
    this.floor.rotation.x = -Math.PI / 2
    this.floor.renderOrder = -1
    this.world.add(this.floor, this.crowd.people.group)
    this.resize()
    this.listen()
  }
  add(s: Scene) {
    this.scenes.push(s)
    this.on.set(s, 0)
    if (s.group) {
      s.group.visible = false
      this.world.add(s.group)
    }
  }
  go(id: string) {
    const s = this.scenes.find((x) => x.id === id)
    if (!s || s === this.scene) return
    this.scene?.leave?.()
    this.pinching = false
    this.scene = s
    this.since = 0
    this.crowd.dress(s.floor)
    s.enter?.()
    this.crowd.all.forEach((a) => {
      a.still = false
      a.look = 0
      a.tf = null
      a.pose = "idle"
      a.fast = 0.8 + a.seed * 0.5
      a.ty = 0
    })
    this.release()
  }
  resize() {
    const W = innerWidth
    const H = innerHeight
    const small = W === this.W && Math.abs(H - this.H) < 90
    this.W = W
    this.H = H
    this.mob = phone.matches
    this.rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
    this.edge = Math.round(this.rem * (this.mob ? 3.6 : 4.1))
    // Phone address bars come and go all the time, so the camera glides through small changes and only jumps on big ones.
    if (!small) {
      this.sharp()
      this.cur = null
    }
    this.gl.setSize(W, H, false)
    if (small && this.scene) this.draw()
  }
  // Turns a shot into plain numbers that can be eased.
  private solve(s: Shot) {
    const fov = s.fov ?? 26
    const t = Math.tan((fov * Math.PI) / 360)
    const [x0, y0, x1, yb] = s.box
    const y1 = Math.min(yb, 1 - (this.edge + 6) / this.H)
    const asp = this.W / this.H
    const dist = Math.max(s.h / (2 * t * (y1 - y0)), s.w / (2 * t * asp * (x1 - x0)))
    return [...s.at, s.az ?? 0, s.el, Math.log(dist), fov, 0.5 - (x0 + x1) / 2, 0.5 - (y0 + y1) / 2]
  }
  private sharp() {
    const l = LEVELS[this.level]
    this.gl.setPixelRatio(Math.min(devicePixelRatio || 1, this.mob ? l.phone : l.dpr))
  }
  start() {
    this.t0 = this.busy = performance.now()
    const f = (n: number) => {
      this.raf = requestAnimationFrame(f)
      // People standing around look the same at 30 frames a second, and it saves the battery.
      const gap = n - this.last
      const resting = n - this.busy > 4000
      if (gap < 1000 / (resting ? 30 : LEVELS[this.level].fps) - 6 || (this.still && n - this.busy > 1400)) return
      this.last = n
      if (resting) this.log.length = 0
      else this.pace(gap)
      // A slow machine takes several steps per frame, so everyone still gets where they are going on time.
      let t = Math.min(0.3, gap / 1000 || 0.016)
      while (t > 0.07) {
        this.step(0.06, false)
        t -= 0.06
      }
      this.step(t)
      this.draw()
    }
    this.raf = requestAnimationFrame(f)
  }
  stop() {
    cancelAnimationFrame(this.raf)
  }
  // Hands a scene's shaders and pictures to the graphics card ahead of time, so that arriving there does not hiccup.
  warm(s: Scene) {
    if (!s.group) return
    const seen = s.group.visible
    s.group.visible = true
    this.gl.compile(s.group, this.cam, this.world)
    s.group.visible = seen
    s.group.traverse((o) => {
      const m = (o as THREE.Mesh).material as (THREE.ShaderMaterial & { map?: THREE.Texture }) | undefined
      for (const t of [m?.map, ...Object.values(m?.uniforms ?? {}).map((u) => u.value)]) {
        if (t?.isTexture) this.gl.initTexture(t)
      }
    })
  }
  private pace(gap: number) {
    // Loading, changing scene and coming back to the tab all cost a few slow frames that say nothing about the machine.
    if (gap > 1000 || document.hidden || this.since < 0.4 || this.last - this.t0 < 2000) {
      this.log.length = 0
      return
    }
    this.log.push(gap)
    if (this.log.length < 12 || this.log.reduce((a, b) => a + b) < 700) return
    const mid = this.log.sort((a, b) => a - b)[this.log.length >> 1]
    this.log.length = 0
    // With nothing left to leave out, a machine that stays slow gets a crowd that only moves when something happens.
    if (!this.level) {
      this.bad = Math.max(-1, Math.min(3, this.bad + (mid > 66 ? 1 : -1)))
      if (this.bad === 3 || this.bad < 0) {
        this.still = this.bad === 3
        this.calm = calm || this.still
      }
      return
    }
    if (mid < 26) return
    this.draws(Math.max(0, this.level - (mid > 55 ? 2 : 1)))
  }
  // Switch to another way of drawing.
  draws(level: number) {
    const was = LEVELS[this.level].detail
    const now = LEVELS[level].detail
    this.level = level
    if (now !== was) this.crowd.people.detail(now)
    this.sharp()
    this.gl.setSize(this.W, this.H, false)
  }
  step(dt: number, shown = true) {
    this.time += dt
    this.since += dt
    const s = this.scene
    const c = this.crowd
    for (const a of c.all) if (!a.held) s.direct(a, c.seat(a.i), this)
    const g = this.ptr?.ground
    c.pointer.on = !!g && !!this.ptr?.mouse
    if (g) {
      c.pointer.x = g.x
      c.pointer.z = g.z
    }
    this.rush = damp(this.rush, 0, 2.6, dt)
    c.pointer.push = (s.push ?? 0) * this.rush
    c.eye.copy(this.cam.position)
    if (this.calm) {
      for (const a of c.all) {
        if (!a.held && !a.air) {
          a.x = a.tx
          a.z = a.tz
          a.y = a.ty
        }
      }
    }
    c.step(dt)
    for (const x of this.scenes) {
      const v = this.on.get(x)!
      const w = damp(v, x === s ? 1 : 0, this.calm ? 60 : 5, dt)
      this.on.set(x, w)
      if (x.group) x.group.visible = w > 0.01
      if (w > 0.005 || x === s) x.tick?.(dt, this, w)
    }
    // Camera.
    const to = this.solve((this.frame ?? s.shot)(this))
    if (!this.cur || this.snap || this.calm) {
      this.cur = to
      this.snap = false
    }
    const k = 2.6
    this.cur = this.cur.map((v, i) => damp(v, to[i], k, dt))
    const [x, y, z, az, el, ld, fov, ox, oy] = this.cur
    const d = Math.exp(ld)
    this.cam.fov = fov
    this.cam.aspect = this.W / this.H
    this.cam.position.set(
      x + Math.sin(az) * Math.cos(el) * d,
      y + Math.sin(el) * d,
      z + Math.cos(az) * Math.cos(el) * d,
    )
    this.cam.up.set(-Math.sin(az), 0.0001 + Math.cos(el), -Math.cos(az))
    this.cam.lookAt(x, y, z)
    this.cam.near = Math.max(0.5, d * 0.08)
    this.cam.far = d + 400
    this.cam.setViewOffset(this.W, this.H, ox * this.W, oy * this.H, this.W, this.H)
    this.cam.updateMatrixWorld()
    // Labels that sit side by side on the page need to know how big a step in the world is on screen.
    const u = Math.round(this.H / (2 * d * Math.tan((fov * Math.PI) / 360)))
    if (s.unit && u !== this.unit) {
      this.unit = u
      document.documentElement.style.setProperty("--u", String(u))
    }
    // Light.
    const L = s.sun?.(this) ?? [320, 420, 150]
    const q = s.night || this.calm ? 1 : 1 - Math.exp(-dt * 3.2)
    this.sun.lerp(V.set(...L), s.night && this.since < 1 ? 1 - Math.exp(-dt * 6) : q)
    env.uLight.value.copy(this.sun)
    env.uNight.value = damp(env.uNight.value, s.night ?? 0, 4, dt)
    const fl = 1 - Math.exp(-dt * 4.5)
    const [shade, cast] = SHADE[s.floor]
    env.uFloor.value.lerp(tmp.set(s.floor), fl)
    env.uShade.value.lerp(tmp.set(shade), fl)
    env.uCast.value.lerp(tmp.set(cast), fl)
    this.gl.setClearColor(env.uFloor.value)
    if (shown) for (const p of this.pins) this.place(p)
  }
  // The stage stops short of the bottom, which leaves a clear strip of floor for the way through the page.
  draw() {
    const g = this.gl
    const edge = this.edge
    g.autoClear = false
    g.setScissorTest(false)
    g.clear()
    g.setScissor(0, edge, this.W, this.H - edge)
    g.setScissorTest(true)
    g.render(this.world, this.cam)
  }
  // Runs the crowd forward without drawing, for tests and for the first frame.
  run(sec: number) {
    for (let t = 0; t < sec; t += 1 / 40) this.step(1 / 40)
    this.draw()
  }
  // Takes a picture of a scene as it looks once everyone has arrived, twice as sharp as asked for so edges come out
  // smooth. It all happens between two frames: whoever is watching sees nothing move.
  photo<T>(id: string, W: number, H: number, shot: (s: Stage) => Shot, use: (picture: HTMLCanvasElement) => T): T {
    const scene = this.scenes.find((x) => x.id === id)!
    const c = this.crowd
    const own = { ...this }
    const on = new Map(this.on)
    const light = this.sun.clone()
    const night = env.uNight.value
    const colors = [env.uFloor, env.uShade, env.uCast].map((u) => u.value.clone())
    const crowd = c.keep()
    const extra = this.world.children.filter(
      (o) => o !== this.floor && o !== c.people.group && !this.scenes.some((x) => x.group === o),
    )
    const seen = extra.map((o) => o.visible)
    const step = Stage.prototype.step
    try {
      Object.assign(this, { W, H, mob: true, edge: 0, calm: true, ptr: null, rush: 0, scene, frame: shot })
      for (const x of this.scenes) this.on.set(x, x === scene ? 1 : 0)
      for (const o of extra) o.visible = false
      c.dress(scene.floor)
      c.gather()
      // A whole second at a time is enough for every pose, colour and light to settle.
      for (let i = 0; i < 5; i++) step.call(this, 1, false)
      this.gl.setPixelRatio(2)
      this.gl.setSize(W, H, false)
      this.draw()
      return use(this.canvas)
    } finally {
      Object.assign(this, own)
      this.on = on
      this.sun.copy(light)
      env.uNight.value = night
      ;[env.uFloor, env.uShade, env.uCast].forEach((u, i) => u.value.copy(colors[i]))
      extra.forEach((o, i) => (o.visible = seen[i]))
      c.restore(crowd)
      this.sharp()
      this.gl.setSize(this.W, this.H, false)
      step.call(this, 0)
      this.draw()
    }
  }
  project(v: THREE.Vector3) {
    V.copy(v).project(this.cam)
    return { x: (V.x * 0.5 + 0.5) * this.W, y: (-V.y * 0.5 + 0.5) * this.H, ok: V.z < 1 }
  }
  private place(p: Pin) {
    const v = p.at(this)
    const q = v && this.project(v)
    const show = q?.ok ? "visible" : "hidden"
    if (p.el.style.visibility !== show) p.el.style.visibility = show
    if (!q?.ok) return
    let x = q.x
    let y = q.y
    if (p.clamp) {
      const w = p.w / 2 + p.clamp
      x = Math.max(w, Math.min(this.W - w, x))
      y = Math.max(p.h + 8, y)
    }
    const to = `translate3d(${Math.round(x * 2) / 2}px,${Math.round(y * 2) / 2}px,0)`
    if (to !== p.was) {
      p.was = to
      p.el.style.transform = to
      if (p.clamp) p.el.style.setProperty("--tail", `${Math.round(q.x - x)}px`)
    }
  }
  // Who is under the pointer?
  under(x: number, y: number, slack = 1) {
    let best: Agent | null = null
    let bd = 1e9
    for (const a of this.crowd.all) {
      if (a.size < 0.5) continue
      const q = this.project(P.set(a.x, a.y + 0.9, a.z))
      const r = this.project(P.set(a.x, a.y + 1.8, a.z))
      const side = this.project(P.set(a.x + Math.cos(this.cur![3]), a.y + 0.9, a.z - Math.sin(this.cur![3])))
      const h = Math.max(Math.hypot(r.x - q.x, r.y - q.y), Math.hypot(side.x - q.x, side.y - q.y) * 0.4)
      const w = Math.hypot(side.x - q.x, side.y - q.y) * 0.42 * slack
      const dx = Math.abs(x - q.x)
      const dy = Math.abs(y - q.y)
      if (dx < w && dy < h * 1.05) {
        const d = P.distanceTo(this.cam.position)
        if (d < bd) {
          bd = d
          best = a
        }
      }
    }
    return best
  }
  /** The line from the camera through a point on the screen. */
  rayAt(x: number, y: number) {
    const r = new THREE.Raycaster()
    r.setFromCamera(new THREE.Vector2((x / this.W) * 2 - 1, -(y / this.H) * 2 + 1), this.cam)
    return r.ray
  }
  private read(e: PointerEvent): Ptr {
    const x = e.clientX
    const y = e.clientY
    const ray = this.rayAt(x, y)
    const g = ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3())
    return {
      x,
      y,
      dx: this.ptr ? x - this.ptr.x : 0,
      dy: this.ptr ? y - this.ptr.y : 0,
      ray,
      ground: g,
      mouse: e.pointerType === "mouse",
    }
  }
  wake() {
    this.busy = performance.now()
  }
  private release() {
    const g = this.crowd.grab
    if (g) {
      g.a.held = false
      g.a.air = true
      const v = Math.hypot(g.a.vx, g.a.vz)
      const k = v > 9 ? 9 / v : 1
      g.a.vx *= k
      g.a.vz *= k
      g.a.vy = Math.min(6, Math.max(-4, g.a.vy))
      this.crowd.grab = null
    }
  }
  // Moves one of two fingers and tells the scene what the pair did. False when there is no pair.
  private spread(e: PointerEvent) {
    const f = this.fingers.get(e.pointerId)
    if (!f || !this.pinching) {
      if (f) Object.assign(f, { x: e.clientX, y: e.clientY })
      return false
    }
    const pair = () => {
      const [a, b] = [...this.fingers.values()]
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(24, Math.hypot(a.x - b.x, a.y - b.y)) }
    }
    const was = pair()
    Object.assign(f, { x: e.clientX, y: e.clientY })
    const now = pair()
    this.scene.pinch!(now.d / was.d, { x: now.x, y: now.y, dx: now.x - was.x, dy: now.y - was.y }, this)
    return true
  }
  private listen() {
    const el = this.canvas
    const wake = () => this.wake()
    for (const e of ["pointermove", "pointerdown", "touchmove", "wheel", "scroll", "keydown", "resize"]) {
      addEventListener(e, wake, { passive: true, capture: true })
    }
    addEventListener(
      "pointermove",
      (e) => {
        if (this.spread(e)) return
        const d = this.pressed
        // A second finger that nobody asked for would make everything jump between the two.
        if (d && d.id !== e.pointerId) return
        const p = this.read(e)
        this.ptr = p
        if (e.target === el || d) this.aim = p.ground
        else if (p.mouse) this.aim = null
        if (d && d.id === e.pointerId) {
          if (Math.hypot(p.x - d.x, p.y - d.y) > 6) d.moved = true
          if (d.own) this.scene.drag?.(p, this)
          else if (d.a && d.moved && this.scene.hold !== false) {
            if (!d.a.held) {
              d.a.held = true
              d.a.air = false
              this.crowd.grab = { a: d.a, x: d.a.x, y: d.a.y + 0.8, z: d.a.z }
              el.style.cursor = "grabbing"
            }
            const n = new THREE.Vector3()
              .subVectors(this.cam.position, V.set(d.a.tx, 1, d.a.tz))
              .setY(0)
              .normalize()
            const pl =
              this.cur![4] > 0.9
                ? new THREE.Plane(new THREE.Vector3(0, 1, 0), -2.8)
                : new THREE.Plane().setFromNormalAndCoplanarPoint(
                    n,
                    V.set(this.crowd.grab!.a.tx, 1, this.crowd.grab!.a.tz + 0.8),
                  )
            const h = p.ray.intersectPlane(pl, new THREE.Vector3())
            if (h) {
              const g = this.crowd.grab!
              g.x = h.x
              g.y = Math.max(0, h.y - 1.45)
              g.z = h.z
            }
          }
        } else if (e.target === el) {
          this.rush = Math.min(1, this.rush + Math.hypot(p.dx, p.dy) / 260)
          const a = this.under(p.x, p.y)
          this.hot = a
          el.style.cursor = this.scene.hover?.(a, p, this) || (a && this.scene.hold !== false ? "grab" : "")
        }
      },
      { passive: true },
    )
    el.addEventListener("pointerdown", (e) => {
      if (e.button) return
      if (e.pointerType === "touch") {
        // A finger whose end we never heard of can't be on the glass any more when a new first one lands.
        if (e.isPrimary) {
          this.fingers.clear()
          this.pinching = false
        }
        this.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
        if (this.fingers.size > 1) {
          if (this.pressed?.own && this.scene.pinch) this.pinching = true
          return
        }
      }
      const p = this.read(e)
      this.ptr = p
      this.aim = p.ground
      this.lastRay = p.ray
      this.lastTap = { x: p.x, y: p.y, mouse: p.mouse }
      const a = this.under(p.x, p.y, p.mouse ? 1 : 1.5)
      this.pressed = {
        x: p.x,
        y: p.y,
        t: performance.now(),
        a,
        own: !!this.scene.down?.(p, this),
        id: e.pointerId,
        moved: false,
      }
      try {
        el.setPointerCapture(e.pointerId)
      } catch {
        /* synthetic */
      }
    })
    const end = (e: PointerEvent) => {
      this.fingers.delete(e.pointerId)
      if (this.pinching) {
        if (this.fingers.size === 1) {
          // The finger that stays goes on dragging from where it is.
          const [[id, f]] = this.fingers
          this.pinching = false
          this.pressed = { ...this.pressed!, id, moved: true }
          if (this.ptr) this.ptr = { ...this.ptr, x: f.x, y: f.y }
        }
        return
      }
      const d = this.pressed
      if (!d || d.id !== e.pointerId) return
      this.pressed = null
      const p = this.read(e)
      el.style.cursor = ""
      if (this.crowd.grab) this.release()
      if (d.own) this.scene.up?.(p, this)
      if (!d.moved && e.type === "pointerup" && !this.scene.tap?.(d.a, p.ground, this) && d.a) {
        this.crowd.hop(d.a, 4.6)
        this.crowd.do(d.a, "wave", 1.8)
        this.onSay(d.a)
      }
      if (!p.mouse) this.ptr = null
    }
    el.addEventListener("pointerup", end)
    el.addEventListener("pointercancel", end)
    // Tells the browser to leave these fingers to us, or it would scroll or zoom the page.
    const ours = (e: TouchEvent) => {
      const more = e.touches.length > 1 && this.scene.pinch
      if ((more || this.scene.grips?.()) && this.pressed?.own && e.cancelable) e.preventDefault()
    }
    el.addEventListener("touchstart", ours, { passive: false })
    el.addEventListener("touchmove", ours, { passive: false })
    // Two fingers on a trackpad arrive as a wheel with the control key down.
    el.addEventListener(
      "wheel",
      (e) => {
        if (!e.ctrlKey || !this.scene.pinch) return
        e.preventDefault()
        const by = Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.01)
        this.scene.pinch(by, { x: e.clientX, y: e.clientY, dx: 0, dy: 0 }, this)
      },
      { passive: false },
    )
    document.addEventListener("pointerleave", () => {
      this.ptr = null
      this.aim = null
    })
    addEventListener("resize", () => this.resize())
  }
}
const tmp = new THREE.Color()
const P = new THREE.Vector3()
