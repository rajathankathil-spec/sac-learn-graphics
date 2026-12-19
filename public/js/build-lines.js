/* SAC LEARN · Engineering Graphics — shared drawing helpers, points and straight lines */
(() => {
const D2R = Math.PI / 180, R2D = 180 / Math.PI;
const f1 = v => (Math.round(v * 10) / 10).toString();
const deg = v => f1(v) + '°', mm = v => f1(v) + ' mm';
/* primitive helpers */
const H = {
  L: (a, b, s = 'final', x = {}) => ({ k: 'line', a, b, s, ...x }),
  P: (pts, s = 'final', x = {}) => ({ k: 'poly', pts, s, ...x }),
  A: (c, r, a0, a1, s = 'arc', x = {}) => ({ k: 'arc', c, r, a0, a1, s, ...x }),
  T: (p, t, dir = 'ne', x = {}) => ({ k: 'lbl', p, t, dir, ...x }),
  X: (p, t, x = {}) => ({ k: 'txt', p, t, ...x }),
  D: (p, x = {}) => ({ k: 'dot', p, ...x }),
  DIM: (a, b, off, t, x = {}) => ({ k: 'dim', a, b, off, t, ...x }),
  ANG: (c, a0, a1, t, x = {}) => ({ k: 'ang', c, a0, a1, t, ...x }),
  HATCH: (pts, x = {}) => ({ k: 'hatch', pts, ...x }),
  add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]], mul: (a, k) => [a[0] * k, a[1] * k],
  len: a => Math.hypot(a[0], a[1]), dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), pol: (r, d) => [r * Math.cos(d * D2R), r * Math.sin(d * D2R)],
  angOf: (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * R2D, lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
  f1, deg, mm, D2R, R2D,
};
/* arc from p1 to p2 about c, the short way */
H.arcTo = (c, p1, p2, s = 'arc', x = {}) => { const r = H.dist(c, p1); let a0 = H.angOf(c, p1), a1 = H.angOf(c, p2); let dd = a1 - a0; while (dd > 180) dd -= 360; while (dd < -180) dd += 360; return H.A(c, r, a0, a0 + dd, s, x); };
/* small arc mark through a point (compass cut) */
H.cut = (c, p, s = 'arc', span = 10) => { const r = H.dist(c, p), a = H.angOf(c, p), da = Math.min(25, span / Math.max(r, 1) * R2D * 1.6); return H.A(c, r, a - da, a + da, s); };
H.xy = (x0, x1, y = 0, l1 = 'x', l2 = 'y') => [H.L([x0, y], [x1, y], 'xy'), H.X([x0 - 4, y + 4], l1, { c: 'fg', size: 13 }), H.X([x1 + 4, y + 4], l2, { c: 'fg', size: 13 })];
H.step = (t, d, prims) => ({ t, d, prims: prims.flat(Infinity).filter(Boolean) });
/* acute angle of a paper segment with the horizontal */
H.acute = (a, b) => { const v = Math.abs(H.angOf(a, b)); return v > 90 ? 180 - v : v; };
/* angle marker between a ray along the xy direction and the segment, at c */
H.angMark = (c, p, t, x = {}) => { const a = H.angOf(c, p); const base = Math.abs(a) > 90 ? 180 : 0; let a0 = base, a1 = a; if (base === 180 && a < 0) a1 = a + 360; return H.ANG(c, Math.min(a0, a1), Math.max(a0, a1), t, x); };
/* line-line intersection in 2D (infinite lines) */
H.ix = (p1, p2, p3, p4) => { const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]); if (Math.abs(d) < 1e-12) return null; const a = p1[0] * p2[1] - p1[1] * p2[0], b = p3[0] * p4[1] - p3[1] * p4[0]; return [(a * (p3[0] - p4[0]) - (p1[0] - p2[0]) * b) / d, (a * (p3[1] - p4[1]) - (p1[1] - p2[1]) * b) / d]; };
/* join segments that share end points into longer polylines, so the pencil draws them in one stroke */
H.chain = (segs, tol = .05) => {
  const left = segs.map(s => s.slice()), out = [];
  const eq = (p, q) => Math.abs(p[0] - q[0]) < tol && Math.abs(p[1] - q[1]) < tol;
  while (left.length) {
    let cur = left.pop(), grew = true;
    while (grew) { grew = false; for (let i = 0; i < left.length; i++) { const s = left[i]; if (eq(cur.at(-1), s[0])) cur = cur.concat(s.slice(1)); else if (eq(cur.at(-1), s.at(-1))) cur = cur.concat(s.slice(0, -1).reverse()); else if (eq(cur[0], s.at(-1))) cur = s.slice(0, -1).concat(cur); else if (eq(cur[0], s[0])) cur = s.slice(1).reverse().concat(cur); else continue; left.splice(i, 1); grew = true; break; } }
    out.push(cur);
  }
  return out;
};
H.ext = (a, b, k) => [b[0] + (b[0] - a[0]) * k, b[1] + (b[1] - a[1]) * k];

