import React, { useEffect, useState } from "react";
import Icon from "../components/Icon.jsx";
import { BudgetProgress } from "../components/Charts.jsx";
import { EXPENSE_CATEGORIES, monthLabel, money } from "../data.js";

export default function BudgetPage({ rows, budget, onSave, selectedMonth }) {
  const [draft, setDraft] = useState(String(budget));
  const [message, setMessage] = useState("");
  useEffect(() => {
    setDraft(String(budget));
    setMessage("");
  }, [budget, selectedMonth]);
  const spent = rows
    .filter((row) => row.type === "expense")
    .reduce((sum, row) => sum + row.amount, 0);
  async function save(event) {
    event.preventDefault();
    const amount = Number(draft);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000) {
      setMessage("Bitte ein Budget zwischen 0,01 € und 1.000.000 € angeben.");
      return;
    }
    setMessage("Monatsbudget wird in SQLite gespeichert ...");
    try {
      await onSave(Math.round(amount * 100) / 100);
      setMessage("Monatsbudget erfolgreich in SQLite gespeichert.");
    } catch (error) {
      setMessage(`Fehler beim Speichern: ${error.message}`);
    }
  }
  return (
    <div className="budget-page">
      <div className="budget-columns">
        <section className="card budget-form-card">
          <div className="card-heading">
            <div>
              <span className="eyebrow">DEIN LIMIT</span>
              <h2>Monatsbudget festlegen</h2>
              <p>Bestimme, wie viel du diesen Monat ausgeben möchtest.</p>
            </div>
            <span className="feature-icon feature-mint">
              <Icon name="target" />
            </span>
          </div>
          <form onSubmit={save} className="budget-form">
            <label className="field">
              Budget für {monthLabel(selectedMonth)}
              <span className="currency-input">
                <input
                  type="number"
                  min="0.01"
                  max="1000000"
                  step="0.01"
                  value={draft}
                  onChange={(event) => {
                    setDraft(event.target.value);
                    setMessage("");
                  }}
                  required
                />
                <span>EUR</span>
              </span>
            </label>
            <button className="button button-primary" type="submit">
              <Icon name="check" size={18} /> Budget speichern
            </button>
            <p
              role="status"
              className={`form-message ${message.includes("Bitte") || message.startsWith("Fehler") ? "is-error" : ""}`}
            >
              {message ||
                "Das Budget wird für jeden Monat separat gespeichert."}
            </p>
          </form>
        </section>
        <section className="card budget-status-card">
          <div className="card-heading">
            <div>
              <h2>Dein aktueller Stand</h2>
              <p>{monthLabel(selectedMonth)}</p>
            </div>
            <Icon name="wallet" size={22} />
          </div>
          <BudgetProgress budget={budget} spent={spent} />
          <div className="budget-summary">
            <div>
              <span>Monatslimit</span>
              <strong>{money(budget)}</strong>
            </div>
            <div>
              <span>Ausgegeben</span>
              <strong>{money(spent)}</strong>
            </div>
            <div>
              <span>Verfügbar</span>
              <strong className={spent > budget ? "negative" : "positive"}>
                {money(budget - spent)}
              </strong>
            </div>
          </div>
        </section>
      </div>
      <section className="card category-budget">
        <div className="card-heading">
          <div>
            <h2>Ausgaben je Kategorie</h2>
            <p>Welche Bereiche machen den größten Teil deiner Ausgaben aus?</p>
          </div>
        </div>
        <div className="category-bars">
          {EXPENSE_CATEGORIES.map((category) => {
            const total = rows
              .filter(
                (row) =>
                  row.type === "expense" && row.category === category.name,
              )
              .reduce((sum, row) => sum + row.amount, 0);
            return (
              <div className="category-budget-item" key={category.name}>
                <div className="category-budget-heading">
                  <span>
                    <i style={{ background: category.color }} />
                    {category.name}
                  </span>
                  <strong>{money(total)}</strong>
                </div>
                <div className="category-track">
                  <span
                    style={{
                      width: `${spent ? (total / spent) * 100 : 0}%`,
                      background: category.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
