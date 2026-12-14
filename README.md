# Contour.js

Menus hierárquicos desenhados por uma linha só. O traço acompanha o recuo de cada item, desce quando um grupo abre e volta quando fecha. Seleção e hover usam o mesmo recorte da linha, então o destaque nunca "vaza" para fora do contorno.

É JavaScript puro, sem dependências, com tipos TypeScript. Licença MIT.

**Site e Studio:** https://vagnerfiuza.github.io/contour-js/  
**Documentação:** https://vagnerfiuza.github.io/contour-js/docs.html (o menu de lá é o próprio Contour, com um estilo sorteado a cada visita)

![Como o Contour funciona: JSON entra, a SDK valida, mede e desenha três camadas SVG](site/assets/diagram.svg)

## Uso rápido

A forma mais simples é carregar o script e apontar para um elemento:

```html
<div id="menu"></div>
<script src="https://cdn.jsdelivr.net/gh/vagnerfiuza/contour-js@main/dist/contour-menu.js"></script>
<script>
  const menu = new ContourMenu('#menu', {
    sections: [
      {
        id: 'inicio',
        title: 'COMECE AQUI',
        items: [{ id: 'visao', label: 'Visão geral' }]
      },
      {
        id: 'biblioteca',
        title: 'BIBLIOTECA',
        items: [{
          id: 'componentes',
          label: 'Componentes',
          children: [
            { id: 'botoes', label: 'Botões' },
            { id: 'formularios', label: 'Formulários', badge: 'Novo' }
          ]
        }]
      }
    ],
    selectedId: 'visao',
    expandedIds: ['componentes'],
    appearance: { style: 'curve', side: 'both', texture: 'micro' }
  });

  menu.on('select', ({ id, item }) => {
    // aqui você troca de página, atualiza a URL etc.
    console.log(id, item?.label);
  });
</script>
```

Em produção, troque `@main` por uma tag ou um commit, para não receber mudanças sem querer.

O componente cuida só do menu. Roteamento, URL e carregamento de conteúdo ficam com a sua aplicação, ligados pelo evento `select`.

### Com npm

O pacote ainda não está publicado no registro do npm, mas dá para instalar direto do GitHub:

```sh
npm install github:vagnerfiuza/contour-js
```

```ts
import ContourMenu, { type MenuSection } from 'contour-menu-sdk';

const sections: MenuSection[] = [
  { id: 'inicio', title: 'Início', items: [{ id: 'home', label: 'Home' }] }
];

const menu = new ContourMenu('#menu', { sections });
```

Também funciona copiando os arquivos de `dist/` para o seu projeto:

| Arquivo | Para quê |
|---|---|
| `dist/contour-menu.js` | Script clássico (global `ContourMenu`) e CommonJS |
| `dist/contour-menu.mjs` | Módulo ES, com export default e nomeado |
| `dist/contour-menu.d.ts` | Tipos |

O CSS vem dentro da SDK e é injetado uma única vez no documento (ou no shadow root, se for o caso). Todas as classes usam o prefixo `ct-`.

## Conteúdo

```ts
type MenuSection = { id: string; title: string; items: MenuItem[] };
type MenuItem = {
  id: string;
  label: string;
  children?: MenuItem[];
  badge?: string;
  isNew?: boolean; // atalho para o badge "Novo"
};
```

Algumas regras que a validação aplica:

- ids são únicos no menu inteiro, começam com letra ou número e aceitam `_ - . :` (até 80 caracteres);
- títulos até 100 caracteres, labels até 300, badges até 32;
- `items` e `children` não podem ser listas vazias;
- no máximo 20 seções, 1.000 itens e 12 níveis de profundidade.

Labels são sempre inseridas como texto, nunca como HTML. Se os dados forem inválidos, a SDK lança um erro antes de mexer na instância atual. O array que você passou não é alterado.

## Aparência

Tudo é opcional. `setAppearance()` mescla com o que já está configurado, inclusive as cores.

| Campo | Padrão | Valores |
|---|---|---|
| `style` | `round` | `diagonal`, `square`, `curve`, `round`, `open`, `closed`, `chamfer`, `arc`, `softdiagonal`, `dash`, `dot`, `focus` |
| `connection` | `elbow` | `none`, `stem`, `elbow`, `node`, `underline` |
| `ending` | `return` | `plain`, `return`, `dot`, `fade` |
| `background` | `bands` | `none`, `wash`, `bands`, `gradient`, `shadow`, `context` |
| `side` | `outside` | `outside`, `inside`, `both` |
| `texture` | `none` | `none`, `dots`, `micro`, `rings`, `grid`, `finegrid`, `diagonal`, `reverse`, `cross`, `horizontal`, `vertical`, `waves`, `diamonds`, `checker`, `linen`, `grain` |
| `surfaceEnds` | `follow` | `follow`, `square`, `round`, `chamfer` |
| `backgroundStrength` | `55` | 10 a 100 (%) |
| `textureScale` | `8` | 4 a 24 px |
| `weight` | `1` | 0,75 a 2,5 px |
| `contrast` | `80` | 20 a 100 (opacidade da linha, %) |
| `indent` | `14` | 10 a 26 px por nível |
| `sectionGap` | `32` | 24 a 56 px |
| `width` | `304` | 260 a 380 px |
| `fontSize` | `14` | 13 a 17 px |
| `font` | `sans` | `sans`, `system`, `serif` |
| `density` | `compact` | `compact`, `comfortable`, `spacious` |
| `highlight` | `true` | colore o trecho ativo da linha |
| `motion` | `smooth` | `none`, `smooth`, `draw`, `flow`, `pulse` |
| `duration` | `350` | 150 a 900 ms |
| `animateMenu` | `true` | anima abrir/fechar grupos |
| `zoom` | `1` | 0,75 a 1,5 |

