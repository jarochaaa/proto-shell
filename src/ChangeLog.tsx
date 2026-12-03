import { useEffect, useMemo, useRef, useState } from 'react';

/**
 * Design change log, one markdown file per version (v1.0.md, v1.1.md, ...). To publish a new version, add the next file:
 * the newest is always shown first. Format: `# title`, optional intro lines, `## area` headings and `- [Visual|Interaction] change` bullets.
 * The host passes the files, e.g. `import.meta.glob('./changelog/*.md', { query: '?raw', import: 'default', eager: true })`.
 */

interface Section {
  name: string;
  items: { tag: string; text: string }[];
}
interface Version {
  id: string;
  title: string;
  intro: string[];
  sections: Section[];
}

const num = (id: string) => id.replace(/^v/, '').split('.').map(Number);
const newer = (a: string, b: string) => {
  const [x, y] = [num(a), num(b)];
  return y[0] - x[0] || y[1] - x[1];
};

function parse(id: string, md: string): Version {
  const v: Version = { id, title: id, intro: [], sections: [] };
  for (const raw of md.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('## ')) v.sections.push({ name: line.slice(3), items: [] });
    else if (line.startsWith('# ')) v.title = line.slice(2);
    else if (line.startsWith('- ')) {
      const m = /^- \[(Visual|Interaction)\]\s*(.*)$/.exec(line);
      v.sections[v.sections.length - 1]?.items.push({ tag: m ? m[1] : '', text: m ? m[2] : line.slice(2) });
    } else if (!v.sections.length) v.intro.push(line);
  }
  return v;
}

const versionsFrom = (files: Record<string, string>): Version[] =>
  Object.entries(files)
    .map(([path, md]) => parse(/(?:^|\/)(v[\d.]+)\.md$/.exec(path)?.[1] ?? path, md))
    .sort((a, b) => newer(a.id, b.id));

/** `code` spans of the markdown text become <code>. */
const rich = (s: string) => s.split(/(`[^`]+`)/).map((p, i) => (p.startsWith('`') ? <code key={i}>{p.slice(1, -1)}</code> : p));

/** Floating Design change log: every published version, newest first, so developers can see what each deploy brings. */
export function ChangeLog({ files, onClose }: { files: Record<string, string>; onClose: () => void }) {
  const VERSIONS = useMemo(() => versionsFrom(files), [files]);
  const [pick, setPick] = useState('all');
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [onClose]);
  const shown = useMemo(() => (pick === 'all' ? VERSIONS : VERSIONS.filter((v) => v.id === pick)), [pick, VERSIONS]);
  return (
    <div className="ps-ia-layer">
      <div className="ps-ia-backdrop" onClick={onClose} aria-hidden />
      <div className="ps-ia-panel ps-cl-panel" role="dialog" aria-modal="true" aria-label="Design Change Log" tabIndex={-1} ref={ref}>
        <header className="ps-ia-head">
          <div>
            <h2>Design Change Log</h2>
            <p>What each published version of the prototype brings, newest first.</p>
          </div>
          <button type="button" className="ps-ia-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>
        <div className="ps-ia-tools">
          <div className="ps-ia-chips" role="group" aria-label="Version">
            {['all', ...VERSIONS.map((v) => v.id)].map((k) => (
              <button key={k} type="button" aria-pressed={pick === k} onClick={() => setPick(k)}>
                {k === 'all' ? 'All versions' : k}
              </button>
            ))}
          </div>
        </div>
        <div className="ps-ia-scroll ps-cl-scroll">
          {shown.map((v, i) => (
            <article key={v.id} className="ps-cl-ver">
              <h3>
                {v.title}
                {i === 0 && pick === 'all' && <span className="ps-cl-latest">Latest</span>}
              </h3>
              {v.intro.map((p) => (
                <p key={p} className="ps-cl-intro">
                  {rich(p)}
                </p>
              ))}
              {v.sections.map((s) => (
                <section key={s.name}>
                  <h4>{s.name}</h4>
                  <ul>
                    {s.items.map((it) => (
                      <li key={it.text}>
                        {it.tag && <span className={`ps-cl-tag ps-cl-tag--${it.tag.toLowerCase()}`}>{it.tag}</span>}
                        <span>{rich(it.text)}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
