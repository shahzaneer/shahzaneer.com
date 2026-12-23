# shahzaneer.com

The personal site of **Shahzaneer Ahmed**, cloud, DevOps and security architect.

A fast, static site painted in **truck-art × neon**: bright truck-art colours by day, glowing neon signs by night.
The hero is an illustrated skyline (Minar-e-Pakistan, Badshahi Mosque, the GCU clock tower, Faisal Mosque on the
Margalla hills) with the work mixed in: server racks, a locked cloud, and a Kubernetes helm for a sun.
It changes with **day and night** and the **seasons**:

| Season  | Play |
|---------|------|
| Winter  | Smog over the city: move or swipe to clear it; it slowly creeps back |
| Spring  | Kite season: fly a kite and cut others; the sky heals itself like a ReplicaSet |
| Monsoon | Rain, with your cursor as an umbrella |
| Summer  | Birds circle and scatter by day; fireflies gather around you at night |

Games, all optional (no content is locked behind them):

- **Block the attack** and **Self-healing kites**: two 30-second games on the home page
- **Hidden terminal**: press `` ` `` anywhere (or use the footer button); try `help`, `kubectl get certs`
- **Cluster map**: every section is a node; visiting it brings the node up. All 7 up = "Cluster healthy"

The theme follows the visitor's clock and the calendar, and can be changed from the header.
All content works without JavaScript, and motion switches off for `prefers-reduced-motion`.

## Stack

- [Astro](https://astro.build) 5, TypeScript, static output, no framework runtime
- Hand-drawn SVG illustration; canvas for the play layer and games (games load only when played)
- Self-hosted fonts (Big Shoulders Display, Inter); no trackers, no cookies, no third-party requests
- Hosted on GitHub Pages, built and deployed by GitHub Actions on every push to `main`
  and every Monday (to refresh Medium posts and LeetCode stats)

## Updating content

Every piece of content is one Markdown file. To add something, copy a file in the same folder and edit it.
Dates are `YYYY-MM` or `present`.

| Folder | What it holds | Shows up on |
|---|---|---|
| `src/content/experience/` | jobs, contracts, internships, teaching (each gets a chapter page) | Experience, Journey, CV |
| `src/content/work/` | case studies (`kind: professional` or `personal`) | Work |
| `src/content/projects/` | side projects and open source | Work |
| `src/content/services/` | service areas | Services |
| `src/content/education/` | schools and degrees only (each gets a chapter page) | Education, Journey, CV |
| `src/content/community/` | community and leadership roles (`chapter: comsats` shows it on that chapter page) | Community, chapters, CV |
| `src/data/site.ts` | name, role, links, numbers, certifications, courses, skills, aspirations | everywhere |
| `public/brands/` | organisation logos used on chapter pages | chapters |

Chapter branding lives in each experience/education file: `logo` (a path under `public/`, leave out to show an
empty logo slot), `accent` (a colour) and `scene` (`margalla`, `clocktower`, `cathedral`, `school`, `cluster`,
`gpu`, `classroom` or `code`). Everything is listed newest first.

Writing is pulled from Medium at build time. If Medium is unreachable, a fallback list in `site.ts` is used.

## Run locally

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # type-check and build to dist/
```

Requires Node 22.

## Deploy

Push to `main`. The workflow in `.github/workflows/deploy.yml` builds the site and publishes it to GitHub Pages,
served at `shahzaneer.com` (see `public/CNAME`).
