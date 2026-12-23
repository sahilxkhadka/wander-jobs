// A few small synthesised sounds. Off until someone turns them on.
let ctx: AudioContext | null = null
let out: GainNode | null = null
export const sound = { on: false }
export const toggleSound = (v: boolean) => {
  sound.on = v
  if (v && !ctx) {
    try {
      ctx = new AudioContext()
      out = ctx.createGain()
      out.gain.value = 0.22
      out.connect(ctx.destination)
    } catch {
      sound.on = false
    }
  }
  void ctx?.resume?.()
  return sound.on
}
const note = (f: number, to: number, len: number, type: OscillatorType = "sine", vol = 1, wait = 0) => {
  if (!sound.on || !ctx || !out) return
  const t = ctx.currentTime + wait
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(f, t)
  o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + len)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  o.connect(g)
  g.connect(out)
  o.start(t)
  o.stop(t + len + 0.02)
}
let last = 0
export const fx = {
  tick: (n: number) => {
    const now = performance.now()
    if (now - last < 22) return
    last = now
    note(260 + n * 6, 280 + n * 6.4, 0.05, "triangle", 0.5)
  },
  pop: () => note(300, 760, 0.11, "sine", 0.9),
  peel: () => note(620, 240, 0.12, "sine", 0.6),
  thud: (k = 1) => note(150, 48, 0.16, "sine", Math.min(1, 0.4 + k * 0.08)),
  no: () => [330, 262].forEach((f, i) => note(f, f * 0.94, 0.2, "triangle", 0.5, i * 0.16)),
  yes: () => [392, 494, 587, 784].forEach((f, i) => note(f, f * 1.01, 0.22, "triangle", 0.6, i * 0.07)),
  click: () => {
    note(900, 500, 0.03, "square", 0.25)
    note(180, 90, 0.07, "sine", 0.7)
  },
  talk: (s = 0.5) =>
    [0, 1, 2, 3].forEach((i) =>
      note(230 + s * 260 + Math.random() * 90, 200 + s * 240, 0.07, "triangle", 0.4, i * 0.085),
    ),
}
