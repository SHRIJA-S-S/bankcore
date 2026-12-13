import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type BadgeTone = 'neutral' | 'success' | 'danger' | 'warning' | 'navy';

const tones: Record<BadgeTone, string> = {
  neutral: 'border-bank-border bg-slate-50 text-bank-slate',
  success: 'border-green-200 bg-green-50 text-bank-credit',
  danger: 'border-red-200 bg-red-50 text-bank-debit',
  warning: 'border-amber-200 bg-amber-50 text-bank-warning',
  navy: 'border-bank-navy/15 bg-bank-navy/[0.06] text-bank-navy',
};

const dots: Record<BadgeTone, string> = {
  neutral: 'bg-slate-400',
  success: 'bg-bank-credit',
  danger: 'bg-bank-debit',
  warning: 'bg-bank-warning',
  navy: 'bg-bank-navy',
};

export function Badge({
  tone = 'neutral',
  dot = false,
  children,
  className,
}: {
  tone?: BadgeTone;
  dot?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium',
        tones[tone],
        className
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dots[tone])} aria-hidden="true" />}
      {children}
    </span>
  );
}
