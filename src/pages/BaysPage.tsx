import { useState } from 'react';
import { useLocker } from '../state/LockerContext';
import { StatCards } from '../components/StatCards';
import { BayFilters, FILTERS, type FilterKey } from '../components/BayFilters';
import { BayCard } from '../components/BayCard';
import { ReservationCard } from '../components/ReservationCard';
import { EventFeed } from '../components/EventFeed';
import { PlusIcon } from '../components/Icons';
import type { View } from '../components/nav';

interface Props {
  now: number;
  onReserve: () => void;
  onNavigate: (v: View) => void;
}

export function BaysPage({ now, onReserve, onNavigate }: Props) {
  const { state } = useLocker();
  const [filter, setFilter] = useState<FilterKey>('All');
  const allowed = FILTERS[filter];
  const bays = allowed ? state.bays.filter((b) => allowed.includes(b.status)) : state.bays;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3.5">
        <div className="flex flex-col gap-1">
          <label htmlFor="station" className="text-xs text-faint">Station</label>
          <select id="station" className="h-9 rounded-[9px] border border-line-2 bg-surface px-2.5 text-sm font-semibold text-text">
            <option>{state.stationName} · {state.bays.length} bays</option>
            <option disabled>Home · Doorstep unit (coming soon)</option>
          </select>
        </div>
        <button
          type="button"
          onClick={onReserve}
          disabled={!!state.reservation}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-[11px] bg-accent px-[18px] text-sm font-semibold text-on-accent transition-opacity disabled:opacity-50 md:flex-none"
        >
          <PlusIcon size={16} />
          {state.reservation ? 'Bay reserved' : 'Reserve a bay'}
        </button>
      </div>

      <div className="flex flex-col gap-5 md:flex-row md:flex-wrap md:items-start">
        {/* Phones: reservation first. Desktop: right column. */}
        <aside className="order-first flex min-w-0 flex-col gap-4 md:order-last md:flex-[1_1_320px]">
          <ReservationCard key={state.reservation?.createdAt ?? 'none'} now={now} onReserve={onReserve} onOpenConsole={() => onNavigate('console')} />
          <EventFeed events={state.events} onViewAll={() => onNavigate('events')} />
        </aside>

        <section aria-label="Bays" className="flex min-w-0 flex-col gap-3.5 md:flex-[999_1_480px]">
          <StatCards bays={state.bays} />
          <BayFilters value={filter} onChange={setFilter} />
          {bays.length ? (
            <div className="grid grid-cols-2 gap-2.5 md:grid-cols-[repeat(auto-fill,minmax(176px,1fr))]">
              {bays.map((b) => <BayCard key={b.id} bay={b} now={now} />)}
            </div>
          ) : (
            <p className="m-0 rounded-2xl border border-dashed border-line-3 p-6 text-sm text-muted">No bays match “{filter}”.</p>
          )}
        </section>
      </div>
    </>
  );
}
