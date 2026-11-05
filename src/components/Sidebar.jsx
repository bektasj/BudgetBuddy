import React from "react";
import Icon from "./Icon.jsx";
import Logo from "./Logo.jsx";

export default function Sidebar({ route, reset, routes }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <a href="#/" className="brand-link">
          <Logo light />
        </a>
        <span className="sidebar-subtitle">DEIN FINANZPLANER</span>
      </div>
      <nav aria-label="Hauptnavigation">
        <span className="sidebar-label">MENÜ</span>
        {routes.map((item) => (
          <a
            key={item.path}
            href={`#${item.path}`}
            className={`nav-link ${route === item.path ? "active" : ""}`}
            aria-current={route === item.path ? "page" : undefined}
          >
            <Icon name={item.icon} size={20} />
            {item.label}
            {route === item.path && <span className="active-indicator" />}
          </a>
        ))}
        <a href="#/" className="nav-link">
          <Icon name="home" size={20} /> Startseite
        </a>
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-note">
          <div className="sidebar-note-icon">
            <Icon name="shield" size={21} />
          </div>
          <strong>Deine Daten. Dein Gerät.</strong>
          <p>
            Buchungen und Budgets werden lokal in SQLite gespeichert. Eine
            Browser-Sicherung bestehender Budgets bleibt erhalten.
          </p>
        </div>
        <button type="button" className="reset-link" onClick={reset}>
          ↻ Beispieldaten zurücksetzen
        </button>
      </div>
    </aside>
  );
}
