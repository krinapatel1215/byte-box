import type { LockerEvent } from '../state/types';
import { TONE_DOT } from './statusMeta';
import { clock } from '../lib/format';

export function EventFeed({ events, limit = 6, onViewAll }: { events: LockerEvent[]; limit?: number; onViewAll?: () => void }) {
  return (
    <section aria-label="Live events" className="flex flex-col gap-3.5 rounded-[18px] border border-line bg-surface p-5">
      <div className="flex items-center justify-between">
        <h2 className="m-0 font-display text-base font-semibold">Live events</h2>
        {onViewAll ? (
          <button type="button" onClick={onViewAll} className="text-[13px] font-medium text-accent-text hover:underline">View all</button>
        ) : (
          <span className="text-xs text-faint">{events.length} today</span>
        )}
      </div>
      <ol aria-live="polite" className="m-0 flex list-none flex-col gap-3.5 p-0">
        {events.slice(0, limit).map((e) => (
          <li key={e.id} className="bb-in flex items-start gap-3">
            <span className={`mt-1.25 h-2 w-2 shrink-0 rounded-full ${TONE_DOT[e.tone]}`} />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[13px]">{e.text}</span>
              <span className="text-xs text-faint">{e.actor}</span>
            </div>
            <time className="font-mono text-[11px] text-faint" dateTime={new Date(e.at).toISOString()}>
              {clock(e.at)}
            </time>
          </li>
        ))}
      </ol>
    </section>
  );
}
