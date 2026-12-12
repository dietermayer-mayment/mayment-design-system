/*
 * ============================================================
 * MAYMENT DESIGN SYSTEM — Bausteine, kleine Helfer (ab v1.6.0)
 * ============================================================
 * Optionales ES-Modul ohne Abhängigkeiten zu mayment-components.css.
 * <script type="module" src="https://ds.mayment.de/v1.6.0/mayment-components.js"></script>
 *
 * Arbeitet über data-Attribute und Ereignis-Delegation am Dokument,
 * funktioniert also auch mit Inhalten, die später entstehen (z. B. React).
 * Mit <html data-mm-manuell> startet nichts von selbst; dann init() aufrufen.
 *
 * Helfer:  Klappmenüs · Menü-Umschalter der App-Leiste · Reiter (Tastatur, Adresse) · Kopieren
 *          ab v1.7.0: meldung() (statt alert) · bestaetigen() (statt confirm)
 *          Änderungsmarkierung, Speicherleiste, Gegenüberstellung alt → neu
 *          Fehler am Feld · Suche mit Taste „/“
 * Nicht enthalten (Logik der App): Speichern, Protokoll, Assistent, Rechteprüfung.
 * ============================================================
 */

const ORIGINAL = new WeakMap();   // Steuerelement → Wert beim Laden bzw. nach dem letzten Speichern
let gestartet = false;

/* ---------- kleine Werkzeuge ---------- */
const $$ = (sel, wurzel = document) => Array.from(wurzel.querySelectorAll(sel));
const istEingabe = el => el && el.matches && el.matches('input, select, textarea');
// Suche ohne Rücksicht auf Umlaute: Eingabe „ö“ wird „o“; der Index enthält beide Schreibweisen („loschfrist“ und „loeschfrist“).
const normal = s => String(s ?? '').toLocaleLowerCase('de-DE').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[̀-ͯ]/g, '');
const beideFormen = s => {
    const t = String(s ?? '').toLocaleLowerCase('de-DE');
    return `${normal(t)} ${normal(t.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue'))}`;
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, z => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[z]));
let zaehler = 0;
const id = (el, praefix) => el.id || (el.id = `${praefix}-${++zaehler}`);

function wertVon(el) {
    if (el.type === 'checkbox') return el.checked ? 'ja' : 'nein';
    if (el.type === 'radio') {
        const gewaehlt = el.form ? el.form.querySelector(`input[type=radio][name="${CSS.escape(el.name)}"]:checked`) : null;
        return gewaehlt ? gewaehlt.value : '';
    }
    return el.value;
}
function anzeigeVon(el, wert) {
    if (el.type === 'checkbox') return wert === 'ja' ? 'an' : 'aus';
    if (el.tagName === 'SELECT') {
        const opt = Array.from(el.options).find(o => o.value === wert);
        return opt ? opt.textContent.trim() : wert;
    }
    const einheit = el.closest('.mm-eingabe')?.querySelector('.mm-eingabe__einheit')?.textContent.trim();
    return wert === '' ? '(leer)' : (einheit ? `${wert} ${einheit}` : wert);
}
function setzeWert(el, wert) {
    if (el.type === 'checkbox') el.checked = wert === 'ja' || wert === 'true' || wert === '1';
    else el.value = wert;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
}
function merkeOriginal(el) {
    if (!istEingabe(el) || ORIGINAL.has(el)) return;
    ORIGINAL.set(el, el.hasAttribute('data-mm-alt') ? el.getAttribute('data-mm-alt') : wertVon(el));
}

/* ============================================================
   KLAPPMENÜS UND APP-LEISTE
   <button data-mm-menu aria-controls="liste" aria-expanded="false">  ·  <div id="liste" class="mm-menu__liste" hidden>
   <button data-mm-appbar-umschalter aria-expanded="false">  (zeigt auf schmalen Bildschirmen das Fachmenü)
   ============================================================ */
