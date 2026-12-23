/**
 * Two short arcade games (about 30 seconds each). Each teaches one real idea:
 *   firewall  block attacks without blocking real users (least privilege, false positives)
 *   kites     self-healing: declare 3 replicas, the system keeps 3 alive
 * Play with mouse, touch, or keyboard (Space / Enter acts on the nearest target).
 */

type UI = {
  score: (text: string) => void;
  end: (title: string, text: string) => void;
};

const TAU = Math.PI * 2;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

function setup(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const r = canvas.getBoundingClientRect();
  const W = Math.round(r.width);
  const H = Math.round(r.height);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, W, H };
}

function pointerPos(canvas: HTMLCanvasElement, e: PointerEvent) {
  const r = canvas.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

const night = () => document.documentElement.dataset.time === 'night';

type Fx = { x: number; y: number; text: string; col: string; life: number };
function drawFx(ctx: CanvasRenderingContext2D, fx: Fx[], dt: number) {
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i];
    f.life -= dt / 900;
    f.y -= dt * 0.03;
    if (f.life <= 0) {
      fx.splice(i, 1);
      continue;
    }
    ctx.globalAlpha = Math.min(1, f.life * 1.6);
    ctx.font = '800 17px "Big Shoulders Display Variable", Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = f.col;
    ctx.fillText(f.text, f.x, f.y);
    ctx.globalAlpha = 1;
  }
}

/* ======================================================================
   BLOCK THE ATTACK
   ====================================================================== */
