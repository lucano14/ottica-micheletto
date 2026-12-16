// Frase "adesso siamo aperti / chiusi" per tutte le versioni finali, in italiano o in inglese secondo <html lang>.
// Scrive in ogni elemento con data-stato e segna con .oggi le righe [data-giorni] di oggi.
import { ORARI, CHIUSI, adessoInItalia } from './orari.js';

const IT = {
  giorni: ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'],
  ora: m => m % 60 ? `${Math.floor(m / 60)}.${String(m % 60).padStart(2, '0')}` : `${m / 60}`,
  aperto: f => `Adesso siamo aperti fino alle ${f}.`,
  oggi: (ri, i) => `Adesso siamo chiusi, ${ri ? 'riapriamo' : 'apriamo'} alle ${i}.`,
  poi: (k, g, i) => `Adesso siamo chiusi, riapriamo ${k === 1 ? 'domani' : g} alle ${i}.`,
  chiuso: 'Adesso siamo chiusi.',
};
const EN = {
  giorni: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  ora: m => { const h = Math.floor(m / 60), mm = m % 60; return `${h % 12 || 12}${mm ? '.' + String(mm).padStart(2, '0') : ''}${h < 12 ? 'am' : 'pm'}`; },
  aperto: f => `We're open now until ${f}.`,
  oggi: (ri, i) => `We're closed now. We ${ri ? 'reopen' : 'open'} at ${i}.`,
  poi: (k, g, i) => `We're closed now. We reopen ${k === 1 ? 'tomorrow' : 'on ' + g} at ${i}.`,
  chiuso: "We're closed now.",
};

// la data AAAA-MM-GG di k giorni dopo
const dopo = (data, k) => { const [a, m, g] = data.split('-').map(Number); return new Date(Date.UTC(a, m - 1, g + k)).toISOString().slice(0, 10); };
const orariDel = (g, data) => CHIUSI.includes(data) ? [] : ORARI[g];

// giorno 0 = domenica, minuti dalla mezzanotte, data di oggi; tutto in ora italiana
export function adesso(g, m, data, T = IT) {
  const oggi = orariDel(g, data);
  const aperto = oggi.find(([a, b]) => m >= a && m < b);
  if (aperto) return T.aperto(T.ora(aperto[1]));
  const prossimo = oggi.find(([a]) => a > m);
  if (prossimo) return T.oggi(oggi[0][0] < m, T.ora(prossimo[0]));
  for (let k = 1; k <= 7; k++) {
    const d = (g + k) % 7, orari = orariDel(d, dopo(data, k));
    if (orari.length) return T.poi(k, T.giorni[d], T.ora(orari[0][0]));
  }
  return T.chiuso;
}
// 15/12/2026 era un martedì
console.assert(adesso(2, 600, '2026-12-15') === 'Adesso siamo aperti fino alle 12.30.');
console.assert(adesso(2, 800, '2026-12-15') === 'Adesso siamo chiusi, riapriamo alle 15.');
console.assert(adesso(2, 500, '2026-12-15') === 'Adesso siamo chiusi, apriamo alle 9.30.');
console.assert(adesso(6, 1200, '2026-12-19') === 'Adesso siamo chiusi, riapriamo lunedì alle 15.');
console.assert(adesso(1, 1150, '2026-12-14') === 'Adesso siamo chiusi, riapriamo domani alle 9.30.');
console.assert(adesso(4, 1150, '2026-12-24') === 'Adesso siamo chiusi, riapriamo lunedì alle 15.');
console.assert(adesso(5, 600, '2026-12-25') === 'Adesso siamo chiusi, riapriamo lunedì alle 15.');
console.assert(adesso(2, 600, '2026-12-15', EN) === "We're open now until 12.30pm.");
console.assert(adesso(2, 800, '2026-12-15', EN) === "We're closed now. We reopen at 3pm.");
console.assert(adesso(2, 500, '2026-12-15', EN) === "We're closed now. We open at 9.30am.");
console.assert(adesso(6, 1200, '2026-12-19', EN) === "We're closed now. We reopen on Monday at 3pm.");
console.assert(adesso(1, 1150, '2026-12-14', EN) === "We're closed now. We reopen tomorrow at 9.30am.");
console.assert(dopo('2026-12-31', 1) === '2027-01-01');

const T = document.documentElement.lang.startsWith('en') ? EN : IT;
function aggiorna() {
  const { giorno, minuti, data } = adessoInItalia();
  const s = adesso(giorno, minuti, data, T);
  // scrive solo quando la frase cambia, così chi legge con lo screen reader non la risente ogni minuto
  document.querySelectorAll('[data-stato]').forEach(el => { if (el.textContent !== s) el.textContent = s; el.hidden = false; });
  document.querySelectorAll('[data-giorni]').forEach(el => el.classList.toggle('oggi', el.dataset.giorni.includes(giorno) && !CHIUSI.includes(data)));
}
aggiorna();
setInterval(aggiorna, 60000);
