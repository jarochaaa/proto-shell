import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ChangeLog } from './ChangeLog';
import { IconCollapse, IconExpand, IconFlows, IconHistory, IconLink, IconMoon, IconPhone } from './icons';
import { Navigator } from './Navigator';
import { ShellButton } from './ShellButton';
import type { ShellConfig, ShellContext } from './types';

function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="iphone__screen">
      <div className="iphone__status" aria-hidden>
        <span className="iphone__time">9:41</span>
        <span className="iphone__island" />
        <span className="iphone__sys">
          <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
          <svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x="0.5" y="0.5" width="22" height="12" rx="3.5" stroke="currentColor" opacity="0.4" /><rect x="2" y="2" width="19" height="9" rx="2" fill="currentColor" /><path d="M24 4.5v4c.8-.3 1.5-1.1 1.5-2s-.7-1.7-1.5-2Z" fill="currentColor" opacity="0.5" /></svg>
        </span>
      </div>
      <div className="iphone__app">{children}</div>
      <span className="iphone__home" aria-hidden />
    </div>
  );
}

/**
 * The prototype testing shell. Wrap the product in it: it adds the expand button, the control panel (dark mode, mobile frame, product flows,
 * design change log, your own panels and links), the language switch and the side column. The product is a render prop that receives the
 * current state (`dark`, `phone`) so it can react to the toggles.
 */
export function PrototypeShell({ config, children }: { config: ShellConfig; children: (ctx: ShellContext) => ReactNode }) {
  const { title, tags, viewTag, flows, changelog, panels = [], links = [], controls, toggles, onDarkChange, onPhoneChange, language, sidebar, startExpanded = true, escapeIgnoreSelector, productLabel } = config;
  const [expanded, setExpanded] = useState(startExpanded);
  const [dark, setDarkState] = useState(false);
  const [phone, setPhoneState] = useState(false);
  const [flowsOpen, setFlowsOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [panel, setPanel] = useState<string | null>(null);

  const setDark = useCallback((v: boolean) => { setDarkState(v); onDarkChange?.(v); }, [onDarkChange]);
  const setPhone = useCallback((v: boolean) => { setPhoneState(v); onPhoneChange?.(v); }, [onPhoneChange]);

  useEffect(() => {
    if (!expanded) return;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && !(escapeIgnoreSelector && document.querySelector(escapeIgnoreSelector)) && setExpanded(false);
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [expanded, escapeIgnoreSelector]);

  const ctx: ShellContext = useMemo(
    () => ({ dark, phone, expanded, setDark, setPhone, setExpanded, openFlows: () => setFlowsOpen(true), open: setPanel }),
    [dark, phone, expanded, setDark, setPhone],
  );
  const activePanel = panels.find((p) => p.id === panel);
  const content = children(ctx);
  const label = expanded ? 'Show prototype UI' : 'Expand prototype';

  return (
    <div className={`stage${expanded ? ' stage--expanded' : ''}`}>
      <Navigator
        flows={flows}
        title={title}
        open={flowsOpen}
        onToggle={() => setFlowsOpen(!flowsOpen)}
        action={
          <button type="button" className="expand-fab" aria-label={label} data-tip={label} aria-pressed={expanded} onClick={() => setExpanded(!expanded)}>
            {expanded ? <IconCollapse /> : <IconExpand />}
          </button>
        }
      />
      <div className="board">
        <section className="board__web" aria-label={productLabel ?? title}>
          <header className="board__title">
            <h2>{title}</h2>
            {tags && tags.length > 0 && (
              <div className="board__tags">
                {tags.map((r) => (
                  <span key={r} className="board__tag board__tag--user">
                    <b>{r}</b>
                  </span>
                ))}
              </div>
            )}
          </header>
          <div className="board__row">
            <div className={`product${phone ? ' product--phone iphone' : ''}`} data-dark={dark ? '' : undefined}>
              {phone ? <PhoneFrame>{content}</PhoneFrame> : content}
            </div>
            <div className="side">
              {viewTag && <div className="view-tag">{viewTag}</div>}
              <div className="proto-grid" role="group" aria-label="Prototype controls">
                {panels.map((p) => (
                  <ShellButton key={p.id} icon={p.icon} haspopup onClick={() => setPanel(p.id)}>
                    {p.label}
                  </ShellButton>
                ))}
                {changelog && (
                  <ShellButton icon={<IconHistory />} haspopup onClick={() => setLogOpen(true)}>
                    Design Change Log
                  </ShellButton>
                )}
                {links.map((l) => (
                  <ShellButton key={l.href} icon={l.icon ?? <IconLink />} onClick={() => window.open(l.href, '_blank', 'noopener,noreferrer')}>
                    {l.label}
                  </ShellButton>
                ))}
                {controls?.(ctx)}
                {toggles?.phone !== false && (
                  <ShellButton icon={<IconPhone />} pressed={phone} onClick={() => setPhone(!phone)}>
                    Mobile Version
                  </ShellButton>
                )}
                {flows && (
                  <ShellButton icon={<IconFlows />} onClick={() => setFlowsOpen(true)}>
                    Product Flows
                  </ShellButton>
                )}
                {toggles?.dark !== false && (
                  <ShellButton icon={<IconMoon />} pressed={dark} onClick={() => setDark(!dark)}>
                    Dark Mode
                  </ShellButton>
                )}
              </div>
              {language && (
                <div className="lang-switch" role="group" aria-label="App language">
                  <span>{language.label ?? 'App language'}</span>
                  <div className="lang-switch__opts">
                    {language.options.map((l) => (
                      <button key={l.id} type="button" aria-pressed={language.value === l.id} onClick={() => language.onChange(l.id)}>
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {sidebar}
            </div>
          </div>
        </section>
      </div>
      {logOpen && changelog && <ChangeLog files={changelog} onClose={() => setLogOpen(false)} />}
      {activePanel?.render(() => setPanel(null), ctx)}
    </div>
  );
}
