// The picture someone can share: their job, two numbers from the report, and the crowd acting them out.
// It is drawn in the browser, and nothing from a CV goes into it.
import * as THREE from "three"
import { an } from "../cv/words"
import type { Job } from "../data/report"
import { live } from "../state"
import type { Stage } from "../world/stage"

const W = 1080
const H = 1350
const EDGE = 64
const BLUE = "#2b4bf2"
const INK = "#1b1330"
const YOU = "#ffd11a"
const NEW = "#ff4f2e"
const TOP = 425 // where the words end and the crowd begins

export const line = (j: Job) =>
  `By 2032, ${j.lose || "none"} of 100 jobs like mine ${j.lose === 1 ? "goes" : "go"} and ${j.add}\u00a0new ones open.`

const face = (size: number, weight = 800, wide = true) =>
  `${weight} ${wide ? "expanded " : ""}${size}px "Mona Sans Variable", system-ui, sans-serif`

function wrap(g: CanvasRenderingContext2D, text: string, width: number) {
  const lines = [""]
  for (const word of text.split(" ")) {
    const longer = `${lines[lines.length - 1]} ${word}`.trim()
    if (g.measureText(longer).width <= width || !lines[lines.length - 1]) lines[lines.length - 1] = longer
    else lines.push(word)
  }
  return lines
}

function tag(g: CanvasRenderingContext2D, text: string, x: number, y: number, back: string, ink: string) {
  g.font = face(30, 800, false)
  const w = g.measureText(text).width + 44
  const left = Math.max(24, Math.min(W - w - 24, x - w / 2))
  g.fillStyle = back
  g.beginPath()
  g.roundRect(left, y - 29, w, 58, 29)
  g.fill()
  g.fillStyle = ink
  g.textAlign = "center"
  g.fillText(text, left + w / 2, y + 11)
  g.textAlign = "left"
}

// Without 3D the crowd is simple figures: the 100 of today with the ones that go in black, then the new ones.
function figures(g: CanvasRenderingContext2D, j: Job) {
  for (let i = 0; i < 100 + j.add; i++) {
    const x = 105 + (i % 16) * 58
    const y = TOP + 70 + Math.floor(i / 16) * 82
    g.fillStyle = i === 87 ? YOU : i < j.lose ? INK : i > 99 ? NEW : "#ffffff"
    g.beginPath()
    g.arc(x, y, 11, 0, 7)
    g.roundRect(x - 13, y + 14, 26, 40, 11)
    g.fill()
  }
}

function crowd(g: CanvasRenderingContext2D, j: Job, stage: Stage) {
  const was = live.years
  live.years = 1
  try {
    stage.photo(
      "years",
      W,
      H,
      (s) => {
        const years = s.scenes.find((x) => x.id === "years")!
        return { ...years.shot(s), box: [0.03, (TOP + 20) / H, 0.97, j.lose ? 0.915 : 0.885] }
      },
      (picture) => {
        g.drawImage(picture, 0, 0, W, H)
        const all = stage.crowd.all.filter((a) => a.size > 0.5)
        const over = (list: typeof all, up: number) => {
          const p = list.map((a) => stage.project(new THREE.Vector3(a.x, a.y + up, a.z)))
          return [p.reduce((n, q) => n + q.x, 0) / p.length, Math.min(...p.map((q) => q.y))]
        }
        const out = all.filter((a) => a.pose === "box" || a.pose === "sulk")
        const fresh = all.filter((a) => stage.crowd.seat(a.i) > 99)
        const right = Math.max(...out.map((a) => stage.project(new THREE.Vector3(a.x, a.y, a.z)).x))
        if (out.length) tag(g, `${out.length} gone`, Math.max(right, W * 0.66), over(out, 2)[1] - 34, INK, "#ffffff")
        if (fresh.length) tag(g, `${fresh.length} new`, over(fresh, 0)[0], over(fresh, 2)[1] - 26, NEW, INK)
        const [x, y] = over([stage.crowd.all[stage.crowd.you]], 2)
        tag(g, "me", x, y - 26, YOU, INK)
      },
    )
  } finally {
    live.years = was
  }
}

export async function draw(j: Job, stage: Stage | null): Promise<Blob | null> {
  await Promise.all([face(60), face(30, 800, false), face(30, 600, false)].map((f) => document.fonts.load(f)))
  const canvas = document.createElement("canvas")
  canvas.width = W
  canvas.height = H
  const g = canvas.getContext("2d")!
  g.fillStyle = BLUE
  g.fillRect(0, 0, W, H)
  if (stage) crowd(g, j, stage)
  else figures(g, j)

  // The words: who I am, as big as it fits on two lines, and what happens to my job.
  let size = 104
  let lines: string[]
  do {
    size -= 4
    g.font = face(size)
    lines = wrap(g, `I’m ${an(j.one)}.`, W - 2 * EDGE)
  } while (size > 56 && (lines.length > 2 || lines.some((l) => g.measureText(l).width > W - 2 * EDGE)))
  g.fillStyle = "#ffffff"
  let y = EDGE + size * 0.78
  for (const l of lines) {
    g.fillText(l, EDGE - size * 0.04, y)
    y += size * 0.98
  }
  g.font = face(42, 600, false)
  y += 8
  for (const l of wrap(g, line(j), 830)) {
    g.fillText(l, EDGE, y)
    y += 52
  }

  g.font = face(38)
  g.fillText(location.host, EDGE, H - 50)
  g.font = face(23, 600, false)
  g.textAlign = "right"
  g.globalAlpha = 0.85
  g.fillText("Figures: WEF Future of Jobs Report 2027", W - EDGE, H - 52)
  return new Promise((ok) => canvas.toBlob(ok, "image/png"))
}
