import { INK, blob, cloud, cut, hole, oval, paper, poly, reseed, rnd, round, type G } from './paper';

export const FLOOR = 760, WORLD = 4560, TOP = -420, BOTTOM = 1160;
export interface Plat { x0: number; x1: number; y: number }
export const plats: Plat[] = [
  { x0: 20, x1: WORLD - 20, y: FLOOR },
  { x0: 150, x1: 650, y: 500 }, { x0: 690, x1: 840, y: 625 },                                              // 窗台、矮櫃
  { x0: 1030, x1: 1170, y: 450 }, { x0: 1250, x1: 1700, y: 628 }, { x0: 1335, x1: 1615, y: 418 }, { x0: 1725, x1: 1905, y: 520 }, // 機台、電視櫃、電視、層架
  { x0: 2070, x1: 2470, y: 300 }, { x0: 2500, x1: 2650, y: 462 }, { x0: 2570, x1: 2920, y: 612 },           // 書櫃、層架、書桌
  { x0: 3130, x1: 3270, y: 610 }, { x0: 3250, x1: 3400, y: 460 }, { x0: 3120, x1: 3270, y: 305 }, { x0: 3860, x1: 4120, y: 520 }, { x0: 4210, x1: 4450, y: 716 }, // 跳台、層架、睡墊
];
export const BOX = { x: 3660, w: 170 }, BOWL = 3920, SCREEN = { x: 1355, y: 440, w: 240, h: 150 }, WINDOW = { x: 190, y: 130, w: 420, h: 350 };
const P = { edge: '#fffdf5', navy: '#5d6e86', teal: '#8db5ae', coral: '#e58b62', sun: '#f6cd63', sky: '#a9d3e2', wood: '#dfb27e', woodD: '#bf8a58', mint: '#cfe0c6', pink: '#f4bfb2', plum: '#b7a3c2', green: '#a9c48c', leaf: '#86a86e' };
export const LABEL_FONT = '"LXGW Marker Gothic","PingFang TC","Microsoft JhengHei",sans-serif';

const leafy = (g: G, x: number, y: number, n: number, len: number, c: string, d = 4) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * (2.1 / n), ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len * (.85 + rnd() * .3), px = -Math.sin(a) * len * .2, py = Math.cos(a) * len * .2; const p = new Path2D(); p.moveTo(x, y); p.quadraticCurveTo((x + ex) / 2 + px, (y + ey) / 2 + py, ex, ey); p.quadraticCurveTo((x + ex) / 2 - px, (y + ey) / 2 - py, x, y); paper(g, p, i % 2 ? c : P.green, d); } };
const pot = (g: G, x: number, y: number, w: number, c: string) => { paper(g, poly([[x - w / 2, y - w * .8], [x + w / 2, y - w * .8], [x + w * .36, y], [x - w * .36, y]]), c, 5); paper(g, cut(x - w * .56, y - w * .95, w * 1.12, w * .22, 1), c, 4); };
function books(g: G, x: number, x1: number, base: number, h: number) { const cs = [P.coral, P.navy, P.sun, P.teal, P.edge, P.plum, P.pink, P.sky]; let k = Math.floor(rnd() * 8); while (x < x1 - 18) { const w = 13 + rnd() * 17, bh = h * (.68 + rnd() * .27); if (rnd() < .1) { x += 26; continue; } paper(g, cut(x, base - bh, w, bh, 1), cs[k++ % 8], 3); if (rnd() > .4) { g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x + 3, base - bh * .78, w - 6, 4); } x += w + 1; } }
const shelf = (g: G, x: number, y: number, w: number, c = P.wood) => { paper(g, poly([[x + 24, y + 12], [x + 34, y + 12], [x + 24, y + 40]]), P.woodD, 3); paper(g, poly([[x + w - 24, y + 12], [x + w - 34, y + 12], [x + w - 24, y + 40]]), P.woodD, 3); paper(g, cut(x, y, w, 15, 1), c, 8); };
function banner(g: G, x: number, y: number, s: string, c: string) {
  g.save(); g.font = `44px ${LABEL_FONT}`; const w = g.measureText(s).width + 76;
  g.strokeStyle = P.edge; g.lineWidth = 3; g.beginPath(); g.moveTo(x - w / 2 + 20, 42); g.lineTo(x - w / 2 + 20, y); g.moveTo(x + w / 2 - 20, 42); g.lineTo(x + w / 2 - 20, y); g.stroke();
  paper(g, poly([[x - w / 2, y], [x + w / 2, y], [x + w / 2 - 16, y + 35], [x + w / 2, y + 70], [x - w / 2, y + 70], [x - w / 2 + 16, y + 35]]), c, 9);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 37); g.restore();
}
const frame = (g: G, x: number, y: number, w: number, h: number, c: string) => { paper(g, cut(x, y, w, h, 2), c, 8); paper(g, cut(x + 9, y + 9, w - 18, h - 18, 1), P.edge, 2); };

