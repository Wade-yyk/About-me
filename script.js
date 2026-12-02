"use strict";

// English is the default on every visit. All translated strings are local.
const languageToggle = document.getElementById("language-toggle");
const translatedElements = [...document.querySelectorAll("[data-zh]")];
const labelledElements = [...document.querySelectorAll("[data-zh-aria-label]")];
const englishText = new Map(translatedElements.map(element => [element, element.textContent]));
const englishLabels = new Map(labelledElements.map(element => [element, element.getAttribute("aria-label")]));

languageToggle.hidden = false;
languageToggle.addEventListener("click", () => {
  const chinese = document.documentElement.lang !== "zh-CN";
  document.documentElement.lang = chinese ? "zh-CN" : "en";
  translatedElements.forEach(element => {
    element.textContent = chinese ? element.dataset.zh : englishText.get(element);
  });
  labelledElements.forEach(element => {
    element.setAttribute("aria-label", chinese ? element.dataset.zhAriaLabel : englishLabels.get(element));
  });
  languageToggle.textContent = chinese ? "English" : "中文";
  languageToggle.setAttribute("aria-label", chinese ? "切换到英文" : "Switch to Chinese");
  languageToggle.setAttribute("aria-pressed", String(chinese));
  document.title = chinese ? "Ke (Wade) Yang | 学术主页" : "Ke (Wade) Yang | Academic Homepage";
});
