/* SAC LEARN · Engineering Graphics — drafting renderer and step-by-step construction player */
(() => {
const TAU = Math.PI * 2, D2R = Math.PI / 180;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let PAL = null;
const cssv = n => getComputedStyle(document.body).getPropertyValue(n).trim();
function pal(force) {
  if (force === 'light') return { fg: '#0f172a', mu: '#475569', sub: '#64748b', acc: '#1d4ed8', vio: '#7c3aed', bad: '#dc2626', good: '#16a34a', warn: '#b45309', line: '#cbd5e1', bg: '#ffffff', grid: '#e2e8f0', paper: '#ffffff' };
  if (!PAL) PAL = { fg: cssv('--fg'), mu: cssv('--muted'), sub: cssv('--subtle'), acc: cssv('--accent'), vio: cssv('--violet'), bad: cssv('--bad'), good: cssv('--good'), warn: cssv('--warn'), line: cssv('--line'), bg: cssv('--elevated'), grid: cssv('--grid'), paper: cssv('--paper') };
  return PAL;
}
window.addEventListener('themechange', () => { PAL = null; });
const CADP = { fg: '#e6edf3', mu: '#9aa4af', sub: '#6b7480', acc: '#5ccfe6', vio: '#c3a6ff', bad: '#ff6b6b', good: '#7ee787', warn: '#ffd166', line: '#3a414b', bg: '#1b1f24', grid: '#262b32', paper: '#1b1f24' };

/* line styles: width in px, colour key, dash */
const ST = {
  final: { w: 2.2, c: 'fg' }, stage: { w: 1.4, c: 'fg' }, hidden: { w: 1.2, c: 'fg', d: [5, 3] }, shidden: { w: 1, c: 'mu', d: [4, 3] },
  axis: { w: .9, c: 'sub', d: [14, 3, 2, 3] }, cons: { w: .8, c: 'mu' }, proj: { w: .7, c: 'sub' }, locus: { w: .9, c: 'vio', d: [5, 4] },
  arc: { w: .9, c: 'acc' }, xy: { w: 1.3, c: 'fg' }, tl: { w: 2.4, c: 'acc' }, hatch: { w: .8, c: 'acc' }, cut: { w: 1.3, c: 'acc', d: [16, 4, 3, 4] },
  dim: { w: .8, c: 'mu' }, ghost: { w: 1, c: 'line' }, trace: { w: 2, c: 'bad' }, sec: { w: 2.2, c: 'acc' }, path: { w: 2.4, c: 'bad' }, cad: { w: 1.6, c: 'fg' },
};
const LBL = /^([A-Za-z]+|\d+)(\d*)('*)$/;

/* ---------- geometry of primitives ---------- */
function pPts(p) {
  switch (p.k) {
    case 'line': return [p.a, p.b];
    case 'poly': return p.pts;
    case 'arc': { const n = Math.max(8, Math.ceil(Math.abs(p.a1 - p.a0) / 6)); const r = []; for (let i = 0; i <= n; i++) { const a = (p.a0 + (p.a1 - p.a0) * i / n) * D2R; r.push([p.c[0] + p.r * Math.cos(a), p.c[1] + p.r * Math.sin(a)]); } return r; }
    case 'dim': return [p.a, p.b];
    case 'hatch': return p.pts;
    case 'lbl': case 'txt': case 'dot': return [p.p];
    case 'ang': return [p.c];
    default: return [];
  }
}
function bounds(prims) {
  let lo = [1e9, 1e9], hi = [-1e9, -1e9];
  prims.forEach(p => { if (p.nob) return; pPts(p).forEach(q => { if (!q || !isFinite(q[0]) || !isFinite(q[1])) return; lo[0] = Math.min(lo[0], q[0]); lo[1] = Math.min(lo[1], q[1]); hi[0] = Math.max(hi[0], q[0]); hi[1] = Math.max(hi[1], q[1]); }); });
  if (lo[0] > hi[0]) { lo = [0, 0]; hi = [100, 60]; }
  return [lo[0], lo[1], hi[0], hi[1]];
}
function view(W, H, b, pad) {
  const bw = Math.max(1, b[2] - b[0]), bh = Math.max(1, b[3] - b[1]);
  const s = Math.min((W - 2 * pad) / bw, (H - 2 * pad) / bh);
  const ox = W / 2 - s * (b[0] + b[2]) / 2, oy = H / 2 + s * (b[1] + b[3]) / 2;
  const T = q => [ox + s * q[0], oy - s * q[1]]; T.s = s; T.inv = q => [(q[0] - ox) / s, (oy - q[1]) / s]; return T;
}
const plen = pts => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
function primDur(p, T) {
  switch (p.k) {
    case 'line': case 'poly': case 'arc': { const L = plen(pPts(p).map(T)) + (p.close ? Math.hypot(...T(p.pts[0]).map((v, i) => v - T(p.pts.at(-1))[i])) : 0); return Math.min(1.5, Math.max(.14, L / 340)); }
    case 'hatch': return .55; case 'dim': return .4; case 'ang': return .3; case 'dot': return .12; default: return .16;
  }
}

/* ---------- drawing ---------- */
function setStyle(c, st, P, alpha = 1) { const s = ST[st] || ST.final; c.strokeStyle = P[s.c] || P.fg; c.lineWidth = s.w; c.setLineDash(s.d || []); c.globalAlpha = alpha; c.lineCap = 'round'; c.lineJoin = 'round'; }
function partialPath(c, pts, u) {
  const L = plen(pts), goal = L * u; let acc = 0; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); let tip = pts[0];
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc + l >= goal) { const t = l ? (goal - acc) / l : 1; tip = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; c.lineTo(tip[0], tip[1]); c.stroke(); return { tip, dir: [b[0] - a[0], b[1] - a[1]] }; } acc += l; c.lineTo(b[0], b[1]); tip = b; }
  c.stroke(); const n = pts.length; return { tip, dir: n > 1 ? [pts[n - 1][0] - pts[n - 2][0], pts[n - 1][1] - pts[n - 2][1]] : [1, 0] };
}
function label(c, x, y, t, col, size, al = 'center', base = 'middle', font) {
  c.fillStyle = col; c.textBaseline = base; c.setLineDash([]);
  const m = String(t).match(LBL);
  const F = font || 'Geist,system-ui,sans-serif';
  if (!m) { c.font = `${size}px ${F}`; c.textAlign = al; c.fillText(t, x, y); return; }
  const [, b, sub, pr] = m; c.font = `${size}px ${F}`; const wb = c.measureText(b).width; c.font = `${size * .72}px ${F}`; const ws = sub ? c.measureText(sub).width : 0; c.font = `${size}px ${F}`; const wp = pr ? c.measureText(pr).width : 0;
  const W = wb + ws + wp; let x0 = al === 'center' ? x - W / 2 : al === 'right' ? x - W : x;
  c.textAlign = 'left'; c.fillText(b, x0, y); x0 += wb;
  if (sub) { c.font = `${size * .72}px ${F}`; c.fillText(sub, x0, y + size * .32); c.font = `${size}px ${F}`; }
  if (pr) c.fillText(pr, x0 + ws, y - (sub ? 0 : 0));
}
const DIRS = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0], ne: [.75, -.75], nw: [-.75, -.75], se: [.75, .75], sw: [-.75, .75] };
function drawPrim(c, T, p, u, P, o = {}) {
  const st = p.s || 'final', fs = o.fs || 12;
  if (p.k === 'line' || p.k === 'poly' || p.k === 'arc') {
    let pts = pPts(p).map(T); if (p.close) pts = pts.concat([pts[0]]);
    setStyle(c, st, P, p.al ?? 1); const r = partialPath(c, pts, u); c.globalAlpha = 1;
    return { tip: r.tip, dir: r.dir, tool: p.k === 'arc' ? 'compass' : (st === 'proj' || st === 'locus' || st === 'cons' || st === 'xy' || st === 'cut') ? 'square' : 'pencil', c: p.k === 'arc' ? T(p.c) : null };
  }
  if (p.k === 'lbl') { const q = T(p.p); const dv = typeof p.dir === 'number' ? [Math.cos(p.dir * D2R), -Math.sin(p.dir * D2R)] : (DIRS[p.dir || 'ne'] || DIRS.ne); const off = p.off ?? 10; c.globalAlpha = u; label(c, q[0] + dv[0] * off, q[1] + dv[1] * off, p.t, P[p.c || 'fg'], p.size || fs); c.globalAlpha = 1; return null; }
  if (p.k === 'txt') { const q = T(p.p); c.globalAlpha = u; c.font = `${p.w || 400} ${p.size || fs}px ${p.mono ? '"JetBrains Mono",monospace' : 'Geist,system-ui,sans-serif'}`; c.fillStyle = P[p.c || 'mu']; c.textAlign = p.al || 'center'; c.textBaseline = 'middle'; c.setLineDash([]); c.fillText(p.t, q[0], q[1]); c.globalAlpha = 1; return null; }
  if (p.k === 'dot') { const q = T(p.p); c.globalAlpha = Math.min(1, u * 2); c.beginPath(); c.arc(q[0], q[1], p.r || 3, 0, TAU); c.fillStyle = P[p.c || 'fg']; c.fill(); c.globalAlpha = 1; return null; }
  if (p.k === 'ang') {
    const q = T(p.c), r = p.r || 30; setStyle(c, 'dim', P); c.strokeStyle = P[p.col || 'acc']; c.lineWidth = 1;
    const a0 = p.a0 * D2R, a1 = p.a0 * D2R + (p.a1 - p.a0) * D2R * u; c.beginPath(); c.arc(q[0], q[1], r, -a0, -a1, p.a1 > p.a0); c.stroke();
    if (u > .6 && p.t) { const am = (p.a0 + p.a1) / 2 * D2R, rr = r + 11 + (p.t.length > 2 ? p.t.length * 2.2 : 0); c.globalAlpha = (u - .6) / .4; label(c, q[0] + Math.cos(am) * rr, q[1] - Math.sin(am) * rr, p.t, P[p.col || 'acc'], fs - 1); c.globalAlpha = 1; }
    return null;
  }
  if (p.k === 'dim') {
    const a = p.a, b = p.b, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, off = p.off || 0;
    const A = T([a[0] + nx * off, a[1] + ny * off]), B = T([b[0] + nx * off, b[1] + ny * off]);
    setStyle(c, 'dim', P, u); c.beginPath();
    if (off) { const e = 2 / T.s * 0; const a0 = T(a), b0 = T(b); c.moveTo(a0[0], a0[1]); c.lineTo(A[0] + (A[0] - a0[0]) * .08, A[1] + (A[1] - a0[1]) * .08); c.moveTo(b0[0], b0[1]); c.lineTo(B[0] + (B[0] - b0[0]) * .08, B[1] + (B[1] - b0[1]) * .08); }
    c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke();
    const ang = Math.atan2(B[1] - A[1], B[0] - A[0]); c.fillStyle = P.mu;
    [[A, ang], [B, ang + Math.PI]].forEach(([q, t]) => { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[0] + 8 * Math.cos(t - .25), q[1] + 8 * Math.sin(t - .25)); c.lineTo(q[0] + 8 * Math.cos(t + .25), q[1] + 8 * Math.sin(t + .25)); c.closePath(); c.fill(); });
    if (p.t) { c.save(); const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; let t = ang; if (t > Math.PI / 2) t -= Math.PI; if (t < -Math.PI / 2) t += Math.PI; c.translate(mx, my); c.rotate(t); c.font = `${fs - 1}px "JetBrains Mono",monospace`; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.fillStyle = P.mu; c.fillText(p.t, 0, -3); c.restore(); }
    c.globalAlpha = 1; return null;
  }
  if (p.k === 'hatch') {
    const pts = p.pts.map(T); if (pts.length < 3) return null;
    c.save(); c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.clip();
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const gap = Math.max(5, (p.gap || 2.6) * T.s), ang = (p.ang ?? 45) * D2R, ca = Math.cos(ang), sa = Math.sin(ang);
    const span = (x1 - x0) + (y1 - y0), n = Math.ceil(span / gap * 1.5);
    setStyle(c, 'hatch', P); c.beginPath(); const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, nl = Math.ceil(n * u);
    for (let i = -n; i <= -n + nl * 2; i++) { const ox = cx + i * gap * sa, oy = cy + i * gap * ca; c.moveTo(ox - ca * span, oy + sa * span); c.lineTo(ox + ca * span, oy - sa * span); }
    c.stroke(); c.restore(); return null;
  }
  return null;
}
function grid(c, T, W, H, P) {
  const st = T.s * 10 >= 18 ? 10 : 20; const inv0 = T.inv([0, H]), inv1 = T.inv([W, 0]);
  c.save(); c.lineWidth = 1; c.setLineDash([]);
  for (let pass = 0; pass < 2; pass++) {
    const g = pass ? st : st / 2; if (!pass && T.s * g < 7) continue;
    c.strokeStyle = P.grid; c.globalAlpha = pass ? .9 : .45; c.beginPath();
    for (let x = Math.floor(inv0[0] / g) * g; x <= inv1[0]; x += g) { const q = T([x, 0]); c.moveTo(Math.round(q[0]) + .5, 0); c.lineTo(Math.round(q[0]) + .5, H); }
    for (let y = Math.floor(inv0[1] / g) * g; y <= inv1[1]; y += g) { const q = T([0, y]); c.moveTo(0, Math.round(q[1]) + .5); c.lineTo(W, Math.round(q[1]) + .5); }
    c.stroke();
  }
  c.restore();
}
/* drawing tools shown on screen */
function tools(c, info, P) {
  if (!info || !info.tip) return; const [x, y] = info.tip;
  c.save(); c.setLineDash([]); c.globalAlpha = 1;
  if (info.tool === 'compass' && info.c) {
    const [cx, cy] = info.c, dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, mx = (x + cx) / 2, my = (y + cy) / 2, h = Math.max(46, d * .75), hx = mx + dy / d * -h * Math.sign(dy || 1) * 0, hy = my - h;
    c.lineWidth = 3; c.strokeStyle = P.mu; c.globalAlpha = .75; c.beginPath(); c.moveTo(cx, cy - 4); c.lineTo(hx, hy); c.lineTo(x, y - 6); c.stroke();
    c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy - 6); c.stroke(); c.fillStyle = P.fg; c.beginPath(); c.arc(hx, hy, 4.5, 0, TAU); c.fill(); c.fillRect(hx - 2, hy - 18, 4, 14);
    c.fillStyle = P.acc; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y - 8); c.lineTo(x + 3, y - 8); c.closePath(); c.fill();
  } else {
    if (info.tool === 'square' && info.dir) {
      let [dx, dy] = info.dir; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; let nx = -dy, ny = dx; if (ny < 0 || (ny === 0 && nx < 0)) { nx = -nx; ny = -ny; }
      const ax = x + dx * 26 + nx * 3, ay = y + dy * 26 + ny * 3, bx = ax - dx * 150, by = ay - dy * 150, cx = bx + nx * 150, cy = by + ny * 150;
      c.globalAlpha = .1; c.fillStyle = P.acc; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.lineTo(cx, cy); c.closePath(); c.fill(); c.globalAlpha = .45; c.strokeStyle = P.acc; c.lineWidth = 1; c.stroke();
      const ix = bx + (ax - bx) * .35 + (cx - bx) * .2, iy = by + (ay - by) * .35 + (cy - by) * .2; c.globalAlpha = .3; c.beginPath(); c.moveTo(ix, iy); c.lineTo(ix + (ax - bx) * .35, iy + (ay - by) * .35); c.lineTo(ix + (cx - bx) * .38, iy + (cy - by) * .38); c.closePath(); c.stroke();
    }
    const a = -55 * D2R, ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux, L = 96, w = 5;
    c.globalAlpha = .92; c.fillStyle = P.fg; c.beginPath(); c.moveTo(x, y); c.lineTo(x + ux * 9 + vx * 1.6, y + uy * 9 + vy * 1.6); c.lineTo(x + ux * 9 - vx * 1.6, y + uy * 9 - vy * 1.6); c.closePath(); c.fill();
    c.fillStyle = '#e8c9a0'; c.beginPath(); c.moveTo(x + ux * 9 + vx * 1.6, y + uy * 9 + vy * 1.6); c.lineTo(x + ux * 22 + vx * w, y + uy * 22 + vy * w); c.lineTo(x + ux * 22 - vx * w, y + uy * 22 - vy * w); c.lineTo(x + ux * 9 - vx * 1.6, y + uy * 9 - vy * 1.6); c.closePath(); c.fill();
    c.fillStyle = P.acc; c.beginPath(); c.moveTo(x + ux * 22 + vx * w, y + uy * 22 + vy * w); c.lineTo(x + ux * L + vx * w, y + uy * L + vy * w); c.lineTo(x + ux * L - vx * w, y + uy * L - vy * w); c.lineTo(x + ux * 22 - vx * w, y + uy * 22 - vy * w); c.closePath(); c.fill();
    c.globalAlpha = .35; c.fillStyle = '#fff'; c.fillRect(0, 0, 0, 0); c.strokeStyle = '#ffffff'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + ux * 24, y + uy * 24); c.lineTo(x + ux * (L - 2), y + uy * (L - 2)); c.stroke();
  }
  c.restore();
}