export const PHOTO = { x: 4180, y: 235, w: 250, h: 200 };

/** 畫整個家（不會動的部分）。窗景另外畫，所以窗戶在這裡是透明的 */
export function drawHome(g: G, photo?: CanvasImageSource) {
  reseed(11);
  const rooms: [number, number, string, string][] = [[0, 930, '#f5ead4', '#efe0c4'], [930, 1980, '#d3e1e6', '#c5d6dd'], [1980, 3010, '#dde5cb', '#d1dbbb'], [3010, WORLD, '#f8dccb', '#f2cfba']];
  for (const [a, b, c, c2] of rooms) {
    g.save(); const wall = new Path2D(); wall.rect(a, TOP, b - a, FLOOR - TOP); if (!a) { wall.roundRect(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h, [210, 210, 8, 8]); }
    g.clip(wall, 'evenodd'); g.fillStyle = c; g.fillRect(a, TOP, b - a, FLOOR - TOP); g.fillStyle = c2;
    if (a === 0) for (let x = a + 20; x < b; x += 74) g.fillRect(x, TOP, 30, 1400);
    else if (a === 930) for (let y = 70, r = 0; y < 640; y += 62, r++) for (let x = a + 30 + r % 2 * 46; x < b; x += 92) { g.fillRect(x - 3, y - 11, 6, 22); g.fillRect(x - 11, y - 3, 22, 6); }
    else if (a === 1980) for (let y = 70, r = 0; y < 640; y += 58, r++) for (let x = a + 30 + r % 2 * 44; x < b; x += 88) g.fill(oval(x, y, 8, 15, .6));
    else for (let y = 70, r = 0; y < 640; y += 66, r++) for (let x = a + 40 + r % 2 * 50; x < b; x += 100) { g.fill(oval(x, y + 3, 8, 7)); for (const [q, z] of [[-9, -6], [-3, -11], [4, -11], [10, -6]]) g.fill(oval(x + q, y + z, 3, 4)); }
    g.restore();
    paper(g, cut(a - 4, 664, b - a + 8, 98, 1), P.edge, 4); g.fillStyle = 'rgba(42,36,33,.07)'; for (let x = a + 26; x < b - 60; x += 96) g.fillRect(x, 684, 66, 56);
    paper(g, cut(a - 4, 656, b - a + 8, 13, 1), P.edge, 5);
  }
  // 地板
  paper(g, cut(-20, FLOOR, WORLD + 40, BOTTOM - FLOOR, 0), '#e8c79a', 0);
  for (let y = FLOOR + 8, r = 0; y < BOTTOM; y += 46, r++) for (let x = -200 + r % 2 * 130; x < WORLD; x += 262) paper(g, cut(x, y, 258, 43, 1), ['#ebcda3', '#e4c192', '#e8c79a'][Math.floor(rnd() * 3)], 1);
  paper(g, cut(-20, FLOOR - 4, WORLD + 40, 14, 1), '#f3dcb8', 4);

  // 1 窗邊
  const win = new Path2D(); win.roundRect(WINDOW.x - 24, WINDOW.y - 24, WINDOW.w + 48, WINDOW.h + 36, [232, 232, 6, 6]); win.roundRect(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h, [210, 210, 8, 8]);
  g.fillStyle = P.edge; g.fill(win, 'evenodd'); g.strokeStyle = INK; g.lineWidth = 3.8; g.lineJoin = 'round'; g.stroke(win);
  paper(g, cut(394, 132, 12, 350, 1), P.edge, 5); paper(g, cut(192, 318, 416, 12, 1), P.edge, 5);
  for (const s of [-1, 1]) { const e = 400 + s * 268, p = new Path2D(); p.moveTo(400 + s * 90, 92); p.lineTo(e, 92); p.quadraticCurveTo(e + s * 14, 330, e + s * 4, 640); p.lineTo(400 + s * 206, 640); p.quadraticCurveTo(400 + s * 216, 420, 400 + s * 232, 350); p.quadraticCurveTo(400 + s * 210, 180, 400 + s * 90, 92); paper(g, p, P.sun, 9); paper(g, cut(400 + s * 246 - 24, 344, 52, 18, 2), P.coral, 5); }
  paper(g, cut(104, 78, 592, 16, 1), P.wood, 7); for (const x of [104, 696]) paper(g, oval(x, 86, 13), P.woodD, 5);
  paper(g, cut(150, 500, 500, 20, 1), P.wood, 9); paper(g, blob([[240, 500], [246, 478], [300, 470], [380, 470], [436, 478], [442, 500], [340, 504]]), P.coral, 6); g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 6; i++) g.fill(oval(272 + i * 28, 488, 4));
  pot(g, 588, 500, 46, P.teal); leafy(g, 588, 460, 7, 62, P.leaf);
  paper(g, cut(690, 625, 150, 128, 2), P.teal, 9); for (const y of [642, 696]) { paper(g, cut(704, y, 122, 44, 1), '#a5c8c1', 4); paper(g, oval(765, y + 22, 6), P.sun, 3); } paper(g, cut(684, 620, 162, 13, 1), '#a5c8c1', 6);
  paper(g, oval(420, 806, 250, 24), P.edge, 4); paper(g, oval(420, 805, 226, 19), P.coral, 2); paper(g, oval(420, 804, 190, 14), P.edge, 2);

  // 2 小遊戲
  banner(g, 1475, 96, '小遊戲', P.sun);
  paper(g, poly([[1030, 450], [1170, 450], [1176, 540], [1188, 612], [1176, 640], [1176, 758], [1022, 758], [1022, 640], [1022, 540]]), P.coral, 11);
  hole(g, cut(1046, 494, 108, 88, 1), P.navy, 6); paper(g, cut(1040, 460, 120, 26, 1), P.sun, 4);
  g.fillStyle = '#ffd95c'; for (const [x, y] of [[1066, 560], [1078, 560], [1090, 560], [1090, 548], [1120, 530], [1132, 530], [1120, 518]]) g.fillRect(x, y, 10, 10);
  paper(g, poly([[1030, 598], [1172, 598], [1186, 622], [1024, 622]]), P.edge, 5); paper(g, cut(1056, 582, 7, 24, 0), P.navy, 2); paper(g, oval(1059, 580, 9), P.sun, 3); for (const [x, c] of [[1110, P.teal], [1132, P.sun], [1154, P.navy]] as const) paper(g, oval(x, 609, 7, 5), c, 2);
  paper(g, cut(1060, 662, 78, 70, 1), '#d2774f', 3); paper(g, cut(1088, 682, 22, 6, 0), P.navy, 1);
  paper(g, cut(1250, 628, 450, 126, 2), P.wood, 11); paper(g, cut(1242, 622, 466, 16, 1), P.woodD, 6); for (const x of [1264, 1412, 1560]) hole(g, cut(x, 650, 126, 86, 1), '#c49766', 6);
  paper(g, cut(1280, 700, 74, 30, 2), P.edge, 4); paper(g, oval(1300, 715, 6), P.coral, 1); paper(g, oval(1332, 715, 6), P.teal, 1); books(g, 1420, 1530, 734, 72);
  { const p = blob([[1576, 712], [1590, 692], [1622, 698], [1654, 692], [1668, 712], [1672, 732], [1654, 734], [1622, 722], [1590, 734], [1572, 732]]); paper(g, p, P.sun, 5); g.fillStyle = P.navy; g.fillRect(1590, 706, 16, 5); g.fillRect(1595.5, 700.5, 5, 16); g.fill(oval(1648, 703, 4)); g.fill(oval(1658, 711, 4)); }
  paper(g, cut(1440, 602, 70, 24, 1), P.navy, 4); paper(g, round(1335, 418, 280, 192, 16), P.navy, 12); hole(g, round(SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h, 10), '#d9eef3', 6);
  shelf(g, 1725, 520, 180); for (const [x, h, c] of [[1742, 62, P.sun], [1774, 74, P.teal], [1808, 54, P.coral]] as const) paper(g, cut(x, 520 - h, 28, h, 1), c, 4); paper(g, blob([[1846, 520], [1844, 492], [1866, 478], [1888, 492], [1886, 520]]), P.edge, 4); g.fillStyle = P.navy; g.fill(oval(1859, 500, 3)); g.fill(oval(1873, 500, 3));
  paper(g, blob([[1760, 758], [1748, 706], [1786, 654], [1842, 650], [1890, 690], [1904, 740], [1880, 760], [1820, 764]]), P.plum, 10); paper(g, blob([[1782, 700], [1806, 670], [1846, 670], [1866, 698], [1826, 716]]), '#c9b8d2', 3);
  for (const [x, y, r] of [[1200, 180, 13], [1770, 200, 16], [1010, 250, 10], [1850, 330, 11], [1240, 330, 9]]) { const s: number[][] = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - 1.57, q = i % 2 ? r * .45 : r; s.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } paper(g, poly(s), P.sun, 4); }

  // 3 GKB
  banner(g, 2745, 96, 'GKB', P.sun);
  paper(g, cut(2070, 300, 400, 456, 2), P.wood, 12); paper(g, cut(2060, 294, 420, 18, 1), P.woodD, 6);
  for (const y of [324, 432, 540, 648]) { hole(g, cut(2088, y, 364, 94, 1), '#c49766', 8); }
  books(g, 2096, 2360, 416, 86); pot(g, 2412, 417, 34, P.coral); leafy(g, 2412, 388, 5, 40, P.leaf, 3); books(g, 2096, 2210, 524, 84); paper(g, cut(2228, 506, 96, 17, 1), P.coral, 3); paper(g, cut(2234, 490, 84, 16, 1), P.sun, 3); paper(g, cut(2230, 475, 90, 15, 1), P.teal, 3); books(g, 2340, 2452, 524, 84); books(g, 2096, 2452, 632, 86);
  for (const x of [2098, 2220, 2340]) { paper(g, cut(x, 672, 104, 66, 2), P.sun, 5); paper(g, cut(x + 32, 690, 40, 18, 1), P.edge, 2); }
  shelf(g, 2500, 462, 150); paper(g, oval(2546, 426, 25), P.sky, 5); paper(g, blob([[2532, 414], [2548, 408], [2556, 422], [2544, 436], [2532, 430]]), P.green, 1); paper(g, poly([[2532, 462], [2560, 462], [2552, 450], [2540, 450]]), P.woodD, 3); books(g, 2584, 2642, 462, 60);
  for (const x of [2590, 2884]) paper(g, poly([[x, 622], [x + 16, 622], [x + 12, 758], [x + 4, 758]]), P.woodD, 6); paper(g, cut(2570, 612, 350, 20, 1), P.wood, 10); paper(g, cut(2760, 630, 130, 46, 1), P.woodD, 5); paper(g, oval(2825, 653, 6), P.sun, 2);
  paper(g, round(2676, 508, 150, 98, 8), P.navy, 8); hole(g, round(2685, 517, 132, 80, 4), '#44526a', 4); g.fillStyle = '#9fe0c0'; [70, 44, 88, 56, 30].forEach((w, i) => { g.fillStyle = ['#9fe0c0', '#ffd95c', '#8fd0ef', '#9fe0c0', '#f3a7a0'][i]; g.fillRect(2694 + (i % 3) * 8, 527 + i * 13, w, 5); }); paper(g, poly([[2662, 612], [2840, 612], [2830, 603], [2672, 603]]), P.edge, 4);
  paper(g, cut(2866, 552, 8, 60, 0), P.coral, 3); paper(g, poly([[2838, 556], [2902, 556], [2888, 516], [2852, 516]]), P.coral, 6); paper(g, cut(2606, 584, 26, 28, 1), P.edge, 4); { g.strokeStyle = P.edge; g.lineWidth = 5; g.beginPath(); g.arc(2634, 597, 7, -1.5, 1.5); g.stroke(); }
  for (const [x, y, c, r] of [[2100, 150, P.edge, -.05], [2190, 130, P.sun, .06], [2286, 158, P.pink, -.03], [2376, 134, P.edge, .05]] as const) { g.save(); g.translate(x, y); g.rotate(r); paper(g, cut(0, 0, 70, 78, 2), c, 5); g.fillStyle = 'rgba(34,51,92,.4)'; for (let i = 0; i < 4; i++) g.fillRect(11, 22 + i * 12, 48 - (i % 2) * 14, 4); paper(g, oval(35, 7, 5), P.coral, 3); g.restore(); }

  // 4 Woomi 的遊樂間
  banner(g, 4130, 96, 'Woomi 的遊樂間', P.teal);
  for (const [x, a, b] of [[3186, 300, 748], [3322, 455, 748]]) { paper(g, cut(x, a, 30, b - a, 1), '#f1e0bd', 7); g.fillStyle = 'rgba(150,105,50,.32)'; for (let y = a + 14; y < b; y += 11) g.fillRect(x + 1, y, 28, 3); }
  paper(g, cut(3110, 740, 310, 18, 1), P.teal, 7); for (const [x, y, w] of [[3130, 610, 140], [3250, 460, 150], [3120, 305, 150]]) { paper(g, cut(x, y, w, 20, 1), P.teal, 8); paper(g, round(x + 4, y - 7, w - 8, 14, 7), P.mint, 3); }
  hole(g, oval(3355, 700, 0.1), P.navy, 0); paper(g, round(3276, 620, 122, 122, 10), P.teal, 8); hole(g, oval(3337, 688, 37, 40), '#5f837d', 8);
  shelf(g, 3860, 520, 260); pot(g, 3900, 520, 40, P.coral); leafy(g, 3900, 484, 7, 54, P.leaf); for (const [x, h, c] of [[4040, 44, P.sun], [4066, 58, P.navy]] as const) paper(g, cut(x, 520 - h, 24, h, 1), c, 4);
  frame(g, PHOTO.x, PHOTO.y, PHOTO.w, PHOTO.h, P.navy); if (photo) { g.save(); g.beginPath(); g.rect(PHOTO.x + 20, PHOTO.y + 20, PHOTO.w - 40, PHOTO.h - 40); g.clip(); g.drawImage(photo, PHOTO.x + 18, PHOTO.y + 18, PHOTO.w - 36, (PHOTO.w - 36) * .75); g.restore(); }
  for (const [x, y, w, h, c] of [[3900, 220, 100, 124, P.sun], [4030, 300, 116, 100, P.coral]] as const) { frame(g, x, y, w, h, c); const cx = x + w / 2, cy = y + h / 2 + 6; paper(g, oval(cx, cy, 20, 17), P.navy, 2); for (const [a, b] of [[-22, -17], [-9, -29], [9, -29], [22, -17]]) paper(g, oval(cx + a, cy + b, 7, 9), P.navy, 2); }
  paper(g, blob([[4210, 756], [4202, 726], [4240, 712], [4330, 718], [4420, 712], [4458, 726], [4450, 756], [4330, 764]]), P.plum, 8); paper(g, blob([[4236, 730], [4270, 717], [4330, 722], [4390, 717], [4424, 730], [4330, 742]]), '#d9cce0', 3);

  // 隔間：剖面的白紙邊，一路到地板
  for (const x of [930, 1980, 3010]) { paper(g, cut(x - 15, TOP, 30, FLOOR - TOP, 1), P.edge, 9); paper(g, cut(x - 23, 720, 46, 42, 1), P.edge, 9); }
  for (const x of [-30, WORLD - 24]) paper(g, cut(x, TOP, 54, FLOOR - TOP + 4, 1), P.edge, 12);
  // 天花板：一層層剪出的波浪
  for (const [y, c, s] of [[46, P.mint, 58], [30, P.sun, 46], [12, P.edge, 70]] as const) { const p = new Path2D(); p.moveTo(-40, TOP); p.lineTo(-40, y); for (let x = -40; x < WORLD + 40; x += s) p.arc(x + s / 2, y, s / 2, Math.PI, 0, true); p.lineTo(WORLD + 40, TOP); p.closePath(); paper(g, p, c, 8); }
}

