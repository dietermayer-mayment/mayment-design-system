/*
 * ============================================================
 * MAYMENT DESIGN SYSTEM — Tabellen-Logik (ab v1.7.0)
 * ============================================================
 * Reine Funktionen ohne DOM für die Tabelle mm-table: suchen, filtern, sortieren (mehrere Spalten),
 * aufklappen, Ansicht prüfen, CSV. Gleich nutzbar in Vue, React und Blade (Vanilla-JS);
 * die Darstellung (Hülle) baut jede App selbst, das Aussehen kommt aus mayment-components.css.
 *
 *   import { auswerten, sortierungUmschalten, csv } from 'https://ds.mayment.de/v1.7.0/mayment-tabelle.js';
 *
 * Spalten: [{ schluessel, titel, typ, filter, wert, csv, sichtbar }]
 *   typ:    'text' (Vorgabe) | 'zahl' | 'betrag' | 'prozent' | 'datum' | 'zeitpunkt' | 'auswahl'
 *           zahl, betrag und prozent stehen rechtsbündig mit gleich breiten Ziffern (Klasse mm-table__zahl).
 *   filter: 'text' | 'auswahl' | null (keine Filterzelle)
 *   wert:   optional (zeile) => Rohwert; sonst zeile[schluessel]
 *   csv:    false nimmt die Spalte aus dem CSV
 *   sichtbar: false = in der Vorgabe ausgeblendet (über die Spaltenwahl einblendbar)
 *
 * Ansicht (je Benutzer am Server der App gespeichert, Format für alle Apps gleich):
 *   { version: 1, spalten: ['a','b'], filter: { a: 'x' }, sortierung: [{ spalte: 'b', richtung: 'ab' }], suche: '' }
 *
 * Bis etwa 500 Zeilen rechnet der Browser mit diesen Funktionen; darüber sucht, filtert und blättert der Server
 * mit derselben Ansicht (gleiche Felder), die Oberfläche bleibt gleich.
 * ============================================================
 */

import { zeitwert, suchtext, suchbegriff, datum, zeitpunkt, betrag, zahl, prozent, csvZahl } from './mayment-format.js';

export const ANSICHT_VERSION = 1;
const ZAHLTYPEN = new Set(['zahl', 'betrag', 'prozent']);
const ZEITTYPEN = new Set(['datum', 'zeitpunkt']);
const VERGLEICH = new Intl.Collator('de-DE', { sensitivity: 'base', numeric: true });

/** Rohwert einer Zelle */
export function wertVon(zeile, spalte) {
    return typeof spalte.wert === 'function' ? spalte.wert(zeile) : zeile?.[spalte.schluessel];
}

/** Anzeigetext einer Zelle nach Spaltentyp (deutsche Schreibweise, deutsche Zeit) */
export function anzeige(zeile, spalte) {
    const w = wertVon(zeile, spalte);
    switch (spalte.typ) {
        case 'betrag':    return betrag(w, { leer: '' });
        case 'zahl':      return zahl(w, { stellen: spalte.stellen, einheit: spalte.einheit, leer: '' });
        case 'prozent':   return prozent(w, { stellen: spalte.stellen, leer: '' });
        case 'datum':     return datum(w, { leer: '' });
        case 'zeitpunkt': return zeitpunkt(w, { leer: '' });
        default:          return w === null || w === undefined ? '' : String(w);
    }
}

/** true, wenn die Spalte rechtsbündig mit gleich breiten Ziffern stehen soll */
export function istZahl(spalte) { return ZAHLTYPEN.has(spalte.typ); }

/** Vorgabe-Ansicht aus den Spalten */
export function vorgabeAnsicht(spalten) {
    return { version: ANSICHT_VERSION, spalten: spalten.filter(s => s.sichtbar !== false).map(s => s.schluessel), filter: {}, sortierung: [], suche: '' };
}

/**
 * Prüft eine gespeicherte Ansicht gegen die aktuellen Spalten: unbekannte Spalten, Filter und Sortierungen fallen weg,
 * falsche Typen werden ersetzt. Ergebnis ist immer eine gültige Ansicht (sonst die Vorgabe).
 */
