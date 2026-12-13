import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Landmark } from 'lucide-react';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-bank-canvas lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <aside className="relative hidden flex-col justify-between bg-bank-navy px-12 py-12 text-white lg:flex xl:px-16">
        <Link
          to="/"
          className="inline-flex w-fit items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white text-bank-navy">
            <Landmark className="h-[17px] w-[17px]" aria-hidden="true" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight">BankCore</span>
        </Link>

        <div className="max-w-md">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/45">
            Secure banking workspace
          </p>
          <h1 className="mt-5 text-[34px] font-semibold leading-[1.15] tracking-tight xl:text-[40px]">
            Banking operations,
            <br />
            without the noise.
          </h1>
          <p className="mt-4 text-sm leading-6 text-white/60">
            Accounts, transfers, and transaction history in one deliberate workspace. Every
            balanced figure is calculated and verified by the BankCore server.
          </p>

          <dl className="mt-10 border-t border-white/10">
            {[
              {
                key: '01',
                title: 'Token-based sessions',
                copy: 'Signed JWTs with server-side revocation on logout.',
              },
              {
                key: '02',
                title: 'Atomic money movement',
                copy: 'Row-locked transfers and BigDecimal precision.',
              },
              {
                key: '03',
                title: 'Role-aware access',
                copy: 'Customer and administrator workspaces kept separate.',
              },
            ].map((item) => (
              <div key={item.key} className="flex gap-4 border-b border-white/10 py-4">
                <span className="pt-0.5 font-mono text-[11px] text-white/35">{item.key}</span>
                <div>
                  <dt className="text-[13px] font-medium text-white/90">{item.title}</dt>
                  <dd className="mt-0.5 text-xs leading-5 text-white/50">{item.copy}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>

        <p className="text-[11px] leading-5 text-white/35">
          Educational banking simulation. Not connected to real funds or institutions.
        </p>
      </aside>

      <main className="flex min-h-screen flex-col">
        <div className="flex h-16 items-center border-b border-bank-border bg-white px-5 lg:hidden">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-bank-navy text-white">
              <Landmark className="h-[17px] w-[17px]" aria-hidden="true" />
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-bank-navy">BankCore</span>
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-[420px]">{children}</div>
        </div>
        <div className="px-5 pb-6 text-center text-[11px] text-bank-muted lg:hidden">
          Educational banking simulation. Not connected to real funds.
        </div>
      </main>
    </div>
  );
}
