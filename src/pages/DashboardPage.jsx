import React from "react";
import Icon from "../components/Icon.jsx";
import { TransactionTable } from "../components/Transactions.jsx";
import { BudgetProgress, HistoryChart, SpendingDonut } from "../components/Charts.jsx";
import { money } from "../data.js";

function StatCard({ title, value, note, icon, color, highlight }) {
  return (
    <article className={`stat-card ${highlight ? "stat-highlight" : ""}`}>
      <div className="stat-head">
        <span>{title}</span>
        <span className={`stat-icon stat-icon-${color}`}>
          <Icon name={icon} size={19} />
        </span>
      </div>
      <strong className="stat-value">{value}</strong>
      <span className="stat-note">{note}</span>
    </article>
  );
}

export default function DashboardPage({ rows, allRows, budget, onAdd, onEdit, onDelete }) {
  const income = rows
    .filter((row) => row.type === "income")
    .reduce((sum, row) => sum + row.amount, 0);
  const spent = rows
    .filter((row) => row.type === "expense")
    .reduce((sum, row) => sum + row.amount, 0);
  return (
    <>
      <div className="welcome-banner">
        <div>
          <span className="eyebrow">DEIN FINANZ-DASHBOARD</span>
          <h2>
            {spent <= budget
              ? "Alles im grünen Bereich!"
              : "Achtung, Budget überschritten!"}{" "}
            <span>✦</span>
          </h2>
          <p>
            Hier siehst du auf einen Blick, was diesen Monat finanziell los ist.
          </p>
        </div>
        <button className="button button-light" onClick={onAdd}>
          <Icon name="plus" size={17} /> Neue Buchung
        </button>
      </div>
      <div className="stats-grid">
        <StatCard
          title="Einnahmen"
          value={money(income)}
          note="In diesem Monat"
          color="green"
          icon="arrowDown"
        />
        <StatCard
          title="Ausgaben"
          value={money(spent)}
          note="In diesem Monat"
          color="red"
          icon="arrowUp"
        />
        <StatCard
          title="Saldo"
          value={money(income - spent)}
          note="Einnahmen minus Ausgaben"
          color="blue"
          icon="wallet"
        />
        <StatCard
          title="Budget verfügbar"
          value={money(budget - spent)}
          note={
            budget - spent >= 0
              ? "Noch frei zum Ausgeben"
              : "Monatsbudget überschritten"
          }
          color="purple"
          icon="target"
          highlight
        />
      </div>
      <div className="dashboard-grid">
        <section className="card">
          <div className="card-heading">
            <div>
              <h2>Dein Budget-Check</h2>
              <p>So weit bist du diesen Monat</p>
            </div>
            <a className="text-link" href="#/budget">
              Anpassen <Icon name="arrowRight" size={15} />
            </a>
          </div>
          <BudgetProgress budget={budget} spent={spent} />
          <div className="budget-help">
            <span className="help-bubble">
              <Icon name="spark" size={21} />
            </span>
            <div>
              <strong>
                {spent <= budget
                  ? "Weiter so! Du hast dein Budget im Blick."
                  : "Achtung, du bist über deinem Budget."}
              </strong>
              <p>
                {spent <= budget
                  ? "Regelmäßig eintragen hilft, Überraschungen zu vermeiden."
                  : "Prüfe deine Ausgaben oder passe dein Budget an."}
              </p>
            </div>
          </div>
        </section>
        <SpendingDonut rows={rows} />
      </div>
      <div className="dashboard-grid dashboard-bottom">
        <HistoryChart transactions={allRows} />
        <section className="card">
          <div className="card-heading">
            <div>
              <h2>Letzte Buchungen</h2>
              <p>Das ist zuletzt passiert</p>
            </div>
            <a className="text-link" href="#/transactions">
              Alle ansehen <Icon name="arrowRight" size={15} />
            </a>
          </div>
          <TransactionTable
            rows={rows}
            compact
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </section>
      </div>
    </>
  );
}
