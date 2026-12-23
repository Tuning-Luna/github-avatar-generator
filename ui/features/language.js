// @ts-nocheck

import { applyLanguage, nextLanguage, setLanguage, t } from "../i18n.js"

/**
 * 中英文切换 — switch the whole interface between Chinese and English.
 *
 * It changes no render or export option, so it contributes neither option set
 * and never asks for a re-render. The button shows the language it would switch
 * to, which is why its label is derived in `sync` rather than stored as static
 * copy in the markup.
 */
const languageFeature = {
  id: "language",
  label: "界面语言",
  controls: {
    toggle: { selector: "#langToggle" },
  },
  mount() {
    applyLanguage()
  },
  sync({ controls }) {
    const next = nextLanguage()
    controls.toggle.textContent = next === "en" ? "EN" : "中文"
    const label = next === "en" ? t("switchToEnglish") : t("switchToChinese")
    controls.toggle.setAttribute("aria-label", label)
    controls.toggle.setAttribute("title", label)
    controls.toggle.setAttribute("lang", next === "en" ? "en" : "zh-CN")
  },
  onChange({ syncAll }) {
    setLanguage(nextLanguage())
    // Re-run every feature's sync so readouts that compose text (the border
    // hint and aria-valuetext) are rewritten in the new language.
    syncAll()
  },
}

export { languageFeature }
