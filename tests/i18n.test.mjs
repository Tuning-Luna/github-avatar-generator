import assert from "node:assert/strict"
import { test } from "node:test"

/**
 * The i18n module owns the copy table and writes it into the static markup.
 * These cases cover the table lookup and the four `data-i18n*` bindings with a
 * minimal DOM stub; the host suite covers the toggle button itself.
 */

function fakeElement(attributes = {}) {
  const attrs = new Map(Object.entries(attributes))
  return {
    textContent: "",
    getAttribute: (name) => attrs.get(name) ?? null,
    setAttribute: (name, value) => attrs.set(name, value),
    attribute: (name) => attrs.get(name),
  }
}

const bySelector = new Map()

globalThis.document = {
  documentElement: { lang: "" },
  querySelectorAll: (selector) => bySelector.get(selector) ?? [],
}

function installMarkup() {
  bySelector.clear()
  const nodes = {
    text: fakeElement({ "data-i18n": "previewTitle" }),
    placeholder: fakeElement({ "data-i18n-placeholder": "seedPlaceholder" }),
    aria: fakeElement({ "data-i18n-aria-label": "githubLinkLabel" }),
    title: fakeElement({ "data-i18n-title": "githubLinkLabel" }),
  }
  bySelector.set("[data-i18n]", [nodes.text])
  bySelector.set("[data-i18n-placeholder]", [nodes.placeholder])
  bySelector.set("[data-i18n-aria-label]", [nodes.aria])
  bySelector.set("[data-i18n-title]", [nodes.title])
  return nodes
}

// Collected once by the module, so the markup has to exist before the first
// applyLanguage() call.
const nodes = installMarkup()
const i18n = await import("../ui/i18n.js")

test("Chinese is the default and placeholders are interpolated", () => {
  i18n.setLanguage("zh")
  assert.equal(i18n.getLanguage(), "zh")
  assert.equal(i18n.nextLanguage(), "en")
  assert.equal(i18n.t("exportSize", { size: "1160 × 1160px" }), "导出尺寸 1160 × 1160px")
  assert.equal(i18n.t("canvasAvatarLabel", { label: "octocat" }), "生成的像素头像：octocat")
  assert.equal(i18n.t("missingKey"), "missingKey")
})

test("switching to English rewrites text, placeholder, aria-label and title", () => {
  i18n.setLanguage("en")

  assert.equal(document.documentElement.lang, "en")
  assert.equal(i18n.getLanguage(), "en")
  assert.equal(i18n.nextLanguage(), "zh")
  assert.equal(nodes.text.textContent, "Avatar Preview")
  assert.equal(nodes.placeholder.attribute("placeholder"), "Repository name, username, or any text")
  assert.equal(nodes.aria.attribute("aria-label"), "View source on GitHub")
  assert.equal(nodes.title.attribute("title"), "View source on GitHub")
  assert.equal(i18n.t("borderAriaValuetext", { width: 80, size: "1160 × 1160px" }), "80px, export size 1160 × 1160px")
})

test("subscribers are notified on change, can unsubscribe, and unknown languages are ignored", () => {
  const seen = []
  const unsubscribe = i18n.subscribeLanguage((language) => seen.push(language))

  i18n.setLanguage("zh")
  assert.deepEqual(seen, ["zh"])
  assert.equal(document.documentElement.lang, "zh-CN")

  unsubscribe()
  i18n.setLanguage("en")
  assert.deepEqual(seen, ["zh"])

  assert.equal(i18n.setLanguage("fr"), "en", "an unsupported language must not replace the current one")
  assert.equal(document.documentElement.lang, "en")

  i18n.setLanguage("zh")
})

test("static bindings are collected once and reused across switches", async () => {
  let queries = 0
  const original = globalThis.document.querySelectorAll
  globalThis.document.querySelectorAll = (selector) => {
    queries += 1
    return original(selector)
  }
  try {
    const fresh = await import("../ui/i18n.js?cached-bindings=1")
    fresh.setLanguage("en")
    const afterFirstApply = queries
    assert.ok(afterFirstApply > 0, "the first apply must collect the bindings")
    fresh.setLanguage("zh")
    fresh.setLanguage("en")
    assert.equal(queries, afterFirstApply, "later switches must reuse the collected bindings")
  } finally {
    globalThis.document.querySelectorAll = original
    i18n.setLanguage("zh")
  }
})

/** Install a browser-like window for a fresh i18n module instance. */
function installWindow({ stored = null, languages = ["en-US"], throwOnRead = false, throwOnWrite = false } = {}) {
  const writes = []
  globalThis.window = {
    navigator: { language: languages[0] ?? "", languages },
    localStorage: {
      getItem: () => {
        if (throwOnRead) throw new Error("storage blocked")
        return stored
      },
      setItem: (key, value) => {
        if (throwOnWrite) throw new Error("storage blocked")
        writes.push([key, value])
      },
    },
  }
  return writes
}

test("a stored preference wins over the browser language", async () => {
  installWindow({ stored: "zh", languages: ["en-US"] })
  try {
    const fresh = await import("../ui/i18n.js?stored-zh=1")
    assert.equal(fresh.getLanguage(), "zh")
  } finally {
    delete globalThis.window
  }
})

test("without a stored preference the browser language picks the starting copy", async () => {
  installWindow({ stored: null, languages: ["en-GB"] })
  try {
    const fresh = await import("../ui/i18n.js?browser-en=1")
    assert.equal(fresh.getLanguage(), "en")
  } finally {
    delete globalThis.window
  }

  installWindow({ stored: null, languages: ["zh-TW"] })
  try {
    const fresh = await import("../ui/i18n.js?browser-zh=1")
    assert.equal(fresh.getLanguage(), "zh")
  } finally {
    delete globalThis.window
  }

  installWindow({ stored: null, languages: ["fr-FR"] })
  try {
    const fresh = await import("../ui/i18n.js?browser-fr=1")
    assert.equal(fresh.getLanguage(), "en", "a non-Chinese locale falls back to English")
  } finally {
    delete globalThis.window
  }
})

test("an unsupported stored value and blocked storage fall back to the browser language", async () => {
  installWindow({ stored: "fr", languages: ["zh-CN"] })
  try {
    const fresh = await import("../ui/i18n.js?stored-fr=1")
    assert.equal(fresh.getLanguage(), "zh")
  } finally {
    delete globalThis.window
  }

  installWindow({ stored: "en", languages: ["zh-CN"], throwOnRead: true })
  try {
    const fresh = await import("../ui/i18n.js?storage-read-blocked=1")
    assert.equal(fresh.getLanguage(), "zh")
  } finally {
    delete globalThis.window
  }
})

test("switching language persists the choice and survives blocked storage", async () => {
  const writes = installWindow({ stored: null, languages: ["zh-CN"] })
  try {
    const fresh = await import("../ui/i18n.js?persist=1")
    fresh.setLanguage("en")
    assert.deepEqual(writes, [[i18n.LANGUAGE_STORAGE_KEY, "en"]])
    fresh.setLanguage("zh")
    assert.deepEqual(writes.at(-1), [i18n.LANGUAGE_STORAGE_KEY, "zh"])
  } finally {
    delete globalThis.window
  }

  installWindow({ stored: null, languages: ["zh-CN"], throwOnWrite: true })
  try {
    const fresh = await import("../ui/i18n.js?persist-blocked=1")
    assert.equal(fresh.setLanguage("en"), "en", "a failed write must not break the toggle")
    assert.equal(fresh.getLanguage(), "en")
  } finally {
    delete globalThis.window
  }
})
