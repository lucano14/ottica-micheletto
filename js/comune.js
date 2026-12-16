// Frase "adesso siamo aperti / chiusi" per tutte le versioni finali.
// Scrive in ogni elemento con data-stato e segna con .oggi le righe [data-giorni] di oggi.
import { ORARI, adessoInItalia } from './orari.js';

const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
const ora = m => m % 60 ? `${Math.floor(m / 60)}.${String(m % 60).padStart(2, '0')}` : `${m / 60}`;

// giorno 0 = domenica, minuti dalla mezzanotte, ora italiana
export function adesso(g, m) {
  const oggi = ORARI[g];
  const aperto = oggi.find(([a, b]) => m >= a && m < b);
  if (aperto) return `Adesso siamo aperti fino alle ${ora(aperto[1])}.`;
  const dopo = oggi.find(([a]) => a > m);
  if (dopo) return `Adesso siamo chiusi, ${oggi[0][0] < m ? 'riapriamo' : 'apriamo'} alle ${ora(dopo[0])}.`;
  for (let k = 1; k <= 7; k++) {
    const d = (g + k) % 7;
    if (ORARI[d].length) return `Adesso siamo chiusi, riapriamo ${k === 1 ? 'domani' : GIORNI[d]} alle ${ora(ORARI[d][0][0])}.`;
  }
  return 'Adesso siamo chiusi.';
}
console.assert(adesso(2, 600) === 'Adesso siamo aperti fino alle 12.30.');
console.assert(adesso(2, 800) === 'Adesso siamo chiusi, riapriamo alle 15.');
console.assert(adesso(2, 500) === 'Adesso siamo chiusi, apriamo alle 9.30.');
console.assert(adesso(6, 1200) === 'Adesso siamo chiusi, riapriamo lunedì alle 15.');
console.assert(adesso(1, 1150) === 'Adesso siamo chiusi, riapriamo domani alle 9.30.');

function aggiorna() {
  const { giorno, minuti } = adessoInItalia();
  const s = adesso(giorno, minuti);
  // scrive solo quando la frase cambia, così chi legge con lo screen reader non la risente ogni minuto
  document.querySelectorAll('[data-stato]').forEach(el => { if (el.textContent !== s) el.textContent = s; el.hidden = false; });
  document.querySelectorAll('[data-giorni]').forEach(el => el.classList.toggle('oggi', el.dataset.giorni.includes(giorno)));
}
aggiorna();
setInterval(aggiorna, 60000);
