import { Building2, CheckCircle2, ShieldCheck } from 'lucide-react';

/**
 * Phase 2 Project Setup Shell.
 * Keeps the UI minimal and honest until Phase 6 & 7 wire real backend APIs and pages.
 */
export default function App() {
  return (
    <div className="min-h-screen bg-bank-canvas text-bank-ink flex flex-col">
      <header className="bg-white border-b border-bank-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-bank-navy text-white flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
            <span className="text-base font-semibold tracking-tight text-bank-navy">
              BankCore
            </span>
          </div>
          <span className="text-xs font-medium text-bank-slate border border-bank-border px-2.5 py-1 rounded">
            Phase 2 Setup
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10">
        <section className="bg-white border border-bank-border rounded-md p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-bank-credit mt-0.5 shrink-0" />
            <div className="space-y-2">
              <h1 className="text-lg font-semibold text-bank-ink">
                BankCore Frontend Workspace Ready
              </h1>
              <p className="text-sm text-bank-slate leading-relaxed">
                React, TypeScript, Tailwind CSS, and Lucide Icons are configured for the BankCore
                full-stack architecture. Banking modules and live API views will be built in
                Phases 6 and 7 after the MySQL schema and Spring Boot backend are implemented.
              </p>
              <div className="pt-2 flex items-center gap-2 text-xs text-bank-slate">
                <ShieldCheck className="w-4 h-4 text-bank-navy" />
                <span>Educational Banking Simulation — Clean Layered Architecture</span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
