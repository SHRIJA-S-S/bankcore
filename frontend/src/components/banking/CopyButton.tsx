import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export function CopyButton({ value, label = 'Copy' }: { value: string; label?: string }) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success('Account number copied.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Clipboard access is unavailable in this browser.');
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-md border border-bank-border bg-white px-2 py-1 text-[10px] font-medium text-bank-slate transition-colors hover:border-bank-navy/30 hover:text-bank-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bank-navy/30"
      aria-label={copied ? 'Copied' : `${label} account number`}
    >
      {copied ? <Check className="h-3 w-3 text-bank-credit" /> : <Copy className="h-3 w-3" />}
      {copied ? 'Copied' : label}
    </button>
  );
}
