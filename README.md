# MayMent Design System

Gemeinsame CSS-Basis für alle MayMent Web-Apps und die Homepage.

## Dateien

| Datei | Inhalt |
|---|---|
| `mayment-tokens.css` | Brand-Farben, Fonts, Spacing-Skala (hier anpassen) |
| `mayment-base.css` | Reset, alle Utility-Klassen, Animationen, Print-Styles |
| `mayment-fonts.css` | `@font-face`-Regeln für die selbst gehosteten Schriften (ab v1.4.0) |
| `fonts/` | Schriftdateien (woff2) und Lizenztexte, je Familie ein Unterordner |
| `mayment-components.css` | Bausteine für App-Rahmen und Verwaltung, Präfix `mm-` (ab v1.6.0, optional) |
| `mayment-components.js` | Kleine Helfer zu den Bausteinen als ES-Modul ohne Abhängigkeiten (ab v1.6.0, optional) |
| `referenz/index.html` | Referenzseite aller Bausteine mit erfundenen Inhalten (dazu `referenz/anmeldung.html`) |
| `vorlagen/anmeldung.html` | Eigenständige Anmeldeseite ohne JS und ohne externe Dateien, mit Platzhaltern (ab v1.6.0) |
| `mayment-format.js`, `mayment-tabelle.js`, `mayment-symbole.js` | Formatierer, Tabellen-Logik und Linien-Symbole als ES-Module ohne Abhängigkeiten (ab v1.7.0) |
| `vorlagen/fehler.html` | Eigenständige Fehlerseite mit Platzhaltern (ab v1.7.0) |

## Einbindung

### Option A — über ds.mayment.de (empfohlen)

MayMent liefert das Design System selbst unter `https://ds.mayment.de/` aus (ohne Dritt-CDN,
es werden keine Besucher-IPs an Dritte übertragen):

| Adresse | Inhalt | Cache |
|---|---|---|
| `https://ds.mayment.de/<datei>` | aktueller Stand von `main` | 5 Minuten |
| `https://ds.mayment.de/vX.Y.Z/<datei>` | fester Stand eines Release-Tags | 1 Jahr, unveränderlich |

Verfügbar sind `mayment-tokens.css`, `mayment-base.css`, `mayment-fonts.css` und `fonts/`,
ab v1.6.0 zusätzlich `mayment-components.css`, `mayment-components.js` und `referenz/`.

```html
<head>
  <!-- Schriften (optional, alternativ lokal per @fontsource) -->
  <link rel="stylesheet" href="https://ds.mayment.de/mayment-fonts.css">

  <!-- MayMent Design System -->
  <link rel="stylesheet" href="https://ds.mayment.de/mayment-tokens.css">
  <link rel="stylesheet" href="https://ds.mayment.de/mayment-base.css">

  <!-- App-eigene Styles (immer zuletzt) -->
  <link rel="stylesheet" href="style.css">
</head>
```

Fest auf eine Version: `https://ds.mayment.de/v1.4.0/mayment-base.css` usw.
Die frühere Einbindung über jsDelivr (`cdn.jsdelivr.net/gh/dietermayer-mayment/mayment-design-system@…`)
funktioniert technisch weiter, wird aber nicht mehr empfohlen (Übertragung an Dritte).

### Option B — lokale Kopie

Dateien herunterladen und direkt im Projekt einbinden:
```html
<link rel="stylesheet" href="mayment-fonts.css">
<link rel="stylesheet" href="mayment-tokens.css">
<link rel="stylesheet" href="mayment-base.css">
```

## Schriften

Die Schriften werden **selbst gehostet** und mit dem Design System mitgeliefert
(`mayment-fonts.css` + Ordner `fonts/`). Enthalten sind nur die benötigten Schnitte,
jeweils als woff2 in den Subsets latin und latin-ext (latin-ext lädt der Browser nur bei Bedarf):

| Familie | Schnitte | Token |
|---|---|---|
| Poppins | 600, 700 | `--font-heading` |
| Open Sans | 400, 600 | `--font-body` |
| Lato | 400, 700 | `--font-data` |
| Montserrat | 700 | `--font-brand` |

**Einbindung:** `mayment-fonts.css` und den Ordner `fonts/` gemeinsam in die App kopieren
(oder per Build/Submodul einbinden) und `mayment-fonts.css` vor `mayment-tokens.css` laden.
Die Pfade in `mayment-fonts.css` sind relativ (`fonts/<familie>/…`), der Ordner `fonts/`
muss also neben der CSS-Datei liegen.

> **DSGVO-Hinweis:** Schriften **nicht** von Google Fonts laden (`fonts.googleapis.com`,
> `fonts.gstatic.com`). Dabei überträgt der Browser die IP-Adresse jedes Besuchers ohne
> Einwilligung an Google; das LG München hat das 2022 als Datenschutzverstoß gewertet
> (Az. 3 O 17493/20). Auch das Laden der Schriften über ein fremdes CDN ist eine Übertragung an
> Dritte – deshalb lokal in der App oder über `https://ds.mayment.de/` einbinden.

