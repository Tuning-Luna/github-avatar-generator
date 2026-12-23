import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { MESSAGES } from "../ui/i18n.js"

/**
 * A missing or misspelled key fails silently at runtime: `t()` falls back to
 * Chinese or returns the key itself, and a `data-i18n` attribute that names
 * nothing leaves the markup in its static baseline. These cases read the real
 * markup and scripts so a gap is caught before the browser sees it.
 */

const ROOT = new URL("../", import.meta.url)
const SCRIPT_FILES = ["ui/handlers.js", "ui/features/border.js", "ui/features/language.js"]

function markupKeys() {
  const html = readFileSync(new URL("index.html", ROOT), "utf8")
  return [...html.matchAll(/\bdata-i18n(?:-[a-z-]+)?="([^"]+)"/g)].map((match) => match[1])
}

function scriptKeys() {
  const keys = []
  for (const file of SCRIPT_FILES) {
    const source = readFileSync(new URL(file, ROOT), "utf8")
    for (const match of source.matchAll(/\b(?:t|setStatus)\(\s*"([^"]+)"/g)) keys.push(match[1])
  }
  return keys
}

function placeholders(template) {
  return [...template.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort()
}

test("every key used by the markup and scripts exists in both languages", () => {
  const keys = new Set([...markupKeys(), ...scriptKeys()])
  assert.ok(keys.size > 30, `expected to extract the app's copy keys, found ${keys.size}`)

  for (const language of ["zh", "en"]) {
    for (const key of keys) {
      const value = MESSAGES[language][key]
      assert.equal(typeof value, "string", `${language}.${key} is missing`)
      assert.ok(value.trim().length > 0, `${language}.${key} is empty`)
    }
  }
})

test("the two language tables carry the same keys and placeholders", () => {
  assert.deepEqual(Object.keys(MESSAGES.en).sort(), Object.keys(MESSAGES.zh).sort())

  for (const key of Object.keys(MESSAGES.zh)) {
    assert.deepEqual(
      placeholders(MESSAGES.en[key]),
      placeholders(MESSAGES.zh[key]),
      `placeholders differ for ${key}`,
    )
  }
})
