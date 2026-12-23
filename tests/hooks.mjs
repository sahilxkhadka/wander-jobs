// Lets Node run the source as it is: it leaves out ".ts" and imports JSON the way Vite allows.
import fs from "node:fs"
import { registerHooks } from "node:module"
registerHooks({
  resolve: (name, context, next) => next(name.startsWith(".") && !/\.\w+$/.test(name) ? name + ".ts" : name, context),
  load: (url, context, next) =>
    url.endsWith(".json")
      ? { format: "module", shortCircuit: true, source: "export default " + fs.readFileSync(new URL(url), "utf8") }
      : next(url, context),
})
