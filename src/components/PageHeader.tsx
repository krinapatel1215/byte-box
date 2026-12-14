import type { ReactNode } from 'react';

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3.5">
      <div className="flex flex-col gap-1">
        <h1 className="m-0 font-display text-[26px] font-semibold tracking-tight md:text-[32px]">{title}</h1>
        {subtitle && <p className="m-0 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex w-full flex-wrap gap-2 md:w-auto">{actions}</div>}
    </div>
  );
}
