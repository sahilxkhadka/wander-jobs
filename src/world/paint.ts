import * as THREE from "three"

export const FONT = '"Mona Sans Variable","Mona Sans",system-ui,sans-serif'
const make = (w: number, h: number) => {
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  return [c, c.getContext("2d")!] as const
}
const font = (g: CanvasRenderingContext2D, px: number, wide = true, w = 800) => {
  g.font = `${w} ${px}px ${FONT}`
  if ("fontStretch" in g) (g as any).fontStretch = wide ? "expanded" : "normal"
}
export const texture = (c: HTMLCanvasElement) => {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  t.minFilter = THREE.LinearMipmapLinearFilter
  return t
}
const fit = (g: CanvasRenderingContext2D, lines: string[], w: number, h: number, wide = true) => {
  let px = 200
  font(g, px, wide)
  const m = Math.max(...lines.map((l) => g.measureText(l).width))
  px = Math.min((px * w) / m, (h / lines.length) * 0.98)
  font(g, px, wide)
  return px
}
const block = (g: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, h: number, wide = true) => {
  const l = text.split("|")
  const px = fit(g, l, w, h, wide)
  g.textAlign = "center"
  g.textBaseline = "alphabetic"
  const lh = px * 0.98
  const top = y - ((l.length - 1) * lh) / 2 + px * 0.36
  l.forEach((s, i) => g.fillText(s, x, top + i * lh))
  return px
}
const round = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
}

// A sheet of small pictures that share one texture.
export function sheet(
  n: number,
  cols: number,
  cw: number,
  ch: number,
  draw: (g: CanvasRenderingContext2D, i: number, w: number, h: number) => void,
) {
  const rows = Math.ceil(n / cols)
  const [c, g] = make(cols * cw, rows * ch)
  for (let i = 0; i < n; i++) {
    g.save()
    g.translate((i % cols) * cw, Math.floor(i / cols) * ch)
    g.beginPath()
    g.rect(0, 0, cw, ch)
    g.clip()
    draw(g, i, cw, ch)
    g.restore()
  }
  return {
    tex: texture(c),
    uv: (i: number): [number, number, number, number] => [
      (i % cols) / cols,
      1 - (Math.floor(i / cols) + 1) / rows,
      1 / cols,
      1 / rows,
    ],
  }
}
export const signs = (names: string[]) =>
  sheet(names.length, 4, 512, 220, (g, i, w, h) => {
    g.fillStyle = "#fff"
    g.fillRect(0, 0, w, h)
    g.fillStyle = "#1b1330"
    block(g, names[i], w / 2, h / 2, w * 0.84, h * 0.72)
  })

// Words painted straight onto the floor.
export function floorText(text: string, width: number, color: string, wide = true) {
  const [, m] = make(8, 8)
  font(m, 200, wide)
  const tw = m.measureText(text).width
  const k = Math.min(1, 2000 / tw)
  const [c, g] = make(Math.ceil(tw * k) + 8, Math.ceil(190 * k))
  font(g, 200 * k, wide)
  g.fillStyle = color
  g.textBaseline = "alphabetic"
  g.fillText(text, 4, 165 * k)
  const h = (width * c.height) / c.width
  return decal(texture(c), width, h)
}
export function decal(map: THREE.Texture, w: number, h: number) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }),
  )
  m.rotation.x = -Math.PI / 2
  m.position.y = 0.006
  m.renderOrder = 1
  return m
}
export function shape(
  w: number,
  h: number,
  px: number,
  draw: (g: CanvasRenderingContext2D, W: number, H: number) => void,
) {
  const [c, g] = make(px, Math.round((px * h) / w))
  draw(g, c.width, c.height)
  return decal(texture(c), w, h)
}

