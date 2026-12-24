// 屋頂場景：畫法取自「屋頂貓快跑」，貓會自己跑、自己跳，點畫面也能讓牠跳。
type C = CanvasRenderingContext2D;
const PX = 2; // 1 個點 = 2 個場景單位
const R2 = (v: number) => Math.round(v / PX) * PX;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const WALLS = ['#1f5a5e', '#2b6f6c', '#8f3f38', '#2a4f66'];
const K = { fur: '#ee8a2c', belly: '#fff0d6', patch: '#b95a12', line: '#6d3208', eye: '#2c6b3f' };
const PAL = [...Object.values(K), '#111111', '#f2a39b', '#e4776d'].map(rgb);

function drawCat(c: C, run: number, air: boolean, sit: boolean, wagT: number) {
  c.lineCap = c.lineJoin = 'round';
  const wag = Math.sin(wagT) * (sit ? 7 : 4);
  const tri = (...p: number[]) => { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.lineTo(p[4], p[5]); c.closePath(); };
  const oval = (col: string, ...a: [number, number, number, number, number]) => { c.fillStyle = col; c.beginPath(); c.ellipse(...a, 0, 7); c.fill(); };
  const leg = (x: number, a: number, col: string) => {
    c.strokeStyle = col; c.lineWidth = 6.5; c.beginPath(); c.moveTo(x, -15); c.lineTo(x + a, air ? -5 : -3 - Math.max(0, a * .25)); c.stroke();
    c.strokeStyle = K.belly; c.lineWidth = 5.5; c.beginPath(); c.moveTo(x + a, -3); c.lineTo(x + a + 2.5, -3); c.stroke();
  };
  const sw = air ? 13 : Math.sin(run) * 12, sw2 = air ? 10 : Math.sin(run + 1.2) * 12;
  for (const [w, col] of [[9, K.line], [6.5, K.patch]] as const) {
    c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-18, -20); c.bezierCurveTo(-36, -20, -30 + wag, -40, -40 + wag, -48); c.stroke();
  }
  c.lineWidth = 1.6;
  if (sit) {
    c.fillStyle = K.fur; c.strokeStyle = K.line; c.beginPath(); c.moveTo(-22, -1); c.bezierCurveTo(-28, -26, -4, -34, 8, -38); c.bezierCurveTo(20, -30, 16, -12, 17, -1); c.closePath(); c.fill(); c.stroke();
    oval(K.belly, 11, -19, 5.5, 13, -.1); oval(K.belly, 14, -3, 8, 3.6, 0); c.stroke(); oval(K.patch, -11, -17, 6, 8, .5);
    c.translate(-6, -11);
  } else {
    leg(-13, sw2, K.line); leg(11, air ? 14 : -sw2, K.line);
    c.strokeStyle = K.line; c.lineWidth = 1.6; oval(K.fur, 0, -21, 23, 11.5, air ? -.12 : 0); c.stroke(); oval(K.belly, 5, -14.5, 14, 4.5, 0);
    c.strokeStyle = K.patch; c.lineWidth = 3; for (const x of [-12, -4, 4]) { c.beginPath(); c.moveTo(x, -30); c.lineTo(x - 2, -23); c.stroke(); }
    leg(-10, sw, K.fur); leg(14, air ? 13 : -sw, K.fur);
  }
  c.strokeStyle = K.line; c.lineWidth = 1.6; c.fillStyle = K.fur;
  tri(11, -40, 12, -54, 21, -45); c.fill(); c.stroke(); tri(22, -45, 31, -54, 32, -39); c.fill(); c.stroke();
  c.fillStyle = '#f2a39b'; tri(25, -44, 30, -50, 30, -41); c.fill();
  oval(K.fur, 22, -35, 13, 11.5, 0); c.stroke(); oval(K.belly, 28, -30.5, 6.5, 5, 0);
  c.strokeStyle = K.patch; c.lineWidth = 2; for (const x of [18, 22, 26]) { c.beginPath(); c.moveTo(x, -45); c.lineTo(x, -41); c.stroke(); }
  c.fillStyle = '#e4776d'; tri(29, -34, 33, -34, 31, -31.5); c.fill();
}

