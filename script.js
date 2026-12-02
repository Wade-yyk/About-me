"use strict";

// A new browser tab starts in English. Navigation in this tab keeps the choice.
const textElements = [...document.querySelectorAll("[data-zh]")];
const englishText = new Map(textElements.map(element => [element, element.textContent]));
const attributeElements = [...document.querySelectorAll("[data-zh-alt], [data-zh-aria-label]")];
const englishAttributes = new Map(attributeElements.map(element => [element, {
  alt: element.getAttribute("alt"),
  label: element.getAttribute("aria-label")
}]));
const languageButtons = [...document.querySelectorAll("[data-language]")];

function setLanguage(language) {
  const chinese = language === "zh-CN";
  document.documentElement.lang = chinese ? "zh-CN" : "en";
  textElements.forEach(element => {
    element.textContent = chinese ? element.dataset.zh : englishText.get(element);
  });
  attributeElements.forEach(element => {
    const original = englishAttributes.get(element);
    if (element.hasAttribute("data-zh-alt")) element.setAttribute("alt", chinese ? element.dataset.zhAlt : original.alt);
    if (element.hasAttribute("data-zh-aria-label")) element.setAttribute("aria-label", chinese ? element.dataset.zhAriaLabel : original.label);
  });
  languageButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.language === document.documentElement.lang)));
  try { sessionStorage.setItem("ke-yang-language", document.documentElement.lang); } catch (_) { /* The switch also works without browser storage. */ }
}

let initialLanguage = "en";
try { initialLanguage = sessionStorage.getItem("ke-yang-language") || "en"; } catch (_) { /* English is the default. */ }
setLanguage(initialLanguage);
document.querySelectorAll(".language-switch").forEach(element => { element.hidden = false; });
languageButtons.forEach(button => button.addEventListener("click", () => setLanguage(button.dataset.language)));
