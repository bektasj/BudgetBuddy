# BudgetBuddy – digitaler Budget- und Ausgabenplaner

**Studienprojekt im Modul Web-Programmierung (DHBW)**  
**Technologien:** React · JavaScript · HTML · CSS · Vite · Node.js · Express · SQLite

BudgetBuddy ist eine responsive Single-Page-Webanwendung zur Verwaltung persönlicher Einnahmen, Ausgaben und Monatsbudgets. Sie bietet eine Finanzübersicht mit Diagrammen, eine Buchungsverwaltung, CSV-Import und -Export sowie einen Währungsrechner mit externer API. Buchungen und Monatsbudgets werden über ein lokales Node.js-Backend in einer SQLite-Datenbank gespeichert.

> **Hinweis:** BudgetBuddy ist ein Studienprojekt und keine produktive Banking-Anwendung. Es besteht keine Verbindung zu Bankkonten; eine Benutzeranmeldung ist nicht vorgesehen. Die SQLite-Datenbank liegt lokal auf dem Rechner, auf dem das Backend läuft.

## 1. Voraussetzungen

- **Node.js ab Version 24** und npm (entwickelt und getestet mit Node.js 26 unter Windows)
- Aktueller Webbrowser, z. B. Microsoft Edge oder Chrome
- Optional: Visual Studio Code zur Bearbeitung des Quellcodes
- Internetverbindung für die Installation der npm-Pakete und die Wechselkurse der Frankfurter API

Versionen im Terminal überprüfen:

```powershell
node -v
npm -v
```

## 2. Installation und Start

Repository herunterladen (klonen oder als ZIP herunterladen und entpacken) und den **inneren Projektordner `BudgetBuddy` mit der `package.json`** in Visual Studio Code öffnen.

### Windows (PowerShell)

```powershell
npm.cmd install
npm.cmd run dev
```

### macOS / Linux

```bash
npm install
npm run dev
```

Mit `npm run dev` werden über **concurrently** gleichzeitig gestartet:

| Dienst | Standardadresse | Aufgabe |
| --- | --- | --- |
| React / Vite | `http://localhost:5173/` | Benutzeroberfläche |
| Node.js / Express | `http://localhost:3001/` | REST-API und SQLite-Zugriff |

Die angezeigte **Local**-Adresse im Terminal öffnen. Für die Buchungsverwaltung z. B. `http://localhost:5173/#/transactions` verwenden. Beide Prozesse laufen im selben Terminal; mit **Strg + C** werden sie beendet.

**Achtung:** Die Ports **5173** und **3001** sollten frei sein. Wenn bereits alte Server laufen, diese vor einem erneuten Start beenden. Weicht Vite auf Port 5174 aus, ist die tatsächliche Adresse im Terminal maßgeblich.

### Produktions-Build prüfen

```powershell
npm.cmd run build
```

Der Build erstellt das **Frontend** im Ordner `dist/`. Dieser Befehl wurde nach der SQLite-Integration erfolgreich getestet. Er startet **keinen** Backend-Server und ist kein vollständiger Test der Datenbankfunktion. Für die lokale Vorführung mit SQLite weiterhin `npm.cmd run dev` verwenden. Die Vite-Proxy-Konfiguration gilt für den Entwicklungsserver; eine produktive Bereitstellung von Frontend und Backend müsste separat konfiguriert werden.

## 3. Funktionsumfang

| Bereich | Funktionen |
| --- | --- |
| Startseite | Landingpage mit Vorstellung der Anwendung |
| Dashboard | Einnahmen, Ausgaben, Saldo, verfügbares Budget, Budgetwarnung, Kreis- und Verlaufsdiagramme |
| Buchungen | Einnahmen/Ausgaben erstellen, suchen, nach Typ/Kategorie filtern, bearbeiten und löschen |
| Beispieldaten | Bei leerer SQLite-Datenbank Demo-Buchungen über einen Button auf der Buchungsseite laden |
| CSV | Buchungen importieren und aktuell gefilterte Buchungen exportieren (Excel-kompatibel, Semikolon als Trennzeichen) |
| Budgetplanung | Monatliches Ausgabenlimit festlegen, Verbrauch und Kategorien anzeigen |
| Währungsrechner | EUR-Beträge mit Referenzkursen der Frankfurter API in USD, CHF, GBP oder TRY umrechnen |
| Validierung | Prüfung von Beschreibung, Geldbetrag, Datum und Kategorie sowie Fehlermeldungen |
| Responsive Design | Anpassung an Desktop- und Smartphone-Bildschirme |
| Speicherung | Buchungen und Monatsbudgets über Express in SQLite; Übernahme älterer Browserdaten möglich |

