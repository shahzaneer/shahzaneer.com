# shahzaneer.com

The personal site of **Shahzaneer Ahmed**, cloud, DevOps and security architect.

A minimal, fast, static site with a playful layer on top: an illustrated skyline (Lahore's Minar-e-Pakistan,
Badshahi Mosque and GCU clock tower, with Islamabad's Faisal Mosque on the Margalla hills) that changes with
**day and night** and the **seasons**:

| Season  | Play |
|---------|------|
| Winter  | Smog over the city: move or swipe to clear it; it slowly creeps back |
| Spring  | Kite season: tap the sky to fly a kite, steer it, cross another kite to cut it |
| Monsoon | Rain, with your cursor as an umbrella; drops ripple on the river |
| Summer  | Birds circle and scatter by day; fireflies gather around you at night |

The theme follows the visitor's clock and the calendar, and can be changed from the header.
All content works without JavaScript, and the play layer switches off for `prefers-reduced-motion`.

## Stack

- [Astro](https://astro.build) 5, TypeScript, static output, no framework runtime
- Hand-drawn SVG illustration, one `<canvas>` for the play layer (about 5 KB of JavaScript gzipped)
- Self-hosted fonts (Fraunces, Inter); no trackers, no cookies, no third-party requests
- Hosted on GitHub Pages, built and deployed by GitHub Actions on every push to `main`
  and every Monday (to refresh Medium posts and LeetCode stats)

## Updating content

Every piece of content is one Markdown file. To add something, copy a file in the same folder and edit it.
Dates are `YYYY-MM` or `present`.

| Folder | What it holds | Shows up on |
|---|---|---|
| `src/content/experience/` | jobs, contracts, internships, teaching | Journey, CV |
| `src/content/work/` | case studies (`kind: professional` or `personal`) | Work |
| `src/content/projects/` | side projects and open source | Work |
| `src/content/services/` | service areas | Services |
| `src/content/education/` | schools and courses of study | Journey, CV |
| `src/content/community/` | community and leadership roles (`featured: true` to show on Journey) | Journey, CV |
| `src/data/site.ts` | name, role, links, headline numbers, certifications, skills, aspirations | everywhere |

Writing is pulled from Medium at build time. If Medium is unreachable, a fallback list in `site.ts` is used.

## Run locally

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # type-check and build to dist/
node scripts/make-og.mjs   # regenerate the social preview image after changing the skyline
```

Requires Node 22.

## Deploy

Push to `main`. The workflow in `.github/workflows/deploy.yml` builds the site and publishes it to GitHub Pages,
served at `shahzaneer.com` (see `public/CNAME`).
