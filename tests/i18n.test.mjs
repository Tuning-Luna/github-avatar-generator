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

const i18n = await import("../ui/i18n.js")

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

test("Chinese is the default and placeholders are interpolated", () => {
  i18n.setLanguage("zh")
  assert.equal(i18n.getLanguage(), "zh")
  assert.equal(i18n.nextLanguage(), "en")
  assert.equal(i18n.t("exportSize", { size: "1160 × 1160px" }), "导出尺寸 1160 × 1160px")
  assert.equal(i18n.t("canvasAvatarLabel", { label: "octocat" }), "生成的像素头像：octocat")
  assert.equal(i18n.t("missingKey"), "missingKey")
})

test("switching to English rewrites text, placeholder, aria-label and title", () => {
  const nodes = installMarkup()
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
  installMarkup()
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
