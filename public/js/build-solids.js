/* SAC LEARN · Engineering Graphics — projections of solids, sections and development */
(() => {
const { H } = window.EGB, GE = window.GEO, Vv = GE.V, D2R = Math.PI / 180, R2D = 180 / Math.PI;
const { f1, deg, mm } = H;
const NAME = { prism: 'prism', pyramid: 'pyramid', cyl: 'cylinder', cone: 'cone', tet: 'tetrahedron' };
const POLY = { 3: 'triangular', 4: 'square', 5: 'pentagonal', 6: 'hexagonal' };
const solidName = s => s.type === 'cyl' ? 'cylinder' : s.type === 'cone' ? 'cone' : s.type === 'tet' ? 'tetrahedron' : `${POLY[s.n]} ${NAME[s.type]}`;

/* ---------- view helpers ---------- */
/* draw the visible and hidden edges of a mesh in a view; ox shifts paper x */
function viewPrims(m, view, o = {}) {
  const r = GE.ortho(m, view), ox = o.ox || 0, oy = o.oy || 0, sh = p => [p[0] + ox, p[1] + oy];
  const fin = o.style || 'final', hid = o.hstyle || (fin === 'final' ? 'hidden' : 'shidden');
  const out = [];
  H.chain(r.seg.filter(s => !s.vis).map(s => [sh(s.a), sh(s.b)])).forEach(c => out.push(H.P(c, hid, { g: o.g, fast: true })));
  H.chain(r.seg.filter(s => s.vis).map(s => [sh(s.a), sh(s.b)])).forEach(c => out.push(H.P(c, fin, { g: o.g, fast: o.fast })));
  return out;
}
const vpt = (m, view, i, ox = 0) => { const q = GE.VIEWS[view].p(m.V[i]); return [q[0] + ox, q[1]]; };
const vP = (view, P, ox = 0) => { const q = GE.VIEWS[view].p(P); return [q[0] + ox, q[1]]; };
/* indices whose labels we show / project */
function keyPts(m) { const s = new Set(); m.F.forEach(f => f.v.forEach(i => s.add(i))); return [...s].filter(i => m.names[i] !== '' || (m.smooth && false)); }
/* label every key vertex of a view, merging coincident ones and pushing labels away from the view centre */
function labels(m, view, prime, ox = 0, idx) {
  const ids = idx || keyPts(m); if (!ids.length) return [];
  const pts = ids.map(i => [i, vpt(m, view, i, ox)]);
  const cx = pts.reduce((s, p) => s + p[1][0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1][1], 0) / pts.length;
  const groups = [];
  pts.forEach(([i, p]) => { const g = groups.find(g => H.dist(g.p, p) < .6); if (g) g.n.push(m.names[i]); else groups.push({ p, n: [m.names[i]] }); });
  return groups.map(g => { const a = Math.atan2(g.p[1] - cy, g.p[0] - cx) * R2D; const t = g.n.filter(Boolean).map(x => x + (prime ? "'" : '')).join(','); return t ? H.T(g.p, t, Math.hypot(g.p[0] - cx, g.p[1] - cy) < .5 ? 'ne' : a, { off: 9 + (t.length > 4 ? 4 : 0), size: 11 }) : null; }).filter(Boolean);
}
function axisPrims(m, view, ox = 0, ext = 6) { const a = vP(view, m.P.bc, ox), b = vP(view, m.P.tc, ox); if (H.dist(a, b) < .5) return []; const u = H.mul(H.sub(b, a), 1 / H.dist(a, b)); return [H.L(H.sub(a, H.mul(u, ext)), H.add(b, H.mul(u, ext)), 'axis')]; }

/* ---------- rotation solver ---------- */
function solve(fn, pick) {
  const N = 720, roots = []; let prev = null;
  for (let i = 0; i <= N; i++) { const a = -180 + 360 * i / N, r = fn(a); if (prev && r.ok && prev.r.ok && Math.sign(r.g) !== Math.sign(prev.r.g) && Math.abs(r.g - prev.r.g) < 60) { let lo = prev.a, hi = a, glo = prev.r.g; for (let k = 0; k < 50; k++) { const mid = (lo + hi) / 2, gm = fn(mid).g; if (Math.sign(gm) === Math.sign(glo)) { lo = mid; glo = gm; } else hi = mid; } const ra = (lo + hi) / 2, rr = fn(ra); if (rr.ok && Math.abs(rr.g) < 1e-3) roots.push({ a: ra, r: rr }); } if (Math.abs(r.g) < 1e-9 && r.ok) roots.push({ a, r }); prev = { a, r }; }
  if (!roots.length) return null;
  const uniq = roots.filter((x, i) => !roots.slice(0, i).some(y => Math.abs(y.a - x.a) < .01));
  if (pick) { const p = uniq.filter(x => pick(x.r.m)); if (p.length) return p.sort((x, y) => Math.abs(x.a) - Math.abs(y.a))[0]; }
  return uniq.sort((x, y) => Math.abs(x.a) - Math.abs(y.a))[0];
}
const acute = v => { v = Math.abs(v) % 180; return v > 90 ? 180 - v : v; };
/* measure helpers on a mesh */
const lineAng = (P, Q) => { const d = Vv.sub(Q, P), L = Vv.len(d); return { hp: Math.asin(Math.min(1, Math.abs(d[2]) / L)) * R2D, vp: Math.asin(Math.min(1, Math.abs(d[1]) / L)) * R2D, fv: acute(Math.atan2(d[2], d[0]) * R2D), tv: acute(Math.atan2(-d[1], d[0]) * R2D), L }; };

/* condition → function of a rotated mesh, returns g (zero at the solution) and ok */
function condFn(cond, m, rotAxis, contact) {
  const lowest = (mm, key) => { let lo = Infinity; mm.F.forEach(f => f.v.forEach(i => lo = Math.min(lo, mm.V[i][key]))); return lo; };
  const key = rotAxis === 'Y' ? 2 : 1; /* rotation in FV changes heights; in TV changes distances from VP */
  const contactOk = (mm, skip) => { if (!contact) return true; let lo = Infinity; mm.F.forEach(f => f.v.forEach(i => { if (i !== skip) lo = Math.min(lo, mm.V[i][key]); })); return contact.every(i => mm.V[i][key] <= lo + 1e-6); };
  const ax = mm => [mm.P.bc, mm.P.tc];
  switch (cond.k) {
    case 'axis': return mm => { const [b, t] = ax(mm), la = lineAng(b, t); return { g: (rotAxis === 'Y' ? la.hp : la.vp) - cond.v, ok: contactOk(mm) }; };
    case 'base': return mm => { const [b, t] = ax(mm), la = lineAng(b, t); return { g: (90 - (rotAxis === 'Y' ? la.hp : la.vp)) - cond.v, ok: contactOk(mm) }; };
    case 'gen': return mm => { const ap = mm.V[mm.n], c = mm.V[contact[0]]; return { g: ap[key] - c[key], ok: contactOk(mm, mm.n) }; };
    case 'face': return mm => { const f = mm.F.find(f => f.tag === 'lat' && f.lat === (cond.lat ?? 0)); const n = f.n; return { g: rotAxis === 'Y' ? Math.atan2(n[0], -n[2]) * R2D : Math.atan2(n[0], -n[1]) * R2D, ok: (rotAxis === 'Y' ? n[2] : n[1]) < 0 }; };
    case 'slant': return mm => { const la = lineAng(mm.V[cond.a], mm.V[mm.n]); return { g: (rotAxis === 'Y' ? la.hp : la.vp) - cond.v, ok: contactOk(mm) }; };
    case 'hang': return mm => { const c = mm.V[cond.a], g = mm.cg; return { g: g[0] - c[0], ok: g[2] < c[2] }; };
    case 'axisTV': return mm => { const [b, t] = ax(mm); return { g: lineAng(b, t).tv - cond.v, ok: true }; };
    case 'axisFV': return mm => { const [b, t] = ax(mm); return { g: lineAng(b, t).fv - cond.v, ok: true }; };
    case 'axisVP': return mm => { const [b, t] = ax(mm); return { g: lineAng(b, t).vp - cond.v, ok: true }; };
    case 'axisHP': return mm => { const [b, t] = ax(mm); return { g: lineAng(b, t).hp - cond.v, ok: true }; };
    case 'edgeTV': return mm => ({ g: lineAng(mm.V[cond.a], mm.V[cond.b]).tv - cond.v, ok: true });
    case 'edgeFV': return mm => ({ g: lineAng(mm.V[cond.a], mm.V[cond.b]).fv - cond.v, ok: true });
    case 'edgeVP': return mm => ({ g: lineAng(mm.V[cond.a], mm.V[cond.b]).vp - cond.v, ok: true });
    default: throw new Error('condition ' + cond.k);
  }
}
const picks = {
  apexFront: m => m.P.tc[1] >= m.P.bc[1] - 1e-6, baseFront: m => m.P.bc[1] >= m.P.tc[1] - 1e-6,
  baseNearVP: m => m.P.bc[1] <= m.P.tc[1] + 1e-6, apexNearVP: m => m.P.tc[1] <= m.P.bc[1] + 1e-6,
  apexRight: m => m.P.tc[0] >= m.P.bc[0] - 1e-6, apexLeft: m => m.P.tc[0] <= m.P.bc[0] + 1e-6,
  apexUp: m => m.P.tc[2] >= m.P.bc[2] - 1e-6, apexDown: m => m.P.tc[2] <= m.P.bc[2] + 1e-6,
};
function rotate(m, axis, pivot, a) { return GE.xform(m, p => axis === 'Y' ? GE.rotY(p, pivot, a * D2R) : GE.rotZ(p, pivot, a * D2R)); }
function settle(m, rest, gap, touch) {
  const bb = GE.bbox(m); let d = [0, 0, 0];
  if (rest === 'HP') { d[2] = -bb.lo[2] + (touch?.hp || 0); }
  if (touch && touch.vp) { const ys = touch.vp.map(i => m.V[i][1]); d[1] = -Math.max(...ys); }
  else d[1] = -bb.lo[1] + gap;
  if (rest === 'VP') { d[1] = -bb.lo[1] + (touch?.yg || 0); d[2] = -bb.lo[2] + (touch?.zg ?? 10); }
  if (rest === 'hang') { d[2] = -bb.lo[2] + 10; d[1] = -bb.lo[1] + gap; }
  return GE.translate(m, d);
}

/* ---------- projections of solids in stages ---------- */
/* spec: {solid:{type,n,side|d,h}, rest:'HP'|'VP'|'X', orient, gap, s2:{k,v,...}, s3:{k,v,...,pick,touchVP}, sv:true} */
function solidStages(sp) {
  const rest = sp.rest || 'HP', gap = sp.gap ?? 15, isX = rest === 'X';
  let m0 = GE.solid({ ...sp.solid, orient: sp.orient, rest: isX ? 'HP' : rest });
  if (isX) { /* axis parallel to xy: base true shape in the side view */ m0 = GE.xform(m0, p => [p[2], p[0], -p[1]]); }
  const contact = sp.contact || (sp.solid.type === 'cyl' || sp.solid.type === 'cone' ? [0] : (/corner/.test(sp.orient) ? [0] : [0, 1]));
  const name = solidName(m0.type === 'tet' ? { type: 'tet' } : sp.solid);
  const stages = [];
  let m1 = settle(m0, rest === 'X' ? 'HP' : rest, gap, rest === 'VP' ? { yg: sp.yg || 0, zg: sp.zg ?? 10 } : null); const b1 = GE.bbox(m1); m1 = GE.translate(m1, [-b1.lo[0], 0, 0]);
  stages.push({ m: m1 });
  const pivotOf = (m) => { const ps = contact.map(i => m.V[i]); return Vv.mean(ps); };
  const s2 = sp.s2, s3 = sp.s3, warn = [];
  /* stage 2 */
  if (s2) {
    const ax = rest === 'VP' ? 'Z' : 'Y';
    const prev = stages[0].m, pv = s2.k === 'hang' ? prev.V[s2.a] : pivotOf(prev);
    const fn = condFn(s2, prev, ax, s2.k === 'hang' || s2.k === 'face' ? null : contact);
    const sol = solve(a => { const mm = rotate(prev, ax, pv, a); const r = fn(mm); return { ...r, m: mm }; }, s2.pick && picks[s2.pick]);
    if (!sol) warn.push('This position is not possible with these values.');
    else { let mm = sol.r.m; mm = settle(mm, s2.k === 'hang' ? 'hang' : rest, gap); stages.push({ m: mm, ax, ang: sol.a, cond: s2 }); }
  }
  if (s3 && stages.length === 2) {
    const ax = rest === 'VP' ? 'Y' : 'Z', prev = stages[1].m, pv = Vv.mean([prev.P.bc, prev.P.tc]);
    const fn = condFn(s3, prev, ax, null);
    const sol = solve(a => { const mm = rotate(prev, ax, pv, a); const r = fn(mm); return { ...r, m: mm }; }, picks[s3.pick || (rest === 'VP' ? 'apexDown' : 'apexFront')]);
    if (!sol) warn.push('This position is not possible with these values (check that θ + φ ≤ 90°).');
    else { let mm = settle(sol.r.m, rest, gap, s3.touchVP ? { vp: s3.touchVP } : null); stages.push({ m: mm, ax, ang: sol.a, cond: s3 }); }
  }
  /* layout stages left to right */
  let xr = 0; stages.forEach((st, i) => { const bb = GE.bbox(st.m); const dx = i === 0 ? 0 : xr + 30 - bb.lo[0]; st.m = GE.translate(st.m, [dx, 0, 0]); xr = GE.bbox(st.m).hi[0]; });
  /* --- steps --- */
  const steps = [], last = stages.length - 1, curved = m0.smooth;
  const allB = stages.map(s => GE.bbox(s.m)); const xMin = -20, xMax = Math.max(...allB.map(b => b.hi[0])) + (sp.sv || isX ? 30 + Math.max(...allB.map(b => b.hi[1])) + 10 : 0) + 20;
  steps.push(H.step('Draw xy', 'Leave room for every stage of the construction from left to right.', H.xy(xMin, xMax)));
  const S1 = stages[0].m, st1 = last === 0 ? 'final' : 'stage';
  const trueV = rest === 'VP' ? 'F' : 'T', derV = rest === 'VP' ? 'T' : 'F';
  const curvedPts = m0.apex ? m0.gen.concat([m0.n]) : m0.gen.concat(m0.gen.map(k => m0.n + k));
  const gp = curved ? curvedPts : keyPts(S1);
  const tvExtra = curved && sp.solid.type === 'cone' && !isX ? m0.gen.map(i => H.L(vpt(S1, trueV, m0.n), vpt(S1, trueV, i), 'cons', { g: 'gn', fast: true })) : [];
  const simple = last === 0;
  const where = isX ? 'its axis parallel to both HP and VP' : rest === 'VP' ? 'its base on VP (axis perpendicular to VP)' : 'its base on HP (axis perpendicular to HP)';
  if (isX) {
    /* axis parallel to both planes: the side view shows the true shape of the end face */
    const xpp = GE.bbox(S1).hi[0] + 30, sv = q => [xpp + q[1], q[2]], ids = curved ? curvedPts : keyPts(S1);
    const svO = GE.ortho(S1, 'S'), shS = p => [p[0] + xpp, p[1]], yM = GE.bbox(S1).hi[1] + 8, zM = GE.bbox(S1).hi[2] + 8;
    steps.push(H.step('Side view: true shape of the end', `The axis of the ${name} is parallel to both HP and VP, so its end faces are parallel to the profile plane. Draw x1y1 perpendicular to xy and the left side view to its right: the end face in true shape. ${describeOrient(sp.orient, sp.solid)}`, [H.L([xpp, -yM], [xpp, zM], 'cons'), H.X([xpp + 6, zM], 'x1', { size: 11, al: 'left' }), H.X([xpp + 6, -yM], 'y1', { size: 11, al: 'left' }), H.chain(svO.seg.filter(s => s.vis).map(s => [shS(s.a), shS(s.b)])).map(c => H.P(c, 'final')), H.chain(svO.seg.filter(s => !s.vis).map(s => [shS(s.a), shS(s.b)])).map(c => H.P(c, 'hidden'))]));
    steps.push(H.step('Project the front view', `Every point keeps its height. Draw horizontals from the side view to the left and mark the length of the ${name} (${f1(m0.H)} mm) along xy.`, [ids.map(i => H.L(sv(S1.V[i]), [S1.V[i][0], S1.V[i][2]], 'proj', { g: 'h1', fast: true })), viewPrims(S1, 'F', {}), axisPrims(S1, 'F')]));
    steps.push(H.step('Project the top view', `Draw a 45° mitre line through the point where x1y1 meets xy. Carry each point of the side view down to the mitre line and across to the left; drop projectors from the front view to meet them.`, [H.L([xpp, 0], [xpp + yM, -yM], 'cons'), ids.map(i => { const q = S1.V[i]; return [H.L(sv(q), [xpp + q[1], -q[1]], 'proj', { g: 'm1', fast: true }), H.L([xpp + q[1], -q[1]], [q[0], -q[1]], 'proj', { g: 'm2', fast: true }), H.L([q[0], q[2]], [q[0], -q[1]], 'proj', { g: 'm3', fast: true })]; }), viewPrims(S1, 'T', {}), axisPrims(S1, 'T')]));
    return { steps, res: [], model3d: { kind: 'mesh', mesh: S1 }, final: S1, stages };
  }
  const firstTxt = simple ? `The ${name} stands with ${where}. ` : `Stage 1: start with the ${name} in a simple position, with ${where}. `;
  steps.push(H.step(rest === 'VP' ? 'Front view: true shape of the base' : (isX ? 'Top view of the solid' : 'Top view: true shape of the base'), firstTxt + (isX ? 'The rectangular faces are seen in the top view.' : `The base is parallel to ${rest}, so its view on ${rest} shows the true shape. ${describeOrient(sp.orient, sp.solid)}`), [viewPrims(S1, trueV, { style: st1 }), tvExtra, labels(S1, trueV, rest === 'VP'), axisPrims(S1, trueV)]));
  const projs = gp.map(i => H.L(vpt(S1, trueV, i), vpt(S1, derV, i), 'proj', { g: 'p1', fast: true }));
  steps.push(H.step(rest === 'VP' ? 'Project the top view' : 'Project the front view', `Draw projectors from every corner${curved ? ' and from the 12 division points' : ''}${rest === 'VP' ? ' down' : ' up'}. ${isX ? '' : rest === 'VP' ? 'The base lies on xy in the top view' : 'The base lies on xy in the front view'}${!isX ? `, and the ${m0.apex ? 'apex' : 'top face'} is ${f1(m0.H)} mm ${rest === 'VP' ? 'in front' : 'above'}.` : '.'}`, [projs, viewPrims(S1, derV, { style: st1 }), labels(S1, derV, rest !== 'VP'), axisPrims(S1, derV), curved && sp.solid.type === 'cone' ? m0.gen.map(i => H.L(vpt(S1, derV, m0.n), vpt(S1, derV, i), 'cons', { g: 'g2', fast: true })) : null]));
  if (sp.sv) {
    const xpp = Math.max(...S1.V.map(p => p[0])) + 30, sv = q => [xpp + q[1], q[2]];
    const ids = gp; const mit = Math.max(...S1.V.map(p => p[1])) + 8;
    const svP = GE.ortho(S1, 'S'); const shS = p => [p[0] + xpp, p[1]];
    steps.push(H.step('Draw the side view', `Draw x1y1 perpendicular to xy and a 45° mitre line through their meeting point. Carry each point of the top view across to the mitre line and up, and each point of the front view across horizontally. The left side view appears to the right of the front view.`, [
      H.L([xpp, -mit], [xpp, Math.max(...S1.V.map(p => p[2])) + 10], 'cons'), H.X([xpp + 6, -mit + 2], 'x1', { size: 11, al: 'left' }), H.L([xpp, 0], [xpp + mit, -mit], 'cons'),
      ids.map(i => { const q = S1.V[i]; return [H.L([q[0], -q[1]], [xpp + q[1], -q[1]], 'proj', { g: 'sv1', fast: true }), H.L([xpp + q[1], -q[1]], sv(q), 'proj', { g: 'sv2', fast: true }), H.L([q[0], q[2]], sv(q), 'proj', { g: 'sv3', fast: true })]; }),
      svP.seg.filter(s => !s.vis).map(s => H.L(shS(s.a), shS(s.b), 'hidden')), svP.seg.filter(s => s.vis).map(s => H.L(shS(s.a), shS(s.b), 'final')),
      labels({ ...S1, V: S1.V.map(p => [xpp + p[1], 0, p[2]]) }, 'F', false).map(l => ({ ...l, t: l.t.replace(/([a-z0-9]+)/g, '$1"') })),
    ]));
  }
  /* stage transitions */
  for (let k = 1; k <= last; k++) {
    const st = stages[k], pm = stages[k - 1].m, m = st.m, fin = k === last ? 'final' : 'stage', ax = st.ax;
    const redraw = ax === 'Y' ? 'F' : 'T', der = ax === 'Y' ? 'T' : 'F';
    const ptsI = curved ? curvedPts : keyPts(m);
    const c = st.cond, cd = condText(c, name, ax);
    const mk = [];
    /* angle marker */
    const angP = angleMarker(m, c, redraw);
    if (angP) mk.push(angP);
    let extra = [];
    if (c.k === 'axisVP' || c.k === 'edgeVP') {
      /* apparent angle construction for the top view */
      const [P, Q] = c.k === 'axisVP' ? [pm.P.bc, pm.P.tc] : [pm.V[c.a], pm.V[c.b]];
      const TL = Vv.len(Vv.sub(Q, P)), tvl = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
      const o = vP('T', m.P.bc).slice(); const sg = picks[c.pick || 'apexFront'] ? 1 : 1;
      const tq = vP('T', c.k === 'axisVP' ? m.P.tc : m.V[c.b]), dir = Math.sign(tq[0] - o[0]) || 1, dy = Math.sign(tq[1] - o[1]) || -1;
      const e = [o[0] + dir * TL * Math.cos(c.v * D2R), o[1] + dy * TL * Math.sin(c.v * D2R)];
      extra = [H.L(o, e, 'cons'), H.angMark(o, e, 'φ'), H.L([o[0] - 8 * dir, e[1]], [e[0] + 8 * dir, e[1]], 'locus'), H.arcTo(o, [o[0] + dir * tvl, o[1]], tq), H.T(tq, '', 'ne')];
      steps.push(H.step('Find the apparent angle β', `The ${c.k === 'axisVP' ? 'axis' : 'edge'} is ${f1(TL)} mm long and must make φ = ${c.v}° with VP. From the end of its top view draw that true length at ${c.v}° to xy, draw a horizontal through its end (the locus), and swing the top-view length (${f1(tvl)} mm, from stage ${k}) to meet it. The line to that point gives β = ${f1(lineAng(m.P.bc, c.k === 'axisVP' ? m.P.tc : m.V[c.b]).tv)}°.`, extra));
    }
    const viewRe = [viewPrims(m, redraw, { style: fin }), axisPrims(m, redraw), labels(m, redraw, redraw === 'F'), mk];
    const reTxt = ax === 'Y' ? `Stage ${k + 1}: ${cd}. Tilting in this way does not change the shape of the front view, so redraw the stage ${k} front view in its new position.` : `Stage ${k + 1}: ${cd}. Turning the solid about a vertical axis does not change the shape of the top view, so redraw the stage ${k} top view at the new angle.`;
    steps.push(H.step(ax === 'Y' ? 'Tilt the front view' : 'Turn the top view', reTxt, viewRe));
    if (curved && sp.solid.type === 'cone') steps[steps.length - 1].prims.push(...m0.gen.map(i => H.L(vpt(m, redraw, m0.n), vpt(m, redraw, i), 'cons', { g: 'cg' + k, fast: true })));
    /* derived view */
    const pr = [], loc = [];
    const seenX = new Set();
    ptsI.forEach(i => {
      const a = vpt(m, redraw, i), b = vpt(m, der, i), pa = vpt(pm, der, i);
      const kx = a[0].toFixed(1); if (!seenX.has(kx)) { seenX.add(kx); pr.push(H.L(a, [a[0], b[1] + (b[1] > a[1] ? 4 : -4)], 'proj', { g: 'pr' + k, fast: true })); }
      loc.push(H.L(pa, [b[0] + (b[0] > pa[0] ? 3 : -3), b[1]], 'locus', { g: 'lc' + k, fast: true, al: .55 }));
    });
    const dedLoc = []; const sy = new Set(); loc.forEach(l => { const kk = l.a[1].toFixed(1); if (!sy.has(kk)) { sy.add(kk); dedLoc.push(l); } });
    const derTxt = ax === 'Y' ? `Each point keeps its distance from VP, so draw horizontals from the stage ${k} top view and projectors down from the new front view. Their meeting points give the new top view. Join them, with hidden edges dashed.` : `Each point keeps its height above HP, so draw horizontals from the stage ${k} front view and projectors up from the new top view. Their meeting points give the new front view. Join them, with hidden edges dashed.`;
    steps.push(H.step(ax === 'Y' ? 'Project the top view' : 'Project the front view', derTxt, [pr, dedLoc, viewPrims(m, der, { style: fin }), axisPrims(m, der), labels(m, der, der === 'F')]));
  }
  const mf = stages[last].m, axl = lineAng(mf.P.bc, mf.P.tc);
  const res = [['Axis with HP', deg(axl.hp)], ['Axis with VP', deg(axl.vp)], ['Axis front view with xy', deg(axl.fv)], ['Axis top view with xy', deg(axl.tv)]];
  if (last === 0) res.length = 0;
  return { steps, res, warn: warn.join(' ') || undefined, model3d: { kind: 'mesh', mesh: mf }, final: mf, stages };
}
function describeOrient(o, s) {
  if (!o || s.type === 'cyl' || s.type === 'cone') return s.type === 'cone' || s.type === 'cyl' ? 'Divide the base circle into 12 equal parts and number them.' : '';
  if (typeof o === 'object') return `One edge of the base is drawn at ${o.edgeAng}° to xy.`;
  return { edgeR: 'Keep the edge that will touch the ground perpendicular to xy, at the far right.', edgeL: 'Keep one edge perpendicular to xy, at the left.', cornerR: 'Keep one corner at the far right, on a line parallel to xy through the centre.', cornerL: 'Keep one corner at the far left.', edgeF: 'Keep one edge parallel to xy, nearest to the observer.', edgeB: 'Keep one edge parallel to xy, farthest from the observer.', cornerF: 'Keep one corner pointing towards the observer, so the sides are equally inclined to xy.', cornerB: 'Keep one corner pointing away from the observer.' }[o] || '';
}
function condText(c, name, ax) {
  switch (c.k) {
    case 'axis': return `make the axis ${c.v}° to ${ax === 'Y' ? 'HP' : 'VP'} while it rests on the same edge or corner`;
    case 'base': return `make the base ${c.v}° to ${ax === 'Y' ? 'HP' : 'VP'}`;
    case 'gen': return `tilt it until a generator lies on ${ax === 'Y' ? 'HP' : 'VP'}`;
    case 'face': return `tilt it until a ${name.includes('pyramid') ? 'triangular' : 'rectangular'} face lies on ${ax === 'Y' ? 'HP' : 'VP'}`;
    case 'slant': return `make the slant edge through the resting corner ${c.v}° to HP`;
    case 'hang': return `hang it freely from the corner, so that the corner and the centre of gravity lie on one vertical line`;
    case 'axisTV': return `turn it until the top view of the axis is at ${c.v}° to xy`;
    case 'axisFV': return `turn it until the front view of the axis is at ${c.v}° to xy`;
    case 'axisVP': return `turn it until the axis makes ${c.v}° with VP`;
    case 'axisHP': return `turn it until the axis makes ${c.v}° with HP`;
    case 'edgeTV': return `turn it until the edge on the ground makes ${c.v}° with VP (its top view is at ${c.v}° to xy)`;
    case 'edgeVP': return `turn it until the edge makes ${c.v}° with VP`;
    case 'edgeFV': return `turn it until the edge is at ${c.v}° to xy in the front view`;
  }
  return '';
}
function angleMarker(m, c, view) {
  let P, Q, t;
  if (/^axis|^base/.test(c.k) || c.k === 'gen' || c.k === 'face' || c.k === 'hang') { P = m.P.bc; Q = m.P.tc; t = c.k === 'base' ? '' : (view === 'F' ? (c.k === 'axisFV' ? 'α' : 'θ') : (c.k === 'axisTV' || c.k === 'axisVP' ? 'β' : 'φ')); if (c.k === 'gen' || c.k === 'face' || c.k === 'hang') return null; }
  else if (c.k === 'slant') { P = m.V[c.a]; Q = m.V[m.n]; t = 'θ'; }
  else if (/^edge/.test(c.k)) { P = m.V[c.a]; Q = m.V[c.b]; t = view === 'T' ? (c.k === 'edgeVP' ? 'β' : 'φ') : 'α'; }
  else return null;
  const a = vP(view, P), b = vP(view, Q); if (H.dist(a, b) < .5) return null;
  /* marker at the lower end of the axis line where it meets a horizontal */
  const lo = a[1] <= b[1] ? a : b, hi = lo === a ? b : a;
  return [H.L(lo, [lo[0] + (hi[0] > lo[0] ? 1 : -1) * 22, lo[1]], 'cons'), H.angMark(lo, hi, c.k === 'base' ? '' : t || '', { r: 26 })];
}

/* ---------- sections ---------- */
function planeOf(pl0, m) {
  let pl = pl0;
  let n, P0;
  const thr = pl.through || {};
  if (thr.axis != null) P0 = Vv.add(m.P.bc, [0, 0, thr.axis]);
  else if (thr.fromApex != null) P0 = Vv.add(m.P.tc, [0, 0, -thr.fromApex]);
  else if (thr.v != null) P0 = m.V[thr.v];
  else if (thr.p) P0 = thr.p;
  else P0 = Vv.mean([m.P.bc, m.P.tc]);
  const pt = t => t.axis != null ? Vv.add(m.P.bc, [0, 0, t.axis]) : t.fromApex != null ? Vv.add(m.P.tc, [0, 0, -t.fromApex]) : t.v != null ? m.V[t.v] : t.p;
  if (pl.to) { const P1 = pt(pl.to); if (pl.t === 'aip') { const dx = P1[0] - P0[0], dz = P1[2] - P0[2]; pl = { ...pl, ang: Math.atan2(Math.abs(dz), Math.abs(dx)) * R2D, dir: Math.sign(dx * dz) || 1 }; } else { const dx = P1[0] - P0[0], dy = P1[1] - P0[1]; pl = { ...pl, ang: Math.atan2(Math.abs(dy), Math.abs(dx)) * R2D, dir: -Math.sign(dx * dy) || 1 }; } }
  if (thr.dx) P0 = Vv.add(P0, [thr.dx, 0, 0]); if (thr.dy) P0 = Vv.add(P0, [0, thr.dy, 0]);
  const a = (pl.ang ?? 0) * D2R, dir = pl.dir ?? 1;
  if (pl.t === 'aip') { const d = [Math.cos(a) * dir, 0, Math.sin(a)]; n = [-d[2], 0, d[0]]; }
  else if (pl.t === 'avp') { const d = [Math.cos(a) * dir, -Math.sin(a), 0]; n = [-d[1], d[0], 0]; }
  else if (pl.t === 'hp') n = [0, 0, 1]; else if (pl.t === 'vp') n = [0, 1, 0]; else if (pl.t === 'pp') n = [1, 0, 0];
  n = Vv.norm(n); let c = Vv.dot(n, P0);
  const ref = { base: Vv.add(m.P.bc, [0, 0, .01]), apex: m.P.tc, front: [P0[0], 1e3, P0[2]], back: [P0[0], -1e3, P0[2]], left: [-1e3, P0[1], P0[2]], right: [1e3, P0[1], P0[2]], below: [P0[0], P0[1], -1e3], above: [P0[0], P0[1], 1e3] }[pl.keep || 'base'];
  if (Vv.dot(n, ref) > c) { n = Vv.mul(n, -1); c = -c; }
  return { n, c, P0, ang: pl.ang };
}
/* label the section points: number them around the polygon, skipping unnamed ones on curved solids */
function secNames(cm, full) {
  const out = new Map(); let k = 1;
  cm.sec.forEach(i => {
    const o = cm.cutOrig.get(i); let keep = true;
    if (full.smooth) {
      if (o) { const [a, b] = o.slice().sort((x, y) => x - y); const gen = full.apex ? (b === full.n && a < full.n) : (b - a === full.n); const rim = full.apex ? b < full.n : ((a < full.n && b < full.n) || (a >= full.n && b >= full.n)); keep = (gen && a % 4 === 0) || rim; }
      else keep = full.names[i] !== '';
    }
    if (keep) out.set(i, String(k++));
  });
  return out;
}
function section(sp) {
  const base = solidStages({ ...sp, s2: null, s3: null, sv: false });
  const full = base.final, pl = planeOf(sp.plane, full), cm = GE.clip(full, pl.n, pl.c);
  const nm = secNames(cm, full), steps = base.steps.slice(0, 3).map(s => ({ ...s, prims: s.prims.map(p => p.s === 'final' ? { ...p, s: 'stage' } : p.s === 'hidden' ? { ...p, s: 'shidden' } : p) }));
  const n = pl.n, edgeView = Math.abs(n[1]) < 1e-9 && Math.abs(n[0]) > 1e-9 ? 'F' : Math.abs(n[2]) < 1e-9 && Math.abs(n[1]) > 1e-9 ? 'T' : (Math.abs(n[0]) < 1e-9 && Math.abs(n[1]) < 1e-9 ? 'F' : 'T');
  const horizontal = Math.abs(n[0]) < 1e-9 && Math.abs(n[1]) < 1e-9, vertPar = Math.abs(n[0]) < 1e-9 && Math.abs(n[2]) < 1e-9;
  const secV = edgeView === 'F' ? 'T' : 'F';
  const name = solidName(sp.solid);
  /* cutting plane line */
  const secPts = cm.sec.map(i => cm.V[i]);
  const vp = P => vP(edgeView, P), sp2 = P => vP(secV, P);
  const dirP = edgeView === 'F' ? [n[2], -n[0]] : [n[1], n[0]];
  const dl = Math.hypot(dirP[0], dirP[1]) || 1, du = [dirP[0] / dl, dirP[1] / dl];
  const ps = secPts.map(vp), cen = ps.reduce((s, p) => [s[0] + p[0] / ps.length, s[1] + p[1] / ps.length], [0, 0]);
  const ts = ps.map(p => (p[0] - cen[0]) * du[0] + (p[1] - cen[1]) * du[1]);
  const e0 = H.add(cen, H.mul(du, Math.min(...ts) - 14)), e1 = H.add(cen, H.mul(du, Math.max(...ts) + 14));
  const ang = acute(Math.atan2(du[1], du[0]) * R2D);
  const tLabel = edgeView === 'F' ? 'VT' : 'HT';
  steps.push(H.step(`Draw the cutting plane (${tLabel})`, `${planeText(sp.plane, pl)} In the ${edgeView === 'F' ? 'front' : 'top'} view it is seen edge on, as the line ${tLabel}. Draw it as a chain line with thick ends.`, [H.L(e0, e1, 'cut'), H.T(e1, tLabel, 'ne', { c: 'acc' }), !horizontal && !vertPar && ang > .5 ? H.angMark(ps[ts.indexOf(Math.min(...ts))], e1, edgeView === 'F' ? 'θ' : 'φ', { r: 24 }) : null]));
  const lab = [...nm.entries()];
  steps.push(H.step('Mark the cut points', `Number the points where the plane cuts the edges${full.smooth ? ' and the generators' : ''}: ${lab.map(x => x[1]).join(', ')}.`, lab.map(([i, t]) => [H.D(vp(cm.V[i]), { r: 2.2, c: 'acc' }), H.T(vp(cm.V[i]), t + (edgeView === 'F' ? "'" : ''), 'ne', { size: 10, c: 'acc', off: 7 })])));
  /* projection of cut points into the sectional view */
  const prj = [];
  lab.forEach(([i, t]) => {
    const a = vp(cm.V[i]), b = sp2(cm.V[i]);
    if (full.smooth && full.apex && Math.abs(a[0] - b[0]) < 1e-6) {
      /* point on a generator that is perpendicular to xy in the other view: use the horizontal-line method */
    }
    if (Math.abs(b[0] - a[0]) < 1e-6) prj.push(H.L(a, b, 'proj', { g: 'sp', fast: true })); else prj.push(H.L(a, [b[0], a[1]], 'proj', { g: 'sp', fast: true }), H.L([b[0], a[1]], b, 'proj', { g: 'sp2', fast: true }));
    prj.push(H.D(b, { r: 2, c: 'acc' }), H.T(b, t + (secV === 'F' ? "'" : ''), 'ne', { size: 10, c: 'acc', off: 7 }));
  });
  /* special generator construction for cones */
  const special = [];
  if (full.smooth && full.apex && edgeView === 'F') {
    lab.forEach(([i, t]) => { const P = cm.V[i]; const a = vp(P); const ap = vP('F', full.V[full.n]); const o = cm.cutOrig.get(i); if (!o) return; const gi = Math.min(...o); if (gi >= full.n) return; const g3 = full.V[gi]; if (Math.abs(g3[0] - full.P.bc[0]) > .5) return;
      /* generator seen as vertical in the top view: carry the point horizontally to the extreme generator, project down, swing back */
      const ext = full.V.reduce((b, q, k) => k < full.n && q[0] > b[0] ? q : b, full.V[0]), extF = vP('F', ext), apF = ap;
      const tt = (a[1] - apF[1]) / (extF[1] - apF[1]), onExt = [apF[0] + (extF[0] - apF[0]) * tt, a[1]], tvC = vP('T', full.P.tc), down = [onExt[0], tvC[1]];
      const tgt = sp2(P); special.push(H.L(a, onExt, 'cons', { fast: true }), H.L(onExt, down, 'proj', { fast: true }), H.arcTo(tvC, down, tgt, 'arc', { fast: true, al: .55 }));
    });
  }
  steps.push(H.step(`Project them to the ${secV === 'T' ? 'top' : 'front'} view`, `Project each numbered point${secV === 'T' ? ' down' : ' up'} onto the matching edge${full.smooth ? ' or generator' : ''} in the ${secV === 'T' ? 'top' : 'front'} view.${special.length ? ' A generator that is perpendicular to xy in the top view cannot take a projector. Carry the point horizontally to the extreme generator, project it down to the centre line, and swing it back with an arc from the centre.' : ''}`, [prj, special]));
  const spoly = cm.sec.map(i => sp2(cm.V[i]));
  steps.push(H.step('Draw and hatch the section', `Join the points in order and hatch the section with thin lines at 45°. This is the sectional ${secV === 'T' ? 'top' : 'front'} view. ${horizontal ? 'The plane is parallel to HP, so this already is the true shape.' : vertPar ? 'The plane is parallel to VP, so this already is the true shape.' : 'It is not the true shape, because the plane is inclined to this view.'}`, [H.P(spoly, 'sec', { close: true }), H.HATCH(spoly)]));
  steps.push(H.step('Darken the retained solid', `Remove the part between the plane and the observer${sp.plane.keep === 'apex' ? ' (the base end)' : ''}. Darken what is left in both views, with hidden edges dashed.`, [viewPrims(cm, edgeView, {}), viewPrims(cm, secV, {}).filter(p => true)]));
  const res = [['Section points', String(lab.length)]];
  if (sp.trueShape !== false && !horizontal && !vertPar) {
    const pn = edgeView === 'F' ? [n[0], n[2]] : [n[0], -n[1]], pl2 = Math.hypot(...pn), pu = [pn[0] / pl2, pn[1] / pl2];
    const off = sp.tsOff ?? 22, dist = P => edgeView === 'F' ? P[1] : P[2];
    const foot = P => vp(P);
    const ts = cm.sec.map(i => { const P = cm.V[i], f = foot(P); return H.add(f, H.mul(pu, off + dist(P))); });
    const tp = ps.map(p => (p[0] - cen[0]) * du[0] + (p[1] - cen[1]) * du[1]);
    const x1a = H.add(H.add(cen, H.mul(du, Math.min(...tp) - 10)), H.mul(pu, off)), x1b = H.add(H.add(cen, H.mul(du, Math.max(...tp) + 10)), H.mul(pu, off));
    steps.push(H.step('True shape of the section', `Draw x1y1 parallel to ${tLabel}, ${off} mm away. Draw projectors from the cut points perpendicular to ${tLabel}. On each, mark from x1y1 the distance of the same point from xy in the ${edgeView === 'F' ? 'top' : 'front'} view. Join and hatch: this is the true shape, an auxiliary ${edgeView === 'F' ? 'top' : 'front'} view.`, [
      H.L(x1a, x1b, 'cons'), H.X(H.add(x1a, H.mul(pu, -6)), 'x1', { size: 11 }), H.X(H.add(x1b, H.mul(pu, -6)), 'y1', { size: 11 }),
      cm.sec.map((i, k) => (!full.smooth || nm.has(i)) ? H.L(ps[k], ts[k], 'proj', { g: 'tsp', fast: true, al: .6 }) : null),
      H.P(ts, 'sec', { close: true }), H.HATCH(ts),
      cm.sec.map((i, k) => nm.has(i) ? H.T(ts[k], nm.get(i) + '₁', 'ne', { size: 10, off: 7, c: 'acc' }) : null),
    ]));
    const area = polyArea3(cm.sec.map(i => cm.V[i]));
    res.push(['True shape area', f1(area) + ' mm²']);
  }
  return { steps, res, model3d: { kind: 'mesh', mesh: cm }, cut: cm, full, plane: pl };
}
H.norm2 = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
function polyArea3(P) { let s = [0, 0, 0]; for (let i = 0; i < P.length; i++) { const c = Vv.cross(P[i], P[(i + 1) % P.length]); s = Vv.add(s, c); } return Vv.len(s) / 2; }
function planeText(pl, P) {
  const thr = pl.through || {}; const at = thr.axis != null ? `${thr.axis} mm above the base on the axis` : thr.fromApex != null ? `${thr.fromApex} mm from the apex on the axis` : thr.v != null ? 'a corner of the base' : 'the mid-point of the axis';
  switch (pl.t) {
    case 'aip': return `The plane is perpendicular to VP and inclined at ${pl.ang}° to HP, passing through ${at}.`;
    case 'avp': return `The plane is perpendicular to HP and inclined at ${pl.ang}° to VP, passing through ${at}.`;
    case 'hp': return `The plane is horizontal (parallel to HP), passing through ${at}.`;
    case 'vp': return `The plane is parallel to VP.`;
    case 'pp': return `The plane is perpendicular to both HP and VP.`;
  }
  return '';
}

/* ---------- development ---------- */
function development(sp) {
  const sec = sp.plane ? section({ ...sp, trueShape: false }) : null;
  const base = sec ? null : solidStages({ ...sp, s2: null, s3: null });
  const full = sec ? sec.full : base.final, cut = sec ? sec.cut : full;
  const steps = sec ? sec.steps.filter(s => !/Darken/.test(s.t)) : base.steps;
  if (sec) steps.push(sec.steps.find(s => /Darken/.test(s.t)));
  const isPyr = full.apex, n = full.n, smooth = full.smooth;
  const name = solidName(sp.solid);
  /* seam: the shortest edge for truncated prisms by default, else edge 0 */
  let seam = sp.seam ?? 0;
  const dev = GE.develop(full, cut, seam);
  const fvB = GE.bbox(full); const x0 = Math.max(...[full, cut].map(m => GE.bbox(m).hi[0])) + 34;
  let place;
  const steps2 = [];
  const H3 = full.H;
  if (!isPyr) {
    place = q => [x0 + q[0], q[1]];
    const per = dev.frames.length; const bp = []; for (let j = 0; j <= n; j++) { const k = (seam + j) % n; const q = j < n ? dev.frames[j].map(full.V[k]) : dev.frames[n - 1].map(full.V[(seam + n) % n]); bp.push(place(q)); }
    const top = bp.map(q => [q[0], H3]);
    const L = bp.at(-1)[0] - bp[0][0];
    steps2.push(H.step('Draw the stretch-out line', smooth ? `The lateral surface of a cylinder opens into a rectangle πD long and as high as the cylinder. πD = π × ${f1(full.d)} = ${f1(Math.PI * full.d)} mm. Draw that length along xy and the top line ${f1(H3)} mm above it.` : `The lateral surface opens into ${n} rectangles in a row. Draw a line ${f1(L)} mm long (the perimeter, ${n} × ${f1(full.side)} mm) along xy, and the top line ${f1(H3)} mm above it.`, [H.L(bp[0], bp.at(-1), 'cons'), H.L(top[0], top.at(-1), 'cons'), H.DIM(bp[0], bp.at(-1), -9, smooth ? 'πD' : f1(L))]));
    const marks = smooth ? bp.filter((q, j) => j % 4 === 0) : bp;
    const names = smooth ? marks.map((q, j) => String(((j) % 12) + 1)) : bp.map((q, j) => full.names[(seam + j) % n].toUpperCase());
    steps2.push(H.step(smooth ? 'Divide it into 12 and draw the generators' : 'Step off the base edges and draw the edges', smooth ? 'Divide the length into 12 equal parts and draw the 12 generators as thin vertical lines. Number them to match the top view, starting where the surface is cut.' : `Step off the side of the base (${f1(full.side)} mm) along the line with a divider and draw the vertical edges. Name them to match the top view.`, [marks.map((q, j) => [H.L(q, [q[0], H3], 'cons', { g: 'ge', fast: true }), H.T(q, names[j], 's', { size: 11 })])]));
  } else {
    /* rotate the development so the sector is symmetric about the downward vertical, apex at the height of the apex */
    const apex2 = dev.frames[0].map(full.V[n]);
    const mA = dev.frames[Math.floor(n / 2)].map(full.V[(seam + Math.floor(n / 2)) % n]), mB = dev.frames[Math.ceil(n / 2) - (n % 2 ? 0 : 0) >= n ? n - 1 : Math.ceil(n / 2)].map(full.V[(seam + Math.ceil(n / 2)) % n]);
    const mid = Math.atan2((mA[1] + mB[1]) / 2 - apex2[1], (mA[0] + mB[0]) / 2 - apex2[0]);
    const rot = -Math.PI / 2 - mid; const L = Vv.len(Vv.sub(full.V[n], full.V[0]));
    const co = Math.cos(rot), s = Math.sin(rot);
    const Ox = x0 + L + 10, Oy = H3;
    place = q => { const x = q[0] - apex2[0], y = q[1] - apex2[1]; return [Ox + x * co - y * s, Oy + x * s + y * co]; };
    const O = [Ox, Oy];
    /* true length of a slant edge */
    const tlPrims = []; let tlTxt;
    const ext = full.V.slice(0, n).reduce((b, q, k) => q[0] > full.V[b][0] ? k : b, 0), extP = full.V[ext];
    const apF = vP('F', full.V[n]), apT = vP('T', full.V[n]);
    let tlEnd;
    if (Math.abs(extP[1] - full.V[n][1]) < 1e-6) { tlEnd = vP('F', extP); tlTxt = smooth ? `The extreme generator o'${full.names[ext]}' is parallel to VP, so its front view is the true length of the slant height, ${f1(L)} mm.` : `The slant edge to the right-most corner is parallel to VP, so its front view is already the true length, ${f1(L)} mm.`; tlPrims.push(H.L(apF, tlEnd, 'tl')); }
    else { const r = Math.hypot(extP[0] - full.V[n][0], extP[1] - full.V[n][1]); const b1 = [apT[0] + r, apT[1]]; tlEnd = [b1[0], 0]; tlTxt = `No slant edge is parallel to VP. In the top view swing o${full.names[ext]} parallel to xy to o${full.names[ext]}1 and project it up to xy. o'${full.names[ext]}1' is the true length of a slant edge, ${f1(L)} mm.`; tlPrims.push(H.L(apT, [b1[0] + 4, apT[1]], 'cons'), H.arcTo(apT, vP('T', extP), b1), H.L(b1, tlEnd, 'proj'), H.L(apF, tlEnd, 'tl'), H.T(tlEnd, full.names[ext] + "1'", 's')); }
    steps2.push(H.step('Find the true length of the slant ' + (smooth ? 'height' : 'edge'), tlTxt, tlPrims));
    const sector = (smooth ? 360 * full.R / L : null);
    const bp = []; for (let j = 0; j <= n; j++) { const k = (seam + j) % n; const q = j < n ? dev.frames[j].map(full.V[k]) : dev.frames[n - 1].map(full.V[(seam + n) % n]); bp.push(place(q)); }
    const aA = H.angOf(O, bp[0]), aB = H.angOf(O, bp.at(-1));
    steps2.push(H.step(smooth ? 'Draw the sector' : 'Draw the arc', smooth ? `The surface opens into a sector of radius ${f1(L)} mm (the slant height). Its angle is θ = 360° × r / l = 360 × ${f1(full.R)} / ${f1(L)} = ${f1(sector)}°. Draw the arc with O as centre and mark the angle.` : `With O as centre and the true length ${f1(L)} mm as radius, draw an arc. All the base corners lie on it.`, [H.D(O, { r: 2.4 }), H.T(O, 'O', 'n'), H.A(O, L, Math.min(aA, aB) - 4, Math.max(aA, aB) + 4, 'arc'), smooth ? H.ANG(O, Math.min(aA, aB), Math.max(aA, aB), f1(sector) + '°', { r: 34 }) : null]));
    const marks = smooth ? bp.filter((q, j) => j % 4 === 0) : bp;
    const names = smooth ? marks.map((q, j) => String((j % 12) + 1)) : bp.map((q, j) => full.names[(seam + j) % n].toUpperCase());
    steps2.push(H.step(smooth ? 'Divide the sector and draw the generators' : 'Step off the base edges', smooth ? 'Divide the arc into 12 equal parts (or the angle into 12 equal angles). Join each division to O: these are the generators, numbered as in the top view.' : `From the starting point step off the base side (${f1(full.side)} mm) ${n} times along the arc as chords. Join the points to each other and to O.`, [marks.map((q, j) => [H.L(O, q, 'cons', { g: 'gg', fast: true }), H.T(q, names[j], H.angOf(O, q), { size: 11 })]), !smooth ? H.P(bp, 'cons') : null]));
    /* transfer cut points via the true-length line */
    if (sec) {
      const tr = [];
      const lab = secNames(cut, full);
      cut.sec.forEach(i => { if (!lab.has(i)) return; const P = cut.V[i]; const o = cut.cutOrig.get(i); if (!o) return; const onSlant = Math.max(...o) === n && full.apex; if (!onSlant) return; const a = vP('F', P), t = (a[1] - apF[1]) / (tlEnd[1] - apF[1]), q = [apF[0] + (tlEnd[0] - apF[0]) * t, a[1]]; tr.push(H.L(a, q, 'cons', { g: 'tr', fast: true }), H.D(q, { r: 1.8, c: 'acc' })); });
      steps2.push(H.step('Transfer the true distances', `A cut point on a slant ${smooth ? 'generator' : 'edge'} is foreshortened in the front view. Carry it horizontally to the true-length line; the distance from o' along that line is its true distance from the apex. Swing it about O onto the matching ${smooth ? 'generator' : 'edge'} of the development.`, tr));
    }
  }
  /* outline */
  const outline = dev.edges.filter(e => e.kind === 'out').map(e => H.L(place(e.a), place(e.b), 'final', { g: 'ol', fast: true }));
  const folds = dev.edges.filter(e => e.kind === 'fold').map(e => H.L(place(e.a), place(e.b), 'stage', { g: 'fd', fast: true }));
  const secPts = sec ? [...secNames(cut, full).entries()].map(([i, t]) => { const fc = dev.faces.find(f => f.v.includes(i)); if (!fc) return null; const q = place(fc.pts[fc.v.indexOf(i)]); return [H.D(q, { r: 2, c: 'acc' }), H.T(q, t, 'ne', { size: 10, c: 'acc', off: 6 })]; }) : [];
  if (sec && !isPyr) {
    /* horizontal projectors from the cut points in FV */
    const lab = secNames(cut, full);
    const hp = cut.sec.filter(i => lab.has(i)).map(i => { const a = vP('F', cut.V[i]); const fc = dev.faces.find(f => f.v.includes(i)); const q = fc ? place(fc.pts[fc.v.indexOf(i)]) : a; return H.L(a, [Math.max(q[0], x0) + 2, a[1]], 'proj', { g: 'hp', fast: true }); });
    steps2.push(H.step('Carry the cut points across', `Each lateral ${smooth ? 'generator' : 'edge'} is vertical, so its true length is in the front view. Draw horizontals from the cut points in the front view to the matching ${smooth ? 'generators' : 'edges'} of the development.`, [hp, secPts]));
  } else if (sec) steps2.push(H.step('Mark the cut points', 'Mark the transferred points on their edges in the development.', secPts));
  steps2.push(H.step(sec ? 'Join the points and darken' : 'Darken the development', sec ? `Join the cut points ${smooth ? 'with a smooth curve' : 'with straight lines (each lies on one flat face)'} and darken the outline of the part that is kept. Fold lines stay thin.` : 'Darken the outline. The fold lines between the faces stay as thin lines.', [folds, outline]));
  const allSteps = steps.concat(steps2);
  /* area of developed surface */
  let area = 0; dev.faces.forEach(f => { let s = 0; for (let i = 0; i < f.pts.length; i++) { const a = f.pts[i], b = f.pts[(i + 1) % f.pts.length]; s += a[0] * b[1] - a[1] * b[0]; } area += Math.abs(s) / 2; });
  const res = [['Lateral surface area', f1(area) + ' mm²']];
  if (isPyr && smooth) res.unshift(['Sector angle', f1(360 * full.R / Vv.len(Vv.sub(full.V[n], full.V[0]))) + '°']);
  if (!isPyr && smooth) res.unshift(['Stretch-out length πD', f1(Math.PI * full.d) + ' mm']);
  return { steps: allSteps, res, model3d: { kind: 'mesh', mesh: cut } };
}

/* ---------- shortest path on a cone (the ant problem) ---------- */
function antPath(sp) {
  const full = solidStages({ solid: sp.solid, rest: 'HP', orient: 'cornerR', gap: 15 }).final;
  const base = solidStages({ solid: sp.solid, rest: 'HP', orient: 'cornerR', gap: 15 });
  const steps = base.steps.slice();
  const n = full.n, L = Vv.len(Vv.sub(full.V[n], full.V[0])), R = full.R, th = 360 * R / L;
  if (th >= 180) return { steps, warn: 'The sector angle is 180° or more, so the shortest path would pass through the apex. Use a taller cone.' };
  const dev = GE.develop(full, full, 0);
  const apex2 = dev.frames[0].map(full.V[n]), P0 = dev.frames[0].map(full.V[0]), P1 = dev.frames[n - 1].map(full.V[0]);
  const x0 = GE.bbox(full).hi[0] + 40, Ox = x0 + L, Oy = full.H;
  const mA = dev.frames[n / 2].map(full.V[n / 2]); const mid = Math.atan2(mA[1] - apex2[1], mA[0] - apex2[0]), rot = -Math.PI / 2 - mid, co = Math.cos(rot), s = Math.sin(rot);
  const place = q => { const x = q[0] - apex2[0], y = q[1] - apex2[1]; return [Ox + x * co - y * s, Oy + x * s + y * co]; };
  const O = [Ox, Oy], A = place(P0), B = place(P1);
  const gens = []; for (let j = 0; j <= n; j += 4) { const k = j % n; const q = j < n ? place(dev.frames[j].map(full.V[k])) : B; gens.push({ k, q, nm: String(j / 4 % 12 + 1) }); }
  steps.push(H.step('Draw the development', `Slant height l = ${f1(L)} mm (the extreme generator in the front view). Sector angle = 360 × r / l = 360 × ${f1(R)} / ${f1(L)} = ${f1(th)}°. Cut the surface along the generator through the starting point, so the start appears at both ends of the arc.`, [H.D(O), H.T(O, 'O', 'n'), H.A(O, L, H.angOf(O, A), H.angOf(O, B) + (H.angOf(O, B) < H.angOf(O, A) ? 360 : 0), 'final'), H.L(O, A, 'final'), H.L(O, B, 'final'), gens.map(g => [H.L(O, g.q, 'cons', { g: 'gx', fast: true }), H.T(g.q, g.nm, H.angOf(O, g.q), { size: 11 })]), H.ANG(O, Math.min(H.angOf(O, A), H.angOf(O, B)), Math.max(H.angOf(O, A), H.angOf(O, B)), f1(th) + '°', { r: 30 })]));
  steps.push(H.step('The shortest path is a straight line', `On the flat development the shortest route between the two copies of the starting point is the straight line joining them. Draw it and mark where it crosses each generator.`, [H.L(A, B, 'path'), gens.slice(1, -1).map(g => { const X = H.ix(A, B, O, g.q); return X ? H.D(X, { r: 2.2, c: 'bad' }) : null; })]));
  /* map back */
  const apF = vP('F', full.V[n]), extF = vP('F', full.V[0]);
  const back = [], pts3 = [];
  for (let j = 0; j < n; j++) { const q = j ? place(dev.frames[j].map(full.V[j])) : A; const X = j ? H.ix(A, B, O, q) : A; const r = X ? H.dist(O, X) : L; const P = Vv.lerp(full.V[n], full.V[j], r / L); pts3.push(P); }
  pts3.push(pts3[0]);
  const tr = [];
  for (let j = 4; j < n; j += 4) { const P = pts3[j], r = Vv.len(Vv.sub(P, full.V[n])); const onTL = H.lerp(apF, extF, r / L); const f = vP('F', P); tr.push(H.L(onTL, [f[0] + (f[0] > onTL[0] ? 2 : -2), onTL[1]], 'cons', { g: 'tr', fast: true }), H.D(f, { r: 2, c: 'bad' })); }
  steps.push(H.step('Transfer the points to the front view', `Measure each crossing point's distance from O and mark it from o' along the true-length generator o'1'. Draw a horizontal from there to the matching generator in the front view.`, tr));
  const fvPath = [], tvPath = [];
  const solids = [GE.convexOf(full)];
  pts3.forEach(P => { fvPath.push(vP('F', P)); tvPath.push(vP('T', P)); });
  const visF = GE.visiblePieces(pts3, [0, 1, 0], solids, .6), allF = [pts3];
  steps.push(H.step('Project to the top view and join', `Project the front-view points down onto the same generators in the top view. Join the points with smooth curves. In the front view the part of the path on the back of the cone is hidden.`, [tvPath.map((q, j) => j % 4 === 0 && j < n ? H.L(fvPath[j], q, 'proj', { g: 'pp', fast: true }) : null), H.P(fvPath, 'hidden'), visF.map(pc => H.P(pc.map(P => vP('F', P)), 'path')), H.P(tvPath, 'path')]));
  return { steps, res: [['Slant height', mm(L)], ['Sector angle', deg(th)], ['Shortest path', mm(H.dist(A, B))]], model3d: { kind: 'mesh', mesh: full, path: pts3 } };
}

Object.assign(window.EGB, { solidStages, section, development, antPath, solidName, viewPrims, labels });
})();