As cores ficam em `appearance.colors` e precisam estar no formato `#RRGGBB`:

| Cor | Padrão | Onde aparece |
|---|---|---|
| `text` | `#35443d` | texto dos itens |
| `canvas` | `#ffffff` | fundo do menu |
| `line` | `#cbd6ce` | contorno |
| `accent` | `#26836b` | item selecionado e trecho ativo |
| `active` | `#e5f3eb` | fundo do item selecionado |
| `outside` | `#d9e8dc` | superfície externa |
| `inside` | `#eff5f0` | superfície interna |
| `texture` | `#87a28e` | desenho da textura |

O hover é 10% de `accent` misturado com 90% de `canvas`.

Se você não quer decorar tabela, o [Studio](https://vagnerfiuza.github.io/contour-js/#studio) deixa testar tudo isso ao vivo e copia o código pronto.

## API

Os métodos que alteram estado devolvem a própria instância, então dá para encadear.

| Método | O que faz |
|---|---|
| `update({ sections?, appearance?, selectedId?, expandedIds? })` | Atualiza várias coisas de uma vez, com validação |
| `setAppearance(appearance)` | Só a aparência |
| `setSections(sections)` | Troca o conteúdo; estados que deixaram de existir são descartados |
| `select(id, { emit? })` | Seleciona um item (`null` limpa) |
| `setExpanded(id, aberto, { emit?, animate? })` | Abre ou fecha um grupo |
| `toggle(id, opções?)` | Alterna um grupo |
| `expandAll(opções?)` / `collapseAll(opções?)` | Abre ou fecha tudo |
| `setFilter(texto)` | Filtra pelo label, sem diferenciar acentos, mantendo os ancestrais |
| `refresh()` | Recalcula o desenho (útil quando o menu estava escondido) |
| `replay()` | Repete a animação do traço |
| `finishAnimations()` | Termina transições pendentes |
| `getConfig()` | Cópia serializável de conteúdo, aparência e estado |
| `on(evento, fn)` | Registra um listener e devolve a função que remove |
| `destroy()` | Remove DOM, eventos, timers e observers. Pode chamar mais de uma vez |

`select`, `setExpanded` e companhia emitem eventos por padrão. Passe `{ emit: false }` quando estiver sincronizando duas instâncias, para não entrar em loop.

Quando um grupo é fechado com o item selecionado dentro, a seleção sobe para o grupo. Durante uma busca os resultados ficam abertos; limpar a busca restaura o estado anterior.

```js
menu.setAppearance({ style: 'arc', texture: 'waves' });
menu.select('botoes', { emit: false });

// guardar e restaurar
localStorage.setItem('menu', JSON.stringify(menu.getConfig()));
const outro = new ContourMenu('#outro', JSON.parse(localStorage.getItem('menu')));
```

### Eventos

| Evento | Payload |
|---|---|
| `select` | `{ id, item }` (os dois podem ser `null`) |
| `toggle` | `{ id, expanded, selectedId }` |
| `hover` | `{ id }` (`null` ao sair) |
| `layout` | `{ width, height, zoom }` |

Dá para passar `onSelect`, `onToggle`, `onHover` e `onLayout` direto no construtor. Os mesmos eventos também saem como eventos DOM no elemento de montagem: `contour:select`, `contour:toggle`, `contour:hover` e `contour:layout`, com o payload em `event.detail`.

Se um listener lançar erro, os outros continuam sendo chamados e o menu não trava; o erro aparece no console normalmente.

## Acessibilidade

O menu é feito de `nav`, listas e `button` de verdade, com `aria-expanded`, `aria-controls` e `aria-current`. Tab e Enter funcionam como em qualquer botão. Setas para cima e para baixo andam pelos itens visíveis, direita abre um grupo, esquerda fecha, Home e End vão para o primeiro e o último.

As camadas SVG são decorativas e não capturam o mouse. Com `prefers-reduced-motion` ativo, as animações são desligadas.

## Desenvolvimento

```
dist/       a SDK (o .js é a fonte; o .mjs é gerado a partir dele)
site/       o site do GitHub Pages (index.html e docs.html)
examples/   exemplo mínimo
tests/      testes em Node e no navegador
scripts/    geração do .mjs, do tema escuro e montagem do site
```

```sh
npm test             # confere o .mjs e o tema escuro, e roda os testes sem DOM
npm run build        # regenera dist/contour-menu.mjs depois de editar o .js
npm run build:theme  # regenera o tema escuro depois de mexer no CSS do site
npm run build:site   # monta o site em _site/
python3 -m http.server 8080 -d _site
```

O site tem tema claro, escuro ou do sistema, e está em português e inglês (botão no topo da página). O texto das páginas é escrito em português; as traduções ficam em `site/assets/i18n.en.js`, com o texto original como chave. O tema escuro é gerado a partir do CSS claro por `scripts/build-theme.mjs`; correções pontuais vão em `scripts/dark-tweaks.css`.

Os testes de DOM ficam em `tests/browser.html`: sirva a raiz do projeto por HTTP e abra o arquivo no navegador.

A cada push na `main`, o GitHub Actions roda os testes e publica o site.

Testado principalmente no Chrome. Se algo quebrar em outro navegador, abre uma issue.

## Contribuindo

Issues e pull requests são bem-vindos. Para mudanças maiores, vale abrir uma issue antes para a gente conversar sobre a ideia. Antes de mandar o PR, rode `npm run build` e `npm test`.

## Licença

[MIT](LICENSE). Pode usar em projeto pessoal ou comercial, modificar e redistribuir; só mantenha o aviso de copyright.