**Lizenz:** Alle vier Familien stehen unter der SIL Open Font License 1.1; die Lizenztexte
liegen in `fonts/<familie>/OFL.txt` und müssen beim Kopieren mitgenommen werden.
Quelle der Dateien: [Fontsource](https://fontsource.org) (`@fontsource/<familie>`).

## Farben

| Token | Wert | Verwendung |
|---|---|---|
| `--color-primary` | `#1D3557` | Hauptfarbe, Überschriften, Hintergründe |
| `--color-secondary` | `#457B9D` | Akzente, Labels, Sekundärtext |
| `--color-accent` | `#E9C46A` | Buttons, Highlights, CTAs |
| `--color-light` | `#F8FAFC` | Helle Hintergründe |
| `--color-success` | `#10B981` | Erfolgsmeldungen |
| `--color-danger` | `#EF4444` | Fehlermeldungen |
| `--color-warning` | `#F59E0B` | Warnungen |

## Typografie

| Token | Font | Verwendung |
|---|---|---|
| `--font-heading` | Poppins | Alle Überschriften |
| `--font-body` | Open Sans | Fließtext |
| `--font-brand` | Montserrat | Logo, Branding |
| `--font-data` | Lato | Zahlen, Tabellen |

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
<div class="bg-gradient-primary text-white">
<span class="text-accent font-bold">
```

### Typografie
```html
<h1 class="text-4xl font-bold text-primary">
<p class="text-slate-500 leading-relaxed">
<span class="uppercase tracking-widest text-sm">
```

### Karten
```html
<div class="bg-white rounded-xl shadow-lg p-6">
<div class="bg-white rounded-2xl shadow-xl p-8">
```

### Buttons
```html
<button class="bg-accent text-primary font-bold px-8 py-3 rounded-lg hover:scale-105 transition-all">
<button class="bg-primary text-white font-semibold px-6 py-3 rounded-lg hover:bg-secondary transition-colors">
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
<link rel="stylesheet" href="https://ds.mayment.de/v1.6.0/mayment-tokens.css">
<link rel="stylesheet" href="https://ds.mayment.de/v1.6.0/mayment-components.css">   <!-- vor base -->
<link rel="stylesheet" href="https://ds.mayment.de/v1.6.0/mayment-base.css">
<script type="module" src="https://ds.mayment.de/v1.6.0/mayment-components.js"></script> <!-- optional -->
```

| Baustein | Klassen / Attribute | Helfer im Script |
|---|---|---|
| App-Leiste | `.mm-appbar` mit `__brand`, `__nav` (Fachmenü), `__aktionen`; `[data-mm-appbar-umschalter]` | Fachmenü auf dem Smartphone ein- und ausklappen |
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
| Weiteres | `.mm-btn` (`--primaer`, `--link`), `.mm-hinweis`, `.mm-schritte` (Assistent) | – |

**Aufgabenteilung:** Das Design System liefert Aussehen und kleine Helfer. Speichern, Protokoll, Assistent und die
Rechteprüfung bleiben Logik der App; `data-mm-berechtigt="nein"` blendet nur aus, entscheiden muss der Server.
Beim Speichern feuert das Formular `mm:speichern` mit `detail.aenderungen` (`schluessel`, `titel`, `alt`, `neu`,
`altAnzeige`, `neuAnzeige`); nach erfolgreichem Speichern ruft die App `formular(form).uebernehmen()` auf.

```js
import { formular, fehler, suche } from 'https://ds.mayment.de/v1.6.0/mayment-components.js';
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
| `mayment-symbole.js` | Linien-Symbole statt Emojis (`symbol('auge')`, gleiche Größe 1em und Strichstärke 2, `currentColor`): info, mehr, beleg, auge, qr, haken, schliessen, stift, papierkorb, pfeil-rechts, download, warnung, kalender, suche, zahnrad, person, menue, schloss. |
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
| Reifegrad-Check Instandhaltung | `mayment-reifegrad-check-instandhaltung` | `ds.mayment.de` (main) |
| Feedback-Tool | `mayment-customer-feedback` | `ds.mayment.de` (main) |
| ECM (EU) 2019/779 Experte | `MayMent-ECM-EU-2019-779-Experte` | `ds.mayment.de/v1.2.0/` |

Dazu kommen interne Anwendungen (als Git-Submodul oder lokale Kopie eingebunden).
Apps auf dem Stand `main` erhalten jede Änderung auf `main` nach wenigen Minuten, daher sind Änderungen dort nur additiv.

## Brand-Werte anpassen

Nur `mayment-tokens.css` bearbeiten — alle Apps übernehmen die Änderung automatisch:

```css
:root {
    --color-primary: #1D3557;  /* ← hier anpassen */
}
```