// Die-cut laptop stickers. Each skill gets its own shape and colours.
type Cut = "pill" | "burst" | "box" | "round" | "ticket" | "bubble" | "hex" | "flag"
const CUT: Record<string, [Cut, string, string]> = {
  ai: ["bubble", "#ff4f2e", "#fff"],
  data: ["box", "#ffa9cd", "#1b1330"],
  sec: ["hex", "#fff", "#1b1330"],
  tech: ["pill", "#a9ccff", "#1b1330"],
  agile: ["round", "#8b1238", "#ffa9cd"],
  ideas: ["burst", "#ffa9cd", "#8b1238"],
  solve: ["ticket", "#fff", "#2b4bf2"],
  learn: ["flag", "#ff4f2e", "#fff"],
  lead: ["burst", "#fff", "#ff4f2e"],
  team: ["pill", "#8b1238", "#fff"],
  risk: ["hex", "#ff4f2e", "#1b1330"],
  robots: ["box", "#a9ccff", "#1b1330"],
  design: ["round", "#fff", "#1b1330"],
  teach: ["bubble", "#ffa9cd", "#1b1330"],
  maths: ["ticket", "#a9ccff", "#8b1238"],
  words: ["flag", "#fff", "#8b1238"],
  code: ["box", "#fff", "#ff4f2e"],
}
const trace = (g: CanvasRenderingContext2D, kind: Cut, x: number, y: number, w: number, h: number) => {
  const cx = x + w / 2
  const cy = y + h / 2
  g.beginPath()
  if (kind === "pill") g.roundRect(x, y + h * 0.1, w, h * 0.8, h * 0.4)
  else if (kind === "round") g.ellipse(cx, cy, w * 0.44, h * 0.5, 0, 0, 7)
  else if (kind === "burst") {
    for (let i = 0; i <= 36; i++) {
      const a = (i / 36) * Math.PI * 2
      const r = i % 2 ? 0.44 : 0.5
      g[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * w * r, cy + Math.sin(a) * h * r)
    }
  } else if (kind === "hex") {
    const k = h * 0.32
    g.moveTo(x + k, y)
    g.lineTo(x + w - k, y)
    g.lineTo(x + w, cy)
    g.lineTo(x + w - k, y + h)
    g.lineTo(x + k, y + h)
    g.lineTo(x, cy)
    g.closePath()
  } else if (kind === "ticket") {
    const r = h * 0.13
    g.moveTo(x, y)
    g.lineTo(x + w, y)
    g.lineTo(x + w, cy - r)
    g.arc(x + w, cy, r, -Math.PI / 2, Math.PI / 2, true)
    g.lineTo(x + w, y + h)
    g.lineTo(x, y + h)
    g.lineTo(x, cy + r)
    g.arc(x, cy, r, Math.PI / 2, -Math.PI / 2, true)
    g.closePath()
  } else if (kind === "flag") {
    const k = h * 0.22
    g.moveTo(x, y)
    g.lineTo(x + w, y)
    g.lineTo(x + w - k, cy)
    g.lineTo(x + w, y + h)
    g.lineTo(x, y + h)
    g.closePath()
  } else if (kind === "bubble") {
    g.roundRect(x, y, w, h * 0.84, h * 0.22)
    g.moveTo(x + w * 0.2, y + h * 0.8)
    g.lineTo(x + w * 0.17, y + h)
    g.lineTo(x + w * 0.4, y + h * 0.8)
  } else g.roundRect(x, y, w, h, h * 0.16)
}
export const stickers = (list: { id: string; put: string }[]) =>
  sheet(list.length, 4, 512, 330, (g, i, w, h) => {
    const s = list[i]
    const [kind, bg, fg] = CUT[s.id]
    const m = 30
    g.lineJoin = "round"
    trace(g, kind, m, m, w - m * 2, h - m * 2)
    g.lineWidth = 34
    g.strokeStyle = "#fff"
    g.stroke()
    g.fillStyle = "#fff"
    g.fill()
    if (bg === "#fff") {
      trace(g, kind, m + 2, m + 2, w - m * 2 - 4, h - m * 2 - 4)
      g.lineWidth = 10
      g.strokeStyle = fg
      g.stroke()
    } else {
      g.fillStyle = bg
      trace(g, kind, m, m, w - m * 2, h - m * 2)
      g.fill()
    }
    g.fillStyle = fg
    const tight = { pill: 0.74, round: 0.6, burst: 0.62, hex: 0.68, ticket: 0.78, flag: 0.74, bubble: 0.8, box: 0.8 }[
      kind
    ]
    block(
      g,
      s.put,
      w / 2 - (kind === "flag" ? 14 : 0),
      h / 2 - (kind === "bubble" ? h * 0.06 : 0),
      w * tight,
      h * (kind === "round" || kind === "burst" ? 0.46 : 0.52),
    )
  })
export { block, make, round }