/** 窗外：跟著看的人當地時間換天色 */
export function drawSky(g: G, t: number, hour: number, drift: number) {
  const w = WINDOW, night = hour < 5.5 || hour >= 18.5, dusk = !night && (hour >= 16.5 || hour < 7);
  g.save(); const c = new Path2D(); c.roundRect(w.x - 4, w.y - 4, w.w + 8, w.h + 8, [212, 212, 8, 8]); g.clip(c);
  const s = night ? ['#56648a', '#65749b', '#7685ab'] : dusk ? ['#a9d3e2', '#fbdfae', '#f7c19c'] : ['#9fd2ea', '#b7dff0', '#d2ecf6'];
  g.fillStyle = s[0]; g.fillRect(w.x - 5, w.y - 5, w.w + 10, w.h + 10);
  paper(g, blob([[100, 330], [260, 250], [400, 300], [560, 240], [720, 320], [720, 700], [100, 700]]), s[1], 1); paper(g, blob([[100, 420], [240, 360], [420, 390], [600, 350], [720, 410], [720, 700], [100, 700]]), s[2], 1);
  paper(g, oval(night ? 510 : 500, dusk ? 352 : 226, 34), night ? '#f6efcf' : '#ffd451', 6);
  if (night) { g.fillStyle = '#fff3c4'; for (let i = 0; i < 22; i++) { const a = Math.sin(i * 77.7) * .5 + .5, b = Math.sin(i * 31.3) * .5 + .5; g.globalAlpha = .5 + .5 * Math.sin(t * 1.5 + i); g.fill(oval(200 + a * 400, 140 + b * 170, 1.8)); } g.globalAlpha = 1; }
  for (const [x, y, k, v] of [[0, 268, 130, 9], [260, 208, 90, 6], [430, 330, 150, 13]]) paper(g, cloud(60 + (((x + t * v + drift) % 640) + 640) % 640, y, k), night ? '#8f9cbd' : '#fffdf5', 5);
  const bc = night ? ['#48557a', '#3d496b'] : ['#cfe0c6', '#a9c48c']; reseed(5);
  for (let r = 0; r < 2; r++) { const p = new Path2D(); p.moveTo(150, 520); let x = 150; while (x < 660) { const bw = 40 + rnd() * 46, h = 400 + r * 34 + rnd() * 46; p.lineTo(x, h); p.lineTo(x + bw, h); x += bw; } p.lineTo(660, 520); p.closePath(); paper(g, p, bc[r], 5); if (night || dusk) { g.fillStyle = '#ffd95c'; for (let i = 0; i < 12; i++) g.fillRect(170 + rnd() * 430, 440 + rnd() * 36, 6, 8); } }
  g.restore();
}

