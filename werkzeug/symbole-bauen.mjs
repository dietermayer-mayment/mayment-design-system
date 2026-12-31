#!/usr/bin/env node
// Baut aus dem Symbolkatalog alle Symbol-Ausgaben des Design Systems. Nie von Hand bearbeiten, immer neu bauen.
//
//   node werkzeug/symbole-bauen.mjs <ordner-mit-katalog>   Katalog (mayment-icons.json + svg/) übernehmen und bauen
//   node werkzeug/symbole-bauen.mjs                         nur aus icons/ neu bauen
//
// Ein neues Symbol: SVG nach svg/ des Katalogs, Eintrag in mayment-icons.json, dieses Skript laufen lassen,
// dann `node pruefung/symbole.test.mjs`. Bestehende Schlüssel nie umbenennen oder entfernen (nur in einer Hauptversion).
//
// Ausgaben:
//   icons/mayment-icons.json   Katalog ohne interne Ablagepfade (nur Lucide-Symbole; App-Marken nur mit Schlüssel)
//   icons/svg/<datei>.svg      die Einzel-SVGs (Lucide, ISC)
//   icons/mayment-icons.svg    Sprite: <symbol id="mm-<schluessel>"> je Schlüssel
//   mayment-symbole.js         dieselben Symbole als ES-Modul (Markup als Text, ohne Abruf)
import { readFileSync, writeFileSync, copyFileSync, chmodSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const ICONS = join(REPO, 'icons');
const quelle = process.argv[2];

if (quelle) {
  const kat = JSON.parse(readFileSync(join(quelle, 'mayment-icons.json'), 'utf8'));
  mkdirSync(join(ICONS, 'svg'), { recursive: true });
  for (const f of readdirSync(join(ICONS, 'svg'))) unlinkSync(join(ICONS, 'svg', f));
  const symbole = [], appMarken = [];
  for (const s of kat.symbole) {
    if (s.lucide && /^svg\/[a-z0-9-]+\.svg$/.test(s.datei || '')) {
      copyFileSync(join(quelle, s.datei), join(ICONS, s.datei));
      chmodSync(join(ICONS, s.datei), 0o644);
      symbole.push({ schluessel: s.schluessel, zweck: s.zweck, gruppe: s.gruppe, lucide: s.lucide, datei: s.datei });
    } else {
      appMarken.push({ schluessel: s.schluessel, zweck: s.zweck });
    }
  }
  const aus = { version: kat.version, stand: kat.stand, quelle: kat.quelle, strich: kat.strich, raster: kat.raster,
    hinweis: 'App-Marken sind eigene Bildmarken und nicht Teil des Design Systems.', symbole, app_marken: appMarken };
  writeFileSync(join(ICONS, 'mayment-icons.json'), JSON.stringify(aus, null, 2) + '\n');
}

const kat = JSON.parse(readFileSync(join(ICONS, 'mayment-icons.json'), 'utf8'));
const inhalt = datei => {
  const svg = readFileSync(join(ICONS, datei), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const m = svg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/);
  if (!m) throw new Error(`Kein SVG in ${datei}`);
  if (/<script|on[a-z]+=|href=/i.test(m[1])) throw new Error(`Unzulässiger Inhalt in ${datei}`);
  return m[1].split('\n').map(z => z.trim()).filter(Boolean).join('');
};

const eintraege = kat.symbole.map(s => [s.schluessel, inhalt(s.datei)]);
const kopf = `MayMent Design System – Symbole ${kat.version} (Stand ${kat.stand}). Quelle: ${kat.quelle}. Lizenz: LIZENZ-Lucide.txt. Gebaut mit werkzeug/symbole-bauen.mjs, nicht von Hand ändern.`;

const sprite = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="display:none">\n<!-- ${kopf} -->\n`
  + eintraege.map(([k, i]) => `<symbol id="mm-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${i}</symbol>`).join('\n')
  + '\n</svg>\n';
writeFileSync(join(ICONS, 'mayment-icons.svg'), sprite);

const js = `/*
 * ============================================================
 * MAYMENT DESIGN SYSTEM — Symbole als ES-Modul (v2.0.0)
 * ============================================================
 * ${kopf}
 * Ein Symbolsatz für alle Apps: Größe über Klasse (mm-icon = 1em, mm-icon--16/20/24/32), Strich 2,
 * Farbe aus dem Text (currentColor). Statt Emojis. Ohne DOM, ohne Abruf, ohne Abhängigkeiten.
 *
 *   import { symbol } from 'https://ds.mayment.de/v2.0.0/mayment-symbole.js';
 *   knopf.innerHTML = symbol('bearbeiten') + 'Bearbeiten';          // dekorativ (aria-hidden)
 *   symbol('loeschen', { titel: 'Löschen', groesse: 20 })          // eigenständig, mit Namen für Screenreader
 *
 * Alternative ohne Markup im Code: Sprite icons/mayment-icons.svg mit mayment-icons.js laden und
 * <svg class="mm-icon"><use href="#mm-bearbeiten"/></svg> schreiben.
 * ============================================================
 */

export const SYMBOLE = {
${eintraege.map(([k, i]) => `    ${JSON.stringify(k)}: ${JSON.stringify(i)},`).join('\n')}
};

const esc = s => String(s).replace(/[&<>"]/g, z => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[z]));
const GROESSEN = [16, 20, 24, 32];

/** SVG-Markup eines Symbols; ohne titel dekorativ (aria-hidden), mit titel als Bild mit Namen */
export function symbol(name, { klasse = '', titel = '', groesse = 0 } = {}) {
    const pfade = SYMBOLE[name];
    if (!pfade) throw new Error(\`Unbekanntes Symbol: \${name}\`);
    const g = GROESSEN.includes(groesse) ? \` mm-icon--\${groesse}\` : '';
    const a11y = titel ? \`role="img" aria-label="\${esc(titel)}"\` : 'aria-hidden="true"';
    return \`<svg class="mm-icon\${g} mm-icon-\${name}\${klasse ? ' ' + esc(klasse) : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" \`
        + \`stroke-width="2" stroke-linecap="round" stroke-linejoin="round" \${a11y} focusable="false">\${titel ? \`<title>\${esc(titel)}</title>\` : ''}\${pfade}</svg>\`;
}

export default { SYMBOLE, symbol };
`;
writeFileSync(join(REPO, 'mayment-symbole.js'), js);
console.log(`gebaut: ${eintraege.length} Symbole (Sprite, Modul, Katalog ${kat.version})`);