**Navigation:** Die Anwendung verwendet clientseitiges **Hash-Routing**: `#/` (Startseite), `#/dashboard`, `#/transactions`, `#/budget` und `#/converter`.

### Beispieldaten für eine frische Installation

Beim ersten Start wird eine lokale SQLite-Datenbank erstellt. Wenn noch keine Buchungen gespeichert sind, erscheint auf der Seite **Buchungen** im Bereich **SQLite-Datenbank** die Schaltfläche **„Beispieldaten laden (SQLite)“**. Nach einer Bestätigung werden Demo-Buchungen aus `demoTransactions()` eingefügt. So lassen sich Diagramme und Kennzahlen vorführen, ohne zunächst jede Buchung manuell anzulegen.

Die Schaltfläche wird bei bereits vorhandenen SQLite-Buchungen nicht angezeigt. Bestehende Buchungen werden nicht gelöscht. Für den aktuellen Monat wird nur dann ein Budget angelegt, wenn dafür noch kein SQLite-Budget existiert.

## 4. Technischer Aufbau

```text
Browser (React-Oberfläche)
          |
          | fetch('/api/...')
          v
Vite-Entwicklungsserver (Port 5173)
          |
          | /api-Proxy
          v
Express-Backend (Port 3001)
          |
          | SQL-Abfragen
          v
SQLite-Datei: server/data/budgetbuddy.sqlite

Währungsrechner: Browser -> Frankfurter API (Internet)
```

Das React-Frontend verwaltet die Anzeige und Benutzerinteraktionen. Die Hooks `useSqliteTransactions.js` und `useSqliteBudgets.js` kommunizieren mit der REST-API. Das Backend verarbeitet HTTP-Anfragen und speichert Daten in einer lokalen SQLite-Datenbank. Die Datenbank wird beim Start des Backends angelegt, falls sie noch nicht existiert.

### Datenmodell

**`transactions`**

- `id` – eindeutige Buchungs-ID (Text, Primärschlüssel)
- `title` – Beschreibung
- `amount_cents` – Betrag in Cent (Ganzzahl)
- `category` – Kategorie
- `date` – Datum (`YYYY-MM-DD`)
- `type` – `income` oder `expense`

**`budgets`**

- `month` – Monat (`YYYY-MM`, Primärschlüssel)
- `amount_cents` – Monatsbudget in Cent (Ganzzahl)

Beträge werden in der Datenbank als **ganze Centwerte** abgelegt, um Rundungsprobleme durch Fließkommazahlen zu verringern.

### Serverseitige Validierung

Neben der Eingabeprüfung im React-Formular validiert das Express-Backend eingehende Buchungen. Es prüft unter anderem Beschreibungslänge, Betrag, Nachkommastellen, den Buchungstyp, die dazu passende Kategorie sowie das tatsächliche Kalenderdatum (einschließlich Schaltjahren). Ungültige Anfragen werden mit einer passenden Fehlermeldung und dem HTTP-Status `400` abgewiesen. Die serverseitige Prüfung ist wichtig, weil API-Anfragen das Formular umgehen können.

### REST-Endpunkte

| Methode | Endpunkt | Zweck |
| --- | --- | --- |
| `GET` | `/api/health` | Status des Backends |
| `GET` | `/api/transactions` | Buchungen auslesen |
| `POST` | `/api/transactions` | Buchung anlegen |
| `PUT` | `/api/transactions/:id` | Buchung bearbeiten |
| `DELETE` | `/api/transactions/:id` | Buchung löschen |
| `GET` | `/api/budgets` | Monatsbudgets auslesen |
| `PUT` | `/api/budgets/:month` | Monatsbudget speichern/aktualisieren |

Beispiel: `http://localhost:3001/api/health` liefert bei laufendem Backend einen JSON-Status. Über den Vite-Proxy sind dieselben API-Pfade auch unter `http://localhost:5173/api/...` erreichbar.

## 5. Externe API: Währungsrechner

