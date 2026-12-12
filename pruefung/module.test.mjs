// Prüfung der reinen Module (Formatierer, Tabellen-Logik) ohne Abhängigkeiten.
// Aufruf: node pruefung/module.test.mjs  (am besten zusätzlich mit TZ=America/New_York und TZ=Asia/Tokyo)
import assert from 'node:assert/strict';
import * as f from '../mayment-format.js';
import * as t from '../mayment-tabelle.js';

let n = 0, rot = 0;
const pruefe = (name, fn) => { n++; try { fn(); } catch (e) { rot++; console.log(`FEHLER ${name}: ${e.message}`); } };
const NB = ' ';

// ---------- Formatierer ----------
pruefe('Datum aus UTC, Winter', () => assert.equal(f.datum('2026-12-09T13:05:00Z'), '09.12.2026'));
pruefe('Zeitpunkt Winter +1', () => assert.equal(f.zeitpunkt('2026-12-09T13:05:00Z'), '09.12.2026, 14:05 Uhr'));
pruefe('Zeitpunkt Sommer +2 mit Zone', () => assert.equal(f.zeitpunkt('2026-07-01T22:15:00Z', { zone: true }), '02.07.2026, 00:15 Uhr (MESZ)'));
pruefe('Zeitpunkt Winter mit Zone', () => assert.equal(f.zeitpunkt('2026-12-31T23:30:00Z', { zone: true }), '01.01.2027, 00:30 Uhr (MEZ)'));
pruefe('ohne Zone = UTC', () => assert.equal(f.zeitpunkt('2026-12-31 23:30:00'), '01.01.2027, 00:30 Uhr'));
pruefe('mit Versatz', () => assert.equal(f.zeitpunkt('2026-03-29T03:30:00+02:00'), '29.03.2026, 03:30 Uhr'));
pruefe('reines Datum bleibt', () => assert.equal(f.datum('2026-12-31'), '31.12.2026'));
pruefe('reines Datum im Zeitpunkt ohne Uhrzeit', () => assert.equal(f.zeitpunkt('2026-12-31'), '31.12.2026'));
pruefe('Date und ms', () => { assert.equal(f.datum(new Date(Date.UTC(2026, 0, 1, 12))), '01.01.2026'); assert.equal(f.datum(Date.UTC(2026, 0, 1, 12)), '01.01.2026'); });
pruefe('Uhrzeit', () => assert.equal(f.uhrzeit('2026-12-09T13:05:00Z'), '14:05 Uhr'));
pruefe('leer und ungültig', () => { assert.equal(f.datum(null), '–'); assert.equal(f.zeitpunkt('quatsch'), '–'); assert.equal(f.datum('', { leer: '' }), ''); });
pruefe('Betrag', () => { assert.equal(f.betrag(1234.5), `1.234,50${NB}€`); assert.equal(f.betrag(-0.5), `-0,50${NB}€`); assert.equal(f.betrag('1.234,50'), `1.234,50${NB}€`); });
pruefe('Betrag aus Text mit Punkt', () => assert.equal(f.betrag('1234.5'), `1.234,50${NB}€`));
pruefe('Zahl', () => { assert.equal(f.zahl(1234, { einheit: 'km' }), `1.234${NB}km`); assert.equal(f.zahl(7.5, { einheit: 'h' }), `7,5${NB}h`); assert.equal(f.zahl(2, { stellen: 1 }), '2,0'); });
pruefe('Prozent', () => { assert.equal(f.prozent(19), `19${NB}%`); assert.equal(f.prozent(0.075, { anteil: true, stellen: 1 }), `7,5${NB}%`); });
pruefe('CSV-Zahl', () => { assert.equal(f.csvZahl(1234.5, { stellen: 2 }), '1234,50'); assert.equal(f.csvZahl(7.5), '7,5'); assert.equal(f.csvZahl(null), ''); });
pruefe('Suchtext Umlaute', () => { assert.ok(f.suchtext('Löschfrist').includes(f.suchbegriff('loschfrist'))); assert.ok(f.suchtext('Löschfrist').includes(f.suchbegriff('loeschfrist'))); assert.ok(f.suchtext('Straße').includes('strasse')); });

// ---------- Tabelle ----------
const SP = [
    { schluessel: 'name', titel: 'Name', filter: 'text' },
    { schluessel: 'ort', titel: 'Ort', typ: 'auswahl', filter: 'auswahl' },
    { schluessel: 'betrag', titel: 'Betrag', typ: 'betrag' },
    { schluessel: 'am', titel: 'Am', typ: 'zeitpunkt' },
    { schluessel: 'intern', titel: 'Intern', sichtbar: false, csv: false },
];
const Z = [
    { id: 1, name: 'Müller; Anna', ort: 'Ulm', betrag: 12.5, am: '2026-12-01T08:00:00Z', intern: 'x' },
    { id: 2, name: 'Bauer', ort: 'Augsburg', betrag: 1200, am: '2026-07-01T22:15:00Z' },
    { id: 3, name: 'Zahn', ort: 'Ulm', betrag: null, am: null },
    { id: 4, name: 'Ärger "GmbH"', ort: 'Augsburg', betrag: 12.5, am: '2026-01-15T10:00:00Z' },
];
const ids = r => r.map(z => z.id);

