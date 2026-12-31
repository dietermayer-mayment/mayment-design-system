# MayMent Design System

Gemeinsame CSS-Basis für alle MayMent Web-Apps und die Homepage.

> **v2.0.0 (Formensprache „Typenschild Ozean“):** neue Farben, Schriften und Symbole, heller App-Rahmen, keine Schatten.
> Alte Token-Namen bleiben als Alias. Umstellung: [`MIGRATION-v2.md`](MIGRATION-v2.md). Demo: `demo/index.html`.

## Dateien

| Datei | Inhalt |
|---|---|
| `mayment-tokens.css` | Farben, Schriften, Größen, Abstände, Radien, Fase, Fokus (hier anpassen); alte v1-Namen als Alias |
| `mayment-base.css` | Reset und Grundstile (in `@layer base`), Utility-Klassen, Animationen, Print-Styles |
| `mayment-fonts.css` | `@font-face`-Regeln für die selbst gehosteten Schriften |
| `fonts/` | Schriftdateien (woff2) und Lizenztexte, je Familie ein Unterordner |
| `mayment-components.css` | Bausteine mit Präfix `mm-`: App-Rahmen (Kopf, Fußzeile), Schaltflächen, Verwaltung, Tabelle, Meldungen |
| `mayment-components.js` | Kleine Helfer zu den Bausteinen als ES-Modul ohne Abhängigkeiten (optional) |
| `icons/mayment-icons.svg` | Sprite aller Symbole (`<symbol id="mm-<schluessel>">`), gebaut aus `icons/mayment-icons.json` und `icons/svg/` |
| `mayment-icons.js` | Lädt den Sprite einmal über CORS in die Seite (`<use href="#mm-…">` funktioniert dann domainübergreifend) |
| `mayment-symbole.js` | Dieselben Symbole als Text im ES-Modul (`symbol('bearbeiten')`), ohne Abruf |
| `mayment-format.js`, `mayment-tabelle.js` | Formatierer und Tabellen-Logik als ES-Module ohne Abhängigkeiten |
| `demo/index.html` | Demoseite: Farben, Schriften, Symbole, Schaltflächen, Meldungen |
| `referenz/` | Referenzseiten der Bausteine mit erfundenen Inhalten (`rahmen.html`, `index.html`, `tabelle.html`, `anmeldung.html`) |
| `vorlagen/` | Eigenständige Anmelde- und Fehlerseite ohne JS und ohne externe Dateien |
| `werkzeug/symbole-bauen.mjs` | Baut Sprite, Modul und Katalog aus dem Symbolkatalog |
| `pruefung/` | `module.test.mjs`, `symbole.test.mjs`, `kontrast.mjs` (mit `node` ausführen) |
| `LIZENZ-Lucide.txt` | Lizenz der Symbole (ISC) |

## Einbindung

### Option A — über ds.mayment.de (empfohlen)

MayMent liefert das Design System selbst unter `https://ds.mayment.de/` aus (ohne Dritt-CDN,
es werden keine Besucher-IPs an Dritte übertragen):

| Adresse | Inhalt | Cache |
|---|---|---|
| `https://ds.mayment.de/<datei>` | aktueller Stand von `main` | 5 Minuten |
| `https://ds.mayment.de/vX.Y.Z/<datei>` | fester Stand eines Release-Tags | 1 Jahr, unveränderlich |
| `https://ds.mayment.de/vX.Y.Z-rc.N/<datei>` | Vorab-Version zur Abnahme | kurz |

```html
<head>
  <link rel="stylesheet" href="https://ds.mayment.de/v2.0.0/mayment-fonts.css">
  <link rel="stylesheet" href="https://ds.mayment.de/v2.0.0/mayment-tokens.css">
  <link rel="stylesheet" href="https://ds.mayment.de/v2.0.0/mayment-components.css">  <!-- optional, vor base -->
  <link rel="stylesheet" href="https://ds.mayment.de/v2.0.0/mayment-base.css">
  <script type="module" src="https://ds.mayment.de/v2.0.0/mayment-icons.js"></script>  <!-- optional: Symbole -->
  <link rel="stylesheet" href="style.css">  <!-- App-eigene Styles immer zuletzt -->
</head>
```

Immer eine feste Version einbinden. Nicht über jsDelivr oder ein anderes fremdes CDN einbinden (Übertragung an Dritte).

### Option B — Submodul oder lokale Kopie

