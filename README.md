# proto-shell

The prototype testing shell used in the Cockpit prototype, as a source-only React package for Vite projects. Wrap your product in it and you get:

- **Expand** button (yellow, right next to the title in each product's title card) with Escape to collapse. A web product fills the window; an app keeps its own size and is just centred. A floating button brings the prototype UI back
- **Control panel**: Dark Mode, Mobile Version (iPhone frame), Product Flows drawer, Design Change Log, your own panels and links, your own toggles
- **Product Flows**: one drawer per product (its button only shows that product's flows): use cases, edge cases and the full list of views, each one a jump to a preset
- **Design Change Log**: one markdown file per version, newest first
- **App language** switch, view tag, title, user personas (purple) and tags (neutral), free sidebar slot (hints)

Every piece is optional: leave a field out of the config and its button is not rendered.

## Install

```bash
# local (sibling folder)
npm i "file:../proto-shell"
# once the repo is on GitHub
npm i github:jarochaaa/proto-shell
```

Vite needs to read the linked folder: `server: { fs: { allow: ['..'] } }` in `vite.config.ts` when using the `file:` form.

## Use

The shell hosts **one or two products** side by side: a `web` product (fluid box) and/or an `app` (host-supplied device frame). The board scrolls horizontally when they do not fit. Each product gets its own title card, view tag (+ optional copy-link), control panel, language switch and side column.

```tsx
import { PrototypeShell, ShellButton } from 'proto-shell';
import type { ShellConfig } from 'proto-shell';

const CHANGELOG = import.meta.glob('./changelog/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

const config: ShellConfig = {
  changelog: CHANGELOG,                              // shared, v1.0.md, v1.1.md ... newest first
  products: [
    {
      id: 'web',
      title: 'My Product - Prototype',
      personas: ['Store Manager'],                   // user personas: the only purple chips
      tags: [],                                      // other neutral chips (clusters, markets...)
      viewTag: <>View <b>V1</b></>,
      copyLink: true,                                // "Copy link" next to the view tag; or () => url
      flows: { presets, activeCode, onJump },        // navigator group for this product; omit to hide
      toggles: { dark: true, phone: true },          // per product; set false when it cannot support one
      language: { value, options, onChange },        // omit to hide
      panels: [{ id: 'ia', label: 'Information Architecture', render: (close, ctx) => <MyModal onClose={close} /> }],
      links: [{ label: 'Research', href: 'https://...' }],
      controls: (ctx) => <ShellButton pressed={x} onClick={() => setX(!x)}>My toggle</ShellButton>,
      sidebar: <Hints />,
      render: ({ dark, phone }) => <MyProduct dark={dark} phone={phone} />,
    },
    {
      id: 'app',
      kind: 'app',
      title: 'My App - Prototype',
      viewTag: <>View <b>M1</b></>,
      toggles: { dark: false },                      // dark-only app: no toggle ...
      initialDark: true,                             // ... and it starts dark
      frame: (content, ctx) => <AndroidFrame>{content}</AndroidFrame>,  // host-supplied device frame
      render: (ctx) => <MyApp />,
    },
  ],
};

export default function App() {
  return <PrototypeShell config={config} />;
}
```

`dark` and `phone` are only state, per product: the product decides what to do with them (swap its theme tokens, force its mobile layout). The shell sets `data-dark` on the product box. For `kind: 'web'` the Mobile Version toggle wraps the product in `frame` (yours) or the built-in iPhone frame; for `kind: 'app'` the product is always framed. Expanding a product hides the other one; phone widths (< 1100 px) show the first product only. Each product's Product Flows button opens only its own flows. `startExpanded` is `true` (first product), a product id, or `false`.

All CSS classes are prefixed `ps-` and variables `--ps-*`, so they do not collide with the host project.

### Change log format

`# Title`, optional intro lines, `## Area` headings and `- [Visual|Interaction] change` bullets. File names `v1.0.md`, `v1.1.md`, ...

### Theming

Override the `--ps-*` variables (frame, radius, spacing, font, product background) from your design system, see the top of `src/shell.css`. Example for Cape tokens: `.stage .product { --ps-bezel: var(--cp-text-color-primary); ... }`.

### The product needs

- Dark mode only works if the product has its own dark tokens; otherwise set `toggles.dark = false`.
- Mobile Version only works if the product is responsive; the frame is 418 px wide.
- The layout is `100dvh`, no page scroll: the product must scroll inside its own container.

## Develop

```bash
npm run typecheck
```

No build step: the package ships `src/`. Bump `version` and tag a release when behaviour changes; consumers update with `npm update proto-shell`.
