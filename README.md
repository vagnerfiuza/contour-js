# Contour.js

Hierarchical menus drawn by a single line. The stroke follows the indent of every item, steps down when a group opens and comes back when it closes. Selection and hover use the same clip as the line, so the highlight never spills outside the contour.

Plain JavaScript, no dependencies, with TypeScript types. MIT license.

**Site and Studio:** https://vagnerfiuza.github.io/contour-js/?lang=en  
**Docs:** https://vagnerfiuza.github.io/contour-js/docs.html?lang=en (the menu there is Contour itself, with a random style on every visit)

The site is available in English and Portuguese, with a light, dark or system theme.

![How Contour works: JSON goes in, the SDK validates, measures and draws three SVG layers](site/assets/diagram.en.svg)

## Quick start

The simplest way is to load the script and point it at an element:

```html
<div id="menu"></div>
<script src="https://cdn.jsdelivr.net/gh/vagnerfiuza/contour-js@main/dist/contour-menu.js"></script>
<script>
  const menu = new ContourMenu('#menu', {
    sections: [
      {
        id: 'start',
        title: 'GET STARTED',
        items: [{ id: 'overview', label: 'Overview', icon: 'compass' }]
      },
      {
        id: 'library',
        title: 'LIBRARY',
        items: [{
          id: 'components',
          label: 'Components',
          icon: 'puzzle',
          children: [
            { id: 'buttons', label: 'Buttons', icon: 'button' },
            { id: 'forms', label: 'Forms', icon: 'form', badge: 'New' }
          ]
        }]
      }
    ],
    selectedId: 'overview',
    expandedIds: ['components'],
    appearance: { style: 'curve', side: 'both', texture: 'micro', icons: 'duotone' }
  });

  menu.on('select', ({ id, item }) => {
    // switch pages, update the URL, etc.
    console.log(id, item?.label);
  });
</script>
```

In production, replace `@main` with a tag or a commit so you don't pick up changes by accident.

The component only takes care of the menu. Routing, URLs and loading content stay with your application, wired through the `select` event.

### With npm

The package isn't on the npm registry yet, but you can install it straight from GitHub:

```sh
npm install github:vagnerfiuza/contour-js
```

```ts
import ContourMenu, { type MenuSection } from 'contour-menu-sdk';

const sections: MenuSection[] = [
  { id: 'start', title: 'Start', items: [{ id: 'home', label: 'Home' }] }
];

const menu = new ContourMenu('#menu', { sections });
```

Copying the files from `dist/` into your project works too:

| File | What for |
|---|---|
| `dist/contour-menu.js` | Classic script (global `ContourMenu`) and CommonJS |
| `dist/contour-menu.mjs` | ES module, with default and named exports |
| `dist/contour-menu.d.ts` | Types |

The CSS ships inside the SDK and is injected once per document (or per shadow root, when that applies). Every class uses the `ct-` prefix.

## Content

```ts
type MenuSection = { id: string; title: string; items: MenuItem[] };
type MenuItem = {
  id: string;
  label: string;
  icon?: IconName;  // one of the built-in icons, see below
  children?: MenuItem[];
  badge?: string;
  isNew?: boolean; // shows a badge; its default text is "Novo", set `badge` to change it
};
```

A few rules the validation enforces:

- ids are unique across the whole menu, start with a letter or digit and accept `_ - . :` (up to 80 characters);
- titles up to 100 characters, labels up to 300, badges up to 32;
- `items` and `children` can't be empty lists;
- at most 20 sections, 1,000 items and 12 levels deep.

Labels are always inserted as text, never as HTML. If the data is invalid, the SDK throws before touching the current instance. The array you passed in is never modified.

## Appearance

Everything is optional. `setAppearance()` merges with what's already configured, colors included.

