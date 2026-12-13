import { useEffect, useState, type FormEvent } from 'react';
import { BriefcaseBusiness, PiggyBank } from 'lucide-react';
import type { Account, AccountType } from '../../types/api';
import { accountsApi } from '../../api/endpoints';
import { ApiError } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../utils/cn';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

const typeOptions: Array<{
  value: AccountType;
  title: string;
  description: string;
  detail: string;
  icon: typeof PiggyBank;
}> = [
  {
    value: 'SAVINGS',
    title: 'Savings',
    description: 'Everyday personal banking',
    detail: '3.50% p.a. interest · No minimum balance',
    icon: PiggyBank,
  },
  {
    value: 'CURRENT',
    title: 'Current',
    description: 'High-volume business banking',
    detail: 'Overdraft up to ₹25,000',
    icon: BriefcaseBusiness,
  },
];

export function CreateAccountModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (account: Account) => void;
}) {
  const toast = useToast();
  const [accountType, setAccountType] = useState<AccountType>('SAVINGS');
  const [amount, setAmount] = useState('0.00');
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setAccountType('SAVINGS');
      setAmount('0.00');
      setError(null);
      setFieldError(undefined);
      setSubmitting(false);
    }
  }, [open]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setFieldError(undefined);

    if (!/^\d+(\.\d{1,2})?$/.test(amount.trim())) {
      setFieldError('Enter a valid amount with at most two decimal places.');
      return;
    }
    const initialDeposit = Number(amount);
    if (!Number.isFinite(initialDeposit) || initialDeposit < 0) {
      setFieldError('Initial deposit cannot be negative.');
      return;
    }

    setSubmitting(true);
    try {
      const account = await accountsApi.create({ accountType, initialDeposit });
      toast.success(`${accountType === 'SAVINGS' ? 'Savings' : 'Current'} account opened.`);
      onCreated(account);
      onClose();
    } catch (caught) {
      if (caught instanceof ApiError) {
        if (caught.fieldErrors.initialDeposit) {
          setFieldError(caught.fieldErrors.initialDeposit);
        } else {
          setError(caught.message);
        }
      } else {
        setError('Unable to open the account. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Open a new account"
      description="Choose an account type. Account rules are applied by the server."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="create-account-form" loading={submitting}>
            Open account
          </Button>
        </>
      }
    >
      <form id="create-account-form" onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {typeOptions.map((option) => {
            const Icon = option.icon;
            const selected = accountType === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setAccountType(option.value)}
                aria-pressed={selected}
                className={cn(
                  'rounded-lg border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bank-navy/30',
                  selected
                    ? 'border-bank-navy bg-bank-navy/[0.035]'
                    : 'border-bank-border bg-white hover:border-slate-300'
                )}
              >
                <div className="flex items-center justify-between">
                  <Icon
                    className={cn('h-[18px] w-[18px]', selected ? 'text-bank-navy' : 'text-slate-400')}
                    aria-hidden="true"
                  />
                  <span
                    className={cn(
                      'h-3.5 w-3.5 rounded-full border',
                      selected ? 'border-[4px] border-bank-navy' : 'border-slate-300'
                    )}
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-3 text-[13px] font-semibold text-bank-ink">{option.title}</p>
                <p className="mt-0.5 text-[11px] text-bank-muted">{option.description}</p>
                <p className="mt-2 text-[11px] font-medium text-bank-slate">{option.detail}</p>
              </button>
            );
          })}
        </div>

        <Input
          label="Initial deposit"
          prefix="₹"
          inputMode="decimal"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          error={fieldError}
          hint="You can fund the account later with a deposit."
          autoComplete="off"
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
