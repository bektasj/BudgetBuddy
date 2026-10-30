import express from 'express';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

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
    const { id, title, amount, category, date, type } = req.body ?? {};

    if (
      typeof title !== 'string' ||
      title.trim().length < 2 ||
      typeof category !== 'string' ||
      !category.trim() ||
      typeof date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !['income', 'expense'].includes(type) ||
      typeof amount !== 'number' ||
      !Number.isFinite(amount) ||
      amount < 0.01 ||
      amount > 1000000 ||
      Math.abs(amount * 100 - Math.round(amount * 100)) > 0.0000001
    ) {
      return res.status(400).json({
        error: 'Ungültige Buchungsdaten.'
      });
    }

    const transactionId = id || crypto.randomUUID();
    const amountCents = Math.round(amount * 100);

    const statement = db.prepare(`
      INSERT INTO transactions
      (id, title, amount_cents, category, date, type)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    statement.run(
      transactionId,
      title.trim(),
      amountCents,
      category,
      date,
      type
    );

    res.status(201).json({
      id: transactionId,
      title: title.trim(),
      amount: amountCents / 100,
      category,
      date,
      type
    });

  } catch (error) {
    console.error('Datenbankfehler:', error);

    res.status(500).json({
      error: 'Buchung konnte nicht gespeichert werden.'
    });
  }
});


// Bestehende Buchung bearbeiten
app.put('/api/transactions/:id', (req, res) => {
  try {
    const { title, amount, category, date, type } = req.body ?? {};

    if (
      typeof title !== 'string' ||
      title.trim().length < 2 ||
      typeof amount !== 'number' ||
      !Number.isFinite(amount) ||
      amount < 0.01 ||
      amount > 1000000 ||
      Math.abs(amount * 100 - Math.round(amount * 100)) > 0.0000001 ||
      typeof category !== 'string' ||
      !category.trim() ||
      typeof date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !['income', 'expense'].includes(type)
    ) {
      return res.status(400).json({
        error: 'Ungültige Buchungsdaten.'
      });
    }

    const result = db.prepare(`
      UPDATE transactions
      SET title = ?,
          amount_cents = ?,
          category = ?,
          date = ?,
          type = ?
      WHERE id = ?
    `).run(
      title.trim(),
      Math.round(amount * 100),
      category.trim(),
      date,
      type,
      req.params.id
    );

    if (result.changes === 0) {
      return res.status(404).json({
        error: 'Buchung nicht gefunden.'
      });
    }

    res.json({
      id: req.params.id,
      title: title.trim(),
      amount: Math.round(amount * 100) / 100,
      category: category.trim(),
      date,
      type
    });

  } catch (error) {
    console.error('Fehler beim Bearbeiten:', error);

    res.status(500).json({
      error: 'Buchung konnte nicht bearbeitet werden.'
    });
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
      typeof amount !== 'number' ||
      !Number.isFinite(amount) ||
      amount < 0.01 ||
      amount > 1000000 ||
      Math.abs(amount * 100 - Math.round(amount * 100)) > 0.0000001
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