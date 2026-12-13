import { useState } from 'react';
import { ReceiptText, Search } from 'lucide-react';
import type { Transaction, TransactionType } from '../../types/api';
import { adminApi } from '../../api/endpoints';
import { useApi } from '../../hooks/useApi';
import { useDebounced } from '../../hooks/useDebounced';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader } from '../../components/ui/Card';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../../components/ui/States';
import { Pagination } from '../../components/ui/Pagination';
import { TableShell, tdClass, thClass } from '../../components/ui/Table';
import { TransactionTypeBadge } from '../../components/banking/TransactionType';
import { formatCurrency, formatDate, formatTime } from '../../utils/format';

export function AdminTransactionsPage() {
  const [search, setSearch] = useState('');
  const [type, setType] = useState<'' | TransactionType>('');
  const [page, setPage] = useState(0);
  const debouncedSearch = useDebounced(search);

  const { data, loading, error, reload } = useApi(
    () =>
      adminApi.transactions({
        search: debouncedSearch.trim() || undefined,
        type: type || undefined,
        page,
        size: 12,
      }),
    [debouncedSearch, type, page]
  );

  const hasFilters = Boolean(debouncedSearch.trim() || type);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transaction ledger"
        description="Audit every posted deposit, withdrawal, and transfer across the bank."
      />

      <Card>
        <CardHeader
          title="Ledger entries"
          description="Search by reference, description, or account number."
          action={
            data ? (
              <span className="text-[11px] text-bank-muted">
                {data.totalElements} {data.totalElements === 1 ? 'entry' : 'entries'}
              </span>
            ) : null
          }
        />

        <div className="grid grid-cols-1 gap-3 border-t border-bank-border bg-slate-50/40 px-4 py-3.5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_180px_auto] lg:items-center lg:px-5">
          <Input
            aria-label="Search transactions"
            placeholder="Search reference, description, or account number"
            leadingIcon={Search}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
            size="sm"
          />
          <Select
            aria-label="Filter by transaction type"
            value={type}
            onChange={(event) => {
              setType(event.target.value as '' | TransactionType);
              setPage(0);
            }}
            size="sm"
          >
            <option value="">All types</option>
            <option value="DEPOSIT">Deposits</option>
            <option value="WITHDRAWAL">Withdrawals</option>
            <option value="TRANSFER_IN">Transfers in</option>
            <option value="TRANSFER_OUT">Transfers out</option>
          </Select>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch('');
              setType('');
              setPage(0);
            }}
            disabled={!hasFilters}
            className="justify-self-start lg:justify-self-auto"
          >
            Reset
          </Button>
        </div>

        {loading ? (
          <TableSkeleton rows={8} />
        ) : error ? (
          <div className="p-5">
            <ErrorState message={error} onRetry={reload} />
          </div>
        ) : !data || data.content.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={ReceiptText}
              title={hasFilters ? 'No matching entries' : 'The ledger is empty'}
              description={
                hasFilters
                  ? 'Adjust or reset the filters to see posted activity.'
                  : 'Deposits, withdrawals, and transfers will appear here once posted.'
              }
            />
          </div>
        ) : (
          <>
            <div className="hidden lg:block">
              <TableShell>
                <thead>
                  <tr>
                    <th className={thClass}>Reference</th>
                    <th className={thClass}>Account</th>
                    <th className={thClass}>Description</th>
                    <th className={thClass}>Type</th>
                    <th className={`${thClass} text-right`}>Debit</th>
                    <th className={`${thClass} text-right`}>Credit</th>
                    <th className={`${thClass} text-right`}>Balance after</th>
                    <th className={thClass}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.content.map((transaction) => (
                    <LedgerRow key={transaction.transactionRef} transaction={transaction} />
                  ))}
                </tbody>
              </TableShell>
            </div>

            <div className="divide-y divide-bank-border lg:hidden">
              {data.content.map((transaction) => (
                <LedgerCard key={transaction.transactionRef} transaction={transaction} />
              ))}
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
    </div>
  );
}

