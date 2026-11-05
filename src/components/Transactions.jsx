import React, { useMemo, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { allCategories, categoryDetails, dateLabel, money } from '../data.js';

export function TransactionTable({ rows, onEdit, onDelete, compact = false }) {
  const sorted = useMemo(() => [...rows].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)), [rows]);
  const shown = compact ? sorted.slice(0, 5) : sorted;
  if (shown.length === 0) {
    return <div className="empty-state"><span className="empty-symbol"><Icon name="receipt" size={28}/></span><strong>Hier ist noch nichts eingetragen.</strong><span>Füge eine Buchung hinzu oder wähle einen anderen Monat.</span></div>;
  }
  return <div className="table-scroll"><table className="transactions-table"><thead><tr><th>Buchung</th><th>Kategorie</th><th>Datum</th><th className="align-right">Betrag</th>{!compact && <th className="align-right">Aktionen</th>}</tr></thead>
    <tbody>{shown.map(row => {
      const info = categoryDetails(row.category, row.type);
      return <tr key={row.id}><td><div className="transaction-name"><span className="category-icon" style={{ backgroundColor: `${info.color}19`, color: info.color }}><Icon name={info.icon} size={18}/></span><span>{row.title}</span></div></td>
        <td><span className="category-pill">{row.category}</span></td><td className="muted small">{dateLabel(row.date)}</td><td className={`align-right amount ${row.type === 'income' ? 'positive' : ''}`}>{row.type === 'income' ? '+' : '−'}{money(row.amount)}</td>
        {!compact && <td className="align-right action-cell"><button className="icon-button" onClick={() => onEdit(row)} aria-label={`Buchung ${row.title} bearbeiten`} title="Bearbeiten"><Icon name="edit" size={17}/></button><button className="icon-button delete-button" onClick={() => onDelete(row)} aria-label={`Buchung ${row.title} löschen`} title="Löschen"><Icon name="trash" size={17}/></button></td>}
      </tr>;
    })}</tbody></table></div>;
}

