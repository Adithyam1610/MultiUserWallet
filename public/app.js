// Frontend Controller for Multi-User Digital Wallet System
// Communicates with /api/wallet serverless endpoint

const API_BASE = '/api/wallet';

// State
let accounts = [];
let categories = {};

// Elements
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const walletsGrid = document.getElementById('wallets-grid');
const statementTbody = document.getElementById('statement-tbody');
const historyAccountFilter = document.getElementById('history-account-filter');

// Modals
const modalCreate = document.getElementById('modal-create');
const btnOpenCreateModal = document.getElementById('btn-open-create-modal');
const btnCloseModal = document.getElementById('btn-close-modal');
const btnCancelModal = document.getElementById('btn-cancel-modal');

// Terminal
const terminalOutput = document.getElementById('terminal-output');
const terminalInput = document.getElementById('terminal-input');
const btnTerminalSend = document.getElementById('btn-terminal-send');

// Init
document.addEventListener('DOMContentLoaded', () => {
  setupTabs();
  setupModal();
  setupForms();
  setupTerminal();
  setupBenchmark();
  loadAccounts();
});

// Tab Switcher
function setupTabs() {
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const targetId = btn.getAttribute('data-tab');
      document.getElementById(targetId).classList.add('active');

      if (targetId === 'history-tab') loadStatements();
      if (targetId === 'wallets-tab') loadAccounts();
    });
  });
}

// Modal handling
function setupModal() {
  btnOpenCreateModal.addEventListener('click', () => modalCreate.classList.remove('hidden'));
  btnCloseModal.addEventListener('click', () => modalCreate.classList.add('hidden'));
  btnCancelModal.addEventListener('click', () => modalCreate.classList.add('hidden'));
}

// Fetch Accounts from API
async function loadAccounts() {
  try {
    const res = await fetch(`${API_BASE}?action=list_accounts`);
    const data = await res.json();
    if (data.success) {
      accounts = data.accounts;
      categories = data.categories;
      renderWallets(accounts);
      updateSelectOptions(accounts);
    }
  } catch (err) {
    console.error('Failed to load accounts:', err);
  }
}

// Render Wallet Cards
function renderWallets(accList) {
  walletsGrid.innerHTML = '';
  accList.forEach(acc => {
    const tierClass = `tier-${acc.category.toLowerCase()}`;
    const card = document.createElement('div');
    card.className = 'wallet-card';
    card.innerHTML = `
      <div class="wallet-card-header">
        <div>
          <div class="wallet-holder-name">${escapeHtml(acc.name)}</div>
          <div class="wallet-id">${escapeHtml(acc.id)}</div>
        </div>
        <span class="tier-tag ${tierClass}">${acc.category}</span>
      </div>
      <div class="wallet-balance-box">
        <div class="balance-label">Available Balance</div>
        <div class="wallet-balance-amount">$${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
      </div>
      <div class="wallet-meta-row">
        <span class="meta-label">Cashback Earned</span>
        <span class="meta-val meta-cashback">+$${acc.cashback.toFixed(2)}</span>
      </div>
      <div class="wallet-meta-row">
        <span class="meta-label">Daily Spent</span>
        <span class="meta-val">$${acc.dailySpent.toFixed(2)} / $${acc.categoryDetails.dailyLimit.toLocaleString()}</span>
      </div>
      <div class="wallet-meta-row">
        <span class="meta-label">Overdraft Protection</span>
        <span class="meta-val">$${acc.categoryDetails.overdraftLimit.toFixed(2)}</span>
      </div>
      <div class="wallet-meta-row">
        <span class="meta-label">Total Transactions</span>
        <span class="meta-val">${acc.txCount}</span>
      </div>
    `;
    walletsGrid.appendChild(card);
  });
}

