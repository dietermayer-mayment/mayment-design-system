/*
 * ============================================================
 * MAYMENT DESIGN SYSTEM — Linien-Symbole (ab v1.7.0)
 * ============================================================
 * Ein Symbolsatz für alle Apps: gleiche Größe (Klasse mm-icon = 1em), gleiche Strichstärke (2),
 * Farbe aus dem Text (currentColor). Statt Emojis. ES-Modul ohne Abhängigkeiten, ohne DOM.
 *
 *   import { symbol } from 'https://ds.mayment.de/v1.7.0/mayment-symbole.js';
 *   knopf.innerHTML = symbol('auge') + 'Vorschau';             // dekorativ (aria-hidden)
 *   symbol('papierkorb', { titel: 'Löschen' })                  // eigenständig, mit Namen für Screenreader
 *
 * Ohne JavaScript (z. B. Blade): das SVG-Markup aus SYMBOLE kopieren:
 *   <svg class="mm-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
 *        stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">…Pfade…</svg>
 * ============================================================
 */

export const SYMBOLE = {
    info:         '<circle cx="12" cy="12" r="10"/><path d="M12 16v-5"/><path d="M12 8h.01"/>',
    mehr:         '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    beleg:        '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6"/><path d="M9 11h6"/><path d="M9 15h4"/>',
    auge:         '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    qr:           '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3z"/><path d="M21 14v.01"/><path d="M14 21h.01"/><path d="M21 21h-4v-4"/>',
    haken:        '<path d="M20 6 9 17l-5-5"/>',
    schliessen:   '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    stift:        '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    papierkorb:   '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>',
    'pfeil-rechts': '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    download:     '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
    warnung:      '<path d="M12 3 2 21h20z"/><path d="M12 10v4"/><path d="M12 18h.01"/>',
    kalender:     '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M8 3v4"/><path d="M16 3v4"/>',
    suche:        '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    zahnrad:      '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    person:       '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    menue:        '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
    schloss:      '<rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
};

const esc = s => String(s).replace(/[&<>"]/g, z => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[z]));

/** SVG-Markup eines Symbols; ohne titel dekorativ (aria-hidden), mit titel als Bild mit Namen */
export function symbol(name, { klasse = '', titel = '' } = {}) {
    const pfade = SYMBOLE[name];
    if (!pfade) throw new Error(`Unbekanntes Symbol: ${name}`);
    const a11y = titel ? `role="img" aria-label="${esc(titel)}"` : 'aria-hidden="true"';
    return `<svg class="mm-icon mm-icon-${name}${klasse ? ' ' + esc(klasse) : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" `
        + `stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${a11y} focusable="false">${titel ? `<title>${esc(titel)}</title>` : ''}${pfade}</svg>`;
}

export default { SYMBOLE, symbol };
