// Página de documentação.
// O menu lateral é o próprio ContourMenu. A cada visita ele sorteia um estilo
// diferente; os botões deixam copiar o estilo atual ou sortear outro.
(() => {
  'use strict';
  const tr = window.I18N ? I18N.t : text => text;
  const raw = window.CONTOUR_DOCS;
  const data = {
    ...raw,
    sections: window.I18N ? I18N.sections(raw.sections) : raw.sections,
    titles: Object.fromEntries(Object.entries(raw.titles).map(([id, title]) => [id, tr(title)]))
  };
  const themeIsDark = () => document.documentElement.dataset.theme === 'dark';
  const $ = id => document.getElementById(id);
  const aside = $('docs-aside');
  const pages = [...document.querySelectorAll('[data-page]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- sorteio de estilo ----------
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const between = (min, max, step = 1) => Math.round((min + Math.random() * (max - min)) / step) * step;

  function hex(h, s, l) {
    const k = n => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return '#' + [0, 8, 4].map(n => Math.round(f(n) * 255).toString(16).padStart(2, '0')).join('');
  }

  // Paletas geradas a partir de um matiz, sempre com contraste suficiente
  // para ler o texto. No tema escuro, a paleta também é escura.
  function palette(h = between(0, 359)) {
    if (themeIsDark()) {
      return {
        dark: true,
        colors: {
          text: hex(h, .16, .84), canvas: hex(h, .24, .11), line: hex(h, .16, .34),
          accent: hex(h, .62, .72), active: hex(h, .32, .21), outside: hex(h, .26, .19),
          inside: hex(h, .22, .15), texture: hex(h, .22, .46)
        }
      };
    }
    return {
      dark: false,
      colors: {
        text: hex(h, .2, .26), canvas: hex(h, .35, .985), line: hex(h, .2, .78),
        accent: hex(h, .56, .35), active: hex(h, .55, .92), outside: hex(h, .34, .87),
        inside: hex(h, .32, .95), texture: hex(h, .22, .58)
      }
    };
  }

  const styles = ContourMenu.styles;
  const textures = ContourMenu.textures;
  const backgrounds = ContourMenu.backgrounds;
  const nameOf = (list, id) => {
    const entry = list.find(item => (Array.isArray(item) ? item[0] : item.id) === id);
    if (!entry) return id;
    return Array.isArray(entry) ? entry[1] : entry.name;
  };

  let current = null;
  let hue = 0;
  let dark = false;

  function randomAppearance() {
    let style;
    do style = pick(styles).id; while (current && style === current.style && styles.length > 1);
    hue = between(0, 359);
    const { colors, dark: isDark } = palette(hue);
    dark = isDark;
    return {
      style,
      connection: pick(['none', 'stem', 'elbow', 'node', 'underline']),
      ending: pick(['plain', 'return', 'dot', 'fade']),
      background: pick(backgrounds)[0],
      side: pick(['outside', 'inside', 'both']),
      texture: Math.random() < 0.2 ? 'none' : pick(textures.slice(1))[0],
      surfaceEnds: pick(['follow', 'follow', 'square', 'round', 'chamfer']),
      backgroundStrength: between(35, 85, 5),
      textureScale: between(6, 14),
      weight: pick([1, 1.25, 1.5, 1.75]),
      contrast: between(65, 100, 5),
      indent: between(12, 20),
      sectionGap: between(26, 40, 2),
      width: 280,
      fontSize: 14,
      font: pick(['sans', 'system', 'serif']),
      density: pick(['compact', 'comfortable']),
      highlight: true,
      motion: pick(['smooth', 'draw', 'flow', 'pulse']),
      duration: between(250, 550, 50),
      animateMenu: true,
      icons: pick(['none', 'outline', 'outline', 'duotone', 'duotone', 'color', 'color']),
      zoom: 1,
      colors
    };
  }

  function describe(appearance) {
    const parts = [tr(nameOf(styles, appearance.style)), tr(nameOf(backgrounds, appearance.background))];
    if (appearance.texture !== 'none') parts.push(tr(nameOf(textures, appearance.texture)));
    const icons = { outline: 'Ícones simples', duotone: 'Ícones duotone', color: 'Ícones coloridos' }[appearance.icons];
    if (icons) parts.push(tr(icons));
    return parts.join(' · ');
  }

  function paintAside(appearance) {
    aside.style.setProperty('--menu-canvas', appearance.colors.canvas);
    aside.style.setProperty('--menu-text', appearance.colors.text);
    aside.style.setProperty('--menu-accent', appearance.colors.accent);
    aside.style.setProperty('--menu-line', appearance.colors.line);
    aside.classList.toggle('is-dark', dark);
    $('style-name').textContent = describe(appearance);
  }

  // ---------- menu ----------
  const firstPage = data.order[0];
  const fromHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    return data.order.includes(id) ? id : null;
  };
  const initial = fromHash() || firstPage;
  current = randomAppearance();

  const menu = new ContourMenu('#docs-menu', {
    sections: data.sections,
    selectedId: initial,
    expandedIds: [...new Set(Object.values(data.parents))],
    ariaLabel: tr('Tópicos da documentação'),
    appearance: current,
    onSelect: ({ id }) => { if (id && data.order.includes(id)) show(id, true); }
  });
  paintAside(current);

  // Ao trocar o tema, o estilo fica e só a paleta acompanha.
  window.addEventListener('contour:theme', () => {
    const { colors, dark: isDark } = palette(hue);
    dark = isDark;
    current = { ...current, colors };
    menu.setAppearance({ colors });
    paintAside(current);
  });

  function generate() {
    current = randomAppearance();
    menu.setAppearance(current).replay();
    paintAside(current);
  }

  // ---------- páginas ----------
  function show(id, push) {
    for (const page of pages) page.hidden = page.dataset.page !== id;
    const index = data.order.indexOf(id);
    const prev = data.order[index - 1];
    const next = data.order[index + 1];
    link($('pager-prev'), prev, tr('Anterior'));
    link($('pager-next'), next, tr('Próxima'));
    document.title = data.titles[id] + ' · Contour.js';
    if (push && location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    const main = $('doc-content');
    if (push) {
      main.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' });
    }
  }

  function link(anchor, id, label) {
    anchor.hidden = !id;
    if (!id) return;
    anchor.href = '#' + id;
    anchor.innerHTML = '';
    const small = document.createElement('small');
    small.textContent = label;
    const strong = document.createElement('strong');
    strong.textContent = data.titles[id];
    anchor.append(small, strong);
  }

  function goTo(id) {
    const parent = data.parents[id];
    if (parent) menu.setExpanded(parent, true, { emit: false });
    menu.select(id, { emit: false });
    show(id, false);
  }

  // Links internos (#pagina) usam o menu, sem recarregar.
  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor) return;
    const id = anchor.getAttribute('href').slice(1);
    if (!data.order.includes(id)) return;
    event.preventDefault();
    goTo(id);
    history.pushState(null, '', '#' + id);
    window.scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' });
  });
  window.addEventListener('popstate', () => goTo(fromHash() || firstPage));

  show(initial, false);

  // ---------- galeria de ícones ----------
  for (const button of document.querySelectorAll('[data-doc-icons]')) {
    button.addEventListener('click', () => {
      document.querySelector('.doc-icon-grid').dataset.mode = button.dataset.docIcons;
      for (const other of document.querySelectorAll('[data-doc-icons]')) other.setAttribute('aria-pressed', String(other === button));
    });
  }

  // ---------- controles ----------
  let toastTimer = 0;
  function notify(message) {
    const el = $('site-status');
    el.textContent = message;
    el.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('visible'), 2600);
  }

  async function copy(text, okMessage, fileName) {
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error('clipboard');
      await navigator.clipboard.writeText(text);
      notify(okMessage);
    } catch {
      const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      notify(tr('Não deu para copiar; baixei como arquivo.'));
    }
  }

  $('new-style').addEventListener('click', generate);
  $('copy-style').addEventListener('click', () => {
    const { appearance } = menu.getConfig();
    const code = '// ' + describe(appearance) + '\n'
      + 'const appearance = ' + JSON.stringify(appearance, null, 2) + ';\n\n'
      + "const menu = new ContourMenu('#menu', { sections, appearance });\n";
    copy(code, tr('Estilo copiado. Cole no seu projeto.'), 'contour-estilo.js');
  });

  let timer = 0;
  function setAuto(on) {
    clearInterval(timer);
    timer = on ? setInterval(() => { if (!document.hidden) generate(); }, 6000) : 0;
  }
  $('auto-style').addEventListener('change', event => setAuto(event.target.checked));

  $('docs-filter').addEventListener('input', event => menu.setFilter(event.target.value));

  // Botão de copiar em cada bloco de código.
  for (const pre of document.querySelectorAll('.doc-page pre')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'doc-copy';
    button.textContent = tr('Copiar');
    button.setAttribute('aria-label', tr('Copiar exemplo de código'));
    button.addEventListener('click', () => copy((pre.querySelector('code') || pre).textContent, tr('Código copiado.'), 'contour-exemplo.txt'));
    pre.append(button);
  }
})();