export function drawBoxBack(g: G) { reseed(2); const { x, w } = BOX; paper(g, poly([[x - w / 2 + 8, 668], [x + w / 2 - 8, 668], [x + w / 2, 752], [x - w / 2, 752]]), '#c08f5b', 5); }
export function drawBoxFront(g: G) {
  reseed(2); const { x, w } = BOX;
  paper(g, poly([[x - w / 2, 684], [x + w / 2, 684], [x + w / 2 - 4, 762], [x - w / 2 + 4, 762]]), '#e3ba85', 8); paper(g, poly([[x - w / 2, 684], [x - w / 2 - 34, 706], [x - w / 2 - 26, 716], [x - w / 2 + 2, 698]]), '#efd0a3', 4); paper(g, poly([[x + w / 2, 684], [x + w / 2 + 34, 706], [x + w / 2 + 26, 716], [x + w / 2 - 2, 698]]), '#efd0a3', 4);
  g.fillStyle = '#2a2421'; g.font = `24px ${LABEL_FONT}`; g.textAlign = 'center'; g.fillText('Woomi', x, 734);
}
export function drawBowl(g: G, full: boolean) { reseed(4); if (full) paper(g, blob([[BOWL - 26, 738], [BOWL - 12, 726], [BOWL + 12, 726], [BOWL + 26, 738], [BOWL, 746]]), P.woodD, 2); paper(g, poly([[BOWL - 34, 734], [BOWL + 34, 734], [BOWL + 26, 760], [BOWL - 26, 760]]), P.coral, 5); g.fillStyle = P.edge; g.fill(oval(BOWL, 749, 6, 5)); }
export { paper, oval, blob, P };
