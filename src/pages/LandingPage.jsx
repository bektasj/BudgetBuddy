import React from "react";
import Icon from "../components/Icon.jsx";
import Logo from "../components/Logo.jsx";

export default function LandingPage() {
  return (
    <div className="landing">
      <div className="landing-halo halo-one" />
      <div className="landing-halo halo-two" />
      <header className="landing-header container">
        <a href="#/" className="brand-link">
          <Logo light />
        </a>
        <div className="landing-header-actions">
          <a className="header-text-link" href="#features">
            Funktionen
          </a>
          <a className="button button-outline-light" href="#/dashboard">
            App öffnen <Icon name="arrowRight" size={17} />
          </a>
        </div>
      </header>
      <main>
        <div className="hero container">
          <div className="hero-copy">
            <span className="hero-eyebrow">
              <Icon name="spark" size={15} /> FINANZEN EINFACH GEMACHT
            </span>
            <h1>
              Dein Geld.
              <br />
              <span>Dein Überblick.</span>
            </h1>
            <p>
              Mehr Kontrolle über deine Finanzen, weniger Stress am Monatsende.
              Plane dein Budget, erfasse Ausgaben und finde heraus, wo dein Geld
              bleibt.
            </p>
            <div className="hero-actions">
              <a className="button button-hero" href="#/dashboard">
                Jetzt Budget planen <Icon name="arrowRight" size={19} />
              </a>
              <a className="hero-secondary" href="#features">
                Funktionen entdecken <span>↗</span>
              </a>
            </div>
            <div className="hero-reassurance">
              <span>
                <Icon name="check" size={16} /> Kostenlos
              </span>
              <span>
                <Icon name="check" size={16} /> Ohne Anmeldung
              </span>
              <span>
                <Icon name="check" size={16} /> Lokal gespeichert
              </span>
            </div>
          </div>
          <div className="hero-preview">
            <div className="preview-glow" />
            <div className="preview-card">
              <div className="preview-top">
                <Logo />
                <span className="preview-pill">DEMO</span>
              </div>
              <div className="preview-sub">Dein Finanzüberblick</div>
              <div className="preview-balance">
                1.230,00 € <span>Monatseinnahmen</span>
              </div>
              <div className="preview-cards">
                <div>
                  <span>Ausgaben</span>
                  <strong>−828,19 €</strong>
                </div>
                <div>
                  <span>Übrig</span>
                  <strong className="preview-green">401,81 €</strong>
                </div>
              </div>
              <div className="preview-section-title">
                Dein Monatsbudget <span>69%</span>
              </div>
              <div className="preview-progress">
                <span />
              </div>
              <div className="preview-items">
                <span>
                  <i className="preview-mini-icon purple">⌂</i> Wohnen
                </span>
                <strong>520,00 €</strong>
              </div>
              <div className="preview-items">
                <span>
                  <i className="preview-mini-icon orange">◉</i> Lebensmittel
                </span>
                <strong>113,30 €</strong>
              </div>
              <div className="preview-items">
                <span>
                  <i className="preview-mini-icon blue">↗</i> Mobilität
                </span>
                <strong>58,00 €</strong>
              </div>
            </div>
            <div className="preview-floating">
              <span className="float-icon">
                <Icon name="trend" size={20} />
              </span>
              <div>
                <span>Du hast alles im Griff</span>
                <strong>Budget im Blick ✓</strong>
              </div>
            </div>
          </div>
        </div>
        <section className="features container" id="features">
          <div className="section-intro">
            <span className="eyebrow">ALLES AN EINEM ORT</span>
            <h2>
              Weniger rechnen.
              <br />
              Mehr durchblicken.
            </h2>
            <p>
              BudgetBuddy hilft dir, deine Finanzen im Studienalltag einfach zu
              organisieren.
            </p>
          </div>
          <div className="feature-grid">
            <article className="feature-card">
              <span className="feature-icon feature-mint">
                <Icon name="receipt" size={25} />
              </span>
              <h3>Ausgaben erfassen</h3>
              <p>
                Notiere Einnahmen und Ausgaben mit Datum und Kategorie. Alles
                bleibt übersichtlich.
              </p>
            </article>
            <article className="feature-card">
              <span className="feature-icon feature-purple">
                <Icon name="target" size={25} />
              </span>
              <h3>Budget festlegen</h3>
              <p>
                Definiere dein Monatsbudget und sieh sofort, wie viel noch übrig
                ist.
              </p>
            </article>
            <article className="feature-card">
              <span className="feature-icon feature-orange">
                <Icon name="chart" size={25} />
              </span>
              <h3>Finanzen verstehen</h3>
              <p>
                Diagramme und Kategorien zeigen dir, wofür du dein Geld
                ausgibst.
              </p>
            </article>
          </div>
        </section>
        <section className="landing-cta container">
          <div>
            <span className="eyebrow">STARTE JETZT</span>
            <h2>Bereit für deinen Finanzüberblick?</h2>
            <p>Teste BudgetBuddy direkt mit Beispieldaten. Kein Konto nötig.</p>
          </div>
          <a className="button button-hero" href="#/dashboard">
            Zur Anwendung <Icon name="arrowRight" size={19} />
          </a>
        </section>
      </main>
      <footer className="landing-footer container">
        <Logo light />
        <span>
          Ein Web-Programmierungsprojekt · Keine Bankanbindung · Keine
          Bankanbindung · Lokale Speicherung
        </span>
      </footer>
    </div>
  );
}
