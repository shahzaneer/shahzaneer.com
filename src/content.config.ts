import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Every collection is "one file per entry". To add something new to the site,
 * copy an existing file in the same folder, change the frontmatter and save.
 * Dates are "YYYY-MM" strings, or "present".
 */

const month = z.string().regex(/^(\d{4}-\d{2}|present)$/, 'Use YYYY-MM or "present"');

const experience = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/experience' }),
  schema: z.object({
    company: z.string(),
    companyNote: z.string().optional(),
    url: z.string().url().optional(),
    kind: z.enum(['job', 'contract', 'internship', 'teaching']),
    employment: z.string(),
    location: z.string().optional(),
    roles: z
      .array(z.object({ title: z.string(), start: month, end: month, note: z.string().optional() }))
      .min(1),
    highlights: z.array(z.string()).default([]),
    stack: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    /** Chapter page branding. logo: path under /public (omit to show an empty logo slot). */
    logo: z.string().optional(),
    accent: z.string().default('#ff3d7f'),
    scene: z.enum(['margalla', 'clocktower', 'cathedral', 'school', 'cluster', 'gpu', 'classroom', 'code']).default('code'),
  }),
});

const education = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/education' }),
  schema: z.object({
    school: z.string(),
    credential: z.string(),
    city: z.string().optional(),
    start: month,
    end: month,
    grade: z.string().optional(),
    highlights: z.array(z.string()).default([]),
    /** Chapter page branding. logo: path under /public (omit to show an empty logo slot). */
    logo: z.string().optional(),
    accent: z.string().default('#ff3d7f'),
    scene: z.enum(['margalla', 'clocktower', 'cathedral', 'school', 'cluster', 'gpu', 'classroom', 'code']).default('code'),
  }),
});

const community = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/community' }),
  schema: z.object({
    role: z.string(),
    org: z.string(),
    start: month,
    end: month,
    summary: z.string(),
    link: z.string().url().optional(),
    featured: z.boolean().default(false),
    /** Slug of the education/experience chapter this belongs to, if any. */
    chapter: z.string().optional(),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    name: z.string(),
    summary: z.string(),
    repo: z.string().url().optional(),
    status: z.enum(['built', 'in-progress']),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    order: z.number().default(100),
    caseStudy: z.string().optional(),
  }),
});

const services = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/services' }),
  schema: z.object({
    title: z.string(),
    short: z.string(),
    order: z.number(),
    icon: z.enum(['cloud', 'k8s', 'shield', 'ai', 'llm', 'compliance', 'cost']),
    helpWith: z.array(z.string()),
    proof: z.array(z.string()),
  }),
});

const work = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    context: z.string(),
    /** professional = done in a job; personal = side project / open source */
    kind: z.enum(['professional', 'personal']).default('professional'),
    company: z.string().optional(),
    date: month,
    order: z.number(),
    tags: z.array(z.string()).default([]),
    metrics: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { experience, education, community, projects, services, work };
