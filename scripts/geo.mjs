// Builds src/data/geo.json: country shapes, which report profile each country uses, and a time zone lookup.
import fs from "node:fs"
import { createRequire } from "node:module"
const need = createRequire(import.meta.url)
const topo = need("world-atlas/countries-110m.json")
const info = need("world-countries")
const zones = need("countries-and-timezones").getAllTimezones({ deprecated: true })
const profiles = JSON.parse(fs.readFileSync(new URL("./profiles.json", import.meta.url)))

const alias = { "Hong Kong": "Hong Kong SAR, China", Turkey: "Türkiye", "United States": "United States of America" }
const region = (c) => {
  const s = c.subregion
  if (["Central Asia", "Eastern Asia", "Southern Asia"].includes(s)) return s
  if (s === "South-Eastern Asia") return "South-eastern Asia"
  if (c.region === "Europe") return "Europe"
  if (["South America", "Central America", "Caribbean"].includes(s)) return "Latin America and the Caribbean"
  if (s === "Northern Africa") return "Middle East and Northern Africa"
  if (c.region === "Africa") return "Sub-Saharan Africa"
  // The South Caucasus and Cyprus are grouped differently from source to source, so they stay without a figure.
  if (s === "Western Asia" && !["GEO", "ARM", "AZE", "CYP"].includes(c.cca3)) return "Middle East and Northern Africa"
  return ""
}
const own = new Map(profiles.map((n) => [n, 1]))
const list = {}
const code = {}
const pins = {}
for (const c of info) {
  const name = alias[c.name.common] ?? c.name.common
  const key = own.has(name) ? name : region(c)
  const id = +c.ccn3 || 0
  if (!id) continue
  code[c.cca2] = id
  list[id] = key === name ? [name, name] : [c.name.common, key]
  if (own.has(name)) {
    pins[name] = [Math.round(c.latlng[1] * 10) / 10, Math.round(c.latlng[0] * 10) / 10, id]
    own.delete(name)
  }
}
console.log("profiles without a match:", [...own.keys()])
const drawn = new Set(topo.objects.countries.geometries.map((g) => +g.id))
const tz = {}
for (const [n, z] of Object.entries(zones)) {
  const [a, ...b] = n.split("/")
  if (!b.length) continue
  const real = z.countries?.length ? z.countries : zones[z.aliasOf]?.countries
  const id = real && code[real[0]]
  if (id) (tz[a] ??= {})[b.join("/")] = id
}
const used = new Set([...drawn, ...Object.values(tz).flatMap((o) => Object.values(o))])
for (const id in list) if (!used.has(+id)) delete list[id]
const where = Object.fromEntries(
  info.filter((c) => used.has(+c.ccn3)).map((c) => [+c.ccn3, [Math.round(c.latlng[1]), Math.round(c.latlng[0])]]),
)
for (const g of topo.objects.countries.geometries) {
  g.id = +g.id || 0
  delete g.properties
}
delete topo.objects.land
delete topo.bbox
const out = { topo, list, pins, tz, where }
fs.writeFileSync(new URL("../src/data/geo.json", import.meta.url), JSON.stringify(out))
console.log(
  "KB",
  Math.round(JSON.stringify(out).length / 1024),
  "countries",
  Object.keys(list).length,
  "pins",
  Object.keys(pins).length,
  list[524],
  list[356],
  list[268],
)
