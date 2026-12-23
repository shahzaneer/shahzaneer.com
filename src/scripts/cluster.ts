/**
 * Cluster map progress: each section is a node; visiting it brings the node up.
 * Stored only in this browser (localStorage). No accounts, nothing sent anywhere.
 */
export const NODES = [
  { id: 'services', label: 'Services', href: '/services' },
  { id: 'experience', label: 'Experience', href: '/experience' },
  { id: 'projects', label: 'Projects', href: '/projects' },
  { id: 'certifications', label: 'Certs', href: '/certifications' },
  { id: 'education', label: 'Education', href: '/education' },
  { id: 'community', label: 'Community', href: '/community' },
  { id: 'writing', label: 'Writing', href: '/writing' },
] as const;

const KEY = 'sz-cluster';

function read(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function write(ids: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    /* private mode: progress lasts for this page only */
  }
}

export function clusterStatus() {
  const on = new Set(read());
  const nodes = NODES.map((n) => ({ ...n, on: on.has(n.id) }));
  const count = nodes.filter((n) => n.on).length;
  return { nodes, count, total: NODES.length, done: count === NODES.length };
}

/** Returns true if this call brought the node up for the first time. */
export function markVisited(id: string): boolean {
  if (!NODES.some((n) => n.id === id)) return false;
  const ids = read();
  if (ids.includes(id)) return false;
  ids.push(id);
  write(ids);
  window.dispatchEvent(new CustomEvent('clusterchange'));
  return true;
}

export function resetCluster() {
  write([]);
  window.dispatchEvent(new CustomEvent('clusterchange'));
}