Die Komponente `src/components/CurrencyConverter.jsx` lädt Referenzwechselkurse über die **Frankfurter API**, z. B. über `https://api.frankfurter.dev/v2/rate/eur/usd`.

- Verwendet `fetch`, `async/await`, `useEffect` und `useState`.
- Zeigt den Kurs, das zugehörige **Kursdatum** und die berechnete Umrechnung an.
- Behandelt Ladezustände, ungültige Eingaben und Fehler bei API-Anfragen.
- Zeigt **Referenzkurse** an, keine sekundengenauen Bank- oder Handelskurse.

API-Dokumentation: https://frankfurter.dev/

## 6. CSV-Import und -Export

Der CSV-Export berücksichtigt die aktuell ausgewählten Such- und Filterkriterien. Die Datei ist für die Verwendung mit deutschsprachigen Tabellenprogrammen mit **Semikolon** getrennt und UTF-8-kodiert.

Erwartete CSV-Spalten in dieser Reihenfolge:

```text
Datum;Typ;Beschreibung;Kategorie;Betrag (EUR)
30.10.2026;Ausgabe;Wocheneinkauf;Lebensmittel;-25,50
30.10.2026;Einnahme;Nebenjob;Gehalt;250,00
```

Der Import prüft unter anderem Datumsformat, Buchungstyp, Kategorien und Beträge. Er akzeptiert höchstens **2.000 Buchungen je Datei** und Dateien bis **1 MB**. Bereits vorhandene identische Buchungen werden beim Import anhand ihrer Inhalte übersprungen. Übernommene Einträge werden in SQLite gespeichert.

## 7. Datenübernahme, Speicherung und Datenschutz

- **SQLite** ist die reguläre Datenquelle für Buchungen und Monatsbudgets.
- Ältere Einträge aus einer früheren `localStorage`-Version können über die Schaltflächen der Buchungs- bzw. Budgetseite nach SQLite kopiert werden.
- Vorhandene SQLite-Monatsbudgets haben Vorrang vor alten Browserwerten. Die vorherigen Browserdaten werden bei dieser Migration nicht automatisch gelöscht.
- Es gibt **keine automatische Synchronisierung** zwischen verschiedenen Rechnern. Jede lokale Backend-Installation besitzt ihre eigene Datenbank.
- Beim Klonen aus GitHub wird die bisherige persönliche SQLite-Datei nicht mitgeliefert. Auf einem neuen Rechner wird eine neue, zunächst leere Datenbank erzeugt. Bei Bedarf können über den Demo-Button Beispieldaten eingefügt werden.
- Der frühere **Demo-Reset** ist im SQLite-Modus derzeit absichtlich deaktiviert, damit Datenbankeinträge nicht versehentlich gelöscht werden.
- Es gibt keine Benutzerverwaltung und keine Bankanbindung. Das Backend ist für die lokale Studien-Demo vorgesehen, nicht für den ungeschützten Betrieb im öffentlichen Internet.

**Datensicherung:** Das Backend vor dem Kopieren der Datei `server/data/budgetbuddy.sqlite` beenden. Diese Datei enthält die lokalen Buchungen und Budgets. Die Datei gehört nicht ins Git-Repository; `server/data/` muss in `.gitignore` stehen.

## 8. Projektstruktur

```text
BudgetBuddy/
├── public/
│   └── favicon.svg
├── server/
│   ├── index.js                     Express-Endpunkte und SQLite-Abfragen
│   └── data/
│       └── budgetbuddy.sqlite       Lokale Datenbank (generiert, nicht committen)
├── src/
│   ├── components/
│   │   ├── Charts.jsx               Diagramme und Budgetfortschritt
│   │   ├── DatabasePreview.jsx      Vorschau/Verbindungstest für SQLite (falls enthalten)
│   │   ├── CurrencyConverter.jsx    Frankfurter-API und Umrechnung
│   │   ├── Icon.jsx                 Wiederverwendbare Icons
│   │   ├── TransactionForm.jsx      Eingabeformular und Validierung
│   │   └── Transactions.jsx         Buchungsübersicht, Filter, CSV
│   ├── hooks/
│   │   ├── useLocalStorage.js       Hook aus der ursprünglichen Browser-Version
│   │   ├── useSqliteTransactions.js Buchungs-CRUD und Datenübernahme
│   │   └── useSqliteBudgets.js      Budget-Speicherung und Datenübernahme
│   ├── App.jsx                      Seiten, Routing und Komponentenverknüpfung
│   ├── data.js                      Kategorien, Hilfsfunktionen und Demodaten
│   ├── main.jsx                     React-Einstiegspunkt
│   └── styles.css                   Layout und responsives Design
├── .gitignore
├── index.html
├── package.json                    Abhängigkeiten und npm-Skripte
├── package-lock.json               Fixierte Paketauflösung
├── vite.config.js                  Vite und API-Proxy
└── README.md
```

