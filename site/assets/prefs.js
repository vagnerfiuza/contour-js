// Preferências de tema (sistema, claro, escuro) e idioma (pt, en).
// O tema muda na hora; o idioma recarrega a página, porque o Studio monta
// boa parte da interface por script.
//
// O valor inicial é aplicado bem cedo, por um <script> no <head> de cada
// página, para não piscar o tema ou o idioma errado.
(() => {
  'use strict';
  const root = document.documentElement;
  const t = window.I18N ? window.I18N.t : text => text;
  const store = {
    get: key => { try { return localStorage.getItem(key); } catch { return null; } },
    set: (key, value) => { try { localStorage.setItem(key, value); } catch {} }
  };
  const system = matchMedia('(prefers-color-scheme: dark)');

  function resolve(pref) {
    return pref === 'dark' || (pref === 'system' && system.matches) ? 'dark' : 'light';
  }

  function applyTheme(pref) {
    const theme = resolve(pref);
    root.dataset.themePref = pref;
    const changed = root.dataset.theme !== theme;
    root.dataset.theme = theme;
    if (changed) window.dispatchEvent(new CustomEvent('contour:theme', { detail: { theme } }));
  }

  system.addEventListener('change', () => applyTheme(root.dataset.themePref || 'system'));

  // ---------- interface ----------
  const icons = {
    system: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="3.5" width="15" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M7 16.5h6M10 13.5v3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    light: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6 16 16M4 16l1.4-1.4M14.6 5.4 16 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    dark: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16.5 12.3A7 7 0 0 1 7.7 3.5a7 7 0 1 0 8.8 8.8Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>'
  };

  const nav = document.querySelector('.site-nav');
  if (!nav) return;
  const anchor = nav.querySelector('.site-github');

  const wrap = document.createElement('div');
  wrap.className = 'prefs';
  wrap.innerHTML = `
    <button type="button" class="prefs-button" aria-expanded="false" aria-controls="prefs-panel">
      <span class="prefs-theme-icon"></span><span class="prefs-lang"></span>
    </button>
    <div class="prefs-panel" id="prefs-panel" hidden>
      <fieldset class="prefs-group"><legend></legend><div class="prefs-options" data-group="theme"></div></fieldset>
      <fieldset class="prefs-group"><legend></legend><div class="prefs-options" data-group="lang"></div></fieldset>
    </div>`;
  if (anchor) nav.insertBefore(wrap, anchor); else nav.append(wrap);

  const button = wrap.querySelector('.prefs-button');
  const panel = wrap.querySelector('.prefs-panel');
  const [themeLegend, langLegend] = wrap.querySelectorAll('legend');
  themeLegend.textContent = t('Tema');
  langLegend.textContent = t('Idioma');
  button.setAttribute('aria-label', t('Tema e idioma'));
  button.title = t('Tema e idioma');

  function option(group, value, label, icon, checked) {
    const id = 'prefs-' + group + '-' + value;
    const el = document.createElement('label');
    el.className = 'prefs-option';
    el.htmlFor = id;
    el.innerHTML = `<input type="radio" name="prefs-${group}" id="${id}" value="${value}"${checked ? ' checked' : ''}>${icon || ''}<span></span>`;
    el.querySelector('span').textContent = label;
    wrap.querySelector(`[data-group="${group}"]`).append(el);
    return el.querySelector('input');
  }

  const pref = root.dataset.themePref || 'system';
  for (const [value, label] of [['system', 'Sistema'], ['light', 'Claro'], ['dark', 'Escuro']]) {
    option('theme', value, t(label), icons[value], value === pref).addEventListener('change', () => {
      store.set('contour:theme', value);
      applyTheme(value);
      syncButton();
    });
  }

  const lang = root.dataset.lang === 'en' ? 'en' : 'pt';
  for (const [value, label] of [['pt', 'Português'], ['en', 'English']]) {
    option('lang', value, label, '', value === lang).addEventListener('change', () => {
      store.set('contour:lang', value);
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      // Com #âncora na URL, location.replace para o mesmo endereço só rola a
      // página e não recarrega. Atualiza a URL e força o recarregamento.
      history.replaceState(history.state, '', url.href);
      location.reload();
    });
  }

  function syncButton() {
    button.querySelector('.prefs-theme-icon').innerHTML = icons[root.dataset.themePref || 'system'];
    button.querySelector('.prefs-lang').textContent = lang.toUpperCase();
  }
  syncButton();

  function setOpen(open) {
    panel.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    if (open) panel.querySelector('input:checked')?.focus();
  }
  button.addEventListener('click', () => setOpen(panel.hidden));
  document.addEventListener('click', event => { if (!wrap.contains(event.target)) setOpen(false); });
  wrap.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) { setOpen(false); button.focus(); }
  });
})();