| Field | Default | Values |
|---|---|---|
| `style` | `round` | `diagonal`, `square`, `curve`, `round`, `open`, `closed`, `chamfer`, `arc`, `softdiagonal`, `dash`, `dot`, `focus` |
| `connection` | `elbow` | `none`, `stem`, `elbow`, `node`, `underline` |
| `ending` | `return` | `plain`, `return`, `dot`, `fade` |
| `background` | `bands` | `none`, `wash`, `bands`, `gradient`, `shadow`, `context` |
| `side` | `outside` | `outside`, `inside`, `both` |
| `texture` | `none` | `none`, `dots`, `micro`, `rings`, `grid`, `finegrid`, `diagonal`, `reverse`, `cross`, `horizontal`, `vertical`, `waves`, `diamonds`, `checker`, `linen`, `grain` |
| `surfaceEnds` | `follow` | `follow`, `square`, `round`, `chamfer` |
| `backgroundStrength` | `55` | 10 to 100 (%) |
| `textureScale` | `8` | 4 to 24 px |
| `weight` | `1` | 0.75 to 2.5 px |
| `contrast` | `80` | 20 to 100 (line opacity, %) |
| `indent` | `14` | 10 to 26 px per level |
| `sectionGap` | `32` | 24 to 56 px |
| `width` | `304` | 260 to 380 px |
| `fontSize` | `14` | 13 to 17 px |
| `font` | `sans` | `sans`, `system`, `serif` |
| `density` | `compact` | `compact`, `comfortable`, `spacious` |
| `highlight` | `true` | colors the active segment of the line |
| `motion` | `smooth` | `none`, `smooth`, `draw`, `flow`, `pulse` |
| `duration` | `350` | 150 to 900 ms |
| `animateMenu` | `true` | animates opening/closing groups |
| `icons` | `outline` | `none`, `outline`, `duotone`, `color` |
| `zoom` | `1` | 0.75 to 1.5 |

Colors live in `appearance.colors` and must be `#RRGGBB`:

| Color | Default | Where it shows |
|---|---|---|
| `text` | `#35443d` | item text |
| `canvas` | `#ffffff` | menu background |
| `line` | `#cbd6ce` | contour |
| `accent` | `#26836b` | selected item and active segment |
| `active` | `#e5f3eb` | selected item background |
| `outside` | `#d9e8dc` | outer surface |
| `inside` | `#eff5f0` | inner surface |
| `texture` | `#87a28e` | texture pattern |

Hover is 10% `accent` mixed with 90% `canvas`.

### Icons

Any item can show an icon: set `icon` to one of the built-in names. They're drawn on a 48 grid with a 4-unit stroke and follow the item's text color, including when it's selected. The `icons` option decides how they look, without touching the content:

| `icons` | Looks like |
|---|---|
| `none` | no icons, the menu looks as it did before |
| `outline` | stroke only (default) |
| `duotone` | stroke plus a soft fill mixed from `accent` and `canvas` |
| `color` | `accent` fill with inner details in `canvas` |

