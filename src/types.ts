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

/** What the shell hands to the product and to the extra controls. */
export interface ShellContext {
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
  /** Receives `close` and the shell state (e.g. `ctx.dark`). Render a modal using the `ia-layer` / `ia-panel` classes or your own. */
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

export interface ShellConfig {
  /** Heading of the board, e.g. "My Product - Prototype - Direction". */
  title: string;
  /** Chips next to the title (user roles, clusters...). */
  tags?: string[];
  /** Text of the view tag at the top of the side column, e.g. <>View <b>SM1</b></>. */
  viewTag?: ReactNode;
  /** Product Flows drawer + navigator. Omit to hide the button. */
  flows?: FlowsConfig;
  /** Design change log: markdown files keyed by path, e.g. `import.meta.glob('./changelog/*.md', { query: '?raw', import: 'default', eager: true })`. Omit to hide the button. */
  changelog?: Record<string, string>;
  /** Extra modal buttons (Information Architecture, concepts, ...). */
  panels?: PanelConfig[];
  /** Buttons that open an external page in a new tab. */
  links?: LinkConfig[];
  /** Extra buttons in the control panel. Build them with `ShellButton`. */
  controls?: (ctx: ShellContext) => ReactNode;
  /** Built-in toggles. Both default to true; set false when the product cannot support them. */
  toggles?: { dark?: boolean; phone?: boolean };
  /** Called after the user flips a built-in toggle (e.g. to switch the product to a skin that supports it). */
  onDarkChange?: (v: boolean) => void;
  onPhoneChange?: (v: boolean) => void;
  /** App language switch. Omit to hide it. */
  language?: LanguageConfig;
  /** Content below the controls, e.g. facilitator hints. */
  sidebar?: ReactNode;
  /** Start with only the product visible (floating button brings the prototype UI back). Default true. */
  startExpanded?: boolean;
  /** Escape collapses the expanded view unless something matching this selector is open. */
  escapeIgnoreSelector?: string;
  /** Accessible name of the product section. Default: `title`. */
  productLabel?: string;
}