pruefe('Vorgabe-Ansicht ohne ausgeblendete Spalte', () => assert.deepEqual(t.vorgabeAnsicht(SP).spalten, ['name', 'ort', 'betrag', 'am']));
pruefe('Ansicht prüfen entfernt Unbekanntes', () => {
    const a = t.ansichtPruefen({ version: 1, spalten: ['ort', 'weg', 'ort'], filter: { weg: 'x', ort: 'Ulm', name: 5 }, sortierung: [{ spalte: 'weg', richtung: 'auf' }, { spalte: 'name', richtung: 'quer' }, { spalte: 'betrag', richtung: 'ab' }, { spalte: 'betrag', richtung: 'auf' }], suche: 3 }, SP);
    assert.deepEqual(a, { version: 1, spalten: ['ort'], filter: { ort: 'Ulm' }, sortierung: [{ spalte: 'betrag', richtung: 'ab' }], suche: '' });
});
pruefe('Ansicht falsche Version → Vorgabe', () => assert.deepEqual(t.ansichtPruefen({ version: 9 }, SP), t.vorgabeAnsicht(SP)));
pruefe('Suche über Anzeige, Umlaute egal', () => { assert.deepEqual(ids(t.suchen(Z, 'arger', SP)), [4]); assert.deepEqual(ids(t.suchen(Z, 'mueller ulm', SP)), [1]); });
pruefe('Suche findet formatierten Betrag', () => assert.deepEqual(ids(t.suchen(Z, '1.200,00', SP)), [2]));
pruefe('Filter Auswahl und Text', () => { assert.deepEqual(ids(t.filtern(Z, { ort: 'Ulm' }, SP)), [1, 3]); assert.deepEqual(ids(t.filtern(Z, { ort: 'Ulm', name: 'zah' }, SP)), [3]); });
pruefe('Sortierung Betrag auf, leer ans Ende, stabil', () => assert.deepEqual(ids(t.sortieren(Z, [{ spalte: 'betrag', richtung: 'auf' }], SP)), [1, 4, 2, 3]));
pruefe('Sortierung mehrfach', () => assert.deepEqual(ids(t.sortieren(Z, [{ spalte: 'betrag', richtung: 'auf' }, { spalte: 'name', richtung: 'ab' }], SP)), [1, 4, 2, 3]));
pruefe('Sortierung Text deutsch', () => assert.deepEqual(ids(t.sortieren(Z, [{ spalte: 'name', richtung: 'auf' }], SP)), [4, 2, 1, 3]));
pruefe('Sortierung Zeitpunkt ab, leer ans Ende', () => assert.deepEqual(ids(t.sortieren(Z, [{ spalte: 'am', richtung: 'ab' }], SP)), [1, 2, 4, 3]));
pruefe('Sortierung umschalten', () => {
    let s = t.sortierungUmschalten([], 'name'); assert.deepEqual(s, [{ spalte: 'name', richtung: 'auf' }]);
    s = t.sortierungUmschalten(s, 'name'); assert.deepEqual(s, [{ spalte: 'name', richtung: 'ab' }]);
    s = t.sortierungUmschalten(s, 'name'); assert.deepEqual(s, []);
    s = t.sortierungUmschalten([{ spalte: 'name', richtung: 'auf' }], 'ort', true); assert.deepEqual(s, [{ spalte: 'name', richtung: 'auf' }, { spalte: 'ort', richtung: 'auf' }]);
    s = t.sortierungUmschalten(s, 'name', true); assert.deepEqual(s, [{ spalte: 'name', richtung: 'ab' }, { spalte: 'ort', richtung: 'auf' }]);
    assert.deepEqual(t.sortStatus(s, 'ort'), { ariaSort: 'ascending', rang: 2 });
    assert.deepEqual(t.sortStatus(s, 'betrag'), { ariaSort: 'none', rang: null });
});
pruefe('auswerten: Suche + Filter + Sortierung, Zähler', () => {
    const r = t.auswerten(Z, { version: 1, spalten: ['name', 'betrag'], filter: { ort: 'Augsburg' }, sortierung: [{ spalte: 'betrag', richtung: 'ab' }], suche: '' }, SP);
    assert.deepEqual(ids(r.zeilen), [2, 4]); assert.equal(r.treffer, 2); assert.equal(r.gesamt, 4); assert.deepEqual(r.spalten.map(s => s.schluessel), ['name', 'betrag']);
    assert.equal(t.zaehler(r.treffer, r.gesamt), '2 von 4'); assert.equal(t.zaehler(4, 4), '4 Einträge'); assert.equal(t.zaehler(1, 1), '1 Eintrag');
});
pruefe('Auswahlwerte', () => assert.deepEqual(t.auswahlWerte(Z, SP[1]), ['Augsburg', 'Ulm']));
pruefe('Aufklappen', () => {
    let o = t.aufklappenUmschalten(new Set(), 1); assert.ok(o.has(1));
    o = t.aufklappenUmschalten(o, 1); assert.ok(!o.has(1));
    o = t.alleAufklappen([1, 2, 3]); assert.ok(t.alleOffen(o, [1, 2, 3])); assert.equal(t.alleAufklappen([1], false).size, 0);
});
pruefe('Anzeige rechtsbündig-Typen', () => { assert.ok(t.istZahl(SP[2])); assert.ok(!t.istZahl(SP[0])); });
pruefe('CSV nach Vorgabe', () => {
    const c = t.csv(Z.slice(0, 2).concat(Z[3]), SP);
    assert.ok(c.startsWith('﻿'));
    const zeilen = c.slice(1).split('\r\n');
    assert.equal(zeilen[0], 'Name;Ort;Betrag;Am');
    assert.equal(zeilen[1], '"Müller; Anna";Ulm;12,50;01.12.2026, 09:00');
    assert.equal(zeilen[2], 'Bauer;Augsburg;1200,00;02.07.2026, 00:15');
    assert.equal(zeilen[3], '"Ärger ""GmbH""";Augsburg;12,50;15.01.2026, 11:00');
    assert.equal(zeilen[4], '');
});

console.log(`${process.env.TZ || 'lokal'}: ${n - rot}/${n} Prüfungen bestanden`);
process.exitCode = rot ? 1 : 0;
