import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  CheckCircle2,
  Users,
} from 'lucide-react';
import type {
  RecipientOption,
  TransactionRecord,
  UserProfile,
  WalletSummary,
} from '../types';
import { createIdempotencyKey, walletApi } from '../api';
import { formatCategoryLabel, formatCurrency } from '../utils/format';

interface CommonFormProps {
  token: string;
  user: UserProfile;
  summary: WalletSummary;
  onTransactionSuccess: (user: UserProfile, summary: WalletSummary, tx: TransactionRecord) => void;
}

const QUICK_AMOUNTS = [50, 100, 250, 500];

export function AddMoneyView({ token, summary, onTransactionSuccess }: CommonFormProps) {
  const [amount, setAmount] = useState('');
  const [sourceLabel, setSourceLabel] = useState('Checking Account •••• 4821');
  const [note, setNote] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState(() => createIdempotencyKey());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successTx, setSuccessTx] = useState<TransactionRecord | null>(null);

  const remainingCapacity = Math.max(0, summary.categoryConfig.maxBalance - summary.balance);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSuccessTx(null);

    const num = Number(amount);
    if (!Number.isFinite(num) || num < 1) {
      setError('Please enter a deposit amount of at least $1.00.');
      return;
    }
    if (num > summary.categoryConfig.singleDepositLimit) {
      setError(
        `Amount exceeds your ${summary.categoryConfig.label} single deposit limit of ${formatCurrency(summary.categoryConfig.singleDepositLimit)}.`,
      );
      return;
    }
    if (num > remainingCapacity) {
      setError(
        `Deposit exceeds your remaining wallet capacity of ${formatCurrency(remainingCapacity)}.`,
      );
      return;
    }

    setSubmitting(true);
    try {
      const result = await walletApi.deposit(token, {
        amount: num,
        sourceLabel,
        note: note.trim(),
        idempotencyKey,
      });
      setSuccessTx(result.transaction);
      setAmount('');
      setNote('');
      setIdempotencyKey(createIdempotencyKey());
      onTransactionSuccess(result.user, result.summary, result.transaction);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete deposit.');
      setIdempotencyKey(createIdempotencyKey());
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Add Money</h1>
        <p className="text-sm text-slate-500 mt-1">
          Fund your digital wallet immediately from a linked bank account or debit card.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">Current Balance</div>
          <div className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-1">
            {formatCurrency(summary.balance)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">Single Deposit Limit</div>
          <div className="text-lg font-bold font-mono tabular-nums text-blue-700 mt-1">
            {formatCurrency(summary.categoryConfig.singleDepositLimit)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">Remaining Capacity</div>
          <div className="text-lg font-bold font-mono tabular-nums text-violet-700 mt-1">
            {formatCurrency(remainingCapacity)}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        {error && (
          <div
            role="alert"
            className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successTx && (
          <div
            role="status"
            className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-start gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            <div>
              <span className="font-semibold">
                {formatCurrency(successTx.amount)} deposited successfully.
              </span>{' '}
              Reference <span className="font-mono">{successTx.referenceCode}</span> · Updated
              balance{' '}
              <span className="font-mono font-semibold">
                {formatCurrency(successTx.balanceAfter)}
              </span>
              .
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="deposit-source" className="block text-sm font-medium text-slate-700 mb-1.5">
              Funding Source
            </label>
            <select
              id="deposit-source"
              value={sourceLabel}
              onChange={(e) => setSourceLabel(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              <option value="Checking Account •••• 4821">Checking Account •••• 4821 (ACH Instant)</option>
              <option value="Debit Card •••• 1904">Visa Debit Card •••• 1904</option>
              <option value="Premier Savings •••• 9104">Premier Savings •••• 9104</option>
            </select>
          </div>

          <div>
            <label htmlFor="deposit-amount" className="block text-sm font-medium text-slate-700 mb-1.5">
              Deposit Amount (USD)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-mono">
                $
              </span>
              <input
                id="deposit-amount"
                type="number"
                step="0.01"
                min="1"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-300 text-base font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {QUICK_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(String(preset))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 text-xs font-mono font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  +${preset}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="deposit-note" className="block text-sm font-medium text-slate-700 mb-1.5">
              Memo / Note (Optional)
            </label>
            <input
              id="deposit-note"
              type="text"
              maxLength={100}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Monthly savings top-up"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <ArrowDownToLine className="w-4 h-4" />
            <span>{submitting ? 'Processing Deposit...' : 'Deposit Funds'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

interface TransferProps extends CommonFormProps {
  recipients: RecipientOption[];
}

export function MoneyTransferView({
  token,
  summary,
  recipients,
  onTransactionSuccess,
}: TransferProps) {
  const [recipientIdentifier, setRecipientIdentifier] = useState(
    recipients[0]?.accountNumber ?? '',
  );
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState(() => createIdempotencyKey());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successTx, setSuccessTx] = useState<TransactionRecord | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSuccessTx(null);

    if (!recipientIdentifier.trim()) {
      setError('Please select or enter a recipient email or account number.');
      return;
    }

    const num = Number(amount);
    if (!Number.isFinite(num) || num < 1) {
      setError('Please enter a transfer amount of at least $1.00.');
      return;
    }
    if (num > summary.balance) {
      setError(
        `Insufficient wallet balance. Available balance is ${formatCurrency(summary.balance)}.`,
      );
      return;
    }
    if (num > summary.categoryConfig.singleTransferLimit) {
      setError(
        `Amount exceeds your ${summary.categoryConfig.label} single transfer limit of ${formatCurrency(summary.categoryConfig.singleTransferLimit)}.`,
      );
      return;
    }
    if (num > summary.dailyRemaining) {
      setError(
        `Amount exceeds your remaining daily outgoing limit of ${formatCurrency(summary.dailyRemaining)}.`,
      );
      return;
    }

    setSubmitting(true);
    try {
      const result = await walletApi.transfer(token, {
        recipientIdentifier: recipientIdentifier.trim(),
        amount: num,
        note: note.trim(),
        idempotencyKey,
      });
      setSuccessTx(result.transaction);
      setAmount('');
      setNote('');
      setIdempotencyKey(createIdempotencyKey());
      onTransactionSuccess(result.user, result.summary, result.transaction);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete transfer.');
      setIdempotencyKey(createIdempotencyKey());
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Money Transfer</h1>
        <p className="text-sm text-slate-500 mt-1">
          Send instant peer-to-peer transfers to any registered BlueVault wallet user.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">Available Balance</div>
          <div className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-1">
            {formatCurrency(summary.balance)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">Single Transfer Limit</div>
          <div className="text-lg font-bold font-mono tabular-nums text-blue-700 mt-1">
            {formatCurrency(summary.categoryConfig.singleTransferLimit)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">Daily Limit Remaining</div>
          <div className="text-lg font-bold font-mono tabular-nums text-violet-700 mt-1">
            {formatCurrency(summary.dailyRemaining)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6">
          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successTx && (
            <div
              role="status"
              className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <div>
                <span className="font-semibold">
                  Sent {formatCurrency(successTx.amount)} to {successTx.counterpartyName}.
                </span>{' '}
                Reference <span className="font-mono">{successTx.referenceCode}</span> · Updated
                balance{' '}
                <span className="font-mono font-semibold">
                  {formatCurrency(successTx.balanceAfter)}
                </span>
                .
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="transfer-recipient"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Recipient Account Number or Email
              </label>
              <input
                id="transfer-recipient"
                type="text"
                required
                value={recipientIdentifier}
                onChange={(e) => setRecipientIdentifier(e.target.value)}
                placeholder="BV-1002 or marcus@bluevault.demo"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="transfer-amount" className="block text-sm font-medium text-slate-700 mb-1.5">
                Transfer Amount (USD)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-mono">
                  $
                </span>
                <input
                  id="transfer-amount"
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-300 text-base font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {[25, 50, 100, 250].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(String(preset))}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-violet-50 hover:border-violet-200 hover:text-violet-700 text-xs font-mono font-semibold text-slate-700 transition-colors cursor-pointer"
                  >
                    ${preset}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="transfer-note" className="block text-sm font-medium text-slate-700 mb-1.5">
                Payment Note (Optional)
              </label>
              <input
                id="transfer-note"
                type="text"
                maxLength={100}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Invoice #204 settlement"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <ArrowLeftRight className="w-4 h-4" />
              <span>{submitting ? 'Sending Transfer...' : 'Send Money Now'}</span>
            </button>
          </form>
        </div>

        {/* Registered Users Directory */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Users className="w-4 h-4 text-violet-600" />
            <h2 className="text-sm font-semibold text-slate-900">Registered Wallet Users</h2>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Select a user below to auto-fill their account number.
          </p>

          {recipients.length === 0 ? (
            <div className="text-xs text-slate-500 py-4">No other users registered yet.</div>
          ) : (
            <div className="space-y-2">
              {recipients.map((rec) => {
                const selected =
                  recipientIdentifier.trim().toLowerCase() === rec.accountNumber.toLowerCase() ||
                  recipientIdentifier.trim().toLowerCase() === rec.email.toLowerCase();
                return (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => setRecipientIdentifier(rec.accountNumber)}
                    className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-violet-50 border-violet-300'
                        : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {rec.fullName}
                      </span>
                      <span className="text-xs font-mono text-blue-700 shrink-0">
                        {rec.accountNumber}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 truncate">
                      {rec.email} · {formatCategoryLabel(rec.category)}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function WithdrawMoneyView({ token, summary, onTransactionSuccess }: CommonFormProps) {
  const [amount, setAmount] = useState('');
  const [destinationLabel, setDestinationLabel] = useState('Checking Account •••• 4821');
  const [note, setNote] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState(() => createIdempotencyKey());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successTx, setSuccessTx] = useState<TransactionRecord | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSuccessTx(null);

    const num = Number(amount);
    if (!Number.isFinite(num) || num < 1) {
      setError('Please enter a withdrawal amount of at least $1.00.');
      return;
    }
    if (num > summary.balance) {
      setError(
        `Insufficient wallet balance. Available balance is ${formatCurrency(summary.balance)}.`,
      );
      return;
    }
    if (num > summary.categoryConfig.singleWithdrawLimit) {
      setError(
        `Amount exceeds your ${summary.categoryConfig.label} single withdrawal limit of ${formatCurrency(summary.categoryConfig.singleWithdrawLimit)}.`,
      );
      return;
    }
    if (num > summary.dailyRemaining) {
      setError(
        `Amount exceeds your remaining daily outgoing limit of ${formatCurrency(summary.dailyRemaining)}.`,
      );
      return;
    }

    setSubmitting(true);
    try {
      const result = await walletApi.withdraw(token, {
        amount: num,
        destinationLabel,
        note: note.trim(),
        idempotencyKey,
      });
      setSuccessTx(result.transaction);
      setAmount('');
      setNote('');
      setIdempotencyKey(createIdempotencyKey());
      onTransactionSuccess(result.user, result.summary, result.transaction);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete withdrawal.');
      setIdempotencyKey(createIdempotencyKey());
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Withdraw Money</h1>
        <p className="text-sm text-slate-500 mt-1">
          Withdraw cash from your BlueVault wallet to your linked bank account or ATM cash-out.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">Available Balance</div>
          <div className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-1">
            {formatCurrency(summary.balance)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">Single Withdrawal Limit</div>
          <div className="text-lg font-bold font-mono tabular-nums text-blue-700 mt-1">
            {formatCurrency(summary.categoryConfig.singleWithdrawLimit)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">Daily Limit Remaining</div>
          <div className="text-lg font-bold font-mono tabular-nums text-violet-700 mt-1">
            {formatCurrency(summary.dailyRemaining)}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        {error && (
          <div
            role="alert"
            className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successTx && (
          <div
            role="status"
            className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-start gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            <div>
              <span className="font-semibold">
                {formatCurrency(successTx.amount)} withdrawn to {successTx.counterpartyName}.
              </span>{' '}
              Reference <span className="font-mono">{successTx.referenceCode}</span> · Updated
              balance{' '}
              <span className="font-mono font-semibold">
                {formatCurrency(successTx.balanceAfter)}
              </span>
              .
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="withdraw-destination"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Withdrawal Destination
            </label>
            <select
              id="withdraw-destination"
              value={destinationLabel}
              onChange={(e) => setDestinationLabel(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              <option value="Checking Account •••• 4821">Checking Account •••• 4821</option>
              <option value="Premier Savings •••• 9104">Premier Savings •••• 9104</option>
              <option value="Cardless ATM Cash Payout">Cardless ATM Cash Payout</option>
            </select>
          </div>

          <div>
            <label htmlFor="withdraw-amount" className="block text-sm font-medium text-slate-700 mb-1.5">
              Withdrawal Amount (USD)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-mono">
                $
              </span>
              <input
                id="withdraw-amount"
                type="number"
                step="0.01"
                min="1"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-300 text-base font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {QUICK_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(String(preset))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 text-xs font-mono font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  ${preset}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="withdraw-note" className="block text-sm font-medium text-slate-700 mb-1.5">
              Memo / Note (Optional)
            </label>
            <input
              id="withdraw-note"
              type="text"
              maxLength={100}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Weekend cash payout"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <ArrowUpFromLine className="w-4 h-4" />
            <span>{submitting ? 'Processing Withdrawal...' : 'Withdraw Cash'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
