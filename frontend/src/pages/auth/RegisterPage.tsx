import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Check, Eye, EyeOff, Lock, Mail, Phone, UserRound } from 'lucide-react';
import { authApi } from '../../api/endpoints';
import { ApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { cn } from '../../utils/cn';

const phonePattern = /^[+0-9\-\s]{7,20}$/;

function requirementState(password: string) {
  return [
    { label: 'At least 8 characters', met: password.length >= 8 && password.length <= 100 },
    { label: 'Contains a letter', met: /[A-Za-z]/.test(password) },
    { label: 'Contains a number', met: /\d/.test(password) },
  ];
}

export function RegisterPage() {
  const { signIn } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  useDocumentTitle('Create account');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const requirements = useMemo(() => requirementState(password), [password]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setFieldErrors({});

    if (fullName.trim().length < 2) {
      setFieldErrors({ fullName: 'Full name must be between 2 and 100 characters.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFieldErrors({ email: 'Enter a valid email address.' });
      return;
    }
    if (!phonePattern.test(phone.trim())) {
      setFieldErrors({ phone: 'Enter a valid phone number (7–20 digits, spaces, + or -).' });
      return;
    }
    if (requirements.some((item) => !item.met)) {
      setFieldErrors({ password: 'Use at least 8 characters with a letter and a number.' });
      return;
    }
    if (password !== confirmPassword) {
      setFieldErrors({ confirmPassword: 'Passwords do not match.' });
      return;
    }

    setSubmitting(true);
    try {
      const response = await authApi.register({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim() || undefined,
        password,
      });
      signIn(response);
      toast.success('Your BankCore customer account is ready.');
      navigate('/', { replace: true });
    } catch (caught) {
      if (caught instanceof ApiError) {
        setFieldErrors(caught.fieldErrors);
        if (Object.keys(caught.fieldErrors).length === 0) {
          setError(caught.message);
        } else if (caught.status === 0) {
          setError(caught.message);
        }
      } else {
        setError('Unable to create the account right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="rounded-xl border border-bank-border bg-white p-6 shadow-card sm:p-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-bank-muted">
          New customer
        </p>
        <h1 className="mt-2 text-[26px] font-semibold tracking-tight text-bank-navy">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm leading-6 text-bank-muted">
          Registration creates a customer profile. You can open savings or current accounts after
          signing in.
        </p>

        {error && (
          <div
            className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-xs leading-5 text-bank-debit"
            role="alert"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input
            label="Full name"
            autoComplete="name"
            placeholder="Neha Iyer"
            leadingIcon={UserRound}
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            error={fieldErrors.fullName}
            required
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              leadingIcon={Mail}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={fieldErrors.email}
              required
            />
            <Input
              label="Phone number"
              type="tel"
              autoComplete="tel"
              placeholder="+91 98765 43210"
              leadingIcon={Phone}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              error={fieldErrors.phone}
              required
            />
          </div>

          <Input
            label="Address (optional)"
            autoComplete="street-address"
            placeholder="Pune, Maharashtra"
            value={address}
            maxLength={255}
            onChange={(event) => setAddress(event.target.value)}
            error={fieldErrors.address}
          />

          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Create a password"
            leadingIcon={Lock}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={fieldErrors.password}
            required
            suffix={
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="rounded p-1.5 text-bank-muted transition-colors hover:bg-slate-100 hover:text-bank-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bank-navy/30"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />

          <div className="-mt-1 flex flex-wrap gap-x-4 gap-y-1.5">
            {requirements.map((item) => (
              <span
                key={item.label}
                className={cn(
                  'inline-flex items-center gap-1.5 text-[11px]',
                  item.met ? 'text-bank-credit' : 'text-bank-muted'
                )}
              >
                <Check
                  className={cn('h-3 w-3', item.met ? 'opacity-100' : 'opacity-35')}
                  aria-hidden="true"
                />
                {item.label}
              </span>
            ))}
          </div>

          <Input
            label="Confirm password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Repeat your password"
            leadingIcon={Lock}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            error={fieldErrors.confirmPassword}
            required
          />

          <Button type="submit" className="w-full" loading={submitting}>
            Create customer account
          </Button>
        </form>

        <p className="mt-4 text-[11px] leading-5 text-bank-muted">
          This is an educational simulation. Do not use real banking credentials or sensitive
          personal information.
        </p>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-bank-border pt-4 text-xs">
          <span className="text-bank-muted">Already have an account?</span>
          <Link
            to="/login"
            className="font-medium text-bank-navy underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bank-navy/30"
          >
            Sign in
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
