import { INK, blob, oval, type G } from './paper';

// Woomi：銀色虎斑折耳。粗黑線、平塗、豆豆眼。腳底在 (0,0)，面向右。
export type Pose = 'stand' | 'run' | 'jump' | 'sit' | 'wash' | 'sleep' | 'eat' | 'bat';
export interface Look { pose: Pose; t: number; stride: number; vy: number; eye: [number, number]; happy: number; squash: number }
const FUR = '#cfcdc8', BACK = '#bbb8b2', MARK = '#8f8b86', PALE = '#fffdf6', PINK = '#efaaa0', L = 3.4;

function part(g: G, p: Path2D, c: string, w = L) { g.fillStyle = c; g.fill(p); g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke(p); }
const marks = (g: G, clip: Path2D, lines: number[][], w = 5) => { g.save(); g.clip(clip); g.strokeStyle = MARK; g.lineWidth = w; g.lineCap = 'round'; for (const [a, b, c, d, e, f] of lines) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); } g.restore(); };
/** 短短的腿：先描邊再填色，和身體接起來的地方不留線 */
function leg(g: G, x: number, y: number, fx: number, fy: number, c = FUR, w = 13) {
  const ty = fy - w / 2, n = Math.hypot(x - fx, y - ty) || 1, ux = (x - fx) / n, uy = (y - ty) / n;
  const line = (up: number) => { g.beginPath(); g.moveTo(x + ux * up, y + uy * up); g.lineTo(fx, ty); g.stroke(); };
  g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = w + L * 2; line(0); g.fillStyle = INK; g.fill(oval(fx + 2.5, fy - 5.2, 8 + L, 5.4 + L * .8));
  g.strokeStyle = c; g.lineWidth = w; line(L + 3); g.save(); g.beginPath(); g.rect(-200, -200, 400, 400); g.clip(); g.fillStyle = PALE; g.fill(oval(fx + 2.5, fy - 5.2, 8, 5.2)); g.restore();
}
function tail(g: G, p: number[][], w = 14) {
  const path = () => { g.beginPath(); g.moveTo(p[0][0], p[0][1]); g.bezierCurveTo(p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1]); };
  g.save(); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = w + L * 2; path(); g.stroke(); g.strokeStyle = FUR; g.lineWidth = w; path(); g.stroke();
  g.lineCap = 'butt'; g.strokeStyle = MARK; g.setLineDash([5, 11]); g.lineDashOffset = -9; path(); g.stroke(); g.restore(); g.fillStyle = MARK; g.fill(oval(p[3][0], p[3][1], w / 2));
}
function head(g: G, x: number, y: number, rot: number, s: Look, shut: boolean) {
  g.save(); g.translate(x, y); g.rotate(rot);
  // 折耳先畫，再讓頭蓋住耳根
  const face = blob([[-31, 2], [-28, -18], [-10, -25], [10, -25], [28, -18], [31, 2], [24, 19], [0, 24], [-24, 19]]);
  part(g, face, FUR);
  marks(g, face, [[0, -28, 0, -20, 0, -14], [-8, -28, -8, -20, -7, -16], [8, -28, 8, -20, 7, -16], [-34, 4, -28, 5, -23, 4], [-33, 11, -28, 11, -23, 9], [34, 4, 28, 5, 23, 4], [33, 11, 28, 11, 23, 9]], 3.8);
  for (const k of [-1, 1]) { g.save(); g.translate(k * 20, -17); g.scale(k, 1); g.rotate(.12 + Math.sin(s.t * 1.3 + k) * .03); part(g, blob([[-10, -6], [-2, -11], [8, -7], [12, 5], [4, 5], [-7, 2]]), BACK, 3); g.restore(); }
  const lx = s.eye[0] * 1.8, ly = s.eye[1] * 1.4;
  g.save(); g.beginPath(); g.ellipse(4, 11, 12, 8, 0, 0, 7); g.fillStyle = PALE; g.fill(); g.restore();
  g.strokeStyle = INK; g.fillStyle = INK; g.lineCap = 'round';
  for (const ex of [-9, 17]) { if (shut) { g.lineWidth = 2.6; g.beginPath(); if (s.happy > .2) g.arc(ex, 4, 4.5, 3.5, 5.92); else g.arc(ex, -1, 4.5, .4, 2.74); g.stroke(); } else g.fill(oval(ex + lx, 1 + ly, 2.9, 3.4)); }
  g.fillStyle = PINK; g.fill(blob([[1, 5.5], [4, 4.5], [7, 5.5], [4, 9.5]]));
  g.lineWidth = 2; g.beginPath(); g.moveTo(4, 9); g.lineTo(4, 11.5); g.moveTo(-1, 14); g.quadraticCurveTo(3, 14.500, 4, 11.5); g.quadraticCurveTo(5, 14.5, 9, 14); g.stroke();
  if (s.happy > .2) { g.fillStyle = 'rgba(239,150,140,.5)'; g.fill(oval(-17, 9, 5, 3)); g.fill(oval(24, 9, 4, 3)); }
  g.restore();
}

