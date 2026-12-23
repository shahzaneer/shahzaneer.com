export type Time = 'day' | 'night';
export type Season = 'winter' | 'spring' | 'monsoon' | 'summer';

const KEY = 'sz-theme';

export function autoTheme(now = new Date()): { time: Time; season: Season } {
  const h = now.getHours();
  const m = now.getMonth() + 1;
  return {
    time: h >= 6 && h < 18 ? 'day' : 'night',
    season: m >= 10 || m <= 2 ? 'winter' : m <= 4 ? 'spring' : m <= 6 ? 'summer' : 'monsoon',
  };
}

export function getTheme(): { time: Time; season: Season } {
  const d = document.documentElement.dataset;
  return { time: (d.time as Time) || 'day', season: (d.season as Season) || 'winter' };
}

function readSaved(): Partial<{ time: Time; season: Season }> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}') || {};
  } catch {
    return {};
  }
}

export function setTheme(next: { time?: Time; season?: Season; auto?: boolean }) {
  const root = document.documentElement;
  let saved = readSaved();
  if (next.auto) {
    saved = {};
  } else {
    if (next.time) saved.time = next.time;
    if (next.season) saved.season = next.season;
  }
  try {
    if (Object.keys(saved).length) localStorage.setItem(KEY, JSON.stringify(saved));
    else localStorage.removeItem(KEY);
  } catch {
    /* private mode: theme still changes for this page */
  }
  const auto = autoTheme();
  root.dataset.time = saved.time || auto.time;
  root.dataset.season = saved.season || auto.season;
  window.dispatchEvent(new CustomEvent('themechange', { detail: getTheme() }));
}
