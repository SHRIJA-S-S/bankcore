import { useState } from 'react';
import { Search, Users } from 'lucide-react';
import type { CustomerProfile } from '../../types/api';
import { adminApi } from '../../api/endpoints';
import { useApi } from '../../hooks/useApi';
import { useDebounced } from '../../hooks/useDebounced';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, CardHeader } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../../components/ui/States';
import { Pagination } from '../../components/ui/Pagination';
import { TableShell, tdClass, thClass } from '../../components/ui/Table';
import { formatDate, initials } from '../../utils/format';

export function AdminCustomersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const debouncedSearch = useDebounced(search);

  const { data, loading, error, reload } = useApi(
    () =>
      adminApi.customers({
        query: debouncedSearch.trim() || undefined,
        page,
        size: 10,
      }),
    [debouncedSearch, page]
  );

  const hasQuery = debouncedSearch.trim().length > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Search registered customer profiles across the BankCore portfolio."
      />

      <Card>
        <CardHeader
          title="Customer register"
          description="Search by owner name, customer code, or email address."
          action={
            data ? (
              <span className="text-[11px] text-bank-muted">
                {data.totalElements} {data.totalElements === 1 ? 'customer' : 'customers'}
              </span>
            ) : null
          }
        />

        <div className="border-t border-bank-border bg-slate-50/40 px-4 py-3.5 sm:px-5">
          <Input
            aria-label="Search customers"
            placeholder="Search name, customer code, or email"
            leadingIcon={Search}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
            size="sm"
            className="max-w-md"
          />
        </div>

        {loading ? (
          <TableSkeleton rows={6} />
        ) : error ? (
          <div className="p-5">
            <ErrorState message={error} onRetry={reload} />
          </div>
        ) : !data || data.content.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={Users}
              title={hasQuery ? 'No matching customers' : 'No customers yet'}
              description={
                hasQuery
                  ? 'Try a different name, customer code, or email address.'
                  : 'Customers appear here as soon as they register with BankCore.'
              }
            />
          </div>
        ) : (
          <>
            <div className="hidden md:block">
              <TableShell>
                <thead>
                  <tr>
                    <th className={thClass}>Customer</th>
                    <th className={thClass}>Contact</th>
                    <th className={thClass}>Customer code</th>
                    <th className={`${thClass} text-right`}>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {data.content.map((customer) => (
                    <CustomerRow key={customer.id} customer={customer} />
                  ))}
                </tbody>
              </TableShell>
            </div>

            <div className="divide-y divide-bank-border md:hidden">
              {data.content.map((customer) => (
                <div key={customer.id} className="flex items-start gap-3 px-4 py-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-bank-navy text-[11px] font-semibold text-white">
                    {initials(customer.fullName)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-bank-ink">
                      {customer.fullName}
                    </p>
                    <p className="truncate text-[11px] text-bank-muted">{customer.email}</p>
                    <p className="mt-1 font-mono text-[10px] text-bank-muted">
                      {customer.customerCode}
                      <span className="ml-2 font-sans">· {customer.phone}</span>
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-bank-muted">
                    {formatDate(customer.createdAt)}
                  </span>
                </div>
              ))}
            </div>

            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              totalElements={data.totalElements}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>
    </div>
  );
}

function CustomerRow({ customer }: { customer: CustomerProfile }) {
  return (
    <tr className="transition-colors hover:bg-slate-50/60">
      <td className={tdClass}>
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bank-navy/[0.07] text-[10px] font-semibold text-bank-navy">
            {initials(customer.fullName)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-bank-ink">{customer.fullName}</p>
            <p className="truncate text-[11px] text-bank-muted">{customer.email}</p>
          </div>
        </div>
      </td>
      <td className={tdClass}>
        <p className="text-[12.5px] text-bank-ink">{customer.phone}</p>
        <p className="mt-0.5 max-w-[220px] truncate text-[11px] text-bank-muted">
          {customer.address ?? 'No address on file'}
        </p>
      </td>
      <td className={tdClass}>
        <span className="font-mono text-[11.5px] text-bank-slate">{customer.customerCode}</span>
      </td>
      <td className={`${tdClass} text-right text-xs tabular-nums`}>
        {formatDate(customer.createdAt)}
      </td>
    </tr>
  );
}