Der Ordner `node_modules/` wird durch `npm install` erzeugt; `dist/` durch `npm run build`. Beide gehören normalerweise nicht ins Repository.

## 9. Tests und Vorführung

Für eine kurze Demonstration im Modul Web-Programmierung:

1. Im Hauptordner `npm.cmd install` (bei erstmaliger Einrichtung) und `npm.cmd run dev` ausführen.
2. Die Startseite öffnen und anschließend zum Dashboard wechseln. Bei einer leeren Datenbank auf der Buchungsseite **„Beispieldaten laden (SQLite)“** nutzen, um eine aussagekräftige Demo vorzubereiten.
3. Eine Buchung hinzufügen, bearbeiten und löschen. Danach über `/api/transactions` prüfen, dass die Änderung auch im Backend sichtbar ist.
4. Buchungen suchen/filtern und als CSV exportieren; eine passende CSV-Datei importieren.
5. Monatsbudget auf der Budgetplanungsseite ändern und über `/api/budgets` die SQLite-Speicherung nachweisen.
6. Im Währungsrechner eine Zielwährung auswählen und den abgerufenen Kurs samt Kursdatum zeigen (Internetverbindung erforderlich).
7. Mobile Ansicht (z. B. 375 px) und Eingabevalidierung vorführen. Als Beispiel kann ein ungültiges Datum wie `2026-02-30` über die API gesendet werden: Das Backend muss die Anfrage mit HTTP `400` ablehnen.
8. `npm.cmd run build` erfolgreich ausführen.

**Stand der manuellen Tests:** Der gemeinsame Start mit `npm.cmd run dev`, die CRUD-Operationen, die SQLite-Anbindung, die API-Umrechnung, die Eingabevalidierung und der Frontend-Build wurden im Projektverlauf getestet. Eine unabhängige Neuinstallation auf einem anderen Rechner ist noch ausstehend.

## 10. Häufige Probleme

| Meldung / Symptom | Lösung |
| --- | --- |
| `ERR_CONNECTION_REFUSED` auf Port 5173 | Entwicklungsserver mit `npm.cmd run dev` starten und Terminal offen lassen. |
| `Port 5173 is in use` | Bereits laufende Vite-Instanz beenden; notfalls die im Terminal angezeigte alternative Adresse verwenden. |
| `EADDRINUSE` auf Port 3001 | Bereits gestartetes Backend beenden; nicht parallel ein zweites Backend starten. |
| `Cannot GET/POST/PUT ...` | Prüfen, ob der aktuelle Backend-Prozess läuft; nach Änderungen an `server/index.js` neu starten. |
| `Failed to resolve import ...` | Prüfen, ob die importierte Datei im angegebenen Ordner liegt und exakt so heißt. |
| Daten fehlen auf einem anderen PC | Die SQLite-Datei wird nicht über Git synchronisiert; dort entsteht zunächst eine leere Datenbank. |
| Wechselkurs wird nicht geladen | Internetverbindung und Erreichbarkeit der externen API prüfen. |

## 11. Zusammenarbeit und Hinweise zur Abgabe

Der Quellcode wird in einem privaten GitHub-Repository verwaltet. Bei der Zusammenarbeit Änderungen vorzugsweise in eigenen Branches entwickeln und vor der Zusammenführung testen. Ins Repository gehören **Quellcode, `package.json`, `package-lock.json`, README und die Backend-Dateien**, jedoch weder `node_modules/`, `dist/` noch lokale SQLite-Daten oder Zugangsdaten.

**Grenzen der aktuellen Version:** Lokale Nutzung ohne Benutzerkonten, keine Bankanbindung, keine Mehrbenutzer-Synchronisation, keine produktive Serverbereitstellung. Diese Punkte sind bewusst nicht Bestandteil des Studienprototyps.

---

*BudgetBuddy – Studienprojekt Web-Programmierung · Dokumentationsstand: November 2026*
