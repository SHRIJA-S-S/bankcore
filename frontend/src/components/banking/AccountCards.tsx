import { Link } from 'react-router-dom';
import { ArrowUpRight, BriefcaseBusiness, PiggyBank } from 'lucide-react';
import type { Account } from '../../types/api';
import { Badge } from '../ui/Badge';
import { accountTypeLabel, formatCurrency } from '../../utils/format';
import { cn } from '../../utils/cn';

function TypeIcon({ type, className }: { type: Account['accountType']; className?: string }) {
  const Icon = type === 'SAVINGS' ? PiggyBank : BriefcaseBusiness;
  return <Icon className={className} aria-hidden="true" />;
}

export function AccountGridCard({ account }: { account: Account }) {
  return (
    <Link
      to={`/accounts/${account.accountNumber}`}
      className="group flex flex-col rounded-xl border border-bank-border bg-white p-5 shadow-card transition-colors hover:border-bank-navy/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bank-navy/30"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-lg',
              account.status === 'ACTIVE' ? 'bg-bank-navy/[0.07] text-bank-navy' : 'bg-slate-100 text-slate-400'
            )}
          >
            <TypeIcon type={account.accountType} className="h-[18px] w-[18px]" />
          </span>
          <div>
            <p className="text-[13px] font-semibold text-bank-ink">
              {accountTypeLabel(account.accountType)} account
            </p>
            <p className="mt-0.5 font-mono text-[11px] tracking-tight text-bank-muted">
              {account.maskedAccountNumber}
            </p>
          </div>
        </div>
        <Badge tone={account.status === 'ACTIVE' ? 'success' : 'neutral'} dot>
          {account.status === 'ACTIVE' ? 'Active' : 'Closed'}
        </Badge>
      </div>

      <div className="mt-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-bank-muted">
          Current balance
        </p>
        <p className="mt-1 text-[26px] font-semibold leading-tight tracking-tight text-bank-ink tabular-nums">
          {formatCurrency(account.balance)}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-bank-border pt-3.5">
        <div>
          <p className="text-[10px] uppercase tracking-[0.08em] text-bank-muted">Available</p>
          <p className="mt-0.5 text-[13px] font-medium text-bank-slate tabular-nums">
            {formatCurrency(account.availableWithdrawalLimit)}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-bank-navy">
          Open
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

export function AccountListRow({ account }: { account: Account }) {
  return (
    <Link
      to={`/accounts/${account.accountNumber}`}
      className="group flex items-center gap-4 border-b border-bank-border/70 px-5 py-4 transition-colors last:border-0 hover:bg-slate-50/60 focus-visible:outline-none focus-visible:bg-slate-50"
    >
      <span
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
          account.status === 'ACTIVE' ? 'bg-bank-navy/[0.07] text-bank-navy' : 'bg-slate-100 text-slate-400'
        )}
      >
        <TypeIcon type={account.accountType} className="h-[18px] w-[18px]" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-[13px] font-semibold text-bank-ink">
            {accountTypeLabel(account.accountType)} account
          </p>
          <Badge tone={account.status === 'ACTIVE' ? 'success' : 'neutral'} dot>
            {account.status === 'ACTIVE' ? 'Active' : 'Closed'}
          </Badge>
        </div>
        <p className="mt-0.5 font-mono text-[11px] tracking-tight text-bank-muted">
          {account.maskedAccountNumber}
          <span className="ml-2 font-sans text-bank-muted">
            · Available {formatCurrency(account.availableWithdrawalLimit)}
          </span>
        </p>
      </div>

      <div className="text-right">
        <p className="text-[15px] font-semibold text-bank-ink tabular-nums">
          {formatCurrency(account.balance)}
        </p>
        <p className="mt-0.5 text-[11px] text-bank-muted">Current balance</p>
      </div>

      <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-bank-navy" />
    </Link>
  );
}
