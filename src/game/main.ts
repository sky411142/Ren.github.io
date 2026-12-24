import { drawCat, type Look, type Pose } from './cat';
import { BOWL, BOX, FLOOR, LABEL_FONT, P, SCREEN, WORLD, blob, drawBowl, drawBoxBack, drawBoxFront, drawHome, drawSky, oval, paper, plats, type Plat } from './scene';

export interface Zone { id: string; x0: number; x1: number; ax: number; ay: number; el: HTMLElement }
const GRAV = 2200, JUMP = 930, WALK = 330;
const load = (s: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export async function startGame(cv: HTMLCanvasElement, zones: Zone[], photoSrc: string, start: string) {
  const g = cv.getContext('2d')!;
  const [photo] = await Promise.all([load(photoSrc).catch(() => undefined), document.fonts.load(`44px ${LABEL_FONT}`, '小遊戲GKBWoomi 的遊樂間').catch(() => [])]);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hour = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };

  let W = 0, H = 0, dpr = 1, S = 1, vh = 900, y0 = 0, cam = 0, t = 0, narrow = false;
  let tiles: HTMLCanvasElement[] = [], tileS = 0, tileY = 0, tileH = 0;
  const TW = 1140;

  function build() {
    const s = Math.min(S, 1.9); if (Math.abs(s - tileS) < .01 && tileY === y0) return; tileS = s; tileY = Math.floor(y0); tileH = Math.ceil(vh) + 2;
    tiles = []; for (let i = 0; i < Math.ceil(WORLD / TW); i++) { const c = document.createElement('canvas'); c.width = Math.ceil((TW + 1) * s); c.height = Math.ceil(tileH * s); const x = c.getContext('2d')!; x.scale(s, s); x.translate(-i * TW, -tileY); x.beginPath(); x.rect(i * TW, tileY, TW + 1, tileH); x.clip(); drawHome(x, photo); tiles.push(c); }
  }
  function size() {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; dpr = Math.min(2, devicePixelRatio || 1); narrow = w < 720;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); W = cv.width; H = cv.height;
    vh = narrow ? 1000 : clamp(900, 640, 1000); S = H / vh; y0 = narrow ? -20 : 20; if (W / S > WORLD) S = W / WORLD;
    build(); cam = clampCam(cat.x - W / S / 2); place();
  }
  const clampCam = (x: number) => clamp(x, 0, WORLD - W / S);

  // ---- Woomi ----
  const s0 = zones.find((z) => z.id === start);
  const cat = { x: s0 ? (s0.x0 + s0.x1) / 2 : 340, y: s0 ? FLOOR : 500, vx: 0, vy: 0, on: (s0 ? plats[0] : plats[1]) as Plat | null, face: 1, drop: 0, leap: false, stride: 0, squash: 0 };
  let pose: Pose = 'stand', idle = 0, manual: Pose | null = null, happy = 0, bat = 0, eating = 0;
  let mouse = { on: false, sx: 0, sy: 0, moved: 0, touch: false }, goal: { x: number; y: number; run?: boolean } | null = null;
  const keys = new Set<string>();
  let toy: 'none' | 'wand' | 'yarn' = 'none';
  const yarn = { x: 3560, y: 600, vx: 0, vy: 0, r: 20, a: 0 }, trail: number[][] = [], feather = { x: 0, y: 0, vx: 0, vy: 0 };
  let snack = 0, bits: { x: number; y: number; vx: number; vy: number; l: number; k: 'heart' | 'z' | 'dust' }[] = [];
  const wake = () => { idle = 0; manual = null; };
  const heart = (n = 1) => { for (let i = 0; i < n; i++) bits.push({ x: cat.x + (Math.random() - .5) * 50, y: cat.y - 90, vx: (Math.random() - .5) * 40, vy: -60 - Math.random() * 40, l: 1.4, k: 'heart' }); };
  function hop(power = 1) { if (!cat.on) return; cat.vy = -JUMP * power; cat.on = null; cat.squash = -.6; wake(); }

  // 找路：平台當節點，跳得到的就連起來
  const gap = (a: Plat, b: Plat) => Math.max(0, b.x0 - a.x1, a.x0 - b.x1);
  const reach = (a: Plat, b: Plat) => a !== b && (b.y < a.y ? a.y - b.y <= 186 && gap(a, b) <= 150 : gap(a, b) <= 170);
  function route(from: Plat, to: Plat): Plat | null { const prev = new Map<Plat, Plat | null>([[from, null]]), q = [from]; while (q.length) { const a = q.shift()!; if (a === to) { let n = a; while (prev.get(n) !== from) { const p = prev.get(n); if (!p) return null; n = p; } return n; } for (const b of plats) if (!prev.has(b) && reach(a, b)) { prev.set(b, a); q.push(b); } } return null; }
  const under = (x: number, y: number) => plats.filter((p) => x > p.x0 - 12 && x < p.x1 + 12 && p.y >= y - 26).sort((a, b) => a.y - b.y)[0] ?? plats[0];
  function leapTo(b: Plat, tx: number) { const rise = Math.max(0, cat.y - b.y), fall = Math.max(0, b.y - cat.y), v = Math.sqrt(2 * GRAV * (rise + 34)), time = v / GRAV + Math.sqrt(2 * (34 + fall) / GRAV); cat.vy = -v; cat.vx = (clamp(tx, b.x0 + 22, b.x1 - 22) - cat.x) / time; cat.on = null; cat.leap = true; cat.squash = -.6; if (Math.abs(cat.vx) > 12) cat.face = Math.sign(cat.vx); }
  /** 往目標走一步，回傳是否到了 */
  function seek(gx: number, gy: number, d: number, near = 34) {
    if (!cat.on) return false; gx = clamp(gx, 50, WORLD - 50);
    const to = under(gx, gy), next = to === cat.on ? null : route(cat.on, to); let x = gx;
    if (next) {
      const a = cat.on, l = Math.max(a.x0, next.x0) + 18, r = Math.min(a.x1, next.x1) - 18;
      x = r > l ? clamp(clamp(cat.x, l, r) * .6 + clamp(gx, l, r) * .4, l, r) : next.x0 > a.x1 - 30 ? a.x1 - 12 : a.x0 + 12;
      if (Math.abs(x - cat.x) < 16) { if (next.y > cat.y && r > l) { cat.on = null; cat.drop = .22; cat.vy = 60; cat.vx = 0; cat.leap = true; } else leapTo(next, clamp(gx, next.x0 + 30, next.x1 - 30)); return false; }
    } else if (Math.abs(x - cat.x) < near) { cat.vx *= Math.exp(-d * 16); return true; }
    const dx = x - cat.x, sp = Math.min(WALK * (Math.abs(dx) > 420 ? 1.7 : 1), 90 + Math.abs(dx) * 3.2); cat.vx += (Math.sign(dx) * sp - cat.vx) * (1 - Math.exp(-d * 10)); cat.face = Math.sign(dx); return false;
  }

  function step(d: number) {
    t += d; const L = keys.has('ArrowLeft'), R = keys.has('ArrowRight'), mx = cam + mouse.sx / S, my = y0 + mouse.sy / S;
    let busy = false; bat = Math.max(0, bat - d); happy = Math.max(0, happy - d * .5); eating = Math.max(0, eating - d); cat.squash *= Math.exp(-d * 11); mouse.moved += d;
    if (toy === 'wand' && mouse.on) { feather.vx += ((mx - feather.x) * 90 - feather.vx * 9) * d; feather.vy += ((my + 62 - feather.y) * 90 - feather.vy * 9) * d; feather.x += feather.vx * d; feather.y += feather.vy * d; }
    if (L || R) { goal = null; wake(); busy = true; const v = (R ? 1 : 0) - (L ? 1 : 0); if (v) { cat.face = v; cat.leap = false; cat.vx += (v * WALK - cat.vx) * (1 - Math.exp(-d * (cat.on ? 12 : 6))); } }
    else if (cat.on && !cat.leap) {
      if (snack > 0 && !eating) { busy = true; wake(); if (seek(BOWL - 52, FLOOR, d, 14)) { cat.face = 1; eating = 2.6; } }
      else if (eating) { busy = true; wake(); cat.vx = 0; if (eating < .1) { snack = 0; happy = 1; heart(3); } }
      else if (goal) { busy = true; wake(); if (seek(goal.x, goal.y, d, 26)) goal = null; }
      else if (toy === 'yarn') { busy = true; wake(); if (seek(yarn.x - Math.sign(yarn.x - cat.x) * 20, FLOOR, d, 42) || (Math.abs(yarn.x - cat.x) < 48 && cat.y - yarn.y < 70)) { if (!bat) { bat = .5; const k = cat.face * (260 + Math.random() * 260); yarn.vx = yarn.x > 4380 ? -400 : yarn.x < 3120 ? 400 : k; yarn.vy = -260 - Math.random() * 260; } } }
      else if (mouse.on && !manual && (mouse.moved < 5 || (toy === 'wand' && mouse.moved < 12))) {
        busy = true; const w = toy === 'wand', tx = w ? feather.x : mx, ty = w ? feather.y : my, there = seek(tx, ty, d, w ? 40 : 46);
        if (Math.abs(tx - cat.x) > 4 && there) cat.face = Math.sign(tx - cat.x);
        if (there) { if (w && cat.y - ty > 105 && cat.y - ty < 260 && Math.random() < d * 2.6) { hop(clamp((cat.y - ty) / 230, .5, 1)); cat.vx = (tx - cat.x) * 1.6; } else if (mouse.moved < 1.4 || w) bat = .25; }
        if (mouse.moved < 1) wake();
      } else cat.vx *= Math.exp(-d * 14);
    }
    if (cat.on && Math.abs(cat.vx) < 8 && !busy) cat.vx = 0;
    // 物理
    cat.drop = Math.max(0, cat.drop - d); cat.x = clamp(cat.x + cat.vx * d, 48, WORLD - 48);
    if (cat.on) { if (cat.x < cat.on.x0 - 6 || cat.x > cat.on.x1 + 6) { cat.on = null; } }
    if (!cat.on) {
      const py = cat.y; cat.vy = Math.min(1500, cat.vy + GRAV * d); cat.y += cat.vy * d;
      if (cat.vy > 0) for (const p of plats) if (py <= p.y + 1 && cat.y >= p.y && cat.x > p.x0 - 6 && cat.x < p.x1 + 6 && (!cat.drop || p.y === FLOOR)) { cat.y = p.y; cat.on = p; cat.squash = Math.min(1, cat.vy / 900); if (cat.leap) cat.vx *= .3; if (cat.vy > 700) for (let i = 0; i < 4; i++) bits.push({ x: cat.x + (i - 1.5) * 16, y: p.y - 4, vx: (i - 1.5) * 50, vy: -30, l: .45, k: 'dust' }); cat.vy = 0; cat.leap = false; break; }
    }
    if (!busy && cat.on) idle += d;
    const moving = Math.abs(cat.vx) > 26; cat.stride += Math.abs(cat.vx) * d * .062 * Math.sign(cat.vx * cat.face || 1);
    pose = !cat.on ? 'jump' : moving ? 'run' : eating ? 'eat' : bat ? 'bat' : manual ?? (idle > 16 ? 'sleep' : idle > 7 && idle % 9 > 4 ? 'wash' : idle > 1.6 || Math.abs(cat.vx) < 26 && busy ? 'sit' : 'stand');
    if (pose === 'sleep' && Math.random() < d * .9) bits.push({ x: cat.x + cat.face * 34, y: cat.y - 48, vx: 10 * cat.face, vy: -26, l: 2.4, k: 'z' });
    // 毛線球
    if (toy === 'yarn') { yarn.vy += 1500 * d; yarn.x += yarn.vx * d; yarn.y += yarn.vy * d; if (yarn.y > FLOOR - yarn.r) { yarn.y = FLOOR - yarn.r; yarn.vy *= -.45; yarn.vx *= Math.exp(-d * 1.1); } if (yarn.x < 3060 || yarn.x > 4480) { yarn.vx *= -.8; yarn.x = clamp(yarn.x, 3060, 4480); } yarn.a += yarn.vx * d / yarn.r; const q = trail.at(-1); if (!q || Math.hypot(q[0] - yarn.x, q[1] - yarn.y) > 9) trail.push([yarn.x, yarn.y]); if (trail.length > 70) trail.shift(); }
    bits = bits.filter((b) => { b.l -= d; b.x += b.vx * d; b.y += b.vy * d; return b.l > 0; });
    // 鏡頭：Woomi 走出中間區域才跟
    const vw = W / S, dead = vw * (narrow ? .08 : .16), cx = cam + vw / 2; let to = cam; if (cat.x > cx + dead) to = cat.x - dead - vw / 2; if (cat.x < cx - dead) to = cat.x + dead - vw / 2;
    cam += (clampCam(to) - cam) * (1 - Math.exp(-d * 5));
  }

  // ---- 區域選單 ----
  let shown = '';
  function place() {
    const mx = cam + mouse.sx / S, my = y0 + mouse.sy / S, mine = zones.find((z) => cat.x > z.x0 && cat.x < z.x1), hover = mouse.on && !mouse.touch && my > 60 && toy === 'none' ? zones.find((z) => mx > z.x0 && mx < z.x1) : undefined;
    const list = narrow ? [mine] : [mine, hover]; const key = list.map((z) => z?.id).join();
    if (key !== shown) { shown = key; for (const z of zones) { const on = list.includes(z); z.el.classList.toggle('on', on); z.el.inert = !on; } document.querySelectorAll<HTMLElement>('[data-go]').forEach((b) => b.classList.toggle('here', b.dataset.go === mine?.id)); }
    if (!narrow) for (const z of zones) if (z.el.classList.contains('on')) { const w = z.el.offsetWidth, x = (z.ax - cam) * S / dpr - w / 2; z.el.style.transform = `translate(${Math.round(clamp(x, 12, cv.clientWidth - w - 12))}px,${Math.round((z.ay - y0) * S / dpr)}px)`; } else z.el.style.transform = `translate(${Math.round((z.ax - cam) * S / dpr - z.el.offsetWidth / 2)}px,${Math.round((z.ay - y0) * S / dpr)}px)`;
    else for (const z of zones) z.el.style.transform = '';
  }
  function tv() {
    const { x, y, w, h } = SCREEN; g.save(); g.beginPath(); g.roundRect(x, y, w, h, 10); g.clip();
    const c = (t * 46) % 120; for (let i = -1; i < 4; i++) { g.fillStyle = '#a9c48c'; g.fillRect(x + i * 120 - c, y + h - 30, 88, 40); g.fillStyle = '#e58b62'; g.fillRect(x + i * 120 - c, y + h - 34, 88, 6); g.fillStyle = '#f6cd63'; g.fill(oval(x + i * 120 - c + 104, y + h - 74, 6)); }
    const q = ((60 + c - 30) % 120) / 120, up = q > .36 && q < .92 ? Math.sin((q - .36) / .56 * Math.PI) * 48 : 0; g.translate(x + 64, y + h - 34 - up); g.scale(.42, .42); drawCat(g, { pose: up ? 'jump' : 'run', t, stride: t * 11, vy: up ? -200 : 0, eye: [0, 0], happy: 0, squash: 0 }); g.restore();
  }
  function draw() {
    if (!W) return; g.setTransform(S, 0, 0, S, -cam * S, -y0 * S); const vw = W / S;
    if (cam < 700) drawSky(g, calm ? 0 : t, hour(), cam * .25);
    for (let i = 0; i < tiles.length; i++) if (i * TW < cam + vw && (i + 1) * TW > cam) g.drawImage(tiles[i], i * TW, tileY, TW + 1, tileH);
    if (cam < 1700 && cam + vw > 1300) tv();
    const inBox = cat.on?.y === FLOOR && Math.abs(cat.x - BOX.x) < 62;
    if (cam + vw > 3400) { drawBoxBack(g); if (!inBox) drawBoxFront(g); drawBowl(g, snack > 0); }
    if (toy === 'yarn') { g.strokeStyle = P.coral; g.lineWidth = 3; g.lineCap = g.lineJoin = 'round'; g.beginPath(); trail.forEach(([x, y], i) => (i ? g.lineTo(x, y + 14) : g.moveTo(x, y + 14))); g.stroke(); g.save(); g.translate(yarn.x, yarn.y); g.rotate(yarn.a); paper(g, oval(0, 0, yarn.r), P.coral, 5); g.strokeStyle = '#2a2421'; g.lineWidth = 2; for (const k of [-10, -3, 4, 11]) { g.beginPath(); g.ellipse(k * .3, 0, Math.abs(k) + 3, 16, .5, 0, 7); g.stroke(); } g.restore(); }
    // Woomi
    g.fillStyle = 'rgba(42,36,33,.16)'; const ground = under(cat.x, cat.y - 4), hgt = ground.y - cat.y; g.fill(oval(cat.x, ground.y + 3, Math.max(12, 44 - hgt * .1), 5));
    const ex = mouse.on ? clamp((cam + mouse.sx / S - cat.x) / 220, -1, 1) * cat.face : Math.sin(t * .7) * .5, ey = mouse.on ? clamp((y0 + mouse.sy / S - cat.y + 70) / 220, -1, 1) : 0;
    g.save(); g.translate(cat.x, cat.y - (inBox ? 12 : 0)); g.scale(cat.face, 1); drawCat(g, { pose: inBox && pose !== 'sleep' ? 'sit' : pose, t, stride: cat.stride, vy: cat.vy, eye: [ex, ey], happy, squash: cat.squash } as Look); g.restore();
    if (inBox) drawBoxFront(g);
    for (const b of bits) { g.save(); g.translate(b.x, b.y); g.globalAlpha = Math.min(1, b.l * 2); if (b.k === 'heart') { paper(g, blob([[0, 12], [-13, 0], [-11, -11], [-3, -11], [0, -4], [3, -11], [11, -11], [13, 0]]), P.coral, 3); } else if (b.k === 'z') { g.font = `${22 + (2.4 - b.l) * 8}px ${LABEL_FONT}`; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#2a2421'; g.strokeText('z', 0, 0); g.fillStyle = '#fff'; g.fillText('z', 0, 0); } else { g.fillStyle = '#fbf8f1'; g.fill(oval(0, 0, 6 * b.l + 2)); } g.restore(); }
    if (toy === 'wand' && mouse.on) { const x = cam + mouse.sx / S, y = y0 + mouse.sy / S; g.lineCap = 'round'; for (const [c, w] of [['#2a2421', 11], [P.wood, 5]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x + 130, y - 70); g.lineTo(x, y); g.stroke(); } g.strokeStyle = '#2a2421'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 8, y + 40, feather.x, feather.y); g.stroke(); g.save(); g.translate(feather.x, feather.y); g.rotate(clamp(-feather.vx / 700, -1, 1)); for (const [r, c] of [[-.5, P.sun], [.5, P.teal], [0, P.coral]] as const) { g.save(); g.rotate(r); paper(g, blob([[0, 0], [-9, 16], [-5, 34], [0, 42], [5, 34], [9, 16]]), c, 4); g.restore(); } g.restore(); }
  }
  let last = 0, vis = true, raf = 0;
  function loop(n: number) { raf = 0; const d = Math.min(.05, (n - last) / 1000 || 0); last = n; const k = Math.ceil(d / .009); for (let i = 0; i < k; i++) step(d / k); draw(); place(); if (vis) raf = requestAnimationFrame(loop); }
  document.addEventListener('visibilitychange', () => { vis = !document.hidden; keys.clear(); if (vis && !raf) raf = requestAnimationFrame(loop); });

  // ---- 操作 ----
  const free = (e: Event) => !(e.target as HTMLElement).closest?.('a,button,dialog,input');
  function press(k: string) {
    if (k === 'ArrowLeft' || k === 'ArrowRight') { keys.add(k); mouse.on = false; }
    else if (k === ' ') { mouse.on = false; goal = null; if (keys.has('ArrowDown') && cat.on && cat.on.y !== FLOOR) { cat.on = null; cat.drop = .22; cat.vy = 60; wake(); } else hop(); }
    else if (k === 'ArrowDown') { keys.add(k); if (cat.on) { goal = null; mouse.on = false; manual = manual === 'wash' ? 'sleep' : 'wash'; idle = 0; cat.vx = 0; } }
  }
  addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowUp') { const z = zones.find((q) => q.el.classList.contains('on')); const f = z?.el.querySelector<HTMLElement>('a,button'); if (f) { e.preventDefault(); f.focus(); } return; }
    if (e.key === ' ' && !free(e)) return; if (!['ArrowLeft', 'ArrowRight', 'ArrowDown', ' '].includes(e.key)) return; e.preventDefault(); if (e.repeat) return;
    if (!free(e)) (document.activeElement as HTMLElement)?.blur(); press(e.key);
  });
  addEventListener('keyup', (e) => keys.delete(e.key)); addEventListener('blur', () => keys.clear());
  const over = () => Math.abs(cam + mouse.sx / S - cat.x) < 58 && y0 + mouse.sy / S > cat.y - 96 && y0 + mouse.sy / S < cat.y + 8;
  const at = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); mouse.sx = (e.clientX - r.left) * dpr; mouse.sy = (e.clientY - r.top) * dpr; mouse.touch = e.pointerType === 'touch'; };
  let petted = 0;
  cv.addEventListener('pointermove', (e) => { const ox = mouse.sx, oy = mouse.sy; at(e); const m = Math.hypot(mouse.sx - ox, mouse.sy - oy); if (m < 2) return; if (!mouse.on) { feather.x = cam + mouse.sx / S; feather.y = y0 + mouse.sy / S + 60; } mouse.on = !(mouse.touch && toy !== 'wand'); if (keys.size) return; mouse.moved = 0; if (toy !== 'wand' && over()) { petted += m; happy = Math.min(1, happy + m / 900); if (petted > 260 * dpr) { petted = 0; heart(); } } });
  cv.addEventListener('pointerdown', (e) => { at(e); mouse.moved = 0; if (over()) { happy = 1; heart(2); wake(); } else if (toy !== 'wand') { goal = { x: cam + mouse.sx / S, y: y0 + mouse.sy / S }; } mouse.on = !mouse.touch || toy === 'wand'; });
  cv.addEventListener('pointerleave', () => { mouse.on = false; });
  document.querySelectorAll<HTMLElement>('[data-key]').forEach((b) => { const k = b.dataset.key!; b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); press(k); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => keys.delete(k)); b.addEventListener('contextmenu', (e) => e.preventDefault()); });

  new ResizeObserver(size).observe(cv); size(); raf = requestAnimationFrame(loop);
  const play = zones.find((z) => z.id === 'woomi')!;
  return {
    go(id: string) { const z = zones.find((q) => q.id === id); if (z) { toy = 'none'; mouse.on = false; wake(); goal = { x: (z.x0 + z.x1) / 2, y: FLOOR }; } },
    toy(k: 'wand' | 'yarn') { toy = toy === k ? 'none' : k; wake(); goal = null; mouse.moved = 0; if (toy === 'yarn') { yarn.x = clamp(cat.x + 120, 3100, 4400); yarn.y = 480; yarn.vx = 60; yarn.vy = 0; trail.length = 0; if (cat.x < play.x0) cat.x = Math.max(cat.x, play.x0); } if (toy === 'wand') { mouse.sx = W * .55; mouse.sy = H * .55; mouse.on = true; feather.x = cam + mouse.sx / S; feather.y = y0 + mouse.sy / S; } return toy; },
    snack() { snack = 1; toy = 'none'; wake(); },
    state: () => ({ x: Math.round(cat.x), y: Math.round(cat.y), pose, cam: Math.round(cam), zone: shown, toy, idle: +idle.toFixed(1) }),
  };
}
