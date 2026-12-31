# Umstellung auf MayMent Design System v2.0.0

v2.0.0 ist eine Hauptversion. Farben, Schriften, Radien und Schatten ändern sich (Formensprache „Typenschild Ozean“).
Alle alten Token-Namen bleiben als **Alias** erhalten, damit keine Farbe still auf einen Browser-Standardwert zurückfällt.
Die Aliasse sind veraltet und entfallen in v3.0.0. Bitte beim Umstellen auf die neuen Namen wechseln.

## 1 Tokens alt → neu

### Farben

| alt (v1.x) | Wert alt | neu (v2.0.0) | Wert neu | Hinweis |
|---|---|---|---|---|
| `--color-primary` | `#1D3557` | `--color-primary` | `#1D414B` | gleicher Name, Ozeanblau statt Navy |
| `--color-secondary` | `#457B9D` | `--color-primary` | `#1D414B` | Mittelblau entfällt; Alias zeigt auf Ozeanblau. Wo es Hover war: `--color-primary-deep` |
| `--color-accent` | `#E9C46A` | `--color-accent` | `#E9C46A` | unverändert (Messing) |
| `--color-light` | `#F8FAFC` | `--color-surface` | `#E4E7E1` | Betongrau |
| `--color-white` | `#FFFFFF` | `--color-white` | `#FFFFFF` | unverändert |
| `--color-danger` | `#EF4444` | `--color-danger` | `#B91C1C` | dunkler, 4,5:1 als Text; Fläche: `--color-danger-bg` |
| `--color-success` | `#10B981` | `--color-success` | `#046C4E` | dito, `--color-success-bg` |
| `--color-warning` | `#F59E0B` | `--color-warning` | `#92400E` | dito, `--color-warning-bg` |
| `--color-slate-50` | `#F8FAFC` | `--color-surface` | `#E4E7E1` | |
| `--color-slate-100` | `#F1F5F9` | `--color-surface` | `#E4E7E1` | |
| `--color-slate-200` | `#E2E8F0` | `--color-line-fine` | `#D5DBD7` | feine Linie |
| `--color-slate-300` | `#CBD5E1` | `--color-line` | `#C9D1CF` | Rahmen |
| `--color-slate-400` | `#94A3B8` | `--color-muted` | `#4F5D61` | dunkler: alt erreichte als Text kein 4,5:1 |
| `--color-slate-500` | `#64748B` | `--color-muted` | `#4F5D61` | |
| `--color-slate-600` | `#475569` | `--color-muted` | `#4F5D61` | |
| `--color-slate-700` | `#334155` | `--color-ink` | `#1F2A2E` | |
| `--color-slate-800` | `#1E293B` | `--color-ink` | `#1F2A2E` | |

Neu ohne Vorgänger: `--color-primary-deep` (`#16343C`, Hover Primär), `--color-accent-deep` (`#D2B05F`, Hover Hauptbutton),
`--color-ink`, `--color-muted`, `--color-line`, `--color-line-fine`, `--color-surface`,
`--color-danger-bg`, `--color-success-bg`, `--color-warning-bg`,
`--color-brand-navy` (`#1D3557`) und `--color-brand-cream` (`#FDF6EF`) **nur** für Logo und App-Marken.

Wichtig: Wer eine Statusfarbe bisher als **Fläche mit weißer Schrift** nutzt (z. B. grünes Badge), bekommt jetzt den dunklen Ton;
das bleibt lesbar. Für helle Hinterlegungen die `-bg`-Tokens nehmen, Text dann in Tinte oder im dunklen Ton.

### Schriften

| alt | neu | Hinweis |
|---|---|---|
| `--font-heading` (Poppins) | `--font-heading` (Archivo) | gleicher Name; für Display, H1, H2 und Labels `font-stretch: var(--font-heading-stretch)` (112 %) |
| `--font-body` (Open Sans) | `--font-body` (Libre Franklin) | gleicher Name |
| `--font-data` (Lato) | `--font-body` | Alias |
| `--font-brand` (Montserrat) | `--font-heading` | Alias |

Die Schriftdateien von Poppins, Open Sans, Lato und Montserrat entfallen in v2.0.0 (in v1.4.0/v1.5.0 bleiben sie).
`mayment-fonts.css` lädt Archivo (variabel) und Libre Franklin 400/600/400 kursiv.

### Radien, Schatten, Fase

| alt | Wert alt | neu | Wert neu | Hinweis |
|---|---|---|---|---|
| `--radius-sm` | 6px | `--radius-sm` | 6px | Buttons, Inputs |
| `--radius-md` | 8px | `--radius-sm` | 6px | Alias |
| `--radius-lg` | 12px | `--radius-lg` | 12px | Karten, App-Rahmen |
| `--radius-xl` | 16px | `--radius-lg` | 12px | Alias |
| `--radius-full` | (nicht definiert) | `--radius-sm` | 6px | Alias; keine Pillen-Buttons mehr |
| – | – | `--radius-badge` | 4px | neu: Abschnittsnummer |
| `--shadow-sm/md/lg/xl` | Schatten | `none` | – | keine Schatten; Tiefe über Fläche und Linie |
| – | – | `--focus-ring` | Messing 45 % | einziger erlaubter `box-shadow` |
| – | – | `--fase-btn` / `--fase-plate` | 10px / 18px | Fase nur Hauptbutton bzw. Typenschild |
| – | – | `--line-brass` / `--line-fine` | 2px Messing / 1px Linie | Kopf unten, Fußzeile oben |

