/* SAC LEARN · Engineering Graphics — 3D geometry: solids, transforms, visibility, clipping, unfolding */
(() => {
const D2R = Math.PI / 180, R2D = 180 / Math.PI, TAU = Math.PI * 2;
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  mean: ps => { const s = [0, 0, 0]; ps.forEach(p => { s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; }); return V.mul(s, 1 / ps.length); },
};
/* rotation about a line parallel to y through c (seen in the front view: CCW positive) */
const rotY = (p, c, a) => { const x = p[0] - c[0], z = p[2] - c[2], co = Math.cos(a), s = Math.sin(a); return [c[0] + x * co - z * s, p[1], c[2] + x * s + z * co]; };
/* rotation about a vertical line through c, CCW as seen on the top view paper (paper y = -y) */
const rotZ = (p, c, a) => { const x = p[0] - c[0], y = p[1] - c[1], co = Math.cos(-a), s = Math.sin(-a); return [c[0] + x * co - y * s, c[1] + x * s + y * co, p[2]]; };
/* rotation about a line parallel to x through c (seen in side view) */
const rotX = (p, c, a) => { const y = p[1] - c[1], z = p[2] - c[2], co = Math.cos(a), s = Math.sin(a); return [p[0], c[1] + y * co - z * s, c[2] + y * s + z * co]; };

const LETTERS = 'abcdefghijklmn';
/* ---------- solids ---------- */
/* o: {type:'prism'|'pyramid'|'cyl'|'cone'|'frustum'|'tet'|'box', n, side, d, h, d2, orient, rest:'HP'|'VP'} */
function solid(o) {
  const t = o.type, smooth = t === 'cyl' || t === 'cone' || t === 'cfrustum';
  let n = smooth ? 48 : (t === 'tet' ? 3 : o.n);
  let R, R2, H = o.h;
  if (smooth) { R = o.d / 2; R2 = t === 'cyl' ? R : t === 'cone' ? 0 : o.d2 / 2; }
  else { R = o.side / (2 * Math.sin(Math.PI / n)); R2 = t === 'prism' || t === 'box' ? R : (t === 'frustum' ? o.side2 / (2 * Math.sin(Math.PI / n)) : 0); if (t === 'tet') H = o.side * Math.sqrt(2 / 3); }
  const apex = R2 === 0;
  /* orientation of the base polygon on the paper of its true-shape view */
  let th0 = 0; const pn = Math.PI / n, or = o.orient || (smooth ? 'cornerR' : 'edgeR');
  if (typeof or === 'object') { if ('edgeAng' in or) th0 = (or.edgeAng - 90) * D2R - pn; if ('cornerAng' in or) th0 = or.cornerAng * D2R; }
  else th0 = { edgeR: -pn, edgeL: Math.PI - pn, cornerR: 0, cornerL: Math.PI, edgeF: -Math.PI / 2 - pn, edgeB: Math.PI / 2 - pn, cornerF: -Math.PI / 2, cornerB: Math.PI / 2 }[or] ?? 0;
  if (smooth) th0 = { cornerR: 0, cornerL: Math.PI, cornerF: -Math.PI / 2, cornerB: Math.PI / 2 }[or] ?? 0;
  const base2 = [], top2 = [];
  for (let k = 0; k < n; k++) { const a = th0 + k * TAU / n * (smooth ? -1 : 1); base2.push([R * Math.cos(a), R * Math.sin(a)]); top2.push([R2 * Math.cos(a), R2 * Math.sin(a)]); }
  if (t === 'box') { const a = o.a / 2, b = (o.b ?? o.a) / 2; base2.splice(0, 4, [a, -b], [a, b], [-a, b], [-a, -b]); top2.splice(0, 4, [a, -b], [a, b], [-a, b], [-a, -b]); }
  const rest = o.rest || 'HP';
  const emb = (u, w, ht) => rest === 'VP' ? [u, ht, w] : [u, -w, ht];
  const Vs = [], names = [], gen = [];
  base2.forEach(([u, w], k) => { Vs.push(emb(u, w, 0)); names.push(smooth ? (k % 4 === 0 ? String(k / 4 + 1) : '') : LETTERS[k]); if (smooth && k % 4 === 0) gen.push(k); });
  let top = [];
  if (apex) { Vs.push(emb(0, 0, H)); names.push('o'); top = [n]; }
  else top2.forEach(([u, w], k) => { Vs.push(emb(u, w, H)); names.push(smooth ? '' : String(k + 1)); top.push(n + k); });
  const F = [];
  const base = [...Array(n).keys()];
  F.push({ v: base.slice(), tag: 'base', smooth: false });
  if (!apex) F.push({ v: top.slice(), tag: 'top', smooth: false });
  for (let k = 0; k < n; k++) { const k1 = (k + 1) % n; F.push({ v: apex ? [k, k1, n] : [k, k1, n + k1, n + k], tag: 'lat', smooth, lat: k }); }
  const m = { V: Vs, F, names, gen, n, smooth, apex, type: t, rest, P: { bc: emb(0, 0, 0), tc: emb(0, 0, H) }, H, R, R2, side: o.side, d: o.d };
  m.cg = apex ? emb(0, 0, H / 4) : emb(0, 0, H / 2);
  fixNormals(m); return m;
}
function newell(V, idx) { const n = [0, 0, 0]; for (let i = 0; i < idx.length; i++) { const a = V[idx[i]], b = V[idx[(i + 1) % idx.length]]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); } return V3n(n); }
const V3n = V.norm;
function fixNormals(m) {
  const used = new Set(); m.F.forEach(f => f.v.forEach(i => used.add(i)));
  const c = V.mean([...used].map(i => m.V[i]));
  m.F.forEach(f => { let n = newell(m.V, f.v); const fc = V.mean(f.v.map(i => m.V[i])); if (V.dot(n, V.sub(fc, c)) < 0) { f.v.reverse(); n = V.mul(n, -1); } f.n = n; });
}
function clone(m) { return { ...m, V: m.V.map(p => p.slice()), F: m.F.map(f => ({ ...f, v: f.v.slice(), n: f.n.slice() })), names: m.names.slice(), P: Object.fromEntries(Object.entries(m.P).map(([k, p]) => [k, p.slice()])), cg: m.cg.slice(), meta: m.meta ? { ...m.meta } : undefined }; }
function xform(m, fn) { const r = clone(m); r.V = r.V.map(fn); for (const k in r.P) r.P[k] = fn(r.P[k]); r.cg = fn(r.cg); r.F.forEach(f => f.n = newell(r.V, f.v)); fixNormals(r); return r; }
const translate = (m, d) => xform(m, p => V.add(p, d));
function bbox(m) { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; const used = new Set(); m.F.forEach(f => f.v.forEach(i => used.add(i))); used.forEach(i => { const p = m.V[i]; for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); } }); return { lo, hi }; }

