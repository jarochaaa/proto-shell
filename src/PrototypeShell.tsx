import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { ChangeLog } from './ChangeLog';
import { IconCollapse, IconExpand, IconFlows, IconHistory, IconLink, IconMoon, IconPhone } from './icons';
import { Navigator } from './Navigator';
import { ShellButton } from './ShellButton';
import type { ProductConfig, ShellConfig, ShellContext } from './types';

function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="ps-iphone__screen">
      <div className="ps-iphone__status" aria-hidden>
        <span className="ps-iphone__time">9:41</span>
        <span className="ps-iphone__island" />
        <span className="ps-iphone__sys">
          <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
          <svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x="0.5" y="0.5" width="22" height="12" rx="3.5" stroke="currentColor" opacity="0.4" /><rect x="2" y="2" width="19" height="9" rx="2" fill="currentColor" /><path d="M24 4.5v4c.8-.3 1.5-1.1 1.5-2s-.7-1.7-1.5-2Z" fill="currentColor" opacity="0.5" /></svg>
        </span>
      </div>
      <div className="ps-iphone__app">{children}</div>
      <span className="ps-iphone__home" aria-hidden />
    </div>
  );
}

/**
 * The prototype testing shell. Give it 1 or 2 products (a web product and/or a mobile app) and it adds, per product, a title card,
 * view tag, control panel (dark mode, mobile frame, product flows, your own panels and links) and side column, plus the shared expand button
 * and design change log. Products render through `render(ctx)`; `ctx.dark` and `ctx.phone` are their toggle states.
 */