### Typografie-Größen (neu)

`--text-display` 58px · `--text-h1` 36px · `--text-h2` 32px · `--text-h3` 20px · `--text-lead` 19px · `--text-body` 16px ·
`--text-small` 14px · `--text-label` 12px · `--tracking-label` 0.14em · `--leading-body` 1.55 · `--leading-heading` 1.15.

Unverändert: `--spacing-*` (neu dazu `--spacing-10`), `--transition-*`.

## 2 Einbindung

```html
<link rel="stylesheet" href="https://ds.mayment.de/v2.0.0/mayment-fonts.css">
<link rel="stylesheet" href="https://ds.mayment.de/v2.0.0/mayment-tokens.css">
<link rel="stylesheet" href="https://ds.mayment.de/v2.0.0/mayment-base.css">
```

Als Submodul oder lokale Kopie: Tag `v2.0.0` (bzw. für die Abnahme `v2.0.0-rc.N`) auschecken; `fonts/` mitkopieren.

## 3 Was in Apps zu prüfen ist

- Feste Farbwerte im App-CSS (`#1D3557`, `#457B9D`, Slate-Töne, alte Statustöne) durch Tokens ersetzen.
- **Hilfsklassen `slate-*`:** Wer die Klassen aus `mayment-base.css` nutzt (z. B. `text-slate-500`, `bg-slate-50`), muss nichts tun;
  sie zeigen über die Aliase oben auf die v2-Töne. Nur Apps, die Tailwind selbst bauen, haben eigene Slate-Farben und ordnen
  sie im `@theme`-Block den v2-Tokens zu (z. B. `--color-slate-500: var(--color-muted);`).
- `box-shadow` entfernen, außer am Fokus (`--focus-ring`).
- Pillen (`border-radius: 9999px`) auf `--radius-sm` umstellen.
- Verläufe durch einfarbige Flächen ersetzen.
- Status immer mit Wort und Symbol, nie nur über Farbe.
- **Wer von v1.4.0 oder älter kommt:** Seit v1.5.0 liegen Reset und Element-Stile in `@layer base`. Regeln in einem Layer
  verlieren gegen jede Regel ohne Layer, egal wie spezifisch. CSS ohne Layer aus Frameworks, CMS-Themes oder der App selbst
  überstimmt deshalb jetzt auch den Reset. Beispiel: Eine Theme-Regel `.columns { margin-bottom: 1.75em }` setzt sich gegen
  `* { margin: 0 }` durch, unter dem Block entsteht zusätzlicher Abstand. Nach der Umstellung Abstände prüfen und
  unerwünschte Fremdregeln im App-CSS gezielt zurücksetzen.
- **Überschriften auf farbigen Flächen:** Die Basis färbt `h1`–`h6` Ozeanblau. Eine Überschrift erbt die Textfarbe ihres
  Behälters deshalb nicht mehr von selbst. Ohne eigene Farbe steht sie auf dunklen Flächen (z. B. `bg-primary`) Ozeanblau auf
  Ozeanblau und ist unsichtbar. Ab v2.0.0-rc.2 erben Überschriften in Behältern mit `text-white`, `text-accent`, `text-ink`
  oder `text-primary` die Farbe. Wer die Textfarbe über eigenes CSS setzt, gibt der Überschrift selbst eine Farbe
  (z. B. `class="text-white"`) oder setzt im App-CSS `color: inherit`. Nach der Umstellung alle dunklen Flächen ansehen.
- **Links:** Die Basis nimmt Links die Unterstreichung nicht weg. Karten oder Flächen, die als Ganzes ein Link sind,
  bekommen `no-underline` (ab v2.0.0-rc.2).
- **Klassennamen der App mit Präfix `mm-`:** Mit `mayment-components.css` sind u. a. `mm-btn`, `mm-field`, `mm-table`,
  `mm-footer`, `mm-icon` belegt. Gleichnamige eigene Klassen der App umbenennen (z. B. `app-feld`) oder auf die Bausteine umstellen.
- **App-Leiste mit vielen Menüpunkten:** Statt eigener Media-Queries den Umbruchpunkt per Modifier wählen:
  `mm-appbar--umbruch-lg` (unter 1024 px), `mm-appbar--umbruch-xl` (unter 1280 px), `mm-appbar--umbruch-2xl` (unter 1536 px), ab v2.0.0-rc.2.
- **Textlinks** sind ab v2.0.0-rc.2 Ozeanblau (`:where(a)`, Spezifität 0). Eigene Linkfarben der App gewinnen weiterhin.
- **`no-print`** setzt ab v2.0.0-rc.2 außerhalb des Drucks kein `display` mehr. Wer sich auf `display: block` verlassen hat, setzt es selbst.
- **Schriften prüfen:** `document.fonts.check('16px Archivo')` ohne Probetext meldet die Schriften fälschlich als nicht geladen,
  weil das Leerzeichen auch im latin-ext-Schnitt liegt, den eine deutschsprachige Seite meist nie lädt. Immer mit echtem Text prüfen,
  z. B. `document.fonts.check('16px Archivo', 'Prüfung')`, oder nach `await document.fonts.ready` die geladenen Einträge in
  `document.fonts` ansehen.