/* ---------- points ---------- */
function points(p) {
  const pts = p.pts, gap = p.gap || 34, steps = [];
  const all = pts.map((q, i) => ({ ...q, x: i * gap }));
  steps.push(H.step('Draw the reference line xy', 'xy is the line where HP meets VP. Everything above it is seen in the front view, everything below it in the top view once HP is folded down.', H.xy(-18, (pts.length - 1) * gap + 18)));
  all.forEach(q => {
    const fv = [q.x, q.h], tv = [q.x, -q.d], n = q.n;
    const quad = q.h >= 0 ? (q.d >= 0 ? 'first' : 'second') : (q.d >= 0 ? 'fourth' : 'third');
    const where = (q.h === 0 ? `on HP, so ${n}' lies on xy` : `${Math.abs(q.h)} mm ${q.h > 0 ? 'above' : 'below'} HP, so ${n}' is ${Math.abs(q.h)} mm ${q.h > 0 ? 'above' : 'below'} xy`) + '. ' + (q.d === 0 ? `It is on VP, so ${n} lies on xy` : `It is ${Math.abs(q.d)} mm ${q.d > 0 ? 'in front of' : 'behind'} VP, so ${n} is ${Math.abs(q.d)} mm ${q.d > 0 ? 'below' : 'above'} xy`) + '.';
    const ys = [q.h, -q.d, 0], lo = Math.min(...ys), hi = Math.max(...ys);
    steps.push(H.step(`Point ${n.toUpperCase()} (${quad} quadrant)`, `Draw a projector, a thin line perpendicular to xy. ${n.toUpperCase()} is ${where}`, [
      H.L([q.x, lo - 3], [q.x, hi + 3], 'proj'),
      H.D(fv), H.T(fv, n + "'", q.h >= -q.d ? 'e' : 'e'), H.D(tv, { c: 'acc' }), H.T(tv, n, 'e', { c: 'acc' }),
      q.h ? H.DIM([q.x, 0], fv, 9, String(Math.abs(q.h))) : null, q.d ? H.DIM([q.x, 0], tv, -9, String(Math.abs(q.d))) : null,
    ]));
  });
  return { steps, res: all.map(q => [q.n.toUpperCase(), `${q.h >= 0 ? 'FV above' : 'FV below'} xy, ${q.d >= 0 ? 'TV below' : 'TV above'} xy`]), model3d: { kind: 'points', pts: all.map(q => ({ n: q.n, p: [q.x, q.d, q.h] })) } };
}

