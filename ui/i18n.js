// @ts-nocheck

/**
 * UI copy in the two languages the app ships with.
 *
 * Every user-facing string lives here so switching the language is one table
 * lookup. Static markup points at a key with `data-i18n`,
 * `data-i18n-placeholder`, `data-i18n-aria-label` or `data-i18n-title`;
 * JavaScript asks for a key through `t()`. Placeholders in a template are
 * `{name}` and are filled from the optional second argument.
 */
const MESSAGES = Object.freeze({
  zh: Object.freeze({
    sub: "输入任意字符串，生成一个独一无二的 GitHub 风格头像。",
    previewTitle: "头像预览",
    canvasAria: "生成的 GitHub 风格头像",
    canvasFallback: "您的浏览器不支持 HTML5 Canvas。",
    notGenerated: "尚未生成",
    statusGenerating: "正在生成…",
    statusDone: "生成完毕",
    statusFailed: "生成失败，请重试",
    controlsAria: "头像生成与导出控制",
    seedTitle: "输入种子",
    seedPlaceholder: "仓库名、用户名或任意文字",
    generate: "生成头像",
    random: "随机生成",
    settingsAria: "设置与导出",
    borderToggle: "添加边框",
    symmetryToggle: "左右对称",
    backgroundToggle: "更改背景色",
    borderWidth: "边框宽度",
    download: "保存图片",
    copyImage: "复制图片",
    copyName: "复制字符串",
    exportSize: "导出尺寸 {size}",
    borderAriaValuetext: "{width}px，导出尺寸 {size}",
    githubLinkLabel: "在 GitHub 上查看源码",
    switchToEnglish: "切换到英文",
    switchToChinese: "切换到中文",
    blank: "（空白）",
    canvasAvatarLabel: "生成的像素头像：{label}",
    statusNeedAvatar: "请先生成头像",
    statusDownloadStarted: "已开始下载",
    statusDownloadFailed: "导出图片失败，请重试",
    statusNothingToCopy: "没有可复制的字符串",
    statusNameCopied: "已复制字符串到剪贴板",
    statusNameCopyFailed: "复制字符串失败，请手动复制",
    statusImageCopyUnsupported: "当前环境不支持复制图片，请直接下载",
    statusPngUnsupported: "当前浏览器不支持复制 PNG 图片",
    statusImageCopied: "已复制图片到剪贴板",
    statusImageCopyFailed: "复制图片失败，请尝试下载",
  }),
  en: Object.freeze({
    sub: "Enter any string to generate a one-of-a-kind GitHub-style avatar.",
    previewTitle: "Avatar Preview",
    canvasAria: "Generated GitHub-style avatar",
    canvasFallback: "Your browser does not support HTML5 Canvas.",
    notGenerated: "Not generated yet",
    statusGenerating: "Generating…",
    statusDone: "Avatar generated",
    statusFailed: "Generation failed. Please try again.",
    controlsAria: "Avatar generation and export controls",
    seedTitle: "Seed",
    seedPlaceholder: "Repository name, username, or any text",
    generate: "Generate Avatar",
    random: "Randomize",
    settingsAria: "Settings and export",
    borderToggle: "Add Border",
    symmetryToggle: "Mirror Symmetry",
    backgroundToggle: "Dark Background",
    borderWidth: "Border Width",
    download: "Save Image",
    copyImage: "Copy Image",
    copyName: "Copy String",
    exportSize: "Export size {size}",
    borderAriaValuetext: "{width}px, export size {size}",
    githubLinkLabel: "View source on GitHub",
    switchToEnglish: "Switch to English",
    switchToChinese: "Switch to Chinese",
    blank: "(blank)",
    canvasAvatarLabel: "Generated pixel avatar: {label}",
    statusNeedAvatar: "Generate an avatar first.",
    statusDownloadStarted: "Download started",
    statusDownloadFailed: "Image export failed. Please try again.",
    statusNothingToCopy: "There is nothing to copy.",
    statusNameCopied: "Copied string to clipboard",
    statusNameCopyFailed: "Could not copy the string. Please copy it manually.",
    statusImageCopyUnsupported: "Image copying is not supported here. Please download instead.",
    statusPngUnsupported: "This browser does not support copying PNG images.",
    statusImageCopied: "Copied image to clipboard",
    statusImageCopyFailed: "Could not copy the image. Try downloading instead.",
  }),
})

