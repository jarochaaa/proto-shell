import { useState } from 'react';
import type { ReactNode } from 'react';
import type { FlowsConfig } from './types';

export interface NavProduct {
  id: string;
  title: string;
  flows?: FlowsConfig;
}

/** Floating dock (holds the expand button) and the Product Flows drawer: one group per product, then its use cases, edge cases and full list. */
export function Navigator({ products, open, onToggle, action }: { products: NavProduct[]; open: boolean; onToggle: () => void; action?: ReactNode }) {
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const toggleGroup = (k: string) => setClosed((c) => ({ ...c, [k]: !c[k] }));
  const withFlows = products.filter((p) => p.flows);
  const multi = products.length > 1;
  return (
    <>
      <div className="ps-proto-dock">{action}</div>
      {withFlows.length > 0 && open && (
        <div className="ps-flows-layer">
          <div className="ps-flows-backdrop" onClick={onToggle} aria-hidden />
          <aside className="ps-flows-drawer" role="dialog" aria-modal="true" aria-label="Product Flows">
            <header className="ps-flows-drawer__head">
              <div>
                <h2>Product Flows</h2>
                <p>{multi ? products.map((p) => p.title).join(' · ') : (withFlows[0].flows?.subtitle ?? withFlows[0].title)}</p>
              </div>
              <button type="button" className="ps-ia-close" onClick={onToggle} aria-label="Close">
                ×
              </button>
            </header>
            <nav className="ps-proto-nav" aria-label="Prototype flow" data-open="true">
              {withFlows.map((prod) => {
                const flows = prod.flows as FlowsConfig;
                const { presets, activeCode, onJump, sections = [], allLabel = 'All views' } = flows;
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
                      <b className="ps-proto-nav__code">{p.code}</b>
                      {p.label}
                    </button>
                  );
                };
                const groupBtn = (k: string, name: string, count: number) => (
                  <button type="button" className="ps-proto-nav__group" aria-expanded={!closed[`${prod.id}:${k}`]} onClick={() => toggleGroup(`${prod.id}:${k}`)}>
                    <span className="ps-proto-nav__chev" aria-hidden />
                    {name}
                    <em>{count}</em>
                  </button>
                );
                return (
                  <div key={prod.id} style={{ display: 'contents' }}>
                    {multi && <div className="ps-proto-nav__product">{prod.title}</div>}
                    {sections.map((s, si) => {
                      const items = s.items.filter((u) => u.presetIds.some(byId));
                      return (
                        <div key={`${s.name}-${si}`} style={{ display: 'contents' }}>
                          {groupBtn(`s${si}`, s.name, s.items.length)}
                          {!closed[`${prod.id}:s${si}`] &&
                            items.map((u) => (
                              <div key={u.title} style={{ display: 'contents' }}>
                                <div className="ps-proto-nav__uc">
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
                    {!closed[`${prod.id}:all`] &&
                      presets.map((p, i) => (
                        <div key={p.id} style={{ display: 'contents' }}>
                          {(i === 0 || presets[i - 1].group !== p.group) && <div className="ps-proto-nav__sub">{p.group}</div>}
                          {row(p.id, p.id)}
                        </div>
                      ))}
                  </div>
                );
              })}
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}
