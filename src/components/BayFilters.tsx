import type { BayStatus } from '../state/types';
import { cx } from '../lib/format';

export const FILTERS: Record<string, BayStatus[] | null> = {
  All: null,
  Available: ['AVAILABLE'],
  Reserved: ['RESERVED_DROP'],
  Occupied: ['OCCUPIED_LOCKED', 'LID_OPEN'],
  Issues: ['LID_OPEN', 'OFFLINE'],
};
export type FilterKey = keyof typeof FILTERS;

export function BayFilters({ value, onChange }: { value: FilterKey; onChange: (f: FilterKey) => void }) {
  return (
    <div role="group" aria-label="Filter bays" className="bb-scroll bb-scroll-x flex gap-2 overflow-x-auto pb-2">
      {Object.keys(FILTERS).map((k) => {
        const on = k === value;
        return (
          <button
            key={k}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(k)}
            className={cx(
              'h-9 shrink-0 rounded-full border px-3.5 text-[13px] font-medium transition-colors',
              on ? 'border-text bg-text text-bg' : 'border-line-2 text-muted hover:text-text',
            )}
          >
            {k}
          </button>
        );
      })}
    </div>
  );
}
