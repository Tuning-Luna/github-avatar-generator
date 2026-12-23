/**
 * The elements the app binds to, and their control types, as `index.html` has
 * them. Shared by `tests/host.test.mjs` (the DOM stub) and
 * `tests/markup.test.mjs` (the contract check against the real markup), so the
 * stub and the page cannot drift apart without a test failing.
 */
const MARKUP = {
  "#cv": "canvas",
  "#previewFrame": "div",
  "#generationForm": "form",
  "#nameInput": "text",
  "#nameLabel": "p",
  "#status": "p",
  "#btnGenerate": "button",
  "#btnRandom": "button",
  "#btnDownload": "button",
  "#btnCopyName": "button",
  "#btnCopyImage": "button",
  "#langToggle": "button",
  "#whiteBorder": "checkbox",
  "#symmetric": "checkbox",
  "#invertBackground": "checkbox",
  "#borderWidth": "range",
  "#borderRow": "div",
  "#borderValue": "output",
  "#borderHint": "p",
}

export { MARKUP }
