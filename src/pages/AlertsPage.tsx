import { useLocker } from '../state/LockerContext';
import { deriveAlerts } from '../state/lockerReducer';
import { PageHeader } from '../components/PageHeader';
import { AlertIcon, CheckIcon, KeypadIcon, LockIcon, WifiOffIcon } from '../components/Icons';
import type { LockerAlert } from '../state/types';
import { cx, mmss } from '../lib/format';
import type { View } from '../components/nav';

const KIND_ICON = { lid_open: AlertIcon, offline: WifiOffIcon, lockout: KeypadIcon } as const;

export function AlertsPage({ now, onNavigate }: { now: number; onNavigate: (v: View) => void }) {
  const { state, dispatch } = useLocker();
  const alerts = deriveAlerts(state, now);
  const active = alerts.filter((a) => !a.acked);
  const muted = alerts.filter((a) => a.acked);

  const Row = ({ a }: { a: LockerAlert }) => {
    const Icon = KIND_ICON[a.kind];
    const high = a.severity === 'high';
    return (
      <li className={cx('flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border bg-surface p-4', a.acked ? 'border-line opacity-70' : high ? 'border-red-line' : 'border-line-3')}>
        <span className={cx('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', a.kind === 'offline' ? 'bg-line text-muted' : 'bg-red-bg text-red')}>
          <Icon size={20} />
        </span>
        <div className="flex min-w-[180px] flex-1 flex-col gap-0.5">
          <span className="flex items-center gap-2 text-sm font-semibold">
            {a.title}
            {high && !a.acked && <span className="rounded-full bg-red-bg px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red">Urgent</span>}
          </span>
          <span className="text-xs text-muted">{a.detail}</span>
        </div>
        <span className="font-mono text-xs text-faint" title="How long this has been going on">
          {a.kind === 'lockout' && state.kiosk.lockedUntil ? `${mmss(state.kiosk.lockedUntil - now)} left` : mmss(now - a.since)}
        </span>
        <div className="flex w-full gap-2 md:w-auto">
          {a.kind === 'lid_open' && a.bayId && (
            <button type="button" onClick={() => dispatch({ type: 'CLOSE_BAY_LID', bayId: a.bayId!, now: Date.now() })} className="flex h-10 flex-1 items-center justify-center gap-2 rounded-[10px] bg-accent px-3.5 text-[13px] font-semibold text-on-accent md:flex-none">
              <LockIcon size={15} />Demo: close lid
            </button>
          )}
          {a.kind === 'offline' && a.bayId && (
            <button type="button" onClick={() => dispatch({ type: 'BAY_ONLINE', bayId: a.bayId!, now: Date.now() })} className="h-10 flex-1 rounded-[10px] bg-accent px-3.5 text-[13px] font-semibold text-on-accent md:flex-none">
              Demo: reconnect
            </button>
          )}
          {a.kind === 'lockout' && (
            <button type="button" onClick={() => onNavigate('console')} className="h-10 flex-1 rounded-[10px] border border-line-2 px-3.5 text-[13px] md:flex-none">Open console</button>
          )}
          {!a.acked && (
            <button type="button" onClick={() => dispatch({ type: 'ACK_ALERT', id: a.id })} className="h-10 flex-1 rounded-[10px] border border-line-2 px-3.5 text-[13px] hover:bg-surface-2 md:flex-none">
              Acknowledge
            </button>
          )}
        </div>
      </li>
    );
  };

  return (
    <>
      <PageHeader title="Alerts" subtitle="Problems that need someone at the locker. Alerts clear on their own once fixed." />

      {active.length ? (
        <ul aria-label="Active alerts" className="m-0 flex list-none flex-col gap-2.5 p-0">
          {active.map((a) => <Row key={a.id} a={a} />)}
        </ul>
      ) : (
        <div className="flex items-center gap-3.5 rounded-2xl border border-line bg-surface p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-bg text-teal"><CheckIcon size={18} /></span>
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold">All clear</span>
            <span className="text-xs text-muted">No open lids, offline bays or keypad lockouts.</span>
          </div>
        </div>
      )}

      {muted.length > 0 && (
        <section aria-label="Acknowledged alerts" className="flex flex-col gap-2.5">
          <h2 className="m-0 text-xs font-semibold tracking-wider text-faint">ACKNOWLEDGED · STILL OPEN</h2>
          <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
            {muted.map((a) => <Row key={a.id} a={a} />)}
          </ul>
        </section>
      )}
    </>
  );
}
