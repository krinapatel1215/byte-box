import { MoonIcon, SunIcon } from './Icons';
import type { Theme } from '../hooks/useTheme';
import { cx } from '../lib/format';

interface Props {
  theme: Theme;
  onToggle: () => void;
  /** "full" shows a labelled button (sidebar); "icon" is a 44px square (top bar). */
  variant?: 'full' | 'icon';
}

export function ThemeToggle({ theme, onToggle, variant = 'full' }: Props) {
  const next = theme === 'dark' ? 'light' : 'dark';
  const Icon = theme === 'dark' ? SunIcon : MoonIcon;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className={cx(
        'flex items-center gap-2.5 rounded-[11px] border border-line-2 text-text transition-colors hover:bg-surface-2',
        variant === 'icon' ? 'h-11 w-11 justify-center' : 'h-11 px-3 text-sm',
      )}
    >
      <Icon size={16} />
      {variant === 'full' && <span>{next === 'light' ? 'Light mode' : 'Dark mode'}</span>}
    </button>
  );
}
