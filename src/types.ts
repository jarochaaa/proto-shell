import type { ReactNode } from 'react';

/** One jumpable view of the prototype (a preset). */
export interface FlowPreset {
  id: string;
  /** Short code shown in the navigator and the view tag, e.g. "SM10". */
  code: string;
  /** Sub-heading inside the full list. */
  group: string;
  label: string;
}

/** A titled row of the Product Flows drawer (a use case or an edge case) that points at one or more presets. */
export interface FlowItem {
  title: string;
  hint?: string;
  presetIds: string[];
}

export interface FlowsConfig {
  presets: FlowPreset[];
  /** Code of the preset that is open now. */
  activeCode: string;
  onJump: (presetId: string) => void;
  /** Optional groups above the full list, e.g. "Use cases" and "Edge cases". Items whose presets are missing are skipped. */
  sections?: { name: string; items: FlowItem[] }[];
  /** Name of the full list group. Default "All views". */
  allLabel?: string;
  subtitle?: string;
}

/** What the shell hands to a product, its controls and its panels. */
export interface ShellContext {
  /** Id of the product this context belongs to. */
  productId: string;
  dark: boolean;
  phone: boolean;
  expanded: boolean;
  setDark: (v: boolean) => void;
  setPhone: (v: boolean) => void;
  setExpanded: (v: boolean) => void;
  openFlows: () => void;
  open: (panelId: string) => void;
}

/** A button of the control panel that opens a modal or drawer owned by the host project (e.g. Information Architecture). */
export interface PanelConfig {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Receives `close` and the shell state (e.g. `ctx.dark`). Render a modal using the `ps-ia-layer` / `ps-ia-panel` classes or your own. */
  render: (close: () => void, ctx: ShellContext) => ReactNode;
}

export interface LinkConfig {
  label: string;
  href: string;
  icon?: ReactNode;
}

export interface LanguageConfig {
  value: string;
  options: { id: string; label: string }[];
  onChange: (id: string) => void;
  label?: string;
}

/** One product on the board: a web product (fluid box) or a mobile app (device frame). The shell hosts 1 or 2 of them side by side. */
export interface ProductConfig {
  /** Unique within the config. */
  id: string;
  /** 'web' = fluid box that fills the board height; 'app' = host-supplied device frame at its own size. Default 'web'. */
  kind?: 'web' | 'app';
  /** Heading of this product's title card, e.g. "Pelican - Mobile app - Prototype". */
  title: string;
  /** User personas of this product (e.g. "Store Manager"). The only chips drawn in purple. */
  personas?: string[];
  /** Other neutral chips next to the title (clusters, markets...). Never purple: personas go in `personas`. */
  tags?: string[];
  /** Text of the view tag at the top of this product's side column, e.g. <>View <b>SM1</b></>. */
  viewTag?: ReactNode;
  /** Adds a "copy link" button next to the view tag. `true` copies the current address; a function returns the address to copy (e.g. one per product). */
  copyLink?: boolean | (() => string);
  /** Renders the product. `dark` and `phone` are the toggle states of THIS product. */
  render: (ctx: ShellContext) => ReactNode;
  /**
   * Device frame supplied by the host (Android, iPhone, ...). Wraps the product when `kind` is 'app' or when the Mobile Version toggle is on.
   * Without it the shell draws its built-in iPhone frame.
   */
  frame?: (content: ReactNode, ctx: ShellContext) => ReactNode;
  /** Product Flows of this product (navigator group). Omit to hide. */
  flows?: FlowsConfig;
  /** Extra modal buttons (Information Architecture, concepts, ...). */
  panels?: PanelConfig[];
  /** Buttons that open an external page in a new tab. */
  links?: LinkConfig[];
  /** Extra buttons in this product's control panel. Build them with `ShellButton`. */
  controls?: (ctx: ShellContext) => ReactNode;
  /**
   * Built-in toggles of this product. Dark defaults to true, phone to true for 'web' and false for 'app' (an app is always framed).
   * Set dark false for a product that has a single theme; use `initialDark` for one that is dark-only.
   */
  toggles?: { dark?: boolean; phone?: boolean };
  /** Start in dark mode (for a dark-only product, together with `toggles.dark: false`). */
  initialDark?: boolean;
  /** Called after the user flips a built-in toggle (e.g. to switch the product to a skin that supports it). */
  onDarkChange?: (v: boolean) => void;
  onPhoneChange?: (v: boolean) => void;
  /** App language switch (changes the product only). Omit to hide it. */
  language?: LanguageConfig;
  /** Content below the controls, e.g. facilitator hints. */
  sidebar?: ReactNode;
  /** Accessible name of the product section. Default: `title`. */
  productLabel?: string;
}

export interface ShellConfig {
  /** One or two products, shown side by side (the board scrolls horizontally when they do not fit). */
  products: ProductConfig[];
  /** Design change log (shared): markdown files keyed by path, e.g. `import.meta.glob('./changelog/*.md', { query: '?raw', import: 'default', eager: true })`. Omit to hide the button. */
  changelog?: Record<string, string>;
  /** Start with one product expanded (full window; the floating button brings the prototype UI back). `true` expands the first product, a string expands the product with that id. Default true. */
  startExpanded?: boolean | string;
  /** Escape collapses the expanded view unless something matching this selector is open. */
  escapeIgnoreSelector?: string;
}
