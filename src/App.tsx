import { useCallback, useEffect, useState } from 'react';
import { Menu, RefreshCw, Wallet } from 'lucide-react';
import type {
  AppPage,
  CategoryConfig,
  RecipientOption,
  TransactionRecord,
  UserProfile,
  WalletSummary,
} from './types';
import { walletApi } from './api';
import { AuthView } from './components/AuthView';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { WalletBalanceView } from './components/WalletBalanceView';
import {
  AddMoneyView,
  MoneyTransferView,
  WithdrawMoneyView,
} from './components/TransactionForms';
import { TransactionHistoryView } from './components/TransactionHistoryView';
import { ProfileView } from './components/ProfileView';
import { formatCurrency } from './utils/format';

const PAGE_TITLES: Record<AppPage, string> = {
  dashboard: 'Dashboard',
  balance: 'Wallet Balance',
  deposit: 'Add Money',
  transfer: 'Money Transfer',
  withdraw: 'Withdraw Money',
  history: 'Transaction History',
  profile: 'User Profile',
};

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [summary, setSummary] = useState<WalletSummary | null>(null);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [recipients, setRecipients] = useState<RecipientOption[]>([]);
  const [categories, setCategories] = useState<CategoryConfig[]>([]);
  const [activePage, setActivePage] = useState<AppPage>('dashboard');
  const [loadingData, setLoadingData] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    walletApi
      .getCategories()
      .then((res) => setCategories(res.categories))
      .catch(() => {
        // Categories retry on auth if needed
      });
  }, []);

  const refreshWalletData = useCallback(async (authToken: string) => {
    setLoadingData(true);
    setLoadError('');
    try {
      const [summaryRes, txRes, recipientsRes, catRes] = await Promise.all([
        walletApi.getSummary(authToken),
        walletApi.getTransactions(authToken),
        walletApi.getRecipients(authToken),
        walletApi.getCategories(),
      ]);
      setUser(summaryRes.user);
      setSummary(summaryRes.summary);
      setTransactions(txRes.transactions);
      setRecipients(recipientsRes.recipients);
      setCategories(catRes.categories);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to refresh wallet data.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  function handleAuthenticated(authToken: string, authedUser: UserProfile) {
    setToken(authToken);
    setUser(authedUser);
    setActivePage('dashboard');
    void refreshWalletData(authToken);
  }

  function handleLogout() {
    setToken(null);
    setUser(null);
    setSummary(null);
    setTransactions([]);
    setRecipients([]);
    setActivePage('dashboard');
    setMobileMenuOpen(false);
  }

  function handleTransactionSuccess(
    updatedUser: UserProfile,
    updatedSummary: WalletSummary,
    newTx: TransactionRecord,
  ) {
    setUser(updatedUser);
    setSummary(updatedSummary);
    setTransactions((prev) => [newTx, ...prev]);
    if (token) {
      void walletApi
        .getRecipients(token)
        .then((res) => setRecipients(res.recipients))
        .catch(() => {});
    }
  }

  function handleCategoryUpdated(updatedUser: UserProfile, updatedSummary: WalletSummary) {
    setUser(updatedUser);
    setSummary(updatedSummary);
  }

  if (!token || !user) {
    return <AuthView categories={categories} onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        user={user}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Context Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-slate-500 truncate">
              <span className="font-semibold text-slate-900">BlueVault</span>
              <span aria-hidden="true">/</span>
              <span className="truncate">{PAGE_TITLES[activePage]}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-50/70 border border-blue-100 text-xs">
              <Wallet className="w-3.5 h-3.5 text-blue-600" />
              <span className="text-slate-600">Balance:</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatCurrency(summary?.balance ?? user.balance)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => refreshWalletData(token)}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {loadError && (
            <div
              role="alert"
              className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
            >
              {loadError}
            </div>
          )}

          {summary && (
            <>
              {activePage === 'dashboard' && (
                <DashboardView
                  user={user}
                  summary={summary}
                  transactions={transactions}
                  loading={loadingData}
                  onNavigate={setActivePage}
                />
              )}

              {activePage === 'balance' && (
                <WalletBalanceView
                  user={user}
                  summary={summary}
                  categories={categories}
                  onNavigate={setActivePage}
                />
              )}

              {activePage === 'deposit' && (
                <AddMoneyView
                  token={token}
                  user={user}
                  summary={summary}
                  onTransactionSuccess={handleTransactionSuccess}
                />
              )}

              {activePage === 'transfer' && (
                <MoneyTransferView
                  token={token}
                  user={user}
                  summary={summary}
                  recipients={recipients}
                  onTransactionSuccess={handleTransactionSuccess}
                />
              )}

              {activePage === 'withdraw' && (
                <WithdrawMoneyView
                  token={token}
                  user={user}
                  summary={summary}
                  onTransactionSuccess={handleTransactionSuccess}
                />
              )}

              {activePage === 'history' && (
                <TransactionHistoryView
                  transactions={transactions}
                  loading={loadingData}
                  onNavigate={setActivePage}
                />
              )}

              {activePage === 'profile' && (
                <ProfileView
                  token={token}
                  user={user}
                  summary={summary}
                  categories={categories}
                  onCategoryUpdated={handleCategoryUpdated}
                  onLogout={handleLogout}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
