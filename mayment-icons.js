/*
 * ============================================================
 * MAYMENT DESIGN SYSTEM — Sprite-Lader (ab v2.0.0)
 * ============================================================
 * Browser laden <use href="https://andere-domain/…svg#x"> nicht über Domaingrenzen. Dieses Modul holt den
 * Sprite einmal (CORS) aus derselben Version wie das Modul und fügt ihn unsichtbar in die Seite ein.
 * Danach funktionieren lokale Verweise:
 *
 *   <script type="module" src="https://ds.mayment.de/v2.0.0/mayment-icons.js"></script>
 *   <svg class="mm-icon mm-icon--20" aria-hidden="true"><use href="#mm-bearbeiten"/></svg>
 *
 * Oder gezielt:
 *   import { ladeSymbole, icon } from 'https://ds.mayment.de/v2.0.0/mayment-icons.js';
 *   await ladeSymbole();                      // optional: ladeSymbole('/eigener/pfad/mayment-icons.svg')
 *   el.innerHTML = icon('loeschen', { titel: 'Löschen', groesse: 20 });
 *
 * Rückfall ohne JavaScript bzw. ohne Abruf: Die App liefert icons/mayment-icons.svg aus ihrer festen
 * DS-Version selbst aus (gleicher Ursprung) und verweist mit <use href="/pfad/mayment-icons.svg#mm-…">.
 * Symbole als Text ohne Abruf: mayment-symbole.js.
 * ============================================================
 */

// Die Cache-Version des Skripts (z. B. mayment-icons.js?v=v2.0.0 in einer lokalen Kopie) gilt auch fürs Sprite,
// sonst hielte ein Browser nach einem DS-Wechsel ein altes Sprite fest. Ohne ?v= (ds.mayment.de/vX.Y.Z/) bleibt die Adresse gleich.
const STANDARD = (() => { const u = new URL('./icons/mayment-icons.svg', import.meta.url); u.search = new URL(import.meta.url).search; return u.href; })();
const KENNUNG = 'mm-symbole-sprite';
let laden = null;

const esc = s => String(s).replace(/[&<>"]/g, z => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[z]));
const GROESSEN = [16, 20, 24, 32];

/** Sprite einmal holen und einfügen; weitere Aufrufe geben dasselbe Versprechen zurück. */
export function ladeSymbole(url = STANDARD) {
    if (laden) return laden;
    if (typeof document === 'undefined') return Promise.resolve(false);
    if (document.getElementById(KENNUNG)) return (laden = Promise.resolve(true));
    laden = fetch(url, { mode: 'cors', credentials: 'omit' })
        .then(r => { if (!r.ok) throw new Error(`Symbole: HTTP ${r.status}`); return r.text(); })
        .then(text => {
            const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
            const svg = doc.documentElement;
            if (!svg || svg.nodeName !== 'svg' || doc.querySelector('parsererror')) throw new Error('Symbole: kein gültiges SVG');
            svg.querySelectorAll('script, foreignObject').forEach(e => e.remove());
            svg.id = KENNUNG;
            svg.setAttribute('aria-hidden', 'true');
            svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
            const einfuegen = () => document.body.prepend(document.importNode(svg, true));
            if (document.body) einfuegen(); else document.addEventListener('DOMContentLoaded', einfuegen, { once: true });
            return true;
        })
        .catch(fehler => { console.warn(fehler.message); laden = null; return false; });
    return laden;
}

/** Markup für ein Symbol aus dem Sprite; ohne titel dekorativ, mit titel als Bild mit Namen. */
export function icon(name, { klasse = '', titel = '', groesse = 0 } = {}) {
    const g = GROESSEN.includes(groesse) ? ` mm-icon--${groesse}` : '';
    const a11y = titel ? `role="img" aria-label="${esc(titel)}"` : 'aria-hidden="true"';
    return `<svg class="mm-icon${g}${klasse ? ' ' + esc(klasse) : ''}" ${a11y} focusable="false">`
        + `${titel ? `<title>${esc(titel)}</title>` : ''}<use href="#mm-${esc(name)}"/></svg>`;
}

// Beim Einbinden als <script type="module"> sofort laden.
if (typeof document !== 'undefined') ladeSymbole();

export default { ladeSymbole, icon };