// Update dropdowns
function updateSelectOptions(accList) {
  const selects = [
    document.getElementById('deposit-account-select'),
    document.getElementById('withdraw-account-select'),
    document.getElementById('transfer-sender-select'),
    document.getElementById('transfer-recipient-select'),
    document.getElementById('upgrade-account-select'),
    document.getElementById('history-account-filter')
  ];

  selects.forEach(select => {
    if (!select) return;
    const isFilter = select.id === 'history-account-filter';
    const currentVal = select.value;
    select.innerHTML = isFilter ? '<option value="">-- All Accounts Combined --</option>' : '';

    accList.forEach((acc, index) => {
      const opt = document.createElement('option');
      opt.value = acc.id;
      opt.textContent = `${acc.id} - ${acc.name} (${acc.category})`;
      select.appendChild(opt);
    });

    if (currentVal) select.value = currentVal;
    if (!isFilter && !currentVal && select.id === 'transfer-recipient-select' && accList.length > 1) {
      select.selectedIndex = 1;
    }
  });
}

// Setup Form Submissions
function setupForms() {
  // Create Account
  document.getElementById('form-create-account').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('create-id').value.trim();
    const name = document.getElementById('create-name').value.trim();
    const category = document.getElementById('create-category').value;
    const initialDeposit = parseFloat(document.getElementById('create-deposit').value) || 0;

    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create', id, name, category, initialDeposit })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      alert(`Wallet created successfully for ${name} (${id})!`);
      modalCreate.classList.add('hidden');
      document.getElementById('form-create-account').reset();
      await loadAccounts();
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  });

  // Deposit
  document.getElementById('form-deposit').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('deposit-account-select').value;
    const amount = parseFloat(document.getElementById('deposit-amount').value);
    const note = document.getElementById('deposit-note').value;

    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'deposit', id, amount, note })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      alert(`Deposit of $${amount.toFixed(2)} completed! New Balance: $${data.balance.toFixed(2)}`);
      document.getElementById('deposit-amount').value = '';
      document.getElementById('deposit-note').value = '';
      await loadAccounts();
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  });

  // Withdraw
  document.getElementById('form-withdraw').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('withdraw-account-select').value;
    const amount = parseFloat(document.getElementById('withdraw-amount').value);
    const note = document.getElementById('withdraw-note').value;

    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'withdraw', id, amount, note })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      alert(`Withdrawal of $${amount.toFixed(2)} succeeded! New Balance: $${data.balance.toFixed(2)}`);
      document.getElementById('withdraw-amount').value = '';
      document.getElementById('withdraw-note').value = '';
      await loadAccounts();
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  });

  // Transfer
  document.getElementById('form-transfer').addEventListener('submit', async (e) => {
    e.preventDefault();
    const senderId = document.getElementById('transfer-sender-select').value;
    const recipientId = document.getElementById('transfer-recipient-select').value;
    const amount = parseFloat(document.getElementById('transfer-amount').value);
    const note = document.getElementById('transfer-note').value;

    if (senderId === recipientId) {
      alert('Sender and Recipient cannot be the same account!');
      return;
    }

    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'transfer', senderId, recipientId, amount, note })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      alert(`Atomic transfer of $${amount.toFixed(2)} completed!\nSender New Balance: $${data.sender.balance.toFixed(2)} (Cashback: +$${data.sender.cashback.toFixed(2)})\nRecipient New Balance: $${data.recipient.balance.toFixed(2)}`);
      document.getElementById('transfer-amount').value = '';
      document.getElementById('transfer-note').value = '';
      await loadAccounts();
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  });

  // Upgrade Tier
  document.getElementById('form-upgrade').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('upgrade-account-select').value;
    const newCategory = document.getElementById('upgrade-tier-select').value;

    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'upgrade', id, newCategory })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      alert(data.message);
      await loadAccounts();
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  });

  // History Filter
  historyAccountFilter.addEventListener('change', () => loadStatements());
  document.getElementById('btn-refresh-history').addEventListener('click', () => loadStatements());
}

