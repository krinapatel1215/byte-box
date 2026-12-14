import { useDeferredValue, useState } from 'react';
import { useLocker } from '../state/LockerContext';
import { PageHeader } from '../components/PageHeader';
import { Chips } from '../components/Chips';
import { DownloadIcon, SearchIcon } from '../components/Icons';
import { TONE_DOT } from '../components/statusMeta';
import type { EventTone, LockerEvent } from '../state/types';
import { clock, dayTime } from '../lib/format';

const FILTERS = ['All', 'Reserved', 'Codes accepted', 'Locked', 'Alerts', 'Completed'] as const;
type F = (typeof FILTERS)[number];
const TONE: Record<Exclude<F, 'All'>, EventTone> = { Reserved: 'amber', 'Codes accepted': 'teal', Locked: 'blue', Alerts: 'red', Completed: 'muted' };

/** Neutralises spreadsheet formula injection and escapes quotes (OWASP CSV injection). */
const csvCell = (v: string) => {
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return `"${safe.replace(/"/g, '""')}"`;
};

function exportCsv(events: LockerEvent[]) {
  const rows = [['time', 'event', 'actor', 'type'], ...events.map((e) => [new Date(e.at).toISOString(), e.text, e.actor, e.tone])];
  const blob = new Blob([rows.map((r) => r.map(csvCell).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bytebox-events-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function EventsPage({ now }: { now: number }) {
  const { state } = useLocker();
  const [filter, setFilter] = useState<F>('All');
  const [query, setQuery] = useState('');
  const q = useDeferredValue(query.trim().toLowerCase());

  const byTone = filter === 'All' ? state.events : state.events.filter((e) => e.tone === TONE[filter]);
  const rows = q ? byTone.filter((e) => `${e.text} ${e.actor}`.toLowerCase().includes(q)) : byTone;
  const counts = Object.fromEntries(FILTERS.map((f) => [f, f === 'All' ? state.events.length : state.events.filter((e) => e.tone === TONE[f]).length])) as Record<F, number>;

  return (
    <>
      <PageHeader
        title="Delivery events"
        subtitle="Everything the locker reported: reservations, codes, lid sensors and alerts."
        actions={
          <button type="button" onClick={() => exportCsv(rows)} disabled={!rows.length} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-[11px] border border-line-2 px-4 text-sm hover:bg-surface-2 disabled:opacity-50 md:flex-none">
            <DownloadIcon size={16} />Export CSV
          </button>
        }
      />

      <div className="flex flex-col gap-3">
        <label className="relative flex items-center">
          <span className="sr-only">Search events</span>
          <SearchIcon size={16} className="pointer-events-none absolute left-3.5 text-faint" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search bay, courier or event"
            className="h-11 w-full rounded-xl border border-line-2 bg-surface pl-10 pr-3.5 text-[15px] text-text placeholder:text-faint md:max-w-[460px]"
          />
        </label>
        <Chips label="Filter events" options={FILTERS} value={filter} onChange={setFilter} counts={counts} />
      </div>

      <section aria-label="Event log" className="rounded-[18px] border border-line bg-surface">
        {rows.length ? (
          <ol className="m-0 list-none p-0">
            {rows.map((e, i) => (
              <li key={e.id} className={`flex items-start gap-3 px-4 py-3.5 md:px-5 ${i ? 'border-t border-line' : ''}`}>
                <span className={`mt-[6px] h-2 w-2 shrink-0 rounded-full ${TONE_DOT[e.tone]}`} />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5 md:flex-row md:items-baseline md:gap-4">
                  <span className="text-sm md:flex-1">{e.text}</span>
                  <span className="text-xs text-faint md:w-[240px] md:shrink-0">{e.actor}</span>
                </div>
                <time className="shrink-0 whitespace-nowrap font-mono text-[11px] text-faint" dateTime={new Date(e.at).toISOString()}>
                  {new Date(e.at).toDateString() === new Date(now).toDateString() ? clock(e.at) : dayTime(e.at, now)}
                </time>
              </li>
            ))}
          </ol>
        ) : (
          <p className="m-0 p-6 text-sm text-muted">No events match{q ? ` “${query}”` : ''}.</p>
        )}
      </section>
    </>
  );
}
