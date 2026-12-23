// @ts-nocheck

// Elements the app shell owns. A setting's own controls and readouts are
// declared in its feature module instead (ui/features/), so deleting a setting
// deletes its DOM references too.
//
// One frozen map is the single source for the shell's DOM references: handlers
// and main.js import the named refs they need, and the settings host hands the
// same map to features as `ctx.ui`.
const elements = Object.freeze({
  canvas: document.getElementById("cv"),
  canvasFrame: document.getElementById("previewFrame"),
  generationForm: document.getElementById("generationForm"),
  nameInput: document.getElementById("nameInput"),
  nameLabel: document.getElementById("nameLabel"),
  status: document.getElementById("status"),
  btnGenerate: document.getElementById("btnGenerate"),
  btnRandom: document.getElementById("btnRandom"),
  btnDownload: document.getElementById("btnDownload"),
  btnCopyName: document.getElementById("btnCopyName"),
  btnCopyImage: document.getElementById("btnCopyImage"),
})

const {
  canvas,
  canvasFrame,
  generationForm,
  nameInput,
  nameLabel,
  status,
  btnGenerate,
  btnRandom,
  btnDownload,
  btnCopyName,
  btnCopyImage,
} = elements

export {
  elements,
  canvas,
  canvasFrame,
  generationForm,
  nameInput,
  nameLabel,
  status,
  btnGenerate,
  btnRandom,
  btnDownload,
  btnCopyName,
  btnCopyImage,
}
