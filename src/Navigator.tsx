import { useState } from 'react';
import type { ReactNode } from 'react';
import type { FlowsConfig } from './types';

/** Floating dock (holds the expand button) and the Product Flows drawer. */
export function Navigator({ flows, title, open, onToggle, action }: { flows?: FlowsConfig; title: string; open: boolean; onToggle: () => void; action?: ReactNode }) {
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const toggleGroup = (k: string) => setClosed((c) => ({ ...c, [k]: !c[k] }));
  return (
    <>
      <div className="proto-dock">{action}</div>
      {flows && open && (() => {
        const { presets, activeCode, onJump, sections = [], allLabel = 'All views', subtitle } = flows;
        const byId = (id: string) => presets.find((p) => p.id === id);
        const pick = (id: string) => {
          onJump(id);
          onToggle();
        };
        const row = (id: string, key: string) => {
          const p = byId(id);
          if (!p) return null;
          return (
            <button key={key} type="button" className={activeCode === p.code ? 'is-on' : undefined} onClick={() => pick(id)}>
              <b className="proto-nav__code">{p.code}</b>
              {p.label}
            </button>
          );
        };
        const groupBtn = (k: string, name: string, count: number) => (
          <button type="button" className="proto-nav__group" aria-expanded={!closed[k]} onClick={() => toggleGroup(k)}>
            <span className="proto-nav__chev" aria-hidden />
            {name}
            <em>{count}</em>
          </button>
        );
        return (
          <div className="flows-layer">
            <div className="flows-backdrop" onClick={onToggle} aria-hidden />
            <aside className="flows-drawer" role="dialog" aria-modal="true" aria-label="Product Flows">
              <header className="flows-drawer__head">
                <div>
                  <h2>Product Flows</h2>
                  <p>{subtitle ?? title}</p>
                </div>
                <button type="button" className="ia-close" onClick={onToggle} aria-label="Close">
                  ×
                </button>
              </header>
              <nav className="proto-nav" aria-label="Prototype flow" data-open="true">
                {sections.map((s, si) => {
                  const items = s.items.filter((u) => u.presetIds.some(byId));
                  return (
                    <div key={`${s.name}-${si}`} style={{ display: 'contents' }}>
                      {groupBtn(`s${si}`, s.name, s.items.length)}
                      {!closed[`s${si}`] &&
                        items.map((u) => (
                          <div key={u.title} style={{ display: 'contents' }}>
                            <div className="proto-nav__uc">
                              {u.title}
                              {u.hint && <small>{u.hint}</small>}
                            </div>
                            {u.presetIds.map((id) => row(id, `${u.title}-${id}`))}
                          </div>
                        ))}
                    </div>
                  );
                })}
                {groupBtn('all', allLabel, presets.length)}
                {!closed.all &&
                  presets.map((p, i) => (
                    <div key={p.id} style={{ display: 'contents' }}>
                      {(i === 0 || presets[i - 1].group !== p.group) && <div className="proto-nav__sub">{p.group}</div>}
                      {row(p.id, p.id)}
                    </div>
                  ))}
              </nav>
            </aside>
          </div>
        );
      })()}
    </>
  );
}
