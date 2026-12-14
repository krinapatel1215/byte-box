import { useState } from 'react';
import { useLocker } from '../state/LockerContext';
import { ReservationCard } from '../components/ReservationCard';
import { PageHeader } from '../components/PageHeader';
import { Chips } from '../components/Chips';
import { PlusIcon } from '../components/Icons';
import type { Outcome } from '../state/types';
import { cx, dayTime, duration } from '../lib/format';
import type { View } from '../components/nav';

const OUTCOME: Record<Outcome, { label: string; chip: string }> = {
  picked_up: { label: 'Picked up', chip: 'bg-teal-bg text-teal' },
  released: { label: 'Released', chip: 'bg-line text-muted' },
  expired: { label: 'Expired', chip: 'bg-amber-bg text-amber' },
};
const FILTERS = ['All', 'Picked up', 'Released', 'Expired'] as const;
type F = (typeof FILTERS)[number];
const toOutcome: Record<Exclude<F, 'All'>, Outcome> = { 'Picked up': 'picked_up', Released: 'released', Expired: 'expired' };

export function ReservationsPage({ now, onReserve, onNavigate }: { now: number; onReserve: () => void; onNavigate: (v: View) => void }) {
  const { state } = useLocker();
  const [filter, setFilter] = useState<F>('All');
  const h = state.history;
  const rows = filter === 'All' ? h : h.filter((r) => r.outcome === toOutcome[filter]);
  const counts = {
    All: h.length,
    'Picked up': h.filter((r) => r.outcome === 'picked_up').length,
    Released: h.filter((r) => r.outcome === 'released').length,
    Expired: h.filter((r) => r.outcome === 'expired').length,
  };

  return (
    <>
      <PageHeader
        title="My reservations"
        subtitle="Your active bay and every past delivery."
        actions={
          <button type="button" onClick={onReserve} disabled={!!state.reservation} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-[11px] bg-accent px-[18px] text-sm font-semibold text-on-accent disabled:opacity-50 md:flex-none">
            <PlusIcon size={16} />{state.reservation ? 'Bay reserved' : 'Reserve a bay'}
          </button>
        }
      />

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <section aria-label="Active reservation" className="flex min-w-0 flex-col gap-3 lg:w-[380px] lg:shrink-0">
          <h2 className="m-0 text-xs font-semibold tracking-wider text-faint">ACTIVE</h2>
          <ReservationCard key={state.reservation?.createdAt ?? 'none'} now={now} onReserve={onReserve} onOpenConsole={() => onNavigate('console')} />
        </section>

        <section aria-label="History" className="flex min-w-0 flex-1 flex-col gap-3">
          <h2 className="m-0 text-xs font-semibold tracking-wider text-faint">HISTORY</h2>
          <Chips label="Filter history" options={FILTERS} value={filter} onChange={setFilter} counts={counts} />
          {rows.length ? (
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {rows.map((r) => {
                const o = OUTCOME[r.outcome];
                return (
                  <li key={r.id} className="flex items-center gap-3 rounded-2xl md:gap-4 border border-line bg-surface p-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-2 font-mono font-bold">{r.bayId}</span>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-sm font-medium">{r.partner}{r.label && <span className="text-muted"> · {r.label}</span>}</span>
                      <span className="text-xs text-faint">{dayTime(r.createdAt, now)}</span>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5 md:flex-row md:items-center md:gap-4">
                      <span className={cx('whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide', o.chip)}>{o.label}</span>
                      <span className="whitespace-nowrap font-mono text-xs text-muted md:order-first" title="Time from reserving to closing">{duration(r.endedAt - r.createdAt)}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="m-0 rounded-2xl border border-dashed border-line-3 p-6 text-sm text-muted">
              {h.length ? `No ${filter.toLowerCase()} reservations.` : 'No past reservations yet.'}
            </p>
          )}
        </section>
      </div>
    </>
  );
}
