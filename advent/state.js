const season = 2026;
const london = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London', year: 'numeric', month: 'numeric', day: 'numeric'
});
export function calendar(now = new Date()) {
  const parts = Object.fromEntries(london.formatToParts(now).map(part => [part.type, Number(part.value)]));
  const open = parts.year > season ? 25
    : parts.year === season && parts.month === 12 ? Math.min(parts.day, 25)
    : 0;
  // In December London midnight is UTC midnight.
  return { open, next: open === 25 ? null : Date.UTC(season, 11, open + 1) };
}

const prefix = 'fun-x:naughty-list:v1:';
export function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(prefix + key)) ?? fallback; }
  catch { return fallback; }
}
export function write(key, value) {
  try { localStorage.setItem(prefix + key, JSON.stringify(value)); return true; }
  catch { return false; }
}
export const badges = [
  ["Certified Naughty", 1, "Complete your first door", p => p.done.length >= 1],
  ["Sack Master", 5, "Score 80 in Stuff Santa's Sack", p => p.best[5] >= 80],
  ["Professional Bell Jingler", 3, "Score 80 in Jingle My Bells", p => p.best[3] >= 80],
  ["Mince Pie Menace", 8, "Score 90 catching mince pies", p => p.best[8] >= 90],
  ["Christmas Degenerate", 17, "Complete 10 doors", p => p.done.length >= 10],
  ["Santa's Favourite Disaster", 18, "Complete 20 doors", p => p.done.length >= 20],
  ["Festive Filth Champion", 25, "Complete all 25 doors", p => p.done.length === 25]
];
