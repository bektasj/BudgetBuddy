import React, { useEffect, useState } from 'react';
import Icon from './components/Icon.jsx';
import TransactionForm from './components/TransactionForm.jsx';
import CurrencyConverter from './components/CurrencyConverter.jsx';
import Transactions, { TransactionTable } from './components/Transactions.jsx';
import { BudgetProgress, HistoryChart, SpendingDonut } from './components/Charts.jsx';
import useSqliteBudgets from './hooks/useSqliteBudgets.js';
import useSqliteTransactions from './hooks/useSqliteTransactions.js';
import { EXPENSE_CATEGORIES, currentMonth, demoTransactions, money, monthLabel, monthOptions } from './data.js';


const ROUTES = [
  { path: '/dashboard', label: 'Übersicht', icon: 'grid' },
  { path: '/transactions', label: 'Buchungen', icon: 'receipt' },
  { path: '/budget', label: 'Budgetplanung', icon: 'target' },
  { path: '/converter', label: 'Währungsrechner', icon: 'wallet' },
];

function getRoute() {
  const path = window.location.hash.slice(1) || '/';
  return ['/', ...ROUTES.map(item => item.path)].includes(path) ? path : '/';
}

// Hash-Routing: Die URL ändert sich, ohne dass der Browser eine neue Seite lädt.
function useRoute() {
  const [route, setRoute] = useState(getRoute);
  useEffect(() => {
    const onChange = () => setRoute(getRoute());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

function Logo({ light = false }) {
  return <span className={`logo-lockup ${light ? 'light' : ''}`}><span className="logo-mark"><Icon name="wallet" size={22} strokeWidth={2.2}/></span><span>Budget<span className="brand-accent">Buddy</span></span></span>;
}

function Landing() {
  return <div className="landing">
    <div className="landing-halo halo-one"/><div className="landing-halo halo-two"/>
    <header className="landing-header container"><a href="#/" className="brand-link"><Logo light/></a><div className="landing-header-actions"><a className="header-text-link" href="#features">Funktionen</a><a className="button button-outline-light" href="#/dashboard">App öffnen <Icon name="arrowRight" size={17}/></a></div></header>
    <main>
      <div className="hero container"><div className="hero-copy"><span className="hero-eyebrow"><Icon name="spark" size={15}/> FINANZEN EINFACH GEMACHT</span><h1>Dein Geld.<br/><span>Dein Überblick.</span></h1><p>Mehr Kontrolle über deine Finanzen, weniger Stress am Monatsende. Plane dein Budget, erfasse Ausgaben und finde heraus, wo dein Geld bleibt.</p><div className="hero-actions"><a className="button button-hero" href="#/dashboard">Jetzt Budget planen <Icon name="arrowRight" size={19}/></a><a className="hero-secondary" href="#features">Funktionen entdecken <span>↗</span></a></div><div className="hero-reassurance"><span><Icon name="check" size={16}/> Kostenlos</span><span><Icon name="check" size={16}/> Ohne Anmeldung</span><span><Icon name="check" size={16}/> Lokal gespeichert</span></div></div>
      <div className="hero-preview"><div className="preview-glow"/><div className="preview-card"><div className="preview-top"><Logo/><span className="preview-pill">DEMO</span></div><div className="preview-sub">Dein Finanzüberblick</div><div className="preview-balance">1.230,00 € <span>Monatseinnahmen</span></div><div className="preview-cards"><div><span>Ausgaben</span><strong>−828,19 €</strong></div><div><span>Übrig</span><strong className="preview-green">401,81 €</strong></div></div><div className="preview-section-title">Dein Monatsbudget <span>69%</span></div><div className="preview-progress"><span/></div><div className="preview-items"><span><i className="preview-mini-icon purple">⌂</i> Wohnen</span><strong>520,00 €</strong></div><div className="preview-items"><span><i className="preview-mini-icon orange">◉</i> Lebensmittel</span><strong>113,30 €</strong></div><div className="preview-items"><span><i className="preview-mini-icon blue">↗</i> Mobilität</span><strong>58,00 €</strong></div></div><div className="preview-floating"><span className="float-icon"><Icon name="trend" size={20}/></span><div><span>Du hast alles im Griff</span><strong>Budget im Blick ✓</strong></div></div></div></div>
      <section className="features container" id="features"><div className="section-intro"><span className="eyebrow">ALLES AN EINEM ORT</span><h2>Weniger rechnen.<br/>Mehr durchblicken.</h2><p>BudgetBuddy hilft dir, deine Finanzen im Studienalltag einfach zu organisieren.</p></div><div className="feature-grid"><article className="feature-card"><span className="feature-icon feature-mint"><Icon name="receipt" size={25}/></span><h3>Ausgaben erfassen</h3><p>Notiere Einnahmen und Ausgaben mit Datum und Kategorie. Alles bleibt übersichtlich.</p></article><article className="feature-card"><span className="feature-icon feature-purple"><Icon name="target" size={25}/></span><h3>Budget festlegen</h3><p>Definiere dein Monatsbudget und sieh sofort, wie viel noch übrig ist.</p></article><article className="feature-card"><span className="feature-icon feature-orange"><Icon name="chart" size={25}/></span><h3>Finanzen verstehen</h3><p>Diagramme und Kategorien zeigen dir, wofür du dein Geld ausgibst.</p></article></div></section>
      <section className="landing-cta container"><div><span className="eyebrow">STARTE JETZT</span><h2>Bereit für deinen Finanzüberblick?</h2><p>Teste BudgetBuddy direkt mit Beispieldaten. Kein Konto nötig.</p></div><a className="button button-hero" href="#/dashboard">Zur Anwendung <Icon name="arrowRight" size={19}/></a></section>
    </main><footer className="landing-footer container"><Logo light/><span>Ein Web-Programmierungsprojekt · Keine Bankanbindung · Keine Bankanbindung · Lokale Speicherung</span></footer>
  </div>;
}

function Sidebar({ route, reset }) {
  return <aside className="sidebar"><div className="sidebar-top"><a href="#/" className="brand-link"><Logo light/></a><span className="sidebar-subtitle">DEIN FINANZPLANER</span></div><nav aria-label="Hauptnavigation"><span className="sidebar-label">MENÜ</span>{ROUTES.map(item => <a key={item.path} href={`#${item.path}`} className={`nav-link ${route === item.path ? 'active' : ''}`} aria-current={route === item.path ? 'page' : undefined}><Icon name={item.icon} size={20}/>{item.label}{route === item.path && <span className="active-indicator"/>}</a>)}<a href="#/" className="nav-link"><Icon name="home" size={20}/> Startseite</a></nav><div className="sidebar-bottom"><div className="sidebar-note"><div className="sidebar-note-icon"><Icon name="shield" size={21}/></div><strong>Deine Daten. Dein Gerät.</strong><p>Buchungen und Budgets werden lokal in SQLite gespeichert. Eine Browser-Sicherung bestehender Budgets bleibt erhalten.</p></div><button type="button" className="reset-link" onClick={reset}>↻ Beispieldaten zurücksetzen</button></div></aside>;
}

function StatCard({ title, value, note, icon, color, highlight }) {
  return <article className={`stat-card ${highlight ? 'stat-highlight' : ''}`}><div className="stat-head"><span>{title}</span><span className={`stat-icon stat-icon-${color}`}><Icon name={icon} size={19}/></span></div><strong className="stat-value">{value}</strong><span className="stat-note">{note}</span></article>;
}

function Dashboard({ rows, allRows, budget, onAdd, onEdit, onDelete }) {
  const income = rows.filter(row => row.type === 'income').reduce((sum,row) => sum + row.amount, 0);
  const spent = rows.filter(row => row.type === 'expense').reduce((sum,row) => sum + row.amount, 0);
  return <><div className="welcome-banner"><div><span className="eyebrow">DEIN FINANZ-DASHBOARD</span><h2>{spent <= budget ? 'Alles im grünen Bereich!' : 'Achtung, Budget überschritten!'} <span>✦</span></h2><p>Hier siehst du auf einen Blick, was diesen Monat finanziell los ist.</p></div><button className="button button-light" onClick={onAdd}><Icon name="plus" size={17}/> Neue Buchung</button></div>
    <div className="stats-grid"><StatCard title="Einnahmen" value={money(income)} note="In diesem Monat" color="green" icon="arrowDown"/><StatCard title="Ausgaben" value={money(spent)} note="In diesem Monat" color="red" icon="arrowUp"/><StatCard title="Saldo" value={money(income-spent)} note="Einnahmen minus Ausgaben" color="blue" icon="wallet"/><StatCard title="Budget verfügbar" value={money(budget-spent)} note={budget-spent >= 0 ? 'Noch frei zum Ausgeben' : 'Monatsbudget überschritten'} color="purple" icon="target" highlight/></div>
    <div className="dashboard-grid"><section className="card"><div className="card-heading"><div><h2>Dein Budget-Check</h2><p>So weit bist du diesen Monat</p></div><a className="text-link" href="#/budget">Anpassen <Icon name="arrowRight" size={15}/></a></div><BudgetProgress budget={budget} spent={spent}/><div className="budget-help"><span className="help-bubble"><Icon name="spark" size={21}/></span><div><strong>{spent <= budget ? 'Weiter so! Du hast dein Budget im Blick.' : 'Achtung, du bist über deinem Budget.'}</strong><p>{spent <= budget ? 'Regelmäßig eintragen hilft, Überraschungen zu vermeiden.' : 'Prüfe deine Ausgaben oder passe dein Budget an.'}</p></div></div></section><SpendingDonut rows={rows}/></div>
    <div className="dashboard-grid dashboard-bottom"><HistoryChart transactions={allRows}/><section className="card"><div className="card-heading"><div><h2>Letzte Buchungen</h2><p>Das ist zuletzt passiert</p></div><a className="text-link" href="#/transactions">Alle ansehen <Icon name="arrowRight" size={15}/></a></div><TransactionTable rows={rows} compact onEdit={onEdit} onDelete={onDelete}/></section></div>
  </>;
}

function BudgetPage({ rows, budget, onSave, selectedMonth }) {
  const [draft, setDraft] = useState(String(budget));
  const [message, setMessage] = useState('');
  useEffect(() => { setDraft(String(budget)); setMessage(''); }, [budget, selectedMonth]);
  const spent = rows.filter(row => row.type === 'expense').reduce((sum, row) => sum + row.amount, 0);
  async function save(event) {
    event.preventDefault();
    const amount = Number(draft);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000) {
      setMessage('Bitte ein Budget zwischen 0,01 € und 1.000.000 € angeben.');
      return;
    }
    setMessage('Monatsbudget wird in SQLite gespeichert ...');
    try {
      await onSave(Math.round(amount * 100) / 100);
      setMessage('Monatsbudget erfolgreich in SQLite gespeichert.');
    } catch (error) {
      setMessage(`Fehler beim Speichern: ${error.message}`);
    }
  }
  return <div className="budget-page"><div className="budget-columns"><section className="card budget-form-card"><div className="card-heading"><div><span className="eyebrow">DEIN LIMIT</span><h2>Monatsbudget festlegen</h2><p>Bestimme, wie viel du diesen Monat ausgeben möchtest.</p></div><span className="feature-icon feature-mint"><Icon name="target"/></span></div><form onSubmit={save} className="budget-form"><label className="field">Budget für {monthLabel(selectedMonth)}<span className="currency-input"><input type="number" min="0.01" max="1000000" step="0.01" value={draft} onChange={event => { setDraft(event.target.value); setMessage(''); }} required/><span>EUR</span></span></label><button className="button button-primary" type="submit"><Icon name="check" size={18}/> Budget speichern</button><p role="status" className={`form-message ${message.includes('Bitte') || message.startsWith('Fehler') ? 'is-error' : ''}`}>{message || 'Das Budget wird für jeden Monat separat gespeichert.'}</p></form></section>
      <section className="card budget-status-card"><div className="card-heading"><div><h2>Dein aktueller Stand</h2><p>{monthLabel(selectedMonth)}</p></div><Icon name="wallet" size={22}/></div><BudgetProgress budget={budget} spent={spent}/><div className="budget-summary"><div><span>Monatslimit</span><strong>{money(budget)}</strong></div><div><span>Ausgegeben</span><strong>{money(spent)}</strong></div><div><span>Verfügbar</span><strong className={spent > budget ? 'negative' : 'positive'}>{money(budget-spent)}</strong></div></div></section></div>
    <section className="card category-budget"><div className="card-heading"><div><h2>Ausgaben je Kategorie</h2><p>Welche Bereiche machen den größten Teil deiner Ausgaben aus?</p></div></div><div className="category-bars">{EXPENSE_CATEGORIES.map(category => { const total = rows.filter(row => row.type === 'expense' && row.category === category.name).reduce((sum,row) => sum+row.amount,0); return <div className="category-budget-item" key={category.name}><div className="category-budget-heading"><span><i style={{ background: category.color }}/>{category.name}</span><strong>{money(total)}</strong></div><div className="category-track"><span style={{ width: `${spent ? total/spent*100 : 0}%`, background: category.color }}/></div></div>; })}</div></section>
</div>;
}

export default function App() {
  const route = useRoute();
  const [selectedMonth, setSelectedMonth] = useState(currentMonth());
  const {
    transactions, status: databaseStatus, notice: databaseNotice,
    browserRowsCount, needsMigration, migrating, migrateBrowserData,
    saveTransaction: saveInDatabase, deleteTransaction: deleteInDatabase,
    importMany: importInDatabase,
  } = useSqliteTransactions();
  const {
    budgets, status: budgetDatabaseStatus, message: budgetDatabaseMessage,
    migrating: migratingBudgets, pendingMigration: pendingBudgetMigration,
    saveBudget, migrateBrowserBudgets,
  } = useSqliteBudgets();
  const [modal, setModal] = useState(null);
  const monthlyRows = transactions.filter(row => row.date.startsWith(selectedMonth));
  const budget = budgets[selectedMonth] ?? 1200;

  async function saveTransaction(item) {
    try {
      const saved = await saveInDatabase(item);
      setSelectedMonth(saved.date.slice(0, 7));
      setModal(null);
    } catch (error) {
      window.alert(`Buchung nicht gespeichert: ${error.message}`);
    }
  }

  async function importTransactions(items) {
    return importInDatabase(items);
  }

  async function deleteTransaction(item) {
    if (!window.confirm(`Buchung „${item.title}“ wirklich aus der Datenbank löschen?`)) return;
    try {
      await deleteInDatabase(item);
    } catch (error) {
      window.alert(`Löschen fehlgeschlagen: ${error.message}`);
    }
  }

  function resetDemo() {
    window.alert('Der Demo-Reset ist im SQLite-Modus vorerst deaktiviert, damit keine Datenbankeinträge versehentlich gelöscht werden.');
  }

  if (route === '/') return <Landing/>;
  const page = ROUTES.find(item => item.path === route) ?? ROUTES[0];
  return <div className="app-shell"><Sidebar route={route} reset={resetDemo}/><main className="main-area"><header className="topbar"><div className="topbar-title"><span className="topbar-overline">BUDGETBUDDY / WORKSPACE</span><h1>{page.label}</h1></div><div className="topbar-actions"><label className="month-picker"><Icon name="calendar" size={17}/><select aria-label="Monat wählen" value={selectedMonth} onChange={event => setSelectedMonth(event.target.value)}>{[...new Set([...monthOptions(), selectedMonth])].sort().reverse().map(month => <option key={month} value={month}>{monthLabel(month)}</option>)}</select></label><button className="button button-primary topbar-add" onClick={() => setModal({ transaction: null })}><Icon name="plus" size={18}/> <span>Neue Buchung</span></button></div></header>
      <div className="main-content">

  {/* Währungsrechner */}
  {route === '/converter' && (
    <CurrencyConverter />
  )}

  {/* Dashboard */}
  {route === '/dashboard' && (
    <Dashboard
      rows={monthlyRows}
      allRows={transactions}
      budget={budget}
      onAdd={() => setModal({ transaction: null })}
      onEdit={transaction => setModal({ transaction })}
      onDelete={deleteTransaction}
    />
  )}

  {/* Buchungsverwaltung */}
  {route === '/transactions' && (
    <>
      <div className="page-intro">
        <div>
          <h2>Deine Einnahmen & Ausgaben</h2>
          <p>
            Alle Bewegungen im Blick – suchen,
            filtern und verwalten.
          </p>
        </div>
      </div>

      <Transactions
        rows={monthlyRows}
        selectedMonth={selectedMonth}
        onAdd={() => setModal({ transaction: null })}
        onEdit={transaction => setModal({ transaction })}
        onDelete={deleteTransaction}
        onImport={importTransactions}
      />

      {/* SQLite ist jetzt die Datenquelle der regulären Buchungsverwaltung. */}
      <section className="card" style={{ padding: '20px', marginTop: 20 }}>
        <h2>SQLite-Datenbank</h2>
        {databaseStatus === 'loading' && <p role="status">Datenbank wird geladen ...</p>}
        {databaseStatus === 'ready' && <p role="status">Verbunden – {transactions.length} Buchungen in SQLite.</p>}
        {databaseStatus === 'error' && <p role="alert">Backend nicht erreichbar. Bitte <code>node server/index.js</code> starten. Daten werden hier nicht verändert.</p>}
        {needsMigration && databaseStatus === 'ready' && (
          <div>
            <p>{browserRowsCount} bisherige Browser-Buchungen können einmalig nach SQLite kopiert werden. Deine bisherigen Browserdaten bleiben erhalten.</p>
            <button className="button button-primary" type="button" disabled={migrating} onClick={migrateBrowserData}>
              {migrating ? 'Übertragung läuft ...' : 'Browser-Buchungen nach SQLite übernehmen'}
            </button>
          </div>
        )}
        {databaseNotice && <p role="status">{databaseNotice}</p>}
      </section>

    </>
  )}

  {/* Budgetplanung */}
  {route === '/budget' && (
    <>
      <div className="page-intro">
        <div>
          <h2>Gib deinem Geld einen Plan.</h2>
          <p>
            Lege ein Budget fest und behalte
            deine Ausgaben im Blick.
          </p>
        </div>
      </div>

      <BudgetPage
        rows={monthlyRows}
        budget={budget}
        selectedMonth={selectedMonth}
        onSave={amount => saveBudget(selectedMonth, amount)}
      />

      <section className="card" style={{ padding: '20px', marginTop: '20px' }}>
        <h2>SQLite – Monatsbudgets</h2>
        {budgetDatabaseStatus === 'loading' && <p role="status">Budgets werden geladen ...</p>}
        {budgetDatabaseStatus === 'ready' && <p role="status">Datenbank verbunden. Änderungen am Monatsbudget werden direkt in SQLite gespeichert.</p>}
        {budgetDatabaseStatus === 'error' && <p role="alert">Backend nicht erreichbar. Budgets können derzeit nicht gespeichert werden.</p>}
        {budgetDatabaseStatus === 'ready' && pendingBudgetMigration > 0 && (
          <div>
            <p>{pendingBudgetMigration} bisherige Browser-Monatsbudgets fehlen noch in SQLite. Vorhandene SQLite-Werte bleiben unverändert.</p>
            <button className="button button-primary" type="button" disabled={migratingBudgets} onClick={migrateBrowserBudgets}>
              {migratingBudgets ? 'Übertragung läuft ...' : 'Browser-Budgets nach SQLite übernehmen'}
            </button>
          </div>
        )}
        {budgetDatabaseMessage && <p role="status">{budgetDatabaseMessage}</p>}
      </section>
    </>
  )}

      </div>
      <footer className="workspace-footer">
        <span>© BudgetBuddy · Studienprojekt Web-Programmierung</span>
        <span><Icon name="shield" size={14}/> Lokal & ohne Anmeldung</span>
      </footer>
    </main>
    {modal && (
      <TransactionForm
        key={modal.transaction?.id ?? 'new'}
        transaction={modal.transaction}
        selectedMonth={selectedMonth}
        onSave={saveTransaction}
        onClose={() => setModal(null)}
      />
    )}
  </div>;
}
