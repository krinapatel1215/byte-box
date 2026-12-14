import { useLocker } from '../state/LockerContext';
import { CloseIcon, LockIcon, CheckIcon, ClockIcon } from './Icons';

const TONES = {
  blue: { box: 'bg-blue-bg text-blue', Icon: LockIcon },
  teal: { box: 'bg-teal-bg text-teal', Icon: CheckIcon },
  amber: { box: 'bg-amber-bg text-amber', Icon: ClockIcon },
} as const;

export function Toast() {
  const { state, dispatch } = useLocker();
  const t = state.toast;
  if (!t) return null;
  const { box, Icon } = TONES[t.tone];
  return (
    <div
      role="status"
      aria-live="polite"
      className="bb-in fixed left-4 right-4 top-18 z-40 ml-auto flex max-w-95 items-start gap-3 rounded-2xl border border-line-3 bg-surface-2 p-3.5 shadow-[0_20px_40px_-12px_var(--bb-shadow)] md:left-auto md:right-5 md:top-5"
    >
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${box}`}><Icon size={18} /></span>
      <div className="flex flex-1 flex-col gap-0.5">
        <span className="text-sm font-semibold">{t.title}</span>
        <span className="text-[13px] text-muted">{t.body}</span>
      </div>
      <button type="button" aria-label="Dismiss" onClick={() => dispatch({ type: 'DISMISS_TOAST' })} className="flex h-8 w-8 items-center justify-center rounded-lg text-faint hover:text-text">
        <CloseIcon size={14} />
      </button>
    </div>
  );
}
