/** Chapters: every school and every job gets its own branded page. Newest first everywhere. */
import { getCollection, type CollectionEntry } from 'astro:content';
import { monthKey } from './dates';

export type Chapter = {
  slug: string;
  kind: 'experience' | 'education';
  name: string;
  title: string;
  sub?: string;
  place?: string;
  employment?: string;
  jobKind?: CollectionEntry<'experience'>['data']['kind'];
  start: string;
  end: string;
  logo?: string;
  accent: string;
  scene: CollectionEntry<'education'>['data']['scene'];
  highlights: string[];
  roles?: CollectionEntry<'experience'>['data']['roles'];
  stack: string[];
  entry: CollectionEntry<'experience'> | CollectionEntry<'education'>;
};

export const byNewest = (a: { start: string; end: string }, b: { start: string; end: string }) =>
  monthKey(b.end) - monthKey(a.end) || monthKey(b.start) - monthKey(a.start);

export async function experienceChapters(): Promise<Chapter[]> {
  const items = await getCollection('experience', (e) => !e.data.draft);
  return items
    .map((e) => {
      const roles = [...e.data.roles].sort((a, b) => monthKey(b.start) - monthKey(a.start));
      const start = roles.reduce((m, r) => (monthKey(r.start) < monthKey(m) ? r.start : m), roles[0].start);
      const end = roles.reduce((m, r) => (monthKey(r.end) > monthKey(m) ? r.end : m), roles[0].end);
      return {
        slug: e.id,
        kind: 'experience' as const,
        name: e.data.company,
        title: roles[0].title,
        sub: e.data.companyNote,
        place: e.data.location,
        employment: e.data.employment,
        jobKind: e.data.kind,
        start,
        end,
        logo: e.data.logo,
        accent: e.data.accent,
        scene: e.data.scene,
        highlights: e.data.highlights,
        roles,
        stack: e.data.stack,
        entry: e,
      };
    })
    .sort(byNewest);
}

export async function educationChapters(): Promise<Chapter[]> {
  const items = await getCollection('education');
  return items
    .map((e) => ({
      slug: e.id,
      kind: 'education' as const,
      name: e.data.school,
      title: e.data.credential,
      sub: e.data.grade ? `Grade: ${e.data.grade}` : undefined,
      place: e.data.city,
      start: e.data.start,
      end: e.data.end,
      logo: e.data.logo,
      accent: e.data.accent,
      scene: e.data.scene,
      highlights: e.data.highlights,
      stack: [],
      entry: e,
    }))
    .sort(byNewest);
}

export async function allChapters(): Promise<Chapter[]> {
  return [...(await experienceChapters()), ...(await educationChapters())].sort(byNewest);
}