export function drawCat(g: G, s: Look) {
  const { t, pose } = s, blink = t % 4.2 > 4.05, breath = Math.sin(t * 2.2);
  g.save(); g.scale(1 + s.squash * .16, 1 - s.squash * .16);
  if (pose === 'sleep') {
    const b = Math.sin(t * 1.4) * 1.4, body = blob([[-50, -2], [-54, -20], [-34, -42 - b], [4, -44 - b], [38, -34], [50, -12], [42, 0], [0, 1]]);
    part(g, body, FUR); marks(g, body, [[-32, -46, -34, -32, -30, -22], [-17, -48, -20, -34, -16, -24], [-2, -48, -5, -34, -2, -24], [-52, -26, -46, -20, -43, -12]]);
    head(g, 26, -24 - b * .4, .1, s, true); tail(g, [[-44, -9], [-34, -4], [-14, -5], [2, -8]], 13); g.restore(); return;
  }
  if (pose === 'sit' || pose === 'wash' || pose === 'bat') {
    const w = Math.sin(t * (pose === 'sit' ? 1.6 : 2.4)) * 6;
    tail(g, [[-28, -10], [-46, -8], [-54 + w, -18], [-49 + w, -34 - w * .3]]);
    const body = blob([[-34, -1], [-38, -24], [-22, -52], [4, -60], [24, -46], [28, -20], [25, -1], [-4, 1]]);
    part(g, body, FUR); marks(g, body, [[-40, -34, -30, -33, -22, -28], [-40, -23, -30, -22, -23, -18], [-34, -45, -24, -43, -17, -37], [-38, -12, -31, -12, -26, -9]]);
    g.save(); g.clip(body); g.fillStyle = PALE; g.fill(oval(17, -30, 13, 24)); g.restore();
    g.strokeStyle = INK; g.lineWidth = L; g.lineCap = 'round'; g.beginPath(); g.moveTo(-12, -24); g.quadraticCurveTo(4, -20, 0, -2); g.stroke();
    const hy = -72, stub = (x: number) => { g.lineWidth = 3; g.beginPath(); g.moveTo(x, -16); g.lineTo(x, -2); g.stroke(); };
    if (pose === 'wash') { const c = Math.sin(t * 7), up = Math.sin(t * .9) > -.75; stub(12); head(g, 4, hy + c * 1.2, up ? .13 + c * .05 : 0, s, up); if (up) leg(g, 18, -36, 26 + c * 2, -56 - c * 6, FUR, 12); }
    else if (pose === 'bat') { const c = Math.sin(t * 13); stub(12); head(g, 4, hy, -.08, s, false); leg(g, 20, -38, 43 + c * 5, -40 - c * 14, FUR, 12); }
    else { stub(13); head(g, 4, hy + breath * .7, 0, s, blink || s.happy > .2); }
    g.restore(); return;
  }
  const run = pose === 'run', jump = pose === 'jump', a = s.stride, bob = run ? Math.abs(Math.sin(a)) * 3 : breath * .6;
  if (jump) { g.translate(0, -8); g.rotate(Math.max(-.4, Math.min(.4, s.vy / 1900))); g.translate(0, 6); }
  const foot = (ph: number, r = 13): [number, number] => run ? [Math.sin(a + ph) * r, -Math.max(0, Math.cos(a + ph)) * 8] : [0, 0];
  const y = -31 - bob, sw = Math.sin(t * 2.6) * 7;
  tail(g, jump ? [[-36, y], [-54, y + 2], [-64, y - 4], [-74, y - 14]] : run ? [[-36, y - 4], [-54, y - 4], [-54, y - 24], [-64 + sw * .5, y - 34]] : [[-36, y - 4], [-56, y - 4], [-48 + sw * .3, y - 32], [-57 + sw, y - 44]]);
  const f1 = foot(3.14), f2 = foot(.7), f3 = foot(0), f4 = foot(3.84);
  if (jump) { leg(g, 22, y + 6, 42, -14, BACK); leg(g, -24, y + 8, -42, -4, BACK); } else { leg(g, 25, y + 10, 27 + f1[0], f1[1], BACK); leg(g, -20, y + 10, -18 + f2[0], f2[1], BACK); }
  const body = blob([[-46, y + 3], [-43, y - 19], [-14, y - 24], [18, y - 23], [37, y - 12], [37, y + 14], [2, y + 20], [-36, y + 18]]);
  part(g, body, FUR); marks(g, body, [[-32, y - 26, -35, y - 12, -31, y - 2], [-18, y - 28, -22, y - 13, -18, y - 2], [-4, y - 28, -8, y - 13, -4, y - 2], [10, y - 28, 7, y - 14, 10, y - 5]]);
  if (jump) { leg(g, 24, y + 9, 48, -20); leg(g, -28, y + 9, -50, -1); } else { leg(g, 16, y + 11, 13 + f3[0], f3[1]); leg(g, -31, y + 10, -33 + f4[0], f4[1]); }
  if (pose === 'eat') head(g, 42, -27 + Math.sin(t * 11) * 2, .35, s, true);
  else head(g, 34, y - 23 - (run ? Math.sin(a * 2) * 1.2 : 0), jump ? -.05 : 0, s, blink || (s.happy > .2 && !run));
  g.restore();
}