/* ---------- straight lines ---------- */
/* 3D: [x, d, h] where d = distance in front of VP, h = height above HP */
const fv = P => [P[0], P[2]], tv = P => [P[0], -P[1]];
function lineFacts(A, B) {
  const dx = B[0] - A[0], dd = B[1] - A[1], dh = B[2] - A[2], TL = Math.hypot(dx, dd, dh);
  return { TL, th: Math.asin(Math.abs(dh) / TL) * R2D, ph: Math.asin(Math.abs(dd) / TL) * R2D, fvL: Math.hypot(dx, dh), tvL: Math.hypot(dx, dd), al: dx || dh ? Math.atan2(Math.abs(dh), Math.abs(dx)) * R2D : 90, be: dx || dd ? Math.atan2(Math.abs(dd), Math.abs(dx)) * R2D : 90 };
}
/* find TL and θ by rotating the top view; φ by rotating the front view; traces; apparent angles */
function finishLine(A, B, nm, o = {}) {
  const [an, bn] = nm, a1 = fv(A), a = tv(A), b1 = fv(B), b = tv(B), F = lineFacts(A, B), steps = [];
  const sgn = b[0] >= a[0] ? 1 : -1;
  const parBoth = Math.abs(a[1] - b[1]) < 1e-6 && Math.abs(a1[1] - b1[1]) < 1e-6;
  if (parBoth) { steps.push(H.step('Both views are true length', `The line is parallel to both HP and VP, so θ = φ = 0 and both ${an}'${bn}' and ${an}${bn} show the true length.`, [H.L(a1, b1, 'tl'), H.L(a, b, 'tl')])); o = { ...o, theta: false, phi: false }; }
  if (o.theta !== false) {
    if (Math.abs(a[1] - b[1]) < 1e-6) steps.push(H.step(`Read θ directly`, `The top view ${an}${bn} is parallel to xy, so the line is parallel to VP. Its front view ${an}'${bn}' is the true length and shows θ.`, [H.L(a1, b1, 'tl'), H.angMark(a1, b1, 'θ')]));
    else if (Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a1[0] - b1[0]) < 1e-6) { /* profile line: trapezoid method */ }
    else {
      const r = H.dist(a, b), bb1 = [a[0] + sgn * r, a[1]], bb1f = [bb1[0], b1[1]];
      steps.push(H.step(`True length and θ: rotate the top view`, `With ${an} as centre and ${an}${bn} as radius, swing ${bn} to ${bn}1 on the horizontal through ${an}. Project ${bn}1 up to the locus of ${bn}' (horizontal through ${bn}'). ${an}'${bn}1' is the true length, and its angle with xy is θ.`, [
        H.L(a, [bb1[0] + sgn * 4, a[1]], 'cons'), H.arcTo(a, b, bb1), H.D(bb1, { r: 2.2 }), H.T(bb1, bn + '1', 's'),
        H.L(b1, [bb1f[0] + sgn * 6, b1[1]], 'locus'), H.L(bb1, bb1f, 'proj'), H.D(bb1f, { r: 2.2 }), H.T(bb1f, bn + "1'", 'ne'),
        H.L(a1, bb1f, 'tl'), H.angMark(a1, bb1f, 'θ'),
      ]));
    }
  }
  if (o.phi !== false) {
    if (Math.abs(a1[1] - b1[1]) < 1e-6) steps.push(H.step(`Read φ directly`, `The front view ${an}'${bn}' is parallel to xy, so the line is parallel to HP. The top view ${an}${bn} is the true length and shows φ.`, [H.L(a, b, 'tl'), H.angMark(a, b, 'φ')]));
    else if (!(Math.abs(a[0] - b[0]) < 1e-6)) {
      const r = H.dist(a1, b1), bb2f = [a1[0] + sgn * r, a1[1]], bb2 = [bb2f[0], b[1]];
      steps.push(H.step(`True length and φ: rotate the front view`, `With ${an}' as centre and ${an}'${bn}' as radius, swing ${bn}' to ${bn}2' on the horizontal through ${an}'. Project ${bn}2' down to the locus of ${bn}. ${an}${bn}2 is the true length again, and its angle with xy is φ.`, [
        H.L(a1, [bb2f[0] + sgn * 4, a1[1]], 'cons'), H.arcTo(a1, b1, bb2f), H.D(bb2f, { r: 2.2 }), H.T(bb2f, bn + "2'", 'n'),
        H.L(b, [bb2[0] + sgn * 6, b[1]], 'locus'), H.L(bb2f, bb2, 'proj'), H.D(bb2, { r: 2.2 }), H.T(bb2, bn + '2', 'se'),
        H.L(a, bb2, 'tl'), H.angMark(a, bb2, 'φ'),
      ]));
    }
  }
  const res = [['True length', mm(F.TL)], ['θ (with HP)', deg(F.th)], ['φ (with VP)', deg(F.ph)], ['Front view length', mm(F.fvL)], ['Top view length', mm(F.tvL)], ['α (front view with xy)', deg(F.al)], ['β (top view with xy)', deg(F.be)]];
  if (o.traces) {
    const pr = [], dsc = [];
    if (Math.abs(A[2] - B[2]) > 1e-6) {
      const t = A[2] / (A[2] - B[2]), Hp = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, 0], hp1 = [Hp[0], 0], ht = tv(Hp);
      const near = (P, Q, X) => H.dist(P, X) < H.dist(Q, X) ? P : Q;
      pr.push(H.L(near(a1, b1, hp1), hp1, 'cons'), H.D(hp1, { r: 2.2 }), H.T(hp1, "h'", 'n'), H.L(hp1, ht, 'proj'), H.L(near(a, b, ht), ht, 'cons'), H.D(ht, { c: 'bad', r: 3.4 }), H.T(ht, 'HT', 'sw', { c: 'bad' }));
      dsc.push(`Extend ${an}'${bn}' to meet xy at h'. A projector from h' meets the top view (extended) at the horizontal trace HT.`);
      res.push(['HT', `${mm(Math.abs(Hp[1]))} ${Hp[1] >= 0 ? 'in front of' : 'behind'} VP`]);
    } else res.push(['HT', 'none (line parallel to HP)']);
    if (Math.abs(A[1] - B[1]) > 1e-6) {
      const t = A[1] / (A[1] - B[1]), Vp = [A[0] + (B[0] - A[0]) * t, 0, A[2] + (B[2] - A[2]) * t], v = [Vp[0], 0], vt = fv(Vp);
      const near = (P, Q, X) => H.dist(P, X) < H.dist(Q, X) ? P : Q;
      pr.push(H.L(near(a, b, v), v, 'cons'), H.D(v, { r: 2.2 }), H.T(v, 'v', 's'), H.L(v, vt, 'proj'), H.L(near(a1, b1, vt), vt, 'cons'), H.D(vt, { c: 'bad', r: 3.4 }), H.T(vt, 'VT', 'nw', { c: 'bad' }));
      dsc.push(`Extend ${an}${bn} to meet xy at v. A projector from v meets the front view (extended) at the vertical trace VT.`);
      res.push(['VT', `${mm(Math.abs(Vp[2]))} ${Vp[2] >= 0 ? 'above' : 'below'} HP`]);
    } else res.push(['VT', 'none (line parallel to VP)']);
    if (pr.length) steps.push(H.step('Locate the traces', dsc.join(' '), pr));
  }
  if (o.apparent !== false && Math.abs(a1[1] - b1[1]) > 1e-6 && Math.abs(a[1] - b[1]) > 1e-6 && Math.abs(a[0] - b[0]) > 1e-6) steps.push(H.step('Measure the apparent angles', `α is the angle the front view makes with xy and β the angle of the top view. They are always larger than θ and φ.`, [H.angMark(a1, b1, 'α', { col: 'vio', r: 44 }), H.angMark(a, b, 'β', { col: 'vio', r: 44 })]));
  return { steps, res, F };
}
function frame(A, B, extra = []) {
  const xs = [A[0], B[0], ...extra], x0 = Math.min(...xs) - 22, x1 = Math.max(...xs) + 22;
  return H.xy(x0, x1);
}
function locate(P, n, txt = true) {
  const p1 = fv(P), p = tv(P), lo = Math.min(p1[1], p[1], 0), hi = Math.max(p1[1], p[1], 0);
  return [H.L([P[0], lo - 2], [P[0], hi + 2], 'proj'), H.D(p1, { r: 2.4 }), H.T(p1, n + "'", p1[1] >= p[1] ? 'nw' : 'sw'), H.D(p, { r: 2.4 }), H.T(p, n, p1[1] >= p[1] ? 'sw' : 'nw'),
    txt && P[2] ? H.DIM([P[0], 0], p1, 8, f1(Math.abs(P[2]))) : null, txt && P[1] ? H.DIM([P[0], 0], p, -8, f1(Math.abs(P[1]))) : null];
}
const pos = (h, d) => `${h === 0 ? 'on HP' : `${Math.abs(h)} mm ${h > 0 ? 'above' : 'below'} HP`} and ${d === 0 ? 'on VP' : `${Math.abs(d)} mm ${d > 0 ? 'in front of' : 'behind'} VP`}`;

