import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import type { Account } from '../../types/api';
import { transactionsApi } from '../../api/endpoints';
import { ApiError } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, parseAmount } from '../../utils/format';
import { cn } from '../../utils/cn';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

type Mode = 'deposit' | 'withdraw';

const quickAmounts = [500, 1000, 5000, 10000];

export function MoneyModal({
  open,
  mode,
  account,
  onClose,
  onSuccess,
}: {
  open: boolean;
  mode: Mode;
  account: Account;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const toast = useToast();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const idempotencyKey = useRef<string>('');

  const isDeposit = mode === 'deposit';

  useEffect(() => {
    if (open) {
      setAmount('');
      setDescription('');
      setError(null);
      setFieldError(undefined);
      setSubmitting(false);
      idempotencyKey.current = crypto.randomUUID();
    }
  }, [open]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setFieldError(undefined);

    const parsed = parseAmount(amount);
    if (parsed === null) {
      setFieldError('Enter an amount greater than zero with at most two decimal places.');
      return;
    }
    if (!isDeposit && parsed > account.availableWithdrawalLimit) {
      setFieldError(
        `This account can withdraw up to ${formatCurrency(account.availableWithdrawalLimit)} right now.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        accountNumber: account.accountNumber,
        amount: parsed,
        description: description.trim() || undefined,
      };
      if (isDeposit) {
        await transactionsApi.deposit(payload, idempotencyKey.current);
      } else {
        await transactionsApi.withdraw(payload, idempotencyKey.current);
      }
      toast.success(
        `${formatCurrency(parsed)} ${isDeposit ? 'deposited to' : 'withdrawn from'} your account.`
      );
      idempotencyKey.current = crypto.randomUUID();
      onSuccess();
      onClose();
    } catch (caught) {
      if (caught instanceof ApiError) {
        if (caught.fieldErrors.amount) {
          setFieldError(caught.fieldErrors.amount);
        } else {
          setError(caught.message);
        }
      } else {
        setError('The transaction could not be completed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isDeposit ? 'Deposit funds' : 'Withdraw funds'}
      description={`${account.termsSummary} · Available ${formatCurrency(account.availableWithdrawalLimit)}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="money-form"
            loading={submitting}
            icon={
              isDeposit ? (
                <ArrowDownLeft className="h-4 w-4" />
              ) : (
                <ArrowUpRight className="h-4 w-4" />
              )
            }
          >
            {isDeposit ? 'Deposit' : 'Withdraw'}
          </Button>
        </>
      }
    >
      <form id="money-form" onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Amount"
          prefix="₹"
          inputMode="decimal"
          placeholder="0.00"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          error={fieldError}
          hint={
            isDeposit
              ? 'Funds are available immediately after the server confirms the deposit.'
              : `Maximum available: ${formatCurrency(account.availableWithdrawalLimit)}`
          }
        />

        <div className="flex flex-wrap gap-2">
          {quickAmounts.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setAmount(value.toFixed(2))}
              className={cn(
                'rounded-md border border-bank-border px-2.5 py-1 text-[11px] font-medium text-bank-slate transition-colors hover:border-bank-navy/30 hover:bg-slate-50',
                amount === value.toFixed(2) && 'border-bank-navy/40 bg-slate-50 text-bank-navy'
              )}
            >
              {formatCurrency(value)}
            </button>
          ))}
        </div>

        <Input
          label="Description (optional)"
          placeholder={isDeposit ? 'Salary credit, cash deposit…' : 'Rent, cash withdrawal…'}
          value={description}
          maxLength={255}
          onChange={(event) => setDescription(event.target.value)}
        />

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-5 text-bank-debit">
            {error}
          </div>
        )}
      </form>
    </Modal>
  );
}
