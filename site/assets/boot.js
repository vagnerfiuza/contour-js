// Utilidades compartilhadas pela página.
// O Studio exporta um HTML que funciona sozinho; para isso ele precisa do
// código da SDK em texto. Buscamos o mesmo arquivo que a página já carregou.
// Se a busca falhar (ex.: arquivo aberto via file://), o HTML exportado
// aponta para a cópia publicada no GitHub Pages.
(() => {
  'use strict';
  const PUBLISHED = 'https://vagnerfiuza.github.io/contour-js/dist/contour-menu.js';
  const local = new URL('dist/contour-menu.js', location.href).href;
  const site = { source: null };
  const close = '<' + '/script>';

  fetch(local)
    .then(response => (response.ok ? response.text() : null))
    .then(text => { site.source = text; })
    .catch(() => {});

  site.sdkScript = () => site.source
    ? '<script>\n' + site.source + '\n' + close
    : '<script src="' + PUBLISHED + '">' + close;

  window.ContourSite = site;
})();
