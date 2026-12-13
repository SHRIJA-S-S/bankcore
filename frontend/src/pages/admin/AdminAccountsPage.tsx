import { useState } from 'react';
import { Landmark, Search, XCircle } from 'lucide-react';
import type { Account, AccountStatus } from '../../types/api';
import { adminApi } from '../../api/endpoints';
import { ApiError } from '../../api/client';
import { useApi } from '../../hooks/useApi';
import { useDebounced } from '../../hooks/useDebounced';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader } from '../../components/ui/Card';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../../components/ui/States';
import { Pagination } from '../../components/ui/Pagination';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { TableShell, tdClass, thClass } from '../../components/ui/Table';
import { accountTypeLabel, formatCurrency, formatDate } from '../../utils/format';

export function AdminAccountsPage() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'' | AccountStatus>('');
  const [page, setPage] = useState(0);
  const debouncedSearch = useDebounced(search);

  const [target, setTarget] = useState<Account | null>(null);
  const [closing, setClosing] = useState(false);

  const { data, loading, error, reload } = useApi(
    () =>
      adminApi.accounts({
        query: debouncedSearch.trim() || undefined,
        status: status || undefined,
        page,
        size: 10,
      }),
    [debouncedSearch, status, page]
  );

  const hasFilters = Boolean(debouncedSearch.trim() || status);

  const handleClose = async () => {
    if (!target) return;
    setClosing(true);
    try {
      await adminApi.closeAccount(target.accountNumber);
      toast.success('Account closed.');
      setTarget(null);
      reload();
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : 'The account could not be closed.'
      );
    } finally {
      setClosing(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="All accounts"
        description="Review every account in the portfolio and close settled accounts."
      />

      <Card>
        <CardHeader
          title="Account register"
          description="Search by account number, owner name, or customer code."
          action={
            data ? (
              <span className="text-[11px] text-bank-muted">
                {data.totalElements} {data.totalElements === 1 ? 'account' : 'accounts'}
              </span>
            ) : null
          }
        />

        <div className="grid grid-cols-1 gap-3 border-t border-bank-border bg-slate-50/40 px-4 py-3.5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_180px_auto] lg:items-center lg:px-5">
          <Input
            aria-label="Search accounts"
            placeholder="Search account number, owner, or customer code"
            leadingIcon={Search}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
            size="sm"
          />
          <Select
            aria-label="Filter by account status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as '' | AccountStatus);
              setPage(0);
            }}
            size="sm"
          >
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="CLOSED">Closed</option>
          </Select>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch('');
              setStatus('');
              setPage(0);
            }}
            disabled={!hasFilters}
            className="justify-self-start lg:justify-self-auto"
          >
            Reset
          </Button>
        </div>

        {loading ? (
          <TableSkeleton rows={6} />
        ) : error ? (
          <div className="p-5">
            <ErrorState message={error} onRetry={reload} />
          </div>
        ) : !data || data.content.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={Landmark}
              title={hasFilters ? 'No matching accounts' : 'No accounts yet'}
              description={
                hasFilters
                  ? 'Adjust or reset the filters to see accounts in the portfolio.'
                  : 'Accounts appear here as soon as customers open them.'
              }
            />
          </div>
        ) : (
          <>
            <div className="hidden lg:block">
              <TableShell>
                <thead>
                  <tr>
                    <th className={thClass}>Account</th>
                    <th className={thClass}>Owner</th>
                    <th className={thClass}>Status</th>
                    <th className={thClass}>Type</th>
                    <th className={`${thClass} text-right`}>Balance</th>
                    <th className={`${thClass} text-right`}>Opened</th>
                    <th className={`${thClass} text-right`}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.content.map((account) => {
                    const active = account.status === 'ACTIVE';
                    return (
                      <tr key={account.id} className="transition-colors hover:bg-slate-50/60">
                        <td className={tdClass}>
                          <span className="font-mono text-[11.5px] text-bank-ink">
                            {account.maskedAccountNumber}
                          </span>
                        </td>
                        <td className={tdClass}>
                          <p className="text-[13px] text-bank-ink">{account.ownerName}</p>
                          <p className="mt-0.5 font-mono text-[10px] text-bank-muted">
                            {account.customerCode}
                          </p>
                        </td>
                        <td className={tdClass}>
                          <Badge tone={active ? 'success' : 'neutral'} dot>
                            {active ? 'Active' : 'Closed'}
                          </Badge>
                        </td>
                        <td className={`${tdClass} text-xs`}>
                          {accountTypeLabel(account.accountType)}
                        </td>
                        <td
                          className={`${tdClass} text-right font-medium text-bank-ink tabular-nums`}
                        >
                          {formatCurrency(account.balance)}
                        </td>
                        <td className={`${tdClass} text-right text-xs tabular-nums`}>
                          {formatDate(account.createdAt)}
                        </td>
                        <td className={`${tdClass} text-right`}>
                          {active ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 px-2 text-bank-debit hover:bg-red-50 hover:text-bank-debit"
                              icon={<XCircle className="h-3.5 w-3.5" />}
                              onClick={() => setTarget(account)}
                            >
                              Close
                            </Button>
                          ) : (
                            <span className="text-[11px] text-slate-300">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </TableShell>
            </div>

            <div className="divide-y divide-bank-border lg:hidden">
              {data.content.map((account) => {
                const active = account.status === 'ACTIVE';
                return (
                  <div key={account.id} className="px-4 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-[11.5px] text-bank-ink">
                          {account.maskedAccountNumber}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-bank-muted">
                          {account.ownerName}
                          <span className="ml-1.5 font-mono text-[10px]">
                            {account.customerCode}
                          </span>
                        </p>
                      </div>
                      <Badge tone={active ? 'success' : 'neutral'} dot>
                        {active ? 'Active' : 'Closed'}
                      </Badge>
                    </div>
                    <div className="mt-3 flex items-end justify-between gap-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.07em] text-bank-muted">
                          {accountTypeLabel(account.accountType)} · opened{' '}
                          {formatDate(account.createdAt)}
                        </p>
                        <p className="mt-0.5 text-sm font-medium text-bank-ink tabular-nums">
                          {formatCurrency(account.balance)}
                        </p>
                      </div>
                      {active && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 shrink-0 px-2 text-bank-debit hover:bg-red-50 hover:text-bank-debit"
                          icon={<XCircle className="h-3.5 w-3.5" />}
                          onClick={() => setTarget(account)}
                        >
                          Close
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              totalElements={data.totalElements}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>

      <ConfirmDialog
        open={target !== null}
        title="Close this account?"
        description="Closing is final and enforced by the server."
        confirmLabel="Close account"
        loading={closing}
        confirmDisabled={Boolean(target && target.balance !== 0)}
        onConfirm={handleClose}
        onClose={() => setTarget(null)}
      >
        {target && target.balance !== 0 ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-5 text-bank-warning">
            This account holds {formatCurrency(target.balance)}. It must be settled to exactly
            ₹0.00 before it can be closed.
          </div>
        ) : (
          <p className="text-sm leading-6 text-bank-slate">
            {target?.ownerName} will no longer be able to deposit, withdraw, or transfer from{' '}
            <span className="font-mono text-xs text-bank-ink">{target?.maskedAccountNumber}</span>. The
            ledger history is preserved.
          </p>
        )}
      </ConfirmDialog>
    </div>
  );
}
