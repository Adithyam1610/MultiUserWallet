import { useState } from 'react';
import { AlertCircle, CheckCircle2, Lock, ShieldCheck, UserCircle2 } from 'lucide-react';
import type { CategoryConfig, UserCategory, UserProfile, WalletSummary } from '../types';
import { walletApi } from '../api';
import { formatCategoryLabel, formatCurrency, formatDateTime } from '../utils/format';

interface ProfileViewProps {
  token: string;
  user: UserProfile;
  summary: WalletSummary;
  categories: CategoryConfig[];
  onCategoryUpdated: (user: UserProfile, summary: WalletSummary) => void;
  onLogout: () => void;
}

export function ProfileView({
  token,
  user,
  summary,
  categories,
  onCategoryUpdated,
  onLogout,
}: ProfileViewProps) {
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function handleSelectCategory(newCategory: UserCategory) {
    if (newCategory === user.category) return;
    setError('');
    setMessage('');
    setUpdating(true);
    try {
      const result = await walletApi.updateCategory(token, newCategory);
      onCategoryUpdated(result.user, result.summary);
      setMessage(
        `Account category updated to ${formatCategoryLabel(newCategory)}. New transaction limits are active immediately.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update account category.');
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">User Profile</h1>
        <p className="text-sm text-slate-500 mt-1">
          View your account identity, security safeguards, and switch user category tiers.
        </p>
      </div>

      {/* Account Identity Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-white flex items-center justify-center shrink-0">
              <UserCircle2 className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">{user.fullName}</h2>
              <div className="text-sm text-slate-500">{user.email}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer self-start sm:self-auto"
          >
            Sign Out
          </button>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6">
          <div>
            <dt className="text-xs font-medium text-slate-500">Account Number</dt>
            <dd className="text-sm font-semibold font-mono text-slate-900 mt-1">
              {user.accountNumber}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Active Category</dt>
            <dd className="text-sm font-semibold text-violet-700 mt-1">
              {formatCategoryLabel(user.category)} Tier
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Member Since</dt>
            <dd className="text-sm text-slate-700 tabular-nums mt-1">
              {formatDateTime(user.createdAt)}
            </dd>
          </div>
        </dl>
      </div>

      {/* Category Switcher */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="text-base font-semibold text-slate-900">Account Category & Privileges</h2>
        <p className="text-xs text-slate-500 mt-1 mb-5">
          Select a category to test how Standard, Premium, and Business tiers control your wallet
          transaction limits.
        </p>

        {error && (
          <div
            role="alert"
            className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div
            role="status"
            className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-start gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            <span>{message}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {categories.map((cat) => {
            const isCurrent = cat.id === user.category;
            return (
              <div
                key={cat.id}
                className={`rounded-xl border p-5 flex flex-col justify-between ${
                  isCurrent
                    ? 'bg-violet-50/50 border-violet-400'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900">{cat.label}</h3>
                    {isCurrent && (
                      <span className="text-xs font-semibold text-violet-700">Active</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{cat.tagline}</p>

                  <dl className="mt-4 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Transfer Cap</dt>
                      <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(cat.singleTransferLimit)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Withdrawal Cap</dt>
                      <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(cat.singleWithdrawLimit)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Daily Outgoing</dt>
                      <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(cat.dailyLimit)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Max Balance</dt>
                      <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(cat.maxBalance)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <button
                  type="button"
                  disabled={isCurrent || updating}
                  onClick={() => handleSelectCategory(cat.id)}
                  className={`mt-5 w-full py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-violet-100 text-violet-800 cursor-default'
                      : 'bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60'
                  }`}
                >
                  {isCurrent ? 'Current Category' : `Switch to ${cat.label}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Security & Concurrency Note */}
      <div className="bg-blue-50/60 border border-blue-200/80 rounded-2xl p-5 flex items-start gap-3.5">
        <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-700 leading-relaxed">
          <div className="font-semibold text-slate-900 mb-1 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-blue-600" />
            <span>Concurrency & Duplicate Protection Active</span>
          </div>
          Every deposit, transfer, and withdrawal executes inside a serialized server-side mutex
          lock with unique idempotency keys, preventing race conditions and duplicate ledger entries
          across concurrent sessions. Daily outgoing usage today:{' '}
          <span className="font-mono font-semibold text-slate-900">
            {formatCurrency(summary.dailyUsed)}
          </span>
          .
        </div>
      </div>
    </div>
  );
}
