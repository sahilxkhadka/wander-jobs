import * as THREE from "three"
import { geoContains, geoEquirectangular, geoPath, type GeoProjection } from "d3-geo"
import { feature } from "topojson-client"
import geo from "../data/geo.json"
import { dice, INK } from "./crowd"
import { People, layer, type Body } from "./people"
import { env, shadowOf } from "./poster"
import type { Stage } from "./stage"

type G = {
  topo: any
  list: Record<string, [string, string]>
  pins: Record<string, [number, number, number]>
  tz: Record<string, Record<string, number>>
  where: Record<string, [number, number]>
}
export const EARTH = geo as unknown as G
let made: any[]
const shapes = () => (made ??= (feature(EARTH.topo, EARTH.topo.objects.countries) as any).features)
export const COUNTRY = (id: number) => EARTH.list[id]
// The browser's time zone is a good first guess at where someone is. It never leaves the page.
export const hereId = () => {
  try {
    const [a, ...b] = Intl.DateTimeFormat().resolvedOptions().timeZone.split("/")
    return EARTH.tz[a]?.[b.join("/")] ?? 0
  } catch {
    return 0
  }
}

const RAD = Math.PI / 180
const R = 5.2
const dir = (lon: number, lat: number, v = new THREE.Vector3()) => {
  const p = (lon + 180) * RAD
  const c = Math.cos(lat * RAD)
  return v.set(-Math.cos(p) * c, Math.sin(lat * RAD), Math.sin(p) * c)
}
// The ball never grows. Getting closer spreads the map over it instead, like a magnifying glass, so it stays clear of the
// words and in the crowd's hands. A point at some angle from the front moves to that angle times the zoom.
const spread = (v: THREE.Vector3, by: number) => {
  const away = Math.acos(THREE.MathUtils.clamp(v.z, -1, 1))
  const to = Math.min(Math.PI, away * by)
  const side = Math.sin(away)
  if (by === 1 || side < 1e-6) return v
  const k = Math.sin(to) / side
  return v.set(v.x * k, v.y * k, Math.cos(to))
}
export const CLOSEST = 10
export const LABELS = 16
const SHORT: Record<string, string> = {
  "Hong Kong SAR, China": "Hong Kong",
  "United States of America": "United States",
}
type Label = { name: string; at: THREE.Vector3 }
const body = (): Body => ({
  x: 0,
  y: 0,
  z: 0,
  face: 0,
  lean: 0,
  tilt: 0,
  size: 1,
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
})

