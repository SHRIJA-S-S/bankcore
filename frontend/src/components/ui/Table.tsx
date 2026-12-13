import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export function TableShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('w-full overflow-x-auto', className)}>
      <table className="w-full min-w-[760px] border-collapse text-left">{children}</table>
    </div>
  );
}

export const thClass =
  'border-b border-bank-border bg-slate-50/70 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.07em] text-bank-muted whitespace-nowrap';

export const tdClass = 'border-b border-bank-border/70 px-4 py-3.5 text-sm text-bank-slate align-middle';

export function TdMono({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('font-mono text-[12.5px] tracking-tight text-bank-slate', className)}>
      {children}
    </span>
  );
}
