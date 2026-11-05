import React, { useEffect, useState } from "react";
import Icon from "./components/Icon.jsx";
import TransactionForm from "./components/TransactionForm.jsx";
import CurrencyConverter from "./components/CurrencyConverter.jsx";
import Transactions from "./components/Transactions.jsx";
import Sidebar from "./components/Sidebar.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import BudgetPage from "./pages/BudgetPage.jsx";
import useSqliteBudgets from "./hooks/useSqliteBudgets.js";
import useSqliteTransactions from "./hooks/useSqliteTransactions.js";
import { currentMonth, demoTransactions, monthLabel, monthOptions } from "./data.js";

const ROUTES = [
  { path: "/dashboard", label: "Übersicht", icon: "grid" },
  { path: "/transactions", label: "Buchungen", icon: "receipt" },
  { path: "/budget", label: "Budgetplanung", icon: "target" },
  { path: "/converter", label: "Währungsrechner", icon: "wallet" },
];

function getRoute() {
  const path = window.location.hash.slice(1) || "/";
  return ["/", ...ROUTES.map((item) => item.path)].includes(path) ? path : "/";
}

// Hash-Routing: Die URL ändert sich, ohne dass der Browser eine neue Seite lädt.
function useRoute() {
  const [route, setRoute] = useState(getRoute);
  useEffect(() => {
    const onChange = () => setRoute(getRoute());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

export default function App() {
  const route = useRoute();
  const [selectedMonth, setSelectedMonth] = useState(currentMonth());
  const {
    transactions,
    status: databaseStatus,
    notice: databaseNotice,
    browserRowsCount,
    needsMigration,
    migrating,
    migrateBrowserData,
    saveTransaction: saveInDatabase,
    deleteTransaction: deleteInDatabase,
    importMany: importInDatabase,
  } = useSqliteTransactions();
  const {
    budgets,
    status: budgetDatabaseStatus,
    message: budgetDatabaseMessage,
    migrating: migratingBudgets,
    pendingMigration: pendingBudgetMigration,
    saveBudget,
    migrateBrowserBudgets,
  } = useSqliteBudgets();
  const [modal, setModal] = useState(null);
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoMessage, setDemoMessage] = useState("");
  const monthlyRows = transactions.filter((row) =>
    row.date.startsWith(selectedMonth),
  );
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
    if (
      !window.confirm(
        `Buchung „${item.title}“ wirklich aus der Datenbank löschen?`,
      )
    )
      return;
    try {
      await deleteInDatabase(item);
    } catch (error) {
      window.alert(`Löschen fehlgeschlagen: ${error.message}`);
    }
  }

  // Demonstrationsdaten nur auf Wunsch und nur in eine leere SQLite-Datenbank laden.
  // Die vorhandene Importfunktion verhindert doppelte Buchungen.
  async function loadDemoData() {
    if (
      databaseStatus !== "ready" ||
      budgetDatabaseStatus !== "ready" ||
      demoLoading ||
      migrating ||
      transactions.length !== 0
    )
      return;

    const examples = demoTransactions();
    if (
      !window.confirm(
        `${examples.length} Beispielbuchungen in die leere SQLite-Datenbank einfügen? ` +
          "Vorhandene Buchungen und Monatsbudgets bleiben erhalten. Es werden keine Daten gelöscht.",
      )
    )
      return;

    setDemoLoading(true);
    setDemoMessage("Beispieldaten werden in SQLite gespeichert ...");
    try {
      const result = await importInDatabase(examples);
      const month = currentMonth();
      // Tatsächlichen Datenbankzustand prüfen, da budgets auch alte Browserwerte
      // als Fallback enthält. Bereits vorhandene SQLite-Budgets nie überschreiben.
      try {
        const response = await fetch("/api/budgets");
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const dbBudgets = await response.json();
        if (!Object.prototype.hasOwnProperty.call(dbBudgets, month)) {
          // Einen bereits im Browser vorhandenen Monatswert respektieren.
          await saveBudget(month, budgets[month] ?? 1200);
        }
      } catch (budgetError) {
        setDemoMessage(
          `${result.added} Beispielbuchungen gespeichert, aber das Monatsbudget konnte nicht ` +
            `in SQLite angelegt werden: ${budgetError.message}`,
        );
        setSelectedMonth(month);
        return;
      }
      setSelectedMonth(month);
      setDemoMessage(
        `${result.added} Beispielbuchungen geladen, ${result.skipped} übersprungen. ` +
          "Deine SQLite-Datenbank ist bereit für die Demo.",
      );
    } catch (error) {
      setDemoMessage(
        `Beispieldaten konnten nicht vollständig geladen werden: ${error.message}`,
      );
    } finally {
      setDemoLoading(false);
    }
  }

  function resetDemo() {
    window.alert(
      "Der Demo-Reset ist im SQLite-Modus vorerst deaktiviert, damit keine Datenbankeinträge versehentlich gelöscht werden.",
    );
  }

  if (route === "/") return <LandingPage />;
  const page = ROUTES.find((item) => item.path === route) ?? ROUTES[0];
  return (
    <div className="app-shell">
      <Sidebar route={route} reset={resetDemo} routes={ROUTES} />
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-title">
            <span className="topbar-overline">BUDGETBUDDY / WORKSPACE</span>
            <h1>{page.label}</h1>
          </div>
          <div className="topbar-actions">
            <label className="month-picker">
              <Icon name="calendar" size={17} />
              <select
                aria-label="Monat wählen"
                value={selectedMonth}
                onChange={(event) => setSelectedMonth(event.target.value)}
              >
                {[...new Set([...monthOptions(), selectedMonth])]
                  .sort()
                  .reverse()
                  .map((month) => (
                    <option key={month} value={month}>
                      {monthLabel(month)}
                    </option>
                  ))}
              </select>
            </label>
            <button
              className="button button-primary topbar-add"
              onClick={() => setModal({ transaction: null })}
            >
              <Icon name="plus" size={18} /> <span>Neue Buchung</span>
            </button>
          </div>
        </header>
        <div className="main-content">
          {/* Währungsrechner */}
          {route === "/converter" && <CurrencyConverter />}

          {/* Dashboard */}
          {route === "/dashboard" && (
            <DashboardPage
              rows={monthlyRows}
              allRows={transactions}
              budget={budget}
              onAdd={() => setModal({ transaction: null })}
              onEdit={(transaction) => setModal({ transaction })}
              onDelete={deleteTransaction}
            />
          )}

          {/* Buchungsverwaltung */}
          {route === "/transactions" && (
            <>
              <div className="page-intro">
                <div>
                  <h2>Deine Einnahmen & Ausgaben</h2>
                  <p>
                    Alle Bewegungen im Blick – suchen, filtern und verwalten.
                  </p>
                </div>
              </div>

              <Transactions
                rows={monthlyRows}
                selectedMonth={selectedMonth}
                onAdd={() => setModal({ transaction: null })}
                onEdit={(transaction) => setModal({ transaction })}
                onDelete={deleteTransaction}
                onImport={importTransactions}
              />

              {/* SQLite ist jetzt die Datenquelle der regulären Buchungsverwaltung. */}
              <section
                className="card"
                style={{ padding: "20px", marginTop: 20 }}
              >
                <h2>SQLite-Datenbank</h2>
                {databaseStatus === "loading" && (
                  <p role="status">Datenbank wird geladen ...</p>
                )}
                {databaseStatus === "ready" && (
                  <p role="status">
                    Verbunden – {transactions.length} Buchungen in SQLite.
                  </p>
                )}
                {databaseStatus === "error" && (
                  <p role="alert">
                    Backend nicht erreichbar. Bitte{" "}
                    <code>node server/index.js</code> starten. Daten werden hier
                    nicht verändert.
                  </p>
                )}
                {databaseStatus === "ready" && transactions.length === 0 && (
                  <div>
                    <p>
                      Die SQLite-Datenbank ist leer. Für eine Vorführung kannst
                      du Beispielbuchungen hinzufügen.
                    </p>
                    <button
                      className="button button-primary"
                      type="button"
                      disabled={
                        demoLoading ||
                        migrating ||
                        budgetDatabaseStatus !== "ready"
                      }
                      onClick={loadDemoData}
                    >
                      {demoLoading
                        ? "Beispieldaten werden geladen ..."
                        : "Beispieldaten laden (SQLite)"}
                    </button>
                  </div>
                )}
                {demoMessage && <p role="status">{demoMessage}</p>}
                {needsMigration && databaseStatus === "ready" && (
                  <div>
                    <p>
                      {browserRowsCount} bisherige Browser-Buchungen können
                      einmalig nach SQLite kopiert werden. Deine bisherigen
                      Browserdaten bleiben erhalten.
                    </p>
                    <button
                      className="button button-primary"
                      type="button"
                      disabled={migrating}
                      onClick={migrateBrowserData}
                    >
                      {migrating
                        ? "Übertragung läuft ..."
                        : "Browser-Buchungen nach SQLite übernehmen"}
                    </button>
                  </div>
                )}
                {databaseNotice && <p role="status">{databaseNotice}</p>}
              </section>
            </>
          )}

          {/* Budgetplanung */}
          {route === "/budget" && (
            <>
              <div className="page-intro">
                <div>
                  <h2>Gib deinem Geld einen Plan.</h2>
                  <p>
                    Lege ein Budget fest und behalte deine Ausgaben im Blick.
                  </p>
                </div>
              </div>

              <BudgetPage
                rows={monthlyRows}
                budget={budget}
                selectedMonth={selectedMonth}
                onSave={(amount) => saveBudget(selectedMonth, amount)}
              />

              <section
                className="card"
                style={{ padding: "20px", marginTop: "20px" }}
              >
                <h2>SQLite – Monatsbudgets</h2>
                {budgetDatabaseStatus === "loading" && (
                  <p role="status">Budgets werden geladen ...</p>
                )}
                {budgetDatabaseStatus === "ready" && (
                  <p role="status">
                    Datenbank verbunden. Änderungen am Monatsbudget werden
                    direkt in SQLite gespeichert.
                  </p>
                )}
                {budgetDatabaseStatus === "error" && (
                  <p role="alert">
                    Backend nicht erreichbar. Budgets können derzeit nicht
                    gespeichert werden.
                  </p>
                )}
                {budgetDatabaseStatus === "ready" &&
                  pendingBudgetMigration > 0 && (
                    <div>
                      <p>
                        {pendingBudgetMigration} bisherige Browser-Monatsbudgets
                        fehlen noch in SQLite. Vorhandene SQLite-Werte bleiben
                        unverändert.
                      </p>
                      <button
                        className="button button-primary"
                        type="button"
                        disabled={migratingBudgets}
                        onClick={migrateBrowserBudgets}
                      >
                        {migratingBudgets
                          ? "Übertragung läuft ..."
                          : "Browser-Budgets nach SQLite übernehmen"}
                      </button>
                    </div>
                  )}
                {budgetDatabaseMessage && (
                  <p role="status">{budgetDatabaseMessage}</p>
                )}
              </section>
            </>
          )}
        </div>
        <footer className="workspace-footer">
          <span>© BudgetBuddy · Studienprojekt Web-Programmierung</span>
          <span>
            <Icon name="shield" size={14} /> Lokal & ohne Anmeldung
          </span>
        </footer>
      </main>
      {modal && (
        <TransactionForm
          key={modal.transaction?.id ?? "new"}
          transaction={modal.transaction}
          selectedMonth={selectedMonth}
          onSave={saveTransaction}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
