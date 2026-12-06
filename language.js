(() => {
  const switcher = document.querySelector('.language-switch');
  const buttons = switcher.querySelectorAll('[data-language]');
  const storageKey = 'needzhonger.language';
  const translations = [];

  // The static HTML contains the English edition, including accessible labels.
  for (const [source, attribute] of [
    ['data-zh', null],
    ['data-zh-label', 'aria-label'],
    ['data-zh-alt', 'alt'],
    ['data-zh-content', 'content'],
  ]) {
    for (const element of document.querySelectorAll(`[${source}]`)) {
      translations.push({
        element,
        attribute,
        en: attribute ? element.getAttribute(attribute) : element.textContent,
        zh: element.getAttribute(source),
      });
    }
  }

  function preferredLanguage() {
    try {
      return localStorage.getItem(storageKey) === 'zh' ? 'zh' : 'en';
    } catch {
      return document.documentElement.lang;
    }
  }

  function displayLanguage(language) {
    document.documentElement.lang = language;
    for (const entry of translations) {
      if (entry.attribute) entry.element.setAttribute(entry.attribute, entry[language]);
      else entry.element.textContent = entry[language];
    }
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.language === language));
    }
    document.dispatchEvent(new Event('site-language-change'));
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const language = button.dataset.language;
      displayLanguage(language);
      try {
        localStorage.setItem(storageKey, language);
      } catch {
        // Switching still works for this page when browser storage is unavailable.
      }
    });
  }
  displayLanguage(preferredLanguage());
  switcher.hidden = false;
  window.addEventListener('pageshow', event => {
    if (event.persisted) displayLanguage(preferredLanguage());
  });
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) displayLanguage(preferredLanguage());
  });
})();