/* ---------- edges and orthographic visibility ---------- */
function edges(m) {
  const map = new Map();
  m.F.forEach((f, fi) => f.v.forEach((a, i) => { const b = f.v[(i + 1) % f.v.length]; const k = a < b ? a + '_' + b : b + '_' + a; if (!map.has(k)) map.set(k, { a: Math.min(a, b), b: Math.max(a, b), f: [] }); map.get(k).f.push(fi); }));
  return [...map.values()];
}
const VIEWS = {
  F: { d: [0, 1, 0], p: q => [q[0], q[2]] },
  T: { d: [0, 0, 1], p: q => [q[0], -q[1]] },
  S: { d: [-1, 0, 0], p: q => [q[1], q[2]] }, /* left side view; caller adds x offset of the profile plane */
};
/* returns {seg:[{a,b,vis,ia,ib}], pts:[paper coords per vertex]} */
function ortho(m, view, opt = {}) {
  const Vw = VIEWS[view], d = Vw.d, E = edges(m), out = [];
  const front = f => V.dot(m.F[f].n, d) > 1e-7;
  const edgeOn = f => Math.abs(V.dot(m.F[f].n, d)) <= 1e-7;
  E.forEach(e => {
    const fs = e.f.map(i => m.F[i]);
    const smooth = fs.length === 2 && fs.every(f => f.smooth) && fs[0].tag === fs[1].tag;
    let vis;
    if (smooth) { if (front(e.f[0]) === front(e.f[1])) return; vis = true; }
    else vis = e.f.some(front) || (e.f.every(edgeOn));
    if (!smooth && !vis && e.f.some(edgeOn) && opt.edgeOnVisible) vis = true;
    out.push({ a: Vw.p(m.V[e.a]), b: Vw.p(m.V[e.b]), vis, ia: e.a, ib: e.b });
  });
  /* drop hidden segments lying on top of visible ones */
  const visS = out.filter(s => s.vis);
  const onSeg = (p, s) => { const ax = s.b[0] - s.a[0], ay = s.b[1] - s.a[1], L2 = ax * ax + ay * ay; if (L2 < 1e-9) return Math.hypot(p[0] - s.a[0], p[1] - s.a[1]) < .05; const t = ((p[0] - s.a[0]) * ax + (p[1] - s.a[1]) * ay) / L2; if (t < -1e-6 || t > 1 + 1e-6) return false; return Math.hypot(s.a[0] + ax * t - p[0], s.a[1] + ay * t - p[1]) < .05; };
  const covered = h => { const mid = [(h.a[0] + h.b[0]) / 2, (h.a[1] + h.b[1]) / 2]; return visS.some(s => onSeg(h.a, s) && onSeg(h.b, s) && onSeg(mid, s)); };
  const seg = out.filter(s => s.vis || !covered(s)).filter(s => Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) > 1e-4 || true);
  /* drop zero-length and duplicate segments */
  const seen = new Set(), res = [];
  seg.forEach(s => { if (Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) < 1e-6) return; const k = [s.a, s.b].map(p => p.map(v => v.toFixed(2)).join(',')).sort().join('|') + s.vis; if (seen.has(k)) return; seen.add(k); res.push(s); });
  return { seg: res, pts: m.V.map(Vw.p) };
}

