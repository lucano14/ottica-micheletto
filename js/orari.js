// Shop opening hours in minutes from midnight, Europe/Rome time. Index 0 = Sunday.
// Giorni in cui il negozio resta chiuso oltre alla domenica (festivi, ferie), data italiana AAAA-MM-GG.
// shortcut: per ora solo Natale, Santo Stefano e Capodanno; il resto va chiesto al negozio e aggiornato ogni anno insieme agli orari su Google.
export const CHIUSI = ['2026-12-25', '2026-12-26', '2027-01-01'];

export const ORARI = [
  [],                            // domenica: chiuso
  [[900, 1140]],                 // lunedì 15:00–19:00
  [[570, 750], [900, 1140]],     // martedì–sabato 9:30–12:30, 15:00–19:00
  [[570, 750], [900, 1140]],
  [[570, 750], [900, 1140]],
  [[570, 750], [900, 1140]],
  [[570, 750], [900, 1140]],
];
// Weekday, minute of the day and date (YYYY-MM-DD) in Italy, whatever the visitor's own time zone.
export function adessoInItalia(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Rome', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(d).map(x => [x.type, x.value]));
  return {
    giorno: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday),
    minuti: +p.hour * 60 + +p.minute,
    data: `${p.year}-${p.month}-${p.day}`,
  };
}
console.assert(adessoInItalia(new Date('2026-12-24T23:30:00Z')).data === '2026-12-25');
