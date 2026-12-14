import { BellIcon, GearIcon, GridIcon, KeypadIcon, ListIcon, LockIcon, LogoIcon } from './Icons';
import { ThemeToggle } from './ThemeToggle';
import { NAV, type View } from './nav';
import type { Theme } from '../hooks/useTheme';
import { cx } from '../lib/format';

interface Props {
  view: View;
  onNavigate: (v: View) => void;
  theme: Theme;
  onToggleTheme: () => void;
  alerts: number;
}

const NAV_ICON = { bays: GridIcon, reservations: LockIcon, events: ListIcon, alerts: BellIcon, console: KeypadIcon, settings: GearIcon } as const;

export function Brand({ compact }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className={cx('flex items-center justify-center rounded-[9px] bg-accent text-on-accent', compact ? 'h-7 w-7' : 'h-[34px] w-[34px]')}>
        <LogoIcon size={compact ? 15 : 18} strokeWidth={2.4} />
      </div>
      <div className="flex flex-col">
        <span className={cx('font-display font-bold tracking-tight', compact ? 'text-[17px]' : 'text-[19px]')}>ByteBox</span>
        {!compact && <span className="text-[11px] text-faint">Zero-trust locker</span>}
      </div>
    </div>
  );
}

export function NavLinks({ view, onNavigate, alerts }: Pick<Props, 'view' | 'onNavigate' | 'alerts'>) {
  return (
    <ul className="flex flex-col gap-0.5">
      {NAV.map((n) => {
        const Icon = NAV_ICON[n.id];
        const active = n.id === view;
        return (
          <li key={n.id}>
            <button
              type="button"
              onClick={() => onNavigate(n.id)}
              aria-current={active ? 'page' : undefined}
              className={cx(
                'flex h-11 w-full items-center gap-3 rounded-[10px] px-3 text-left text-sm font-medium transition-colors',
                active ? 'bg-surface-2 text-text' : 'text-muted hover:bg-surface-2/60 hover:text-text',
              )}
            >
              <Icon size={18} />
              {n.label}
              {n.id === 'alerts' && alerts > 0 && (
                <span className="ml-auto rounded-full bg-red px-[7px] py-0.5 text-[11px] font-bold text-white dark:text-bg" aria-label={`${alerts} alerts`}>
                  {alerts}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function Sidebar({ view, onNavigate, theme, onToggleTheme, alerts }: Props) {
  return (
    <nav aria-label="Main" className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-7 border-r border-line bg-side px-4 py-6 md:flex">
      <div className="px-2"><Brand /></div>
      <NavLinks view={view} onNavigate={onNavigate} alerts={alerts} />
      <div className="mt-auto flex flex-col gap-3">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        <div className="flex flex-col gap-1.5 rounded-xl border border-line bg-side-2 p-3.5">
          <div className="flex items-center gap-2 text-xs text-muted">
            <span className="bb-pulse h-2 w-2 rounded-full bg-teal" />
            NoWayOS core · online
          </div>
          <div className="font-mono text-[11px] text-faint">ESP32 heartbeat 2s ago</div>
        </div>
      </div>
    </nav>
  );
}
