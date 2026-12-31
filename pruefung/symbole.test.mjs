// Prüft Katalog, Einzel-SVGs, Sprite und Modul auf Übereinstimmung. Rot bei: doppeltem Schlüssel,
// Symbol ohne Datei, Datei ohne Katalogeintrag, Sprite oder Modul nicht gleich dem Katalog, unzulässigem Inhalt.
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const R = join(dirname(fileURLToPath(import.meta.url)), '..');
const fehler = [];
const kat = JSON.parse(readFileSync(join(R, 'icons/mayment-icons.json'), 'utf8'));
const schl = kat.symbole.map(s => s.schluessel);
const doppelt = schl.filter((k, i) => schl.indexOf(k) !== i);
if (doppelt.length) fehler.push('doppelte Schlüssel: ' + doppelt.join(', '));
for (const s of kat.symbole) if (!/^[a-z0-9-]+$/.test(s.schluessel)) fehler.push('Schlüssel ungültig: ' + s.schluessel);
const dateien = new Set(readdirSync(join(R, 'icons/svg')).map(f => 'svg/' + f));
for (const s of kat.symbole) if (!dateien.has(s.datei)) fehler.push(`Datei fehlt: ${s.datei} (${s.schluessel})`);
const genutzt = new Set(kat.symbole.map(s => s.datei));
for (const d of dateien) if (!genutzt.has(d)) fehler.push('Datei ohne Katalogeintrag: ' + d);
const sprite = readFileSync(join(R, 'icons/mayment-icons.svg'), 'utf8');
const ids = [...sprite.matchAll(/<symbol id="mm-([a-z0-9-]+)"/g)].map(m => m[1]);
if (ids.join() !== schl.join()) fehler.push(`Sprite (${ids.length}) und Katalog (${schl.length}) nicht gleich`);
if (/<script|on[a-z]+=|href=|<foreignObject/i.test(sprite)) fehler.push('Sprite enthält unzulässigen Inhalt');
const { SYMBOLE, symbol } = await import(join(R, 'mayment-symbole.js'));
if (Object.keys(SYMBOLE).join() !== schl.join()) fehler.push('mayment-symbole.js und Katalog nicht gleich');
if (!symbol('bearbeiten', { titel: 'A&B', groesse: 20 }).includes('aria-label="A&amp;B"')) fehler.push('symbol(): Titel nicht maskiert');
try { symbol('gibt-es-nicht'); fehler.push('symbol(): unbekannter Schlüssel ohne Fehler'); } catch {}
if (/Bilder,Logos|\.\.\/|\/home\/|06_App-Symbole/.test(readFileSync(join(R, 'icons/mayment-icons.json'), 'utf8'))) fehler.push('Katalog enthält interne Pfade');
if (fehler.length) { console.error(fehler.join('\n')); process.exit(1); }
console.log(`Symbole: ${schl.length} Schlüssel, Sprite, Modul und Dateien stimmen überein`);
