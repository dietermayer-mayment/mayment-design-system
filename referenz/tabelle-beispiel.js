// Beispiel-Hülle in Vanilla-JS für die Referenzseite (Vorlage z. B. für Blade-Apps; Vue/React bauen ihre eigene Hülle).
// Logik aus mayment-tabelle.js (reine Funktionen), Aussehen aus mayment-components.css. Alle Daten sind erfunden.
import { auswerten, sortierungUmschalten, sortStatus, anzeige, istZahl, zaehler, auswahlWerte, vorgabeAnsicht,
         aufklappenUmschalten, alleAufklappen, alleOffen, csv } from '../mayment-tabelle.js';
import { betrag, zeitpunkt } from '../mayment-format.js';
import { symbol } from '../mayment-symbole.js';
import { meldung, bestaetigen, zeilenklickErlaubt } from '../mayment-components.js';

const SPALTEN = [
    { schluessel: 'nr', titel: 'Nr.', filter: 'text' },
    { schluessel: 'person', titel: 'Person', filter: 'text' },
    { schluessel: 'eingang', titel: 'Eingang', typ: 'zeitpunkt' },
    { schluessel: 'kategorie', titel: 'Kategorie', typ: 'auswahl', filter: 'auswahl' },
    { schluessel: 'summe', titel: 'Summe', typ: 'betrag' },
    { schluessel: 'status', titel: 'Status', typ: 'auswahl', filter: 'auswahl' },
    { schluessel: 'kostenstelle', titel: 'Kostenstelle', sichtbar: false, filter: 'text' },
];
const NAECHSTER = { Offen: 'Prüfen', Geprüft: 'Buchen', Gebucht: null, Abgelehnt: null };
const DATEN = [
    ['R-2026-014', 'Erika Musterfrau', '2026-12-01T08:12:00Z', 'Reise', 'Geprüft', '4711', [['Hotel Beispielstadt', 189, 'B-1023'], ['Bahnfahrt', 64.9, 'B-1024']]],
    ['R-2026-015', 'Max Mustermann', '2026-12-03T14:40:00Z', 'Material', 'Offen', '4712', [['Prüfgerät, Leihgebühr', 1250, 'B-1031']]],
    ['R-2026-016', 'Jana Beispiel', '2026-11-28T10:05:00Z', 'Reise', 'Gebucht', '4711', [['Flug', 312.4, 'B-0998'], ['Taxi', 38.5, 'B-0999'], ['Verpflegung', 28, 'B-1000']]],
    ['R-2026-017', 'Ömer Muster', '2026-12-05T07:30:00Z', 'Schulung', 'Offen', '4720', [['Seminargebühr', 890, 'B-1040']]],
    ['R-2026-018', 'Erika Musterfrau', '2026-12-08T16:20:00Z', 'Material', 'Abgelehnt', '4712', [['Werkzeug', 74.99, 'B-1052']]],
].map(([nr, person, eingang, kategorie, status, kostenstelle, posten], i) => ({
    id: i + 1, nr, person, eingang, kategorie, status, kostenstelle,
    posten: posten.map(([titel, b, kennung]) => ({ titel, betrag: b, kennung })),
    summe: posten.reduce((s, p) => s + p[1], 0),
    verlauf: [{ wann: eingang, was: 'Eingereicht' }, ...(status !== 'Offen' ? [{ wann: '2026-12-09T09:00:00Z', was: status }] : [])],
}));

const wurzel = document.getElementById('tabelle');
let ansicht = vorgabeAnsicht(SPALTEN);
let offen = new Set();
let laden = true;