Tag auschecken (`git submodule add …` bzw. Dateien kopieren) und relativ einbinden. `fonts/` und, falls genutzt, `icons/`
neben den CSS-Dateien mitnehmen; die Pfade in `mayment-fonts.css` und `mayment-icons.js` sind relativ.

## Schriften

Die Schriften werden **selbst gehostet** und mitgeliefert (`mayment-fonts.css` + Ordner `fonts/`), woff2 in den Subsets
latin und latin-ext (latin-ext lädt der Browser nur bei Bedarf):

| Familie | Schnitte | Token |
|---|---|---|
| Archivo | variabel: Gewicht 100–900, Breite 62–125 % | `--font-heading` (Display, H1, H2, Labels mit `font-stretch: var(--font-heading-stretch)` = 112 %) |
| Libre Franklin | 400, 600, 400 kursiv | `--font-body` |

> **DSGVO-Hinweis:** Schriften **nicht** von Google Fonts laden (`fonts.googleapis.com`,
> `fonts.gstatic.com`). Dabei überträgt der Browser die IP-Adresse jedes Besuchers ohne
> Einwilligung an Google; das LG München hat das 2022 als Datenschutzverstoß gewertet
> (Az. 3 O 17493/20). Deshalb lokal in der App oder über `https://ds.mayment.de/` einbinden.

