import React, { useEffect, useState } from 'react';

export default function DatabasePreview() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadTransactions() {
      try {
        const response = await fetch('/api/transactions', {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error('Datenbank konnte nicht erreicht werden.');
        }
        const data = await response.json();
        setTransactions(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadTransactions();
    return () => controller.abort();
  }, []);

  return (
    <section className="card" style={{ padding: '24px', marginTop: '20px' }}>
      <h2>SQLite-Datenbank – Verbindungstest</h2>
      {loading && <p>Datenbank wird geladen ...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && (
        <>
          <p>{transactions.length} Buchungen aus SQLite geladen.</p>
          {transactions.map(item => (
            <p key={item.id}>
              {item.title} – {item.amount.toFixed(2)} €
            </p>
          ))}
        </>
      )}
    </section>
  );
}
