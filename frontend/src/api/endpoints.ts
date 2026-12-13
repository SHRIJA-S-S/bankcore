import type {
  Account,
  AccountStatus,
  AdminOverview,
  AuthResponse,
  ChangePasswordPayload,
  CreateAccountPayload,
  CustomerProfile,
  MessageResponse,
  MoneyMovementPayload,
  PagedResponse,
  PageQuery,
  RegisterPayload,
  Transaction,
  TransactionQuery,
  TransferPayload,
  TransferReceipt,
  UpdateProfilePayload,
  UserSummary,
} from '../types/api';
import { buildQuery, request } from './client';

export const authApi = {
  register(payload: RegisterPayload): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: payload,
      handleAuthFailure: false,
    });
  },

  login(payload: { email: string; password: string }): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: payload,
      handleAuthFailure: false,
    });
  },

  me(): Promise<UserSummary> {
    return request<UserSummary>('/auth/me');
  },

  changePassword(payload: ChangePasswordPayload): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/change-password', {
      method: 'POST',
      body: payload,
      handleAuthFailure: false,
    });
  },

  logout(): Promise<MessageResponse> {
    return request<MessageResponse>('/auth/logout', {
      method: 'POST',
      handleAuthFailure: false,
    });
  },
};

export const accountsApi = {
  list(): Promise<Account[]> {
    return request<Account[]>('/accounts');
  },

  get(accountNumber: string): Promise<Account> {
    return request<Account>(`/accounts/${encodeURIComponent(accountNumber)}`);
  },

  create(payload: CreateAccountPayload): Promise<Account> {
    return request<Account>('/accounts', { method: 'POST', body: payload });
  },

  close(accountNumber: string): Promise<Account> {
    return request<Account>(`/accounts/${encodeURIComponent(accountNumber)}/close`, { method: 'POST' });
  },
};

export const transactionsApi = {
  deposit(payload: MoneyMovementPayload, idempotencyKey?: string): Promise<Transaction> {
    return request<Transaction>('/transactions/deposit', {
      method: 'POST',
      body: payload,
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
    });
  },

  withdraw(payload: MoneyMovementPayload, idempotencyKey?: string): Promise<Transaction> {
    return request<Transaction>('/transactions/withdraw', {
      method: 'POST',
      body: payload,
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
    });
  },

  transfer(payload: TransferPayload, idempotencyKey?: string): Promise<TransferReceipt> {
    return request<TransferReceipt>('/transactions/transfer', {
      method: 'POST',
      body: payload,
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
    });
  },

  list(accountNumber: string, query: TransactionQuery = {}): Promise<PagedResponse<Transaction>> {
    return request<PagedResponse<Transaction>>(
      `/transactions/account/${encodeURIComponent(accountNumber)}${buildQuery({
        type: query.type,
        startDate: query.startDate,
        endDate: query.endDate,
        search: query.search,
        page: query.page ?? 0,
        size: query.size ?? 10,
      })}`
    );
  },
};

export const customersApi = {
  me(): Promise<CustomerProfile> {
    return request<CustomerProfile>('/customers/me');
  },

  updateMe(payload: UpdateProfilePayload): Promise<CustomerProfile> {
    return request<CustomerProfile>('/customers/me', { method: 'PUT', body: payload });
  },
};

export const adminApi = {
  overview(): Promise<AdminOverview> {
    return request<AdminOverview>('/admin/overview');
  },

  customers(query: PageQuery & { query?: string }): Promise<PagedResponse<CustomerProfile>> {
    return request<PagedResponse<CustomerProfile>>(
      `/admin/customers${buildQuery({
        query: query.query,
        page: query.page ?? 0,
        size: query.size ?? 10,
      })}`
    );
  },

  accounts(
    query: PageQuery & { query?: string; status?: AccountStatus }
  ): Promise<PagedResponse<Account>> {
    return request<PagedResponse<Account>>(
      `/admin/accounts${buildQuery({
        query: query.query,
        status: query.status,
        page: query.page ?? 0,
        size: query.size ?? 10,
      })}`
    );
  },

  transactions(
    query: PageQuery & { search?: string; type?: TransactionQuery['type'] }
  ): Promise<PagedResponse<Transaction>> {
    return request<PagedResponse<Transaction>>(
      `/admin/transactions${buildQuery({
        search: query.search,
        type: query.type,
        page: query.page ?? 0,
        size: query.size ?? 10,
      })}`
    );
  },

  closeAccount(accountNumber: string): Promise<Account> {
    return request<Account>(`/admin/accounts/${encodeURIComponent(accountNumber)}/close`, {
      method: 'POST',
    });
  },
};