// Einfacher CSV-Parser: Semikolon, Anführungszeichen und Zeilenumbrüche in Textfeldern.
function readCsv(text) {
  const content = text.replace(/^\uFEFF/, '').replace(/^sep=;\r?\n/i, '');
  const result = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < content.length; i++) {
    const char = content[i];
    if (char === '"') {
      if (quoted && content[i + 1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (!quoted && char === ';') {
      row.push(field); field = '';
    } else if (!quoted && (char === '\n' || char === '\r')) {
      if (char === '\r' && content[i + 1] === '\n') i++;
      row.push(field);
      if (row.some(value => value.trim())) result.push(row);
      row = []; field = '';
    } else {
      field += char;
    }
  }
  if (quoted) throw new Error('Die CSV-Datei enthält ein nicht geschlossenes Anführungszeichen.');
  row.push(field);
  if (row.some(value => value.trim())) result.push(row);
  return result;
}

function parseTransactionsCsv(text) {
  const lines = readCsv(text);
  const header = ['Datum', 'Typ', 'Beschreibung', 'Kategorie', 'Betrag (EUR)'];
  if (!lines.length || lines[0].length !== 5 ||
      !header.every((value, index) => lines[0][index].trim() === value)) {
    throw new Error('Ungültige CSV-Datei. Erwartet: Datum;Typ;Beschreibung;Kategorie;Betrag (EUR)');
  }
  if (lines.length > 2001) throw new Error('Bitte höchstens 2.000 Buchungen auf einmal importieren.');

  return lines.slice(1).map((columns, index) => {
    const rowNumber = index + 2;
    if (columns.length !== 5) throw new Error(`Zeile ${rowNumber}: Fünf Spalten erwartet.`);
    const [rawDate, rawType, rawTitle, rawCategory, rawAmount] = columns.map(value => value.trim());
    let date = rawDate;
    if (/^\d{2}\.\d{2}\.\d{4}$/.test(date)) {
      const [day, month, year] = date.split('.');
      date = `${year}-${month}-${day}`;
    }
    const dateObj = new Date(`${date}T12:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(dateObj.getTime()) ||
        dateObj.toISOString().slice(0, 10) !== date) {
      throw new Error(`Zeile ${rowNumber}: Ungültiges Datum.`);
    }
    const value = rawType.toLocaleLowerCase('de-DE');
    const type = value === 'einnahme' || value === 'income' ? 'income' :
      value === 'ausgabe' || value === 'expense' ? 'expense' : null;
    if (!type) throw new Error(`Zeile ${rowNumber}: Typ muss Einnahme oder Ausgabe sein.`);
    if (!rawTitle || rawTitle.length > 120) throw new Error(`Zeile ${rowNumber}: Ungültige Beschreibung.`);
    if (!allCategories.includes(rawCategory)) throw new Error(`Zeile ${rowNumber}: Unbekannte Kategorie ${rawCategory}.`);
    const normalizedAmount = rawAmount.replace(/\s|€/g, '').replace(/\./g, '').replace(',', '.');
    const amount = Math.abs(Number(normalizedAmount));
    if (!/^[+-]?\d+(?:\.\d{1,2})?$/.test(normalizedAmount) ||
        !Number.isFinite(amount) || amount <= 0 || amount > 1000000) {
      throw new Error(`Zeile ${rowNumber}: Ungültiger Betrag.`);
    }
    return { id: crypto.randomUUID(), date, type, title: rawTitle, category: rawCategory, amount };
  });
}

export default function Transactions({ rows, selectedMonth, onAdd, onEdit, onDelete, onImport }) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const fileInputRef = useRef(null);
  const [importMessage, setImportMessage] = useState('');

  async function handleCsvImport(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setImportMessage('');
    try {
      if (file.size > 1024 * 1024) throw new Error('Die CSV-Datei darf maximal 1 MB groß sein.');
      const imported = parseTransactionsCsv(await file.text());
      if (imported.length === 0) throw new Error('Die CSV-Datei enthält keine Buchungen.');
      const { added, skipped } = await onImport(imported);
      // Monate der importierten CSV-Datei ermitteln
const months = [
  ...new Set(imported.map(item => item.date.slice(0, 7)))
].sort();

// Monatsnamen lesbar darstellen
const monthNames = months.map(month =>
  new Intl.DateTimeFormat('de-DE', {
    month: 'long',
    year: 'numeric'
  }).format(new Date(`${month}-01T12:00:00`))
).join(', ');

// Prüfen, ob Buchungen aus anderen Monaten enthalten sind
const otherMonths = months.some(month => month !== selectedMonth);

// Erfolgsmeldung anzeigen
setImportMessage(
  `${added} Buchung(en) importiert, ${skipped} übersprungen. ` +
  `CSV enthält Buchungen für: ${monthNames}. ` +
  (otherMonths
    ? 'Um Buchungen aus anderen Monaten zu sehen, wähle oben den entsprechenden Monat.'
    : '')
);
    } catch (error) {
      setImportMessage(`Import fehlgeschlagen: ${error.message}`);
    } finally {
      // Dieselbe Datei kann bei einem weiteren Versuch erneut ausgewählt werden.
      event.target.value = '';
    }
  }

  const filtered = rows.filter(row => {
    return row.title.toLocaleLowerCase('de-DE').includes(search.toLocaleLowerCase('de-DE')) &&
      (typeFilter === 'all' || row.type === typeFilter) &&
      (categoryFilter === 'all' || row.category === categoryFilter);
  });

  // Summen aus den aktuell sichtbaren (gefilterten) Buchungen
  const totalIncome = filtered
    .filter(row => row.type === 'income')
    .reduce((sum, row) => sum + row.amount, 0);

  const totalExpenses = filtered
    .filter(row => row.type === 'expense')
    .reduce((sum, row) => sum + row.amount, 0);

  // Exportiert nur die Buchungen, die durch Suche und Filter sichtbar sind.
  function exportCsv() {
    if (filtered.length === 0) return;

    // UTF-8 und Semikolon machen die Datei gut für deutsches Excel nutzbar.
    // Schutz vor CSV-Formeln bei frei eingegebenen Textfeldern.
    const csvText = (value) => {
      let safe = String(value);
      if (/^\s*[=+\-@]/.test(safe)) safe = "'" + safe;
      return `"${safe.replace(/"/g, '""')}"`;
    };

    const header = 'Datum;Typ;Beschreibung;Kategorie;Betrag (EUR)';
    const lines = filtered.map(row => {
      const amount = (row.type === 'expense' ? -row.amount : row.amount)
        .toFixed(2)
        .replace('.', ',');

      return [
        csvText(row.date.split('-').reverse().join('.')),
        csvText(row.type === 'income' ? 'Einnahme' : 'Ausgabe'),
        csvText(row.title),
        csvText(row.category),
        amount,
      ].join(';');
    });

    const csv = '\uFEFF' + [header, ...lines].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `BudgetBuddy_${selectedMonth}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <section className="card transactions-card">
    <div className="card-heading"><div><h2>Alle Buchungen</h2><p>{filtered.length} Einträge · Einnahmen: {money(totalIncome)} · Ausgaben: {money(totalExpenses)}</p></div><div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,text/csv"
        aria-label="CSV-Datei auswählen"
        style={{ display: 'none' }}
        onChange={handleCsvImport}
      />
      <button className="button button-ghost" type="button" onClick={() => fileInputRef.current?.click()}>
        CSV importieren
      </button>
      <button className="button button-ghost" onClick={exportCsv} disabled={filtered.length === 0}>
        CSV exportieren
      </button>
      <button className="button button-primary" onClick={onAdd}><Icon name="plus" size={17}/> Hinzufügen</button>
    </div></div>
    {importMessage && <p role="status" style={{ padding: '0 20px 12px', fontSize: 13 }}>{importMessage}</p>}
        <div className="filters"><label className="searchbox"><Icon name="search" size={19}/><input aria-label="Buchungen suchen" placeholder="Buchungen durchsuchen ..." value={search} onChange={event => setSearch(event.target.value)}/></label>
      <select aria-label="Buchungstyp filtern" value={typeFilter} onChange={event => setTypeFilter(event.target.value)}><option value="all">Alle Buchungen</option><option value="income">Einnahmen</option><option value="expense">Ausgaben</option></select>
      <select aria-label="Kategorie filtern" value={categoryFilter} onChange={event => setCategoryFilter(event.target.value)}><option value="all">Alle Kategorien</option>{allCategories.map(category => <option key={category}>{category}</option>)}</select>
    </div>
    <TransactionTable rows={filtered} onEdit={onEdit} onDelete={onDelete}/>
    <div className="table-footer">Monat: {new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric' }).format(new Date(`${selectedMonth}-01T12:00:00`))} · Alle Beträge in EUR</div>
  </section>;
}
