import { useState, type ReactNode } from 'react';
import { useLocker } from '../state/LockerContext';
import { PageHeader } from '../components/PageHeader';
import { MoonIcon, SunIcon } from '../components/Icons';
import type { Theme } from '../hooks/useTheme';
import type { Partner, Place, Settings } from '../state/types';
import { cx } from '../lib/format';

const PARTNERS: Partner[] = ['Swiggy', 'Zomato', 'Amazon', 'Blinkit', 'Other'];

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col rounded-[18px] border border-line bg-surface">
      <h2 className="m-0 border-b border-line px-5 py-4 font-display text-base font-semibold">{title}</h2>
      <div className="flex flex-col">{children}</div>
    </section>
  );
}

function Row({ label, hint, children, htmlFor }: { label: string; hint?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4 first:border-t-0">
      <div className="flex min-w-45 flex-1 flex-col gap-0.5">
        {htmlFor ? <label htmlFor={htmlFor} className="text-sm font-medium">{label}</label> : <span className="text-sm font-medium">{label}</span>}
        {hint && <span className="text-xs text-faint">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx('relative h-7 w-12 shrink-0 rounded-full border transition-colors', checked ? 'border-accent-line bg-accent' : 'border-line-3 bg-surface-2')}
    >
      <span className={cx('absolute top-0.75 h-5 w-5 rounded-full shadow transition-[left]', checked ? 'left-[23px] bg-on-accent' : 'left-[3px] bg-faint')} />
    </button>
  );
}

function Segmented<T extends string | number>({ options, value, onChange, label, render }: { options: readonly T[]; value: T; onChange: (v: T) => void; label: string; render?: (v: T) => ReactNode }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-xl border border-line-2 bg-bg p-1">
      {options.map((o) => (
        <button
          key={String(o)}
          type="button"
          role="radio"
          aria-checked={o === value}
          onClick={() => onChange(o)}
          className={cx('flex h-9 min-w-16 items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] font-medium transition-colors', o === value ? 'bg-surface-2 text-text shadow-sm' : 'text-muted hover:text-text')}
        >
          {render ? render(o) : String(o)}
        </button>
      ))}
    </div>
  );
}

const selectCls = 'h-10 rounded-[10px] border border-line-2 bg-bg px-3 text-sm text-text';

export function SettingsPage({ theme, setTheme }: { theme: Theme; setTheme: (t: Theme) => void }) {
  const { state, dispatch } = useLocker();
  const s = state.settings;
  const set = (patch: Partial<Settings>) => dispatch({ type: 'SET_SETTINGS', patch });
  const [confirmReset, setConfirmReset] = useState(false);
  const online = state.bays.filter((b) => b.status !== 'OFFLINE').length;

  return (
    <>
      <PageHeader title="Settings" subtitle="Saved on this device." />
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-4">
          <Card title="Appearance">
            <Row label="Theme" hint="Applies to the web console. The locker screen is always dark.">
              <Segmented
                label="Theme"
                options={['light', 'dark'] as const}
                value={theme}
                onChange={setTheme}
                render={(t) => (<>{t === 'light' ? <SunIcon size={14} /> : <MoonIcon size={14} />}{t === 'light' ? 'Light' : 'Dark'}</>)}
              />
            </Row>
          </Card>

          <Card title="Notifications">
            <Row label="Order sealed" hint="When the courier closes the lid on your bay.">
              <Switch label="Order sealed" checked={s.notifyDrop} onChange={(v) => set({ notifyDrop: v })} />
            </Row>
            <Row label="Reservation expired" hint="When an unused bay is auto-released.">
              <Switch label="Reservation expired" checked={s.notifyExpiry} onChange={(v) => set({ notifyExpiry: v })} />
            </Row>
            <Row label="Keypad lockout" hint="After 3 wrong codes in a row.">
              <Switch label="Keypad lockout" checked={s.notifyLockout} onChange={(v) => set({ notifyLockout: v })} />
            </Row>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card title="Reservations">
            <Row label="Hold a bay for" hint="Released automatically if nothing is dropped. Applies to new reservations.">
              <Segmented label="Hold time" options={[30, 60, 90] as const} value={s.holdMinutes} onChange={(v) => set({ holdMinutes: v })} render={(v) => `${v} min`} />
            </Row>
            <Row label="Default delivery app" htmlFor="def-partner">
              <select id="def-partner" className={selectCls} value={s.defaultPartner} onChange={(e) => set({ defaultPartner: e.target.value as Partner })}>
                {PARTNERS.map((p) => <option key={p}>{p}</option>)}
              </select>
            </Row>
            <Row label="Default location" htmlFor="def-place">
              <select id="def-place" className={selectCls} value={s.defaultPlace} onChange={(e) => set({ defaultPlace: e.target.value as Place })}>
                <option value="office">Office</option>
                <option value="home">Home</option>
              </select>
            </Row>
          </Card>

          <Card title="Station">
            <Row label="Station"><span className="text-sm text-muted">{state.stationName}</span></Row>
            <Row label="Bays online"><span className="font-mono text-sm text-muted">{online} / {state.bays.length}</span></Row>
            <Row label="Demo data" hint="Puts bays, events and history back to the starting sample. Settings are kept.">
              {confirmReset ? (
                <div className="flex gap-2">
                  <button type="button" onClick={() => setConfirmReset(false)} className="h-10 rounded-[10px] border border-line-2 px-3.5 text-[13px]">Cancel</button>
                  <button type="button" onClick={() => { dispatch({ type: 'RESET_DEMO', now: Date.now() }); setConfirmReset(false); }} className="h-10 rounded-[10px] border border-danger-line px-3.5 text-[13px] font-semibold text-danger">
                    Yes, reset
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => setConfirmReset(true)} className="h-10 rounded-[10px] border border-danger-line px-3.5 text-[13px] text-danger">Reset demo</button>
              )}
            </Row>
          </Card>
        </div>
      </div>
    </>
  );
}
