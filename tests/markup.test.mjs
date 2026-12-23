import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import { test } from "node:test"
import { MARKUP } from "./support/markup.mjs"

/**
 * The DOM tests run against a hand-written stub. These cases keep that stub,
 * the shell's element refs and the feature selectors honest about the real
 * `index.html`, so a renamed or removed id fails here with a clear message
 * instead of only in the browser.
 */

const ROOT = new URL("../", import.meta.url)
const html = readFileSync(new URL("index.html", ROOT), "utf8")
const INPUT_TYPES = new Set(["checkbox", "range", "text"])

/** Opening tags that carry an id, keyed by id. */
const tagsById = new Map()
for (const match of html.matchAll(/<([a-z][a-z0-9-]*)\b[^>]*\sid="([^"]+)"[^>]*>/gi)) {
  tagsById.set(match[2], match[0])
}

test("the host test stub mirrors the ids and control types in index.html", () => {
  for (const [selector, type] of Object.entries(MARKUP)) {
    const id = selector.slice(1)
    const tag = tagsById.get(id)
    assert.ok(tag, `MARKUP lists ${selector} but index.html has no element with that id`)

    if (INPUT_TYPES.has(type)) {
      assert.match(tag, /^<input\b/i, `${selector} should be an <input>`)
      assert.match(tag, new RegExp(`\\btype="${type}"`), `${selector} should have type="${type}"`)
    } else {
      assert.match(tag, new RegExp(`^<${type}\\b`, "i"), `${selector} should be a <${type}>`)
    }
  }
})

test("every shell element the app binds by id exists in index.html", () => {
  const source = readFileSync(new URL("ui/elements.js", ROOT), "utf8")
  const ids = [...source.matchAll(/getElementById\(["']([^"']+)["']\)/g)].map((match) => match[1])

  assert.ok(ids.length > 0, "expected ui/elements.js to bind shell elements by id")
  for (const id of ids) {
    assert.ok(tagsById.has(id), `ui/elements.js binds #${id}, which index.html does not define`)
  }
})

test("every feature control and element selector exists in index.html", () => {
  const featureDir = new URL("ui/features/", ROOT)
  const files = readdirSync(featureDir).filter((file) => file.endsWith(".js"))
  let selectors = 0

  for (const file of files) {
    const source = readFileSync(new URL(file, featureDir), "utf8")
    for (const match of source.matchAll(/"#([A-Za-z][\w-]*)"/g)) {
      selectors += 1
      assert.ok(
        tagsById.has(match[1]),
        `ui/features/${file} selects #${match[1]}, which index.html does not define`,
      )
    }
  }

  assert.ok(selectors > 0, "expected to find feature selectors")
})
