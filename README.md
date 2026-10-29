# BudgetBuddy – digitaler Budget- und Ausgabenplaner

Eine kleine Single-Page-Webanwendung mit React, JavaScript, HTML und CSS, entwickelt als Studienprojekt im Modul **Web-Programmierung**.

## 1. Voraussetzungen

- [Node.js](https://nodejs.org/) installiert (laut Vorlesung mindestens Version 24)
- Visual Studio Code
- Terminal (in VS Code: **Terminal → Neues Terminal**)

Prüfen: `node -v` und `npm -v`.

## 2. Starten

Den Ordner `BudgetBuddy` in Visual Studio Code öffnen und im Terminal ausführen:

```bash
npm install
npm run dev
```

Anschließend die im Terminal angezeigte lokale Adresse öffnen (normalerweise `http://localhost:5173/`).

## 3. Build testen (wichtig für Prüfung)

```bash
npm run build
```

Der Befehl erzeugt die für die Bereitstellung benötigten Dateien im Ordner `dist/`.

## 4. Funktionen

- Landingpage mit Erklärung der Anwendung
- Dashboard: Einnahmen, Ausgaben, Saldo, Restbudget
- Buchungen (Einnahmen und Ausgaben) hinzufügen, bearbeiten und löschen
- Suche, Kategorien- und Typfilter für Buchungen
- Monat auswählen
- Monatsbudget bearbeiten und speichern
- Kategorien-Diagramm und Balkendiagramm der letzten sechs Monate
- Eingabevalidierung und responsive Darstellung für Mobilgeräte
- Lokales Speichern aller Änderungen mit `localStorage` (keine Datenbank / keine Registrierung)
- Beispieldaten per Schaltfläche in der linken Navigation zurücksetzen

**Wichtig:** Beim ersten Aufruf sind erfundene Demo-Buchungen geladen. Diese sind keine echten Kontodaten. Sämtliche Einträge liegen **nur in diesem Browser und auf diesem Gerät**. Browserdaten löschen bedeutet: lokale Daten gehen verloren. Es gibt keine Synchronisierung oder Bankanbindung.

## 5. Projektstruktur

```text
BudgetBuddy/
├── index.html                   HTML-Einstiegspunkt
├── package.json                 npm-Pakete und Skripte
├── vite.config.js               Entwicklungsserver
├── public/favicon.svg           App-Symbol
├── src/
│   ├── main.jsx                 React-Startpunkt
│   ├── App.jsx                  Routing, Seiten, State und Transaktionen
│   ├── data.js                  Kategorien, Beispieldaten und Formatierung
│   ├── styles.css               Design + Responsiveness
│   ├── hooks/
│   │   └── useLocalStorage.js   Speichern im Browser
│   └── components/
│       ├── Icon.jsx             Wiederverwendbare Symbole
│       ├── TransactionForm.jsx  Dialog mit Validierung
│       ├── Transactions.jsx     Listen und Filter
│       └── Charts.jsx           Diagramme und Fortschrittsanzeigen
└── README.md
```

## 6. Code bei der Präsentation erklären

1. **`App.jsx`**: Hash-Navigation (`#/dashboard`, `#/transactions`, `#/budget`), `useState`, Datenfluss und React-Komponenten.
2. **`TransactionForm.jsx`**: Kontrollierte Formfelder (`value`/`onChange`), `onSubmit` und Validierung.
3. **`Transactions.jsx`**: Filtern und Rendern der Liste (`filter`, `map`).
4. **`Charts.jsx` / `useLocalStorage.js`**: Budgetberechnung, Kategorien-Diagramm, lokales Speichern (`localStorage`).

Jedes Gruppenmitglied sollte den gesamten Datenfluss grundlegend verstehen und die eigene Komponente im Code erklären können.

## 7. Zusammenarbeit mit Git

```bash
git init
git add .
git commit -m "BudgetBuddy: erste funktionierende Version"
```

Anschließend ein gemeinsames Repository auf GitHub erstellen und den dort angezeigten Befehlen zum Verbinden folgen. Den Ordner `node_modules/` **nicht** committen (siehe `.gitignore`).
