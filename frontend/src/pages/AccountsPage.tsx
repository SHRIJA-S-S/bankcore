import { useState } from 'react';
import { Landmark, Plus } from 'lucide-react';
import type { Account } from '../types/api';
import { accountsApi } from '../api/endpoints';
import { useApi } from '../hooks/useApi';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { PageSkeleton } from '../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../components/ui/States';
import { AccountGridCard } from '../components/banking/AccountCards';
import { CreateAccountModal } from '../components/banking/CreateAccountModal';
import { formatCurrency } from '../utils/format';

export function AccountsPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const { data: accounts, loading, error, reload } = useApi<Account[]>(() => accountsApi.list(), []);

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const list = accounts ?? [];
  const active = list.filter((account) => account.status === 'ACTIVE');
  const closed = list.filter((account) => account.status === 'CLOSED');
  const totalBalance = active.reduce((sum, account) => sum + account.balance, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accounts"
        description="Every savings and current account linked to your customer profile."
        actions={
          <Button
            icon={<Plus className="h-4 w-4" />}
            onClick={() => setCreateOpen(true)}
          >
            New account
          </Button>
        }
      />

      {list.length > 0 && (
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-bank-border bg-bank-border sm:grid-cols-3">
          <div className="bg-white px-5 py-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-bank-muted">
              Active balance
            </p>
            <p className="mt-1 text-lg font-semibold text-bank-ink tabular-nums">
              {formatCurrency(totalBalance)}
            </p>
          </div>
          <div className="bg-white px-5 py-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-bank-muted">
              Active accounts
            </p>
            <p className="mt-1 text-lg font-semibold text-bank-ink tabular-nums">{active.length}</p>
          </div>
          <div className="bg-white px-5 py-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-bank-muted">
              Closed accounts
            </p>
            <p className="mt-1 text-lg font-semibold text-bank-ink tabular-nums">{closed.length}</p>
          </div>
        </div>
      )}

      {list.length === 0 ? (
        <EmptyState
          icon={Landmark}
          title="No accounts open"
          description="Open a savings account for everyday banking or a current account with overdraft support."
          action={
            <Button
              icon={<Plus className="h-4 w-4" />}
              onClick={() => setCreateOpen(true)}
            >
              Open an account
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((account) => (
            <AccountGridCard key={account.id} account={account} />
          ))}
        </div>
      )}

      <CreateAccountModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => reload()}
      />
    </div>
  );
}
