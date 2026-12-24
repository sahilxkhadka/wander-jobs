import assert from "node:assert/strict"
import { test } from "node:test"
import { keysIn } from "../scripts/check-keys.mjs"

// Made up while the test runs, so this file doesn't look like it holds a key itself.
const fake = "a1".repeat(20)

test("a key in a public file is noticed, and never repeated", () => {
  const env = { CLOUDFLARE_API_TOKEN: fake, CLOUDFLARE_ACCOUNT_ID: "0f".repeat(16), HOME: "/home/someone/here" }
  assert.deepEqual(keysIn(`const t = "${fake}"`, env), ["the value of CLOUDFLARE_API_TOKEN"])
  assert.deepEqual(keysIn(`x ${env.CLOUDFLARE_ACCOUNT_ID} y`, env), ["the value of CLOUDFLARE_ACCOUNT_ID"])
  assert.ok(!keysIn(`"${fake}"`, env).join().includes(fake))
  assert.deepEqual(keysIn(`cfut_${fake}`, {}), ["a Cloudflare token"])
  assert.deepEqual(keysIn(`Authorization: Bearer ${fake}`, {}), ["a key in a request"])
})

test("ordinary text and settings by name are fine", () => {
  const env = { CLOUDFLARE_API_TOKEN: fake, API_KEY: "", HOME: "/home/someone/here" }
  assert.deepEqual(keysIn("process.env.CLOUDFLARE_API_TOKEN, Bearer ${token}, /home/someone/here", env), [])
})
