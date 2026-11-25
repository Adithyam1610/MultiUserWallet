import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  CheckCircle2,
  Shield,
  Wallet,
} from 'lucide-react';
import type { AppPage, CategoryConfig, UserProfile, WalletSummary } from '../types';
import { formatCategoryLabel, formatCurrency } from '../utils/format';

interface WalletBalanceViewProps {
  user: UserProfile;
  summary: WalletSummary;
  categories: CategoryConfig[];
  onNavigate: (page: AppPage) => void;
}

export function WalletBalanceView({
  user,
  summary,
  categories,
  onNavigate,
}: WalletBalanceViewProps) {
  const capPct =
    summary.categoryConfig.maxBalance > 0
      ? Math.min(100, Math.round((summary.balance / summary.categoryConfig.maxBalance) * 100))
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Wallet Balance & Limits</h1>
        <p className="text-sm text-slate-500 mt-1">
          Inspect your available funds, remaining daily allowance, and category privileges.
        </p>
      </div>

      {/* Primary Balance & Cap Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-gradient-to-br from-blue-700 via-blue-600 to-violet-600 text-white rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-blue-100">Available Wallet Balance</div>
              <div className="text-4xl font-bold font-mono tabular-nums mt-2 tracking-tight">
                {formatCurrency(summary.balance)}
              </div>
              <div className="text-xs text-blue-100 mt-2 font-mono">
                Account {user.accountNumber} · {formatCategoryLabel(user.category)} Tier
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5 text-white" />
            </div>
          </div>

          <div className="mt-8">
            <div className="flex items-center justify-between text-xs text-blue-100 mb-2 tabular-nums">
              <span>Wallet Capacity Used</span>
              <span>
                {formatCurrency(summary.balance)} / {formatCurrency(summary.categoryConfig.maxBalance)}
              </span>
            </div>
            <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-300"
                style={{ width: `${capPct}%` }}
              />
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('deposit')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-blue-700 hover:bg-blue-50 text-xs font-semibold transition-colors cursor-pointer"
              >
                <ArrowDownToLine className="w-4 h-4" />
                <span>Add Money</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('transfer')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-semibold transition-colors cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4" />
                <span>Send Transfer</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('withdraw')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-semibold transition-colors cursor-pointer"
              >
                <ArrowUpFromLine className="w-4 h-4" />
                <span>Withdraw Cash</span>
              </button>
            </div>
          </div>
        </div>

        {/* Active Privileges Card */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-violet-700 mb-2">
              <Shield className="w-4 h-4" />
              <span className="text-xs font-semibold">Active Tier Privileges</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              {summary.categoryConfig.label} Wallet
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{summary.categoryConfig.tagline}</p>

            <ul className="mt-5 space-y-2.5">
              {summary.categoryConfig.privileges.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">Remaining daily outgoing limit</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {formatCurrency(summary.dailyRemaining)}
            </span>
          </div>
        </div>
      </div>

      {/* Category Comparison Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              User Category Transaction Limits
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              All limits are enforced server-side before every deposit, transfer, or withdrawal.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap"
          >
            Manage Category
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Single Deposit</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Single Transfer</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Single Withdrawal</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Daily Outgoing Cap</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Max Wallet Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {categories.map((cat) => {
                const isCurrent = cat.id === user.category;
                return (
                  <tr
                    key={cat.id}
                    className={isCurrent ? 'bg-violet-50/50' : 'hover:bg-slate-50/70'}
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">
                        {cat.label}
                        {isCurrent && (
                          <span className="ml-2 text-xs font-medium text-violet-700">
                            · Current Plan
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">{cat.tagline}</div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800">
                      {formatCurrency(cat.singleDepositLimit)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800">
                      {formatCurrency(cat.singleTransferLimit)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800">
                      {formatCurrency(cat.singleWithdrawLimit)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800">
                      {formatCurrency(cat.dailyLimit)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-slate-900">
                      {formatCurrency(cat.maxBalance)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