/* ---------- static render (thumbnails, export) ---------- */
function renderAll(c, W, H, d, P, o = {}) {
  const prims = d.steps.flatMap(s => s.prims);
  const T = view(W, H, d.bounds || bounds(prims), o.pad ?? 24);
  if (o.grid !== false) grid(c, T, W, H, P);
  prims.forEach(p => { if (o.noText && (p.k === 'txt' || p.k === 'dim')) return; drawPrim(c, T, p, 1, P, { fs: o.fs }); });
  return T;
}
function thumb(cv, d, cad) {
  const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), W = Math.max(100, r.width), H = Math.max(80, r.height);
  cv.width = W * dpr; cv.height = H * dpr; const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
  if (cad) { c.fillStyle = CADP.bg; c.fillRect(0, 0, W, H); }
  renderAll(c, W, H, d, cad ? CADP : pal(), { pad: 12, fs: 9, grid: false, noText: true });
}
function exportPNG(d, title, q) {
  const W = 1754, H = 1240, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), P = pal('light');
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.strokeStyle = '#0f172a'; c.lineWidth = 3; c.strokeRect(40, 40, W - 80, H - 80);
  const tbH = 120; c.lineWidth = 1.5; c.strokeRect(W - 40 - 640, H - 40 - tbH, 640, tbH);
  c.beginPath(); c.moveTo(W - 680, H - 40 - tbH / 2); c.lineTo(W - 40, H - 40 - tbH / 2); c.moveTo(W - 360, H - 40 - tbH); c.lineTo(W - 360, H - 40); c.stroke();
  c.fillStyle = '#0f172a'; c.textAlign = 'left'; c.textBaseline = 'middle';
  let fsz = 22; c.font = `500 ${fsz}px Geist,system-ui,sans-serif`; while (c.measureText(title).width > 290 && fsz > 12) { fsz--; c.font = `500 ${fsz}px Geist,system-ui,sans-serif`; }
  if (c.measureText(title).width > 290) { const w = title.split(' '); let a = '', b = ''; w.forEach(x => { if (!b && c.measureText(a + x).width < 290) a += x + ' '; else b += x + ' '; }); c.fillText(a.trim(), W - 666, H - 40 - tbH * .75 - 9); c.fillText(b.trim(), W - 666, H - 40 - tbH * .75 + 9); } else c.fillText(title, W - 666, H - 40 - tbH * .75); c.font = '18px Geist,system-ui,sans-serif'; c.fillText('SAC LEARN · Engineering Graphics', W - 346, H - 40 - tbH * .75);
  c.fillText('Scale 1:1 · Dimensions in mm', W - 666, H - 40 - tbH * .25); c.fillText('First angle projection', W - 346, H - 40 - tbH * .25);
  if (q) { c.font = '17px Geist,system-ui,sans-serif'; c.fillStyle = '#334155'; const words = q.replace(/<[^>]+>/g, '').split(' '); let line = '', y = 74; words.forEach(w => { if (c.measureText(line + w).width > W - 160) { c.fillText(line, 64, y); line = ''; y += 24; } line += w + ' '; }); c.fillText(line, 64, y); }
  c.save(); c.translate(60, 140); renderAll(c, W - 120, H - 140 - 60 - tbH, d, P, { pad: 30, fs: 15, grid: false }); c.restore();
  const a = document.createElement('a'); a.download = (title || 'drawing').replace(/[^A-Za-z0-9 _.-]/g, '').trim().replace(/\s+/g, '-') + '.png'; a.href = cv.toDataURL('image/png'); a.click();
}

