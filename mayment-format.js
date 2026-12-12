/*
 * ============================================================
 * MAYMENT DESIGN SYSTEM — Formatierer (ab v1.7.0)
 * ============================================================
 * Ein Formatierer für alle Apps: Datum, Zeitpunkt, Betrag, Zahl, Prozent, CSV-Werte.
 * Anzeige immer in deutscher Zeit (Europe/Berlin) und deutscher Schreibweise (de-DE),
 * unabhängig von Zeitzone und Sprache des Browsers. ES-Modul ohne Abhängigkeiten, ohne DOM.
 *
 *   import { datum, zeitpunkt, betrag, zahl } from 'https://ds.mayment.de/v1.7.0/mayment-format.js';
 *
 * Eingaben für Zeitpunkte: Date, Millisekunden, ISO 8601 mit Zone („…Z“, „…+01:00“).
 * Schnittstellen sollen Zeitpunkte immer mit Zone liefern. Werte ohne Zone („JJJJ-MM-TT HH:MM:SS“)
 * gelten als UTC (so wird intern gespeichert); reine Daten („JJJJ-MM-TT“) sind Kalendertage ohne Uhrzeit.
 *
 *   datum('2026-12-09T13:05:00Z')        → 09.12.2026
 *   zeitpunkt('2026-12-09T13:05:00Z')    → 09.12.2026, 14:05 Uhr
 *   zeitpunkt(…, { zone: true })         → 09.12.2026, 14:05 Uhr (MEZ)
 *   betrag(1234.5)                       → 1.234,50 €
 *   zahl(1234, { einheit: 'km' })        → 1.234 km
 *   zahl(7.5, { einheit: 'h' })          → 7,5 h
 *   prozent(19)                          → 19 %
 *   csvZahl(1234.5)                      → 1234,50
 * Leere oder ungültige Werte ergeben den Platzhalter „–“ (änderbar über { leer: '' }).
 * ============================================================
 */

export const ZEITZONE = 'Europe/Berlin';
export const SPRACHE = 'de-DE';
const NBSP = ' ';

const NUR_DATUM = /^(\d{4})-(\d{2})-(\d{2})$/;
const OHNE_ZONE = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)$/;

const TEILE = new Intl.DateTimeFormat(SPRACHE, {
    timeZone: ZEITZONE, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', timeZoneName: 'short',
});

/**
 * Wandelt einen Wert in { ms } (Zeitpunkt) oder { tag } (Kalendertag) um, sonst null.
 * Kalendertage werden nie verschoben (kein Datumswechsel durch Zeitzonen).
 */
export function lesen(wert) {
    if (wert === null || wert === undefined || wert === '') return null;
    if (wert instanceof Date) return Number.isNaN(wert.getTime()) ? null : { ms: wert.getTime() };
    if (typeof wert === 'number') return Number.isFinite(wert) ? { ms: wert } : null;
    const text = String(wert).trim();
    const tag = NUR_DATUM.exec(text);
    if (tag) return { tag: { jahr: tag[1], monat: tag[2], tag: tag[3] } };
    const ohneZone = OHNE_ZONE.exec(text);
    const ms = Date.parse(ohneZone ? `${ohneZone[1]}T${ohneZone[2]}Z` : text);
    return Number.isNaN(ms) ? null : { ms };
}

/** Teile eines Zeitpunkts in deutscher Zeit: { jahr, monat, tag, stunde, minute, sekunde, zone } */
export function teile(wert) {
    const g = lesen(wert);
    if (!g) return null;
    if (g.tag) return { ...g.tag, stunde: '00', minute: '00', sekunde: '00', zone: '', nurDatum: true };
    const p = Object.fromEntries(TEILE.formatToParts(new Date(g.ms)).map(x => [x.type, x.value]));
    return { jahr: p.year, monat: p.month, tag: p.day, stunde: p.hour, minute: p.minute, sekunde: p.second, zone: p.timeZoneName, nurDatum: false };
}

/** Millisekunden für Vergleiche und Sortierung (Kalendertage: Mitternacht UTC), sonst null */
export function zeitwert(wert) {
    const g = lesen(wert);
    if (!g) return null;
    return g.tag ? Date.UTC(+g.tag.jahr, +g.tag.monat - 1, +g.tag.tag) : g.ms;
}

