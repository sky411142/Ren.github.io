import type { Cat } from './cats';

// LED 點燈牆。每顆燈在 shader 裡從照片取一個顏色；
// 貓的動作是把取樣位置扭一下，所以轉頭、甩尾、伸手都還是同一張照片。
const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const FRAG = `
precision highp float;
uniform sampler2D uPhoto,uMask,uHeat,uText;
uniform vec2 uRes,uGrid,uOrg,uSize,uLook,uLamp;
uniform float uPitch,uScale,uTime,uBlink,uEar,uTail,uPaw,uPurr,uBoot,uNap,uLampOn;
uniform vec4 uHead,uEye;uniform vec3 uEarP,uTailP,uPawP;
uniform vec3 uRip[4];
float dome(vec2 p,vec2 c,vec2 r){return smoothstep(1.,.1,length((p-c)/r));}
float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec2 cell=floor(px/uPitch),mid=(cell+.5)*uPitch;
  vec2 p=(mid-uOrg)/uScale,q=p;                       // 照片座標
  float onCat=texture2D(uMask,p/uSize).r;
  vec4 heat=texture2D(uHeat,p/uSize);
  vec2 stroke=(heat.xy*255.-128.)/127.;
  // 關節
  q-=uLook*vec2(46.,30.)*dome(p,uHead.xy,uHead.zw);
  q.y-=uNap*34.*dome(p,uHead.xy,uHead.zw*1.15);
  q-=uEar*vec2(-16.,-22.)*dome(p,uEarP.xy,vec2(uEarP.z));
  q-=vec2(uTail*30.,-abs(uTail)*12.)*dome(p,uTailP.xy,vec2(uTailP.z));
  q.y+=uPaw*70.*dome(p,uPawP.xy,vec2(uPawP.z));
  q.y+=sin(uTime*1.5)*7.*dome(p,vec2(560.,900.),vec2(480.,230.));
  q-=stroke*26.*onCat;
  q.x+=sin(p.y*.09-uTime*34.)*4.*uPurr*onCat;
  // 天空慢慢流動
  float sky=(1.-onCat)*smoothstep(560.,760.,p.x)*smoothstep(420.,250.,p.y);
  q.x+=sin(uTime*.12+p.y*.004)*46.*sky;
  // 眼睛：閉眼時改取上方的毛
  float e=dome(q,uEye.xy,uEye.zw);
  q.y-=uBlink*46.*step(.08,e);
  vec3 c=texture2D(uPhoto,clamp(q/uSize,.002,.998)).rgb;
  c=pow(c,vec3(mix(1.35,1.5,onCat)))*mix(1.,1.45,onCat);
  c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,mix(1.25,1.02,onCat));
  // 眼睛自己會發光，瞳孔跟著視線走
  vec2 ep=(q-uEye.xy)/uEye.zw;float open_=1.-uBlink;
  float iris=smoothstep(1.05,.75,length(ep))*open_,pup=smoothstep(.42,.25,length((ep-uLook*.25)*vec2(1.5,.8)));
  c=mix(c,mix(vec3(.62,.85,.22)*(1.05+.15*sin(uTime*2.)),vec3(.03),pup),iris);
  // 上下超出照片的地方是沒點亮的燈
  float inside=smoothstep(-10.,190.,p.y+step(uOrg.y,1.)*400.)*step(p.y,uSize.y)*step(p.x,uSize.x);
  c*=inside;
  c+=heat.z*onCat*vec3(.75,.5,.2);
  float lamp=exp(-pow(length(mid-uLamp)/(uPitch*13.),2.))*uLampOn;
  c*=1.+lamp*.9; c+=lamp*vec3(.10,.065,.02);
  for(int i=0;i<4;i++){float d=length(mid-uRip[i].xy)/uPitch,t=uRip[i].z;c+=vec3(.9,.62,.25)*exp(-pow((d-t*70.)/3.5,2.))*exp(-t*2.6)*step(0.,t)*.8;}
  c*=mix(1.,.45,uNap*(1.-onCat*.5));
  c*=.94+.12*rnd(cell+floor(uTime*3.));
  // 開機：從貓開始往外點亮
  float far=length((p-uHead.xy)/uSize.x)+rnd(cell)*.18;
  c*=smoothstep(far,far+.08,uBoot*1.6);
  // 文字層
  vec2 tuv=(cell+.5)/uGrid;vec4 t=texture2D(uText,tuv);
  float halo=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)halo=max(halo,texture2D(uText,tuv+vec2(float(i),float(j))/uGrid).a);
  c*=1.-.72*step(.4,halo);
  float on=step(.5,t.a);
  c=mix(c,t.rgb*1.1,on);
  c=floor(clamp(c,0.,1.25)*20.+rnd(cell)*.6)/20.;       // 有限階數的亮度
  float l=max(c.r,max(c.g,c.b)),d=length(px-mid)/uPitch;
  float r=mix(.20,.46,sqrt(clamp(l,0.,1.))),aa=.75/uPitch;
  float dot_=smoothstep(r+aa,r-aa,d);
  vec3 base=vec3(.055,.038,.026);
  vec3 led=max(c,vec3(.10,.07,.05));
  vec3 o=mix(base+c*.20*exp(-d*d*3.),led,dot_);
  o+=dot_*c*.18*smoothstep(.3,.0,d);
  gl_FragColor=vec4(o,1.);
}`;

