import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { ChevronDown, type LucideIcon } from 'lucide-react';
import { cn } from '../../utils/cn';

const controlBase =
  'w-full rounded-lg border bg-white text-bank-ink shadow-[0_1px_1px_rgba(15,41,66,0.03)] transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-bank-muted';

const normalControl =
  'border-bank-border focus:border-bank-navy focus:ring-bank-navy/15 hover:border-slate-300';

const errorControl = 'border-red-300 focus:border-bank-debit focus:ring-red-200';

interface FieldMeta {
  label?: string;
  error?: string;
  hint?: string;
  id?: string;
}

type ControlSize = 'sm' | 'md';

function fieldIds(id: string | undefined, generated: string, hint?: string, error?: string) {
  const controlId = id ?? generated;
  const message = error ?? hint;
  return {
    controlId,
    messageId: message ? `${controlId}-message` : undefined,
    describedBy: message ? `${controlId}-message` : undefined,
  };
}

function FieldLabel({ htmlFor, label }: { htmlFor: string; label: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-medium text-bank-ink">
      {label}
    </label>
  );
}

function FieldMessage({
  id,
  error,
  hint,
}: {
  id?: string;
  error?: string;
  hint?: string;
}) {
  if (!error && !hint) return null;
  return (
    <p
      id={id}
      className={cn('mt-1.5 text-xs leading-5', error ? 'text-bank-debit' : 'text-bank-muted')}
    >
      {error ?? hint}
    </p>
  );
}

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>, FieldMeta {
  leadingIcon?: LucideIcon;
  prefix?: string;
  suffix?: ReactNode;
  size?: ControlSize;
}

const inputSizes = {
  md: {
    control: 'h-11 text-sm px-3.5',
    icon: 'left-3',
    iconPadding: 'pl-10',
    prefix: 'left-3',
    prefixPadding: 'pl-7',
    suffixPadding: 'pr-20',
    plainPadding: 'pr-3.5',
  },
  sm: {
    control: 'h-9 text-xs px-2.5',
    icon: 'left-2.5',
    iconPadding: 'pl-8',
    prefix: 'left-2.5',
    prefixPadding: 'pl-6',
    suffixPadding: 'pr-16',
    plainPadding: 'pr-2.5',
  },
} as const;

export function Input({
  label,
  error,
  hint,
  id,
  leadingIcon: LeadingIcon,
  prefix,
  suffix,
  size = 'md',
  className,
  ...props
}: InputProps) {
  const generated = useId();
  const { controlId, messageId, describedBy } = fieldIds(id, generated, hint, error);
  const layout = inputSizes[size];

  return (
    <div>
      {label && <FieldLabel htmlFor={controlId} label={label} />}
      <div className="relative">
        {LeadingIcon && (
          <LeadingIcon
            className={cn(
              'pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400',
              layout.icon
            )}
            aria-hidden="true"
          />
        )}
        {prefix && (
          <span
            className={cn(
              'pointer-events-none absolute top-1/2 -translate-y-1/2 font-medium text-bank-muted',
              layout.prefix,
              size === 'sm' ? 'text-xs' : 'text-sm'
            )}
          >
            {prefix}
          </span>
        )}
        <input
          id={controlId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            controlBase,
            error ? errorControl : normalControl,
            layout.control,
            LeadingIcon && layout.iconPadding,
            prefix && layout.prefixPadding,
            suffix ? layout.suffixPadding : layout.plainPadding,
            className
          )}
          {...props}
        />
        {suffix && (
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2">{suffix}</div>
        )}
      </div>
      <FieldMessage id={messageId} error={error} hint={hint} />
    </div>
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, FieldMeta {}

export function Textarea({ label, error, hint, id, className, ...props }: TextareaProps) {
  const generated = useId();
  const { controlId, messageId, describedBy } = fieldIds(id, generated, hint, error);

  return (
    <div>
      {label && <FieldLabel htmlFor={controlId} label={label} />}
      <textarea
        id={controlId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          controlBase,
          error ? errorControl : normalControl,
          'min-h-[88px] resize-y px-3.5 py-2.5 text-sm',
          className
        )}
        {...props}
      />
      <FieldMessage id={messageId} error={error} hint={hint} />
    </div>
  );
}

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'>, FieldMeta {
  size?: ControlSize;
}

export function Select({
  label,
  error,
  hint,
  id,
  size = 'md',
  className,
  children,
  ...props
}: SelectProps) {
  const generated = useId();
  const { controlId, messageId, describedBy } = fieldIds(id, generated, hint, error);

  return (
    <div>
      {label && <FieldLabel htmlFor={controlId} label={label} />}
      <div className="relative">
        <select
          id={controlId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            controlBase,
            error ? errorControl : normalControl,
            'appearance-none',
            size === 'sm' ? 'h-9 pl-2.5 pr-8 text-xs' : 'h-11 pl-3.5 pr-9 text-sm',
            className
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          className={cn(
            'pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400',
            size === 'sm' ? 'right-2.5' : 'right-3'
          )}
          aria-hidden="true"
        />
      </div>
      <FieldMessage id={messageId} error={error} hint={hint} />
    </div>
  );
}