export function ansichtPruefen(ansicht, spalten) {
    const vorgabe = vorgabeAnsicht(spalten);
    if (!ansicht || typeof ansicht !== 'object' || ansicht.version !== ANSICHT_VERSION) return vorgabe;
    const bekannt = new Set(spalten.map(s => s.schluessel));
    const sp = Array.isArray(ansicht.spalten) ? [...new Set(ansicht.spalten.filter(k => bekannt.has(k)))] : vorgabe.spalten;
    const filter = {};
    for (const [k, v] of Object.entries(ansicht.filter && typeof ansicht.filter === 'object' ? ansicht.filter : {})) {
        if (bekannt.has(k) && typeof v === 'string' && v !== '') filter[k] = v;
    }
    const sortierung = (Array.isArray(ansicht.sortierung) ? ansicht.sortierung : [])
        .filter(s => s && bekannt.has(s.spalte) && (s.richtung === 'auf' || s.richtung === 'ab'))
        .filter((s, i, a) => a.findIndex(x => x.spalte === s.spalte) === i)
        .map(s => ({ spalte: s.spalte, richtung: s.richtung }));
    return { version: ANSICHT_VERSION, spalten: sp.length ? sp : vorgabe.spalten, filter, sortierung, suche: typeof ansicht.suche === 'string' ? ansicht.suche : '' };
}

/** Suche über alle (sichtbaren) Spalten im Anzeigetext; mehrere Wörter müssen alle vorkommen, Umlaute egal */
export function suchen(zeilen, text, spalten) {
    const woerter = suchbegriff(text).split(/\s+/).filter(Boolean);
    if (!woerter.length) return zeilen;
    return zeilen.filter(z => {
        const heu = suchtext(spalten.map(s => anzeige(z, s)).join(' '));
        return woerter.every(w => heu.includes(w));
    });
}

/** Filter je Spalte: 'text' = enthält (Umlaute egal), 'auswahl' = gleich dem Anzeigetext */
export function filtern(zeilen, filter, spalten) {
    const aktiv = Object.entries(filter || {}).filter(([, v]) => v !== '' && v !== null && v !== undefined)
        .map(([k, v]) => [spalten.find(s => s.schluessel === k), v]).filter(([s]) => s);
    if (!aktiv.length) return zeilen;
    return zeilen.filter(z => aktiv.every(([s, v]) => {
        const a = anzeige(z, s);
        return (s.filter === 'auswahl' || s.typ === 'auswahl') ? a === v : suchtext(a).includes(suchbegriff(v));
    }));
}

function sortwert(zeile, spalte) {
    const w = wertVon(zeile, spalte);
    if (w === null || w === undefined || w === '') return null;
    if (ZAHLTYPEN.has(spalte.typ)) { const n = typeof w === 'number' ? w : Number(String(w).replace(/\./g, '').replace(',', '.')); return Number.isFinite(n) ? n : null; }
    if (ZEITTYPEN.has(spalte.typ)) return zeitwert(w);
    return String(w);
}

/** Stabile Sortierung nach mehreren Spalten; leere Werte stehen immer am Ende */
export function sortieren(zeilen, sortierung, spalten) {
    const regeln = (sortierung || []).map(r => ({ ...r, spalte: spalten.find(s => s.schluessel === r.spalte) })).filter(r => r.spalte);
    if (!regeln.length) return zeilen;
    return zeilen.map((z, i) => ({ z, i })).sort((a, b) => {
        for (const r of regeln) {
            const x = sortwert(a.z, r.spalte), y = sortwert(b.z, r.spalte);
            if (x === null && y === null) continue;
            if (x === null) return 1;
            if (y === null) return -1;
            const c = typeof x === 'string' ? VERGLEICH.compare(x, y) : x - y;
            if (c !== 0) return r.richtung === 'ab' ? -c : c;
        }
        return a.i - b.i;
    }).map(x => x.z);
}

/**
 * Sortierung nach Klick: ohne mehrfach (normaler Klick) ersetzt sie die Sortierung, mit mehrfach (Umschalt-Klick)
 * kommt die Spalte hinzu. Reihenfolge je Spalte: aufsteigend → absteigend → aus.
 */
export function sortierungUmschalten(sortierung, schluessel, mehrfach = false) {
    const alt = (sortierung || []).find(s => s.spalte === schluessel);
    const naechste = !alt ? 'auf' : alt.richtung === 'auf' ? 'ab' : null;
    const rest = mehrfach ? (sortierung || []).filter(s => s.spalte !== schluessel) : [];
    if (!naechste) return rest;
    if (mehrfach && alt) return (sortierung || []).map(s => s.spalte === schluessel ? { spalte: schluessel, richtung: naechste } : s);
    return [...rest, { spalte: schluessel, richtung: naechste }];
}

