import { defineConfig, type Plugin } from "vite"
import react from "@vitejs/plugin-react"
import tailwind from "@tailwindcss/vite"
import { viteSingleFile } from "vite-plugin-singlefile"
import { fileURLToPath } from "node:url"
import { PARTS, make } from "./scripts/cv.mjs"

// Link previews need full addresses. Vercel says what the site's address is.
// Anywhere else, set SITE_URL, like https://example.com.
const site =
  process.env.SITE_URL?.replace(/\/$/, "") ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)

const preview: Record<string, string> = {
  type: "website",
  url: `${site}/`,
  title: "Your tech job in 2032, acted out by 100 people",
  description: "Find your job in the crowd, or drop your CV and see where you could go next.",
  image: `${site}/thumb.jpg`,
  "image:width": "1200",
  "image:height": "630",
  "image:alt": "A crowd of little people standing in the shape of the number 2032",
}
const tags = [
  `<link rel="canonical" href="${site}/" />`,
  ...Object.entries(preview).map(([k, v]) => `<meta property="og:${k}" content="${v}" />`),
  `<meta name="twitter:card" content="summary_large_image" />`,
]

// The page's own script ends up in the head and is long, so the tags have to come before it.
const linkPreview = (): Plugin => ({
  name: "link-preview",
  transformIndexHtml: {
    order: "pre",
    handler: (html) => (site ? html.replace("</title>", `</title>\n    ${tags.join("\n    ")}`) : html),
  },
})

// The CV reader is built apart from the page. While you work on it, every read gets a fresh build.
const cvReader = (): Plugin => ({
  name: "cv-reader",
  apply: "serve",
  configureServer: (server) => {
    server.middlewares.use(async (req, res, next) => {
      const name = /^\/cv\/(\w+)\.js(\?|$)/.exec(req.url ?? "")?.[1]
      if (!name || !(name in PARTS)) return next()
      try {
        res.setHeader("Content-Type", "text/javascript")
        res.end(await make(name as keyof typeof PARTS, false))
      } catch (error) {
        next(error)
      }
    })
  },
})

export default defineConfig({
  base: "./",
  plugins: [react(), tailwind(), viteSingleFile(), linkPreview(), cvReader()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  build: { chunkSizeWarningLimit: 4000 },
})