**Lizenz:** SIL Open Font License 1.1; die Lizenztexte liegen in `fonts/<familie>/OFL.txt` und müssen beim Kopieren
mitgenommen werden. Quelle: [Fontsource](https://fontsource.org) (`@fontsource-variable/archivo`, `@fontsource/libre-franklin`).
Poppins, Open Sans, Lato und Montserrat entfallen ab v2.0.0 (in v1.4.0/v1.5.0 weiter enthalten).

## Farben

| Token | Wert | Verwendung |
|---|---|---|
| `--color-primary` | `#1D414B` | Ozeanblau: Überschriften, Primär-Buttons, aktive Zustände |
| `--color-primary-deep` | `#16343C` | Hover Primär |
| `--color-accent` | `#E9C46A` | Messing: Hauptbutton, Messinglinie, aktiver Menüpunkt |
| `--color-surface` | `#E4E7E1` | Betongrau: Flächen, Fußzeile |
| `--color-ink` | `#1F2A2E` | Tinte: Fließtext |
| `--color-muted` | `#4F5D61` | Grau: Labels, Nebentexte |
| `--color-line` / `--color-line-fine` | `#C9D1CF` / `#D5DBD7` | Rahmen, Trennlinien |
| `--color-danger` / `-bg` | `#B91C1C` / `#FDECEC` | Fehler (Text/Symbol/Rand bzw. Hinterlegung) |
| `--color-success` / `-bg` | `#046C4E` / `#E3F4EE` | Erfolg |
| `--color-warning` / `-bg` | `#92400E` / `#FDF1DC` | Warnung |
| `--color-brand-navy` / `--color-brand-cream` | `#1D3557` / `#FDF6EF` | nur Logo und App-Marken |

Alle Text-Paare erreichen mindestens 4,5:1 (`node pruefung/kontrast.mjs`). Keine Verläufe, keine Schatten.

## Symbole

90 Liniensymbole (Lucide, ISC) mit deutschen Schlüsseln aus dem MayMent-Symbolkatalog (`icons/mayment-icons.json`).

```html
<script type="module" src="https://ds.mayment.de/v2.0.0/mayment-icons.js"></script>
<svg class="mm-icon mm-icon--20" aria-hidden="true"><use href="#mm-bearbeiten"/></svg>
```

```js
import { symbol } from 'https://ds.mayment.de/v2.0.0/mayment-symbole.js';
knopf.innerHTML = symbol('loeschen') + 'Löschen';
```

Größen: `mm-icon` (1em), `mm-icon--16/20/24/32`. Farbe aus dem Text (`currentColor`). Ohne JavaScript liefert die App
`icons/mayment-icons.svg` aus ihrer festen Version selbst aus und verweist mit `<use href="/pfad/mayment-icons.svg#mm-…">`.
Ein neues Symbol: Katalog ergänzen, `node werkzeug/symbole-bauen.mjs <katalogordner>`, `node pruefung/symbole.test.mjs`.
Schlüssel werden nie umbenannt oder entfernt (nur in einer Hauptversion).

## Wichtige Klassen

### Layout
```html
<div class="container">          <!-- max-width: 1200px, zentriert -->
<div class="flex items-center gap-4">
<div class="grid md:grid-cols-3 gap-6">
```

### Farben & Hintergrund
```html
<div class="bg-primary text-white">
<div class="bg-surface text-primary">
<span class="text-muted">
```

### Typografie
```html
<h1 class="font-heading font-extrabold text-4xl">
<p class="text-ink leading-relaxed">
<span class="font-heading uppercase tracking-wider text-muted">
```

### Karten
```html
<div class="bg-white rounded-lg border border-line p-6">
<header class="border-b-2 border-accent">
```

### Buttons
```html
<a class="mm-btn mm-btn--haupt" href="…">Termin buchen</a>   <!-- genau einer je Ansicht -->
<button class="mm-btn mm-btn--primaer">Speichern</button>
<button class="mm-btn mm-btn--sekundaer">Abbrechen</button>
<button class="mm-btn mm-btn--gefahr">Löschen</button>     <!-- voll rot nur im Bestätigen-Dialog -->
```

### Print
```html
<div class="no-print">   <!-- wird beim Drucken ausgeblendet -->
<div class="print-only"> <!-- wird nur beim Drucken angezeigt -->
```

## Bausteine (ab v1.6.0)

Gemeinsame Bausteine für den Rahmen jeder App und für die Verwaltung (Einstellungen). Sie sind **rein zusätzlich**:
alle Klassen beginnen mit `mm-`. Apps, die die Datei nicht einbinden, ändern sich nicht. Die Datei liegt bewusst ohne
Cascade-Layer (sonst hebeln Resets ohne Layer, etwa ein Tailwind-v3-Preflight, die Bausteine aus) und wird **vor** `mayment-base.css`
geladen: Bei gleicher Spezifität gewinnen so DS-Utilities und App-CSS gegen die Bausteine.

```html
<link rel="stylesheet" href="https://ds.mayment.de/v2.0.0/mayment-tokens.css">
<link rel="stylesheet" href="https://ds.mayment.de/v2.0.0/mayment-components.css">   <!-- vor base -->
<link rel="stylesheet" href="https://ds.mayment.de/v2.0.0/mayment-base.css">
<script type="module" src="https://ds.mayment.de/v2.0.0/mayment-components.js"></script> <!-- optional -->
```

| Baustein | Klassen / Attribute | Helfer im Script |
|---|---|---|
| App-Leiste (Kopf) | `.mm-appbar` hell mit Messinglinie: `__brand` (`__zeichen` 40px, `__markentext` mit `__name` und `__firma`), `__nav` (Symbol + Text, aktiv Messing), optional `.mm-search`, `__aktionen` (intern: Verwaltung, Benutzermenü); Kunden-Apps `.mm-appbar--kunde` mit `.mm-btn--haupt` statt Benutzermenü; `[data-mm-appbar-umschalter]`. Muster: `referenz/rahmen.html` | Fachmenü auf dem Smartphone ein- und ausklappen |
| Klapp- und Benutzermenü | `.mm-menu`, `.mm-menu__liste`, `.mm-menu__eintrag`; Knopf mit `data-mm-menu aria-controls` | Öffnen, Pfeiltasten, Escape, Klick außerhalb |
| Verwaltung | `.mm-admin` (Seitenleiste + Inhalt), `.mm-adminnav`, `.mm-navgruppe[data-gruppe]`, `.mm-uebersicht`, `.mm-gruppenkarte` | – |
| Gruppen | `data-gruppe="fachlich"`, `"stammdaten"`, `"technik"` (Farbmarke) | – |
| Nicht berechtigt | `data-mm-berechtigt="nein"` oder `.mm-nicht-berechtigt` blendet aus | – |
| Reiter | `.mm-tabs[role=tablist]`, `.mm-tab[role=tab][aria-controls]`; `data-mm-adresse="reiter"` | Umschalten, Pfeiltasten, Reiter in der Adresse |
| Feldzeile | `.mm-field` mit `__titel`, `__hilfe`, `__marken`, `__schluessel`, `__wert`, `__vorgabe`, `__fehler`; `.mm-eingabe` + `__einheit`; `.mm-schalter`; `.mm-field__anzeige` (nur Anzeige) | Änderung markieren, `data-mm-vorgabe` + `[data-mm-zuruecksetzen]`, `fehler(feld, text)` |
| Zugang | `.mm-zugang` mit `__eintrag` (Name des Eintrags in der Schlüsselablage, nie der Wert) und `__aktionen` (Ablage öffnen ↗ mit Adresse aus der App-Konfiguration, Verbindung testen) | `[data-mm-kopieren="#id"]` kopiert den Eintragsnamen |
| Speicherleiste | `.mm-savebar` in `[data-mm-formular]`, `[data-mm-anzahl]`, `[data-mm-verwerfen]`, `[data-mm-speichern]` | Zählt Änderungen, Verwerfen |
| Gegenüberstellung | `dialog.mm-dialog[data-mm-gegenueberstellung]` mit `[data-mm-vergleich]`, `[data-mm-bestaetigen]` | Tabelle alt → neu, dann Ereignis `mm:speichern` |
| Suche | `.mm-search` mit `input[data-mm-suche="<id eines JSON-Index>"]` | Treffer, Tastatur, Taste `/`, springt zum Feld (auch in verborgene Reiter) |
| Marken | `.mm-marke` + `--geaendert`, `--steuerlich`, `--pflicht`, `--server`, `--zugang` oder `[data-gruppe]` | – |
| Fußzeile | `.mm-footer` mit `__copy` (© Jahr Firma), `a.__version` (Symbol ⓘ + Versionszeile als Link auf „Version & Lizenzen“), `__links` (Datenschutz · Impressum); helle Fassung `--hell`; Anmeldeseiten `--ohne-version` (nur © · Datenschutz · Impressum); öffentliche Kundenseiten `--kunde` (kompakt im Stil der Homepage: `__oben` mit `__marke` (weißes Logo, `__leitspruch`) und `__kontakt` (Termin, E-Mail, Webseite), darunter `__unten` „© Jahr Firma · Impressum · Datenschutz · Version & Lizenzen“, alle gleich gewichtet, ohne Versionszeile); Pflichthinweise als `.mm-hinweiszeile` davor | – |
| Info-Symbol | `svg.mm-icon.mm-icon-info` (Linien-Symbol in `currentColor`, kein Emoji; Markup im Kommentar von `mayment-components.css`) | – |
| Anmeldeseite (Regel 12) | `.mm-login` mit `__mitte`, `__karte`, `__logo`, `__app`, `__zweck`, `__zustand[data-mm-zustand=abgemeldet\|wartet\|kein-zugang\|abgelaufen]`, `__form`, `__hinweis`; Knopf `.mm-btn-microsoft` (nach Microsoft-Vorgaben); Fußzeile `--ohne-version`. Eigenständige Vorlage ohne JS: `vorlagen/anmeldung.html`; Referenz `referenz/anmeldung.html` | – |
| Schaltflächen | `.mm-btn` (neutral), `--haupt` (Messing mit Fase), `--primaer`, `--sekundaer`, `--gefahr`, `--link` | – |
| Weiteres | `.mm-hinweis`, `.mm-schritte` (Assistent) | – |

**Aufgabenteilung:** Das Design System liefert Aussehen und kleine Helfer. Speichern, Protokoll, Assistent und die
Rechteprüfung bleiben Logik der App; `data-mm-berechtigt="nein"` blendet nur aus, entscheiden muss der Server.
Beim Speichern feuert das Formular `mm:speichern` mit `detail.aenderungen` (`schluessel`, `titel`, `alt`, `neu`,
`altAnzeige`, `neuAnzeige`); nach erfolgreichem Speichern ruft die App `formular(form).uebernehmen()` auf.

```js
import { formular, fehler, suche } from 'https://ds.mayment.de/v2.0.0/mayment-components.js';
form.addEventListener('mm:speichern', async ev => { /* speichern, Protokoll */ formular(form).uebernehmen(); });
```

Das Script startet von selbst und arbeitet über Ereignis-Delegation, also auch mit Inhalten, die später entstehen (z. B. React).
Mit `<html data-mm-manuell>` startet es nicht von selbst; dann `init()` aufrufen. Ohne Modul-Import steht es auch als
`window.MaymentBausteine` bereit. Alle Beispiele: `referenz/index.html`.

## Ab v1.7.0: Tabelle, Formate, Symbole, Meldungen

| Datei / Baustein | Inhalt |
|---|---|
| `mayment-format.js` | Formatierer (ES-Modul, ohne DOM): `datum`, `zeitpunkt` („09.12.2026, 14:05 Uhr“, mit `{ zone: true }` „(MEZ)“), `uhrzeit`, `betrag` („1.234,50 €“), `zahl` (mit `einheit`), `prozent`, `csvZahl` („1234,50“). Immer Europe/Berlin und de-DE, unabhängig vom Browser. Zeitpunkte mit Zone liefern; Werte ohne Zone gelten als UTC, reine Daten („JJJJ-MM-TT“) bleiben Kalendertage. |
| `mayment-tabelle.js` | Tabellen-Logik als reine Funktionen: `auswerten` (Suche + Filter + Sortierung), `sortierungUmschalten` (Umschalt-Klick für mehrere), `sortStatus` (aria-sort, Rang), `ansichtPruefen`/`vorgabeAnsicht` (gespeicherte Ansicht je Benutzer, Format `{ version: 1, spalten, filter, sortierung, suche }`), `aufklappenUmschalten`/`alleAufklappen`, `zaehler` („N von M“), `auswahlWerte`, `csv` (Semikolon, UTF-8 mit BOM, Zahlen mit Komma). Die Hülle (Vue, React, Blade) baut jede App selbst; Beispiel in Vanilla-JS: `referenz/tabelle-beispiel.js`. |
| `mm-table` | Aussehen: Werkzeugleiste (`__werkzeuge`, `__zaehler`), Kopf mit `.mm-table__sort` und `aria-sort`, Filterzeile, Zahlenspalten `.mm-table__zahl` (rechtsbündig, gleich breite Ziffern), aufklappbare Zeilen (`.mm-table__aufknopf[aria-expanded]` + `tr.mm-table__details`), Detailbereich in Abschnitten (`__abschnitt`, `__abschnittkopf`, `__abschnittstitel`), Posten-Karten (`.mm-posten`, `__karte`, `__symbol`, `__titel`, `__betrag`, `__chip`, `__vorschau`), Aktionen (`__aktionen` rechts im Abschnitt, Spalte `__aktionsspalte` mit dem nächsten Schritt und Menü „⋯“ `__mehr`), Zustände (`__zustand[data-mm-zustand=laden\|leer\|keine-treffer]`). Handy: Zeilen werden Karten (erste Datenspalte `__titel`, Beschriftung aus `data-label`), Knopf „Einzelheiten“ unter der Karte. |
| `mayment-symbole.js` | Symbole als Text (ab v2.0.0 aus dem Symbolkatalog gebaut, Schlüssel siehe „Symbole“). |
| `meldung()` | in `mayment-components.js`: Hinweis unten statt `alert()`. Erfolg verschwindet von selbst („Gespeichert.“), Fehler bleiben stehen, bis man sie schließt (`role=alert`). Fehler zu einem Feld gehören an das Feld (`fehler()`). |
| `bestaetigen()` | in `mayment-components.js`: `await bestaetigen({ titel, text, rueckgaengig, tat, gefahr })` → `true`/`false`. Titel als Frage, Klartext, Rückweg genannt, der Knopf nennt die Tat. Gefährliche Knöpfe sind sonst rot umrandet (`.mm-btn--gefahr`), voll rot nur im Dialog. |
| `zeilenklickErlaubt(ev)` | in `mayment-components.js`: Klicks aus Knöpfen, Feldern, Detailbereich oder Aktionen lösen keinen Zeilenklick aus. |
| `.mm-probelauf` | Gelbes Band oben „Probelauf: Es wird nichts geschrieben“, dazu `.mm-probelauf-marke` an Knöpfen. |
| `vorlagen/fehler.html` | Eigenständige Fehlerseite (403, 404, 419, 500, 503) ohne JS und ohne externe Dateien, mit Platzhaltern und Textvorschlägen; Fehlerkennung mit Uhrzeit, keine Version. |

Prüfung der Module: `node pruefung/module.test.mjs` (am besten zusätzlich mit `TZ=America/New_York`). Referenzen: `referenz/tabelle.html`.

## Projekt-Apps

Öffentlich erreichbare Apps, die das Design System nutzen:

| App | Repo | Einbindung |
|---|---|---|
| Reifegrad-Check Instandhaltung | `mayment-reifegrad-check-instandhaltung` | `ds.mayment.de/v1.5.0/` |
| Feedback-Tool | `mayment-customer-feedback` | `ds.mayment.de/v1.5.0/` |
| ECM (EU) 2019/779 Experte | `MayMent-ECM-EU-2019-779-Experte` | `ds.mayment.de/v1.2.0/` |

Dazu kommen interne Anwendungen (als Git-Submodul oder lokale Kopie eingebunden).
Alle Apps binden eine feste Version ein; ein neuer Tag ändert keine App, bis sie umgestellt wird.

## Brand-Werte anpassen

Nur `mayment-tokens.css` bearbeiten — alle Apps übernehmen die Änderung automatisch:

```css
:root {
    --color-primary: #1D414B;  /* ← hier anpassen */
}
```