Available names: `home`, `book`, `rocket`, `compass`, `layers`, `apps`, `puzzle`, `button`, `form`, `table`, `chart`, `settings`, `user`, `users`, `bell`, `search`, `star`, `heart`, `file`, `folder`, `code`, `terminal`, `palette`, `image`, `mail`, `calendar`, `lock`, `shield`, `help`, `info`, `check`, `link`, `download`, `cart`, `tag`, `flag`, `globe`, `message`, `play`, `box`, `bookmark`, `sparkle`, `bolt`, `clock`, `pin`, `database`, `cloud`, `shapes`, `text`, `list`, `eye`, `copy`, `shuffle`, `dice`. The same list is in `ContourMenu.icons`, and the [docs](https://vagnerfiuza.github.io/contour-js/docs.html?lang=en#aparencia-icones) show all of them in each mode. An unknown name fails validation.

If you'd rather not memorize tables, the [Studio](https://vagnerfiuza.github.io/contour-js/?lang=en#studio) lets you try all of this live and copies the code for you.

## API

Methods that change state return the instance itself, so you can chain them.

| Method | What it does |
|---|---|
| `update({ sections?, appearance?, selectedId?, expandedIds? })` | Updates several things at once, with validation |
| `setAppearance(appearance)` | Appearance only |
| `setSections(sections)` | Replaces the content; state that no longer exists is dropped |
| `select(id, { emit? })` | Selects an item (`null` clears it) |
| `setExpanded(id, open, { emit?, animate? })` | Opens or closes a group |
| `toggle(id, options?)` | Toggles a group |
| `expandAll(options?)` / `collapseAll(options?)` | Opens or closes everything |
| `setFilter(text)` | Filters by label, ignoring accents, keeping ancestors |
| `refresh()` | Redraws (useful when the menu was hidden) |
| `replay()` | Replays the stroke animation |
| `finishAnimations()` | Finishes pending transitions |
| `getConfig()` | Serializable copy of content, appearance and state |
| `on(event, fn)` | Registers a listener and returns a function that removes it |
| `destroy()` | Removes DOM, events, timers and observers. Safe to call more than once |

`select`, `setExpanded` and friends emit events by default. Pass `{ emit: false }` when syncing two instances, so you don't end up in a loop.

When a group is closed with the selected item inside it, the selection moves up to the group. While filtering, results stay open; clearing the filter restores the previous state.

```js
menu.setAppearance({ style: 'arc', texture: 'waves' });
menu.select('buttons', { emit: false });

// save and restore
localStorage.setItem('menu', JSON.stringify(menu.getConfig()));
const other = new ContourMenu('#other', JSON.parse(localStorage.getItem('menu')));
```

### Events

| Event | Payload |
|---|---|
| `select` | `{ id, item }` (both can be `null`) |
| `toggle` | `{ id, expanded, selectedId }` |
| `hover` | `{ id }` (`null` when leaving) |
| `layout` | `{ width, height, zoom }` |

You can pass `onSelect`, `onToggle`, `onHover` and `onLayout` straight to the constructor. The same events are also dispatched as DOM events on the mount element: `contour:select`, `contour:toggle`, `contour:hover` and `contour:layout`, with the payload in `event.detail`.

If a listener throws, the others still run and the menu keeps working; the error shows up in the console as usual.

## Accessibility

The menu is made of real `nav`, lists and `button` elements, with `aria-expanded`, `aria-controls` and `aria-current`. Tab and Enter work like any button. Up and down arrows move through the visible items, right opens a group, left closes it, Home and End jump to the first and last item.

The SVG layers are decorative and don't capture the pointer. With `prefers-reduced-motion` on, animations are turned off.

## Development

```
dist/       the SDK (the .js is the source; the .mjs is generated from it)
site/       the GitHub Pages site (index.html and docs.html)
examples/   minimal example
tests/      Node and browser tests
scripts/    .mjs generation, dark theme and site build
```

```sh
npm test             # checks the .mjs and the dark theme, and runs the DOM-free tests
npm run build        # regenerates dist/contour-menu.mjs after editing the .js
npm run build:theme  # regenerates the dark theme after changing the site CSS
npm run build:site   # builds the site into _site/
python3 -m http.server 8080 -d _site
```

The site's pages are written in Portuguese; the English translations live in `site/assets/i18n.en.js`, keyed by the original text. If you change a sentence in the HTML, update its key there too. The dark theme is generated from the light CSS by `scripts/build-theme.mjs`; one-off fixes go in `scripts/dark-tweaks.css`.

The DOM tests are in `tests/browser.html`: serve the project root over HTTP and open that file in the browser.

On every push to `main`, GitHub Actions runs the tests and publishes the site.

Mostly tested in Chrome. If something breaks in another browser, please open an issue.

## Contributing

Issues and pull requests are welcome. For bigger changes, it's worth opening an issue first so we can talk about the idea. Before sending a PR, run `npm run build` and `npm test`.

## License

[MIT](LICENSE). Use it in personal or commercial projects, modify it and share it; just keep the copyright notice.
