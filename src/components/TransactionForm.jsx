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
    const numeric = Number(amount);
    if (title.trim().length < 2) {
      setError('Bitte gib eine Beschreibung mit mindestens 2 Zeichen ein.');
      return;
    }
    if (!Number.isFinite(numeric) || numeric <= 0 || numeric > 1_000_000) {
      setError('Bitte gib einen gültigen Betrag zwischen 0,01 € und 1.000.000 € ein.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(new Date(`${date}T12:00:00`).getTime())) {
      setError('Bitte wähle ein gültiges Datum aus.');
      return;
    }
    onSave({
      ...(editing ? { id: transaction.id } : {}),
      title: title.trim(), amount: Math.round(numeric * 100) / 100, category, date, type,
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
