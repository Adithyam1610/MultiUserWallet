export type UserCategory = 'standard' | 'premium' | 'business';

export type TransactionType = 'deposit' | 'transfer_sent' | 'transfer_received' | 'withdrawal';

export interface CategoryConfig {
  id: UserCategory;
  label: string;
  tagline: string;
  singleDepositLimit: number;
  singleTransferLimit: number;
  singleWithdrawLimit: number;
  dailyLimit: number;
  maxBalance: number;
  privileges: string[];
}

export interface UserProfile {
  id: string;
  accountNumber: string;
  fullName: string;
  email: string;
  category: UserCategory;
  balance: number;
  createdAt: string;
}

export interface TransactionRecord {
  id: string;
  referenceCode: string;
  userId: string;
  type: TransactionType;
  amount: number;
  balanceAfter: number;
  counterpartyName: string;
  counterpartyAccount: string;
  note: string;
  status: 'Completed';
  createdAt: string;
}

export interface WalletSummary {
  balance: number;
  totalTransactions: number;
  moneyReceived: number;
  moneySent: number;
  dailyUsed: number;
  dailyLimit: number;
  dailyRemaining: number;
  categoryConfig: CategoryConfig;
}

export interface RecipientOption {
  id: string;
  accountNumber: string;
  fullName: string;
  email: string;
  category: UserCategory;
}

export type AppPage =
  | 'dashboard'
  | 'balance'
  | 'deposit'
  | 'transfer'
  | 'withdraw'
  | 'history'
  | 'profile';