const cache = new Map<string, HTMLCanvasElement>();
export function catSprite(pose: 'run' | 'up' | 'down' | 'sit', f = 0) {
  const key = pose + f, hit = cache.get(key); if (hit) return hit;
  const v = document.createElement('canvas'); v.width = 76; v.height = 68;
  const c = v.getContext('2d', { willReadFrequently: true })!;
  const rot = pose === 'up' ? -.2 : pose === 'down' ? .16 : 0, a = f / 8 * Math.PI * 2, sit = pose === 'sit';
  c.save(); c.translate(38, 64); c.scale(.56, .56); c.rotate(rot); drawCat(c, a, !!rot, sit, a); c.restore();
  // 收斂到固定色盤並補外框
  const im = c.getImageData(0, 0, 76, 68), d = im.data, solid = new Uint8Array(76 * 68), L = rgb(K.line);
  for (let i = 0; i < solid.length; i++) {
    const o = i * 4; if (d[o + 3] < 120) { d[o + 3] = 0; continue; }
    let m = 1e9, k = PAL[0]; for (const p of PAL) { const q = (p[0] - d[o]) ** 2 * .3 + (p[1] - d[o + 1]) ** 2 * .59 + (p[2] - d[o + 2]) ** 2 * .2; if (q < m) { m = q; k = p; } }
    d.set([...k, 255], o); solid[i] = 1;
  }
  for (let i = 0; i < solid.length; i++) if (!solid[i]) { const x = i % 76; if ((x && solid[i - 1]) || (x < 75 && solid[i + 1]) || solid[i - 76] || solid[i + 76]) d.set([...L, 255], i * 4); }
  c.putImageData(im, 0, 0);
  for (const e of [20, 30]) {
    const x = (e - (sit ? 6 : 0)) * .56, y = (-37 - (sit ? 11 : 0)) * .56;
    const X = 37 + Math.round(x * Math.cos(rot) - y * Math.sin(rot)), Y = 63 + Math.round(x * Math.sin(rot) + y * Math.cos(rot));
    c.fillStyle = K.eye; c.fillRect(X, Y, 3, 3); c.fillStyle = '#111'; c.fillRect(X + 1, Y, 1, 3);
  }
  cache.set(key, v); return v;
}

