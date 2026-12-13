import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowLeftRight,
  ArrowUpRight,
  ReceiptText,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import type { Account, Transaction, TransactionType } from '../types/api';
import { accountsApi, transactionsApi } from '../api/endpoints';
import { ApiError } from '../api/client';
import { useApi } from '../hooks/useApi';
import { useDebounced } from '../hooks/useDebounced';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input, Select } from '../components/ui/Input';
import { PageSkeleton, TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../components/ui/States';
import { Pagination } from '../components/ui/Pagination';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { TableShell, tdClass, thClass } from '../components/ui/Table';
import { CopyButton } from '../components/banking/CopyButton';
import { MoneyModal } from '../components/banking/MoneyModal';
import { TransactionTypeBadge, TransactionTypeIcon } from '../components/banking/TransactionType';
import {
  accountTypeLabel,
  dateInputToInstant,
  formatCurrency,
  formatDate,
  formatTime,
} from '../utils/format';

export function AccountDetailPage() {
  const { accountNumber = '' } = useParams<{ accountNumber: string }>();
  const navigate = useNavigate();
  const toast = useToast();

  const [page, setPage] = useState(0);
  const [type, setType] = useState<'' | TransactionType>('');
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [moneyMode, setMoneyMode] = useState<'deposit' | 'withdraw' | null>(null);
  const [closeOpen, setCloseOpen] = useState(false);
  const [closing, setClosing] = useState(false);

  const debouncedSearch = useDebounced(search);

  const accountState = useApi<Account>(() => accountsApi.get(accountNumber), [accountNumber]);
  const transactionState = useApi(
    () =>
      transactionsApi.list(accountNumber, {
        page,
        size: 10,
        type: type || undefined,
        search: debouncedSearch.trim() || undefined,
        startDate: dateInputToInstant(startDate),
        endDate: dateInputToInstant(endDate, true),
      }),
    [accountNumber, page, type, debouncedSearch, startDate, endDate]
  );

  const account = accountState.data;
  const transactions = transactionState.data;

  if (accountState.loading) return <PageSkeleton />;
  if (accountState.error || !account) {
    return (
      <div className="space-y-4">
        <Link
          to="/accounts"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-bank-muted transition-colors hover:text-bank-navy"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to accounts
        </Link>
        <ErrorState
          title="Account unavailable"
          message={accountState.error ?? 'This account could not be found.'}
          onRetry={accountState.reload}
        />
      </div>
    );
  }

  const isActive = account.status === 'ACTIVE';
  const hasFilters = Boolean(type || search || startDate || endDate);

  const resetFilters = () => {
    setType('');
    setSearch('');
    setStartDate('');
    setEndDate('');
    setPage(0);
  };

  const handleClose = async () => {
    setClosing(true);
    try {
      await accountsApi.close(account.accountNumber);
      toast.success('Account closed.');
      setCloseOpen(false);
      accountState.reload();
      transactionState.reload();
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
      <Link
        to="/accounts"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-bank-muted transition-colors hover:text-bank-navy"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to accounts
      </Link>

      <PageHeader
        title={`${accountTypeLabel(account.accountType)} account`}
        description={`${account.ownerName} · ${account.customerCode}`}
        actions={
          <>
            <Button
              variant="secondary"
              icon={<ArrowDownLeft className="h-4 w-4" />}
              onClick={() => setMoneyMode('deposit')}
              disabled={!isActive}
            >
              Deposit
            </Button>
            <Button
              variant="secondary"
              icon={<ArrowUpRight className="h-4 w-4" />}
              onClick={() => setMoneyMode('withdraw')}
              disabled={!isActive}
            >
              Withdraw
            </Button>
            <Button
              icon={<ArrowLeftRight className="h-4 w-4" />}
              onClick={() => navigate(`/transfer?from=${account.accountNumber}`)}
              disabled={!isActive}
            >
              Transfer
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl bg-bank-navy p-6 text-white lg:col-span-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-white/50">
                {accountTypeLabel(account.accountType)} account · {account.maskedAccountNumber}
              </p>
              <p className="mt-4 text-[34px] font-semibold leading-none tracking-tight tabular-nums">
                {formatCurrency(account.balance)}
              </p>
              <p className="mt-2 text-xs text-white/55">Current balance</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-[10px] font-medium text-white/80">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isActive ? 'bg-green-400' : 'bg-white/40'
                }`}
                aria-hidden="true"
              />
              {isActive ? 'Active' : 'Closed'}
            </span>
          </div>

          <div className="mt-7 grid gap-4 border-t border-white/10 pt-4 sm:grid-cols-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.08em] text-white/45">
                Available to withdraw
              </p>
              <p className="mt-1 text-[13px] font-medium tabular-nums text-white/90">
                {formatCurrency(account.availableWithdrawalLimit)}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.08em] text-white/45">Opened</p>
              <p className="mt-1 text-[13px] font-medium text-white/90">
                {formatDate(account.createdAt)}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.08em] text-white/45">Account type</p>
              <p className="mt-1 text-[13px] font-medium text-white/90">
                {accountTypeLabel(account.accountType)}
              </p>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader title="Account details" description="Server-enforced account terms." />
          <dl className="border-t border-bank-border">
            <div className="flex items-start justify-between gap-4 border-b border-bank-border/70 px-5 py-3.5">
              <dt className="text-xs text-bank-muted">Account number</dt>
              <dd className="flex items-center gap-2">
                <span className="font-mono text-xs text-bank-ink">{account.accountNumber}</span>
                <CopyButton value={account.accountNumber} />
              </dd>
            </div>
            <div className="border-b border-bank-border/70 px-5 py-3.5">
              <dt className="text-xs text-bank-muted">Terms</dt>
              <dd className="mt-1 text-xs leading-5 text-bank-ink">{account.termsSummary}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-bank-border/70 px-5 py-3.5">
              <dt className="text-xs text-bank-muted">Customer code</dt>
              <dd className="font-mono text-xs text-bank-ink">{account.customerCode}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-5 py-3.5">
              <dt className="text-xs text-bank-muted">Status</dt>
              <dd>
                <Badge tone={isActive ? 'success' : 'neutral'} dot>
                  {isActive ? 'Active' : 'Closed'}
                </Badge>
              </dd>
            </div>
            {account.closedAt && (
              <div className="flex items-center justify-between gap-4 border-t border-bank-border/70 px-5 py-3.5">
                <dt className="text-xs text-bank-muted">Closed on</dt>
                <dd className="text-xs text-bank-ink">{formatDate(account.closedAt)}</dd>
              </div>
            )}
          </dl>
          {isActive && (
            <div className="border-t border-bank-border px-5 py-3.5">
              <Button
                variant="ghost"
                size="sm"
                className="-ml-2 text-bank-debit hover:bg-red-50 hover:text-bank-debit"
                icon={<XCircle className="h-3.5 w-3.5" />}
                onClick={() => setCloseOpen(true)}
              >
                Close account
              </Button>
            </div>
          )}
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Transaction history"
          description="Every deposit, withdrawal, and transfer posted to this account."
          action={
            transactions ? (
              <span className="text-[11px] text-bank-muted">
                {transactions.totalElements} {transactions.totalElements === 1 ? 'entry' : 'entries'}
              </span>
            ) : null
          }
        />

        <div className="grid grid-cols-1 gap-3 border-t border-bank-border bg-slate-50/40 px-4 py-3.5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_160px_150px_150px_auto] lg:items-end lg:px-5">
          <Input
            aria-label="Search transactions"
            placeholder="Search description or reference"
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
          <Input
            type="date"
            aria-label="Start date"
            value={startDate}
            max={endDate || undefined}
            onChange={(event) => {
              setStartDate(event.target.value);
              setPage(0);
            }}
            size="sm"
          />
          <Input
            type="date"
            aria-label="End date"
            value={endDate}
            min={startDate || undefined}
            onChange={(event) => {
              setEndDate(event.target.value);
              setPage(0);
            }}
            size="sm"
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={resetFilters}
            disabled={!hasFilters}
            icon={<RotateCcw className="h-3.5 w-3.5" />}
            className="justify-self-start lg:justify-self-auto"
          >
            Reset
          </Button>
        </div>

        {transactionState.loading ? (
          <TableSkeleton rows={6} />
        ) : transactionState.error ? (
          <div className="p-5">
            <ErrorState message={transactionState.error} onRetry={transactionState.reload} />
          </div>
        ) : !transactions || transactions.content.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={ReceiptText}
              title={hasFilters ? 'No matching transactions' : 'No transactions yet'}
              description={
                hasFilters
                  ? 'Adjust or reset the filters to see this account’s posted activity.'
                  : 'Deposits, withdrawals, and transfers will appear here after they are posted.'
              }
              action={
                hasFilters ? (
                  <Button variant="secondary" size="sm" onClick={resetFilters}>
                    Reset filters
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    icon={<ArrowDownLeft className="h-4 w-4" />}
                    onClick={() => setMoneyMode('deposit')}
                  >
                    Make a deposit
                  </Button>
                )
              }
            />
          </div>
        ) : (
          <>
            <div className="hidden md:block">
              <TableShell>
                <thead>
                  <tr>
                    <th className={thClass}>Date</th>
                    <th className={thClass}>Description</th>
                    <th className={thClass}>Type</th>
                    <th className={`${thClass} text-right`}>Debit</th>
                    <th className={`${thClass} text-right`}>Credit</th>
                    <th className={`${thClass} text-right`}>Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.content.map((transaction) => (
                    <TransactionRow key={transaction.transactionRef} transaction={transaction} />
                  ))}
                </tbody>
              </TableShell>
            </div>

            <div className="divide-y divide-bank-border md:hidden">
              {transactions.content.map((transaction) => (
                <div key={transaction.transactionRef} className="px-4 py-4">
                  <div className="flex items-start gap-3">
                    <TransactionTypeIcon type={transaction.type} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-bank-ink">
                        {transaction.description}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-bank-muted">
                        {transaction.transactionRef}
                      </p>
                    </div>
                    <p
                      className={`shrink-0 text-[13px] font-semibold tabular-nums ${
                        transaction.credit > 0 ? 'text-bank-credit' : 'text-bank-debit'
                      }`}
                    >
                      {transaction.credit > 0 ? '+' : '−'}
                      {formatCurrency(transaction.amount)}
                    </p>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between pl-11 text-[11px] text-bank-muted">
                    <span>
                      {formatDate(transaction.createdAt)} · {formatTime(transaction.createdAt)}
                    </span>
                    <span className="tabular-nums">
                      Balance {formatCurrency(transaction.balanceAfter)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <Pagination
              page={transactions.page}
              totalPages={transactions.totalPages}
              totalElements={transactions.totalElements}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>

      <MoneyModal
        open={moneyMode !== null}
        mode={moneyMode ?? 'deposit'}
        account={account}
        onClose={() => setMoneyMode(null)}
        onSuccess={() => {
          accountState.reload();
          transactionState.reload();
        }}
      />

      <ConfirmDialog
        open={closeOpen}
        title="Close this account?"
        description="Closing is final. Deposits, withdrawals, and transfers stop immediately."
        confirmLabel="Close account"
        loading={closing}
        onConfirm={handleClose}
        onClose={() => setCloseOpen(false)}
        confirmDisabled={account.balance !== 0}
      >
        {account.balance !== 0 ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-5 text-bank-warning">
            This account must first be settled to exactly ₹0.00. Withdraw or transfer{' '}
            {formatCurrency(account.balance)} before closing it.
          </div>
        ) : (
          <p className="text-sm leading-6 text-bank-slate">
            The account will remain visible in your history with a closed status. Its transaction
            ledger is preserved.
          </p>
        )}
      </ConfirmDialog>
    </div>
  );
}

function TransactionRow({ transaction }: { transaction: Transaction }) {
  return (
    <tr className="transition-colors hover:bg-slate-50/60">
      <td className={tdClass}>
        <p className="text-xs font-medium text-bank-ink">{formatDate(transaction.createdAt)}</p>
        <p className="mt-0.5 text-[11px] text-bank-muted">{formatTime(transaction.createdAt)}</p>
      </td>
      <td className={tdClass}>
        <p className="max-w-[260px] truncate text-[13px] font-medium text-bank-ink">
          {transaction.description}
        </p>
        <p className="mt-0.5 font-mono text-[10px] text-bank-muted">
          {transaction.transactionRef}
          {transaction.counterpartyAccountNumber && (
            <span className="ml-2 font-sans">· {transaction.counterpartyAccountNumber}</span>
          )}
        </p>
      </td>
      <td className={tdClass}>
        <TransactionTypeBadge type={transaction.type} />
      </td>
      <td className={`${tdClass} text-right tabular-nums`}>
        {transaction.debit > 0 ? (
          <span className="font-medium text-bank-debit">−{formatCurrency(transaction.debit)}</span>
        ) : (
          <span className="text-slate-300">—</span>
        )}
      </td>
      <td className={`${tdClass} text-right tabular-nums`}>
        {transaction.credit > 0 ? (
          <span className="font-medium text-bank-credit">
            +{formatCurrency(transaction.credit)}
          </span>
        ) : (
          <span className="text-slate-300">—</span>
        )}
      </td>
      <td className={`${tdClass} text-right font-medium text-bank-ink tabular-nums`}>
        {formatCurrency(transaction.balanceAfter)}
      </td>
    </tr>
  );
}