function schliesseMenues(ausser) {
    $$('[data-mm-menu][aria-expanded="true"]').forEach(b => {
        if (b === ausser) return;
        b.setAttribute('aria-expanded', 'false');
        const liste = document.getElementById(b.getAttribute('aria-controls'));
        if (liste) liste.hidden = true;
    });
}
function menuUmschalten(knopf, offen) {
    const liste = document.getElementById(knopf.getAttribute('aria-controls'));
    if (!liste) return;
    const auf = offen ?? knopf.getAttribute('aria-expanded') !== 'true';
    schliesseMenues(knopf);
    knopf.setAttribute('aria-expanded', String(auf));
    liste.hidden = !auf;
    if (auf) liste.querySelector('a, button, [tabindex]')?.focus();
}

/* ============================================================
   REITER
   <div class="mm-tabs" role="tablist" data-mm-adresse="reiter">
     <button class="mm-tab" role="tab" aria-selected="true" aria-controls="p1">…
   data-mm-adresse: Name des Adress-Parameters (?reiter=p1), damit der Reiter in der Adresse steht.
   ============================================================ */
function reiterWaehlen(tab, fokus = false) {
    const liste = tab.closest('[role="tablist"]');
    if (!liste) return;
    $$('[role="tab"]', liste).forEach(t => {
        const aktiv = t === tab;
        t.setAttribute('aria-selected', String(aktiv));
        t.tabIndex = aktiv ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !aktiv;
    });
    if (fokus) tab.focus();
    const param = liste.getAttribute('data-mm-adresse');
    if (param) {
        const url = new URL(location.href);
        url.searchParams.set(param, tab.getAttribute('aria-controls'));
        history.replaceState(history.state, '', url);
    }
    liste.dispatchEvent(new CustomEvent('mm:reiter', { bubbles: true, detail: { reiter: tab.getAttribute('aria-controls') } }));
}
function reiterStarten(wurzel) {
    $$('[role="tablist"].mm-tabs', wurzel).forEach(liste => {
        const tabs = $$('[role="tab"]', liste);
        if (!tabs.length) return;
        const param = liste.getAttribute('data-mm-adresse');
        const ausAdresse = param && new URL(location.href).searchParams.get(param);
        const start = tabs.find(t => ausAdresse && t.getAttribute('aria-controls') === ausAdresse)
            || tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0];
        tabs.forEach(t => {
            const panel = document.getElementById(t.getAttribute('aria-controls'));
            if (panel) { panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', id(t, 'mm-tab')); panel.tabIndex = 0; }
        });
        reiterWaehlen(start);
    });
}
/** Macht ein Element sichtbar, das in einem verborgenen Reiter liegt (für Suche und Fehler). */
function zeigeImReiter(el) {
    const panel = el.closest('[role="tabpanel"]');
    if (!panel || !panel.hidden) return;
    const tab = document.querySelector(`[role="tab"][aria-controls="${CSS.escape(panel.id)}"]`);
    if (tab) reiterWaehlen(tab);
}

/* ============================================================
   FORMULAR: ÄNDERUNGEN, SPEICHERLEISTE, GEGENÜBERSTELLUNG
   <form data-mm-formular> … .mm-field mit Eingabe (name=…, optional data-mm-vorgabe, data-mm-alt)
     <button data-mm-zuruecksetzen>   setzt das Feld auf data-mm-vorgabe
     <div class="mm-savebar" hidden> <span data-mm-anzahl></span> <button data-mm-verwerfen> <button data-mm-speichern>
     <dialog class="mm-dialog" data-mm-gegenueberstellung> … <div data-mm-vergleich></div> … <button data-mm-bestaetigen>
   Ereignis „mm:speichern“ am Formular, detail.aenderungen = [{ schluessel, titel, alt, neu, altAnzeige, neuAnzeige }].
   Die App speichert, schreibt das Protokoll und ruft danach formular(el).uebernehmen() auf.
   ============================================================ */
