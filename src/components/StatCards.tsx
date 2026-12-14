import type { Bay } from '../state/types';

export function StatCards({ bays }: { bays: Bay[] }) {
  const count = (...s: Bay['status'][]) => bays.filter((b) => s.includes(b.status)).length;
  const stats = [
    { label: 'Available', value: `${count('AVAILABLE')} / ${bays.length}`, dot: 'bg-teal' },
    { label: 'Awaiting drop', value: count('RESERVED_DROP'), dot: 'bg-amber' },
    { label: 'Locked', value: count('OCCUPIED_LOCKED'), dot: 'bg-blue' },
    { label: 'Needs attention', value: count('LID_OPEN', 'OFFLINE'), dot: 'bg-red' },
  ];
  return (
    <dl className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col gap-1.5 rounded-[14px] border border-line bg-surface px-4 py-3.5">
          <dt className="flex items-center gap-2 text-xs text-muted">
            <span className={`h-2 w-2 rounded-[3px] ${s.dot}`} />
            {s.label}
          </dt>
          <dd className="m-0 font-display text-[26px] font-semibold">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