const LANGUAGES = Object.freeze(["zh", "en"])
const DOCUMENT_LANGS = Object.freeze({ zh: "zh-CN", en: "en" })
const LANGUAGE_STORAGE_KEY = "github-avatar-language"

/**
 * The saved choice, if storage is available and holds a supported language.
 * Storage can be blocked (private mode, disabled cookies), so a failure reads
 * as "no preference" rather than breaking the toggle.
 */
function readStoredLanguage() {
  if (typeof window === "undefined") return null
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
    return LANGUAGES.includes(saved) ? saved : null
  } catch {
    return null
  }
}

/**
 * First visit: Chinese for a Chinese browser locale, English for every other
 * one. The check needs a browser window, so a DOM-less runtime falls back to
 * Chinese, the same default as the markup.
 */
function detectBrowserLanguage() {
  if (typeof window === "undefined") return "zh"
  const preferred = window.navigator?.languages?.[0] ?? window.navigator?.language ?? ""
  if (typeof preferred !== "string" || preferred === "") return "zh"
  return preferred.toLowerCase().startsWith("zh") ? "zh" : "en"
}

function resolveInitialLanguage() {
  return readStoredLanguage() ?? detectBrowserLanguage()
}

function persistLanguage(language) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
  } catch {
    // The choice still applies for this page load when storage is unavailable.
  }
}

let current = resolveInitialLanguage()
const listeners = new Set()

/** Translate a key, filling `{name}` placeholders from `vars`. */
function t(key, vars) {
  const table = MESSAGES[current] ?? MESSAGES.zh
  const template = table[key] ?? MESSAGES.zh[key] ?? key
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
  )
}

function getLanguage() {
  return current
}

/** The language the toggle button would switch to. */
function nextLanguage() {
  return current === "zh" ? "en" : "zh"
}

const STATIC_BINDINGS = Object.freeze([
  { selector: "[data-i18n]", attribute: null },
  { selector: "[data-i18n-placeholder]", attribute: "placeholder" },
  { selector: "[data-i18n-aria-label]", attribute: "aria-label" },
  { selector: "[data-i18n-title]", attribute: "title" },
])

let staticBindings = null

function collectStaticBindings() {
  const bindings = []
  for (const { selector, attribute } of STATIC_BINDINGS) {
    const keyAttribute = selector.slice(1, -1)
    for (const element of document.querySelectorAll(selector)) {
      bindings.push({ element, attribute, key: element.getAttribute(keyAttribute) })
    }
  }
  return bindings
}

/** Write the current language into the static markup. */
function applyLanguage() {
  if (typeof document === "undefined") return
  document.documentElement.lang = DOCUMENT_LANGS[current]
  // The markup is static, so the nodes each key binds to are collected once.
  staticBindings ??= collectStaticBindings()
  for (const { element, attribute, key } of staticBindings) {
    const text = t(key)
    if (attribute) element.setAttribute(attribute, text)
    else element.textContent = text
  }
}

/**
 * Switch the UI language, re-apply the static markup and notify subscribers
 * that hold dynamic text of their own (status messages, the canvas label).
 */
function setLanguage(language) {
  if (!LANGUAGES.includes(language)) return current
  current = language
  persistLanguage(language)
  applyLanguage()
  for (const listener of listeners) listener(current)
  return current
}

/** Subscribe to language changes; returns the unsubscribe function. */
function subscribeLanguage(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export {
  LANGUAGES,
  LANGUAGE_STORAGE_KEY,
  MESSAGES,
  t,
  getLanguage,
  nextLanguage,
  applyLanguage,
  setLanguage,
  subscribeLanguage,
}
