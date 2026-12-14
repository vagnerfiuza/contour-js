// Gera dist/contour-menu.mjs a partir de dist/contour-menu.js.
// O arquivo .js é a fonte: um UMD simples que expõe o global ContourMenu
// ou module.exports. Aqui só trocamos o invólucro por exports ES.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const source = readFileSync(root + 'dist/contour-menu.js', 'utf8');

const open = '(function(global){\n';
const close = '\nif(typeof module==="object"&&module.exports)module.exports=ContourMenu;else global.ContourMenu=ContourMenu;\n})(typeof globalThis!=="undefined"?globalThis:this);\n';

const start = source.indexOf(open);
const end = source.lastIndexOf(close);
if (start < 0 || end < 0) {
  console.error('Não encontrei o invólucro UMD em dist/contour-menu.js.');
  process.exit(1);
}

const banner = source.slice(0, start);
const body = source.slice(start + open.length, end);
const output = `${banner}${body}\nexport { ContourMenu };\nexport default ContourMenu;\n`;

if (process.argv.includes('--check')) {
  const current = readFileSync(root + 'dist/contour-menu.mjs', 'utf8');
  if (current !== output) {
    console.error('dist/contour-menu.mjs está desatualizado. Rode: npm run build');
    process.exit(1);
  }
  console.log('dist/contour-menu.mjs está em dia com o .js.');
} else {
  writeFileSync(root + 'dist/contour-menu.mjs', output);
  console.log('dist/contour-menu.mjs gerado.');
}
