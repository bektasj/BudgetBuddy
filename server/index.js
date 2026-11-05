import express from 'express';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../src/data.js';

// Express-Server erstellen
const app = express();

app.use(express.json());

// Datenbankordner erstellen
const databaseFolder = join(process.cwd(), 'server', 'data');

mkdirSync(databaseFolder, { recursive: true });

// SQLite-Datenbank öffnen
const db = new DatabaseSync(
  join(databaseFolder, 'budgetbuddy.sqlite')
);

// Tabelle für Buchungen erstellen
db.exec(`
  CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    amount_cents INTEGER NOT NULL,
    category TEXT NOT NULL,
    date TEXT NOT NULL,
    type TEXT NOT NULL
  )
`);

// Tabelle für Monatsbudgets erstellen
db.exec(`
  CREATE TABLE IF NOT EXISTS budgets (
    month TEXT PRIMARY KEY,
    amount_cents INTEGER NOT NULL
  )
`);

// Dieselben erlaubten Kategorien wie im React-Frontend verwenden.
const allowedCategories = {
  expense: new Set(EXPENSE_CATEGORIES.map(item => item.name)),
  income: new Set(INCOME_CATEGORIES.map(item => item.name)),
};

// Prüft das Kalenderdatum und verhindert z. B. den 30. Februar.
function isValidCalendarDate(value) {
  if (typeof value !== 'string') return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1 || month < 1 || month > 12 || day < 1) return false;

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day <= daysInMonth[month - 1];
}

function isValidAmount(value) {
  return typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0.01 &&
    value <= 1_000_000 &&
    Math.abs(value * 100 - Math.round(value * 100)) < 0.0000001;
}

// Gemeinsame Server-Validierung für POST und PUT.
// Das Frontend validiert ebenfalls, aber HTTP-Anfragen können es umgehen.
function validateTransaction(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return 'Ungültige Buchungsdaten.';
  }
  const { title, amount, category, date, type } = data;
  if (typeof title !== 'string' || title.trim().length < 2 || title.trim().length > 70) {
    return 'Die Beschreibung muss zwischen 2 und 70 Zeichen lang sein.';
  }
  if (!isValidAmount(amount)) {
    return 'Der Betrag muss zwischen 0,01 und 1.000.000 Euro liegen und maximal zwei Nachkommastellen haben.';
  }
  if (!isValidCalendarDate(date)) {
    return 'Bitte ein gültiges Kalenderdatum im Format YYYY-MM-DD angeben.';
  }
  if (!allowedCategories[type]?.has(category)) {
    return 'Die Kategorie passt nicht zum gewählten Buchungstyp.';
  }
  return null;
}

// Test-Endpunkt
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'BudgetBuddy Datenbank funktioniert!'
  });
});

// Buchungen aus der Datenbank abrufen
app.get('/api/transactions', (req, res) => {
  const transactions = db
    .prepare('SELECT * FROM transactions ORDER BY date DESC')
    .all()
    .map(row => ({
      id: row.id,
      title: row.title,
      amount: row.amount_cents / 100,
      category: row.category,
      date: row.date,
      type: row.type
    }));

  res.json(transactions);
});

// Neue Buchung in SQLite speichern
app.post('/api/transactions', (req, res) => {
  try {
    const data = req.body;
    const validationError = validateTransaction(data);
    if (validationError) return res.status(400).json({ error: validationError });

    const { id, title, amount, category, date, type } = data;
    if (id !== undefined && (typeof id !== 'string' || !id.trim() || id.length > 128)) {
      return res.status(400).json({ error: 'Ungültige Buchungs-ID.' });
    }

    const transactionId = id ?? crypto.randomUUID();
    const amountCents = Math.round(amount * 100);
    db.prepare(`
      INSERT INTO transactions
      (id, title, amount_cents, category, date, type)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(transactionId, title.trim(), amountCents, category, date, type);

    res.status(201).json({
      id: transactionId, title: title.trim(), amount: amountCents / 100,
      category, date, type,
    });
  } catch (error) {
    if (String(error.message).includes('UNIQUE constraint failed')) {
      return res.status(409).json({ error: 'Diese Buchungs-ID existiert bereits.' });
    }
    console.error('Datenbankfehler beim Anlegen:', error);
    res.status(500).json({ error: 'Buchung konnte nicht gespeichert werden.' });
  }
});

// Bestehende Buchung bearbeiten
app.put('/api/transactions/:id', (req, res) => {
  try {
    const data = req.body;
    const validationError = validateTransaction(data);
    if (validationError) return res.status(400).json({ error: validationError });

    const { title, amount, category, date, type } = data;
    const amountCents = Math.round(amount * 100);
    const result = db.prepare(`
      UPDATE transactions
      SET title = ?, amount_cents = ?, category = ?, date = ?, type = ?
      WHERE id = ?
    `).run(title.trim(), amountCents, category, date, type, req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Buchung nicht gefunden.' });
    }
    res.json({
      id: req.params.id, title: title.trim(), amount: amountCents / 100,
      category, date, type,
    });
  } catch (error) {
    console.error('Datenbankfehler beim Bearbeiten:', error);
    res.status(500).json({ error: 'Buchung konnte nicht bearbeitet werden.' });
  }
});

// Buchung aus der Datenbank löschen
app.delete('/api/transactions/:id', (req, res) => {
  try {
    const result = db.prepare(
      'DELETE FROM transactions WHERE id = ?'
    ).run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({
        error: 'Buchung nicht gefunden.'
      });
    }

    res.status(204).end();

  } catch (error) {
    console.error('Fehler beim Löschen:', error);

    res.status(500).json({
      error: 'Buchung konnte nicht gelöscht werden.'
    });
  }
});


// Alle Monatsbudgets abrufen
app.get('/api/budgets', (req, res) => {
  try {
    const rows = db.prepare(
      'SELECT month, amount_cents FROM budgets'
    ).all();

    const budgets = {};

    rows.forEach(row => {
      budgets[row.month] = row.amount_cents / 100;
    });

    res.json(budgets);

  } catch (error) {
    res.status(500).json({
      error: 'Budgets konnten nicht geladen werden.'
    });
  }
});

// Monatsbudget speichern oder aktualisieren
app.put('/api/budgets/:month', (req, res) => {
  try {
    const { month } = req.params;
    const { amount } = req.body ?? {};

    if (
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(month) ||
      !isValidAmount(amount)
    ) {
      return res.status(400).json({
        error: 'Ungültiges Monatsbudget.'
      });
    }

    const amountCents = Math.round(amount * 100);

    db.prepare(`
      INSERT INTO budgets (month, amount_cents)
      VALUES (?, ?)
      ON CONFLICT(month)
      DO UPDATE SET amount_cents = excluded.amount_cents
    `).run(month, amountCents);

    res.json({
      month,
      amount: amountCents / 100
    });

  } catch (error) {
    res.status(500).json({
      error: 'Monatsbudget konnte nicht gespeichert werden.'
    });
  }
});

// Server starten
app.listen(3001, '127.0.0.1', () => {
  console.log('BudgetBuddy Backend läuft!');
  console.log('http://localhost:3001');
});