import type { LucideIcon } from 'lucide-react';
import { cn } from '../../utils/cn';

export function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = 'default',
  className,
}: {
  label: string;
  value: string;
  detail?: string;
  icon?: LucideIcon;
  tone?: 'default' | 'navy';
  className?: string;
}) {
  const navy = tone === 'navy';

  return (
    <div
      className={cn(
        'rounded-xl border p-5 shadow-card',
        navy ? 'border-bank-navy bg-bank-navy text-white' : 'border-bank-border bg-white',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className={cn('text-xs font-medium', navy ? 'text-white/65' : 'text-bank-muted')}>
          {label}
        </p>
        {Icon && (
          <Icon
            className={cn('h-4 w-4', navy ? 'text-white/55' : 'text-slate-400')}
            aria-hidden="true"
          />
        )}
      </div>
      <p
        className={cn(
          'mt-3 text-[22px] font-semibold leading-tight tracking-tight tabular-nums',
          navy ? 'text-white' : 'text-bank-ink'
        )}
      >
        {value}
      </p>
      {detail && (
        <p className={cn('mt-1.5 text-xs leading-5', navy ? 'text-white/60' : 'text-bank-muted')}>
          {detail}
        </p>
      )}
    </div>
  );
}
