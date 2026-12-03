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
const copyStatus = document.querySelector(".copy-status");
let copyNotice = null;
let copyNoticeTimer;

function renderCopyStatus() {
  if (!copyStatus || !copyNotice) return;
  const chinese = document.documentElement.lang === "zh-CN";
  copyStatus.textContent = copyNotice.copied
    ? (chinese ? "邮箱已复制" : "Email copied")
    : (chinese ? "请手动复制邮箱：" : "Please copy the email address: ") + copyNotice.email;
  copyStatus.hidden = false;
}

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
  renderCopyStatus();
  try { sessionStorage.setItem("ke-yang-language", document.documentElement.lang); } catch (_) { /* The switch also works without browser storage. */ }
}

let initialLanguage = "en";
try { initialLanguage = sessionStorage.getItem("ke-yang-language") || "en"; } catch (_) { /* English is the default. */ }
setLanguage(initialLanguage);
document.querySelectorAll(".language-switch").forEach(element => { element.hidden = false; });
languageButtons.forEach(button => button.addEventListener("click", () => setLanguage(button.dataset.language)));

function copyWithSelection(email, button) {
  const field = document.createElement("textarea");
  field.value = email;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;left:-9999px;top:0";
  document.body.append(field);
  field.select();
  let copied = false;
  try { copied = document.execCommand("copy"); } catch (_) { /* Show the address if copying is blocked. */ }
  field.remove();
  button.focus({ preventScroll: true });
  return copied;
}

document.querySelectorAll("[data-copy-email]").forEach(button => {
  button.addEventListener("click", async () => {
    const email = button.dataset.copyEmail;
    let copied = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(email);
        copied = true;
      }
    } catch (_) { /* Older browsers can use the selection fallback. */ }
    if (!copied) copied = copyWithSelection(email, button);
    clearTimeout(copyNoticeTimer);
    copyNotice = { copied, email };
    renderCopyStatus();
    if (copied) copyNoticeTimer = setTimeout(() => {
      copyNotice = null;
      if (copyStatus) copyStatus.hidden = true;
    }, 3500);
  });
});