/** „TT.MM.JJJJ“ */
export function datum(wert, { leer = '–' } = {}) {
    const t = teile(wert);
    return t ? `${t.tag}.${t.monat}.${t.jahr}` : leer;
}

/** „TT.MM.JJJJ, HH:MM Uhr“, mit { zone: true } zusätzlich „(MEZ)“ bzw. „(MESZ)“ */
export function zeitpunkt(wert, { zone = false, leer = '–' } = {}) {
    const t = teile(wert);
    if (!t) return leer;
    if (t.nurDatum) return `${t.tag}.${t.monat}.${t.jahr}`;
    return `${t.tag}.${t.monat}.${t.jahr}, ${t.stunde}:${t.minute} Uhr` + (zone && t.zone ? ` (${t.zone})` : '');
}

/** „HH:MM Uhr“ */
export function uhrzeit(wert, { leer = '–' } = {}) {
    const t = teile(wert);
    return t && !t.nurDatum ? `${t.stunde}:${t.minute} Uhr` : leer;
}

function alsZahl(wert) {
    if (wert === null || wert === undefined || wert === '') return null;
    if (typeof wert === 'number') return Number.isFinite(wert) ? wert : null;
    // akzeptiert „1234.5“, „1234,5“ und „1.234,50“
    let t = String(wert).trim().replace(/\s|€|%/g, '');
    if (/,\d*$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
    const n = Number(t);
    return Number.isFinite(n) ? n : null;
}
const ZAHLFORMATE = new Map();
function zahlformat(min, max) {
    const k = `${min}|${max}`;
    if (!ZAHLFORMATE.has(k)) ZAHLFORMATE.set(k, new Intl.NumberFormat(SPRACHE, { minimumFractionDigits: min, maximumFractionDigits: max, useGrouping: true }));
    return ZAHLFORMATE.get(k);
}

/** „1.234,50 €“ (immer zwei Nachkommastellen, geschütztes Leerzeichen vor dem Zeichen) */
export function betrag(wert, { waehrung = '€', leer = '–' } = {}) {
    const n = alsZahl(wert);
    return n === null ? leer : `${zahlformat(2, 2).format(n)}${NBSP}${waehrung}`;
}

/** „1.234“, „7,5“; { stellen: 2 } feste Nachkommastellen, { einheit: 'km' } mit Leerzeichen angehängt */
export function zahl(wert, { stellen, einheit, leer = '–' } = {}) {
    const n = alsZahl(wert);
    if (n === null) return leer;
    const text = stellen === undefined ? zahlformat(0, 3).format(n) : zahlformat(stellen, stellen).format(n);
    return einheit ? `${text}${NBSP}${einheit}` : text;
}

/** „19 %“ (Wert in Prozent); { anteil: true } für 0,19 → „19 %“ */
export function prozent(wert, { stellen, anteil = false, leer = '–' } = {}) {
    const n = alsZahl(wert);
    if (n === null) return leer;
    return zahl(anteil ? n * 100 : n, { stellen, einheit: '%', leer });
}

/** CSV: Komma, ohne Tausenderpunkt, ohne Einheit: „1234,50“ (Vorgabe 2 Stellen bei Beträgen, sonst wie eingegeben) */
export function csvZahl(wert, { stellen } = {}) {
    const n = alsZahl(wert);
    if (n === null) return '';
    const text = stellen === undefined ? String(n) : n.toFixed(stellen);
    return text.replace('.', ',');
}

/** Text für die Suche: Kleinbuchstaben, ohne Akzente, ß → ss; Umlaute zusätzlich als ae/oe/ue */
export function suchtext(wert) {
    const t = String(wert ?? '').toLocaleLowerCase(SPRACHE).replace(/ß/g, 'ss');
    const ohne = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
    return `${ohne(t)} ${ohne(t.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue'))}`;
}
/** Suchbegriff passend zu suchtext() */
export function suchbegriff(wert) {
    return String(wert ?? '').toLocaleLowerCase(SPRACHE).replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
}

export default { ZEITZONE, SPRACHE, lesen, teile, zeitwert, datum, zeitpunkt, uhrzeit, betrag, zahl, prozent, csvZahl, suchtext, suchbegriff };
