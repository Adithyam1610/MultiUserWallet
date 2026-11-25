import {
  ArrowDownLeft,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpFromLine,
  ArrowUpRight,
  ReceiptText,
  Wallet,
} from 'lucide-react';
import type { AppPage, TransactionRecord, UserProfile, WalletSummary } from '../types';
import { formatCategoryLabel, formatCurrency } from '../utils/format';
import { TransactionTable } from './TransactionHistoryView';

interface DashboardViewProps {
  user: UserProfile;
  summary: WalletSummary;
  transactions: TransactionRecord[];
  loading: boolean;
  onNavigate: (page: AppPage) => void;
}

export function DashboardView({
  user,
  summary,
  transactions,
  loading,
  onNavigate,
}: DashboardViewProps) {
  const recentTransactions = transactions.slice(0, 6);
  const dailyUsagePct =
    summary.dailyLimit > 0
      ? Math.min(100, Math.round((summary.dailyUsed / summary.dailyLimit) * 100))
      : 0;

  return (
    <div className="space-y-6">
      {/* Header & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Welcome back, {user.fullName.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Account <span className="font-mono text-slate-700">{user.accountNumber}</span>
            <span aria-hidden="true"> · </span>
            <span className="text-violet-700 font-medium">
              {formatCategoryLabel(user.category)} Tier
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('deposit')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowDownToLine className="w-4 h-4" />
            <span>Add Money</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('transfer')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-700 border border-violet-200 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>Transfer</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('withdraw')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowUpFromLine className="w-4 h-4" />
            <span>Withdraw</span>
          </button>
        </div>
      </div>

      {/* Four Requested Dashboard Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Wallet Balance */}
        <div className="bg-gradient-to-br from-blue-600 to-violet-600 text-white rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-100">Wallet Balance</span>
            <Wallet className="w-4 h-4 text-violet-200" />
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold font-mono tabular-nums tracking-tight">
              {formatCurrency(summary.balance)}
            </div>
            <div className="text-xs text-blue-100 mt-1 tabular-nums">
              Max cap {formatCurrency(summary.categoryConfig.maxBalance)}
            </div>
          </div>
        </div>

        {/* Card 2: Total Transactions */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Transactions</span>
            <ReceiptText className="w-4 h-4 text-violet-600" />
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {summary.totalTransactions}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Deposits, transfers & withdrawals
            </div>
          </div>
        </div>

        {/* Card 3: Money Received */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Money Received</span>
            <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold font-mono tabular-nums text-emerald-700">
              {formatCurrency(summary.moneyReceived)}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Total deposits & incoming transfers
            </div>
          </div>
        </div>

        {/* Card 4: Money Sent */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Money Sent</span>
            <ArrowUpRight className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {formatCurrency(summary.moneySent)}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Total outgoing transfers & withdrawals
            </div>
          </div>
        </div>
      </div>

      {/* Daily Transaction Limit Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Daily Outgoing Limit ({summary.categoryConfig.label} Category)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Applies to peer-to-peer transfers and cash withdrawals made today.
            </p>
          </div>
          <div className="text-sm font-mono tabular-nums text-slate-800">
            <span className="font-semibold">{formatCurrency(summary.dailyUsed)}</span>
            <span className="text-slate-400"> / </span>
            <span>{formatCurrency(summary.dailyLimit)}</span>
          </div>
        </div>
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-600 to-violet-500 rounded-full transition-all duration-300"
            style={{ width: `${dailyUsagePct}%` }}
          />
        </div>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="tabular-nums">
            Remaining today: <strong className="text-slate-700">{formatCurrency(summary.dailyRemaining)}</strong>
          </span>
          <button
            type="button"
            onClick={() => onNavigate('balance')}
            className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
          >
            <span>View all category limits</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Recent Transactions Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Recent Transactions</h2>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <TransactionTable
          transactions={recentTransactions}
          loading={loading}
          onActionNavigate={onNavigate}
        />
      </div>
    </div>
  );
}