export type Mood = '在看窗外' | '在看你' | '呼嚕呼嚕' | '睡著了' | '吃飯中';
export interface Wall {
  pet(): void; feed(): void; nap(on: boolean): void; pause(): boolean;
  state(): { mood: Mood; purr: number; gaze: [number, number]; leds: number; paused: boolean };
}

const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const FISH = ['..Y....', 'Y.YYYY.', 'YYYYYKY', 'Y.YYYY.', '..Y....'];
const HEART = ['R.R', 'RRR', '.R.'];

export async function startWall(cv: HTMLCanvasElement, cat: Cat, title: string): Promise<Wall | null> {
  const gl = cv.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return null;
  const [photo, mask] = await Promise.all([load(cat.photo), load(cat.mask), document.fonts.load('16px DotGothic16', title + '在看窗外你呼嚕睡著了吃飯中')]);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pr = gl.createProgram()!;
  for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) { const h = gl.createShader(t)!; gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(pr, h); }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getShaderInfoLog(gl.getAttachedShaders(pr)![1])); return null; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n: string) => gl.getUniformLocation(pr, n);
  const u: Record<string, WebGLUniformLocation | null> = {};
  for (const n of ['Res', 'Grid', 'Org', 'Size', 'Look', 'Lamp', 'Pitch', 'Scale', 'Time', 'Blink', 'Ear', 'Tail', 'Paw', 'Purr', 'Boot', 'Nap', 'LampOn', 'Head', 'Eye', 'EarP', 'TailP', 'PawP', 'Rip']) u[n] = U('u' + n);
  const tex = (unit: number, name: string, filter: number) => {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform1i(U(name), unit);
  };
  tex(0, 'uPhoto', gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo);
  tex(1, 'uMask', gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, mask);
  tex(2, 'uHeat', gl.LINEAR); tex(3, 'uText', gl.NEAREST);
  gl.uniform2f(u.Size, ...cat.size); gl.uniform4f(u.Head, ...cat.head); gl.uniform4f(u.Eye, ...cat.eye);
  gl.uniform3f(u.EarP, ...cat.ear); gl.uniform3f(u.TailP, ...cat.tail); gl.uniform3f(u.PawP, ...cat.paw);

  // 遮罩資料：判斷有沒有摸到貓
  const mc = document.createElement('canvas'); mc.width = mask.width; mc.height = mask.height;
  const mx = mc.getContext('2d', { willReadFrequently: true })!; mx.drawImage(mask, 0, 0);
  const md = mx.getImageData(0, 0, mc.width, mc.height).data;
  const hit = (x: number, y: number) => { const i = Math.floor(x / cat.size[0] * mc.width), j = Math.floor(y / cat.size[1] * mc.height); return i >= 0 && j >= 0 && i < mc.width && j < mc.height && md[(j * mc.width + i) * 4] > 90; };

  // 撫摸的痕跡：方向與熱度，會慢慢退掉
  const HW = 96, HH = 72, heat = new Float32Array(HW * HH * 3), bytes = new Uint8Array(HW * HH * 4);
  const tc = document.createElement('canvas'), tx = tc.getContext('2d', { willReadFrequently: true })!;

  let W = 0, H = 0, dpr = 1, pitch = 5, scale = 1, ox = 0, oy = 0, cols = 1, rows = 1, tall = false;
  let t = 0, last = 0, raf = 0, seen = true, paused = false, boot = still ? 1 : 0;
  let lx = 0, ly = 0, tlx = 0, tly = 0, lamp = 0, mx0 = -999, my0 = -999, inside = false, idle = 9;
  let blink = 0, blinkAt = 2.5, ear = 0, earAt = 4, tail = 0, tailKick = 0, paw = 0, purr = 0, nap = 0, napOn = false, eat = 0;
  let wander = [.2, 0], wanderAt = 0;
  const rip = new Float32Array(12).fill(-1); let ripN = 0;
  let sprites: { k: 'fish' | 'heart'; x: number; y: number; vy: number; l: number }[] = [];

  const mood = (): Mood => eat > 0 ? '吃飯中' : napOn ? '睡著了' : purr > .35 ? '呼嚕呼嚕' : inside && idle < 4 ? '在看你' : '在看窗外';
  const toCell = (x: number, y: number) => [(ox + x * scale) / pitch, (oy + y * scale) / pitch];

  function text() {
    tx.clearRect(0, 0, cols, rows);
    const big = cols >= 140 ? 32 : 16, x = tall ? Math.round(cols * .055) : Math.round(cols * .5), y = Math.round((tall ? 78 : 92) * dpr / pitch);
    tx.textBaseline = 'top'; tx.fillStyle = '#fff1cf'; tx.font = `${big}px DotGothic16`; tx.fillText(title, x, y);
    tx.fillStyle = '#ffb547'; tx.font = '16px DotGothic16'; tx.fillText(mood(), x, y + big + 5);
    const art = (rowsArt: string[], cx: number, cy: number) => rowsArt.forEach((r, j) => [...r].forEach((c, i) => { if (c === '.') return; tx.fillStyle = { Y: '#ffd84d', K: '#3a2410', R: '#ff6a5a' }[c]!; tx.fillRect(Math.round(cx) + i, Math.round(cy) + j, 1, 1); }));
    for (const s of sprites) art(s.k === 'fish' ? FISH : HEART, s.x, s.y);
    gl!.activeTexture(gl!.TEXTURE3); gl!.pixelStorei(gl!.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, tc);
  }
  function rub(x: number, y: number, dx: number, dy: number) {
    const n = Math.hypot(dx, dy) || 1, cx = x / cat.size[0] * HW, cy = y / cat.size[1] * HH;
    for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) {
      const X = Math.round(cx) + i, Y = Math.round(cy) + j; if (X < 0 || Y < 0 || X >= HW || Y >= HH) continue;
      const w = Math.exp(-(i * i + j * j) / 9) * .55, o = (Y * HW + X) * 3;
      heat[o] += (dx / n - heat[o]) * w; heat[o + 1] += (dy / n - heat[o + 1]) * w; heat[o + 2] += (1 - heat[o + 2]) * w * .8;
    }
    purr = Math.min(1, purr + Math.min(n, 60) / 2600);
  }
  function step(d: number) {
    t += d; boot = Math.min(1, boot + d / 1.9); idle += d;
    const ease = (r: number) => 1 - Math.exp(-d * r);
    if (!inside || idle > 4) { if (t > wanderAt) { wanderAt = t + 2 + Math.random() * 3; wander = [Math.random() * 1.1 - .45, Math.random() * .8 - .45]; } tlx = wander[0]; tly = wander[1]; }
    const f = sprites.find((s) => s.k === 'fish'); if (f) { const h = toCell(cat.head[0], cat.head[1]); tlx = Math.max(-1, Math.min(1, (f.x - h[0]) / 30)); tly = Math.max(-1, Math.min(1, (f.y - h[1]) / 30)); }
    if (napOn) { tlx = -.2; tly = .3; }
    lx += (tlx - lx) * ease(napOn ? 1.5 : 5); ly += (tly - ly) * ease(napOn ? 1.5 : 5);
    nap += ((napOn ? 1 : 0) - nap) * ease(1.6); lamp += ((inside ? 1 : 0) - lamp) * ease(6);
    purr = Math.max(0, purr - d * .09); eat = Math.max(0, eat - d);
    if (t > blinkAt) blinkAt = t + .16 + (Math.random() < .25 ? .3 : 2 + Math.random() * 4);
    const shut = napOn || purr > .5 || blinkAt - t < .16; blink += ((shut ? 1 : 0) - blink) * ease(shut ? 26 : 14);
    if (t > earAt) { earAt = t + 3 + Math.random() * 6; ear = 1; } ear *= Math.exp(-d * 9);
    tailKick *= Math.exp(-d * 1.2); tail = Math.sin(t * (1.1 + purr)) * (.55 + purr * .3) * (1 - nap * .8) + Math.sin(t * 9) * tailKick;
    paw = Math.max(0, paw - d * 1.6);
    for (let i = 0; i < 4; i++) if (rip[i * 3 + 2] >= 0) { rip[i * 3 + 2] += d; if (rip[i * 3 + 2] > 3) rip[i * 3 + 2] = -1; }
    const k = Math.exp(-d * 1.5); for (let i = 0; i < heat.length; i++) heat[i] *= k;
    if (purr > .3 && Math.random() < d * 2.2) { const h = toCell(cat.head[0] + 60 + Math.random() * 260, cat.head[1] - 190); sprites.push({ k: 'heart', x: h[0], y: h[1], vy: -9, l: 1.8 }); }
    const floor = toCell(0, cat.paw[1] - 60)[1];
    sprites = sprites.filter((s) => { s.l -= d; if (s.k === 'fish') { s.vy += 130 * d; s.y += s.vy * d; if (s.y > floor) { if (s.l > 1.1) { s.l = 1.1; paw = 1; eat = 2.6; purr = Math.max(purr, .55); } s.y = floor; s.vy = 0; } } else s.y += s.vy * d; return s.l > 0; });
  }
  function draw() {
    if (!W) return;
    text();
    for (let i = 0; i < HW * HH; i++) { bytes[i * 4] = 128 + heat[i * 3] * heat[i * 3 + 2] * 127; bytes[i * 4 + 1] = 128 + heat[i * 3 + 1] * heat[i * 3 + 2] * 127; bytes[i * 4 + 2] = heat[i * 3 + 2] * 255; bytes[i * 4 + 3] = 255; }
    gl!.activeTexture(gl!.TEXTURE2); gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, HW, HH, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, bytes);
    const s1 = (n: string, v: number) => gl!.uniform1f(u[n], v);
    s1('Time', t); s1('Blink', blink); s1('Ear', ear); s1('Tail', tail); s1('Paw', Math.sin(Math.min(1, paw) * Math.PI)); s1('Purr', still ? 0 : purr); s1('Boot', boot); s1('Nap', nap); s1('LampOn', lamp);
    gl!.uniform2f(u.Look, lx, ly); gl!.uniform2f(u.Lamp, mx0, my0); gl!.uniform3fv(u.Rip, rip);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }
  function frame(now: number) { raf = 0; const d = Math.min(.05, (now - last) / 1000 || 0); last = now; step(d); draw(); run(); }
  function run() { if (!raf && seen && !paused && (!still || idle < 3 || eat > 0 || sprites.length)) raf = requestAnimationFrame(frame); }

  function size() {
    dpr = Math.min(2, devicePixelRatio || 1); const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    W = cv.width = Math.round(w * dpr); H = cv.height = Math.round(h * dpr); tall = w / h < 1;
    pitch = Math.max(2.4 * dpr, W / (tall ? 150 : 340)); cols = Math.ceil(W / pitch); rows = Math.ceil(H / pitch); tc.width = cols; tc.height = rows;
    const [iw, ih] = cat.size;
    if (tall) { scale = W / cat.focus; ox = 0; oy = H - ih * scale * .93; }
    else { scale = Math.max(W / iw, H / ih); ox = 0; oy = -(ih * scale - H) * (h < 420 ? .62 : .42); }
    gl!.viewport(0, 0, W, H); gl!.uniform2f(u.Res, W, H); gl!.uniform2f(u.Grid, cols, rows); gl!.uniform2f(u.Org, ox, oy); gl!.uniform1f(u.Pitch, pitch); gl!.uniform1f(u.Scale, scale);
    draw();
  }
  const at = (e: PointerEvent) => { const r = cv.getBoundingClientRect(), X = (e.clientX - r.left) * dpr, Y = (e.clientY - r.top) * dpr; return [X, Y, (X - ox) / scale, (Y - oy) / scale]; };
  let px = 0, py = 0;
  cv.addEventListener('pointermove', (e) => {
    const [X, Y, x, y] = at(e), dx = x - px, dy = y - py, on = hit(x, y); px = x; py = y; mx0 = X; my0 = Y;
    if (inside && on && Math.hypot(dx, dy) > 1) { rub(x, y, dx, dy); if (napOn && purr > .3) napOn = false; }
    tlx = Math.max(-1, Math.min(1, (x - cat.head[0] - 100) / 650)); tly = Math.max(-1, Math.min(1, (y - cat.head[1]) / 420));
    cv.style.cursor = on ? 'grab' : 'crosshair'; inside = true; idle = 0; run();
  });
  cv.addEventListener('pointerdown', (e) => {
    const [X, Y, x, y] = at(e); px = x; py = y; mx0 = X; my0 = Y; inside = true; idle = 0;
    rip.set([X, Y, 0], ripN++ % 4 * 3);
    const near = (c: number[], r: number) => Math.hypot(x - c[0], y - c[1]) < r;
    if (near(cat.paw, 150)) paw = 1; else if (near(cat.tail, 150)) tailKick = 1; else if (near(cat.ear, 90)) { ear = 1.4; } else if (hit(x, y)) purr = Math.min(1, purr + .12); else ear = .8;
    napOn = false; run();
  });
  const leave = () => { inside = false; idle = 0; };
  cv.addEventListener('pointerleave', leave); cv.addEventListener('pointercancel', leave);
  cv.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') leave(); });
  new ResizeObserver(size).observe(cv);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(cv);
  size(); if (still) { step(.01); draw(); } run();

  return {
    pet() { napOn = false; idle = 0; let i = 0; const go = () => { const x = 420 + i * 28; rub(x, 850 + i * 6, 40, 8); purr = Math.min(1, purr + .035); idle = 0; run(); if (i++ < 18) setTimeout(go, 45); }; go(); },
    feed() { napOn = false; idle = 0; const c = toCell(cat.paw[0] + 190, cat.head[1] - 560); sprites.push({ k: 'fish', x: c[0], y: Math.max(0, c[1]), vy: 0, l: 6 }); run(); },
    nap(on) { napOn = on; purr = 0; idle = 0; run(); },
    pause() { paused = !paused; run(); return paused; },
    state: () => ({ mood: mood(), purr: Math.round(purr * 100), gaze: [+lx.toFixed(2), +ly.toFixed(2)], leds: cols * rows, paused }),
  };
}