function line(p) {
  const nm = p.nm || ['a', 'b'], [an, bn] = nm, AN = an.toUpperCase(), BN = bn.toUpperCase();
  const A = [0, p.Ad ?? 0, p.Ah ?? 0];
  const steps = [], warn = [];
  let B, pre = [], finOpt = { traces: !!p.traces };
  const sx = p.sx ?? 1, sh = p.sh ?? 1, sd = p.sd ?? 1;
  if (p.r === 'rot') {
    const TL = p.TL, th = p.th, ph = p.ph;
    if (th + ph > 90.0001) return { steps: [H.step('Not possible', 'θ + φ cannot be more than 90°.', [])], warn: 'θ + φ must be 90° or less for a real line.' };
    const dh = TL * Math.sin(th * D2R) * sh, dd = TL * Math.sin(ph * D2R) * sd, dx = Math.sqrt(Math.max(0, TL * TL - dh * dh - dd * dd)) * sx;
    B = [A[0] + dx, A[1] + dd, A[2] + dh];
    const a1 = fv(A), a = tv(A), b1 = fv(B), b = tv(B);
    const B1f = H.add(a1, [sx * TL * Math.cos(th * D2R), sh * TL * Math.sin(th * D2R)]), B1 = [B1f[0], a[1]];
    const B2 = H.add(a, [sx * TL * Math.cos(ph * D2R), -sd * TL * Math.sin(ph * D2R)]), B2f = [B2[0], a1[1]];
    const xr = Math.max(B1f[0], B2[0], b[0]) + 14 * sx;
    steps.push(H.step('Draw xy', 'Draw the reference line xy long enough for the whole construction.', H.xy(Math.min(0, B1f[0], B2[0]) - 22, Math.max(B1f[0], B2[0]) + 26)));
    steps.push(H.step(`Locate ${AN}`, `${AN} is ${pos(A[2], A[1])}. Mark ${an}' and ${an} on one projector.`, locate(A, an)));
    steps.push(H.step(`Assume ${AN}${BN} parallel to VP`, `Keep θ = ${th}° and make the line parallel to VP. Its front view ${an}'${bn}1' is then the true length (${TL} mm) at ${th}° to xy. Project ${bn}1' down to the horizontal through ${an}. ${an}${bn}1 is the length of the top view.`, [
      H.L(a1, B1f, 'cons'), H.angMark(a1, B1f, θs(th)), H.D(B1f, { r: 2.2 }), H.T(B1f, bn + "1'", 'n'), H.L(a, [B1f[0] + 4 * sx, a[1]], 'cons'), H.L(B1f, B1, 'proj'), H.D(B1, { r: 2.2 }), H.T(B1, bn + '1', 's')]));
    steps.push(H.step(`Assume ${AN}${BN} parallel to HP`, `Keep φ = ${ph}° and make the line parallel to HP. Its top view ${an}${bn}2 is the true length at ${ph}° to xy. Project ${bn}2 up to the horizontal through ${an}'. ${an}'${bn}2' is the length of the front view.`, [
      H.L(a, B2, 'cons'), H.angMark(a, B2, φs(ph)), H.D(B2, { r: 2.2 }), H.T(B2, bn + '2', 's'), H.L(a1, [B2f[0] + 4 * sx, a1[1]], 'cons'), H.L(B2, B2f, 'proj'), H.D(B2f, { r: 2.2 }), H.T(B2f, bn + "2'", 'n')]));
    steps.push(H.step(`Draw the loci of ${BN}`, `When the line turns to meet both inclinations, ${bn}' keeps its height and ${bn} keeps its distance from xy. So draw a horizontal through ${bn}1' (locus of ${bn}') and through ${bn}2 (locus of ${bn}).`, [H.L(B1f, [xr, B1f[1]], 'locus'), H.L(B2, [xr, B2[1]], 'locus')]));
    steps.push(H.step('Swing the arcs', `Centre ${an}', radius ${an}'${bn}2' (front view length): cut the locus of ${bn}' at ${bn}'. Centre ${an}, radius ${an}${bn}1 (top view length): cut the locus of ${bn} at ${bn}.`, [H.arcTo(a1, B2f, b1), H.D(b1, { r: 2.4 }), H.T(b1, bn + "'", 'ne'), H.arcTo(a, B1, b), H.D(b, { r: 2.4 }), H.T(b, bn, 'se')]));
    steps.push(H.step('Join and check', `Join ${an}'${bn}' and ${an}${bn} in thick lines. ${bn}' and ${bn} must fall on the same projector, which is a good check of the construction.`, [H.L(b1, b, 'proj'), H.L(a1, b1, 'final'), H.L(a, b, 'final')]));
    const fin = finishLine(A, B, nm, { theta: false, phi: false, traces: p.traces });
    steps.push(...fin.steps);
    return { steps, res: fin.res, model3d: { kind: 'line', A, B, nm } };
  }
  if (p.r === 'one') {
    const TL = p.TL, ang = p.ang, onHP = p.plane === 'HP';
    B = onHP ? [A[0] + sx * TL * Math.cos(ang * D2R), A[1], A[2] + sh * TL * Math.sin(ang * D2R)] : [A[0] + sx * TL * Math.cos(ang * D2R), A[1] + sd * TL * Math.sin(ang * D2R), A[2]];
    if (ang === 90) B = onHP ? [A[0], A[1], A[2] + sh * TL] : [A[0], A[1] + sd * TL, A[2]];
    const a1 = fv(A), a = tv(A), b1 = fv(B), b = tv(B);
    steps.push(H.step('Draw xy', '', H.xy(Math.min(a[0], b[0]) - 22, Math.max(a[0], b[0]) + 22)));
    steps.push(H.step(`Locate ${AN}`, `${AN} is ${pos(A[2], A[1])}.`, locate(A, an)));
    if (onHP) {
      steps.push(H.step('Front view shows the true length', ang === 90 ? `The line is perpendicular to HP, so the front view ${an}'${bn}' is vertical and equal to the true length (${TL} mm).` : `The line is parallel to VP, so the front view is the true length (${TL} mm) and makes θ = ${ang}° with xy.`, [H.L(a1, b1, 'final'), ang !== 90 ? H.angMark(a1, b1, 'θ') : null, H.D(b1, { r: 2.4 }), H.T(b1, bn + "'", 'ne')]));
      steps.push(H.step('Project the top view', ang === 90 ? `Looking from above, the line is seen end on. The top view is a single point: ${an} and ${bn} coincide.` : `Project ${bn}' down to the horizontal through ${an}. The top view ${an}${bn} is parallel to xy and shorter than the line.`, [H.L(b1, b, 'proj'), H.L(a, b, 'final'), H.D(b, { r: 2.4 }), H.T(b, ang === 90 ? `${an}(${bn})` : bn, ang === 90 ? 'e' : 'se')]));
    } else {
      steps.push(H.step('Top view shows the true length', ang === 90 ? `The line is perpendicular to VP, so the top view ${an}${bn} is perpendicular to xy and equal to the true length (${TL} mm).` : `The line is parallel to HP, so the top view is the true length (${TL} mm) and makes φ = ${ang}° with xy.`, [H.L(a, b, 'final'), ang !== 90 ? H.angMark(a, b, 'φ') : null, H.D(b, { r: 2.4 }), H.T(b, bn, 'se')]));
      steps.push(H.step('Project the front view', ang === 90 ? `Seen from the front the line is end on, so the front view is a point: ${an}' and ${bn}' coincide.` : `Project ${bn} up to the horizontal through ${an}'. The front view is parallel to xy and shorter than the line.`, [H.L(b, b1, 'proj'), H.L(a1, b1, 'final'), H.D(b1, { r: 2.4 }), H.T(b1, ang === 90 ? `${an}'(${bn}')` : bn + "'", 'ne')]));
    }
    const F = lineFacts(A, B);
    return { steps, res: [['True length', mm(F.TL)], ['θ', deg(F.th)], ['φ', deg(F.ph)], ['Front view length', mm(F.fvL)], ['Top view length', mm(F.tvL)]], model3d: { kind: 'line', A, B, nm } };
  }
  if (p.r === 'ends') {
    B = [p.dx, p.Bd, p.Bh];
    steps.push(H.step('Draw xy', '', frame(A, B)));
    steps.push(H.step(`Locate ${AN}`, `${AN} is ${pos(A[2], A[1])}.`, locate(A, an)));
    steps.push(H.step(`Locate ${BN}`, `Draw a second projector ${p.dx} mm from the first. ${BN} is ${pos(B[2], B[1])}.`, [locate(B, bn), H.DIM([A[0], Math.min(fv(A)[1], tv(A)[1], fv(B)[1], tv(B)[1]) - 8], [B[0], Math.min(fv(A)[1], tv(A)[1], fv(B)[1], tv(B)[1]) - 8], 0, String(p.dx))]));
    steps.push(H.step('Join the views', `Join ${an}'${bn}' (front view) and ${an}${bn} (top view). These are the projections. Their lengths are the apparent lengths, not the true length.`, [H.L(fv(A), fv(B), 'final'), H.L(tv(A), tv(B), 'final')]));
    const fin = finishLine(A, B, nm, { traces: p.traces });
    steps.push(...fin.steps);
    return { steps, res: fin.res, model3d: { kind: 'line', A, B, nm } };
  }
  if (p.r === 'thb' || p.r === 'pha') {
    const isT = p.r === 'thb', TL = p.TL, inc = isT ? p.th : p.ph, app = isT ? p.be : p.al;
    if (isT) { const tvL = TL * Math.cos(inc * D2R); if (inc > 89.9) return { steps: [], warn: 'θ must be less than 90°.' }; const dx = tvL * Math.cos(app * D2R) * sx, dd = tvL * Math.sin(app * D2R) * sd; B = [dx, A[1] + dd, A[2] + sh * TL * Math.sin(inc * D2R)]; }
    else { const fvL = TL * Math.cos(inc * D2R); const dx = fvL * Math.cos(app * D2R) * sx, dh = fvL * Math.sin(app * D2R) * sh; B = [dx, A[1] + sd * TL * Math.sin(inc * D2R), A[2] + dh]; }
    const a1 = fv(A), a = tv(A), b1 = fv(B), b = tv(B);
    if (isT) {
      const B1f = H.add(a1, [sx * TL * Math.cos(inc * D2R), sh * TL * Math.sin(inc * D2R)]), B1 = [B1f[0], a[1]];
      steps.push(H.step('Draw xy', '', H.xy(Math.min(0, b[0], B1f[0]) - 22, Math.max(b[0], B1f[0]) + 26)));
      steps.push(H.step(`Locate ${AN}`, `${AN} is ${pos(A[2], A[1])}.`, locate(A, an)));
      steps.push(H.step(`Assume ${AN}${BN} parallel to VP`, `Draw ${an}'${bn}1' = ${TL} mm (true length) at θ = ${inc}°. Project down to the horizontal through ${an}: ${an}${bn}1 is the top view length.`, [H.L(a1, B1f, 'cons'), H.angMark(a1, B1f, 'θ'), H.D(B1f, { r: 2.2 }), H.T(B1f, bn + "1'", 'n'), H.L(a, [B1f[0] + 4, a[1]], 'cons'), H.L(B1f, B1, 'proj'), H.D(B1, { r: 2.2 }), H.T(B1, bn + '1', 's')]));
      steps.push(H.step('Draw the top view at β', `The top view is given at β = ${app}° to xy. Draw a line from ${an} at ${app}°, and with ${an} as centre swing ${an}${bn}1 onto it to get ${bn}.`, [H.L(a, H.add(a, H.pol(H.dist(a, B1) * 1.12, H.angOf(a, b))), 'cons'), H.angMark(a, b, 'β'), H.arcTo(a, B1, b), H.D(b, { r: 2.4 }), H.T(b, bn, 'se')]));
      steps.push(H.step(`Project ${bn}'`, `${bn}' stays on the locus through ${bn}1' (its height does not change). Project ${bn} up to meet it.`, [H.L(B1f, [b1[0] + 10 * sx, b1[1]], 'locus'), H.L(b, b1, 'proj'), H.D(b1, { r: 2.4 }), H.T(b1, bn + "'", 'ne'), H.L(a1, b1, 'final'), H.L(a, b, 'final')]));
      const fin = finishLine(A, B, nm, { theta: false, traces: p.traces }); steps.push(...fin.steps); return { steps, res: fin.res, model3d: { kind: 'line', A, B, nm } };
    } else {
      const B2 = H.add(a, [sx * TL * Math.cos(inc * D2R), -sd * TL * Math.sin(inc * D2R)]), B2f = [B2[0], a1[1]];
      steps.push(H.step('Draw xy', '', H.xy(Math.min(0, b[0], B2[0]) - 22, Math.max(b[0], B2[0]) + 26)));
      steps.push(H.step(`Locate ${AN}`, `${AN} is ${pos(A[2], A[1])}.`, locate(A, an)));
      steps.push(H.step(`Assume ${AN}${BN} parallel to HP`, `Draw ${an}${bn}2 = ${TL} mm (true length) at φ = ${inc}°. Project up to the horizontal through ${an}': ${an}'${bn}2' is the front view length.`, [H.L(a, B2, 'cons'), H.angMark(a, B2, 'φ'), H.D(B2, { r: 2.2 }), H.T(B2, bn + '2', 's'), H.L(a1, [B2f[0] + 4, a1[1]], 'cons'), H.L(B2, B2f, 'proj'), H.D(B2f, { r: 2.2 }), H.T(B2f, bn + "2'", 'n')]));
      steps.push(H.step('Draw the front view at α', `The front view is given at α = ${app}° to xy. Draw a line from ${an}' at ${app}° and swing ${an}'${bn}2' onto it to get ${bn}'.`, [H.L(a1, H.add(a1, H.pol(H.dist(a1, B2f) * 1.12, H.angOf(a1, b1))), 'cons'), H.angMark(a1, b1, 'α'), H.arcTo(a1, B2f, b1), H.D(b1, { r: 2.4 }), H.T(b1, bn + "'", 'ne')]));
      steps.push(H.step(`Project ${bn}`, `${bn} stays on the locus through ${bn}2. Project ${bn}' down to meet it.`, [H.L(B2, [b[0] + 10 * sx, b[1]], 'locus'), H.L(b1, b, 'proj'), H.D(b, { r: 2.4 }), H.T(b, bn, 'se'), H.L(a1, b1, 'final'), H.L(a, b, 'final')]));
      const fin = finishLine(A, B, nm, { phi: false, traces: p.traces }); steps.push(...fin.steps); return { steps, res: fin.res, model3d: { kind: 'line', A, B, nm } };
    }
  }
  if (p.r === 'ab') {
    const al = p.al, be = p.be; let dx;
    if (p.fvL != null) dx = p.fvL * Math.cos(al * D2R); else if (p.Bh != null) dx = Math.abs(p.Bh - A[2]) / Math.tan(al * D2R); else if (p.tvL != null) dx = p.tvL * Math.cos(be * D2R); else dx = Math.abs(p.Bd - A[1]) / Math.tan(be * D2R);
    B = [sx * dx, A[1] + sd * dx * Math.tan(be * D2R), A[2] + sh * dx * Math.tan(al * D2R)];
    const a1 = fv(A), a = tv(A), b1 = fv(B), b = tv(B);
    steps.push(H.step('Draw xy', '', frame(A, B, [B[0] + (p.traces ? 30 : 0), -10])));
    steps.push(H.step(`Locate ${AN}`, `${AN} is ${pos(A[2], A[1])}.`, locate(A, an)));
    const given = p.fvL != null ? `the front view is ${p.fvL} mm long` : p.Bh != null ? `${bn}' is ${p.Bh} mm above xy (draw that locus first)` : p.tvL != null ? `the top view is ${p.tvL} mm long` : `${bn} is ${p.Bd} mm from xy`;
    steps.push(H.step(`Front view at α = ${al}°`, `Draw ${an}'${bn}' at ${al}° to xy; ${given}.`, [p.Bh != null ? H.L([a1[0] - 6, B[2]], [b1[0] + 16, B[2]], 'locus') : null, H.L(a1, b1, 'final'), H.angMark(a1, b1, 'α'), H.D(b1, { r: 2.4 }), H.T(b1, bn + "'", 'ne')]));
    steps.push(H.step(`Top view at β = ${be}°`, `Draw a line from ${an} at ${be}° to xy. Project ${bn}' down to meet it at ${bn}.`, [H.L(a, H.add(a, H.pol(H.dist(a, b) * 1.1, H.angOf(a, b))), 'cons'), H.angMark(a, b, 'β'), H.L(b1, b, 'proj'), H.D(b, { r: 2.4 }), H.T(b, bn, 'se'), H.L(a, b, 'final')]));
    const fin = finishLine(A, B, nm, { traces: p.traces, apparent: false }); steps.push(...fin.steps); return { steps, res: fin.res, model3d: { kind: 'line', A, B, nm } };
  }
  if (p.r === 'tltv') {
    const TL = p.TL, tvL = p.tvL, ddd = p.Bd - A[1];
    if (tvL > TL || Math.abs(ddd) > tvL) return { steps: [], warn: 'The top view must be shorter than the line and longer than the change in distance from VP.' };
    const dx = Math.sqrt(tvL * tvL - ddd * ddd) * sx, dh = Math.sqrt(TL * TL - tvL * tvL) * sh;
    B = [dx, p.Bd, A[2] + dh];
    const a1 = fv(A), a = tv(A), b1 = fv(B), b = tv(B), B1 = [a[0] + sx * tvL, a[1]], B1f = [B1[0], b1[1]];
    steps.push(H.step('Draw xy', '', H.xy(-22, Math.max(b[0], B1[0]) + 26)));
    steps.push(H.step(`Locate ${AN}`, `${AN} is ${pos(A[2], A[1])}.`, locate(A, an)));
    steps.push(H.step('Top view first', `${bn} is ${p.Bd} mm from VP, so draw its locus ${p.Bd} mm below xy. With ${an} as centre and radius ${tvL} mm (top view length), cut it at ${bn}.`, [H.L([a[0] - 6, b[1]], [b[0] + 18, b[1]], 'locus'), H.arcTo(a, [a[0] + sx * tvL, a[1]], b), H.D(b, { r: 2.4 }), H.T(b, bn, 'se'), H.L(a, b, 'final')]));
    steps.push(H.step('Find the height of ' + BN, `Swing ${an}${bn} parallel to xy to ${an}${bn}1 and project ${bn}1 up. With ${an}' as centre and the true length ${TL} mm as radius, cut that projector at ${bn}1'. This fixes the height of ${BN}.`, [H.L(a, [B1[0] + 4, a[1]], 'cons'), H.arcTo(a, b, B1), H.D(B1, { r: 2.2 }), H.T(B1, bn + '1', 's'), H.L(B1, [B1[0], b1[1] + 6], 'proj'), H.arcTo(a1, [a1[0] + sx * TL * Math.cos(5 * D2R), a1[1] + TL * Math.sin(5 * D2R)], B1f), H.D(B1f, { r: 2.2 }), H.T(B1f, bn + "1'", 'ne'), H.L(a1, B1f, 'tl'), H.angMark(a1, B1f, 'θ')]));
    steps.push(H.step(`Project ${bn}'`, `Draw the locus of ${bn}' through ${bn}1'. Project ${bn} up to meet it. Join ${an}'${bn}'.`, [H.L([a1[0], b1[1]], [B1f[0] + 6, b1[1]], 'locus'), H.L(b, b1, 'proj'), H.D(b1, { r: 2.4 }), H.T(b1, bn + "'", 'nw'), H.L(a1, b1, 'final')]));
    const fin = finishLine(A, B, nm, { theta: false, traces: p.traces }); steps.push(...fin.steps); return { steps, res: fin.res, model3d: { kind: 'line', A, B, nm } };
  }
  if (p.r === 'vtph') {
    /* front view known (ends heights + FV length), VT height on the extended FV, φ given */
    const dz = p.Bh - p.Ah, dx = Math.sqrt(p.fvL * p.fvL - dz * dz) * sx;
    const xv = A[0] + (p.VTh - p.Ah) * dx / dz;
    const fvLen = (x, h) => Math.hypot(x - xv, h - p.VTh), tph = Math.tan(p.ph * D2R);
    A[1] = fvLen(A[0], p.Ah) * tph; B = [dx, fvLen(dx, p.Bh) * tph, p.Bh];
    const a1 = fv(A), b1 = fv(B), a = tv(A), b = tv(B), vt = [xv, p.VTh], v = [xv, 0];
    const r = H.dist(vt, b1), B2f = [xv + sx * r, p.VTh], B2 = [B2f[0], -r * tph];
    steps.push(H.step('Draw xy', '', H.xy(Math.min(xv, 0) - 22, Math.max(b[0], B2f[0]) + 22)));
    steps.push(H.step('Draw the front view', `${an}' is ${p.Ah} mm and ${bn}' is ${p.Bh} mm above xy. With ${an}' as centre and ${p.fvL} mm as radius, cut the locus of ${bn}' at ${bn}'.`, [H.D(a1, { r: 2.4 }), H.T(a1, an + "'", 'nw'), H.L([a1[0] - 6, p.Bh], [b1[0] + 14, p.Bh], 'locus'), H.arcTo(a1, [a1[0] + p.fvL * sx, a1[1]], b1), H.D(b1, { r: 2.4 }), H.T(b1, bn + "'", 'ne'), H.L(a1, b1, 'final'), H.DIM([0, 0], a1, 8, String(p.Ah))]));
    steps.push(H.step('Locate VT and v', `VT is ${p.VTh} mm above HP and lies on the front view (extended). Draw that locus and extend ${bn}'${an}' to meet it. A projector from VT gives v on xy, because VT lies on VP.`, [H.L([xv - 8, p.VTh], [a1[0] + 8, p.VTh], 'locus'), H.L(a1, vt, 'cons'), H.D(vt, { c: 'bad', r: 3.4 }), H.T(vt, 'VT', 'nw', { c: 'bad' }), H.L(vt, v, 'proj'), H.D(v, { r: 2.2 }), H.T(v, 'v', 'sw')]));
    steps.push(H.step('Use φ to fix the top view', `Treat V as a known end. Swing ${bn}' about VT to ${bn}2' on the horizontal through VT, and project it down. From v draw a line at φ = ${p.ph}° to xy: it cuts the projector at ${bn}2. The horizontal through ${bn}2 is the locus of ${bn}.`, [H.L(vt, [B2f[0] + 4, p.VTh], 'cons'), H.arcTo(vt, b1, B2f), H.D(B2f, { r: 2.2 }), H.T(B2f, bn + "2'", 'n'), H.L(B2f, B2, 'proj'), H.L(v, B2, 'cons'), H.angMark(v, B2, 'φ'), H.D(B2, { r: 2.2 }), H.T(B2, bn + '2', 'se'), H.L(B2, [b[0] - 8, b[1]], 'locus')]));
    steps.push(H.step('Project the top view', `Project ${bn}' down to the locus to get ${bn}, join v${bn}, and project ${an}' down onto it to get ${an}. ${an}${bn} is the top view.`, [H.L(b1, b, 'proj'), H.D(b, { r: 2.4 }), H.T(b, bn, 'se'), H.L(v, b, 'cons'), H.L(a1, a, 'proj'), H.D(a, { r: 2.4 }), H.T(a, an, 'sw'), H.L(a, b, 'final')]));
    const fin = finishLine(A, B, nm, { phi: false, traces: true }); steps.push(...fin.steps.filter(s => !/traces/.test(s.t)));
    const hs = fin.steps.find(s => /traces/.test(s.t)); if (hs) { hs.prims = hs.prims.filter((x, i) => i < 7); hs.d = hs.d.split('. A projector from h')[0] + '. A projector from h\' meets the top view (extended) at HT.'; hs.t = 'Locate HT'; steps.push(hs); }
    return { steps, res: fin.res, model3d: { kind: 'line', A, B, nm } };
  }
  return { steps: [], warn: 'Unknown line type' };
}
const θs = v => 'θ', φs = v => 'φ';

window.EGB = window.EGB || {};
Object.assign(window.EGB, { H, points, line, lineFacts });
})();
