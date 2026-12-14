import { useState } from 'react';
import { BellIcon, CloseIcon, MenuIcon } from './Icons';
import { Brand, NavLinks } from './Sidebar';
import { ThemeToggle } from './ThemeToggle';
import type { View } from './nav';
import type { Theme } from '../hooks/useTheme';

interface Props {
  view: View;
  onNavigate: (v: View) => void;
  theme: Theme;
  onToggleTheme: () => void;
  alerts: number;
}

/** Shown below the md breakpoint (820px) in place of the sidebar. */
export function TopBar({ view, onNavigate, theme, onToggleTheme, alerts }: Props) {
  const [open, setOpen] = useState(false);
  const iconBtn = 'relative flex h-11 w-11 items-center justify-center rounded-[11px] border border-line-2 text-text';
  return (
    <>
      <header className="sticky top-0 z-10 flex h-[60px] items-center gap-3 border-b border-line bg-side px-4 md:hidden">
        <button type="button" className={iconBtn} aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
          <MenuIcon size={18} />
        </button>
        <div className="flex-1"><Brand compact /></div>
        <ThemeToggle theme={theme} onToggle={onToggleTheme} variant="icon" />
        <button type="button" className={iconBtn} aria-label={`Alerts, ${alerts} active`} onClick={() => onNavigate('alerts')}>
          <BellIcon size={18} />
          {alerts > 0 && <span className="absolute right-[9px] top-2 h-2 w-2 rounded-full bg-red" />}
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-30 bg-overlay md:hidden" onClick={() => setOpen(false)}>
          <nav
            aria-label="Main"
            className="flex h-full w-[min(300px,85vw)] flex-col gap-6 bg-side p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <Brand />
              <button type="button" className={iconBtn} aria-label="Close menu" onClick={() => setOpen(false)}>
                <CloseIcon size={16} />
              </button>
            </div>
            <NavLinks
              view={view}
              alerts={alerts}
              onNavigate={(v) => {
                onNavigate(v);
                setOpen(false);
              }}
            />
          </nav>
        </div>
      )}
    </>
  );
}