function steuerelemente(form) {
    return $$('.mm-field input:not([type=hidden]):not([data-mm-ignorieren]), .mm-field select:not([data-mm-ignorieren]), .mm-field textarea:not([data-mm-ignorieren])', form)
        .filter(el => !(el.type === 'radio' && !el.checked && $$(`input[type=radio][name="${CSS.escape(el.name)}"]`, form)[0] !== el));
}
function aenderungen(form) {
    return steuerelemente(form).flatMap(el => {
        merkeOriginal(el);
        const alt = ORIGINAL.get(el), neu = wertVon(el);
        if (alt === neu) return [];
        const feld = el.closest('.mm-field');
        return [{
            schluessel: el.name || el.id || '',
            titel: feld?.querySelector('.mm-field__titel')?.textContent.trim() || el.name || '',
            alt, neu, altAnzeige: anzeigeVon(el, alt), neuAnzeige: anzeigeVon(el, neu), element: el,
        }];
    });
}
function aktualisiere(form) {
    const liste = aenderungen(form);
    const geaendert = new Set(liste.map(a => a.element.closest('.mm-field')));
    $$('.mm-field', form).forEach(f => f.toggleAttribute('data-mm-geaendert', geaendert.has(f)));
    $$('[role="tab"]', form.ownerDocument).forEach(t => {
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel && form.contains(panel)) t.toggleAttribute('data-mm-geaendert', !!panel.querySelector('.mm-field[data-mm-geaendert]'));
    });
    const leiste = form.querySelector('.mm-savebar');
    if (leiste) leiste.hidden = liste.length === 0 && !leiste.hasAttribute('data-mm-immer');
    $$('[data-mm-anzahl]', form).forEach(z => {
        z.textContent = liste.length === 1 ? '1 Änderung' : `${liste.length} Änderungen`;
    });
    form.dispatchEvent(new CustomEvent('mm:aenderungen', { bubbles: true, detail: { anzahl: liste.length } }));
    return liste;
}
function vergleichstabelle(liste) {
    const zeilen = liste.map(a => `<tr><td>${esc(a.titel)}${a.schluessel ? `<br><small>${esc(a.schluessel)}</small>` : ''}</td>`
        + `<td class="mm-vergleich__alt">${esc(a.altAnzeige)}</td><td class="mm-vergleich__pfeil" aria-label="wird zu">→</td>`
        + `<td class="mm-vergleich__neu">${esc(a.neuAnzeige)}</td></tr>`).join('');
    return `<table class="mm-vergleich"><thead><tr><th scope="col">Einstellung</th><th scope="col">Bisher</th>`
        + `<th scope="col"><span class="mm-sr-only">Richtung</span></th><th scope="col">Neu</th></tr></thead><tbody>${zeilen}</tbody></table>`;
}
function speichern(form) {
    const liste = aktualisiere(form);
    if (!liste.length) return;
    const ohneElement = () => liste.map(({ element, ...rest }) => rest);
    const dialog = form.querySelector('dialog[data-mm-gegenueberstellung]');
    if (dialog && typeof dialog.showModal === 'function') {
        const ziel = dialog.querySelector('[data-mm-vergleich]');
        if (ziel) ziel.innerHTML = vergleichstabelle(liste);
        dialog.showModal();
        return;
    }
    form.dispatchEvent(new CustomEvent('mm:speichern', { bubbles: true, detail: { aenderungen: ohneElement() } }));
}
function verwerfen(form) {
    aenderungen(form).forEach(a => setzeWert(a.element, a.alt));
    $$('.mm-field[data-mm-fehler]', form).forEach(f => fehler(f, null));
    aktualisiere(form);
}

/** Zugriff auf ein Formular von außen. */
export function formular(form) {
    return {
        aenderungen: () => aenderungen(form).map(({ element, ...rest }) => rest),
        /** nach erfolgreichem Speichern: aktuelle Werte werden der neue Ausgangsstand */
        uebernehmen() { steuerelemente(form).forEach(el => ORIGINAL.set(el, wertVon(el))); aktualisiere(form); },
        verwerfen: () => verwerfen(form),
        aktualisieren: () => aktualisiere(form),
    };
}