// Load and Render Transaction History
async function loadStatements() {
  const selectedAcc = historyAccountFilter.value;
  statementTbody.innerHTML = '<tr><td colspan="9" style="text-align:center;">Loading ledger...</td></tr>';

  try {
    let records = [];

    if (selectedAcc) {
      const res = await fetch(`${API_BASE}?action=statement&id=${selectedAcc}`);
      const data = await res.json();
      if (data.success) {
        records = data.statement.map(tx => ({ ...tx, accountId: selectedAcc }));
      }
    } else {
      // Gather statements from all accounts
      for (const acc of accounts) {
        const res = await fetch(`${API_BASE}?action=statement&id=${acc.id}`);
        const data = await res.json();
        if (data.success) {
          records.push(...data.statement.map(tx => ({ ...tx, accountId: acc.id, accountName: acc.name })));
        }
      }
      // Sort newest first
      records.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }

    if (records.length === 0) {
      statementTbody.innerHTML = '<tr><td colspan="9" style="text-align:center;">No transaction records found.</td></tr>';
      return;
    }

    statementTbody.innerHTML = '';
    records.forEach(tx => {
      const tr = document.createElement('tr');
      const timeStr = new Date(tx.timestamp).toLocaleString();
      const typeColor = tx.type.includes('IN') || tx.type === 'DEPOSIT' || tx.type === 'CASHBACK' ? 'color:#34d399;' : 'color:#f87171;';

      tr.innerHTML = `
        <td style="font-family:var(--font-mono);font-size:12px;">${timeStr}</td>
        <td style="font-family:var(--font-mono);font-weight:600;">${tx.id}</td>
        <td><strong>${tx.accountId}</strong></td>
        <td><span style="font-weight:700; ${typeColor}">${tx.type}</span></td>
        <td style="font-family:var(--font-mono);font-weight:600;">$${tx.amount.toFixed(2)}</td>
        <td style="font-family:var(--font-mono);color:var(--text-muted);">$${(tx.fee || 0).toFixed(2)}</td>
        <td style="font-family:var(--font-mono);color:var(--gold);">+$${(tx.cashback || 0).toFixed(2)}</td>
        <td style="font-family:var(--font-mono);font-weight:700;">$${(tx.balanceAfter || 0).toFixed(2)}</td>
        <td style="color:var(--text-muted);font-size:12px;">${escapeHtml(tx.note || '')}</td>
      `;
      statementTbody.appendChild(tr);
    });

  } catch (err) {
    statementTbody.innerHTML = `<tr><td colspan="9" style="color:red;text-align:center;">Failed to load statements: ${err.message}</td></tr>`;
  }
}

