import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowUpRight,
  Landmark,
  Plus,
  Sparkles,
  Wallet,
} from 'lucide-react';
import type { Account, CustomerProfile, Transaction } from '../types/api';
import { accountsApi, customersApi, transactionsApi } from '../api/endpoints';
import { useApi } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { PageSkeleton } from '../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../components/ui/States';
import { AccountListRow } from '../components/banking/AccountCards';
import { CreateAccountModal } from '../components/banking/CreateAccountModal';
import { TransactionTypeIcon } from '../components/banking/TransactionType';
import {
  firstName,
  formatCurrency,
  formatDate,
  formatTime,
  greeting,
} from '../utils/format';

interface DashboardData {
  profile: CustomerProfile;
  accounts: Account[];
  recent: Transaction[];
}

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [createOpen, setCreateOpen] = useState(false);

  const { data, loading, error, reload } = useApi<DashboardData>(async () => {
    const [profile, accounts] = await Promise.all([customersApi.me(), accountsApi.list()]);
    const active = accounts.filter((account) => account.status === 'ACTIVE').slice(0, 4);
    const pages = await Promise.all(
      active.map((account) => transactionsApi.list(account.accountNumber, { page: 0, size: 4 }))
    );
    const recent = pages
      .flatMap((page) => page.content)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6);
    return { profile, accounts, recent };
  }, []);

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return null;

  const { profile, accounts, recent } = data;
  const activeAccounts = accounts.filter((account) => account.status === 'ACTIVE');
  const totalBalance = activeAccounts.reduce((sum, account) => sum + account.balance, 0);
  const available = activeAccounts.reduce(
    (sum, account) => sum + account.availableWithdrawalLimit,
    0
  );
  const displayName = firstName(profile.fullName || user?.fullName || 'Customer');

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting()}, ${displayName}`}
        description="Your balances, accounts, and latest ledger activity in one place."
        actions={
          <>
            <Button
              variant="secondary"
              icon={<Plus className="h-4 w-4" />}
              onClick={() => setCreateOpen(true)}
            >
              Add account
            </Button>
            <Button
              icon={<ArrowLeftRight className="h-4 w-4" />}
              onClick={() => navigate('/transfer')}
              disabled={activeAccounts.length === 0}
            >
              Transfer
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total balance"
          value={formatCurrency(totalBalance)}
          detail={`Across ${activeAccounts.length} active ${activeAccounts.length === 1 ? 'account' : 'accounts'}`}
          icon={Wallet}
          tone="navy"
        />
        <StatCard
          label="Available to withdraw"
          value={formatCurrency(available)}
          detail="After minimum balances and overdraft rules"
          icon={Landmark}
        />
        <StatCard
          label="Accounts held"
          value={String(accounts.length)}
          detail={`${activeAccounts.length} active · ${accounts.length - activeAccounts.length} closed`}
          icon={Wallet}
        />
        <StatCard
          label="Customer since"
          value={formatDate(profile.createdAt)}
          detail={profile.customerCode}
          icon={Sparkles}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card>
            <CardHeader
              title="Your accounts"
              description="Savings and current accounts linked to your customer profile."
              action={
                <Link
                  to="/accounts"
                  className="text-[11px] font-medium text-bank-navy underline-offset-4 hover:underline"
                >
                  View all
                </Link>
              }
            />
            {accounts.length === 0 ? (
              <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                <EmptyState
                  icon={Landmark}
                  title="No accounts yet"
                  description="Open a savings or current account to start depositing, withdrawing, and transferring funds."
                  action={
                    <Button
                      size="sm"
                      icon={<Plus className="h-4 w-4" />}
                      onClick={() => setCreateOpen(true)}
                    >
                      Open your first account
                    </Button>
                  }
                />
              </div>
            ) : (
              <div className="border-t border-bank-border">
                {accounts.map((account) => (
                  <AccountListRow key={account.id} account={account} />
                ))}
              </div>
            )}
          </Card>

          <Card>
            <CardHeader
              title="Account rules"
              description="Withdrawal limits enforced by the server for each account type."
            />
            <div className="grid grid-cols-1 gap-px overflow-hidden border-t border-bank-border bg-bank-border sm:grid-cols-2">
              {accounts
                .filter((account) => account.status === 'ACTIVE')
                .slice(0, 2)
                .map((account) => (
                  <div key={account.id} className="bg-white px-5 py-4">
                    <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-bank-muted">
                      {account.termsSummary.split('(')[0].trim()}
                    </p>
                    <p className="mt-1.5 text-xs leading-5 text-bank-slate">
                      {account.termsSummary}
                    </p>
                  </div>
                ))}
              {activeAccounts.length === 0 && (
                <p className="bg-white px-5 py-4 text-xs text-bank-muted">
                  Open an account to see its withdrawal rules here.
                </p>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Recent activity"
              description="Latest posted transactions across your accounts."
            />
            {recent.length === 0 ? (
              <div className="px-5 pb-6 sm:px-6">
                <div className="rounded-lg border border-dashed border-bank-border px-4 py-8 text-center">
                  <p className="text-sm font-medium text-bank-ink">No activity yet</p>
                  <p className="mt-1 text-xs leading-5 text-bank-muted">
                    Deposits and transfers will appear here once posted.
                  </p>
                </div>
              </div>
            ) : (
              <div className="border-t border-bank-border">
                {recent.map((transaction) => {
                  const isCredit = transaction.credit > 0;
                  return (
                    <Link
                      key={transaction.transactionRef}
                      to={`/accounts/${transaction.accountNumber}`}
                      className="flex items-center gap-3 border-b border-bank-border/70 px-5 py-3.5 transition-colors last:border-0 hover:bg-slate-50/60"
                    >
                      <TransactionTypeIcon type={transaction.type} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12.5px] font-medium text-bank-ink">
                          {transaction.description}
                        </p>
                        <p className="mt-0.5 text-[11px] text-bank-muted">
                          {formatDate(transaction.createdAt)} · {formatTime(transaction.createdAt)}
                        </p>
                      </div>
                      <p
                        className={`shrink-0 text-[12.5px] font-semibold tabular-nums ${
                          isCredit ? 'text-bank-credit' : 'text-bank-debit'
                        }`}
                      >
                        {isCredit ? '+' : '−'}
                        {formatCurrency(transaction.amount)}
                      </p>
                    </Link>
                  );
                })}
              </div>
            )}
          </Card>

          <div className="rounded-xl border border-bank-navy bg-bank-navy p-5 text-white">
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-white/50">
              Money movement
            </p>
            <h3 className="mt-2 text-base font-semibold tracking-tight">Move funds securely</h3>
            <p className="mt-1.5 text-xs leading-5 text-white/60">
              Transfers are validated and recorded on both accounts by the BankCore server.
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => navigate('/transfer')}
              disabled={activeAccounts.length === 0}
              icon={<ArrowUpRight className="h-3.5 w-3.5" />}
            >
              Start a transfer
            </Button>
          </div>
        </div>
      </div>

      <CreateAccountModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => reload()}
      />
    </div>
  );
}
