// Mappa di Google solo dopo un sì: prima la pagina non contatta Google. Lo usano le due proposte; i testi stanno nelle pagine.
// La scelta resta nel browser sei mesi, poi si richiede, come dicono le linee guida del Garante del 2021.
const CHIAVE = 'mappa-google', DURATA = 184 * 864e5; // sei mesi pieni anche quando ne contengono tre da 31 giorni
const valida = (v, ora) => v && (v.scelta === 'si' || v.scelta === 'no') && ora - v.quando < DURATA ? v.scelta : null;
console.assert(valida({ scelta: 'si', quando: 0 }, 1) === 'si' && valida({ scelta: 'no', quando: 0 }, DURATA + 1) === null && valida({ scelta: 'boh', quando: 0 }, 1) === null && valida(null, 0) === null);

const banner = document.getElementById('consenso'), mappa = document.querySelector('.mappa');
if (banner && mappa) {
  const senza = mappa.querySelector('.senza'), pref = document.querySelector('.preferenze');
  const carica = () => {
    if (mappa.querySelector('iframe')) return;
    const f = document.createElement('iframe');
    Object.assign(f, { src: mappa.dataset.src, title: mappa.dataset.titolo, loading: 'lazy' });
    const aveva = senza.contains(document.activeElement);
    senza.hidden = true;
    mappa.append(f);
    if (aveva) f.focus({ preventScroll: true });
  };
  // la fascia tiene libero il suo spazio: il fondo della pagina può salire sopra di lei e il nome in apertura resta visibile
  const riserva = () => document.documentElement.style.setProperty('--banner', banner.hidden ? '0px' : Math.ceil(innerHeight - banner.getBoundingClientRect().top) + 'px');
  const mostra = si => { banner.hidden = !si; riserva(); };
  let daPref = false;
  const scegli = s => {
    try { localStorage.setItem(CHIAVE, JSON.stringify({ scelta: s, quando: Date.now() })); } catch {}
    // si torna a Preferenze cookie solo se la fascia è stata aperta da lì, senza far saltare la pagina
    if (daPref && banner.contains(document.activeElement)) pref.focus({ preventScroll: true });
    daPref = false;
    mostra(false);
    if (s === 'si') carica();
    else { mappa.querySelector('iframe')?.remove(); senza.hidden = false; }
  };
  let scelta = null;
  try { scelta = valida(JSON.parse(localStorage.getItem(CHIAVE)), Date.now()); if (!scelta) localStorage.removeItem(CHIAVE); } catch {}
  if (scelta === 'si') carica();
  else if (!scelta) mostra(true);
  addEventListener('resize', riserva, { passive: true });
  new ResizeObserver(riserva).observe(banner);
  // con la fascia aperta un campo che finisce sotto di lei sale quanto basta: il browser per i campi di testo mostra solo il cursore
  addEventListener('focusin', e => { if (!banner.hidden && !banner.contains(e.target) && e.target.getBoundingClientRect().bottom + 8 > banner.getBoundingClientRect().top) e.target.scrollIntoView({ block: 'nearest' }); });
  senza.querySelector('button').hidden = false;
  addEventListener('click', e => { const b = e.target.closest('[data-mappa]'); if (b) scegli(b.dataset.mappa); });
  pref.hidden = false;
  pref.addEventListener('click', () => { daPref = true; mostra(true); banner.querySelector('button').focus({ preventScroll: true }); });
}
