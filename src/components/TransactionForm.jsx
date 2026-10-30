import React, { useEffect, useState } from 'react';
import Icon from './Icon.jsx';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, dateInputToday } from '../data.js';

export default function TransactionForm({ transaction, onSave, onClose, selectedMonth }) {
  const editing = Boolean(transaction);
  const [type, setType] = useState(transaction?.type ?? 'expense');
  const [title, setTitle] = useState(transaction?.title ?? '');
  const [amount, setAmount] = useState(transaction?.amount?.toString() ?? '');
  const [category, setCategory] = useState(transaction?.category ?? 'Lebensmittel');
  const [date, setDate] = useState(transaction?.date ?? (selectedMonth === dateInputToday().slice(0, 7) ? dateInputToday() : `${selectedMonth}-01`));
  const [error, setError] = useState('');
  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  useEffect(() => {
    const onKey = event => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  function submit(event) {
  event.preventDefault();

  setError('');

  const cleanTitle = title.trim();
  const numeric = Number(amount);

  // 1. Beschreibung überprüfen
  if (cleanTitle.length < 2 || cleanTitle.length > 70) {
    setError('Die Beschreibung muss zwischen 2 und 70 Zeichen lang sein.');
    return;
  }

  // 2. Betrag überprüfen
  if (
    amount.trim() === '' ||
    !Number.isFinite(numeric) ||
    numeric < 0.01 ||
    numeric > 1_000_000
  ) {
    setError('Bitte gib einen Betrag zwischen 0,01 € und 1.000.000 € ein.');
    return;
  }

  // 3. Maximal zwei Nachkommastellen zulassen
  if (
    Math.abs(numeric * 100 - Math.round(numeric * 100)) > 0.0000001
  ) {
    setError('Der Betrag darf maximal zwei Nachkommastellen haben.');
    return;
  }

  // 4. Datum überprüfen
  const dateParts = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  const parsedDate = dateParts
    ? new Date(`${date}T12:00:00Z`)
    : null;

  if (
    !dateParts ||
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.getUTCFullYear() !== Number(dateParts[1]) ||
    parsedDate.getUTCMonth() + 1 !== Number(dateParts[2]) ||
    parsedDate.getUTCDate() !== Number(dateParts[3])
  ) {
    setError('Bitte gib ein gültiges Kalenderdatum ein.');
    return;
  }

  // 5. Kategorie überprüfen
  const validCategory = categories.some(
    item => item.name === category
  );

  if (!validCategory) {
    setError('Bitte wähle eine gültige Kategorie aus.');
    return;
  }

  // 6. Buchung speichern
  onSave({
    ...(editing ? { id: transaction.id } : {}),
    title: cleanTitle,
    amount: Math.round(numeric * 100) / 100,
    category,
    date,
    type,
  });
}

  return (
    <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="transaction-heading">
        <div className="modal-heading">
          <div><span className="eyebrow">TRANSAKTION</span><h2 id="transaction-heading">{editing ? 'Buchung bearbeiten' : 'Neue Buchung'}</h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Dialog schließen"><Icon name="close"/></button>
        </div>
        <form onSubmit={submit}>
          <div className="segmented" role="group" aria-label="Buchungstyp">
            <button type="button" className={type === 'expense' ? 'selected' : ''} onClick={() => { setType('expense'); setCategory('Lebensmittel'); }}><Icon name="arrowUp" size={16}/> Ausgabe</button>
            <button type="button" className={type === 'income' ? 'selected' : ''} onClick={() => { setType('income'); setCategory('Gehalt'); }}><Icon name="arrowDown" size={16}/> Einnahme</button>
          </div>
          <label className="field">Beschreibung<input autoFocus maxLength="70" placeholder="z. B. Wocheneinkauf" value={title} onChange={event => setTitle(event.target.value)} required /></label>
          <div className="form-grid">
            <label className="field">Betrag in Euro<input type="number" min="0.01" max="1000000" step="0.01" placeholder="0,00" value={amount} onChange={event => setAmount(event.target.value)} required /></label>
            <label className="field">Datum<input type="date" value={date} onChange={event => setDate(event.target.value)} required /></label>
          </div>
          <label className="field">Kategorie<select value={category} onChange={event => setCategory(event.target.value)}>{categories.map(item => <option key={item.name} value={item.name}>{item.name}</option>)}</select></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions"><button type="button" className="button button-ghost" onClick={onClose}>Abbrechen</button><button type="submit" className="button button-primary"><Icon name="check" size={18}/>{editing ? 'Speichern' : 'Buchung hinzufügen'}</button></div>
        </form>
      </section>
    </div>
  );
}
