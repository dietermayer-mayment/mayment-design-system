# CLAUDE.md – MayMent Design System

## Zweck
Gemeinsame CSS-Basis (Brand-Tokens + Utility-Klassen im Tailwind-Stil) für alle MayMent-Web-Apps und die geplante Homepage.
Stylesheet-Repo ohne Build und ohne Logos (nur Farben/Fonts/Abstände). Ab v1.6.0 kommen Bausteine (`mayment-components.css`) und ein
optionales kleines ES-Modul ohne Abhängigkeiten (`mayment-components.js`) dazu.
Das Repo ist **öffentlich** (Voraussetzung für die Auslieferung über `https://ds.mayment.de/`, früher jsDelivr, und für Submodule in privaten Repos).
Auslieferung: `ds.mayment.de` holt alle 5 min `main` und alle Tags aus diesem Repo (bis v1.5.0 nur die drei CSS-Dateien und `fonts/`; ab v1.6.0 müssen auch `mayment-components.css`, `mayment-components.js`, `referenz/` und `vorlagen/` mitkommen, ab v1.7.0 zusätzlich `mayment-format.js`, `mayment-tabelle.js`, `mayment-symbole.js`);
`/` = Stand `main` (5 min Cache), `/vX.Y.Z/` = Tag (1 Jahr, immutable).

## Wer nutzt es
- **Öffentliche Web-Apps** binden das Design System über `https://ds.mayment.de/` ein: teils mit Stand `main`, teils fest auf
  eine Version (`/vX.Y.Z/`).
- **Interne Apps** nutzen es als Git-Submodul oder als lokale Kopie.
- Die vollständige Liste mit Versionen steht nur in der internen Dokumentation (nicht in diesem öffentlichen Repo).

Folge: Jede Änderung auf `main` wirkt **sofort** in den `main`-Apps (nach ca. 5 min Abholung + 5 min Cache). **Das ist so gewollt** (Entscheidung Dieter Mayer, 15.11.2026): Design-Änderungen sollen ohne Einzelfreigabe direkt in diesen Apps ankommen. Deshalb gilt: Breaking Changes vermeiden, vor dem Push auf `main` die Auswirkung auf die `@main`-Apps bedenken.

Plain CSS (Custom Properties) plus ab v1.6.0 ein optionales ES-Modul ohne Abhängigkeiten; kein package.json, kein Build, keine CI.
Nur plain CSS (Custom Properties), kein package.json, kein Node, keine Tests, kein Linter, keine CI.
```
mayment-tokens.css   :root-Variablen (v2: Ozeanblau/Messing/Betongrau, Status mit -bg, Schriftgrößen, Radien, Fase, Fokus);
                     alte v1-Namen als Alias bis v3.0.0 (Zuordnung in MIGRATION-v2.md)
mayment-base.css     Reset/Base, Utility-Klassen, Animationen, Hover/Group-Hover,
                     @media print (no-print/print-only), danach Responsive-Blöcke sm/md/lg
mayment-fonts.css    @font-face für die selbst gehosteten Schriften (relative Pfade auf fonts/)
fonts/<familie>/     woff2-Dateien + OFL.txt je Schriftfamilie (v2: archivo variabel, libre-franklin 400/600/400i)
icons/               Symbolkatalog mayment-icons.json, svg/ (Lucide, ISC), Sprite mayment-icons.svg – nur per
                     werkzeug/symbole-bauen.mjs erzeugen, nie von Hand
mayment-icons.js     Sprite-Lader (CORS, einmal einfügen), icon()
demo/index.html      Demoseite (wird unter /vX.Y.Z/ ausgeliefert)
referenz/rahmen.html Kopf/Fuß intern und Kunde, Schaltflächen
pruefung/symbole.test.mjs, pruefung/kontrast.mjs  Symbol- und Kontrastprüfung
MIGRATION-v2.md      Umstellung v1 → v2 (Token-Liste alt → neu)
mayment-components.css  Bausteine mit Präfix mm-, ohne Layer, vor base laden (App-Leiste, Menü, Verwaltung, Reiter, Feldzeile,
                     Speicherleiste, Gegenüberstellung, Suche, Marken)
mayment-components.js   optionale Helfer (ES-Modul, keine Abhängigkeiten, data-Attribute, Ereignis-Delegation)
referenz/index.html  Referenzseite aller Bausteine, nur erfundene Inhalte
referenz/anmeldung.html  Referenz der Anmeldeseite (mm-login)
vorlagen/anmeldung.html  eigenständige Anmeldeseite ohne JS/externe Dateien mit Platzhaltern (für vorgeschaltete Anmelde-Dienste)
mayment-format.js    Formatierer (ab v1.7.0): Datum, Zeitpunkt, Betrag, Zahl, CSV; immer Europe/Berlin, de-DE
mayment-tabelle.js   Tabellen-Logik (ab v1.7.0): reine Funktionen ohne DOM (suchen, filtern, sortieren, aufklappen, Ansicht, CSV)
mayment-symbole.js   Symbole als Text-Modul (ab v2.0.0 aus icons/ gebaut), SVG in currentColor, statt Emojis
referenz/tabelle.html + tabelle-beispiel.js  Referenz mm-table mit Beispiel-Hülle in Vanilla-JS
vorlagen/fehler.html eigenständige Fehlerseite (ab v1.7.0)
pruefung/module.test.mjs  Prüfung der reinen Module mit Node (ohne Abhängigkeiten)
README.md            Einbindung, Farb-/Font-Tabellen, Klassenbeispiele, Liste der Apps
```
- `mayment-base.css` setzt `mayment-tokens.css` voraus (Reihenfolge: tokens, base, App-CSS).
- Fonts (Poppins, Open Sans, Lato, Montserrat) werden ab v1.4.0 **selbst gehostet** mitgeliefert: `mayment-fonts.css` + `fonts/<familie>/` (woff2, latin/latin-ext, OFL.txt). Kein Google Fonts (DSGVO).
- Breakpoints: sm 640px, md 768px, lg 1024px (nur als Kommentar in tokens; CSS-Variablen gehen in `@media` nicht).

