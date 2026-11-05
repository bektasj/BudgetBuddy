import { useEffect, useState } from 'react';

const API = '/api/transactions';
const LEGACY_KEY = 'budgetbuddy-transactions-v1';
const MIGRATION_KEY = 'budgetbuddy-sqlite-imported-v1';

function storedBrowserTransactions() {
  try {
    const data = JSON.parse(localStorage.getItem(LEGACY_KEY) ?? 'null');
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function duplicateKey(item) {
  return [
    item.date,
    item.type,
    String(item.title).trim().toLocaleLowerCase('de-DE'),
    item.category,
    Math.round(Number(item.amount) * 100),
  ].join('|');
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  if (!response.ok) {
    let description = '';
    try { description = (await response.json()).error ?? ''; } catch { /* kein JSON */ }
    throw new Error(description || `HTTP-Fehler ${response.status}`);
  }
  return response.status === 204 ? null : response.json();
}

export default function useSqliteTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [status, setStatus] = useState('loading');
  const [notice, setNotice] = useState('');
  const [migrating, setMigrating] = useState(false);
  const [browserRows] = useState(storedBrowserTransactions);
  const [imported, setImported] = useState(
    () => localStorage.getItem(MIGRATION_KEY) === '1',
  );

  useEffect(() => {
    let active = true;
    request(API)
      .then(data => {
        if (!Array.isArray(data)) throw new Error('Ungültige API-Antwort');
        if (active) { setTransactions(data); setStatus('ready'); }
      })
      .catch(error => {
        if (active) {
          setStatus('error');
          setNotice(`SQLite nicht erreichbar: ${error.message}`);
        }
      });
    return () => { active = false; };
  }, []);

  function ensureReady() {
    if (status !== 'ready') {
      throw new Error('Das Backend ist nicht erreichbar. Bitte zuerst den Server starten.');
    }
  }

  async function reload() {
    const rows = await request(API);
    if (!Array.isArray(rows)) throw new Error('Ungültige API-Antwort');
    setTransactions(rows);
    return rows;
  }

  async function saveTransaction(item) {
    ensureReady();
    const { id, title, amount, category, date, type } = item;
    const saved = await request(
      id ? `${API}/${encodeURIComponent(id)}` : API,
      {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify({ title, amount, category, date, type }),
      },
    );
    setTransactions(old => id
      ? old.map(row => row.id === id ? saved : row)
      : [saved, ...old]);
    setNotice('Buchung erfolgreich in SQLite gespeichert.');
    return saved;
  }

  async function deleteTransaction(item) {
    ensureReady();
    await request(`${API}/${encodeURIComponent(item.id)}`, { method: 'DELETE' });
    setTransactions(old => old.filter(row => row.id !== item.id));
    setNotice('Buchung aus SQLite gelöscht.');
  }

  // CSV-Buchungen und die einmalige Browsermigration nutzen dieselbe sichere Funktion.
  // Bei einem Abbruch bleiben bereits übernommene Einträge und Browser-Originale erhalten.
  async function importMany(items) {
    ensureReady();
    const existing = await request(API);
    const knownIds = new Set(existing.map(row => row.id));
    const knownKeys = new Set(existing.map(duplicateKey));
    let added = 0;
    let skipped = 0;
    try {
      for (const row of items) {
        const key = duplicateKey(row);
        if ((row.id && knownIds.has(row.id)) || knownKeys.has(key)) {
          skipped++;
          continue;
        }
        const saved = await request(API, {
          method: 'POST',
          body: JSON.stringify({
            ...(row.id ? { id: row.id } : {}),
            title: row.title,
            amount: row.amount,
            category: row.category,
            date: row.date,
            type: row.type,
          }),
        });
        knownIds.add(saved.id);
        knownKeys.add(key);
        added++;
      }
    } catch (error) {
      await reload();
      throw new Error(`${added} gespeichert, danach Fehler: ${error.message}. Erneut versuchen ist möglich.`);
    }
    await reload();
    return { added, skipped };
  }

  async function migrateBrowserData() {
    if (migrating || browserRows.length === 0) return;

    // Erneute Migration erlauben, wenn SQLite leer ist.
    if (imported && transactions.length > 0) return;

    if (!window.confirm(
      `${browserRows.length} Browser-Buchungen nach SQLite kopieren? ` +
      'Die ursprünglichen Browserdaten werden NICHT gelöscht.',
    )) return;
    setMigrating(true);
    try {
      const result = await importMany(browserRows);
      localStorage.setItem(MIGRATION_KEY, '1');
      setImported(true);
      setNotice(`${result.added} Browser-Buchungen nach SQLite übertragen, ${result.skipped} übersprungen. Alte Daten bleiben als Sicherung erhalten.`);
    } catch (error) {
      setNotice(`Datenübernahme fehlgeschlagen: ${error.message}`);
    } finally {
      setMigrating(false);
    }
  }

  return {
    transactions,
    status,
    notice,
    browserRowsCount: browserRows.length,
    needsMigration:
  browserRows.length > 0 &&
  (!imported || (status === 'ready' && transactions.length === 0)),
    migrating,
    migrateBrowserData,
    saveTransaction,
    deleteTransaction,
    importMany,
  };
}
