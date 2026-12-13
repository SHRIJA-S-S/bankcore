import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import type { TransactionType } from '../../types/api';
import { cn } from '../../utils/cn';

const config: Record<
  TransactionType,
  { label: string; icon: typeof ArrowDownLeft; className: string }
> = {
  DEPOSIT: {
    label: 'Deposit',
    icon: ArrowDownLeft,
    className: 'bg-green-50 text-bank-credit',
  },
  WITHDRAWAL: {
    label: 'Withdrawal',
    icon: ArrowUpRight,
    className: 'bg-red-50 text-bank-debit',
  },
  TRANSFER_IN: {
    label: 'Transfer in',
    icon: ArrowDownLeft,
    className: 'bg-bank-navy/[0.06] text-bank-navy',
  },
  TRANSFER_OUT: {
    label: 'Transfer out',
    icon: ArrowUpRight,
    className: 'bg-amber-50 text-bank-warning',
  },
};

export function TransactionTypeIcon({
  type,
  className,
}: {
  type: TransactionType;
  className?: string;
}) {
  const { icon: Icon, className: tone } = config[type];
  return (
    <span
      className={cn(
        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
        tone,
        className
      )}
      aria-hidden="true"
    >
      <Icon className="h-4 w-4" />
    </span>
  );
}

export function TransactionTypeBadge({ type }: { type: TransactionType }) {
  const { label, className } = config[type];
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium',
        className
      )}
    >
      {label}
    </span>
  );
}
