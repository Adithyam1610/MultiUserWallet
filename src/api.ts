import type {
  CategoryConfig,
  RecipientOption,
  TransactionRecord,
  UserCategory,
  UserProfile,
  WalletSummary,
} from './types';

async function request<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : 'Request failed.');
  }
  return data as T;
}

export function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `key-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const walletApi = {
  getCategories(): Promise<{ categories: CategoryConfig[] }> {
    return request('/api/categories');
  },

  register(payload: {
    fullName: string;
    email: string;
    password: string;
    category: UserCategory;
  }): Promise<{ token: string; user: UserProfile }> {
    return request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: { email: string; password: string }): Promise<{ token: string; user: UserProfile }> {
    return request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getSummary(token: string): Promise<{ user: UserProfile; summary: WalletSummary }> {
    return request('/api/wallet/summary', {}, token);
  },

  getRecipients(token: string): Promise<{ recipients: RecipientOption[] }> {
    return request('/api/wallet/recipients', {}, token);
  },

  getTransactions(token: string): Promise<{ transactions: TransactionRecord[] }> {
    return request('/api/transactions', {}, token);
  },

  deposit(
    token: string,
    payload: { amount: number; sourceLabel: string; note: string; idempotencyKey: string },
  ): Promise<{ user: UserProfile; transaction: TransactionRecord; summary: WalletSummary }> {
    return request(
      '/api/wallet/deposit',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token,
    );
  },

  transfer(
    token: string,
    payload: {
      recipientIdentifier: string;
      amount: number;
      note: string;
      idempotencyKey: string;
    },
  ): Promise<{ user: UserProfile; transaction: TransactionRecord; summary: WalletSummary }> {
    return request(
      '/api/wallet/transfer',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token,
    );
  },

  withdraw(
    token: string,
    payload: {
      amount: number;
      destinationLabel: string;
      note: string;
      idempotencyKey: string;
    },
  ): Promise<{ user: UserProfile; transaction: TransactionRecord; summary: WalletSummary }> {
    return request(
      '/api/wallet/withdraw',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token,
    );
  },

  updateCategory(
    token: string,
    category: UserCategory,
  ): Promise<{ user: UserProfile; summary: WalletSummary }> {
    return request(
      '/api/profile/category',
      {
        method: 'PATCH',
        body: JSON.stringify({ category }),
      },
      token,
    );
  },
};
