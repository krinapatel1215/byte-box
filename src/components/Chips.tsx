import { cx } from '../lib/format';

interface Props<T extends string> {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  counts?: Partial<Record<T, number>>;
}

/** Horizontally scrollable, single-select filter chips. */
export function Chips<T extends string>({ options, value, onChange, label, counts }: Props<T>) {
  return (
    <div role="group" aria-label={label} className="bb-scroll bb-scroll-x flex gap-2 overflow-x-auto pb-2">
      {options.map((o) => {
        const on = o === value;
        return (
          <button
            key={o}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o)}
            className={cx(
              'flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium transition-colors',
              on ? 'border-text bg-text text-bg' : 'border-line-2 text-muted hover:text-text',
            )}
          >
            {o}
            {counts?.[o] !== undefined && <span className={cx('font-mono text-[11px]', on ? 'opacity-70' : 'text-faint')}>{counts[o]}</span>}
          </button>
        );
      })}
    </div>
  );
}
