import "@fontsource-variable/mona-sans/wdth.css"
import "./index.css"

// The signs, stickers and floor lettering are painted once, so the typeface has to be here first.
const type = Promise.all(["800 40px", "500 16px"].map((f) => document.fonts.load(`${f} "Mona Sans Variable"`)))
Promise.race([type, new Promise((r) => setTimeout(r, 2500))])
  .then(() => import("./boot"))
  .then((m) => m.boot())
