// Builds the two files that only load when someone drops a CV: the reader and the PDF library.
// npm run build writes them to dist/cv/. npm run dev makes them when the page asks (see vite.config.ts).
import { build } from "vite"

export const PARTS = { reader: "src/cv/worker.ts", pdf: "src/cv/pdf.ts" }

/** Builds one part and gives back its code. */
export async function make(name, write = true) {
  const [{ output }] = await build({
    configFile: false,
    logLevel: "warn",
    publicDir: false,
    build: {
      write,
      outDir: "dist/cv",
      emptyOutDir: false,
      chunkSizeWarningLimit: 4000,
      lib: { entry: PARTS[name], name: "cv_" + name, formats: ["iife"], fileName: () => name + ".js" },
    },
  })
  return output[0].code
}

if (import.meta.main) for (const name in PARTS) await make(name)
