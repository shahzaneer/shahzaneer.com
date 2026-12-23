const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-03" -> "Mar 2026"; "present" -> "Present" */
export function fmtMonth(m: string): string {
  if (m === 'present') return 'Present';
  const [y, mo] = m.split('-');
  return `${MONTHS[Number(mo) - 1]} ${y}`;
}

export function fmtRange(start: string, end: string): string {
  return `${fmtMonth(start)} – ${fmtMonth(end)}`;
}

/** Sortable number: "present" sorts last. */
export function monthKey(m: string): number {
  if (m === 'present') return 999999;
  const [y, mo] = m.split('-').map(Number);
  return y * 100 + mo;
}

export function year(m: string): string {
  return m === 'present' ? 'Now' : m.slice(0, 4);
}
