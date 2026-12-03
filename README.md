# proto-shell

The prototype testing shell used in the Cockpit prototype, as a source-only React package for Vite projects. Wrap your product in it and you get:

- **Expand** button (yellow, floating) with Escape to collapse; the product fills the window when expanded
- **Control panel**: Dark Mode, Mobile Version (iPhone frame), Product Flows drawer, Design Change Log, your own panels and links, your own toggles
- **Product Flows**: use cases, edge cases and the full list of views, each one a jump to a preset
- **Design Change Log**: one markdown file per version, newest first
- **App language** switch, view tag, title and tags, free sidebar slot (hints)

Every piece is optional: leave a field out of the config and its button is not rendered.

## Install

```bash
# local (sibling folder)
npm i "file:/Users/j.arocha/Documents/Dmarts Design/proto-shell"
# once the repo is on GitHub
npm i github:jarochaaa/proto-shell
```

Vite needs to read the linked folder: `server: { fs: { allow: ['..'] } }` in `vite.config.ts` when using the `file:` form.

## Use

```tsx
import { PrototypeShell, ShellButton } from 'proto-shell';
import type { ShellConfig } from 'proto-shell';

const CHANGELOG = import.meta.glob('./changelog/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

export default function App() {
  const config: ShellConfig = {
    title: 'My Product - Prototype',
    viewTag: <>View <b>V1</b></>,
    changelog: CHANGELOG,                        // v1.0.md, v1.1.md ... newest first
    flows: { presets, activeCode, onJump },      // omit to hide Product Flows
    toggles: { dark: true, phone: true },        // set false when the product cannot support one
    language: { value, options, onChange },      // omit to hide the language switch
    panels: [{ id: 'ia', label: 'Information Architecture', render: (close, ctx) => <MyModal onClose={close} /> }],
    links: [{ label: 'Research', href: 'https://...' }],
    controls: (ctx) => <ShellButton pressed={x} onClick={() => setX(!x)}>My toggle</ShellButton>,
    sidebar: <Hints />,
  };
  return <PrototypeShell config={config}>{({ dark, phone }) => <MyProduct dark={dark} phone={phone} />}</PrototypeShell>;
}
```

`dark` and `phone` are only state: the product decides what to do with them (swap its theme tokens, force its mobile layout). The shell sets `data-dark` on the `.product` element and wraps the product in an iPhone frame when `phone` is on.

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
