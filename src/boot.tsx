import { createRoot } from "react-dom/client"
import App from "./App"
import { calm, get, put, useStore } from "./state"
import { JOBS } from "./data/report"
import { homeAds } from "./world/agree"
import { SCENES } from "./world/all"
import { confetti, drawMap } from "./world/scenes"
import { Stage } from "./world/stage"
import { setStage } from "./ui/kit"

export function boot() {
  put({ adsIn: homeAds() })
  let stage: Stage | null = null
  try {
    stage = new Stage(document.getElementById("stage") as HTMLCanvasElement)
    stage.calm = calm
    SCENES.forEach((s) => stage!.add(s))
    stage.world.add(confetti.mesh)
    stage.crowd.be(JOBS.findIndex((j) => j.id === get().job))
    stage.go("start")
    const step = stage.step.bind(stage)
    stage.step = (dt, shown) => {
      step(dt, shown)
      if (stage!.still) confetti.mesh.visible = false
      else confetti.tick(dt)
    }
    useStore.subscribe(() => stage!.wake())
    ;(window as any).stage = stage
  } catch {
    put({ flat: true })
  }
  setStage(stage)
  createRoot(document.getElementById("root")!).render(<App />)
  if (stage && !(window as any).__still) stage.start()
  // The rest of the preparation is done in small pieces once people are on their way in.
  if (stage) {
    const map = () => {
      if (!drawMap(stage!.level > 2 && innerWidth * devicePixelRatio > 1500)) jobs.unshift(map)
    }
    const jobs = [map, ...SCENES.map((s) => () => stage!.warm(s))]
    const rest = () => {
      const j = jobs.shift()
      if (j) {
        j()
        later()
      }
    }
    const later = () => {
      if ("requestIdleCallback" in window) requestIdleCallback(rest, { timeout: 3000 })
      else setTimeout(rest, 250)
    }
    setTimeout(later, 1200)
  }
}
