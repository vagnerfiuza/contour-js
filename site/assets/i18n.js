// Tradução da página.
//
// O HTML é escrito em português. Para inglês, assets/i18n.en.js traz um
// dicionário { "texto em português": "texto em inglês" }. A chave é o
// conteúdo do elemento (innerHTML com espaços normalizados), então
// parágrafos com <code> ou <strong> são traduzidos inteiros, na ordem certa
// das palavras. O que os scripts inserem depois (controles do Studio,
// avisos, legendas) é traduzido por um MutationObserver.
(() => {
  'use strict';
  const root = document.documentElement;
  const lang = root.dataset.lang === 'en' ? 'en' : 'pt';
  const source = lang === 'en' ? (window.CONTOUR_I18N_EN || {}) : {};
  const dict = source.strings || {};
  const patterns = (source.patterns || []).map(([pattern, template]) => [new RegExp(pattern), template]);
  // Trechos de código: só comentários e textos de exemplo mudam.
  const code = source.code || [];

  const INLINE = new Set(['B', 'STRONG', 'EM', 'I', 'CODE', 'SPAN', 'BR', 'SMALL', 'KBD', 'SUP', 'SUB']);
  const SKIP = new Set(['SCRIPT', 'STYLE', 'svg', 'SVG', 'NOSCRIPT', 'IFRAME']);
  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  const norm = text => text.replace(/\s+/g, ' ').trim();
  const hasWords = text => /[A-Za-zÀ-ÿ]{2}/.test(text);

  function lookup(text) {
    const key = norm(text);
    if (!key) return null;
    if (Object.hasOwn(dict, key)) return dict[key];
    // Mensagens com uma parte variável, como "Preset Técnico aplicado.".
    for (const [pattern, template] of patterns) {
      const match = key.match(pattern);
      if (match) return template.replace(/\$(\d)/g, (_, n) => lookup(match[n]) ?? match[n]);
    }
    // Legendas montadas por partes, como "Fora · Camadas por nível".
    for (const separator of [' · ', ' / ']) {
      if (!key.includes(separator)) continue;
      const parts = key.split(separator);
      const translated = parts.map(part => lookup(part) ?? part);
      if (translated.some((part, i) => part !== parts[i])) return translated.join(separator);
    }
    return null;
  }

  const t = text => lookup(text) ?? text;

  // Um elemento "puro" só tem formatação inline por dentro, sem links, sem
  // style inline e sem filhos com id (que algum script possa estar
  // segurando). Esses são traduzidos inteiros.
  function isPure(el) {
    for (const child of el.querySelectorAll('*')) {
      if (!INLINE.has(child.tagName) || child.id || child.hasAttribute('style')) return false;
    }
    return true;
  }

  function translateAttrs(el) {
    for (const name of ATTRS) {
      const value = el.getAttribute(name);
      if (value) {
        const next = lookup(value);
        if (next !== null && next !== value) el.setAttribute(name, next);
      }
    }
  }

  function translateText(node) {
    const next = lookup(node.nodeValue);
    if (next === null) return;
    const lead = node.nodeValue.match(/^\s*/)[0];
    const tail = node.nodeValue.match(/\s*$/)[0];
    const value = lead + next + tail;
    if (value !== node.nodeValue) node.nodeValue = value;
  }

  function walk(el) {
    if (!el || el.nodeType !== 1 || el.closest('.ct-root,[data-no-i18n],pre code')) return;
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') { translateAttrs(el); return; }
    if (SKIP.has(el.tagName)) return;
    translateAttrs(el);
    if (el.tagName === 'PRE') {
      const target = el.querySelector('code') || el;
      const before = target.innerHTML;
      const next = code.reduce((html, [from, to]) => html.split(from).join(to), before);
      if (next !== before) target.innerHTML = next;
      return;
    }
    if (el.children.length && isPure(el) && hasWords(el.textContent)) {
      const next = lookup(el.innerHTML);
      if (next !== null) {
        if (next !== norm(el.innerHTML)) el.innerHTML = next;
        for (const child of el.querySelectorAll('*')) translateAttrs(child);
        return;
      }
    }
    for (const node of [...el.childNodes]) {
      if (node.nodeType === 3) translateText(node);
      else walk(node);
    }
  }

  function translateSections(sections) {
    const map = items => items.map(item => {
      const copy = { ...item, label: t(item.label) };
      if (item.badge) copy.badge = t(item.badge);
      if (item.children) copy.children = map(item.children);
      return copy;
    });
    return sections.map(section => ({ ...section, title: t(section.title), items: map(section.items) }));
  }

  window.I18N = { lang, t, sections: translateSections };

  if (lang === 'en') {
    document.title = t(document.title);
    const description = document.querySelector('meta[name=description]');
    if (description) description.content = t(description.content);
    // Imagens com texto têm uma versão em inglês ao lado: diagram.svg -> diagram.en.svg.
    for (const img of document.querySelectorAll('img[data-i18n-src]')) img.src = img.dataset.i18nSrc;
    walk(document.body);
    new MutationObserver(mutations => {
      for (const mutation of mutations) {
        if (mutation.type === 'attributes') { translateAttrs(mutation.target); continue; }
        if (mutation.type === 'characterData') { translateText(mutation.target); continue; }
        for (const node of mutation.addedNodes) {
          if (node.nodeType === 3) {
            const parent = node.parentElement;
            if (parent && !parent.closest('.ct-root,[data-no-i18n],pre code')) {
              if (parent.childNodes.length === 1 && lookup(parent.innerHTML) !== null) walk(parent);
              else translateText(node);
            }
          } else walk(node);
        }
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  root.classList.remove('i18n-pending');
})();
