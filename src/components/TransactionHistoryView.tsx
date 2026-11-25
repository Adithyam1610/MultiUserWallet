import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  PlusCircle,
  Search,
  Wallet,
} from 'lucide-react';
import type { AppPage, TransactionRecord } from '../types';
import { formatCurrency, formatDateTime, formatTransactionTypeLabel } from '../utils/format';

interface TransactionTableProps {
  transactions: TransactionRecord[];
  loading?: boolean;
  onActionNavigate?: (page: AppPage) => void;
}

export function TransactionTable({
  transactions,
  loading = false,
  onActionNavigate,
}: TransactionTableProps) {
  if (loading) {
    return (
      <div className="p-6 space-y-3">
        {[1, 2, 3, 4].map((row) => (
          <div key={row} className="h-11 rounded-lg bg-slate-100 animate-pulse" />
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="px-6 py-12 text-center">
        <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
          <Wallet className="w-5 h-5" />
        </div>
        <h3 className="text-sm font-semibold text-slate-900">No transactions yet</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          Your deposits, peer-to-peer transfers, and cash withdrawals will appear here once recorded.
        </p>
        {onActionNavigate && (
          <button
            type="button"
            onClick={() => onActionNavigate('deposit')}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Money to Wallet</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
            <th className="py-3 px-4 whitespace-nowrap">Reference</th>
            <th className="py-3 px-4 whitespace-nowrap">Type</th>
            <th className="py-3 px-4 whitespace-nowrap">Counterparty & Note</th>
            <th className="py-3 px-4 whitespace-nowrap">Date & Time</th>
            <th className="py-3 px-4 whitespace-nowrap">Status</th>
            <th className="py-3 px-4 text-right whitespace-nowrap">Amount</th>
            <th className="py-3 px-4 text-right whitespace-nowrap">Balance After</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {transactions.map((tx) => {
            const isCredit = tx.type === 'deposit' || tx.type === 'transfer_received';
            return (
              <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3.5 px-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                  {tx.referenceCode}
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                    {isCredit ? (
                      <ArrowDownLeft className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4 text-blue-600 shrink-0" />
                    )}
                    <span>{formatTransactionTypeLabel(tx.type)}</span>
                  </div>
                </td>
                <td className="py-3.5 px-4 max-w-xs">
                  <div className="font-medium text-slate-900 truncate">{tx.counterpartyName}</div>
                  <div className="text-xs text-slate-500 truncate">
                    <span className="font-mono">{tx.counterpartyAccount}</span>
                    {tx.note ? ` · ${tx.note}` : ''}
                  </div>
                </td>
                <td className="py-3.5 px-4 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                  {formatDateTime(tx.createdAt)}
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <div className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{tx.status}</span>
                  </div>
                </td>
                <td
                  className={`py-3.5 px-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                    isCredit ? 'text-emerald-700' : 'text-slate-900'
                  }`}
                >
                  {isCredit ? '+' : '-'}
                  {formatCurrency(tx.amount)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono text-slate-600 tabular-nums whitespace-nowrap">
                  {formatCurrency(tx.balanceAfter)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

interface TransactionHistoryViewProps {
  transactions: TransactionRecord[];
  loading: boolean;
  onNavigate: (page: AppPage) => void;
}

type FilterTab = 'all' | 'deposit' | 'transfer' | 'withdrawal';

export function TransactionHistoryView({
  transactions,
  loading,
  onNavigate,
}: TransactionHistoryViewProps) {
  const [filter, setFilter] = useState<FilterTab>('all');
  const [query, setQuery] = useState('');

  const filteredTransactions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (filter === 'deposit' && tx.type !== 'deposit') return false;
      if (
        filter === 'transfer' &&
        tx.type !== 'transfer_sent' &&
        tx.type !== 'transfer_received'
      ) {
        return false;
      }
      if (filter === 'withdrawal' && tx.type !== 'withdrawal') return false;

      if (!q) return true;
      return (
        tx.referenceCode.toLowerCase().includes(q) ||
        tx.counterpartyName.toLowerCase().includes(q) ||
        tx.counterpartyAccount.toLowerCase().includes(q) ||
        tx.note.toLowerCase().includes(q)
      );
    });
  }, [transactions, filter, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Transaction History</h1>
          <p className="text-sm text-slate-500 mt-1">
            Complete ledger of your wallet deposits, peer-to-peer transfers, and withdrawals.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'deposit', label: 'Deposits' },
              { id: 'transfer', label: 'Transfers' },
              { id: 'withdrawal', label: 'Withdrawals' },
            ] as { id: FilterTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by reference, name, account, or note..."
              className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
          <div className="text-xs text-slate-500 tabular-nums">
            Showing {filteredTransactions.length} of {transactions.length} records
          </div>
        </div>

        <TransactionTable
          transactions={filteredTransactions}
          loading={loading}
          onActionNavigate={onNavigate}
        />
      </div>
    </div>
  );
}