/** Fehler am Feld anzeigen (text) oder entfernen (null). feld: .mm-field oder ein Element darin. */
export function fehler(feld, text) {
    const f = feld.closest ? feld.closest('.mm-field') : null;
    if (!f) return;
    const el = f.querySelector('input, select, textarea');
    let ziel = f.querySelector('.mm-field__fehler');
    if (!ziel && text) {
        ziel = document.createElement('p');
        ziel.className = 'mm-field__fehler';
        (f.querySelector('.mm-field__wert') || f).appendChild(ziel);
    }
    if (text) {
        f.setAttribute('data-mm-fehler', '');
        ziel.textContent = text;
        ziel.setAttribute('role', 'alert');
        if (el) {
            el.setAttribute('aria-invalid', 'true');
            const ids = new Set((el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
            ids.add(id(ziel, 'mm-fehler'));
            el.setAttribute('aria-describedby', [...ids].join(' '));
        }
        zeigeImReiter(f);
    } else {
        f.removeAttribute('data-mm-fehler');
        if (ziel) ziel.textContent = '';
        if (el) el.removeAttribute('aria-invalid');
    }
}

/* ============================================================
   SUCHE
   <div class="mm-search"><input type="search" data-mm-suche="index-id" aria-label="Einstellungen suchen">
     <kbd class="mm-search__taste">/</kbd></div>
   Index: <script type="application/json" id="index-id">[{ "titel", "hilfe", "schluessel", "suchwoerter", "pfad", "url", "gruppe" }]</script>
   Ohne Index-ID werden alle .mm-field[id] der Seite durchsucht (Titel, Hilfe, Schlüssel, data-mm-suchwoerter, data-mm-pfad).
   Per Script: suche(input, eintraege) setzt bzw. ersetzt den Index.
   ============================================================ */
const INDEX = new WeakMap();

function indexAusSeite() {
    return $$('.mm-field[id]').map(f => ({
        titel: f.querySelector('.mm-field__titel')?.textContent.trim() || f.id,
        hilfe: f.querySelector('.mm-field__hilfe')?.textContent.trim() || '',
        schluessel: f.querySelector('.mm-field__schluessel')?.textContent.trim() || '',
        suchwoerter: f.getAttribute('data-mm-suchwoerter') || '',
        pfad: f.getAttribute('data-mm-pfad') || '',
        gruppe: f.closest('[data-gruppe]')?.getAttribute('data-gruppe') || '',
        url: `#${f.id}`,
    }));
}
function indexVon(input) {
    if (INDEX.has(input)) return INDEX.get(input);
    const quelle = input.getAttribute('data-mm-suche');
    let eintraege = null;
    if (quelle) {
        const el = document.getElementById(quelle);
        try { eintraege = el ? JSON.parse(el.textContent) : null; } catch { eintraege = null; }
    }
    eintraege = (eintraege || indexAusSeite()).map(e => ({
        ...e, _text: beideFormen([e.titel, e.suchwoerter, e.schluessel, e.hilfe, e.pfad].join(' ')), _titel: beideFormen(`${e.titel} ${e.suchwoerter || ''}`),
    }));
    INDEX.set(input, eintraege);
    return eintraege;
}
export function suche(input, eintraege) {
    INDEX.delete(input);
    if (eintraege) INDEX.set(input, eintraege.map(e => ({
        ...e, _text: beideFormen([e.titel, e.suchwoerter, e.schluessel, e.hilfe, e.pfad].join(' ')), _titel: beideFormen(`${e.titel} ${e.suchwoerter || ''}`),
    })));
    sucheVorbereiten(input);
}
function markiere(text, woerter) {
    let html = esc(text);
    for (const w of woerter) {
        if (w.length < 2) continue;
        const re = new RegExp(`(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig');
        html = html.replace(re, '<mark>$1</mark>');
    }
    return html;
}
function sucheVorbereiten(input) {
    if (input.dataset.mmSucheBereit) return;
    input.dataset.mmSucheBereit = '1';
    const box = input.closest('.mm-search') || input.parentElement;
    let liste = box.querySelector('.mm-search__liste');
    if (!liste) { liste = document.createElement('ul'); liste.className = 'mm-search__liste'; box.appendChild(liste); }
    liste.hidden = true;
    liste.setAttribute('role', 'listbox');
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-controls', id(liste, 'mm-suchliste'));
    input.setAttribute('autocomplete', 'off');
    if (!input.hasAttribute('aria-label') && !input.labels?.length) input.setAttribute('aria-label', 'Suche');
}
function sucheZeigen(input) {
    const box = input.closest('.mm-search') || input.parentElement;
    const liste = box.querySelector('.mm-search__liste');
    const roh = input.value.trim();
    if (!roh) { sucheSchliessen(input); return; }
    const woerter = normal(roh).split(/\s+/).filter(Boolean);
    const treffer = indexVon(input)
        .filter(e => woerter.every(w => e._text.includes(w)))
        .map(e => ({ e, punkte: woerter.reduce((p, w) => p + (e._titel.includes(w) ? 2 : 1), 0) }))
        .sort((a, b) => b.punkte - a.punkte)
        .slice(0, Number(input.getAttribute('data-mm-max')) || 12);
    const rohWoerter = roh.split(/\s+/);
    liste.innerHTML = treffer.length
        ? treffer.map(({ e }, i) => `<li class="mm-search__treffer" role="option" id="${liste.id}-${i}" aria-selected="false"`
            + ` data-url="${esc(e.url || '')}"${e.gruppe ? ` data-gruppe="${esc(e.gruppe)}"` : ''}>`
            + `<strong>${markiere(e.titel, rohWoerter)}</strong><span>${esc(e.pfad || e.schluessel || '')}</span></li>`).join('')
        : `<li class="mm-search__leer" role="presentation">Nichts gefunden für „${esc(roh)}“</li>`;
    liste.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    input.removeAttribute('aria-activedescendant');
}
function sucheSchliessen(input) {
    const box = input.closest('.mm-search') || input.parentElement;
    const liste = box.querySelector('.mm-search__liste');
    if (liste) liste.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
}
function sucheOeffnen(input, li) {
    const url = li.getAttribute('data-url');
    sucheSchliessen(input);
    if (!url) return;
    if (url.startsWith('#')) {
        const ziel = document.getElementById(decodeURIComponent(url.slice(1)));
        if (!ziel) return;
        zeigeImReiter(ziel);
        ziel.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        ziel.removeAttribute('data-mm-treffer'); void ziel.offsetWidth; ziel.setAttribute('data-mm-treffer', '');
        setTimeout(() => ziel.removeAttribute('data-mm-treffer'), 1700);
        (ziel.querySelector('input, select, textarea, button') || ziel).focus({ preventScroll: true });
        history.replaceState(history.state, '', url);
    } else {
        location.href = url;
    }
}
function sucheTaste(input, ev) {
    const liste = (input.closest('.mm-search') || input.parentElement).querySelector('.mm-search__liste');
    const opts = liste ? $$('[role="option"]', liste) : [];
    const aktiv = opts.findIndex(o => o.getAttribute('aria-selected') === 'true');
    const waehle = i => {
        opts.forEach((o, j) => o.setAttribute('aria-selected', String(j === i)));
        if (opts[i]) { input.setAttribute('aria-activedescendant', opts[i].id); opts[i].scrollIntoView({ block: 'nearest' }); }
    };
    if (ev.key === 'ArrowDown') { ev.preventDefault(); if (liste.hidden) sucheZeigen(input); else waehle(Math.min(opts.length - 1, aktiv + 1)); }
    else if (ev.key === 'ArrowUp') { ev.preventDefault(); waehle(Math.max(0, aktiv - 1)); }
    else if (ev.key === 'Enter') { const o = opts[aktiv >= 0 ? aktiv : 0]; if (o && !liste.hidden) { ev.preventDefault(); sucheOeffnen(input, o); } }
    else if (ev.key === 'Escape') { if (!liste.hidden) { ev.stopPropagation(); sucheSchliessen(input); } else { input.value = ''; input.blur(); } }
}

/* ============================================================
   KOPIEREN (z. B. Eintragsname eines Zugangs)
   <button data-mm-kopieren="#element-id">Kopieren</button>  kopiert den Text des Elements
   <button data-mm-kopieren="Text">Kopieren</button>         kopiert den Text selbst
   ============================================================ */
async function kopieren(knopf) {
    const quelle = knopf.getAttribute('data-mm-kopieren') || '';
    const el = quelle.startsWith('#') ? document.getElementById(quelle.slice(1)) : null;
    const text = el ? el.textContent.trim() : quelle;
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch { /* z. B. ohne HTTPS */ }
    if (!ok && el) {   // Ersatz: Text markieren, dann kann man selbst kopieren
        const r = document.createRange(); r.selectNodeContents(el);
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
    }
    const alt = knopf.dataset.mmText || (knopf.dataset.mmText = knopf.textContent);
    knopf.textContent = ok ? 'Kopiert' : 'Markiert – Strg+C';
    knopf.toggleAttribute('data-mm-kopiert', ok);
    clearTimeout(knopf._mmZeit);
    knopf._mmZeit = setTimeout(() => { knopf.textContent = alt; knopf.removeAttribute('data-mm-kopiert'); }, 1800);
}

/* ============================================================
   MELDUNGEN (ab v1.7.0)
   meldung('Gespeichert.')                                → Erfolg, verschwindet nach 4 s
   meldung('Neue Pauschalen gelten ab 01.01.', { art: 'hinweis' })
   meldung('Speichern fehlgeschlagen: …', { art: 'fehler' }) → bleibt stehen, bis man sie schließt
   Statt alert(). Fehler, die ein Feld betreffen, gehören an das Feld (fehler()), nicht in eine Meldung.
   ============================================================ */
function meldungsbereich() {
    let b = document.querySelector('.mm-toasts');
    if (!b) {
        b = document.createElement('div');
        b.className = 'mm-toasts';
        b.setAttribute('aria-live', 'polite');
        document.body.appendChild(b);
    }
    return b;
}
export function meldung(text, { art = 'erfolg', dauer } = {}) {
    const t = document.createElement('div');
    t.className = `mm-toast mm-toast--${art}`;
    if (art === 'fehler') t.setAttribute('role', 'alert');
    const inhalt = document.createElement('div');
    inhalt.className = 'mm-toast__text';
    inhalt.textContent = text;
    const zu = document.createElement('button');
    zu.type = 'button'; zu.className = 'mm-toast__zu'; zu.setAttribute('aria-label', 'Meldung schließen'); zu.textContent = '×';
    const weg = () => t.remove();
    zu.addEventListener('click', weg);
    t.append(inhalt, zu);
    meldungsbereich().appendChild(t);
    const ms = dauer ?? (art === 'fehler' ? 0 : art === 'hinweis' ? 6000 : 4000);
    if (ms > 0) setTimeout(weg, ms);
    return weg;
}

/* ============================================================
   BESTÄTIGEN (ab v1.7.0)
   if (await bestaetigen({ titel: 'Betriebsstelle „Nord“ löschen?', text: 'Die Betriebsstelle und ihre 12 Zuordnungen
       werden entfernt.', rueckgaengig: 'Nicht rückgängig zu machen.', tat: 'Löschen', gefahr: true })) { … }
   Titel als Frage, Text in Klartext (was passiert), Rückweg genannt, der Knopf nennt die Tat. Escape = Abbrechen.
   Bei gefahr liegt der Fokus zuerst auf „Abbrechen“.
   ============================================================ */
export function bestaetigen({ titel, text = '', rueckgaengig = '', tat = 'Bestätigen', abbrechen = 'Abbrechen', gefahr = false } = {}) {
    return new Promise(aufloesen => {
        const d = document.createElement('dialog');
        d.className = 'mm-dialog';
        const tid = id(d, 'mm-bestaetigen') + '-titel';
        d.setAttribute('aria-labelledby', tid);
        d.innerHTML = `<div class="mm-dialog__kopf"><h2 id="${tid}"></h2></div><div class="mm-dialog__inhalt"></div>`
            + `<div class="mm-dialog__fuss"><button type="button" class="mm-btn" data-wahl="nein"></button>`
            + `<button type="button" class="mm-btn ${gefahr ? 'mm-btn--gefahr' : 'mm-btn--primaer'}" data-wahl="ja"></button></div>`;
        d.querySelector('h2').textContent = titel ?? '';
        const inhalt = d.querySelector('.mm-dialog__inhalt');
        for (const absatz of [].concat(text).filter(Boolean)) {
            const p = document.createElement('p'); p.className = 'mm-dialog__text'; p.textContent = absatz; inhalt.appendChild(p);
        }
        if (rueckgaengig) { const p = document.createElement('p'); p.className = 'mm-dialog__rueckweg'; p.textContent = rueckgaengig; inhalt.appendChild(p); }
        d.querySelector('[data-wahl="nein"]').textContent = abbrechen;
        d.querySelector('[data-wahl="ja"]').textContent = tat;
        let ergebnis = false;
        d.addEventListener('click', ev => {
            const b = ev.target.closest('[data-wahl]');
            if (b) { ergebnis = b.dataset.wahl === 'ja'; d.close(); }
        });
        d.addEventListener('close', () => { d.remove(); aufloesen(ergebnis); });
        document.body.appendChild(d);
        d.showModal();
        d.querySelector(gefahr ? '[data-wahl="nein"]' : '[data-wahl="ja"]').focus();
    });
}

/* ============================================================
   TABELLE: Zeilenklick (ab v1.7.0)
   zeile.addEventListener('click', ev => { if (zeilenklickErlaubt(ev)) … });
   false, wenn der Klick aus einem Knopf, Link, Feld, dem Aufklapp-Knopf, dem Detailbereich oder den Aktionen kommt:
   Arbeitsschritte im aufgeklappten Bereich klappen die Zeile nie zu und lösen keinen Zeilenklick aus.
   ============================================================ */
export function zeilenklickErlaubt(ev) {
    const t = ev.target;
    return !(t.closest && t.closest('button, a, input, select, textarea, label, .mm-table__details, .mm-table__aktionen, .mm-table__aktionsspalte, .mm-table__auf'));
}

/* ============================================================
   START
   ============================================================ */
export function init(wurzel = document) {
    $$('[data-mm-formular]', wurzel).forEach(form => { steuerelemente(form).forEach(merkeOriginal); aktualisiere(form); });
    reiterStarten(wurzel);
    $$('input[data-mm-suche]', wurzel).forEach(sucheVorbereiten);
    $$('[data-mm-menu]', wurzel).forEach(b => {
        b.setAttribute('aria-haspopup', 'true');
        if (!b.hasAttribute('aria-expanded')) b.setAttribute('aria-expanded', 'false');
    });
    if (gestartet) return;
    gestartet = true;

    document.addEventListener('focusin', ev => merkeOriginal(ev.target), true);
    document.addEventListener('pointerdown', ev => merkeOriginal(ev.target), true);

    document.addEventListener('click', ev => {
        const t = ev.target.closest('button, a, [role="tab"], [role="option"]');
        if (!ev.target.closest('.mm-menu')) schliesseMenues();
        if (!ev.target.closest('.mm-search')) $$('input[data-mm-suche][aria-expanded="true"]').forEach(sucheSchliessen);
        if (!t) return;
        if (t.matches('[data-mm-menu]')) { ev.preventDefault(); menuUmschalten(t); return; }
        if (t.matches('[data-mm-kopieren]')) { ev.preventDefault(); kopieren(t); return; }
        if (t.matches('[data-mm-appbar-umschalter]')) {
            const leiste = t.closest('.mm-appbar');
            const auf = leiste.getAttribute('data-mm-offen') !== 'ja';
            leiste.setAttribute('data-mm-offen', auf ? 'ja' : 'nein');
            t.setAttribute('aria-expanded', String(auf));
            return;
        }
        if (t.matches('.mm-tabs [role="tab"]')) { ev.preventDefault(); reiterWaehlen(t); return; }
        if (t.matches('[role="option"].mm-search__treffer')) {
            const input = t.closest('.mm-search')?.querySelector('input[data-mm-suche]');
            if (input) sucheOeffnen(input, t);
            return;
        }
        const form = t.closest('[data-mm-formular]');
        if (t.matches('[data-mm-zuruecksetzen]')) {
            const el = t.closest('.mm-field')?.querySelector('[data-mm-vorgabe]');
            if (el) { merkeOriginal(el); setzeWert(el, el.getAttribute('data-mm-vorgabe')); el.focus(); }
            return;
        }
        if (!form) return;
        if (t.matches('[data-mm-verwerfen]')) { ev.preventDefault(); verwerfen(form); }
        else if (t.matches('[data-mm-speichern]')) { ev.preventDefault(); speichern(form); }
        else if (t.matches('[data-mm-bestaetigen]')) {
            ev.preventDefault();
            const dialog = t.closest('dialog');
            const liste = aenderungen(form).map(({ element, ...rest }) => rest);
            if (dialog) dialog.close();
            form.dispatchEvent(new CustomEvent('mm:speichern', { bubbles: true, detail: { aenderungen: liste } }));
        } else if (t.matches('[data-mm-abbrechen]')) { const dialog = t.closest('dialog'); if (dialog) { ev.preventDefault(); dialog.close(); } }
    });

    const beiEingabe = ev => {
        const el = ev.target;
        if (el.matches?.('input[data-mm-suche]')) { sucheZeigen(el); return; }
        const form = istEingabe(el) && el.closest('[data-mm-formular]');
        if (!form) return;
        if (el.closest('.mm-field')?.hasAttribute('data-mm-fehler')) fehler(el, null);
        aktualisiere(form);
    };
    document.addEventListener('input', beiEingabe);
    document.addEventListener('change', beiEingabe);

    // Formular nicht per Enter abschicken lassen, Speichern läuft über die Leiste
    document.addEventListener('submit', ev => {
        const form = ev.target.closest('[data-mm-formular]');
        if (form) { ev.preventDefault(); speichern(form); }
    });

    document.addEventListener('keydown', ev => {
        const el = ev.target;
        if (el.matches?.('input[data-mm-suche]')) { sucheTaste(el, ev); return; }
        if (el.matches?.('.mm-tabs [role="tab"]')) {
            const tabs = $$('[role="tab"]', el.closest('[role="tablist"]'));
            const i = tabs.indexOf(el);
            const ziel = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[ev.key];
            if (ziel !== undefined) { ev.preventDefault(); reiterWaehlen(tabs[(ziel + tabs.length) % tabs.length], true); }
            return;
        }
        const menue = el.closest?.('.mm-menu__liste');
        if (menue && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')) {
            ev.preventDefault();
            const eintraege = $$('a, button', menue);
            const i = eintraege.indexOf(el);
            eintraege[(i + (ev.key === 'ArrowDown' ? 1 : -1) + eintraege.length) % eintraege.length]?.focus();
            return;
        }
        if (ev.key === 'Escape') {
            const offen = document.querySelector('[data-mm-menu][aria-expanded="true"]');
            if (offen) { schliesseMenues(); offen.focus(); }
            return;
        }
        // „/“ springt in die Suche, außer beim Schreiben
        if (ev.key === '/' && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !el.isContentEditable && !istEingabe(el)) {
            const input = $$('input[data-mm-suche]').find(i => i.offsetParent !== null) || document.querySelector('input[data-mm-suche]');
            if (input) {
                ev.preventDefault();
                const leiste = input.closest('.mm-appbar');
                if (leiste && input.offsetParent === null) leiste.setAttribute('data-mm-offen', 'ja');
                input.focus();
                input.select();
            }
        }
    });

    window.addEventListener('beforeunload', ev => {
        if ($$('[data-mm-formular]').some(f => !f.hasAttribute('data-mm-nicht-warnen') && aenderungen(f).length)) {
            ev.preventDefault();
            ev.returnValue = '';
        }
    });
}

const api = { init, formular, fehler, suche, meldung, bestaetigen, zeilenklickErlaubt };
if (typeof window !== 'undefined') window.MaymentBausteine = api;
if (typeof document !== 'undefined' && !document.documentElement.hasAttribute('data-mm-manuell')) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init());
    else init();
}
export default api;
