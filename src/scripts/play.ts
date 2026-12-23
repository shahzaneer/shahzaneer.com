/**
 * The play layer on the home page: one canvas over the skyline.
 *
 *   winter   smog you wipe away with the pointer (it slowly creeps back)
 *   spring   kite flying: tap to launch, steer with the pointer, cross another kite to cut it
 *   monsoon  rain; the pointer is an umbrella; drops ripple on the river
 *   summer   day: black kites (birds) circle and scatter from the pointer
 *            night: fireflies gather around a still pointer
 *   night    stars and the odd shooting star, in every season but the monsoon
 *
 * Purely decorative: the canvas is aria-hidden, pointer-events go through to the links,
 * and nothing runs when the user prefers reduced motion or the hero is off screen.
 */
import { getTheme, type Season, type Time } from './theme';

type P = { x: number; y: number };
const TAU = Math.PI * 2;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function startPlay(hero: HTMLElement, canvas: HTMLCanvasElement, hint: HTMLElement | null) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    hint?.setAttribute('hidden', '');
    return;
  }

  const coarse = matchMedia('(pointer: coarse)').matches;
  let W = 0,
    H = 0,
    dpr = 1;
  let season: Season = 'winter';
  let time: Time = 'day';
  let running = false;
  let visible = true;
  let raf = 0;
  let last = performance.now();

  const pointer = { x: -999, y: -999, inside: false, lastMoved: 0, down: false };

  /* The open sky that is not behind the text: beside it on wide screens, below it on phones. */
  let sky = { x0: 0, x1: 0, y0: 0, y1: 0 };
  function measureSky() {
    const hr = hero.getBoundingClientRect();
    let right = 0,
      bottom = 0;
    hero.querySelectorAll('[data-hero-copy] > *').forEach((el) => {
      // measure the text itself, not the full-width block around it
      const range = document.createRange();
      range.selectNodeContents(el);
      const r = range.getBoundingClientRect();
      right = Math.max(right, r.right - hr.left);
      bottom = Math.max(bottom, r.bottom - hr.top);
    });
    if (W >= 900 && W - right > 260) sky = { x0: right + 50, x1: W - 40, y0: H * 0.12, y1: H * 0.5 };
    else {
      const y0 = Math.min(bottom + 30, H * 0.62);
      sky = { x0: 40, x1: W - 40, y0, y1: Math.max(y0 + 60, H * 0.74) };
    }
  }

  /* ---------------- sizing ---------------- */
  function resize() {
    const r = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.round(r.width);
    H = Math.round(r.height);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    measureSky();
    setup();
  }

  /* ---------------- stars (night) ---------------- */
  let stars: { x: number; y: number; r: number; p: number }[] = [];
  let shooting: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
  let nextShoot = 0;
  function setupStars() {
    const n = Math.round((W * H) / (coarse ? 9000 : 7000));
    stars = Array.from({ length: Math.min(n, 140) }, () => ({
      x: Math.random() * W,
      y: Math.random() * H * 0.55,
      r: rnd(0.4, 1.5),
      p: Math.random() * TAU,
    }));
  }
  function drawStars(t: number, dt: number) {
    for (const s of stars) {
      const a = 0.45 + 0.45 * Math.sin(t / 900 + s.p);
      ctx!.fillStyle = `rgba(255,244,214,${a})`;
      ctx!.beginPath();
      ctx!.arc(s.x, s.y, s.r, 0, TAU);
      ctx!.fill();
    }
    if (!shooting && t > nextShoot) {
      shooting = { x: rnd(W * 0.2, W), y: rnd(0, H * 0.25), vx: -rnd(0.5, 0.8), vy: rnd(0.18, 0.3), life: 1 };
      nextShoot = t + rnd(7000, 14000);
    }
    if (shooting) {
      const s = shooting;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt / 1100;
      const g = ctx!.createLinearGradient(s.x, s.y, s.x - s.vx * 160, s.y - s.vy * 160);
      g.addColorStop(0, `rgba(255,240,200,${Math.max(0, s.life)})`);
      g.addColorStop(1, 'rgba(255,240,200,0)');
      ctx!.strokeStyle = g;
      ctx!.lineWidth = 1.6;
      ctx!.beginPath();
      ctx!.moveTo(s.x, s.y);
      ctx!.lineTo(s.x - s.vx * 160, s.y - s.vy * 160);
      ctx!.stroke();
      if (s.life <= 0) shooting = null;
    }
  }

  /* ---------------- WINTER: smog ---------------- */
  const fog = document.createElement('canvas');
  const fctx = fog.getContext('2d')!;
  let fogBlobs: { x: number; y: number; r: number; v: number }[] = [];
  function fogGradient(alphaScale = 1) {
    const night = time === 'night';
    const c = night ? '58,50,92' : '196,202,226';
    const g = fctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, `rgba(${c},${0.18 * alphaScale})`);
    g.addColorStop(0.45, `rgba(${c},${0.55 * alphaScale})`);
    g.addColorStop(1, `rgba(${c},${0.86 * alphaScale})`);
    return g;
  }
  function setupFog() {
    // same backing resolution as the main canvas, so it is copied 1:1 (no moiré)
    fog.width = canvas.width;
    fog.height = canvas.height;
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fctx.globalCompositeOperation = 'source-over';
    fctx.clearRect(0, 0, W, H);
    fctx.fillStyle = fogGradient();
    fctx.fillRect(0, 0, W, H);
    fogBlobs = Array.from({ length: 7 }, () => ({
      x: Math.random() * W,
      y: rnd(H * 0.35, H * 0.95),
      r: rnd(120, 260),
      v: rnd(0.006, 0.018) * (Math.random() > 0.5 ? 1 : -1),
    }));
  }
  function wipe(x: number, y: number) {
    const rad = coarse ? 62 : 78;
    fctx.globalCompositeOperation = 'destination-out';
    const g = fctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, 'rgba(0,0,0,0.9)');
    g.addColorStop(0.6, 'rgba(0,0,0,0.45)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    fctx.fillStyle = g;
    fctx.beginPath();
    fctx.arc(x, y, rad, 0, TAU);
    fctx.fill();
    fctx.globalCompositeOperation = 'source-over';
  }
  let lastWipe: P | null = null;
  function wipeTo(x: number, y: number) {
    if (lastWipe) {
      const dx = x - lastWipe.x,
        dy = y - lastWipe.y;
      const steps = Math.ceil(Math.hypot(dx, dy) / 18);
      for (let i = 1; i <= steps; i++) wipe(lastWipe.x + (dx * i) / steps, lastWipe.y + (dy * i) / steps);
    } else wipe(x, y);
    lastWipe = { x, y };
  }
  function drawWinter(dt: number) {
    // smog slowly creeps back
    fctx.globalAlpha = Math.min(1, 0.0045 * (dt / 16));
    fctx.fillStyle = fogGradient();
    fctx.fillRect(0, 0, W, H);
    fctx.globalAlpha = 1;
    ctx!.save();
    ctx!.setTransform(1, 0, 0, 1, 0, 0);
    ctx!.drawImage(fog, 0, 0);
    ctx!.restore();
    // drifting banks give it life
    const c = time === 'night' ? '80,76,84' : '226,216,198';
    for (const b of fogBlobs) {
      b.x += b.v * dt;
      if (b.x - b.r > W) b.x = -b.r;
      if (b.x + b.r < 0) b.x = W + b.r;
      const g = ctx!.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      g.addColorStop(0, `rgba(${c},0.16)`);
      g.addColorStop(1, `rgba(${c},0)`);
      ctx!.fillStyle = g;
      ctx!.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
    }
  }

  /* ---------------- SPRING: kites ---------------- */
  type Kite = {
    x: number;
    y: number;
    ax: number;
    ay: number;
    c1: string;
    c2: string;
    phase: number;
    cx: number;
    cy: number;
    falling: boolean;
    vx: number;
    vy: number;
    rot: number;
    vr: number;
  };
  const kiteColours = [
    ['#ffb627', '#e63946'],
    ['#1c3fd1', '#ffb627'],
    ['#ff3d7f', '#ffffff'],
    ['#19c37d', '#ffb627'],
    ['#e63946', '#ffffff'],
    ['#22e1ff', '#1c3fd1'],
  ];
  let kites: Kite[] = [];
  let mine: Kite | null = null;
  let target: P | null = null;
  let cuts = 0;
  let pops: { x: number; y: number; life: number; text: string }[] = [];
  function newKite(fromEdge = false): Kite {
    const [c1, c2] = kiteColours[Math.floor(Math.random() * kiteColours.length)];
    const cx = rnd(sky.x0 + 40, sky.x1 - 40);
    const cy = rnd(sky.y0, sky.y1 - 20);
    return {
      x: fromEdge ? (Math.random() > 0.5 ? W + 40 : -40) : cx,
      y: cy,
      ax: rnd(W * 0.05, W * 0.95),
      ay: H * 0.86,
      c1,
      c2,
      phase: Math.random() * TAU,
      cx,
      cy,
      falling: false,
      vx: 0,
      vy: 0,
      rot: 0,
      vr: 0,
    };
  }
  function setupKites() {
    kites = Array.from({ length: coarse ? 2 : 3 }, () => newKite());
    mine = null;
    target = null;
  }
  function drawString(k: Kite, colour: string) {
    ctx!.strokeStyle = colour;
    ctx!.lineWidth = 1;
    ctx!.beginPath();
    ctx!.moveTo(k.ax, k.ay);
    const mx = (k.ax + k.x) / 2 + (k.x - k.ax) * 0.15;
    const my = Math.max(k.ay, k.y) - Math.abs(k.ax - k.x) * 0.05 + 30;
    ctx!.quadraticCurveTo(mx, my, k.x, k.y + 14);
    ctx!.stroke();
  }
  function drawKite(k: Kite, scale = 1) {
    const c = ctx!;
    c.save();
    c.translate(k.x, k.y);
    c.rotate(k.rot);
    c.scale(scale, scale);
    // tail (phumman)
    c.fillStyle = k.c2;
    c.beginPath();
    c.moveTo(0, 16);
    c.lineTo(-6, 26);
    c.lineTo(6, 26);
    c.closePath();
    c.fill();
    // body
    c.fillStyle = k.c1;
    c.beginPath();
    c.moveTo(0, -18);
    c.lineTo(16, 0);
    c.lineTo(0, 16);
    c.lineTo(-16, 0);
    c.closePath();
    c.fill();
    // two-tone panel
    c.fillStyle = k.c2;
    c.beginPath();
    c.moveTo(0, -18);
    c.lineTo(16, 0);
    c.lineTo(0, 0);
    c.closePath();
    c.fill();
    // spars
    c.strokeStyle = 'rgba(40,25,10,0.55)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(0, -18);
    c.lineTo(0, 16);
    c.moveTo(-16, 0);
    c.quadraticCurveTo(0, -9, 16, 0);
    c.stroke();
    c.restore();
  }
  function launch(p: P) {
    if (!mine) {
      const [c1, c2] = ['#ff3d7f', '#ffb627'];
      mine = { ...newKite(), x: p.x, y: H * 0.8, ax: clamp(p.x, 30, W - 30), ay: H * 0.9, c1, c2 };
    }
    target = { x: p.x, y: clamp(p.y, H * 0.08, H * 0.7) };
  }
  function drawSpring(t: number, dt: number) {
    const strCol = time === 'night' ? 'rgba(255,240,210,0.35)' : 'rgba(40,30,20,0.35)';
    for (let i = kites.length - 1; i >= 0; i--) {
      const k = kites[i];
      if (k.falling) {
        k.vy += 0.0009 * dt;
        k.x += k.vx * dt;
        k.y += k.vy * dt;
        k.rot += k.vr * dt;
        if (k.y > H + 40) {
          kites.splice(i, 1);
          // self-healing: like a ReplicaSet, the sky always gets its kites back
          setTimeout(() => {
            if (season !== 'spring') return;
            const nk = newKite(true);
            kites.push(nk);
            const want = coarse ? 2 : 3;
            pops.push({ x: nk.cx, y: nk.cy - 30, life: 1.4, text: `ReplicaSet restored ${Math.min(want, kites.filter((x) => !x.falling).length)}/${want}` });
          }, 1800);
          continue;
        }
      } else {
        // ease toward its own wandering spot
        k.phase += dt * 0.0006;
        const tx = k.cx + Math.sin(k.phase) * Math.min(60, (sky.x1 - sky.x0) / 6);
        const ty = k.cy + Math.sin(k.phase * 1.7) * 18;
        k.x += (tx - k.x) * 0.0016 * dt;
        k.y += (ty - k.y) * 0.0016 * dt;
        k.rot = Math.sin(t / 400 + k.phase) * 0.12;
        drawString(k, strCol);
      }
      drawKite(k);
    }
    if (mine) {
      if (target) {
        const pt = pointer.inside && !coarse ? { x: pointer.x, y: clamp(pointer.y, H * 0.08, H * 0.7) } : target;
        mine.x += (pt.x - mine.x) * 0.004 * dt;
        mine.y += (pt.y - mine.y) * 0.004 * dt;
      }
      mine.rot = Math.sin(t / 300) * 0.1;
      drawString(mine, time === 'night' ? 'rgba(255,207,107,0.6)' : 'rgba(131,40,20,0.55)');
      drawKite(mine, 1.15);
      // bo kata!
      for (const k of kites) {
        if (k.falling) continue;
        if (Math.hypot(k.x - mine.x, k.y - mine.y) < 34) {
          k.falling = true;
          k.vx = (k.x - mine.x) * 0.004 + rnd(-0.05, 0.05);
          k.vy = -0.05;
          k.vr = rnd(-0.004, 0.004);
          cuts++;
          const want = coarse ? 2 : 3;
          pops.push({ x: k.x, y: k.y - 26, life: 1, text: `Bo kata! ${kites.filter((x) => !x.falling).length}/${want}` });
          setHint();
        }
      }
    }
    for (let i = pops.length - 1; i >= 0; i--) {
      const p = pops[i];
      p.life -= dt / 1300;
      p.y -= dt * 0.025;
      if (p.life <= 0) {
        pops.splice(i, 1);
        continue;
      }
      ctx!.globalAlpha = Math.min(1, p.life * 1.5);
      ctx!.font = '800 22px "Big Shoulders Display Variable", Impact, sans-serif';
      ctx!.textAlign = 'center';
      ctx!.fillStyle = time === 'night' ? '#ffb627' : '#d62839';
      ctx!.fillText(p.text, p.x, p.y);
      ctx!.globalAlpha = 1;
    }
  }

  /* ---------------- MONSOON: rain ---------------- */
  type Drop = { x: number; y: number; l: number; v: number };
  let drops: Drop[] = [];
  let splashes: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
  let ripplesM: { x: number; y: number; r: number; life: number }[] = [];
  let umbrellaUntil = 0;
  const wind = 0.18;
  function setupRain() {
    const n = coarse ? 90 : 170;
    drops = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, l: rnd(10, 22), v: rnd(0.7, 1.15) }));
    splashes = [];
    ripplesM = [];
  }
  function drawMonsoon(t: number, dt: number) {
    const night = time === 'night';
    const showUmbrella = pointer.inside && (!coarse || t < umbrellaUntil);
    const ux = pointer.x,
      uy = pointer.y,
      ur = coarse ? 46 : 54;
    ctx!.strokeStyle = night ? 'rgba(170,190,205,0.38)' : 'rgba(225,235,245,0.6)';
    ctx!.lineWidth = 1.1;
    ctx!.beginPath();
    for (const d of drops) {
      d.y += d.v * dt;
      d.x += d.v * wind * dt;
      // umbrella deflects drops hitting its canopy
      if (showUmbrella) {
        const dx = d.x - ux,
          dy = d.y - uy;
        if (dy < 0 && dy > -ur && Math.abs(dx) < ur && dx * dx + dy * dy < ur * ur) {
          for (let i = 0; i < 2; i++)
            splashes.push({ x: d.x, y: d.y, vx: (dx > 0 ? 1 : -1) * rnd(0.05, 0.18), vy: -rnd(0.05, 0.15), life: 1 });
          d.y = -rnd(0, 60);
          d.x = Math.random() * W;
          continue;
        }
      }
      if (d.y > H * rnd(0.9, 1)) {
        if (Math.random() < 0.35) ripplesM.push({ x: d.x, y: rnd(H * 0.92, H * 0.995), r: 1, life: 1 });
        d.y = -rnd(0, 40);
        d.x = Math.random() * W * 1.1 - W * 0.1;
      }
      ctx!.moveTo(d.x, d.y);
      ctx!.lineTo(d.x - d.l * wind, d.y - d.l);
    }
    ctx!.stroke();
    // splashes
    ctx!.fillStyle = night ? 'rgba(190,205,215,0.7)' : 'rgba(240,245,250,0.9)';
    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i];
      s.vy += 0.0008 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt / 450;
      if (s.life <= 0) {
        splashes.splice(i, 1);
        continue;
      }
      ctx!.fillRect(s.x, s.y, 1.6, 1.6);
    }
    // river ripples
    ctx!.lineWidth = 1;
    for (let i = ripplesM.length - 1; i >= 0; i--) {
      const r = ripplesM[i];
      r.r += dt * 0.02;
      r.life -= dt / 900;
      if (r.life <= 0) {
        ripplesM.splice(i, 1);
        continue;
      }
      ctx!.strokeStyle = `rgba(230,240,245,${r.life * 0.5})`;
      ctx!.beginPath();
      ctx!.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, TAU);
      ctx!.stroke();
    }
    if (ripplesM.length > 120) ripplesM.splice(0, ripplesM.length - 120);
    // the umbrella (a chhatri of its own)
    if (showUmbrella) {
      const c = ctx!;
      c.save();
      c.translate(ux, uy);
      c.fillStyle = '#e63946';
      c.beginPath();
      c.arc(0, 0, ur, Math.PI, 0);
      // scalloped edge
      for (let i = 0; i < 6; i++) {
        const x0 = ur - (i * 2 * ur) / 6;
        c.quadraticCurveTo(x0 - ur / 6, 9, x0 - (2 * ur) / 6, 0);
      }
      c.fill();
      c.fillStyle = '#ffb627';
      c.beginPath();
      c.moveTo(0, -ur);
      c.arc(0, 0, ur, -Math.PI / 2 - 0.35, -Math.PI / 2 + 0.35);
      c.closePath();
      c.fill();
      c.strokeStyle = '#3a2416';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, -ur - 4);
      c.lineTo(0, ur * 0.9);
      c.arc(-6, ur * 0.9, 6, 0, Math.PI);
      c.stroke();
      c.restore();
    }
  }

  /* ---------------- SUMMER: birds by day, fireflies by night ---------------- */
  type Bird = { cx: number; cy: number; rad: number; a: number; s: number; x: number; y: number; flee: number; fx: number; fy: number; flap: number };
  let birds: Bird[] = [];
  type Fly = { x: number; y: number; vx: number; vy: number; p: number };
  let flies: Fly[] = [];
  function setupSummer() {
    birds = Array.from({ length: coarse ? 5 : 8 }, (_, i) => {
      const cx = rnd(sky.x0 + 30, sky.x1 - 30);
      const cy = rnd(sky.y0 + 10, sky.y1 - 10);
      return { cx, cy, rad: rnd(30, Math.min(110, (sky.x1 - sky.x0) / 3)), a: Math.random() * TAU, s: rnd(0.0006, 0.0011) * (i % 2 ? 1 : -1), x: cx, y: cy, flee: 0, fx: 0, fy: 0, flap: Math.random() * TAU };
    });
    flies = Array.from({ length: coarse ? 26 : 44 }, () => ({
      x: Math.random() * W,
      y: rnd(H * 0.45, H * 0.95),
      vx: rnd(-0.03, 0.03),
      vy: rnd(-0.03, 0.03),
      p: Math.random() * TAU,
    }));
  }
  function drawBird(b: Bird, t: number) {
    const c = ctx!;
    const w = 13 + Math.sin(t / 140 + b.flap) * (b.flee > 0 ? 4 : 1.5);
    c.strokeStyle = 'rgba(48,36,30,0.85)';
    c.lineWidth = 2;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(b.x - w, b.y - 3 + Math.sin(t / 140 + b.flap) * 3);
    c.quadraticCurveTo(b.x - w / 2, b.y - 6, b.x, b.y);
    c.quadraticCurveTo(b.x + w / 2, b.y - 6, b.x + w, b.y - 3 + Math.sin(t / 140 + b.flap) * 3);
    c.stroke();
  }
  function drawSummer(t: number, dt: number) {
    if (time === 'day') {
      for (const b of birds) {
        const d = Math.hypot(b.x - pointer.x, b.y - pointer.y);
        if (pointer.inside && d < 95) {
          b.flee = 1;
          b.fx = (b.x - pointer.x) / (d || 1);
          b.fy = (b.y - pointer.y) / (d || 1);
        }
        if (b.flee > 0) {
          b.x += b.fx * 0.35 * dt;
          b.y += b.fy * 0.35 * dt - 0.05 * dt;
          b.flee -= dt / 1400;
        } else {
          b.a += b.s * dt;
          const tx = b.cx + Math.cos(b.a) * b.rad;
          const ty = b.cy + Math.sin(b.a) * b.rad * 0.45;
          b.x += (tx - b.x) * 0.002 * dt;
          b.y += (ty - b.y) * 0.002 * dt;
        }
        drawBird(b, t);
      }
    } else {
      for (const f of flies) {
        const dx = pointer.x - f.x,
          dy = pointer.y - f.y;
        const d = Math.hypot(dx, dy);
        const still = performance.now() - pointer.lastMoved > 250;
        if (pointer.inside && d < 170) {
          const pull = still ? 0.00006 : 0.00002;
          f.vx += dx * pull * dt;
          f.vy += dy * pull * dt;
        }
        f.vx += rnd(-0.004, 0.004);
        f.vy += rnd(-0.004, 0.004);
        f.vx *= 0.985;
        f.vy *= 0.985;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        if (f.x < 0 || f.x > W) f.vx *= -1;
        if (f.y < H * 0.25 || f.y > H) f.vy *= -1;
        const a = 0.35 + 0.65 * Math.max(0, Math.sin(t / 380 + f.p));
        const g = ctx!.createRadialGradient(f.x, f.y, 0, f.x, f.y, 9);
        g.addColorStop(0, `rgba(255,236,140,${a})`);
        g.addColorStop(1, 'rgba(255,236,140,0)');
        ctx!.fillStyle = g;
        ctx!.fillRect(f.x - 9, f.y - 9, 18, 18);
      }
    }
  }

  /* ---------------- hint text ---------------- */
  function setHint() {
    if (!hint) return;
    const touch = coarse;
    const text: Record<string, string> = {
      winter: touch ? 'Winter smog. Swipe sideways across the city to clear the air.' : 'Winter smog. Move across the city to clear the air.',
      spring:
        (touch ? 'Kite season. Tap the sky to fly a kite and tap again to steer.' : 'Kite season. Click the sky to fly a kite, then steer it.') +
        ' Cut a kite and watch the sky heal itself.' +
        (cuts ? ` Cut: ${cuts}` : ''),
      monsoon: touch ? 'Monsoon. Tap to open an umbrella.' : 'Monsoon. Your cursor is an umbrella.',
      summer: time === 'day' ? 'Summer. Birds circle in the heat. Get close and they scatter.' : 'Summer night. Hold still and the fireflies come to you.',
    };
    hint.textContent = text[season];
  }

  /* ---------------- lifecycle ---------------- */
  function setup() {
    const th = getTheme();
    season = th.season;
    time = th.time;
    setupStars();
    if (season === 'winter') setupFog();
    if (season === 'spring') setupKites();
    if (season === 'monsoon') setupRain();
    if (season === 'summer') setupSummer();
    lastWipe = null;
    setHint();
  }

  function frame(t: number) {
    const dt = Math.min(48, t - last);
    last = t;
    ctx!.clearRect(0, 0, W, H);
    if (time === 'night' && season !== 'monsoon') drawStars(t, dt);
    if (season === 'winter') drawWinter(dt);
    else if (season === 'spring') drawSpring(t, dt);
    else if (season === 'monsoon') drawMonsoon(t, dt);
    else drawSummer(t, dt);
    raf = requestAnimationFrame(frame);
  }
  function play() {
    if (running || !visible || document.hidden) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function pause() {
    running = false;
    cancelAnimationFrame(raf);
  }

  /* ---------------- input ---------------- */
  const local = (e: PointerEvent): P => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const onInteractive = (e: Event) => !!(e.target as Element | null)?.closest?.('a, button, summary, input, [role="button"]');

  hero.addEventListener('pointermove', (e) => {
    const p = local(e);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.inside = true;
    pointer.lastMoved = performance.now();
    if (season === 'winter' && (e.pointerType === 'mouse' || pointer.down)) wipeTo(p.x, p.y);
  });
  hero.addEventListener('pointerdown', (e) => {
    const p = local(e);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.inside = true;
    pointer.down = true;
    pointer.lastMoved = performance.now();
    lastWipe = null;
    if (season === 'winter') wipeTo(p.x, p.y);
    if (season === 'spring' && !onInteractive(e)) launch(p);
    if (season === 'monsoon') umbrellaUntil = performance.now() + 2500;
  });
  const up = () => {
    pointer.down = false;
    lastWipe = null;
  };
  hero.addEventListener('pointerup', up);
  hero.addEventListener('pointercancel', up);
  hero.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') pointer.inside = false;
    up();
  });

  window.addEventListener('themechange', () => setup());
  new ResizeObserver(() => resize()).observe(hero);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    visible ? play() : pause();
  }).observe(hero);
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));

  resize();
  play();
  // web fonts change the size of the text block; measure again once they are in
  document.fonts?.ready.then(() => {
    measureSky();
    if (season === 'spring' || season === 'summer') setup();
  });
}