export function startScene(cv: HTMLCanvasElement, still: boolean, toggle?: HTMLButtonElement | null) {
  const g = cv.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, base = 0, t = 0, cam = 0, y = 0, vy = 0, jumps = 0, ground = true, n = 1, catX = 96;
  let paused = calm, seen = true, last = 0, raf = 0;
  const SPEED = 170;
  const plats = [{ x: -400, w: still ? 9000 : 1100, y: 0, c: 0, id: 1 }];
  let fish: { x: number; y: number }[] = [];

  const jump = () => { if (jumps < 2) { vy = jumps ? -560 : -640; jumps++; ground = false; } };
  function spawn() {
    const p = plats[plats.length - 1], gap = rnd(60, 84), ny = Math.max(-40, Math.min(40, p.y + rnd(-38, 45)));
    plats.push({ x: p.x + p.w + gap, w: rnd(300, 560), y: ny, c: (p.c + 1 + Math.floor(rnd(0, 3))) % 4, id: ++n });
    for (let i = 0; i < 5; i++) fish.push({ x: p.x + p.w - 26 + i / 4 * (gap + 52), y: p.y + (ny - p.y) * i / 4 - 46 - Math.sin(i / 4 * Math.PI) * 60 });
  }
  function step(d: number) {
    cam += SPEED * d; const cx = cam + catX, py = y;
    vy += 1900 * d; y += vy * d; ground = false;
    for (const p of plats) if (cx + 14 > p.x && cx - 14 < p.x + p.w && vy >= 0 && py <= p.y + 14 && y >= p.y) {
      y = p.y; vy = 0; ground = true; jumps = 0;
      if (cx + 4 > p.x + p.w) jump();
    }
    if (!ground && vy > 120 && jumps === 1 && y > -20 && !plats.some((p) => cx + 40 > p.x && cx - 14 < p.x + p.w)) jump();
    if (y > 300) { const p = plats.find((q) => q.x + q.w > cx + 60)!; cam = Math.max(cam, p.x + 40 - catX); y = p.y - 140; vy = 0; }
    fish = fish.filter((f) => f.x > cam - 60 && Math.hypot(cx + 6 - f.x, y - 24 - f.y) > 32);
    while (plats[0].x + plats[0].w < cam - 80) plats.shift();
    while (plats[plats.length - 1].x < cam + W + 300) spawn();
  }
  function blob(x: number, yy: number, rx: number, ry: number) {
    x = R2(x); yy = R2(yy);
    for (let j = -ry; j < ry; j += PX) { const w = R2(rx * Math.sqrt(Math.max(0, 1 - ((j + 1) / ry) ** 2))); g.fillRect(x - w, yy + R2(j), w * 2, PX); }
  }
  function skyline(par: number, col: string, lo: number, hi: number, y0: number, s: number) {
    const off = cam * par; g.fillStyle = col;
    for (let i = Math.floor(off / s) - 1; i * s < off + W + s; i++) {
      const a = hash(i + s), h = R2(lo + a * (hi - lo)), x = i * s - R2(off), w = R2(s * (.72 + hash(i * 3 + 1) * .3));
      g.fillRect(x, y0 - h, w, h + H);
      if (a > .55) { const q = x + R2(w * .2); g.fillRect(q, y0 - h - 16, 22, 12); g.fillRect(q + 2, y0 - h - 6, 2, 6); g.fillRect(q + 18, y0 - h - 6, 2, 6); }
      else if (a < .3) { const q = x + R2(w * .6); g.fillRect(q, y0 - h - 30, 2, 30); g.fillRect(q - 6, y0 - h - 24, 14, 2); }
    }
  }
  function building(p: (typeof plats)[0]) {
    const w = R2(p.w), h = H - base + 60;
    g.save(); g.translate(R2(p.x), R2(p.y)); g.fillStyle = WALLS[p.c]; g.fillRect(6, 0, w - 12, h);
    const k = Math.max(1, Math.floor((w - 30) / 74)), pad = R2((w - k * 74) / 2);
    for (let r = 0; r * 84 + 40 < h; r++) for (let i = 0; i < k; i++) {
      const s = hash(p.id * 31 + r * 7 + i), x = pad + i * 74 + 14, yy = 40 + r * 84;
      g.fillStyle = s > .6 ? '#ffd98a' : '#12343a'; g.fillRect(x, yy, 46, 40);
      g.fillStyle = s > .6 ? '#a8702c' : '#5b7f80'; for (let q = 1; q < 5; q++) g.fillRect(x + q * 10 - 4, yy, 2, 40); g.fillRect(x, yy + 20, 46, 2);
    }
    g.fillStyle = '#0b262b33'; g.fillRect(6, 14, w - 12, 8);
    g.fillStyle = p.c === 2 ? '#e8b48e' : '#d8402f'; g.fillRect(0, 0, w, 14);
    g.fillStyle = '#17383d30'; for (let x = 6; x < w - 4; x += 12) g.fillRect(x, 4, 4, 10);
    g.fillStyle = '#fff6e3'; g.fillRect(0, 0, w, 4); g.restore();
  }
  function draw() {
    if (!W) return;
    g.setTransform(1 / PX, 0, 0, 1 / PX, 0, 0); g.imageSmoothingEnabled = false;
    const A = [240, 134, 116], B = [255, 226, 174], bands = 14, bh = Math.ceil(base / bands / 2) * 2;
    for (let i = 0; i <= bands; i++) {
      g.fillStyle = `rgb(${A.map((v, j) => Math.round(v + (B[j] - v) * i / bands))})`; g.fillRect(0, i * bh, W, i === bands ? H : bh);
      if (i) for (let x = 0; x < W; x += 4) g.fillRect(x, i * bh - 2, 2, 2);
    }
    const r = still ? 40 : 62; g.fillStyle = '#fff0c2'; blob(W * .76, base - (still ? 70 : 136), r, r);
    g.fillStyle = '#ffd9b8';
    for (let i = 0; i < 5; i++) { const s = W + 260, x = ((i * 211 - cam * .04 - t * 3) % s + s) % s - 130, q = base * (.12 + hash(i + 9) * .5); blob(x, q, 62, 8); blob(x + 26, q - 8, 34, 8); }
    skyline(.1, '#eaa58c', still ? 20 : 50, still ? 70 : 150, base + 20, 78); skyline(.25, '#b9786f', 10, still ? 40 : 95, base + 30, 104);
    g.translate(-R2(cam), base);
    for (const p of plats) if (p.x < cam + W + 20) building(p);
    for (const f of fish) { const x = R2(f.x), q = R2(f.y + Math.sin(t * 4 + f.x * .02) * 3); g.fillStyle = '#7a4a10'; blob(x, q, 12, 8); g.fillRect(x - 18, q - 8, 8, 16); g.fillStyle = '#ffd84d'; blob(x, q, 10, 6); g.fillRect(x - 16, q - 6, 4, 12); g.fillStyle = '#7a4a10'; g.fillRect(x + 4, q - 2, 2, 2); }
    const sit = still || calm, s = sit ? catSprite('sit', Math.floor(t * 4) % 8) : ground ? catSprite('run', Math.floor(cam / 12) % 8) : catSprite(vy < 0 ? 'up' : 'down');
    g.drawImage(s, R2(cam + catX) - 76, R2(y) - 128, 152, 136);
  }
  function frame(now: number) {
    raf = 0; const d = Math.min(.05, (now - last) / 1000 || 0); last = now; t += d;
    if (!still) for (let k = 0; k < 6; k++) step(d / 6);
    draw(); run();
  }
  function run() { if (!paused && seen && !raf) raf = requestAnimationFrame(frame); }
  new ResizeObserver(() => {
    const w = cv.clientWidth, h = cv.clientHeight, dpr = devicePixelRatio || 1; if (!w || !h) return;
    const dot = Math.max(1, Math.round(Math.min(w, still ? 440 : h) * dpr / (still ? 260 : 250)));
    cv.width = Math.ceil(w * dpr / dot); cv.height = Math.ceil(h * dpr / dot);
    W = cv.width * PX; H = cv.height * PX; base = R2(H * (still ? .84 : .8)); catX = still ? W * .8 : Math.max(80, W * .22);
    while (!still && plats[plats.length - 1].x < cam + W + 300) spawn();
    draw();
  }).observe(cv);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(cv);
  if (!still && !calm) cv.addEventListener('pointerdown', () => { if (!paused) jump(); });
  if (toggle) { toggle.hidden = calm; toggle.onclick = () => { paused = !paused; toggle.textContent = paused ? '播放動畫' : '暫停動畫'; run(); }; }
  run();
}