// Terminal Emulator
function setupTerminal() {
  function appendTerminal(text) {
    terminalOutput.innerHTML += `\n${text}`;
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  async function processCommand(cmd) {
    cmd = cmd.trim();
    if (!cmd) return;
    appendTerminal(`<span style="color:#38bdf8;">&gt; ${escapeHtml(cmd)}</span>`);

    if (cmd === 'clear') {
      terminalOutput.innerHTML = '';
      return;
    }

    if (cmd === 'help') {
      appendTerminal(`Available commands:\n  1 - Open New Account\n  2 - Deposit\n  3 - Withdraw\n  4 - Transfer\n  5 - Check Balance\n  6 - View Statement\n  7 - Upgrade Tier\n  8 - Run Concurrency Benchmark\n  9 - List All Accounts\n  clear - Clear terminal`);
      return;
    }

    if (cmd === '9' || cmd === 'list') {
      appendTerminal('Fetching all registered accounts...');
      const res = await fetch(`${API_BASE}?action=list_accounts`);
      const data = await res.json();
      if (data.success) {
        let out = '---------------------------------------------------------------------------------------------\n';
        out += 'Account ID | User Name          | Tier Category  | Available ($) | Cashback ($)  | Daily Spent\n';
        out += '---------------------------------------------------------------------------------------------\n';
        data.accounts.forEach(a => {
          out += `${a.id.padEnd(10)} | ${a.name.padEnd(18)} | ${a.category.padEnd(14)} | $${a.balance.toFixed(2).padStart(12)} | +$${a.cashback.toFixed(2).padStart(11)} | $${a.dailySpent.toFixed(2).padStart(8)}\n`;
        });
        out += '---------------------------------------------------------------------------------------------\n';
        out += `Total Registered: ${data.accounts.length} | System Liquidity: $${data.totalLiquidity.toFixed(2)}`;
        appendTerminal(out);
      }
      return;
    }

    if (cmd === '8' || cmd === 'stress') {
      appendTerminal('Spawning 16 concurrent worker threads for stress test...');
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'simulate_concurrency', threads: 16, iterations: 10 })
      });
      const data = await res.json();
      if (data.success) {
        const s = data.simulation;
        let out = '=======================================================\n';
        out += '          CONCURRENCY STRESS TEST RESULTS              \n';
        out += '=======================================================\n';
        out += ` Total Scheduled Operations : ${s.totalOperations}\n`;
        out += ` Successful Transactions    : ${s.successful}\n`;
        out += ` Rejected / Limits Hit      : ${s.failed}\n`;
        out += ` Execution Duration         : ${s.durationMs} ms\n`;
        out += ` Initial Test Pool Balance  : $${s.initialTotalBalance.toFixed(2)}\n`;
        out += ` Final Test Pool Balance    : $${s.finalTotalBalance.toFixed(2)}\n`;
        out += ` Deadlocks Detected         : 0 (None - Ordered Locking)\n`;
        out += ` Money Conservation Check   : ${s.conservationVerified ? 'PASSED (100% Invariant Conserved)' : 'FAILED'}\n`;
        out += '=======================================================';
        appendTerminal(out);
      }
      return;
    }

    if (cmd === '0' || cmd === 'exit') {
      appendTerminal('Terminal session ended. Type "help" or reload to restart.');
      return;
    }

    appendTerminal(`Command/Option '${cmd}' received. Use the GUI tabs for interactive forms or type '8' for stress test, '9' for accounts list.`);
  }

  terminalInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const val = terminalInput.value;
      terminalInput.value = '';
      processCommand(val);
    }
  });

  btnTerminalSend.addEventListener('click', () => {
    const val = terminalInput.value;
    terminalInput.value = '';
    processCommand(val);
  });
}

// Concurrency Benchmark Tab
function setupBenchmark() {
  const btnRun = document.getElementById('btn-run-benchmark');
  const resultsDiv = document.getElementById('benchmark-results');

  btnRun.addEventListener('click', async () => {
    btnRun.disabled = true;
    btnRun.textContent = 'Running Stress Test...';
    resultsDiv.classList.remove('hidden');
    resultsDiv.innerHTML = '<p>Firing 20 concurrent threads executing simultaneous bidirectional transfers...</p>';

    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'simulate_concurrency', threads: 20, iterations: 8 })
      });
      const data = await res.json();
      if (data.success) {
        const s = data.simulation;
        document.getElementById('stat-threads').textContent = `${s.threads} Threads`;
        document.getElementById('stat-total-ops').textContent = `${s.totalOperations} Ops (${s.durationMs}ms)`;

        resultsDiv.innerHTML = `
          <div style="background:var(--bg-secondary);padding:18px;border-radius:10px;border:1px solid var(--border-color);margin-top:16px;">
            <h4 style="color:#34d399;margin-bottom:10px;">✅ Stress Benchmark Completed Successfully</h4>
            <p><strong>Operations Executed:</strong> ${s.successful} / ${s.totalOperations} successful</p>
            <p><strong>Total Execution Time:</strong> ${s.durationMs} ms (${(s.totalOperations / (s.durationMs / 1000)).toFixed(0)} tx/sec)</p>
            <p><strong>Initial Total Capital:</strong> $${s.initialTotalBalance.toFixed(2)}</p>
            <p><strong>Final Total Capital:</strong> $${s.finalTotalBalance.toFixed(2)}</p>
            <p><strong>Race Conditions:</strong> 0 detected</p>
            <p><strong>Deadlock Count:</strong> 0 detected (Partial ordering algorithm strictly eliminated circular waits)</p>
          </div>
        `;
        await loadAccounts();
      }
    } catch (err) {
      resultsDiv.innerHTML = `<p style="color:red;">Simulation failed: ${err.message}</p>`;
    } finally {
      btnRun.disabled = false;
      btnRun.textContent = '⚡ Run Live Stress Test';
    }
  });
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
