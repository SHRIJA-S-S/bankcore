import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { authApi } from '../../api/endpoints';
import { ApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export function LoginPage() {
  const { signIn } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  useDocumentTitle('Sign in');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setFieldErrors({});

    if (!email.trim() || !password) {
      setError('Enter your email and password to continue.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await authApi.login({ email: email.trim(), password });
      signIn(response);
      toast.success(`Welcome back, ${response.user.fullName.split(' ')[0]}.`);
      const destination = response.user.roles.includes('ROLE_ADMIN')
        ? '/admin'
        : from && from !== '/login'
          ? from
          : '/';
      navigate(destination, { replace: true });
    } catch (caught) {
      if (caught instanceof ApiError) {
        setFieldErrors(caught.fieldErrors);
        setError(
          caught.status === 0
            ? caught.message
            : caught.message || 'Invalid email or password.'
        );
      } else {
        setError('Unable to sign in right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="rounded-xl border border-bank-border bg-white p-6 shadow-card sm:p-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-bank-muted">
          Customer access
        </p>
        <h1 className="mt-2 text-[26px] font-semibold tracking-tight text-bank-navy">
          Sign in to BankCore
        </h1>
        <p className="mt-1.5 text-sm leading-6 text-bank-muted">
          Enter the credentials associated with your customer account.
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
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter your password"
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

          <Button type="submit" className="w-full" loading={submitting}>
            Sign in
          </Button>
        </form>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-bank-border pt-4 text-xs">
          <span className="text-bank-muted">New to BankCore?</span>
          <Link
            to="/register"
            className="font-medium text-bank-navy underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bank-navy/30"
          >
            Create a customer account
          </Link>
        </div>
      </div>

      <p className="mt-4 text-center text-[11px] leading-5 text-bank-muted">
        Protected by signed JWT sessions. Five failed attempts temporarily lock sign-in for that
        email.
      </p>
    </AuthLayout>
  );
}