export class Globe {
  group = new THREE.Group()
  ball: THREE.Mesh
  lon = 40
  lat = 18
  held = false
  aim: { lon: number; lat: number } | null = null
  hover = 0
  zoom = 1
  zoomTo = 1
  px = 170 // how wide half the ball is on screen
  labels: Label[] = []
  pick = 0
  at: [number, number] = [0, 0]
  minis = new People(56, dice(9), true)
  private names = Object.keys(EARTH.pins)
  private hat = layer(this.minis.hairs[8].geometry, 1)
  private grow = 0
  private mat: THREE.ShaderMaterial
  private b = body()
  private q = new THREE.Quaternion()
  private e = new THREE.Euler()
  private m = new THREE.Matrix4()
  private bodies = this.names.map(() => 0)
  constructor() {
    const mat = (this.mat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: null },
        uIds: { value: null },
        uNear: { value: null },
        uNearIds: { value: null },
        uBox: { value: new THREE.Vector4(0, 0, 0, 0) },
        uZoom: { value: 1 },
        uTurn: { value: new THREE.Matrix3() },
        uMark: { value: new THREE.Vector2(-1, -1) },
        uLight: env.uLight,
        uShade: env.uShade,
        uSea: { value: new THREE.Color("#2b4bf2") },
        uLand: { value: new THREE.Color("#ffffff") },
        uLine: { value: new THREE.Color("#b9c4ff") },
        uPick: { value: new THREE.Color("#ffd11a") },
        uHov: { value: new THREE.Color("#ffd0e3") },
      },
      vertexShader: `varying vec3 vN; varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform sampler2D uMap, uIds, uNear, uNearIds; uniform vec4 uBox; uniform float uZoom; uniform mat3 uTurn; uniform vec2 uMark; uniform vec3 uLight, uShade, uSea, uLand, uLine, uPick, uHov; varying vec3 vN; varying vec3 vW;
      void main(){
        // Undo the magnifying glass, then the turning of the globe, to find the place on the map.
        vec3 o = normalize(vN); float away = acos(clamp(o.z, -1., 1.)), side = max(sin(away), 1e-5);
        if (uZoom > 1.001) o = vec3(o.xy / side * sin(away / uZoom), cos(away / uZoom));
        o = uTurn * o; vec2 vU = vec2(atan(o.z, -o.x) / 6.28318531, asin(clamp(o.y, -1., 1.)) / 3.14159265 + .5);
        // Where the map wraps around, the step between two pixels looks huge. The other way of counting has its jump elsewhere.
        vec2 dx = dFdx(vU), dy = dFdy(vU), f2 = vec2(fract(vU.x), 0.); float fx = dFdx(f2.x), fy = dFdy(f2.x);
        if (abs(fx) < abs(dx.x)) dx.x = fx; if (abs(fy) < abs(dy.x)) dy.x = fy; vU.x = f2.x;
        // Close up there is a sharper map of just this part.
        vec2 nb = vec2(fract(vU.x - uBox.x + .5) - .5, vU.y - uBox.y) / max(uBox.zw, 1e-6) + .5;
        bool near = uBox.z > 0. && all(greaterThan(nb, vec2(.01))) && all(lessThan(nb, vec2(.99)));
        vec4 t = near ? texture2D(uNear, nb) : textureGrad(uMap, vU, dx, dy); float land = smoothstep(.42, .58, t.r), c = max(.25, cos((vU.y - .5) * 3.14159));
        float under = smoothstep(.42, .58, near ? max(texture2D(uNear, nb + vec2(-.0022 / c, .0034) / uZoom / uBox.zw).r, texture2D(uNear, nb + vec2(-.0011 / c, .0017) / uZoom / uBox.zw).r) : max(textureGrad(uMap, vU + vec2(-.0022 / c, .0034) / uZoom, dx, dy).r, textureGrad(uMap, vU + vec2(-.0011 / c, .0017) / uZoom, dx, dy).r));
        vec2 g = abs(fract(vU * vec2(24., 12.) - .5) - .5) / ((abs(dx) + abs(dy)) * vec2(24., 12.)); float grid = 1. - smoothstep(.4, 1.3, min(g.x, g.y));
        vec3 sea = mix(uSea, uSea * 1.5 + .03, grid * .5); sea = mix(sea, uSea * .42, under);
        float id = floor((near ? texture2D(uNearIds, nb).r : textureLod(uIds, vU, 0.).r) * 255. + .5);
        vec3 l = mix(uLand, uHov, step(abs(id - uMark.y), .5)); l = mix(l, uPick, step(abs(id - uMark.x), .5)); l = mix(l, uLine, smoothstep(.2, .8, t.b));
        vec3 col = mix(sea, l, land); float d = dot(normalize(vN), normalize(uLight - vW)), a = fwidth(d) + .012;
        col *= mix(uShade * .95, vec3(1.), smoothstep(-a, a, d - .12)); gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
      }`,
    }))
    this.ball = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 40), mat)
    shadowOf(this.ball, new THREE.SphereGeometry(R, 28, 18))
    this.group.add(this.ball, this.minis.group, this.hat)
    const C = (h: string) => new THREE.Color(h)
    const r = dice(4)
    const skins = ["#ffdcc4", "#f4bd95", "#dc9a6c", "#b87346", "#8c5130", "#633a24"]
    const hair = [INK, "#2f1a18", "#56301f", "#8b4a26", "#c9c2d1"]
    for (let i = 0; i < 56; i++) {
      this.minis.paint(i, {
        shirt: C(i === 55 ? "#ffd11a" : ["#ff4f2e", INK, "#8b1238", "#ff4f2e"][i % 4]),
        under: C("#fff"),
        pants: C(INK),
        shoes: C(i % 2 ? "#ffffff" : INK),
        skin: C(skins[Math.floor(r() * 6)]),
        hair: C(hair[Math.floor(r() * 5)]),
        stripes: 0,
        bare: r() < 0.4,
      })
    }
    this.minis.painted()
    this.hat.setColorAt(0, C("#ffd11a"))
    this.hat.c2.setXYZ(0, 1, 1, 1)
  }
  // Painting the map takes a moment, so it happens in three goes while the page is quiet, or at once if someone gets here first.
  ready(W: number) {
    const u = this.mat.uniforms
    if (!made) shapes()
    else if (!u.uMap.value) u.uMap.value = this.paint(W, false)
    else if (!u.uIds.value) u.uIds.value = this.paint(2048, true)
    else return true
    return false
  }
  // Both maps are painted once: land with its borders, and a second one where the shade of red is the country's place in the list.
  private paint(W: number, ids: boolean) {
    const c = document.createElement("canvas")
    c.width = W
    c.height = W / 2
    const flat = geoEquirectangular()
      .scale(W / (Math.PI * 2))
      .translate([W / 2, W / 4])
      .precision(0.2)
    this.draw(c, flat, ids, W / 2600)
    const t = new THREE.CanvasTexture(c)
    t.wrapS = THREE.RepeatWrapping
    if (ids) {
      t.minFilter = t.magFilter = THREE.NearestFilter
      t.generateMipmaps = false
    } else t.anisotropy = 8
    return t
  }
  private draw(c: HTMLCanvasElement, flat: GeoProjection, ids: boolean, line: number) {
    const g = c.getContext("2d")!
    const [W, H] = [c.width, c.height]
    const p = geoPath(flat, g)
    g.fillStyle = "#000"
    g.fillRect(0, 0, W, H)
    g.lineJoin = "round"
    g.lineWidth = line
    g.strokeStyle = "rgb(255,0,255)"
    shapes().forEach((f, i) => {
      if (+f.id === 10) return
      g.beginPath()
      p(f)
      g.fillStyle = ids ? `rgb(${i + 1},0,0)` : "rgb(255,0,0)"
      g.fill()
      if (!ids) g.stroke()
    })
  }
  private close: { lon: number; lat: number; zoom: number } | null = null
  private quiet = 0
  /** Paints a sharper map of the part in front, once the globe has come to rest. small: fewer pixels for slow machines. */
  private sharpen(small: boolean) {
    const u = this.mat.uniforms
    const H = small ? 640 : 1152
    const W = H * 1.75
    const tall = Math.min(170, 230 / this.zoom)
    const wide = tall * 1.75
    if (wide > 330) return
    if (!u.uNear.value || u.uNear.value.image.height !== H) {
      for (const k of ["uNear", "uNearIds"]) {
        const c = document.createElement("canvas")
        c.width = W
        c.height = H
        u[k].value?.dispose()
        const t = (u[k].value = new THREE.CanvasTexture(c))
        t.generateMipmaps = false
        t.minFilter = t.magFilter = k === "uNear" ? THREE.LinearFilter : THREE.NearestFilter
      }
    }
    const lat = THREE.MathUtils.clamp(this.lat, tall / 2 - 90, 90 - tall / 2)
    const flat = geoEquirectangular()
      .scale(H / (tall * RAD))
      .rotate([-this.lon, 0])
      .translate([W / 2, H / 2 + (lat / tall) * H])
      .clipExtent([
        [-9, -9],
        [W + 9, H + 9],
      ])
      .precision(0.2)
    this.draw(u.uNear.value.image, flat, false, H / 420)
    this.draw(u.uNearIds.value.image, flat, true, 0)
    u.uNear.value.needsUpdate = u.uNearIds.value.needsUpdate = true
    u.uBox.value.set((this.lon + 180) / 360, lat / 180 + 0.5, wide / 360, tall / 180)
    this.close = { lon: this.lon, lat: this.lat, zoom: this.zoom }
  }
  private mark(id: number) {
    return id ? shapes().findIndex((f) => +f.id === id) + 1 || -1 : -1
  }
  turn(dx: number, dy: number) {
    this.lon -= dx / RAD / Math.max(0.35, Math.cos(this.lat * RAD))
    const more = Math.min(18, (this.zoom - 1) * 8)
    this.lat = THREE.MathUtils.clamp(this.lat + dy / RAD, -55 - more, 62 + more)
  }
  /** Moves the map as far as a finger went, however close it is. */
  pull(dx: number, dy: number) {
    this.turn(dx / this.px / this.zoom, dy / this.px / this.zoom)
  }
  /** Gets closer or further at once. What is at (x, y), in pixels from the middle of the ball, stays there. */
  scale(by: number, x = 0, y = 0) {
    const was = this.zoom
    this.zoom = this.zoomTo = THREE.MathUtils.clamp(was * by, 1, CLOSEST)
    const k = this.zoom / was - 1
    const bent = (v: number) => Math.asin(THREE.MathUtils.clamp(v / this.px, -0.95, 0.95)) * this.px
    this.pull(-bent(x) * k, -bent(y) * k)
  }
  /** Glides closer or further, to a place if there is one. */
  glide(by: number, lon?: number, lat?: number) {
    this.zoomTo = THREE.MathUtils.clamp(this.zoomTo * by, 1, CLOSEST)
    if (lon != null) this.aim = { lon, lat: lat! }
    // The country you picked stays in the middle, unless you have moved away from it.
    else if (this.pick && spread(dir(...this.at).applyQuaternion(this.q), this.zoom).z > 0.4) this.face()
  }
  show(id: number, lon?: number, lat?: number) {
    const w = EARTH.where[id]
    if (!w && lon == null) return
    const pin = this.names.map((n) => EARTH.pins[n]).find((p) => p[2] === id)
    this.pick = id
    this.at = pin ? [pin[0], pin[1]] : w ? [w[0], w[1]] : [lon!, lat!]
    this.face()
    this.grow = 0
  }
  private face() {
    this.aim = {
      lon: this.at[0],
      lat: THREE.MathUtils.clamp(this.at[1] - 6 / this.zoomTo, -40 - this.zoomTo * 3, 50 + this.zoomTo * 3),
    }
  }
  hit(ray: THREE.Ray): { id: number; lon: number; lat: number } | null {
    const c = this.group.position
    const h = ray.intersectSphere(new THREE.Sphere(c, R), new THREE.Vector3())
    if (!h) return null
    const v = spread(h.sub(c).divideScalar(R), 1 / this.zoom).applyQuaternion(this.q.clone().invert())
    const lat = Math.asin(THREE.MathUtils.clamp(v.y, -1, 1)) / RAD
    let lon = Math.atan2(v.z, -v.x) / RAD - 180
    if (lon < -180) lon += 360
    // Tiny places have no outline on this map, so their pins catch the tap first.
    let best = 0
    let bd = 2.4 / this.zoom
    const u = dir(lon, lat)
    for (const n of this.names) {
      const p = EARTH.pins[n]
      if (shapes().some((f) => +f.id === p[2])) continue
      const d = u.angleTo(dir(p[0], p[1])) / RAD
      if (d < bd) {
        bd = d
        best = p[2]
      }
    }
    if (best) return { id: best, lon, lat }
    const f = shapes().find((s) => +s.id !== 10 && geoContains(s, [lon, lat]))
    return { id: f ? +f.id : 0, lon, lat }
  }
  /** The little people within reach of a tap, nearest first. */
  near(s: Stage, x: number, y: number, reach: number) {
    const v = this.n
    return this.names
      .map((n, i) => {
        const f = this.feet[i]
        const a = s.project(v.copy(f.at).add(this.group.position))
        const b = s.project(v.addScaledVector(f.up, 0.75))
        const k = THREE.MathUtils.clamp(
          ((x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y)) / ((b.x - a.x) ** 2 + (b.y - a.y) ** 2 || 1),
          0,
          1,
        )
        const d = f.on ? Math.hypot(x - a.x - (b.x - a.x) * k, y - a.y - (b.y - a.y) * k) : 1e9
        return { id: EARTH.pins[n][2], d }
      })
      .filter((p) => p.d < reach)
      .sort((a, b) => a.d - b.d)
  }
  // Names for what is in front, the middle first and never on top of each other.
  private name(s: Stage) {
    this.labels = []
    if (this.zoom < 2.2) return
    const all: { name: string; at: THREE.Vector3; far: number; id: number }[] = []
    const add = (id: number, name: string, lon: number, lat: number, down: number) => {
      const at = spread(dir(lon, lat).applyQuaternion(this.q), this.zoom)
      if (at.z < 0.55 || id === this.pick) return
      const far = 1 - at.z + (down ? 0 : 1)
      at.multiplyScalar(R + 0.05).add(this.group.position)
      at.y -= down
      all.push({ name: SHORT[name] ?? name, at, far, id })
    }
    this.names.forEach((n) => add(EARTH.pins[n][2], n, EARTH.pins[n][0], EARTH.pins[n][1], 0.22))
    const taken = new Set(this.names.map((n) => EARTH.pins[n][2]))
    if (this.zoom > 2.8)
      for (const id in EARTH.where)
        if (!taken.has(+id) && EARTH.list[id]) add(+id, EARTH.list[id][0], ...EARTH.where[id], 0)
    const put: number[][] = []
    for (const l of all.sort((a, b) => a.far - b.far)) {
      const p = s.project(l.at)
      const w = l.name.length * 4 + 5
      if (put.some((q) => Math.abs(q[0] - p.x) < q[2] + w && Math.abs(q[1] - p.y) < 17)) continue
      put.push([p.x, p.y, w])
      this.labels.push(l)
      if (this.labels.length === LABELS) break
    }
  }
  tick(dt: number, t: number, s: Stage) {
    const v = this.n
    const mid = s.project(v.copy(this.group.position))
    v.x += R
    this.px = Math.max(40, s.project(v).x - mid.x)
    this.zoom =
      Math.abs(this.zoomTo - this.zoom) < 0.002
        ? this.zoomTo
        : Math.exp(THREE.MathUtils.damp(Math.log(this.zoom), Math.log(this.zoomTo), 6, dt))
    if (this.aim && !this.held) {
      let d = ((this.aim.lon - this.lon + 540) % 360) - 180
      const k = 1 - Math.exp(-dt * 3.4)
      this.lon += d * k
      this.lat += (this.aim.lat - this.lat) * k
      if (Math.abs(d) < 0.2 && Math.abs(this.aim.lat - this.lat) < 0.2) this.aim = null
    }
    this.lon = ((this.lon + 540) % 360) - 180
    const a = Math.atan2(Math.cos(this.lon * RAD), -Math.sin(this.lon * RAD))
    this.q.setFromEuler(this.e.set(this.lat * RAD, -a, 0, "XYZ"))
    const u = this.mat.uniforms
    u.uZoom.value = this.zoom
    u.uTurn.value.setFromMatrix4(this.m.makeRotationFromQuaternion(this.q).transpose())
    const c = this.close
    const off = c && Math.hypot(c.lon - this.lon, c.lat - this.lat) * this.zoom
    this.quiet = this.held || this.aim || this.zoom !== this.zoomTo ? 0 : this.quiet + dt
    if (
      this.zoom > 1.6 &&
      this.quiet > 0.18 &&
      u.uIds.value &&
      (!c || off! > 25 || Math.abs(Math.log(this.zoom / c.zoom)) > 0.3)
    )
      this.sharpen(s.level < 2)
    this.mat.uniforms.uMark.value.set(this.mark(this.pick), this.mark(this.hover))
    this.grow = THREE.MathUtils.damp(this.grow, this.pick ? 1 : 0, 6, dt)
    this.names.forEach((n, i) => {
      const p = EARTH.pins[n]
      const on = p[2] === this.pick
      this.bodies[i] = THREE.MathUtils.damp(this.bodies[i], on ? 0 : p[2] === this.hover ? 0.62 : 0.4, 9, dt)
      this.stand(i, p[0], p[1], this.bodies[i], t, p[2] === this.hover)
    })
    if (this.pick) {
      this.stand(55, this.at[0], this.at[1], this.grow * this.big(), t, true)
      this.minis.heads.getMatrixAt(55, this.m)
      this.hat.setMatrixAt(0, this.m)
    } else {
      this.minis.hide(55)
      this.hat.setMatrixAt(0, this.m.makeScale(0, 0, 0))
    }
    this.hat.instanceMatrix.needsUpdate = true
    this.minis.posed()
    this.name(s)
  }
  private feet = this.names.map(() => ({ at: new THREE.Vector3(), up: new THREE.Vector3(), on: false }))
  private n = new THREE.Vector3()
  private up = new THREE.Vector3()
  private x = new THREE.Vector3()
  private z = new THREE.Vector3()
  private r = new THREE.Matrix4()
  // Little people lean upright so you see faces instead of the tops of heads.
  private stand(i: number, lon: number, lat: number, k: number, t: number, wave: boolean) {
    const n = spread(dir(lon, lat, this.n).applyQuaternion(this.q), this.zoom)
    const b = this.b
    this.up.set(n.x * 0.75, n.y * 0.75 + 0.8, n.z * 0.35).normalize()
    this.z.set(n.x * 0.25, 0.1, 1).addScaledVector(this.up, -this.z.dot(this.up))
    this.z.sub(this.x.copy(this.up).multiplyScalar(this.z.dot(this.up))).normalize()
    this.x.crossVectors(this.up, this.z)
    this.r.makeBasis(this.x, this.up, this.z).setPosition(n.x * (R - 0.02), n.y * (R - 0.02), n.z * (R - 0.02))
    if (n.z < (this.zoom > 1.2 ? 0.1 : -0.35)) k = 0
    if (this.feet[i]) {
      this.feet[i].at.copy(n).multiplyScalar(R)
      this.feet[i].up.copy(this.up)
      this.feet[i].on = k > 0.2 && n.z > 0.05
    }
    b.size = k
    b.y = wave ? Math.abs(Math.sin(t * 5)) * 0.12 * k : 0
    b.armR = wave ? -2.7 : Math.sin(t * 2 + i) * 0.1
    b.outR = wave ? -0.2 + Math.sin(t * 10) * 0.35 : 0.1
    b.yaw = Math.sin(t * 0.6 + i) * 0.3
    b.blink = (t + i * 0.37) % 4 < 0.12 ? 0.1 : 1
    this.minis.pose(i, b, this.r)
  }
  // The yellow person gets out of the way of the neighbours close up.
  private big() {
    return THREE.MathUtils.clamp(1.12 - (this.zoom - 1) * 0.3, 0.62, 1.12)
  }
  // Where the yellow person stands, for the label.
  tip(v: THREE.Vector3) {
    spread(dir(this.at[0], this.at[1], v).applyQuaternion(this.q), this.zoom)
    const back = v.z < 0.05
    v.multiplyScalar(R + 0.3)
    v.y += 0.3 + 1.43 * this.big()
    return back ? null : v.add(this.group.position)
  }
}
