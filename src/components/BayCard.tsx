import type { Bay } from '../state/types';
import { STATUS_META } from './statusMeta';
import { LID_ALERT_MS } from '../state/lockerReducer';
import { cx, mmss } from '../lib/format';

export function BayCard({ bay, now }: { bay: Bay; now: number }) {
  const m = STATUS_META[bay.status];
  let meta = '';
  let metaClass = 'text-faint';
  if (bay.status === 'RESERVED_DROP' && bay.expiresAt) {
    meta = mmss(bay.expiresAt - now);
    metaClass = 'text-amber';
  } else if (bay.status === 'OCCUPIED_LOCKED' && bay.since) {
    meta = mmss(now - bay.since);
    metaClass = 'text-blue';
  } else if (bay.status === 'LID_OPEN' && bay.since) {
    const open = now - bay.since;
    meta = mmss(open);
    metaClass = open > LID_ALERT_MS ? 'text-red font-bold' : 'text-red';
  }
  return (
    <article
      aria-label={`Bay ${bay.id}, ${m.label}`}
      className={cx(
        'flex min-h-33 flex-col gap-3 rounded-2xl border bg-surface p-3.5 transition-colors md:min-h-40',
        bay.status === 'LID_OPEN' ? 'border-red-line' : bay.mine ? 'border-line-3 ring-1 ring-accent-line/40' : 'border-line',
      )}
    >
      <div className="flex items-start justify-between gap-1.5">
        <span className="font-mono text-2xl font-bold">{bay.id}</span>
        <span className={cx('flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-wide', m.chip)}>
          <span className={cx('h-1.5 w-1.5 rounded-full', m.dot, bay.status === 'LID_OPEN' && 'bb-pulse')} />
          {m.label}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-0.5">
        <span className="text-sm font-medium">{bay.title}</span>
        <span className="text-xs text-faint">{bay.sub}</span>
      </div>
      <div className="flex justify-between border-t border-line pt-2.5 text-xs text-muted">
        <span>Lid {bay.status === 'OFFLINE' ? 'unknown' : bay.lidClosed ? (bay.status === 'OCCUPIED_LOCKED' ? 'locked' : 'closed') : 'open'}</span>
        <span className={cx('font-mono', metaClass)}>{meta}</span>
      </div>
    </article>
  );
}