export function startFirewall(canvas: HTMLCanvasElement, ui: UI) {
  const { ctx, W, H } = setup(canvas);
  const bad = ['SQLi', 'DDoS', 'XSS', 'bot', 'brute force', 'stolen key', 'RCE'];
  const good = ['GET /', 'login', 'API call', 'checkout', 'user'];
  type Pk = { x: number; y: number; v: number; bad: boolean; label: string; r: number };
  const pk: Pk[] = [];
  const fx: Fx[] = [];
  const gateX = Math.max(54, W * 0.1);
  const DURATION = 30000;
  let t0 = performance.now();
  let last = t0;
  let nextSpawn = 0;
  let blocked = 0;
  let falsePos = 0;
  let breaches = 0;
  let served = 0;
  let over = false;
  let raf = 0;

  const spawn = (elapsed: number) => {
    const isBad = Math.random() < 0.68;
    pk.push({
      x: W + 30,
      y: rnd(36, H - 30),
      v: rnd(0.09, 0.14) + (elapsed / DURATION) * 0.12,
      bad: isBad,
      label: isBad ? pick(bad) : pick(good),
      r: 16,
    });
  };

  const hit = (p: Pk) => {
    pk.splice(pk.indexOf(p), 1);
    if (p.bad) {
      blocked++;
      fx.push({ x: p.x, y: p.y - 18, text: 'Blocked ✓', col: '#19c37d', life: 1 });
    } else {
      falsePos++;
      fx.push({ x: p.x, y: p.y - 18, text: 'Real user blocked!', col: '#ffb627', life: 1.2 });
    }
    report();
  };

  const report = () => ui.score(`Blocked ${blocked} · Breaches ${breaches}/3 · False alarms ${falsePos}`);

  const onDown = (e: PointerEvent) => {
    if (over) return;
    const p = pointerPos(canvas, e);
    let best: Pk | null = null;
    let bd = 40;
    for (const q of pk) {
      const d = Math.hypot(q.x - p.x, q.y - p.y);
      if (d < bd) {
        bd = d;
        best = q;
      }
    }
    if (best) hit(best);
  };
  const onKey = (e: KeyboardEvent) => {
    if (over || (e.key !== ' ' && e.key !== 'Enter')) return;
    e.preventDefault();
    const front = pk.filter((q) => q.bad).sort((a, b) => a.x - b.x)[0];
    if (front) hit(front);
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('keydown', onKey);

  const drawShield = (n: boolean) => {
    ctx.save();
    ctx.translate(gateX, H / 2);
    ctx.beginPath();
    ctx.moveTo(0, -46);
    ctx.lineTo(34, -32);
    ctx.lineTo(34, 4);
    ctx.quadraticCurveTo(34, 34, 0, 50);
    ctx.quadraticCurveTo(-34, 34, -34, 4);
    ctx.lineTo(-34, -32);
    ctx.closePath();
    ctx.fillStyle = n ? 'rgba(25,195,125,0.18)' : '#2ec45f';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = n ? '#19c37d' : '#1b1b3a';
    if (n) {
      ctx.shadowColor = '#19c37d';
      ctx.shadowBlur = 16;
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.moveTo(-13, 2);
    ctx.lineTo(-3, 13);
    ctx.lineTo(16, -11);
    ctx.lineWidth = 5;
    ctx.strokeStyle = n ? '#19c37d' : '#fff';
    ctx.stroke();
    ctx.restore();
  };

  const frame = (now: number) => {
    const dt = Math.min(48, now - last);
    last = now;
    const elapsed = now - t0;
    const n = night();
    ctx.clearRect(0, 0, W, H);

    // the wall
    ctx.fillStyle = n ? 'rgba(34,225,255,0.08)' : 'rgba(28,63,209,0.08)';
    ctx.fillRect(0, 0, gateX, H);
    ctx.strokeStyle = n ? 'rgba(34,225,255,0.5)' : 'rgba(27,27,58,0.35)';
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.moveTo(gateX + 40, 0);
    ctx.lineTo(gateX + 40, H);
    ctx.stroke();
    ctx.setLineDash([]);
    drawShield(n);

    if (!over && elapsed > nextSpawn) {
      spawn(elapsed);
      nextSpawn = elapsed + Math.max(380, 1000 - elapsed / 40);
    }

    for (let i = pk.length - 1; i >= 0; i--) {
      const p = pk[i];
      if (!over) p.x -= p.v * dt;
      if (p.x < gateX + 40) {
        pk.splice(i, 1);
        if (p.bad) {
          breaches++;
          fx.push({ x: gateX + 60, y: p.y, text: 'Breach!', col: '#ff3d55', life: 1 });
        } else {
          served++;
        }
        report();
        continue;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      if (p.bad) {
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#ff3d55';
        if (n) {
          ctx.shadowColor = '#ff3d55';
          ctx.shadowBlur = 12;
        }
        ctx.fillRect(-12, -12, 24, 24);
        ctx.rotate(-Math.PI / 4);
      } else {
        ctx.fillStyle = n ? '#22e1ff' : '#1c3fd1';
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, TAU);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.font = '700 12px ui-monospace, Consolas, monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = p.bad ? (n ? '#ff8a9a' : '#b3172a') : n ? '#bff6ff' : '#1c3fd1';
      ctx.fillText(p.label, 18, 4);
      ctx.restore();
    }
    drawFx(ctx, fx, dt);

    // timer bar
    const left = Math.max(0, 1 - elapsed / DURATION);
    ctx.fillStyle = n ? '#ff3d7f' : '#e63946';
    ctx.fillRect(0, H - 4, W * left, 4);

    if (!over && (elapsed >= DURATION || breaches >= 3)) {
      over = true;
      const won = breaches < 3;
      ui.end(
        won ? `Gate held. ${blocked} attacks blocked.` : `Breached after ${blocked} blocks.`,
        `${falsePos ? `${falsePos} real ${falsePos === 1 ? 'user was' : 'users were'} blocked by mistake. ` : 'No real users blocked. '}` +
          'That is the real job in security: stop the attacks without getting in the way of the business. I do this with WAF rules, least-privilege IAM and scanning in every pipeline.',
      );
    }
    if (!over || fx.length) raf = requestAnimationFrame(frame);
  };
  report();
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('keydown', onKey);
  };
}

/* ======================================================================
   SELF-HEALING KITES
   ====================================================================== */
export function startKites(canvas: HTMLCanvasElement, ui: UI) {
  const { ctx, W, H } = setup(canvas);
  const WANT = 3;
  type Kite = { x: number; y: number; hx: number; hy: number; c1: string; c2: string; phase: number; state: 'up' | 'falling' | 'rising'; vy: number; rot: number };
  type Rival = { x: number; y: number; target: number; v: number };
  const colours = [
    ['#ffb627', '#e63946'],
    ['#22e1ff', '#1c3fd1'],
    ['#19c37d', '#ffb627'],
  ];
  const slots = [0.25, 0.5, 0.75].map((f, i) => ({ hx: W * f, hy: H * (i === 1 ? 0.32 : 0.42) }));
  const kites: Kite[] = slots.map((s, i) => ({ x: s.hx, y: s.hy, hx: s.hx, hy: s.hy, c1: colours[i][0], c2: colours[i][1], phase: Math.random() * TAU, state: 'up', vy: 0, rot: 0 }));
  const rivals: Rival[] = [];
  const fx: Fx[] = [];
  const DURATION = 30000;
  let t0 = performance.now();
  let last = t0;
  let nextSpawn = 900;
  let cut = 0;
  let lost = 0;
  let healthy = 0;
  let over = false;
  let raf = 0;

  const ready = () => kites.filter((k) => k.state === 'up').length;
  const report = () => ui.score(`Rivals cut ${cut} · Replicas ${ready()}/${WANT} · Kites lost ${lost}`);

  const cutRival = (r: Rival) => {
    rivals.splice(rivals.indexOf(r), 1);
    cut++;
    fx.push({ x: r.x, y: r.y - 20, text: 'Bo kata!', col: '#ff3d7f', life: 1 });
    report();
  };
  const onDown = (e: PointerEvent) => {
    if (over) return;
    const p = pointerPos(canvas, e);
    let best: Rival | null = null;
    let bd = 44;
    for (const r of rivals) {
      const d = Math.hypot(r.x - p.x, r.y - p.y);
      if (d < bd) {
        bd = d;
        best = r;
      }
    }
    if (best) cutRival(best);
  };
  const onKey = (e: KeyboardEvent) => {
    if (over || (e.key !== ' ' && e.key !== 'Enter')) return;
    e.preventDefault();
    const near = rivals
      .map((r) => ({ r, d: Math.hypot(r.x - kites[r.target].x, r.y - kites[r.target].y) }))
      .sort((a, b) => a.d - b.d)[0];
    if (near) cutRival(near.r);
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('keydown', onKey);

  const drawKite = (x: number, y: number, rot: number, c1: string, c2: string, s = 1) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(s, s);
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.lineTo(-7, 30);
    ctx.lineTo(7, 30);
    ctx.fill();
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(18, 0);
    ctx.lineTo(0, 20);
    ctx.lineTo(-18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(18, 0);
    ctx.lineTo(0, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,20,40,0.6)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(18, 0);
    ctx.lineTo(0, 20);
    ctx.lineTo(-18, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  };

  const frame = (now: number) => {
    const dt = Math.min(48, now - last);
    last = now;
    const elapsed = now - t0;
    const n = night();
    ctx.clearRect(0, 0, W, H);

    if (!over && ready() === WANT) healthy += dt;

    if (!over && elapsed > nextSpawn) {
      const fromLeft = Math.random() < 0.5;
      rivals.push({ x: fromLeft ? -30 : W + 30, y: rnd(H * 0.12, H * 0.6), target: Math.floor(Math.random() * WANT), v: rnd(0.05, 0.08) + (elapsed / DURATION) * 0.06 });
      nextSpawn = elapsed + Math.max(650, 1700 - elapsed / 25);
    }

    // my kites and their strings
    kites.forEach((k, i) => {
      if (k.state === 'up') {
        k.phase += dt * 0.0012;
        k.x = k.hx + Math.sin(k.phase) * 14;
        k.y = k.hy + Math.sin(k.phase * 1.6) * 8;
        k.rot = Math.sin(k.phase * 2) * 0.12;
      } else if (k.state === 'falling') {
        k.vy += 0.0008 * dt;
        k.y += k.vy * dt;
        k.x += 0.05 * dt;
        k.rot += 0.004 * dt;
      } else {
        k.y += (k.hy - k.y) * 0.004 * dt;
        k.x += (k.hx - k.x) * 0.004 * dt;
        k.rot *= 0.9;
        if (Math.abs(k.y - k.hy) < 3) {
          k.state = 'up';
          fx.push({ x: k.hx, y: k.hy - 36, text: `ReplicaSet restored ${ready()}/${WANT}`, col: '#19c37d', life: 1.3 });
          report();
        }
      }
      if (k.state !== 'falling') {
        ctx.strokeStyle = n ? 'rgba(255,255,255,0.35)' : 'rgba(27,27,58,0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(W * (0.3 + i * 0.2), H + 4);
        ctx.quadraticCurveTo(k.x - 30, k.y + 90, k.x, k.y + 18);
        ctx.stroke();
      }
      if (k.state === 'falling' && k.y > H + 50) {
        // the controller notices and schedules a replacement
        const { hx } = k;
        k.state = 'rising';
        k.x = hx;
        k.y = H + 40;
        k.vy = 0;
        k.rot = 0;
      }
      drawKite(k.x, k.y, k.rot, k.c1, k.c2);
    });

    // rivals
    for (let i = rivals.length - 1; i >= 0; i--) {
      const r = rivals[i];
      const tk = kites[r.target];
      if (!over) {
        const dx = tk.x - r.x;
        const dy = tk.y - r.y;
        const d = Math.hypot(dx, dy) || 1;
        r.x += (dx / d) * r.v * dt;
        r.y += (dy / d) * r.v * dt;
        if (d < 26) {
          rivals.splice(i, 1);
          if (tk.state === 'up') {
            tk.state = 'falling';
            tk.vy = -0.04;
            lost++;
            fx.push({ x: tk.x, y: tk.y - 30, text: `Kite cut! ${ready()}/${WANT}`, col: '#ff3d55', life: 1.2 });
            report();
          }
          continue;
        }
      }
      drawKite(r.x, r.y, Math.sin(now / 200 + i) * 0.2, '#2b2b2b', '#ff3d55', 0.9);
      if (n) {
        ctx.strokeStyle = 'rgba(255,61,85,0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 26, 0, TAU);
        ctx.stroke();
      }
    }
    drawFx(ctx, fx, dt);

    const left = Math.max(0, 1 - elapsed / DURATION);
    ctx.fillStyle = n ? '#19c37d' : '#1c3fd1';
    ctx.fillRect(0, H - 4, W * left, 4);

    if (!over && elapsed >= DURATION) {
      over = true;
      const up = Math.round((healthy / DURATION) * 100);
      ui.end(
        `Uptime ${up}%. ${cut} rival kites cut.`,
        `You lost ${lost} ${lost === 1 ? 'kite' : 'kites'}, and every one came back on its own. That is how Kubernetes keeps services alive: declare 3 replicas and the controller keeps 3 running, whatever happens.`,
      );
    }
    if (!over || fx.length) raf = requestAnimationFrame(frame);
  };
  report();
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('keydown', onKey);
  };
}
