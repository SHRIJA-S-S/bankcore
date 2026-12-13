import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Check, KeyRound, LogOut, ShieldCheck, UserRound } from 'lucide-react';
import type { CustomerProfile } from '../types/api';
import { customersApi } from '../api/endpoints';
import { ApiError } from '../api/client';
import { useApi } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { PageSkeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/States';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { cn } from '../utils/cn';
import { formatDate, initials } from '../utils/format';

const phonePattern = /^[+0-9\-\s]{7,20}$/;

function passwordRequirements(password: string) {
  return [
    { label: 'At least 8 characters', met: password.length >= 8 && password.length <= 100 },
    { label: 'Contains a letter', met: /[A-Za-z]/.test(password) },
    { label: 'Contains a number', met: /\d/.test(password) },
  ];
}

export function ProfilePage() {
  const { user, isAdmin, refreshUser, changePassword, signOut } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const profileState = useApi<CustomerProfile | null>(
    () => (isAdmin ? Promise.resolve(null) : customersApi.me()),
    [isAdmin]
  );

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [profileError, setProfileError] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);

  const requirements = useMemo(() => passwordRequirements(newPassword), [newPassword]);

  useEffect(() => {
    if (profileState.data) {
      setFullName(profileState.data.fullName);
      setPhone(profileState.data.phone);
      setAddress(profileState.data.address ?? '');
    }
  }, [profileState.data]);

  if (!isAdmin && profileState.loading) return <PageSkeleton />;
  if (!isAdmin && profileState.error) {
    return <ErrorState message={profileState.error} onRetry={profileState.reload} />;
  }

  const profile = profileState.data;
  const displayName = profile?.fullName ?? user?.fullName ?? 'BankCore User';
  const email = profile?.email ?? user?.email ?? '';
  const roles = user?.roles ?? [];

  const handleProfileSave = async (event: FormEvent) => {
    event.preventDefault();
    setProfileErrors({});
    setProfileError(null);

    if (fullName.trim().length < 2) {
      setProfileErrors({ fullName: 'Full name must be between 2 and 100 characters.' });
      return;
    }
    if (!phonePattern.test(phone.trim())) {
      setProfileErrors({ phone: 'Enter a valid phone number (7–20 digits, spaces, + or -).' });
      return;
    }

    setSavingProfile(true);
    try {
      await customersApi.updateMe({
        fullName: fullName.trim(),
        phone: phone.trim(),
        address: address.trim() || undefined,
      });
      toast.success('Profile details updated.');
      profileState.reload();
      await refreshUser().catch(() => undefined);
    } catch (caught) {
      if (caught instanceof ApiError) {
        setProfileErrors(caught.fieldErrors);
        if (Object.keys(caught.fieldErrors).length === 0) setProfileError(caught.message);
      } else {
        setProfileError('Your profile could not be updated. Please try again.');
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (event: FormEvent) => {
    event.preventDefault();
    setPasswordErrors({});
    setPasswordError(null);

    if (!currentPassword) {
      setPasswordErrors({ currentPassword: 'Enter your current password.' });
      return;
    }
    if (requirements.some((item) => !item.met)) {
      setPasswordErrors({ newPassword: 'Use at least 8 characters with a letter and a number.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordErrors({ confirmPassword: 'Passwords do not match.' });
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordErrors({ newPassword: 'The new password must differ from the current one.' });
      return;
    }

    setSavingPassword(true);
    try {
      await changePassword({ currentPassword, newPassword });
      toast.success('Password changed. Older session tokens are now invalid.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (caught) {
      if (caught instanceof ApiError) {
        setPasswordErrors(caught.fieldErrors);
        if (Object.keys(caught.fieldErrors).length === 0) setPasswordError(caught.message);
      } else {
        setPasswordError('The password could not be changed. Please try again.');
      }
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSignOutAll = async () => {
    await signOut();
    toast.success('Signed out. All issued session tokens were revoked.');
    navigate('/login', { replace: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Your identity, contact details, and account security."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {!isAdmin && (
            <Card>
              <CardHeader
                title="Personal details"
                description="These details identify the customer profile linked to your accounts."
              />
              <form
                onSubmit={handleProfileSave}
                className="space-y-4 border-t border-bank-border px-5 py-5 sm:px-6"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Full name"
                    leadingIcon={UserRound}
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    error={profileErrors.fullName}
                    required
                  />
                  <Input
                    label="Email address"
                    value={email}
                    disabled
                    hint="Email changes are not supported in this phase."
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Phone number"
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    error={profileErrors.phone}
                    required
                  />
                  <Input
                    label="Customer code"
                    value={profile?.customerCode ?? ''}
                    disabled
                  />
                </div>
                <Input
                  label="Address"
                  value={address}
                  maxLength={255}
                  onChange={(event) => setAddress(event.target.value)}
                  error={profileErrors.address}
                />

                {profileError && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-5 text-bank-debit">
                    {profileError}
                  </div>
                )}

                <div className="flex justify-end border-t border-bank-border pt-4">
                  <Button type="submit" loading={savingProfile}>
                    Save changes
                  </Button>
                </div>
              </form>
            </Card>
          )}

          <Card>
            <CardHeader
              title="Change password"
              description="Changing your password revokes every previously issued token. This session receives a fresh token."
            />
            <form
              onSubmit={handlePasswordChange}
              className="space-y-4 border-t border-bank-border px-5 py-5 sm:px-6"
            >
              <Input
                label="Current password"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                error={passwordErrors.currentPassword}
                required
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="New password"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  error={passwordErrors.newPassword}
                  required
                />
                <Input
                  label="Confirm new password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  error={passwordErrors.confirmPassword}
                  required
                />
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1.5">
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

              {passwordError && (
                <div
                  className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-5 text-bank-debit"
                  role="alert"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {passwordError}
                </div>
              )}

              <div className="flex justify-end border-t border-bank-border pt-4">
                <Button
                  type="submit"
                  loading={savingPassword}
                  icon={<KeyRound className="h-4 w-4" />}
                >
                  Update password
                </Button>
              </div>
            </form>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <div className="flex flex-col items-center px-5 py-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-bank-navy text-lg font-semibold text-white">
                {initials(displayName)}
              </div>
              <p className="mt-3 text-sm font-semibold text-bank-ink">{displayName}</p>
              <p className="mt-0.5 text-xs text-bank-muted">{email}</p>
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {roles.map((role) => (
                  <Badge key={role} tone={role === 'ROLE_ADMIN' ? 'navy' : 'success'}>
                    {role.replace('ROLE_', '')}
                  </Badge>
                ))}
              </div>
            </div>
            <dl className="border-t border-bank-border">
              <div className="flex items-center justify-between gap-4 border-b border-bank-border/70 px-5 py-3">
                <dt className="text-xs text-bank-muted">Customer code</dt>
                <dd className="font-mono text-xs text-bank-ink">
                  {profile?.customerCode ?? 'Administrator'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-5 py-3">
                <dt className="text-xs text-bank-muted">Member since</dt>
                <dd className="text-xs text-bank-ink">
                  {profile ? formatDate(profile.createdAt) : '—'}
                </dd>
              </div>
            </dl>
          </Card>

          <Card>
            <div className="px-5 py-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-bank-navy">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Session security
              </div>
              <p className="mt-2 text-[11px] leading-5 text-bank-muted">
                Signing out revokes every issued token for this account, including other devices.
              </p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-4 w-full text-bank-debit hover:border-red-200 hover:bg-red-50 hover:text-bank-debit"
                icon={<LogOut className="h-3.5 w-3.5" />}
                onClick={() => setSignOutOpen(true)}
              >
                Sign out of all sessions
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={signOutOpen}
        title="Sign out of all sessions?"
        description="The server increments your token version, invalidating every currently issued JWT."
        confirmLabel="Sign out"
        onConfirm={handleSignOutAll}
        onClose={() => setSignOutOpen(false)}
      >
        <p className="text-sm leading-6 text-bank-slate">
          You will return to the sign-in page. Any other device using this account will also be
          signed out.
        </p>
      </ConfirmDialog>
    </div>
  );
}
