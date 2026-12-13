import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  CircleUserRound,
  LayoutDashboard,
  Landmark,
  LogOut,
  Menu,
  ReceiptText,
  ShieldCheck,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { cn } from '../../utils/cn';
import { initials, todayLong } from '../../utils/format';
import { Logo } from './Logo';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const customerNav: NavItem[] = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/accounts', label: 'Accounts', icon: Wallet },
  { to: '/transfer', label: 'Transfer', icon: ArrowLeftRight },
  { to: '/profile', label: 'Profile', icon: CircleUserRound },
];

const adminNav: NavItem[] = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/accounts', label: 'Accounts', icon: Landmark },
  { to: '/admin/transactions', label: 'Ledger', icon: ReceiptText },
];

function pageTitle(pathname: string): string {
  if (pathname === '/') return 'Overview';
  if (pathname === '/accounts') return 'Accounts';
  if (pathname.startsWith('/accounts/')) return 'Account details';
  if (pathname === '/transfer') return 'Transfer';
  if (pathname === '/profile') return 'Profile';
  if (pathname === '/admin') return 'Administration';
  if (pathname === '/admin/customers') return 'Customers';
  if (pathname === '/admin/accounts') return 'All accounts';
  if (pathname === '/admin/transactions') return 'Transaction ledger';
  return 'BankCore';
}

function SidebarLink({ item }: { item: NavItem }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        cn(
          'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors',
          isActive
            ? 'bg-bank-navy text-white shadow-sm'
            : 'text-bank-slate hover:bg-slate-100 hover:text-bank-ink'
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={cn('h-[17px] w-[17px]', isActive ? 'text-white' : 'text-slate-400')}
            aria-hidden="true"
          />
          {item.label}
        </>
      )}
    </NavLink>
  );
}

export function AppShell() {
  const { user, isAdmin, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const nav = isAdmin ? adminNav : customerNav;
  const title = pageTitle(location.pathname);
  useDocumentTitle(title);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-bank-canvas">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-bank-ink/45 animate-fade-in lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-bank-border bg-white transition-transform duration-200 lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label="Primary navigation"
      >
        <div className="flex h-16 items-center justify-between border-b border-bank-border px-5">
          <Logo subtitle />
          <button
            type="button"
            className="rounded-md p-1.5 text-bank-muted transition-colors hover:bg-slate-100 hover:text-bank-ink lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          <nav className="space-y-1" aria-label={isAdmin ? 'Administration' : 'Banking'}>
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              {isAdmin ? 'Administration' : 'Banking'}
            </p>
            {nav.map((item) => (
              <SidebarLink key={item.to} item={item} />
            ))}
          </nav>

          <div className="mt-6 rounded-lg border border-bank-border bg-slate-50/70 p-3.5">
            <div className="flex items-center gap-2 text-[11px] font-medium text-bank-navy">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Server-verified
            </div>
            <p className="mt-1.5 text-[11px] leading-5 text-bank-muted">
              Balances, limits, and ownership checks are enforced by the BankCore API.
            </p>
          </div>
        </div>

        <div className="border-t border-bank-border p-3">
          <div className="flex items-center gap-3 rounded-lg px-2 py-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-bank-navy text-[11px] font-semibold text-white">
              {initials(user?.fullName ?? 'BankCore User')}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-[13px] font-medium text-bank-ink">
                  {user?.fullName ?? 'BankCore User'}
                </p>
                {isAdmin && (
                  <span className="rounded border border-bank-navy/15 bg-bank-navy/[0.06] px-1 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-bank-navy">
                    Admin
                  </span>
                )}
              </div>
              <p className="truncate text-[11px] text-bank-muted">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-md p-1.5 text-bank-muted transition-colors hover:bg-slate-100 hover:text-bank-debit"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-bank-border bg-white/95 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-2 text-bank-slate transition-colors hover:bg-slate-100 hover:text-bank-ink lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">
                BankCore
              </p>
              <p className="text-[13px] font-semibold leading-tight text-bank-navy">{title}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <p className="hidden text-xs text-bank-muted md:block">{todayLong()}</p>
            <span className="hidden items-center gap-1.5 rounded-md border border-bank-border bg-slate-50 px-2 py-1 text-[10px] font-medium text-bank-slate sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-bank-credit" aria-hidden="true" />
              JWT session
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
          <footer className="mt-10 flex flex-col gap-1 border-t border-bank-border pt-5 text-[11px] text-bank-muted sm:flex-row sm:items-center sm:justify-between">
            <span>BankCore is an educational banking simulation.</span>
            <span>Not connected to real funds or institutions.</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
