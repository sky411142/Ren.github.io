// 手繪工具：平塗色塊、微歪的邊、粗黑線
export type G = CanvasRenderingContext2D;
let seed = 7;
export const reseed = (n: number) => { seed = n; };
export const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const j = (n: number) => (rnd() - .5) * 2 * n;

export function poly(pts: number[][]) { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; }
/** 手畫矩形 */
export const cut = (x: number, y: number, w: number, h: number, n = 2) => poly([[x + j(n), y + j(n)], [x + w / 2, y + j(n)], [x + w + j(n), y + j(n)], [x + w + j(n), y + h / 2], [x + w + j(n), y + h + j(n)], [x + w / 2, y + h + j(n)], [x + j(n), y + h + j(n)]]);
export const round = (x: number, y: number, w: number, h: number, r: number) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export const oval = (x: number, y: number, rx: number, ry = rx, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, 7); return p; };
/** 通過各點的平滑封閉曲線 */
export function blob(pts: number[][]) {
  const p = new Path2D(), n = pts.length, m = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const s = m(pts[n - 1], pts[0]); p.moveTo(s[0], s[1]);
  pts.forEach((a, i) => { const e = m(a, pts[(i + 1) % n]); p.quadraticCurveTo(a[0], a[1], e[0], e[1]); });
  p.closePath(); return p;
}
export const cloud = (x: number, y: number, w: number) => { const p = new Path2D(), k = w / 100; p.moveTo(x, y); p.arc(x + 16 * k, y - 8 * k, 14 * k, 2.6, 4.9); p.arc(x + 38 * k, y - 20 * k, 20 * k, 3.4, 5.6); p.arc(x + 66 * k, y - 16 * k, 17 * k, 4, 6); p.arc(x + 86 * k, y - 6 * k, 12 * k, 4.6, 1.2); p.closePath(); return p; };

export const INK = '#2a2421';
/** 平塗色塊加手繪粗線。d 越大線越粗，0 和 1 不畫線 */
export function paper(g: G, p: Path2D, color: string, d = 6) {
  g.fillStyle = color; g.fill(p); if (d < 2) return;
  g.save(); g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; g.lineWidth = d < 4 ? 2.3 : d < 7 ? 3 : 3.8;
  // 偶爾斷一下，像用筆畫的
  const s = rnd(); g.setLineDash([300 + s * 260, 5, 210 + s * 160, 5]); g.lineDashOffset = s * 500; g.stroke(p); g.restore();
}
export const hole = (g: G, p: Path2D, color: string, d = 8) => paper(g, p, color, Math.min(d, 5));
