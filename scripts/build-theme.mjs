// Gera site/assets/theme-dark.css a partir do CSS claro do site.
//
// A ideia: cada declaração que usa cor ganha uma cópia sob
// :root[data-theme=dark], com a luminosidade da cor invertida (o matiz e a
// transparência são mantidos). Áreas que já são escuras no tema claro
// (faixa "como funciona", blocos de código, rodapé...) ficam de fora.
// No fim entram os ajustes manuais de scripts/dark-tweaks.css.
//
//   node scripts/build-theme.mjs          gera o arquivo
//   node scripts/build-theme.mjs --check  falha se estiver desatualizado
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const SOURCES = ['site/assets/site.css', 'site/assets/docs.css'];
const TWEAKS = 'scripts/dark-tweaks.css';
const OUTPUT = 'site/assets/theme-dark.css';
const PREFIX = ':root[data-theme=dark]';

// Seletores que já são escuros no tema claro e continuam iguais.
const KEEP = [
  'band-dark', 'how-', 'quickstart-code', 'code-tabs', 'code-copy', 'quick-code', 'code-keyword',
  'code-string', 'code-number', 'code-comment', 'closing-cta', 'cta-actions', 'site-footer',
  'product-footer', 'footer-brand', 'doc-page pre', 'doc-copy', 'site-status', 'skip-link',
  'capability-icon', 'docs-aside', 'style-', 'docs-filter', 'auto-toggle', 'ct-',
  '[data-theme'
];

// Compara pelo início do nome da classe: 'ct-' não pode pegar 'product-capability'.
const KEEP_RE = KEEP.map(k => new RegExp('(^|[^a-zA-Z0-9_-])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));

const COLOR = /#[0-9a-fA-F]{3,8}\b|\bwhite\b|\bblack\b/g;
const COLOR_PROPS = /color|background|border|shadow|fill|stroke|outline|^--|caret|accent|scrollbar/;

function parseHex(token) {
  if (token === 'white') return [255, 255, 255, 1];
  if (token === 'black') return [0, 0, 0, 1];
  let h = token.slice(1);
  if (h.length === 3 || h.length === 4) h = [...h].map(c => c + c).join('');
  const n = i => parseInt(h.slice(i, i + 2), 16);
  return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
}

function toHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min, s = l > .5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

function fromHsl(h, s, l) {
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map(v => Math.round(v * 255));
}

const hex2 = n => Math.round(n).toString(16).padStart(2, '0');

function invert(token) {
  const [r, g, b, alpha] = parseHex(token);
  let [h, s, l] = toHsl([r, g, b]);
  // Cinzas puros ganham um leve tom verde, para combinar com a marca.
  if (s < .06) { h = 158; s = .16; }
  // Fundos claros viram escuros, textos escuros viram claros.
  // O mapeamento não é linear para não gerar cinzas lavados no meio.
  const nl = Math.min(.94, Math.max(.07, .085 + Math.pow(1 - l, 1.05) * .86));
  const ns = l > .85 ? s * .55 : s * .85;
  const [nr, ng, nb] = fromHsl(h, ns, nl);
  return '#' + hex2(nr) + hex2(ng) + hex2(nb) + (alpha < 1 ? hex2(alpha * 255) : '');
}

// Sombra translúcida continua sombra: vira preto, um pouco mais denso.
// Uma sombra sólida costuma fazer papel de borda, então é invertida.
function shadow(token) {
  const alpha = parseHex(token)[3];
  if (alpha >= 1) return invert(token);
  return '#000000' + hex2(Math.min(1, alpha * 2.2) * 255);
}

function parse(css) {
  const nodes = [];
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open < 0) break;
    const prelude = css.slice(i, open).trim();
    let depth = 1, j = open + 1;
    while (depth && j < css.length) { if (css[j] === '{') depth++; else if (css[j] === '}') depth--; j++; }
    const body = css.slice(open + 1, j - 1);
    if (prelude.startsWith('@media') || prelude.startsWith('@supports')) nodes.push({ at: prelude, children: parse(body) });
    else if (!prelude.startsWith('@')) nodes.push({ selector: prelude, body });
    i = j;
  }
  return nodes;
}

function prefixSelector(selector) {
  return selector.split(',').map(part => {
    const s = part.trim();
    if (s === ':root' || s === 'html') return PREFIX;
    if (s.startsWith('html')) return PREFIX + s.slice(4);
    return PREFIX + ' ' + s;
  }).join(',');
}

function darkRule(node) {
  if (KEEP_RE.some(re => re.test(node.selector))) return '';
  const decls = node.body.split(';').map(d => d.trim()).filter(Boolean).flatMap(decl => {
    const colon = decl.indexOf(':');
    const prop = decl.slice(0, colon).trim();
    const value = decl.slice(colon + 1);
    if (!COLOR_PROPS.test(prop) || !COLOR.test(value)) return [];
    COLOR.lastIndex = 0;
    // "background:" com gradiente zeraria background-clip (texto em gradiente).
    const name = prop === 'background' && /gradient\(/.test(value) && !/#|\bwhite\b|\bblack\b/.test(value.replace(/gradient\([^]*\)/, '')) ? 'background-image' : prop;
    return [name + ':' + value.replace(COLOR, /shadow/.test(prop) ? shadow : invert)];
  });
  return decls.length ? prefixSelector(node.selector) + '{' + decls.join(';') + '}' : '';
}

function emit(nodes) {
  return nodes.map(node => {
    if (node.at) {
      if (node.at.includes('print')) return '';
      const inner = emit(node.children);
      return inner ? node.at + '{' + inner + '}' : '';
    }
    return darkRule(node);
  }).filter(Boolean).join('\n');
}

const generated = SOURCES.map(file => {
  const css = readFileSync(root + file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  return '/* ' + file + ' */\n' + emit(parse(css));
}).join('\n');

const output = '/* Gerado por scripts/build-theme.mjs. Não edite à mão: ajuste o CSS claro\n'
  + '   ou scripts/dark-tweaks.css e rode npm run build:theme. */\n'
  + generated + '\n\n/* ' + TWEAKS + ' */\n' + readFileSync(root + TWEAKS, 'utf8');

if (process.argv.includes('--check')) {
  if (readFileSync(root + OUTPUT, 'utf8') !== output) {
    console.error(OUTPUT + ' está desatualizado. Rode: npm run build:theme');
    process.exit(1);
  }
  console.log(OUTPUT + ' está em dia.');
} else {
  writeFileSync(root + OUTPUT, output);
  console.log(OUTPUT + ' gerado.');
}
