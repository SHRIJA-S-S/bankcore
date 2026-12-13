export type Role = 'ROLE_CUSTOMER' | 'ROLE_ADMIN';

export type AccountType = 'SAVINGS' | 'CURRENT';

export type AccountStatus = 'ACTIVE' | 'CLOSED';

export type TransactionType = 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER_IN' | 'TRANSFER_OUT';

export type TransactionStatus = 'COMPLETED' | 'FAILED';

export interface UserSummary {
  email: string;
  roles: Role[];
  fullName: string;
  customerCode: string | null;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresInMs: number;
  user: UserSummary;
}

export interface Account {
  id: number;
  accountNumber: string;
  maskedAccountNumber: string;
  accountType: AccountType;
  balance: number;
  availableWithdrawalLimit: number;
  minimumBalance: number | null;
  overdraftLimit: number | null;
  interestRate: number | null;
  status: AccountStatus;
  termsSummary: string;
  customerCode: string;
  ownerName: string;
  createdAt: string;
  closedAt: string | null;
}

export interface Transaction {
  transactionRef: string;
  accountNumber: string;
  counterpartyAccountNumber: string | null;
  type: TransactionType;
  debit: number;
  credit: number;
  amount: number;
  balanceAfter: number;
  status: TransactionStatus;
  description: string;
  createdAt: string;
}

export interface TransferReceipt {
  transactionRef: string;
  fromAccountNumber: string;
  toAccountNumber: string;
  amount: number;
  senderBalanceAfter: number;
  status: string;
  createdAt: string;
}

export interface CustomerProfile {
  id: number;
  customerCode: string;
  fullName: string;
  email: string;
  phone: string;
  address: string | null;
  createdAt: string;
}

export interface AdminOverview {
  totalCustomers: number;
  totalAccounts: number;
  activeAccounts: number;
  closedAccounts: number;
  totalActiveBalance: number;
  totalTransactions: number;
  totalTransactionVolume: number;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface MessageResponse {
  message: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  address?: string;
  password: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface CreateAccountPayload {
  accountType: AccountType;
  initialDeposit: number;
}

export interface MoneyMovementPayload {
  accountNumber: string;
  amount: number;
  description?: string;
}

export interface TransferPayload {
  fromAccountNumber: string;
  toAccountNumber: string;
  amount: number;
  description?: string;
}

export interface UpdateProfilePayload {
  fullName: string;
  phone: string;
  address?: string;
}

export interface TransactionQuery {
  type?: TransactionType;
  startDate?: string;
  endDate?: string;
  search?: string;
  page?: number;
  size?: number;
}

export interface PageQuery {
  page?: number;
  size?: number;
}