/* ---------- player ---------- */
const IC = {
  play: '<path d="M7 4v16l13-8z"/>', pause: '<path d="M7 4h3v16H7zM14 4h3v16h-3z"/>', prev: '<path d="M18 5 9 12l9 7z"/><path d="M6 5v14"/>', next: '<path d="m6 5 9 7-9 7z"/><path d="M18 5v14"/>', restart: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  dl: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>', cube: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5"/><path d="M12 13v8"/>', bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  pen: '<path d="M12 20h9"/><path d="M16.4 3.6a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/>', all: '<path d="M4 6h16M4 12h16M4 18h10"/>', max: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
};
const ic = (n, w = 16) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const fill = (s, p) => String(s).replace(/\{(\w+)\}/g, (m, k) => p[k] != null ? (+p[k] === p[k] ? +(+p[k]).toFixed(1) : p[k]) : m);
const live = new Set();
function stopAll() { live.forEach(i => i.stop()); }

function player(host, prob, opt = {}) {
  const params = { ...(prob.p || {}) };
  const root = document.createElement('div'); root.className = 'dp' + (prob.cad ? ' cad' : '');
  const sl = prob.sl || [];
  root.innerHTML = `${opt.q !== false && prob.q ? `<div class="dp-q"><div class="dp-qt" data-qt></div><div class="dp-meta">${prob.marks ? `<span class="chip ghost">${prob.marks} marks</span>` : ''}${prob.src ? `<span class="chip ghost">${prob.src}</span>` : ''}</div></div>` : ''}
  <div class="dp-stage"><canvas class="dp-cv" aria-label="${(prob.title || 'Construction').replace(/"/g, '')}" role="img"></canvas><canvas class="dp-3d" hidden></canvas><div class="dp-pred" hidden></div><div class="dp-warn" hidden></div></div>
  <div class="dp-cap"><div class="dp-step"><span class="dp-n mono"></span><b class="dp-t"></b></div><p class="dp-d"></p></div>
  <div class="dp-bar"><div class="dp-btns"><button class="icon-btn" data-a="restart" aria-label="Restart">${ic('restart')}</button><button class="icon-btn" data-a="prev" aria-label="Previous step">${ic('prev')}</button><button class="icon-btn dp-play" data-a="play" aria-label="Play">${ic('play')}</button><button class="icon-btn" data-a="next" aria-label="Next step">${ic('next')}</button></div>
  <input type="range" class="dp-scrub" min="0" max="1000" value="0" aria-label="Scrub through the construction"><span class="mono subtle dp-c"></span>
  <div class="dp-tog"><div class="seg" data-speed><button data-v=".5">0.5×</button><button class="on" data-v="1">1×</button><button data-v="2">2×</button></div><button class="tog" data-t="tools" aria-pressed="true" title="Show drawing tools">${ic('pen')}<span>Tools</span></button>${prob.noPredict ? '' : `<button class="tog" data-t="pred" aria-pressed="false" title="Predict the next step">${ic('bulb')}<span>Predict</span></button>`}<button class="tog" data-t="3d" aria-pressed="false" title="Show the object in 3D" hidden>${ic('cube')}<span>3D</span></button><button class="tog" data-t="all" title="Show the finished drawing">${ic('all')}<span>Finished</span></button><button class="tog" data-t="dl" title="Download as a drawing sheet">${ic('dl')}<span>Sheet</span></button></div></div>
  ${sl.length ? `<div class="dp-params"><span class="label">Try your own values</span><div class="dp-sl"></div><button class="btn sm" data-reset>Reset to the question</button></div>` : ''}
  <div class="dp-res" hidden></div>`;
  host.innerHTML = ''; host.appendChild(root);
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const cv = $('.dp-cv'), ctx = cv.getContext('2d');
  let d, steps, T, W = 0, H = 0, stageW = 0, dur = [], starts = [], total = 0, t = 0, playing = false, speed = 1, showTools = !RM, predict = false, pendingPredict = -1, raf = 0, vis = true, last = 0, dirty = true, inset = null;
  const timeline = () => {
    dur = []; starts = []; total = 0;
    steps.forEach(s => {
      const ps = []; let tt = 0, gid = null, gStart = 0, gEnd = 0;
      s.prims.forEach(p => { const dd = primDur(p, T) / (p.fast ? 3 : 1); if (p.g != null && p.g === gid) { ps.push([gStart, dd]); gEnd = Math.max(gEnd, gStart + dd); tt = gEnd; } else { gid = p.g ?? null; gStart = tt; ps.push([tt, dd]); tt += dd; gEnd = tt; } });
      s._pt = ps; s._dur = tt + .45; starts.push(total); total += s._dur;
    });
  };
  function build() {
    try { d = prob.build(params); } catch (e) { console.error(prob.id, e); d = { steps: [{ t: 'Could not draw', d: String(e.message || e), prims: [] }] }; }
    steps = d.steps.filter(s => s.prims.length || s.t);
    const qt = $('[data-qt]'); if (qt) qt.innerHTML = typeof prob.q === 'function' ? prob.q(params) : fill(prob.q, params);
    const wv = $('.dp-warn'); wv.hidden = !d.warn; wv.textContent = d.warn || '';
    const res = $('.dp-res'); if (d.res && d.res.length) { res.innerHTML = d.res.map(([k, v]) => `<span><span>${k}</span><b>${v}</b></span>`).join(''); } res.hidden = true;
    const t3 = $('[data-t="3d"]'); t3.hidden = !d.model3d; if (inset) { inset.set(d.model3d); }
    size(true);
  }
  function size(rebuild) {
    const r = $('.dp-stage').getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const prims = steps.flatMap(s => s.prims), b = d.bounds || bounds(prims); d._b = b;
    stageW = r.width; W = r.width < 600 ? 640 : Math.max(260, r.width); const asp = G(.42, (b[3] - b[1] + 24) / (b[2] - b[0] + 24), .95);
    H = Math.round(G(300, W * asp, opt.maxH || Math.min(680, innerHeight * .72)));
    cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; cv.style.width = W + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    T = view(W, H, b, W < 520 ? 16 : 28); timeline();
    if (rebuild) { t = Math.min(t, total); }
    dirty = true; kick();
  }
  const G = (a, v, b) => Math.max(a, Math.min(b, v));
  const stepAt = tt => { let k = 0; while (k < starts.length - 1 && tt >= starts[k + 1] - 1e-9) k++; return k; };
  function draw() {
    const P = prob.cad ? CADP : pal(); ctx.clearRect(0, 0, W, H);
    grid(ctx, T, W, H, P);
    const k = stepAt(t); let info = null;
    for (let i = 0; i <= k && i < steps.length; i++) {
      const s = steps[i], local = t - starts[i];
      s.prims.forEach((p, j) => {
        let u = 1; if (i === k) { const [a, dd] = s._pt[j]; u = G(0, (local - a) / dd, 1); }
        if (u <= 0) return; const r = drawPrim(ctx, T, p, u, P, { fs: W < 520 ? 11 : 12 });
        if (i === k && u < 1 && r) info = r;
      });
    }
    if (showTools && playing && info) tools(ctx, info, P);
    /* caption */
    const s = steps[k]; $('.dp-n').textContent = `Step ${k + 1} of ${steps.length}`; $('.dp-t').textContent = s.t || ''; $('.dp-d').innerHTML = s.d || '';
    $('.dp-c').textContent = `${k + 1}/${steps.length}`; $('.dp-scrub').value = total ? Math.round(t / total * 1000) : 0;
    $('.dp-res').hidden = !(t >= total - .01 && d.res && d.res.length);
  }
  function frame(now) {
    raf = 0; if (!root.isConnected) { stop(); return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (playing && vis) {
      const k0 = stepAt(t); let nt = t + dt * speed;
      if (predict && pendingPredict < 0) { const k1 = stepAt(nt); if (k1 !== k0 && k1 > 0 && k1 < steps.length) { nt = starts[k1]; t = nt - 1e-6; askPredict(k1); } }
      if (pendingPredict < 0) t = Math.min(total, nt);
      if (stopAt != null && t >= stopAt) { t = stopAt; stopAt = null; setPlay(false); }
      if (t >= total) setPlay(false);
      dirty = true;
    }
    if (dirty && vis) { draw(); dirty = false; }
    if (playing || dirty) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function setPlay(v) { playing = v; if (!v) stopAt = stopAt; const b = $('.dp-play'); b.innerHTML = ic(v ? 'pause' : 'play'); b.setAttribute('aria-label', v ? 'Pause' : 'Play'); if (v) { if (t >= total - .01) t = 0; kick(); } }
  function jump(k) { k = G(0, k, steps.length - 1); hidePred(); t = starts[k] + steps[k]._dur - .001; if (k === steps.length - 1) t = total; dirty = true; kick(); }
  function askPredict(k) {
    const correct = steps[k].t; const pool = [...new Set(steps.filter((s, i) => i !== k && s.t && s.t !== correct).map(s => s.t))];
    const later = pool.filter(x => steps.findIndex(s => s.t === x) > k), other = pool.filter(x => !later.includes(x));
    const opts = [...later.sort(() => Math.random() - .5), ...other.filter(x => x !== steps[0].t).sort(() => Math.random() - .5)].slice(0, 2); if (opts.length < 1) return;
    const all = [correct, ...opts].sort(() => Math.random() - .5); pendingPredict = k;
    const pv = $('.dp-pred'); pv.hidden = false; pv.innerHTML = `<div class="dp-pq">What do you draw next?</div><div class="dp-po">${all.map(o => `<button class="opt" data-o="${o.replace(/"/g, '&quot;')}"><span>${o}</span></button>`).join('')}</div>`;
    pv.querySelectorAll('.opt').forEach(b => b.onclick = () => { const ok = b.dataset.o === correct; pv.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (x.dataset.o === correct) x.classList.add('ok'); }); if (!ok) b.classList.add('no'); setTimeout(() => { hidePred(); t = starts[k] + 1e-4; kick(); }, ok ? 650 : 1300); });
  }
  function hidePred() { pendingPredict = -1; $('.dp-pred').hidden = true; }
  root.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
    if (a === 'play') { stopAt = null; setPlay(!playing); }
    if (a === 'restart') { hidePred(); t = 0; setPlay(true); }
    if (a === 'prev') { setPlay(false); const k = stepAt(t); const atEnd = t >= starts[k] + steps[k]._dur - .01; jump(atEnd ? k - 1 : k - 1); }
    if (a === 'next') { const k = stepAt(t); const atEnd = t >= starts[k] + steps[k]._dur - .5; if (!atEnd) { setPlay(false); jump(k); } else if (k < steps.length - 1) { hidePred(); t = starts[k + 1] + 1e-4; stopAt = starts[k + 1] + steps[k + 1]._dur - .001; if (k + 1 === steps.length - 1) stopAt = total; setPlay(true); } }
  });
  let stopAt = null;
  $('.dp-scrub').addEventListener('input', e => { setPlay(false); hidePred(); t = +e.target.value / 1000 * total; dirty = true; kick(); });
  $$('[data-speed] button').forEach(b => b.onclick = () => { speed = +b.dataset.v; $$('[data-speed] button').forEach(x => x.classList.toggle('on', x === b)); });
  const tog = (k, v) => { const b = $(`[data-t="${k}"]`); if (b) b.setAttribute('aria-pressed', v); };
  $('[data-t="tools"]').onclick = () => { showTools = !showTools; tog('tools', showTools); dirty = true; kick(); };
  tog('tools', showTools);
  const pb = $('[data-t="pred"]'); if (pb) pb.onclick = () => { predict = !predict; tog('pred', predict); if (predict && t >= total - .01) { t = 0; } hidePred(); dirty = true; kick(); };
  $('[data-t="all"]').onclick = () => { setPlay(false); hidePred(); t = total; dirty = true; kick(); };
  $('[data-t="dl"]').onclick = () => exportPNG(d, prob.title || 'drawing', typeof prob.q === 'function' ? prob.q(params) : fill(prob.q || '', params));
  $('[data-t="3d"]').onclick = () => { const c3 = $('.dp-3d'); c3.hidden = !c3.hidden; tog('3d', !c3.hidden); if (!c3.hidden && !inset && window.S3) inset = S3.inset(c3, d.model3d); };
  /* sliders */
  if (sl.length) {
    const box = $('.dp-sl');
    sl.forEach(s => { const w = document.createElement('label'); w.className = 'ctl'; w.innerHTML = `<span class="r"><span>${s.l}</span><b>${params[s.k]}${s.u ?? ''}</b></span><input type="range" min="${s.min}" max="${s.max}" step="${s.step || 1}" value="${params[s.k]}" aria-label="${s.l}">`; const inp = w.querySelector('input'), b = w.querySelector('b'); inp.addEventListener('input', () => { params[s.k] = +inp.value; b.textContent = params[s.k] + (s.u ?? ''); const wasEnd = t >= total - .01; build(); if (wasEnd) t = total; dirty = true; kick(); }); box.appendChild(w); });
    $('[data-reset]').onclick = () => { Object.assign(params, prob.p); $$('.dp-sl input').forEach((inp, i) => { inp.value = params[sl[i].k]; inp.previousElementSibling.querySelector('b').textContent = params[sl[i].k] + (sl[i].u ?? ''); }); build(); t = total; dirty = true; kick(); };
  }
  /* keyboard when focused */
  root.tabIndex = -1;
  root.addEventListener('keydown', e => { if (e.target.matches('input')) return; if (e.key === ' ') { e.preventDefault(); setPlay(!playing); } if (e.key === 'ArrowRight') { $('[data-a=next]').click(); } if (e.key === 'ArrowLeft') { $('[data-a=prev]').click(); } });
  const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) { dirty = true; kick(); } }, { rootMargin: '120px' }); io.observe(cv);
  const ro = new ResizeObserver(() => { const w = $('.dp-stage').getBoundingClientRect().width; if (Math.abs(w - stageW) > 2) size(); }); ro.observe($('.dp-stage'));
  const onTheme = () => { dirty = true; kick(); }; addEventListener('themechange', onTheme);
  function stop() { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('themechange', onTheme); inset && inset.stop(); live.delete(inst); }
  const inst = { stop, root, play: () => setPlay(true), finish: () => { t = total; dirty = true; kick(); } };
  live.add(inst);
  build();
  if (opt.end) t = total; else t = 0;
  if (opt.autoplay && !RM) setPlay(true); else { if (!opt.end) t = steps.length ? Math.min(total, starts[0] + steps[0]._dur - .001) : 0; }
  if (RM && !opt.end) t = total;
  dirty = true; kick();
  return inst;
}

window.DRAFT = { player, thumb, renderAll, bounds, view, drawPrim, grid, pal, stopAll, exportPNG, ST, label, fill };
})();
