// Monta a versão publicável do site em _site/ (é o que vai para o GitHub Pages).
// site/ tem a página; dist/ e examples/ entram como estão.
import { cpSync, rmSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = root + '_site';

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
cpSync(root + 'site', out, { recursive: true });
cpSync(root + 'dist', out + '/dist', { recursive: true });
cpSync(root + 'examples', out + '/examples', { recursive: true });

console.log('Site montado em _site/. Para ver localmente:');
console.log('  python3 -m http.server 8080 -d _site');
