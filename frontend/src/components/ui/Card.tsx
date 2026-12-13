import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn('rounded-xl border border-bank-border bg-white shadow-card', className)}>
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex items-start justify-between gap-4 px-5 py-4 sm:px-6', className)}>
      <div>
        <h2 className="text-sm font-semibold tracking-tight text-bank-navy">{title}</h2>
        {description && <p className="mt-0.5 text-xs leading-5 text-bank-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