function LedgerCard({ transaction }: { transaction: Transaction }) {
  const completed = transaction.status === 'COMPLETED';
  return (
    <div className="px-4 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-mono text-[11px] text-bank-ink">
            {transaction.transactionRef}
          </p>
          <p className="mt-0.5 text-[11px] text-bank-muted">
            {formatDate(transaction.createdAt)} · {formatTime(transaction.createdAt)}
          </p>
        </div>
        <Badge tone={completed ? 'success' : 'danger'} dot>
          {completed ? 'Completed' : 'Failed'}
        </Badge>
      </div>
      <div className="mt-2.5 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[12.5px] text-bank-ink">{transaction.description}</p>
          <p className="mt-0.5 truncate font-mono text-[10px] text-bank-muted">
            {transaction.accountNumber}
            {transaction.counterpartyAccountNumber
              ? ` → ${transaction.counterpartyAccountNumber}`
              : ''}
          </p>
          <div className="mt-2">
            <TransactionTypeBadge type={transaction.type} />
          </div>
        </div>
        <div className="shrink-0 text-right">
          {transaction.debit > 0 ? (
            <p className="text-[13px] font-medium text-bank-debit tabular-nums">
              −{formatCurrency(transaction.debit)}
            </p>
          ) : transaction.credit > 0 ? (
            <p className="text-[13px] font-medium text-bank-credit tabular-nums">
              +{formatCurrency(transaction.credit)}
            </p>
          ) : (
            <p className="text-[13px] text-slate-300">—</p>
          )}
          <p className="mt-0.5 text-[10px] text-bank-muted tabular-nums">
            Bal {formatCurrency(transaction.balanceAfter)}
          </p>
        </div>
      </div>
    </div>
  );
}

function LedgerRow({ transaction }: { transaction: Transaction }) {
  const completed = transaction.status === 'COMPLETED';
  return (
    <tr className="transition-colors hover:bg-slate-50/60">
      <td className={tdClass}>
        <p className="font-mono text-[11px] text-bank-ink">{transaction.transactionRef}</p>
        <p className="mt-0.5 text-[11px] text-bank-muted">
          {formatDate(transaction.createdAt)} · {formatTime(transaction.createdAt)}
        </p>
      </td>
      <td className={tdClass}>
        <p className="font-mono text-[11px] text-bank-ink">{transaction.accountNumber}</p>
        {transaction.counterpartyAccountNumber && (
          <p className="mt-0.5 font-mono text-[10px] text-bank-muted">
            ↔ {transaction.counterpartyAccountNumber}
          </p>
        )}
      </td>
      <td className={tdClass}>
        <p className="max-w-[240px] truncate text-[12.5px] text-bank-ink">
          {transaction.description}
        </p>
      </td>
      <td className={tdClass}>
        <TransactionTypeBadge type={transaction.type} />
      </td>
      <td className={`${tdClass} text-right tabular-nums`}>
        {transaction.debit > 0 ? (
          <span className="text-[12.5px] font-medium text-bank-debit">
            −{formatCurrency(transaction.debit)}
          </span>
        ) : (
          <span className="text-slate-300">—</span>
        )}
      </td>
      <td className={`${tdClass} text-right tabular-nums`}>
        {transaction.credit > 0 ? (
          <span className="text-[12.5px] font-medium text-bank-credit">
            +{formatCurrency(transaction.credit)}
          </span>
        ) : (
          <span className="text-slate-300">—</span>
        )}
      </td>
      <td className={`${tdClass} text-right font-medium text-bank-ink tabular-nums`}>
        {formatCurrency(transaction.balanceAfter)}
      </td>
      <td className={tdClass}>
        <Badge tone={completed ? 'success' : 'danger'} dot>
          {completed ? 'Completed' : 'Failed'}
        </Badge>
      </td>
    </tr>
  );
}