/* ---------- clipping by a plane: keep n·p <= c ---------- */
function clip(m, n, c, opt = {}) {
  const eps = 1e-7, r = clone(m), sd = p => V.dot(n, p) - c, cut = new Map(), orig = new Map();
  const vtx = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (cut.has(k)) return cut.get(k); const pa = r.V[a], pb = r.V[b], da = sd(pa), db = sd(pb), t = da / (da - db); r.V.push(V.lerp(pa, pb, t)); r.names.push(''); const id = r.V.length - 1; cut.set(k, id); orig.set(id, [a, b]); return id; };
  const F = [];
  r.F.forEach(f => {
    const out = [], v = f.v;
    for (let i = 0; i < v.length; i++) {
      const a = v[i], b = v[(i + 1) % v.length], da = sd(r.V[a]), db = sd(r.V[b]);
      const ain = da <= eps, bin = db <= eps;
      if (ain) out.push(a);
      if ((da < -eps && db > eps) || (da > eps && db < -eps)) out.push(vtx(a, b));
    }
    const ded = out.filter((x, i) => x !== out[(i + 1) % out.length]);
    if (ded.length >= 3) F.push({ ...f, v: ded });
  });
  /* section polygon */
  const on = []; const used = new Set(); F.forEach(f => f.v.forEach(i => used.add(i)));
  used.forEach(i => { if (Math.abs(sd(r.V[i])) <= 1e-6) on.push(i); });
  let sec = [];
  if (on.length >= 3) {
    const cen = V.mean(on.map(i => r.V[i])); let u = V.norm(V.sub(r.V[on[0]], cen)); if (V.len(u) < .5) u = [1, 0, 0]; const w = V.cross(n, u);
    sec = on.map(i => { const q = V.sub(r.V[i], cen); return [i, Math.atan2(V.dot(q, w), V.dot(q, u))]; }).sort((x, y) => x[1] - y[1]).map(x => x[0]);
    /* drop near-duplicates */
    sec = sec.filter((i, k) => V.len(V.sub(r.V[i], r.V[sec[(k + 1) % sec.length]])) > 1e-6);
    F.push({ v: sec.slice(), tag: 'sec', smooth: false, n: n.slice() });
  }
  r.F = F; r.F.forEach(f => { if (f.tag !== 'sec') f.n = newell(r.V, f.v); }); fixNormals(r);
  r.sec = sec; r.cutOrig = orig; r.plane = { n, c };
  return r;
}

