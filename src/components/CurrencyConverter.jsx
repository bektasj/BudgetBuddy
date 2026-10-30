import React, { useEffect, useState } from 'react';

// Ein reales API-Beispiel für BudgetBuddy: Tageskurse von Frankfurter.
// Dokumentation: https://frankfurter.dev/de/
const TARGET_CURRENCIES = [
  { code: 'USD', label: 'US-Dollar (USD)' },
  { code: 'CHF', label: 'Schweizer Franken (CHF)' },
  { code: 'GBP', label: 'Britisches Pfund (GBP)' },
  { code: 'TRY', label: 'Türkische Lira (TRY)' },
];

function formatCurrency(value, currency) {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency,
  }).format(value);
}

export default function CurrencyConverter() {
  const [amount, setAmount] = useState('100');
  const [target, setTarget] = useState('USD');
  const [rateInfo, setRateInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadExchangeRate() {
      setLoading(true);
      setError('');
      setRateInfo(null);

      try {
        const response = await fetch(
          `https://api.frankfurter.dev/v2/rate/eur/${target.toLowerCase()}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`HTTP-Fehler ${response.status}`);
        }

        const data = await response.json();
        const rate = Number(data.rate);

        if (!Number.isFinite(rate) || rate <= 0 || typeof data.date !== 'string') {
          throw new Error('Die API hat keinen gültigen Wechselkurs geliefert.');
        }

        if (!controller.signal.aborted) {
          setRateInfo({ rate, date: data.date });
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(`Wechselkurs konnte nicht geladen werden: ${err.message}`);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadExchangeRate();
    return () => controller.abort();
  }, [target, refreshCount]);

  const numericAmount = Number(amount);
  const validAmount =
    amount.trim() !== '' &&
    Number.isFinite(numericAmount) &&
    numericAmount > 0 &&
    numericAmount <= 1_000_000;

  const convertedAmount =
    validAmount && rateInfo ? numericAmount * rateInfo.rate : null;

  return (
    <section className="card" style={{ marginTop: 22 }} aria-labelledby="currency-title">
      <div className="card-heading">
        <div>
          <span className="eyebrow">EXTERNE API</span>
          <h2 id="currency-title">Währungsrechner</h2>
          <p>Rechne dein Euro-Budget mit einem aktuellen Referenzkurs um.</p>
        </div>
      </div>

      <div style={{ padding: '0 24px 24px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 16,
            alignItems: 'end',
          }}
        >
          <label className="field">
            Betrag in Euro
            <input
              type="number"
              min="0.01"
              max="1000000"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              aria-invalid={!validAmount}
            />
          </label>

          <label className="field">
            Zielwährung
            <select value={target} onChange={(event) => setTarget(event.target.value)}>
              {TARGET_CURRENCIES.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="button button-ghost"
            onClick={() => setRefreshCount((count) => count + 1)}
            disabled={loading}
          >
            Kurs aktualisieren
          </button>
        </div>

        {!validAmount && (
          <p className="form-error" role="alert">
            Bitte gib einen Betrag zwischen 0,01 € und 1.000.000 € ein.
          </p>
        )}

        {loading && <p role="status">Wechselkurs wird geladen …</p>}
        {error && <p className="form-error" role="alert">{error}</p>}

        {convertedAmount !== null && !loading && (
          <div role="status" style={{ marginTop: 18 }}>
            <strong style={{ fontSize: 22 }}>
              {formatCurrency(numericAmount, 'EUR')} ={' '}
              {formatCurrency(convertedAmount, target)}
            </strong>
            <p style={{ margin: '8px 0 0' }}>
              1 EUR = {rateInfo.rate.toLocaleString('de-DE', { maximumFractionDigits: 6 })}{' '}
              {target} · Kursdatum: {rateInfo.date}
            </p>
            <p style={{ margin: '6px 0 0', fontSize: 12 }}>
              Quelle: Frankfurter API. Referenzkurs, kein Echtzeit-Handelskurs.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
