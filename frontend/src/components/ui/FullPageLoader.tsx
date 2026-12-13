import { Loader2 } from 'lucide-react';

export function FullPageLoader({ label = 'Preparing your workspace' }: { label?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bank-canvas">
      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-bank-navy">
        <span className="text-sm font-bold tracking-tight text-white">BC</span>
      </div>
      <div className="flex items-center gap-2 text-sm text-bank-muted">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        <span>{label}</span>
      </div>
    </div>
  );
}