const esc = s => String(s ?? '').replace(/[&<>"']/g, z => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[z]));

function zeilenHtml(z, sichtbar) {
    const id = `d-${z.id}`, auf = offen.has(z.id);
    const naechster = NAECHSTER[z.status];
    const zellen = sichtbar.map((s, i) => `<td class="${[istZahl(s) ? 'mm-table__zahl' : '', i === 0 ? 'mm-table__titel' : ''].join(' ').trim()}" data-label="${esc(s.titel)}">${esc(anzeige(z, s))}</td>`).join('');
    const aktion = `<td class="mm-table__aktionsspalte">${naechster ? `<button class="mm-btn" type="button" data-tat="${naechster}" data-id="${z.id}">${naechster}</button>` : ''}`
        + `<div class="mm-menu"><button class="mm-btn mm-table__mehr" type="button" data-mm-menu aria-controls="m-${z.id}" aria-label="Weitere Aktionen zu ${esc(z.nr)}">${symbol('weitere-aktionen')}</button>`
        + `<div class="mm-menu__liste" id="m-${z.id}" hidden><button class="mm-menu__eintrag" type="button" data-tat="QR-Code" data-id="${z.id}">QR-Code</button>`
        + `<button class="mm-menu__eintrag" type="button" data-tat="CSV" data-id="${z.id}">Als CSV</button></div></div></td>`;
    const posten = z.posten.map(p => `<div class="mm-posten__karte"><span class="mm-posten__symbol">${symbol('beleg')}</span>`
        + `<span class="mm-posten__titel">${esc(p.titel)}</span><span class="mm-posten__betrag">${betrag(p.betrag)}</span>`
        + `<span class="mm-posten__chip">${esc(p.kennung)}</span><button class="mm-btn mm-btn--link mm-posten__vorschau" type="button" data-tat="Vorschau" data-id="${z.id}">${symbol('dokument')} Vorschau</button></div>`).join('');
    const verlauf = `<table class="mm-table__tabelle"><thead><tr><th>Wann</th><th>Was</th></tr></thead><tbody>`
        + z.verlauf.map(v => `<tr><td>${esc(zeitpunkt(v.wann))}</td><td>${esc(v.was)}</td></tr>`).join('') + `</tbody></table>`;
    const details = `<tr class="mm-table__details" id="${id}"${auf ? '' : ' hidden'}><td colspan="${sichtbar.length + 2}">`
        + `<section class="mm-table__abschnitt"><div class="mm-table__abschnittkopf"><h3 class="mm-table__abschnittstitel">Posten</h3>`
        + `<div class="mm-table__aktionen"><button class="mm-btn" type="button" data-tat="Beleg bearbeiten" data-id="${z.id}">${symbol('bearbeiten')} Beleg bearbeiten</button></div></div>`
        + `<div class="mm-posten">${posten}</div></section>`
        + `<section class="mm-table__abschnitt"><div class="mm-table__abschnittkopf"><h3 class="mm-table__abschnittstitel">Verlauf</h3></div>${verlauf}</section>`
        + `<div class="mm-table__aktionen">`
        + `<button class="mm-btn mm-btn--gefahr" type="button" data-tat="Ablehnen" data-id="${z.id}">${symbol('ablehnen')} Ablehnen</button>`
        + `<button class="mm-btn" type="button" data-tat="Löschen" data-id="${z.id}" data-mm-berechtigt="nein">${symbol('loeschen')} Löschen</button>`
        + (naechster === 'Buchen' ? `<button class="mm-btn mm-btn--primaer" type="button" data-tat="Buchen" data-id="${z.id}">${symbol('buchung')} Buchen</button>` : '')
        + `</div></td></tr>`;
    return `<tr class="mm-table__zeile" data-id="${z.id}"><td class="mm-table__auf"><button class="mm-table__aufknopf" type="button" aria-expanded="${auf}" aria-controls="${id}" aria-label="Einzelheiten zu ${esc(z.nr)}">`
        + `<span class="mm-table__pfeil" aria-hidden="true">▸</span><span class="mm-table__auftext">Einzelheiten</span></button></td>${zellen}${aktion}</tr>${details}`;
}

function zeichnen() {
    const r = auswerten(DATEN, ansicht, SPALTEN);
    ansicht = r.ansicht;
    const ids = r.zeilen.map(z => z.id);
    const kopf = r.spalten.map(s => {
        const st = sortStatus(ansicht.sortierung, s.schluessel);
        return `<th aria-sort="${st.ariaSort}" class="${istZahl(s) ? 'mm-table__zahl' : ''}"><button class="mm-table__sort" type="button" data-sort="${s.schluessel}" title="Sortieren (Umschalt-Klick: zusätzlich)">`
            + `${esc(s.titel)}<span class="mm-table__sortpfeil" aria-hidden="true"></span>${st.rang ? `<span class="mm-table__sortrang">${st.rang}</span>` : ''}</button></th>`;
    }).join('');
    const filter = r.spalten.map(s => {
        if (!s.filter) return '<th></th>';
        const w = ansicht.filter[s.schluessel] ?? '';
        if (s.filter === 'auswahl') return `<th><select data-filter="${s.schluessel}" aria-label="Filter ${esc(s.titel)}"><option value="">Alle</option>`
            + auswahlWerte(DATEN, s).map(v => `<option${v === w ? ' selected' : ''}>${esc(v)}</option>`).join('') + `</select></th>`;
        return `<th><input type="search" data-filter="${s.schluessel}" value="${esc(w)}" aria-label="Filter ${esc(s.titel)}" placeholder="enthält …"></th>`;
    }).join('');
    const spaltenwahl = SPALTEN.map(s => `<label class="mm-menu__eintrag"><span>${esc(s.titel)}</span><input type="checkbox" data-spalte="${s.schluessel}"${ansicht.spalten.includes(s.schluessel) ? ' checked' : ''}></label>`).join('');
    let rumpf = '', zustand = '';
    if (laden) zustand = '<div class="mm-table__zustand" data-mm-zustand="laden" role="status">Wird geladen …</div>';
    else if (!DATEN.length) zustand = '<div class="mm-table__zustand" data-mm-zustand="leer"><strong>Keine Einträge</strong>Lege den ersten Vorgang über „Neu“ an.</div>';
    else if (!r.zeilen.length) zustand = '<div class="mm-table__zustand" data-mm-zustand="keine-treffer"><strong>Keine Treffer für die Suche</strong>Ändere die Suche oder lösche die Filter.<br><button class="mm-btn" type="button" data-tat="filter-loeschen">Filter löschen</button></div>';
    else rumpf = r.zeilen.map(z => zeilenHtml(z, r.spalten)).join('');
    const fokus = document.activeElement?.dataset?.filter || (document.activeElement?.id === 'tabelle-suche' ? 'suche' : null);
    wurzel.innerHTML = `<div class="mm-table__werkzeuge">
        <div class="mm-search"><input type="search" id="tabelle-suche" value="${esc(ansicht.suche)}" placeholder="In allen Spalten suchen" aria-label="In der Tabelle suchen"></div>
        <span class="mm-table__zaehler" role="status">${laden ? '' : zaehler(r.treffer, r.gesamt)}</span>
        <button class="mm-btn" type="button" data-tat="alle">${alleOffen(offen, ids) ? 'Alle zuklappen' : 'Alle aufklappen'}</button>
        <div class="mm-menu"><button class="mm-btn" type="button" data-mm-menu aria-controls="spaltenwahl">Spalten</button>
          <div class="mm-menu__liste" id="spaltenwahl" hidden>${spaltenwahl}<hr class="mm-menu__trenner"><button class="mm-menu__eintrag" type="button" data-tat="zuruecksetzen">Zurücksetzen</button></div></div>
        <button class="mm-btn" type="button" data-tat="csv">${symbol('exportieren')} CSV</button>
      </div>
      <div class="mm-table__rahmen"><table class="mm-table__tabelle">
        <thead><tr><th class="mm-table__auf"><span class="mm-sr-only">Aufklappen</span></th>${kopf}<th class="mm-table__aktionsspalte">Aktion</th></tr>
        <tr class="mm-table__filterzeile"><th></th>${filter}<th></th></tr></thead>
        <tbody>${rumpf}</tbody></table>${zustand}</div>`;
    if (fokus === 'suche') { const i = document.getElementById('tabelle-suche'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
    else if (fokus) { const i = wurzel.querySelector(`[data-filter="${fokus}"]`); i?.focus(); if (i?.setSelectionRange) i.setSelectionRange(i.value.length, i.value.length); }
}

async function tat(name, z) {
    if (name === 'Buchen') {
        if (await bestaetigen({ titel: `Vorgang ${z.nr} buchen?`, text: `Summe ${betrag(z.summe)} wird auf Kostenstelle ${z.kostenstelle} gebucht.`, rueckgaengig: 'Rückgängig nur per Storno.', tat: 'Buchen' })) {
            z.status = 'Gebucht'; zeichnen(); meldung('Gebucht.');
        }
    } else if (name === 'Ablehnen') {
        if (await bestaetigen({ titel: `Vorgang ${z.nr} ablehnen?`, text: 'Die Person erhält eine Nachricht mit der Ablehnung.', rueckgaengig: 'Lässt sich durch erneutes Prüfen aufheben.', tat: 'Ablehnen', gefahr: true })) {
            z.status = 'Abgelehnt'; zeichnen(); meldung('Abgelehnt.', { art: 'hinweis' });
        }
    } else if (name === 'Prüfen') { z.status = 'Geprüft'; zeichnen(); meldung('Als geprüft markiert.'); }
    else meldung(`„${name}“ ist auf der Referenzseite nur eine Attrappe.`, { art: 'hinweis' });
}

wurzel.addEventListener('click', async ev => {
    const knopf = ev.target.closest('button');
    const sort = ev.target.closest('[data-sort]');
    if (sort) { ansicht = { ...ansicht, sortierung: sortierungUmschalten(ansicht.sortierung, sort.dataset.sort, ev.shiftKey) }; zeichnen(); return; }
    const auf = ev.target.closest('.mm-table__aufknopf');
    if (auf) { offen = aufklappenUmschalten(offen, Number(auf.closest('tr').dataset.id)); zeichnen(); wurzel.querySelector(`tr[data-id="${auf.closest('tr').dataset.id}"] .mm-table__aufknopf`)?.focus(); return; }
    if (knopf?.dataset.tat === 'alle') { const ids = auswerten(DATEN, ansicht, SPALTEN).zeilen.map(z => z.id); offen = alleAufklappen(ids, !alleOffen(offen, ids)); zeichnen(); return; }
    if (knopf?.dataset.tat === 'filter-loeschen') { ansicht = { ...ansicht, filter: {}, suche: '' }; zeichnen(); return; }
    if (knopf?.dataset.tat === 'zuruecksetzen') { ansicht = vorgabeAnsicht(SPALTEN); zeichnen(); meldung('Ansicht zurückgesetzt.'); return; }
    if (knopf?.dataset.tat === 'csv') {
        const r = auswerten(DATEN, ansicht, SPALTEN);
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([csv(r.zeilen, r.spalten)], { type: 'text/csv;charset=utf-8' }));
        a.download = 'beispiel.csv'; a.click(); URL.revokeObjectURL(a.href); meldung('CSV erstellt.'); return;
    }
    if (knopf?.dataset.tat && knopf.dataset.id) { tat(knopf.dataset.tat, DATEN.find(z => z.id === Number(knopf.dataset.id))); return; }
    // Zeilenklick (z. B. Öffnen): nie aus Knöpfen, Detailbereich oder Aktionen
    const zeile = ev.target.closest('tr.mm-table__zeile');
    if (zeile && zeilenklickErlaubt(ev)) meldung(`Zeilenklick: ${DATEN.find(z => z.id === Number(zeile.dataset.id)).nr}`, { art: 'hinweis', dauer: 2000 });
});
wurzel.addEventListener('input', ev => {
    if (ev.target.id === 'tabelle-suche') { ansicht = { ...ansicht, suche: ev.target.value }; zeichnen(); }
    else if (ev.target.dataset.filter && ev.target.tagName === 'INPUT') { ansicht = { ...ansicht, filter: { ...ansicht.filter, [ev.target.dataset.filter]: ev.target.value } }; zeichnen(); }
});
wurzel.addEventListener('change', ev => {
    if (ev.target.dataset.filter && ev.target.tagName === 'SELECT') { ansicht = { ...ansicht, filter: { ...ansicht.filter, [ev.target.dataset.filter]: ev.target.value } }; zeichnen(); }
    if (ev.target.dataset.spalte) {
        const k = ev.target.dataset.spalte;
        const sp = ev.target.checked ? SPALTEN.map(s => s.schluessel).filter(x => ansicht.spalten.includes(x) || x === k) : ansicht.spalten.filter(x => x !== k);
        ansicht = { ...ansicht, spalten: sp }; zeichnen();
    }
});
document.getElementById('probelauf-schalter')?.addEventListener('change', ev => { document.getElementById('probelauf-band').hidden = !ev.target.checked; });
zeichnen();
setTimeout(() => { laden = false; zeichnen(); }, 600);
window.__tabelleAnsicht = () => ansicht;   // nur für die automatische Prüfung
