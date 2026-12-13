import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  IndianRupee,
  Landmark,
  ReceiptText,
  Users,
  Wallet,
} from 'lucide-react';
import type { Account, AdminOverview } from '../../types/api';
import { adminApi } from '../../api/endpoints';
import { useApi } from '../../hooks/useApi';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, CardHeader } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { Badge } from '../../components/ui/Badge';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/States';
import {
  accountTypeLabel,
  formatCurrency,
  formatDate,
  formatNumber,
} from '../../utils/format';

interface AdminDashboardData {
  overview: AdminOverview;
  accounts: { content: Account[]; totalElements: number };
}

export function AdminOverviewPage() {
  const { data, loading, error, reload } = useApi<AdminDashboardData>(async () => {
    const [overview, accounts] = await Promise.all([
      adminApi.overview(),
      adminApi.accounts({ page: 0, size: 6 }),
    ]);
    return { overview, accounts };
  }, []);

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return null;

  const { overview, accounts } = data;
  const activeShare =
    overview.totalAccounts > 0 ? (overview.activeAccounts / overview.totalAccounts) * 100 : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Administration"
        description="Portfolio position, customer base, and account lifecycle across BankCore."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Customers"
          value={formatNumber(overview.totalCustomers)}
          detail="Registered customer profiles"
          icon={Users}
        />
        <StatCard
          label="Active balance held"
          value={formatCurrency(overview.totalActiveBalance)}
          detail="Across active accounts"
          icon={Wallet}
          tone="navy"
        />
        <StatCard
          label="Accounts"
          value={formatNumber(overview.totalAccounts)}
          detail={`${overview.activeAccounts} active · ${overview.closedAccounts} closed`}
          icon={Landmark}
        />
        <StatCard
          label="Ledger volume"
          value={formatCurrency(overview.totalTransactionVolume)}
          detail={`${formatNumber(overview.totalTransactions)} posted transactions`}
          icon={ReceiptText}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Recently opened accounts"
            description="The six newest accounts in the portfolio."
            action={
              <Link
                to="/admin/accounts"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-bank-navy underline-offset-4 hover:underline"
              >
                All accounts
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            }
          />
          <div className="divide-y divide-bank-border border-t border-bank-border">
            {accounts.content.map((account) => (
              <div
                key={account.id}
                className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-slate-50/60"
              >
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-[13px] font-medium text-bank-ink">
                    {accountTypeLabel(account.accountType)}
                    <span className="font-mono text-[10px] font-normal text-bank-muted">
                      {account.maskedAccountNumber}
                    </span>
                    <Badge tone={account.status === 'ACTIVE' ? 'success' : 'neutral'} dot>
                      {account.status === 'ACTIVE' ? 'Active' : 'Closed'}
                    </Badge>
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-bank-muted">
                    {account.ownerName}
                    <span className="ml-1.5 font-mono text-[10px]">{account.customerCode}</span>
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[13px] font-medium text-bank-ink tabular-nums">
                    {formatCurrency(account.balance)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-bank-muted tabular-nums">
                    Opened {formatDate(account.createdAt)}
                  </p>
                </div>
              </div>
            ))}
            {accounts.content.length === 0 && (
              <p className="px-5 py-10 text-center text-sm text-bank-muted">
                No accounts have been opened yet.
              </p>
            )}
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Account lifecycle"
              description="Active versus closed accounts in the current portfolio."
            />
            <div className="px-5 pb-5">
              <div className="mt-1 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="bg-bank-navy"
                  style={{ width: `${activeShare}%` }}
                  aria-hidden="true"
                />
                <div
                  className="bg-slate-300"
                  style={{ width: `${100 - activeShare}%` }}
                  aria-hidden="true"
                />
              </div>
              <dl className="mt-5 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-2 text-xs text-bank-slate">
                    <span className="h-2 w-2 rounded-full bg-bank-navy" aria-hidden="true" />
                    Active accounts
                  </dt>
                  <dd className="text-xs font-semibold text-bank-ink tabular-nums">
                    {formatNumber(overview.activeAccounts)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-2 text-xs text-bank-slate">
                    <span className="h-2 w-2 rounded-full bg-slate-300" aria-hidden="true" />
                    Closed accounts
                  </dt>
                  <dd className="text-xs font-semibold text-bank-ink tabular-nums">
                    {formatNumber(overview.closedAccounts)}
                  </dd>
                </div>
              </dl>
            </div>
          </Card>

          <Card>
            <CardHeader title="Workspace" description="Jump into the operational views." />
            <div className="divide-y divide-bank-border border-t border-bank-border">
              <AdminLink
                to="/admin/customers"
                icon={Users}
                title="Customers"
                description="Search registered customer profiles."
              />
              <AdminLink
                to="/admin/accounts"
                icon={Landmark}
                title="Accounts"
                description="Review balances and close settled accounts."
              />
              <AdminLink
                to="/admin/transactions"
                icon={ReceiptText}
                title="Ledger"
                description="Audit every posted transaction."
              />
            </div>
          </Card>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-lg border border-bank-border bg-white px-4 py-3 text-[11px] leading-5 text-bank-muted">
        <IndianRupee className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bank-navy" aria-hidden="true" />
        All monetary figures are calculated on the server from the persisted ledger and displayed
        here in Indian rupees.
      </div>
    </div>
  );
}

function AdminLink({
  to,
  icon: Icon,
  title,
  description,
}: {
  to: string;
  icon: typeof Users;
  title: string;
  description: string;
}) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50/60"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-bank-slate">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-bank-ink">{title}</p>
        <p className="mt-0.5 truncate text-[11px] text-bank-muted">{description}</p>
      </div>
      <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 transition-colors group-hover:text-bank-navy" />
    </Link>
  );
}
