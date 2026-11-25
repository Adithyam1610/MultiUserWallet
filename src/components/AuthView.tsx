import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Lock, ShieldCheck, UserPlus, Wallet } from 'lucide-react';
import type { CategoryConfig, UserCategory, UserProfile } from '../types';
import { walletApi } from '../api';
import { formatCurrency } from '../utils/format';

interface AuthViewProps {
  categories: CategoryConfig[];
  onAuthenticated: (token: string, user: UserProfile) => void;
}

interface DemoAccount {
  fullName: string;
  email: string;
  password: string;
  categoryLabel: string;
  accountNumber: string;
  startingHint: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    fullName: 'Alice Johnson',
    email: 'alice@bluevault.demo',
    password: 'Password123!',
    categoryLabel: 'Standard',
    accountNumber: 'BV-1001',
    startingHint: '$1,850.00 sample balance · $500 transfer cap',
  },
  {
    fullName: 'Marcus Chen',
    email: 'marcus@bluevault.demo',
    password: 'Password123!',
    categoryLabel: 'Premium',
    accountNumber: 'BV-1002',
    startingHint: '$8,420.50 sample balance · $2,500 transfer cap',
  },
  {
    fullName: 'Elena Rostova',
    email: 'elena@bluevault.demo',
    password: 'Password123!',
    categoryLabel: 'Business',
    accountNumber: 'BV-1003',
    startingHint: '$34,750.00 sample balance · $15,000 transfer cap',
  },
];

export function AuthView({ categories, onAuthenticated }: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [category, setCategory] = useState<UserCategory>('standard');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const selectedCategoryConfig = categories.find((c) => c.id === category);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (mode === 'register' && fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!email.trim().includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const result =
        mode === 'login'
          ? await walletApi.login({ email: email.trim(), password })
          : await walletApi.register({
              fullName: fullName.trim(),
              email: email.trim(),
              password,
              category,
            });
      onAuthenticated(result.token, result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to authenticate.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin(account: DemoAccount) {
    setError('');
    setMode('login');
    setEmail(account.email);
    setPassword(account.password);
    setLoading(true);
    try {
      const result = await walletApi.login({
        email: account.email,
        password: account.password,
      });
      onAuthenticated(result.token, result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Banking Overview & Demo Accounts */}
        <div className="lg:col-span-6 bg-gradient-to-br from-blue-700 via-blue-600 to-violet-600 text-white rounded-2xl p-8 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight">BlueVault</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight leading-tight text-balance mb-3">
              Multi-User Digital Wallet System
            </h1>
            <p className="text-blue-100 text-sm leading-relaxed max-w-md mb-8">
              Manage deposits, peer-to-peer transfers, and cash withdrawals with category-based
              transaction limits and concurrency-safe ledger updates.
            </p>

            <div className="space-y-3 text-sm text-blue-50 mb-8">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-violet-200 shrink-0 mt-0.5" />
                <span>Three account tiers (Standard, Premium, Business) with enforced limits</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-violet-200 shrink-0 mt-0.5" />
                <span>Atomic multi-user transfers with insufficient-balance protection</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-violet-200 shrink-0 mt-0.5" />
                <span>Serialized transaction locking and duplicate submission prevention</span>
              </div>
            </div>
          </div>

          <div className="bg-white/10 border border-white/20 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold tracking-wide text-violet-100">
                Quick Demo Accounts
              </span>
              <span className="text-xs text-blue-100 font-mono">Pass: Password123!</span>
            </div>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((acct) => (
                <button
                  key={acct.email}
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoLogin(acct)}
                  className="w-full text-left px-3.5 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:opacity-60"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">
                      {acct.fullName} · {acct.categoryLabel}
                    </div>
                    <div className="text-xs text-blue-100 truncate font-mono">
                      {acct.accountNumber} · {acct.email}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-violet-200 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sign In / Registration Form */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-center">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex-1 py-2 px-4 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'login'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`flex-1 py-2 px-4 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'register'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Create Account
            </button>
          </div>

          <h2 className="text-xl font-bold text-slate-900 mb-1">
            {mode === 'login' ? 'Sign in to your wallet' : 'Register a new wallet'}
          </h2>
          <p className="text-sm text-slate-500 mb-6">
            {mode === 'login'
              ? 'Enter your credentials or select a demo account on the left.'
              : 'Choose your user category to configure your wallet privileges.'}
          </p>

          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label htmlFor="auth-fullname" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Jordan Taylor"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alice@bluevault.demo"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-sm font-medium text-slate-700 mb-1.5">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  User Category & Wallet Privileges
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['standard', 'premium', 'business'] as UserCategory[]).map((catId) => {
                    const cfg = categories.find((c) => c.id === catId);
                    const active = category === catId;
                    return (
                      <button
                        key={catId}
                        type="button"
                        onClick={() => setCategory(catId)}
                        className={`px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-violet-50 border-violet-500 text-violet-900'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <div className="text-sm font-semibold">
                          {cfg?.label ?? catId}
                        </div>
                        <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                          {cfg ? `${formatCurrency(cfg.dailyLimit)}/day` : ''}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {selectedCategoryConfig && (
                  <p className="mt-2 text-xs text-slate-500">
                    {selectedCategoryConfig.tagline} · Transfer limit{' '}
                    <span className="font-medium text-slate-700 tabular-nums">
                      {formatCurrency(selectedCategoryConfig.singleTransferLimit)}
                    </span>{' '}
                    · Max balance{' '}
                    <span className="font-medium text-slate-700 tabular-nums">
                      {formatCurrency(selectedCategoryConfig.maxBalance)}
                    </span>
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {mode === 'login' ? (
                <>
                  <Lock className="w-4 h-4" />
                  <span>{loading ? 'Signing in...' : 'Sign In'}</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>{loading ? 'Creating Wallet...' : 'Create Wallet Account'}</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
            <span>Passwords are salted and hashed on the server with atomic balance locking.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
