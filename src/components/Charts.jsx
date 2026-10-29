import React from 'react';
import Icon from './Icon.jsx';
import { EXPENSE_CATEGORIES, money, monthOptions } from '../data.js';

export function SpendingDonut({ rows }) {
  const expenses = rows.filter(row => row.type === 'expense');
  const total = expenses.reduce((sum, row) => sum + row.amount, 0);
  const parts = EXPENSE_CATEGORIES.map(item => ({...item, value: expenses.filter(row => row.category === item.name).reduce((sum, row) => sum + row.amount, 0)})).filter(item => item.value > 0).sort((a,b) => b.value - a.value);
  let step = 0;
  const stops = parts.map(part => {
    const from = step;
    step += part.value / total * 100;
    return `${part.color} ${from}% ${step}%`;
  });
  return <section className="card"><div className="card-heading"><div><h2>Ausgaben nach Kategorie</h2><p>Wofür gibst du Geld aus?</p></div><span className="small muted">Auswertung</span></div>
    <div className="donut-layout"><div className="donut" style={{ background: total > 0 ? `conic-gradient(${stops.join(', ')})` : '#e9edf5' }}><div className="donut-hole"><span>Ausgegeben</span><strong>{money(total)}</strong></div></div>
    <div className="donut-legend">{parts.length > 0 ? parts.map(part => <div className="legend-line" key={part.name}><span className="legend-name"><i style={{ background: part.color }}/>{part.name}</span><strong>{Math.round(part.value / total * 100)} %</strong></div>) : <p className="muted">Noch keine Ausgaben vorhanden.</p>}</div></div>
  </section>;
}

export function HistoryChart({ transactions }) {
  const months = monthOptions(6).reverse();
  const points = months.map(month => {
    const entries = transactions.filter(row => row.date.startsWith(month));
    return { month, income: entries.filter(row => row.type === 'income').reduce((sum, r) => sum + r.amount, 0), expense: entries.filter(row => row.type === 'expense').reduce((sum,r) => sum + r.amount,0) };
  });
  const max = Math.max(100, ...points.flatMap(p => [p.income, p.expense]));
  return <section className="card"><div className="card-heading"><div><h2>Entwicklung</h2><p>Einnahmen und Ausgaben im Vergleich</p></div><Icon name="chart" size={20}/></div>
    <div className="history-legend"><span><i className="legend-dot income-dot"/> Einnahmen</span><span><i className="legend-dot expense-dot"/> Ausgaben</span></div>
    <div className="history-chart" role="img" aria-label="Balkendiagramm der Einnahmen und Ausgaben der letzten sechs Monate">
      {points.map(point => <div className="bar-month" key={point.month} title={`${point.month}: Einnahmen ${money(point.income)}, Ausgaben ${money(point.expense)}`}><div className="bar-pair"><span className="bar income-bar" style={{ height: `${point.income / max * 100}%` }}/><span className="bar expense-bar" style={{ height: `${point.expense / max * 100}%` }}/></div><span className="bar-label">{new Intl.DateTimeFormat('de-DE', { month: 'short' }).format(new Date(`${point.month}-01T12:00:00`))}</span></div>)}
    </div>
  </section>;
}

export function BudgetProgress({ budget, spent, showDetail = true }) {
  const percentage = budget > 0 ? Math.round(spent / budget * 100) : 0;
  const remaining = budget - spent;
  return <div className="budget-progress"><div className="budget-progress-top"><div><span className="small muted">Monatliche Ausgaben</span><h3>{money(spent)} <span>/ {money(budget)}</span></h3></div><span className={`budget-badge ${percentage >= 100 ? 'budget-alert' : ''}`}>{percentage}% genutzt</span></div><div className="progress-track"><div className={`progress-fill ${percentage >= 100 ? 'progress-danger' : ''}`} style={{ width: `${Math.max(0, Math.min(100, percentage))}%` }}/></div>{showDetail && <p className={`progress-info ${remaining < 0 ? 'budget-exceeded' : ''}`}><Icon name={remaining >= 0 ? 'check' : 'info'} size={16}/>{remaining >= 0 ? `Noch ${money(remaining)} verfügbar` : `Budget um ${money(-remaining)} überschritten`}</p>}</div>;
}
