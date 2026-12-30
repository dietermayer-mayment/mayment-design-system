// Prüft die Kontraste der Farbpaare aus mayment-tokens.css (WCAG AA, mindestens 4,5:1).
import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('../mayment-tokens.css', import.meta.url), 'utf8');
const t = {};
for (const [, n, v] of css.matchAll(/--(color-[a-z-]+):\s*(#[0-9A-Fa-f]{6})/g)) t[n] = v;
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
  .map(x => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const k = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const paare = [
  ['ink', 'white'], ['primary', 'white'], ['muted', 'white'], ['primary', 'surface'], ['ink', 'surface'], ['muted', 'surface'],
  ['white', 'primary'], ['accent', 'primary'], ['primary', 'accent'], ['primary', 'accent-deep'], ['white', 'primary-deep'],
  ['danger', 'white'], ['success', 'white'], ['warning', 'white'],
  ['danger', 'surface'], ['success', 'surface'], ['warning', 'surface'],
  ['ink', 'danger-bg'], ['ink', 'success-bg'], ['ink', 'warning-bg'],
  ['danger', 'danger-bg'], ['success', 'success-bg'], ['warning', 'warning-bg'], ['white', 'danger'],
];
let fehler = 0;
for (const [v, h] of paare) {
  const a = t['color-' + v], b = t['color-' + h];
  if (!a || !b) { console.log(`FEHLT  ${v} auf ${h}`); fehler++; continue; }
  const r = k(a, b); const ok = r >= 4.5; if (!ok) fehler++;
  console.log(`${ok ? 'ok    ' : 'ZU WENIG'} ${r.toFixed(2)}:1  ${v} auf ${h}`);
}
if (fehler) { console.error(`${fehler} Paar(e) unter 4,5:1 oder fehlend`); process.exit(1); }
console.log('Alle Paare mindestens 4,5:1');
