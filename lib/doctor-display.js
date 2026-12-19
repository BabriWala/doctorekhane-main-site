export const WEEKDAYS = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
export function sortChambers(chambers = []) {
  const minutes = time => { const [hour, minute] = String(time || '').split(':').map(Number); return Number.isFinite(hour + minute) ? hour * 60 + minute : 1440; };
  return [...chambers].sort((a, b) => WEEKDAYS.indexOf(a.day) - WEEKDAYS.indexOf(b.day) || minutes(a.from) - minutes(b.from));
}
export function numberedChambers(chambers = []) {
  const counts = {};
  return sortChambers(chambers).map(chamber => ({ ...chamber, chamberNumber: counts[chamber.day] = (counts[chamber.day] || 0) + 1 }));
}
export function formatTime(time) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(time || ""));
  if (!match) return time || "—";
  const hour = Number(match[1]);
  return `${String(hour % 12 || 12).padStart(2, "0")}:${match[2]} ${hour >= 12 ? "PM" : "AM"}`;
}

export function chamberTime(time, periods, locale, t) {
  if (periods?.length === 5) periods = periods.filter((_,i) => i !== 3);
  if (periods?.length !== 4) periods = ["05:00","12:00","15:00","20:00"];
  if ( !/^\d{1,2}:\d{2}$/.test(time)) return t(formatTime(time));
  const index = periods.findLastIndex(start => start <= time.padStart(5, '0'));
  const bn = locale.startsWith('bn');
  const label = (bn ? ['সকাল','দুপুর','বিকেল','রাত'] : ['Morning','Noon','Afternoon','Night'])[index < 0 ? 3 : index];
  const clock = formatTime(time);
  return bn ? label + ' ' + t(clock.slice(0,5)) : clock + ' (' + label + ')';
}