/* ---------- convex solids for ray-cast visibility (combinations) ---------- */
function convexOf(m) { return { kind: 'poly', planes: m.F.map(f => ({ n: f.n, c: V.dot(f.n, m.V[f.v[0]]) })) }; }
function rayInt(s, p, d) {
  let tin = -Infinity, tout = Infinity;
  if (s.kind === 'sphere' || s.kind === 'hemi') {
    const oc = V.sub(p, s.c), b = V.dot(oc, d), cc = V.dot(oc, oc) - s.R * s.R, disc = b * b - cc;
    if (disc < 0) return null; const sq = Math.sqrt(disc); tin = -b - sq; tout = -b + sq;
    if (s.kind === 'hemi') { const r = slab(s.hp, p, d, tin, tout); if (!r) return null; [tin, tout] = r; }
    return [tin, tout];
  }
  const r = slab(s.planes, p, d, tin, tout); return r;
}
function slab(planes, p, d, tin, tout) {
  for (const pl of planes) { const den = V.dot(pl.n, d), num = pl.c - V.dot(pl.n, p); if (Math.abs(den) < 1e-12) { if (num < -1e-9) return null; continue; } const t = num / den; if (den > 0) tout = Math.min(tout, t); else tin = Math.max(tin, t); if (tin > tout) return null; }
  return [tin, tout];
}
function occluded(p, d, solids, eps = .03, ignore = -1) {
  for (let si = 0; si < solids.length; si++) { const s = solids[si]; if (si === ignore) continue; const r = rayInt(s, p, d); if (!r) continue; const a = Math.max(r[0], 0), b = r[1]; if (b > eps && b - a > eps) return true; }
  return false;
}
/* visible pieces of a 3D polyline; returns array of 3D polylines */
function visiblePieces(pts3, d, solids, step = .8, ignore = -1) {
  const out = []; let cur = null;
  for (let i = 0; i < pts3.length - 1; i++) {
    const a = pts3[i], b = pts3[i + 1], L = V.len(V.sub(b, a)), n = Math.max(1, Math.ceil(L / step));
    for (let k = 0; k < n; k++) {
      const p0 = V.lerp(a, b, k / n), p1 = V.lerp(a, b, (k + 1) / n), mid = V.lerp(p0, p1, .5);
      const vis = !occluded(mid, d, solids, .03, ignore);
      if (vis) { if (!cur) { cur = [p0]; out.push(cur); } cur.push(p1); } else cur = null;
    }
  }
  return out;
}
/* curve edges of a scene of parts, for a view direction d. parts: {mesh} | {sphere:{c,R}} | {hemi:{c,R,up}} */
function sceneEdges(parts, d) {
  const solids = parts.map(pt => pt.mesh ? convexOf(pt.mesh) : pt.sphere ? { kind: 'sphere', c: pt.sphere.c, R: pt.sphere.R } : { kind: 'hemi', c: pt.hemi.c, R: pt.hemi.R, hp: [{ n: [0, 0, pt.hemi.up ? -1 : 1], c: pt.hemi.up ? -pt.hemi.c[2] : pt.hemi.c[2] }] });
  const curves = []; /* {part, pts3, kind} */
  parts.forEach((pt, pi) => {
    if (pt.mesh) {
      const m = pt.mesh; const E = edges(m);
      const front = f => V.dot(m.F[f].n, d) > 1e-7;
      E.forEach(e => { const fs = e.f.map(i => m.F[i]); const smooth = fs.length === 2 && fs.every(f => f.smooth); if (smooth && front(e.f[0]) === front(e.f[1])) return; curves.push({ pi, pts: [m.V[e.a], m.V[e.b]], smooth }); });
    } else {
      const s = pt.sphere || pt.hemi; const dn = V.norm(d); let u = V.norm(V.cross(dn, [0, 0, 1])); if (V.len(u) < .5) u = [1, 0, 0]; const w = V.cross(dn, u);
      const ring = (c, R, a, b, N = 180) => { const r = []; for (let i = 0; i <= N; i++) { const t = i / N * TAU; r.push(V.add(c, V.add(V.mul(a, R * Math.cos(t)), V.mul(b, R * Math.sin(t))))); } return r; };
      if (pt.sphere) curves.push({ pi, pts: ring(s.c, s.R, u, w), sil: true });
      else {
        /* silhouette circle limited to the half, plus the rim */
        const sil = ring(s.c, s.R, u, w).map(p => (pt.hemi.up ? p[2] >= s.c[2] - 1e-6 : p[2] <= s.c[2] + 1e-6) ? p : null);
        let cur = []; sil.forEach(p => { if (p) cur.push(p); else { if (cur.length > 1) curves.push({ pi, pts: cur, sil: true }); cur = []; } }); if (cur.length > 1) curves.push({ pi, pts: cur, sil: true });
        curves.push({ pi, pts: ring(s.c, s.R, [1, 0, 0], [0, 1, 0]), rim: true });
      }
    }
  });
  const dd = V.norm(d);
  return curves.map(cv => ({ ...cv, vis: visiblePieces(cv.pts, dd, solids, .8, cv.sil ? cv.pi : -1) }));
}

