// Renders public/og.png (1200x630 social preview) from the built skyline.
// Run after `astro build`:  node scripts/make-og.mjs
import { readFileSync } from 'node:fs';
import sharp from 'sharp';

const html = readFileSync('dist/index.html', 'utf8');
let sky = html.match(/<svg class="skyline[\s\S]*?<\/svg>/)?.[0];
if (!sky) throw new Error('skyline not found in dist/index.html');
sky = sky.replace(/ data-astro-cid-[a-z0-9]+/g, '').replace(/<g class="tag"[\s\S]*?<\/g>/g, '');

// spring daytime palette, written out literally (no CSS variables for the renderer)
const css = `
.hill-far{fill:#93b79c}.hill-near{fill:#6fa274}.haze{opacity:.25}
.haze-stop-a{stop-color:#f6e3c4;stop-opacity:0}.haze-stop-b{stop-color:#f6e3c4;stop-opacity:.35}
.stone,.stone rect{fill:#b5482f}.stone-shade{fill:#94381f}.stone-deep{fill:#6e2615}
.marble,.marble rect{fill:#f6f1e7}.marble-shade{fill:#d6cbb8}.m-main{fill:#efe8d9}.m-shade,.m-band,.m-band rect{fill:#c9bca5}
.g-main,.g-main rect{fill:#c9965f}.g-shade{fill:#a4733f}.g-deep{fill:#6f4a26}.f-main{fill:#e6ebe7}.f-shade,.f-back{fill:#c6cfca}
.house{fill:#c7a37f}.parapet,.house-dome{fill:#b08a66}.tank{fill:#4d4a46}.win{fill:#7d6047}.tree{fill:#4f9a55}.blossom{fill:#f6a6c1}
.water-a{stop-color:#8fb8c0}.water-b{stop-color:#6f9aa4}.ripple{fill:#ffffff;opacity:.45}.gold{fill:#d9a425}
.glow{opacity:0}.clouds{display:none}`;
sky = sky.replace('<defs>', `<defs><style>${css}</style>`).replace('<svg class="skyline"', '<svg x="0" y="250" width="1200" height="380" class="skyline"');

const kite = (x, y, a, b, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0,16 L-6,26 L6,26Z" fill="${b}"/><path d="M0,-18 L16,0 L0,16 L-16,0Z" fill="${a}"/><path d="M0,-18 L16,0 L0,0Z" fill="${b}"/></g>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#74bddb"/><stop offset=".55" stop-color="#c3e5ee"/><stop offset="1" stop-color="#f4eed6"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#s)"/>
<circle cx="1040" cy="110" r="46" fill="#fff3c9"/>
${sky}
${kite(930, 190, '#ffb81c', '#b9432d', 1.6)}${kite(1010, 250, '#0f7f88', '#ffb81c', 1.2)}${kite(860, 270, '#d64b8a', '#f6f1e7', 1.1)}
<text x="70" y="128" font-family="Georgia, 'Times New Roman', serif" font-size="78" font-weight="700" fill="#1b2a30">Shahzaneer Ahmed</text>
<text x="72" y="186" font-family="Georgia, serif" font-style="italic" font-size="38" fill="#1b2a30">Cloud, DevOps &amp; Security Architect</text>
<text x="72" y="236" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="700" letter-spacing="3" fill="#a83a25">CKA · AWS SAA · TERRAFORM   ·   SHAHZANEER.COM</text>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile('public/og.png');
console.log('wrote public/og.png');
