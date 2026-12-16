// Shop opening hours in minutes from midnight, Europe/Rome time. Index 0 = Sunday.
export const ORARI = [
  [],                            // domenica: chiuso
  [[900, 1140]],                 // lunedì 15:00–19:00
  [[570, 750], [900, 1140]],     // martedì–sabato 9:30–12:30, 15:00–19:00
  [[570, 750], [900, 1140]],
  [[570, 750], [900, 1140]],
  [[570, 750], [900, 1140]],
  [[570, 750], [900, 1140]],
];
const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
const hhmm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

// Status text for a given weekday (0–6) and minute of the day.
export function stato(giorno, minuti) {
  for (const [a, b] of ORARI[giorno]) {
    if (minuti >= a && minuti < b) return { aperto: true, testo: `Aperto ora · chiude alle ${hhmm(b)}` };
  }
  const dopo = ORARI[giorno].find(([a]) => a > minuti);
  if (dopo) return { aperto: false, testo: `Chiuso · riapre alle ${hhmm(dopo[0])}` };
  for (let k = 1; k <= 7; k++) {
    const g = (giorno + k) % 7;
    if (ORARI[g].length) return { aperto: false, testo: `Chiuso · riapre ${k === 1 ? 'domani' : GIORNI[g]} alle ${hhmm(ORARI[g][0][0])}` };
  }
  return { aperto: false, testo: 'Chiuso' };
}

// Weekday and minute of the day in Italy, whatever the visitor's own time zone.
export function adessoInItalia(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Rome', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(d).map(x => [x.type, x.value]));
  return { giorno: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), minuti: +p.hour * 60 + +p.minute };
}