/** aria-sort und Rang einer Spalte: { ariaSort: 'ascending'|'descending'|'none', rang: 1.. oder null } */
export function sortStatus(sortierung, schluessel) {
    const i = (sortierung || []).findIndex(s => s.spalte === schluessel);
    if (i < 0) return { ariaSort: 'none', rang: null };
    return { ariaSort: sortierung[i].richtung === 'auf' ? 'ascending' : 'descending', rang: sortierung.length > 1 ? i + 1 : null };
}

/**
 * Alles zusammen: Suche und Filter wirken auf die Hauptzeilen (aufgeklappte Einzelheiten hängen an ihrer Zeile),
 * dann Sortierung. Ergebnis: { zeilen, treffer, gesamt, spalten (sichtbar, in Reihenfolge der Ansicht) }
 */
export function auswerten(zeilen, ansicht, spalten) {
    const a = ansichtPruefen(ansicht, spalten);
    const sichtbar = a.spalten.map(k => spalten.find(s => s.schluessel === k)).filter(Boolean);
    const gefiltert = filtern(suchen(zeilen, a.suche, sichtbar), a.filter, spalten);
    return { zeilen: sortieren(gefiltert, a.sortierung, spalten), treffer: gefiltert.length, gesamt: zeilen.length, spalten: sichtbar, ansicht: a };
}

/** Zähler „N von M“ (bzw. „M“, wenn nichts gefiltert ist) */
export function zaehler(treffer, gesamt) {
    const f = new Intl.NumberFormat('de-DE');
    return treffer === gesamt ? `${f.format(gesamt)} ${gesamt === 1 ? 'Eintrag' : 'Einträge'}` : `${f.format(treffer)} von ${f.format(gesamt)}`;
}

/** Werte für einen Auswahl-Filter (sortiert, ohne Leere) */
export function auswahlWerte(zeilen, spalte) {
    return [...new Set(zeilen.map(z => anzeige(z, spalte)).filter(v => v !== ''))].sort((x, y) => VERGLEICH.compare(x, y));
}

/* ---------- Aufklappen (Menge der offenen Zeilen-IDs, unveränderlich) ---------- */
export function aufklappenUmschalten(offen, id) { const n = new Set(offen); n.has(id) ? n.delete(id) : n.add(id); return n; }
export function alleAufklappen(ids, offen = true) { return offen ? new Set(ids) : new Set(); }
export function alleOffen(offen, ids) { return ids.length > 0 && ids.every(id => offen.has(id)); }

/* ---------- CSV ---------- */
function csvFeld(text, trenner) {
    const t = String(text ?? '');
    return /["\r\n]/.test(t) || t.includes(trenner) ? `"${t.replace(/"/g, '""')}"` : t;
}
function csvWert(zeile, spalte) {
    const w = wertVon(zeile, spalte);
    if (spalte.typ === 'betrag') return csvZahl(w, { stellen: 2 });
    if (spalte.typ === 'zahl' || spalte.typ === 'prozent') return csvZahl(w, { stellen: spalte.stellen });
    if (spalte.typ === 'datum') return datum(w, { leer: '' });
    if (spalte.typ === 'zeitpunkt') return zeitpunkt(w, { leer: '' }).replace(' Uhr', '');
    return w === null || w === undefined ? '' : String(w);
}

/**
 * CSV nach MayMent-Vorgabe: Semikolon, UTF-8 mit BOM, Zahlen mit Komma ohne Tausenderpunkt und ohne €,
 * Datum TT.MM.JJJJ, Zeitpunkt TT.MM.JJJJ, HH:MM (deutsche Zeit). Zeilenende CRLF.
 * Ergebnis ist ein String (mit BOM); im Browser z. B. new Blob([text], { type: 'text/csv;charset=utf-8' }).
 */
export function csv(zeilen, spalten, { trenner = ';', bom = true } = {}) {
    const sp = spalten.filter(s => s.csv !== false);
    const kopf = sp.map(s => csvFeld(s.titel ?? s.schluessel, trenner)).join(trenner);
    const rumpf = zeilen.map(z => sp.map(s => csvFeld(csvWert(z, s), trenner)).join(trenner));
    return (bom ? '﻿' : '') + [kopf, ...rumpf].join('\r\n') + '\r\n';
}

export default {
    ANSICHT_VERSION, wertVon, anzeige, istZahl, vorgabeAnsicht, ansichtPruefen, suchen, filtern, sortieren,
    sortierungUmschalten, sortStatus, auswerten, zaehler, auswahlWerte, aufklappenUmschalten, alleAufklappen, alleOffen, csv,
};