/* ---------- development: unfold the lateral faces ---------- */
/* full: the uncut solid; cutm: the clipped solid (or full); seam: index of lateral edge to cut along */
function develop(full, cutm, seam = 0) {
  const n = full.n, apex = full.apex, B = k => full.V[k % n], T = k => apex ? full.V[n] : full.V[n + (k % n)];
  const frames = []; let P2, E1;
  /* place the first left edge */
  const k0 = seam;
  const L0 = V.len(V.sub(T(k0), B(k0)));
  P2 = [0, 0]; E1 = [0, 1];
  const dev = { faces: [], edges: [] };
  const rot90 = v => [v[1], -v[0]];
  let leftB2 = [0, 0], leftT2 = [0, L0];
  for (let j = 0; j < n; j++) {
    const k = (k0 + j) % n, b0 = B(k), t0 = T(k), b1 = B(k + 1), t1 = T(k + 1);
    const e1 = V.norm(V.sub(t0, b0)); let e2 = V.sub(V.sub(b1, b0), V.mul(e1, V.dot(V.sub(b1, b0), e1))); e2 = V.norm(e2);
    const E1v = (() => { const dx = leftT2[0] - leftB2[0], dy = leftT2[1] - leftB2[1], l = Math.hypot(dx, dy); return [dx / l, dy / l]; })();
    const E2v = rot90(E1v);
    const LB = leftB2.slice();
    const map = q => { const r = V.sub(q, b0), a = V.dot(r, e1), b = V.dot(r, e2); return [LB[0] + E1v[0] * a + E2v[0] * b, LB[1] + E1v[1] * a + E2v[1] * b]; };
    frames.push({ k, map });
    const nb = map(b1), nt = map(t1); leftB2 = nb; leftT2 = nt;
  }
  /* map the clipped lateral faces */
  const faceOf = new Map(frames.map(f => [f.k, f]));
  cutm.F.forEach(f => { if (f.tag !== 'lat') return; const fr = faceOf.get(f.lat); dev.faces.push({ lat: f.lat, order: (f.lat - k0 + n) % n, v: f.v, pts: f.v.map(i => fr.map(cutm.V[i])), smooth: f.smooth }); });
  /* boundary vs fold edges */
  const E = edges(cutm);
  const eFaces = new Map(E.map(e => [e.a + '_' + e.b, e.f.map(i => cutm.F[i])]));
  dev.faces.forEach(df => {
    df.v.forEach((a, i) => {
      const b = df.v[(i + 1) % df.v.length], key = a < b ? a + '_' + b : b + '_' + a, fs = eFaces.get(key) || [];
      const other = fs.find(f => f.lat !== df.lat || f.tag !== 'lat');
      let kind = 'out';
      if (other && other.tag === 'lat') { const o1 = (other.lat - k0 + n) % n, o0 = df.order; if (Math.abs(o1 - o0) === 1) kind = df.smooth && other.smooth ? 'smooth' : 'fold'; }
      dev.edges.push({ a: df.pts[i], b: df.pts[(i + 1) % df.pts.length], kind, ia: a, ib: b, lat: df.lat });
    });
  });
  /* dedupe folds (each appears twice) */
  const seen = new Set(); dev.edges = dev.edges.filter(e => { const k = [e.a, e.b].map(p => p.map(v => v.toFixed(3)).join(',')).sort().join('|'); if (seen.has(k)) return false; seen.add(k); return true; });
  dev.frames = frames; dev.k0 = k0;
  return dev;
}

window.GEO = { V, D2R, R2D, TAU, rotY, rotZ, rotX, solid, clone, xform, translate, bbox, edges, ortho, clip, convexOf, rayInt, occluded, visiblePieces, sceneEdges, develop, newell, fixNormals, VIEWS };
})();
