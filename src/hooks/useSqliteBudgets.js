import { useEffect, useMemo, useState } from 'react';

const API = '/api/budgets';
const LEGACY_KEY = 'budgetbuddy-budgets-v1';
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

// Bisherige Browser-Budgets werden nur gelesen, nicht gelöscht oder überschrieben.
function readBrowserBudgets() {
  try {
    const value = JSON.parse(localStorage.getItem(LEGACY_KEY) ?? '{}');
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(
      Object.entries(value).filter(([month, amount]) =>
        MONTH_PATTERN.test(month) &&
        typeof amount === 'number' &&
        Number.isFinite(amount) &&
        amount >= 0.01 && amount <= 1_000_000 &&
        Math.abs(amount * 100 - Math.round(amount * 100)) < 0.0000001
      ),
    );
  } catch {
    return {};
  }
}

async function apiRequest(path = '', options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  if (!response.ok) {
    let detail = '';
    try { detail = (await response.json()).error ?? ''; } catch { /* keine JSON-Antwort */ }
    throw new Error(detail || `HTTP-Fehler ${response.status}`);
  }
  return response.json();
}

export default function useSqliteBudgets() {
  const [browserBudgets] = useState(readBrowserBudgets);
  const [dbBudgets, setDbBudgets] = useState({});
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');
  const [migrating, setMigrating] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest()
      .then(data => {
        if (!data || typeof data !== 'object' || Array.isArray(data)) {
          throw new Error('Ungültige Budget-Antwort');
        }
        if (active) {
          setDbBudgets(data);
          setStatus('ready');
        }
      })
      .catch(error => {
        if (active) {
          setStatus('error');
          setMessage(`SQLite nicht erreichbar: ${error.message}`);
        }
      });
    return () => { active = false; };
  }, []);

  // SQLite-Werte haben immer Vorrang; alte Browser-Werte bleiben als Sicherung
  // und bis zur freiwilligen Datenübernahme als Anzeige-Fallback erhalten.
  const budgets = useMemo(
    () => ({ ...browserBudgets, ...dbBudgets }),
    [browserBudgets, dbBudgets],
  );

  const missingEntries = Object.entries(browserBudgets).filter(
    ([month]) => !Object.hasOwn(dbBudgets, month),
  );

  async function saveBudget(month, amount) {
    if (status !== 'ready') {
      throw new Error('Backend nicht erreichbar. Budget wurde nicht gespeichert.');
    }
    const saved = await apiRequest(`/${encodeURIComponent(month)}`, {
      method: 'PUT',
      body: JSON.stringify({ amount }),
    });
    setDbBudgets(old => ({ ...old, [saved.month]: saved.amount }));
    setMessage(`Monatsbudget für ${saved.month} in SQLite gespeichert.`);
    return saved;
  }

  async function migrateBrowserBudgets() {
    if (status !== 'ready' || migrating || missingEntries.length === 0) return;
    if (!window.confirm(
      `${missingEntries.length} bisherige Monatsbudgets nach SQLite kopieren? ` +
      'Vorhandene SQLite-Budgets werden NICHT überschrieben; Browserdaten bleiben erhalten.',
    )) return;

    setMigrating(true);
    let copied = 0;
    try {
      for (const [month, amount] of missingEntries) {
        const saved = await apiRequest(`/${encodeURIComponent(month)}`, {
          method: 'PUT',
          body: JSON.stringify({ amount }),
        });
        setDbBudgets(old => ({ ...old, [saved.month]: saved.amount }));
        copied++;
      }
      setMessage(`${copied} Monatsbudgets nach SQLite übernommen. Browser-Sicherung bleibt bestehen.`);
    } catch (error) {
      setMessage(`${copied} übernommen, dann Fehler: ${error.message}. Erneut versuchen möglich.`);
    } finally {
      setMigrating(false);
    }
  }

  return {
    budgets,
    status,
    message,
    migrating,
    pendingMigration: missingEntries.length,
    saveBudget,
    migrateBrowserBudgets,
  };
}
