import type { ReactNode } from 'react';

/** A button of the prototype control panel. `pressed` makes it a toggle. */
export function ShellButton({ icon, children, pressed, onClick, haspopup }: { icon?: ReactNode; children: ReactNode; pressed?: boolean; onClick: () => void; haspopup?: boolean }) {
  return (
    <button type="button" className="ps-version-switch" aria-pressed={pressed} aria-haspopup={haspopup ? 'dialog' : undefined} onClick={onClick}>
      {icon}
      {children}
    </button>
  );
}