export function PrototypeShell({ config }: { config: ShellConfig }) {
  const { products, changelog, startExpanded = true, escapeIgnoreSelector } = config;
  const [expandedId, setExpandedId] = useState<string | null>(startExpanded ? (typeof startExpanded === 'string' ? startExpanded : (products[0]?.id ?? null)) : null);
  const expanded = expandedId !== null;
  const [state, setState] = useState<Record<string, { dark: boolean; phone: boolean }>>(() => Object.fromEntries(products.map((p) => [p.id, { dark: !!p.initialDark, phone: false }])));
  const [flowsFor, setFlowsFor] = useState<string | null>(null);
  const [logOpen, setLogOpen] = useState(false);
  const [panel, setPanel] = useState<{ product: string; id: string } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (!expanded) return;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && !(escapeIgnoreSelector && document.querySelector(escapeIgnoreSelector)) && setExpandedId(null);
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [expanded, escapeIgnoreSelector]);

  const ctxOf = (p: ProductConfig): ShellContext => {
    const st = state[p.id] ?? { dark: !!p.initialDark, phone: false };
    const patch = (k: 'dark' | 'phone', v: boolean) => setState((s) => ({ ...s, [p.id]: { ...(s[p.id] ?? st), [k]: v } }));
    return {
      productId: p.id,
      dark: st.dark,
      phone: st.phone,
      expanded: expandedId === p.id,
      setDark: (v) => (patch('dark', v), p.onDarkChange?.(v)),
      setPhone: (v) => (patch('phone', v), p.onPhoneChange?.(v)),
      setExpanded: (v) => setExpandedId((c) => (v ? p.id : c === p.id ? null : c)),
      openFlows: () => setFlowsFor(p.id),
      open: (id) => setPanel({ product: p.id, id }),
    };
  };

  const copy = async (p: ProductConfig) => {
    const url = typeof p.copyLink === 'function' ? p.copyLink() : window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(p.id);
      window.setTimeout(() => setCopied((c) => (c === p.id ? null : c)), 1500);
    } catch {
      // Clipboard API blocked (iframe, insecure origin): fall back to a hidden textarea.
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      setCopied(ok ? p.id : null);
      if (ok) window.setTimeout(() => setCopied((c) => (c === p.id ? null : c)), 1500);
    }
  };

  const active = panel ? products.find((p) => p.id === panel.product) : undefined;
  const activePanel = active?.panels?.find((x) => x.id === panel?.id);

  return (
    <div className={`ps-stage${expanded ? ` ps-stage--expanded ps-stage--expanded-${products.find((p) => p.id === expandedId)?.kind ?? 'web'}` : ''}`}>
      <Navigator
        products={products.filter((p) => p.id === flowsFor).map((p) => ({ id: p.id, title: p.title, flows: p.flows }))}
        open={flowsFor !== null}
        onToggle={() => setFlowsFor(null)}
        action={
          expanded && (
            <button type="button" className="ps-expand-fab" aria-label="Show prototype UI" data-tip="Show prototype UI" aria-pressed onClick={() => setExpandedId(null)}>
              <IconCollapse />
            </button>
          )
        }
      />
      <div className={`ps-board${products.length > 1 ? ' ps-board--multi' : ''}`}>
        {products.map((p, index) => {
          const kind = p.kind ?? 'web';
          const ctx = ctxOf(p);
          const showPhone = kind === 'app' || ctx.phone;
          const framed = showPhone && !!p.frame;
          const content = p.render(ctx);
          const darkToggle = p.toggles?.dark !== false;
          const phoneToggle = p.toggles?.phone ?? kind === 'web';
          const builtIn = showPhone && !p.frame;
          return (
            <section key={p.id} className={`ps-board__web ps-board__web--${kind}${expandedId === p.id ? ' is-expanded' : ''}`} aria-label={p.productLabel ?? p.title}>
              <header className="ps-board__title">
                <div className="ps-board__title-text">
                  <div className="ps-board__title-head">
                    <h2>{p.title}</h2>
                    <button type="button" className="ps-expand-fab ps-expand-fab--title" aria-label="Expand prototype" data-tip="Expand prototype" onClick={() => setExpandedId(p.id)}>
                      <IconExpand />
                    </button>
                  </div>
                  {((p.personas && p.personas.length > 0) || (p.tags && p.tags.length > 0)) && (
                    <div className="ps-board__tags">
                      {p.personas?.map((r) => (
                        <span key={`persona-${r}`} className="ps-board__tag ps-board__tag--user">
                          <b>{r}</b>
                        </span>
                      ))}
                      {p.tags?.map((r) => (
                        <span key={`tag-${r}`} className="ps-board__tag">
                          {r}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </header>
              <div className="ps-board__row">
                <div className={`ps-product${kind === 'app' ? ' ps-product--app' : ''}${builtIn ? ' ps-product--phone ps-iphone' : ''}${framed ? ' ps-product--framed' : ''}`} data-dark={ctx.dark ? '' : undefined}>
                  {builtIn ? <PhoneFrame>{content}</PhoneFrame> : framed ? p.frame?.(content, ctx) : content}
                </div>
                <div className="ps-side">
                  {(p.viewTag || p.copyLink) && (
                    <div className="ps-view-tag-row">
                      {p.viewTag && <div className="ps-view-tag">{p.viewTag}</div>}
                      {p.copyLink && (
                        <button type="button" className="ps-copy-link" onClick={() => void copy(p)}>
                          {copied === p.id ? 'Copied' : 'Copy link'}
                        </button>
                      )}
                    </div>
                  )}
                  <div className="ps-proto-grid" role="group" aria-label={`${p.title} controls`}>
                    {p.panels?.map((x) => (
                      <ShellButton key={x.id} icon={x.icon} haspopup onClick={() => setPanel({ product: p.id, id: x.id })}>
                        {x.label}
                      </ShellButton>
                    ))}
                    {changelog && index === 0 && (
                      <ShellButton icon={<IconHistory />} haspopup onClick={() => setLogOpen(true)}>
                        Design Change Log
                      </ShellButton>
                    )}
                    {p.links?.map((l) => (
                      <ShellButton key={l.href} icon={l.icon ?? <IconLink />} onClick={() => window.open(l.href, '_blank', 'noopener,noreferrer')}>
                        {l.label}
                      </ShellButton>
                    ))}
                    {p.controls?.(ctx)}
                    {phoneToggle && (
                      <ShellButton icon={<IconPhone />} pressed={ctx.phone} onClick={() => ctx.setPhone(!ctx.phone)}>
                        Mobile Version
                      </ShellButton>
                    )}
                    {p.flows && (
                      <ShellButton icon={<IconFlows />} onClick={() => setFlowsFor(p.id)}>
                        Product Flows
                      </ShellButton>
                    )}
                    {darkToggle && (
                      <ShellButton icon={<IconMoon />} pressed={ctx.dark} onClick={() => ctx.setDark(!ctx.dark)}>
                        Dark Mode
                      </ShellButton>
                    )}
                  </div>
                  {p.language && (
                    <div className="ps-lang-switch" role="group" aria-label="App language">
                      <span>{p.language.label ?? 'App language'}</span>
                      <div className="ps-lang-switch__opts">
                        {p.language.options.map((l) => (
                          <button key={l.id} type="button" aria-pressed={p.language?.value === l.id} onClick={() => p.language?.onChange(l.id)}>
                            {l.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {p.sidebar}
                </div>
              </div>
            </section>
          );
        })}
      </div>
      {logOpen && changelog && <ChangeLog files={changelog} onClose={() => setLogOpen(false)} />}
      {active && activePanel?.render(() => setPanel(null), ctxOf(active))}
    </div>
  );
}
