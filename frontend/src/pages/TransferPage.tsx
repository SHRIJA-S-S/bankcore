import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Landmark,
  Lock,
  Plus,
  ReceiptText,
} from 'lucide-react';
import type { Account, TransferReceipt } from '../types/api';
import { accountsApi, transactionsApi } from '../api/endpoints';
import { ApiError } from '../api/client';
import { useApi } from '../hooks/useApi';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Button, buttonClasses } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { Input, Select } from '../components/ui/Input';
import { PageSkeleton } from '../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../components/ui/States';
import {
  accountTypeLabel,
  formatCurrency,
  formatDateTime,
  parseAmount,
} from '../utils/format';

const quickAmounts = [500, 1000, 5000, 10000];

export function TransferPage() {
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const { data: accounts, loading, error, reload } = useApi<Account[]>(
    () => accountsApi.list(),
    []
  );

  const [fromAccountNumber, setFromAccountNumber] = useState(searchParams.get('from') ?? '');
  const [toAccountNumber, setToAccountNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<TransferReceipt | null>(null);
  const idempotencyKey = useRef<string>(crypto.randomUUID());

  const activeAccounts = (accounts ?? []).filter((account) => account.status === 'ACTIVE');
  const fromAccount = activeAccounts.find((account) => account.accountNumber === fromAccountNumber);

  useEffect(() => {
    if (!accounts) return;
    const active = accounts.filter((account) => account.status === 'ACTIVE');
    setFromAccountNumber((current) => {
      if (current && active.some((account) => account.accountNumber === current)) {
        return current;
      }
      const requested = searchParams.get('from');
      if (requested && active.some((account) => account.accountNumber === requested)) {
        return requested;
      }
      return active[0]?.accountNumber ?? '';
    });
  }, [accounts, searchParams]);

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const resetForm = () => {
    setReceipt(null);
    setToAccountNumber('');
    setAmount('');
    setDescription('');
    setFieldErrors({});
    setFormError(null);
    idempotencyKey.current = crypto.randomUUID();
    reload();
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    if (!fromAccount) {
      setFormError('Select an active account to transfer from.');
      return;
    }
    if (!toAccountNumber.trim()) {
      setFieldErrors({ toAccountNumber: 'Enter the destination account number.' });
      return;
    }
    if (toAccountNumber.trim().toLowerCase() === fromAccount.accountNumber.toLowerCase()) {
      setFieldErrors({ toAccountNumber: 'Choose a different destination account.' });
      return;
    }
    const parsed = parseAmount(amount);
    if (parsed === null) {
      setFieldErrors({ amount: 'Enter an amount greater than zero with at most two decimal places.' });
      return;
    }
    if (parsed > fromAccount.availableWithdrawalLimit) {
      setFieldErrors({
        amount: `This account can transfer up to ${formatCurrency(fromAccount.availableWithdrawalLimit)} right now.`,
      });
      return;
    }

    setSubmitting(true);
    try {
      const result = await transactionsApi.transfer(
        {
          fromAccountNumber: fromAccount.accountNumber,
          toAccountNumber: toAccountNumber.trim(),
          amount: parsed,
          description: description.trim() || undefined,
        },
        idempotencyKey.current
      );
      setReceipt(result);
      toast.success('Transfer completed and posted to both accounts.');
      reload();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setFieldErrors(caught.fieldErrors);
        if (Object.keys(caught.fieldErrors).length === 0) {
          setFormError(caught.message);
        }
      } else {
        setFormError('The transfer could not be completed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (activeAccounts.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Transfer funds"
          description="Move money between accounts with server-side balance and ownership checks."
        />
        <EmptyState
          icon={Landmark}
          title="No active account to transfer from"
          description="Open a savings or current account first, then you can move funds securely."
          action={
            <Link to="/accounts" className={buttonClasses('primary')}>
              <Plus className="h-4 w-4" />
              Open an account
            </Link>
          }
        />
      </div>
    );
  }

  if (receipt) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Transfer complete"
          description="The server posted this movement to both accounts and returned the receipt below."
        />
        <Card className="mx-auto w-full max-w-2xl overflow-hidden">
          <div className="border-b border-bank-border bg-green-50/60 px-6 py-6 text-center">
            <CheckCircle2 className="mx-auto h-9 w-9 text-bank-credit" aria-hidden="true" />
            <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.12em] text-bank-credit">
              Transfer successful
            </p>
            <p className="mt-1.5 text-3xl font-semibold tracking-tight text-bank-ink tabular-nums">
              {formatCurrency(receipt.amount)}
            </p>
          </div>
          <dl className="divide-y divide-bank-border px-6">
            <ReceiptRow label="From" value={receipt.fromAccountNumber} mono />
            <ReceiptRow label="To" value={receipt.toAccountNumber} mono />
            <ReceiptRow label="Reference" value={receipt.transactionRef} mono />
            <ReceiptRow label="Posted" value={formatDateTime(receipt.createdAt)} />
            <ReceiptRow
              label="Sender balance after"
              value={formatCurrency(receipt.senderBalanceAfter)}
              strong
            />
          </dl>
          <div className="flex flex-col gap-2 border-t border-bank-border bg-slate-50/60 px-6 py-4 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={resetForm} icon={<Plus className="h-4 w-4" />}>
              New transfer
            </Button>
            <Link
              to={`/accounts/${receipt.fromAccountNumber}`}
              className={buttonClasses('primary')}
            >
              <ReceiptText className="h-4 w-4" />
              View account
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const remaining = fromAccount ? fromAccount.balance - (parseAmount(amount) ?? 0) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transfer funds"
        description="Transfers are atomic, idempotent, and verified against the sender’s available balance."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader
            title="Transfer details"
            description="The destination account must exist and be active."
          />
          <form onSubmit={handleSubmit} className="space-y-5 border-t border-bank-border px-5 py-5 sm:px-6">
            <Select
              label="From account"
              value={fromAccountNumber}
              onChange={(event) => {
                setFromAccountNumber(event.target.value);
                setFieldErrors({});
              }}
              error={fieldErrors.fromAccountNumber}
            >
              {activeAccounts.map((account) => (
                <option key={account.id} value={account.accountNumber}>
                  {accountTypeLabel(account.accountType)} · {account.maskedAccountNumber} —{' '}
                  {formatCurrency(account.balance)}
                </option>
              ))}
            </Select>

            <Input
              label="To account number"
              placeholder="Enter the full destination account number"
              value={toAccountNumber}
              onChange={(event) => setToAccountNumber(event.target.value)}
              error={fieldErrors.toAccountNumber}
              autoComplete="off"
              hint="Account numbers are shown in full on the account details page."
            />

            <Input
              label="Amount"
              prefix="₹"
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              error={fieldErrors.amount}
              hint={
                fromAccount
                  ? `Available to transfer: ${formatCurrency(fromAccount.availableWithdrawalLimit)}`
                  : undefined
              }
            />

            <div className="flex flex-wrap gap-2">
              {quickAmounts.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setAmount(value.toFixed(2))}
                  className="rounded-md border border-bank-border px-2.5 py-1 text-[11px] font-medium text-bank-slate transition-colors hover:border-bank-navy/30 hover:bg-slate-50"
                >
                  {formatCurrency(value)}
                </button>
              ))}
            </div>

            <Input
              label="Description (optional)"
              placeholder="Rent, invoice, family transfer…"
              value={description}
              maxLength={255}
              onChange={(event) => setDescription(event.target.value)}
              error={fieldErrors.description}
            />

            {formError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-5 text-bank-debit" role="alert">
                {formError}
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-bank-border pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-1.5 text-[11px] text-bank-muted">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Balances and limits are validated by the server.
              </p>
              <Button
                type="submit"
                loading={submitting}
                icon={<ArrowLeftRight className="h-4 w-4" />}
                className="w-full sm:w-auto"
              >
                Transfer funds
              </Button>
            </div>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader title="Transfer summary" description="Recalculated as you type." />
            <dl className="divide-y divide-bank-border border-t border-bank-border">
              <SummaryRow
                label="From"
                value={fromAccount ? fromAccount.maskedAccountNumber : '—'}
              />
              <SummaryRow
                label="Available"
                value={fromAccount ? formatCurrency(fromAccount.availableWithdrawalLimit) : '—'}
              />
              <SummaryRow
                label="Transfer amount"
                value={formatCurrency(parseAmount(amount) ?? 0)}
              />
              <SummaryRow
                label="Balance after"
                value={fromAccount ? formatCurrency(remaining) : '—'}
                strong
              />
            </dl>
            {fromAccount && remaining < 0 && (
              <p className="border-t border-amber-200 bg-amber-50 px-5 py-3 text-[11px] leading-5 text-bank-warning">
                This transfer would draw {formatCurrency(Math.abs(remaining))} from the available
                overdraft on a current account. Savings accounts cannot go below their minimum
                balance.
              </p>
            )}
          </Card>

          <div className="rounded-xl border border-bank-border bg-white p-5 shadow-card">
            <div className="flex items-center gap-2 text-xs font-semibold text-bank-navy">
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              Before you confirm
            </div>
            <ul className="mt-3 space-y-2 text-[11px] leading-5 text-bank-muted">
              <li>Verify the destination account number carefully; transfers are final.</li>
              <li>Both account rows are locked while the transfer is applied.</li>
              <li>A duplicate retry with the same key cannot post twice.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReceiptRow({
  label,
  value,
  mono = false,
  strong = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <dt className="text-xs text-bank-muted">{label}</dt>
      <dd
        className={`${mono ? 'font-mono text-[11px]' : 'text-xs'} ${
          strong ? 'font-semibold text-bank-ink' : 'text-bank-ink'
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-3.5">
      <dt className="text-xs text-bank-muted">{label}</dt>
      <dd
        className={`tabular-nums ${
          strong ? 'text-sm font-semibold text-bank-ink' : 'text-xs font-medium text-bank-slate'
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