## Befehle
Es gibt nichts zu installieren oder zu bauen. Prüfen = eine Test-HTML-Seite mit beiden Dateien im Browser öffnen,
oder in einer nutzenden App gegentesten (z. B. Submodul auf den neuen Commit setzen bzw. die `main`-Apps ansehen).

## Versionierung / Release
- SemVer über **Git-Tags** `vX.Y.Z` auf `main` (bisher v1.1.0 … v1.3.2; Tags mit Nachricht, z. B. `git tag -a v1.3.3 -m "..."`).
- Die Versionsnummer steht sonst nur im Header-Kommentar von `mayment-base.css` (Einbindungsbeispiel `ds.mayment.de/vX.Y.Z/`) – beim Release mit anpassen.
- Commit-Stil: `feat: ... , bump to vX.Y.Z` / `fix: ...`.
- „Veröffentlichen" = Commit + Tag auf GitHub pushen; `ds.mayment.de` liefert dann `/vX.Y.Z/` bzw. `main` aus (jsDelivr technisch weiter, aber nicht mehr empfohlen). Kein npm-Paket.
- Consumer aktualisieren ist Sache der jeweiligen App (Submodul-Pointer, Kopie, Versionspfad).

## Konventionen & Stolperfallen
- **Kaskadenregel:** Alle `@media`-Breakpoint-Blöcke (sm:, md:, lg:) stehen am **Ende** von `mayment-base.css`, nach allen Base-Utilities –
  sonst überschreiben z. B. `.lg:flex` die Basisklasse `.hidden` nicht (war Fix v1.2.0). Neue Responsive-Utilities in den passenden Endblock.
- Klassennamen mit Doppelpunkt sind im CSS escaped (`.md\:grid-cols-3`).
- Brand-Werte nur in `mayment-tokens.css` ändern; Utilities referenzieren `var(--…)`.
- Nur **additive** Änderungen in Minor/Patch; Umbenennen/Entfernen von Klassen oder Tokens bricht `@main`-Consumer.
- README-Tabelle „Projekt-Apps“ nennt nur die öffentlich erreichbaren Apps; interne Projekte nicht namentlich ins öffentliche README.
- **Module ab v1.7.0** (`mayment-format.js`, `mayment-tabelle.js`, `mayment-symbole.js`): ohne DOM, ohne Abhängigkeiten, nur relative Importe
  untereinander. Vor jedem Push `node pruefung/module.test.mjs` grün, zusätzlich mit `TZ=America/New_York` und `TZ=Asia/Tokyo`;
  ab v2.0.0 zusätzlich `node pruefung/symbole.test.mjs` und `node pruefung/kontrast.mjs`.
  Gefährliche Knöpfe außerhalb des Bestätigen-Dialogs nur rot umrandet; Symbole nur aus `mayment-symbole.js`, keine Emojis.
- **Bausteine:** neue Klassen nur mit Präfix `mm-`, ohne Cascade-Layer (sonst gewinnen Resets ohne Layer), Einbindung vor `mayment-base.css`;
  Selektoren flach halten (eine Klasse), damit Utilities und App-CSS sie überschreiben können. Das Script bleibt ohne
  Abhängigkeiten und ohne Build; Speichern, Protokoll, Assistent und Rechteprüfung gehören in die App, nicht ins DS.
  Referenzseite und Beispiele nur mit erfundenen Inhalten (z. B. „Musterfirma GmbH“). Prüfen: `python3 -m http.server` im Repo,
  dann `referenz/index.html` im Browser (Desktop und Smartphone, Tastatur, Konsole ohne Fehler).
- Umgebungsvariablen/Secrets: keine im Projekt; Repo ist öffentlich, also niemals Zugangsdaten oder interne Infos committen.

## Anforderungen & Dokumentation
Anforderungen und die interne Dokumentation (Steckbrief, Einbindungen, Technik & Betrieb, Änderungsprotokoll) liegen in der
internen Dokumentenablage von MayMent, nicht in diesem öffentlichen Repo. Für Entwickler nur lesbar.
## Rollen & Zusammenarbeit

- Anforderungen kommen von der **MayMent IT-Strategie** und liegen in der internen Dokumentenablage (nur lesbar für Entwickler).
- Ein **Entwicklungsleiter** koordiniert alle MayMent-Projekte; dieser **Projekt-Entwickler** setzt in diesem Repo um.
- Änderungen auf `main` wirken sofort in mehreren Apps: vorher mit dem Entwicklungsleiter abstimmen, wenn sie mehr als additiv sind.
- Widersprüche zwischen Code und Doku nicht selbst in der Doku beheben, sondern melden.
- **Dieses Repo ist öffentlich:** keine internen Hostnamen, Adressen, Zugangsdaten oder vertraulichen Inhalte einchecken.
- **Fehler sammeln:** Eigene Fehler ehrlich und zeitnah im zentralen Fehlerlog der Entwicklungsleitung eintragen (internes Repo, siehe Entwicklungsleiter). Keine Interna in diesem öffentlichen Repo.
