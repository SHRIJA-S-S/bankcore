import { Link } from 'react-router-dom';
import { Landmark } from 'lucide-react';
import { cn } from '../../utils/cn';

export function Logo({ inverted = false, subtitle = false }: { inverted?: boolean; subtitle?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bank-navy/30">
      <span
        className={cn(
          'flex h-8 w-8 items-center justify-center rounded-md',
          inverted ? 'bg-white text-bank-navy' : 'bg-bank-navy text-white'
        )}
        aria-hidden="true"
      >
        <Landmark className="h-[17px] w-[17px]" />
      </span>
      <span className="leading-tight">
        <span
          className={cn(
            'block text-[15px] font-semibold tracking-tight',
            inverted ? 'text-white' : 'text-bank-navy'
          )}
        >
          BankCore
        </span>
        {subtitle && (
          <span
            className={cn(
              'block text-[10px] font-medium uppercase tracking-[0.14em]',
              inverted ? 'text-white/50' : 'text-bank-muted'
            )}
          >
            Bank Management
          </span>
        )}
      </span>
    </Link>
  );
}
