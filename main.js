// @ts-nocheck

import {
  btnCopyImage,
  btnCopyName,
  btnDownload,
  btnRandom,
  generationForm,
  nameInput,
} from "./ui/elements.js"
import {
  copyImage,
  copyName,
  download,
  generate,
  random,
  randomName,
  refreshLanguage,
  renderFor,
  rerender,
} from "./ui/handlers.js"
import { mountFeatures } from "./ui/features/host.js"
import { subscribeLanguage } from "./ui/i18n.js"

function handleAsync(action) {
  return (event) => {
    event?.preventDefault()
    void action(event)
  }
}

generationForm.addEventListener("submit", handleAsync(generate))
btnRandom.addEventListener("click", handleAsync(random))
btnDownload.addEventListener("click", handleAsync(download))
btnCopyName.addEventListener("click", handleAsync(copyName))
btnCopyImage.addEventListener("click", handleAsync(copyImage))

// Settings mount before the first render: the render and export option sets are
// collected from them, so a setting that is not bound yet would render with its
// default instead of its control's value.
mountFeatures({ rerender })
subscribeLanguage(refreshLanguage)

const initialName = randomName()
nameInput.value = initialName
void renderFor(initialName)
