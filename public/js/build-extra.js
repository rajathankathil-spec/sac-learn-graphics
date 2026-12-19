/* SAC LEARN · Engineering Graphics — constructions from the college manual: polygons, conics, cycloidal curves, scales, planes, multi-view drawings */
(() => {
const { H } = window.EGB, D2R = Math.PI / 180, R2D = 180 / Math.PI, TAU = 2 * Math.PI;
const { f1 } = H;
const LET = 'abcdefghijklmnop';
const XB = {};

/* ============ 1. Geometrical constructions ============ */
XB.divideLine = p => {
  const L = p.L, n = p.n, ang = 35, A = [0, 0], B = [L, 0], u = H.pol(1, ang), seg = L / n * 0.9, steps = [];
  steps.push(H.step('Draw the line AB', `Draw AB = ${L} mm. We will divide it into ${n} equal parts without measuring ${f1(L / n)} mm.`, [H.L(A, B, 'final'), H.T(A, 'A', 'sw'), H.T(B, 'B', 'se')]));
  const C = H.add(A, H.mul(u, seg * n));
  steps.push(H.step('Draw a line AC at any angle', 'Any convenient angle works. A line about 30° to 40° is easy to handle with a set square.', [H.L(A, C, 'stage'), H.T(C, 'C', 'ne')]));
  const pts = []; for (let i = 1; i <= n; i++) pts.push(H.add(A, H.mul(u, seg * i)));
  steps.push(H.step(`Step off ${n} equal parts on AC`, `Set the compass or divider to any length, and mark ${n} equal parts along AC from A: 1, 2, 3 … ${n}.`, pts.flatMap((q, i) => [H.cut(i ? pts[i - 1] : A, q, 'arc', 6), H.D(q), H.T(q, String(i + 1), 'nw')])));
  steps.push(H.step(`Join ${n} to B`, `Join the last division point ${n} to B. This is the line the others will be made parallel to.`, [H.L(pts[n - 1], B, 'cons')]));
  const ps = []; for (let i = 0; i < n - 1; i++) { const q = H.lerp(A, B, (i + 1) / n); ps.push(q); }
  steps.push(H.step('Draw parallels', `Through ${n - 1}, ${n - 2} … 1 draw lines parallel to ${n}B with a set square and straight edge. They cut AB into ${n} equal parts, because the triangles are similar.`, [...ps.map((q, i) => H.L(pts[i], q, 'cons')), ...ps.map(q => H.D(q, { c: 'acc' }))]));
  steps.push(H.step('Result', `Each part is ${f1(L / n)} mm.`, [H.L(A, B, 'tl')]));
  return { steps, res: [['Number of parts', String(n)], ['Each part', f1(L / n) + ' mm']] };
};

XB.polygonSide = p => {
  const n = p.n, s = p.s, A = [0, 0], B = [s, 0], P = [2 * s, 0], steps = [];
  const names = { 3: 'triangle', 4: 'square', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon' };
  steps.push(H.step('Draw the side AB', `Draw AB = ${s} mm. Extend it to P so that BP = AB (cut with the compass from B).`, [H.L(A, B, 'final'), H.L(B, P, 'cons'), H.cut(B, P, 'arc', 8), H.T(A, 'A', 'sw'), H.T(B, 'B', 'sw'), H.T(P, 'P', 'se')]));
  const sc = (k) => H.add(B, H.pol(s, k * 180 / n));
  steps.push(H.step('Semicircle on AP', `With centre B and radius AB draw a semicircle on AP.`, [H.A(B, s, 0, 180, 'arc')]));
  const dv = []; for (let k = 1; k < n; k++) dv.push(sc(k));
  steps.push(H.step(`Divide it into ${n} equal parts`, `Divide the semicircle into ${n} equal parts, each ${f1(180 / n)}° (use a protractor, or trial with the dividers). Number the points 1, 2 … from P.`, [...dv.map((q, i) => [H.D(q), H.T(q, String(i + 1), 'n')])]));
  const C = sc(2);
  steps.push(H.step('Join B to the second division', `Whatever the number of sides, B is joined to the second division point. BC is the next side of the polygon, and BC = AB because 2 lies on the semicircle.`, [H.L(B, C, 'final'), H.T(C, 'C', 'nw')]));
  const mid = H.lerp(A, B, .5), mid2 = H.lerp(B, C, .5);
  const O = H.ix(mid, [mid[0], 10], mid2, H.add(mid2, [-(C[1] - B[1]), C[0] - B[0]]));
  const R = H.dist(O, B);
  steps.push(H.step('Perpendicular bisectors of AB and BC', 'Draw the perpendicular bisector of AB and the perpendicular bisector of BC. They meet at O, the centre of the circle through all the vertices.', [H.L([mid[0], -R * .3 - 6], [mid[0], O[1] + 8], 'cons'), H.L(H.add(mid2, H.mul(H.sub(O, mid2), -.25)), H.add(O, H.mul(H.sub(O, mid2), .4)), 'cons'), H.D(O, { c: 'acc' }), H.T(O, 'O', 'ne')]));
  steps.push(H.step('Circumscribing circle', 'With O as centre and radius OB, draw the circle. A, B, C all lie on it.', [H.A(O, R, 0, 360, 'locus')]));
  const verts = [A, B]; let dir = 0, cur = B;
  for (let k = 2; k < n; k++) { dir += 360 / n; cur = H.add(cur, H.pol(s, dir)); verts.push(cur); }
  const step = [];
  for (let k = 2; k < n; k++) { step.push(H.cut(verts[k - 1], verts[k], 'arc', 8)); step.push(H.D(verts[k])); }
  steps.push(H.step('Step off the remaining sides', `With the compass set to AB, step off the remaining vertices on the circle from C.`, step));
  steps.push(H.step(`Join the vertices`, `Join the points in order to get the regular ${names[n] || n + '-sided polygon'}. Darken it.`, [H.P(verts, 'final', { close: true }), ...verts.map((q, i) => H.T(q, String.fromCharCode(65 + i), i < 2 ? 'sw' : 'ne'))]));
  return { steps, res: [['Sides', String(n)], ['Interior angle', f1(180 - 360 / n) + '°'], ['Circumradius', f1(R) + ' mm']] };
};

/* ============ 2. Conic sections by the eccentricity method ============ */
XB.conic = p => {
  const d = p.d, e = p.en / p.ed, xv = d / (1 + e), F = [d, 0], steps = [];
  const kind = Math.abs(e - 1) < 1e-9 ? 'parabola' : e < 1 ? 'ellipse' : 'hyperbola', K = kind[0].toUpperCase() + kind.slice(1);
  const yAt = x => { const v = (e * x) ** 2 - (x - d) ** 2; return v > 0 ? Math.sqrt(v) : (v > -1e-9 ? 0 : null); };
  const x2 = kind === 'ellipse' ? d / (1 - e) : null;
  let xs;
  if (kind === 'ellipse') xs = [.05, .13, .25, .4, .56, .72, .86, .95].map(t => xv + (x2 - xv) * t);
  else if (kind === 'parabola') xs = [.12, .3, .55, .85, 1.2, 1.65].map(t => xv + d * t);
  else xs = [.1, .3, .6, 1, 1.5, 2.1].map(t => xv + d * t * 0.9);
  const ymaxP = Math.max(...xs.map(x => yAt(x) || 0)), ymax = Math.max(ymaxP * 1.12, 30), xend = xs.at(-1) + (kind === 'ellipse' ? 6 : 8);
  const steps0 = [];
  steps.push(H.step('Directrix and axis', `Draw the directrix as a vertical line and the axis perpendicular to it, meeting at A. The focus F is ${d} mm from the directrix, on the axis. Eccentricity e = ${p.en}/${p.ed} = ${f1(e * 100) / 100}, so this curve is ${/^[aeiou]/.test(kind) ? 'an' : 'a'} ${kind}.`, [H.L([0, -ymax], [0, ymax], 'final'), H.L([-12, 0], [xend, 0], 'axis'), H.T([0, ymax], 'directrix', 'e'), H.D([0, 0]), H.T([0, 0], 'A', 'sw'), H.D(F, { c: 'acc' }), H.T(F, 'F', 'sw'), H.DIM([0, 0], F, -9, String(d))]));
  steps.push(H.step('Vertex V', `The vertex lies on the axis so that VF : VA = e = ${p.en} : ${p.ed}. Divide AF into ${p.en + p.ed} equal parts and take V at ${p.ed} parts from A. So AV = AF/(1 + e) = ${f1(xv)} mm.`, [H.D([xv, 0], { c: 'acc' }), H.T([xv, 0], 'V', 'sw'), H.L([0, 0], [xv, 0], 'tl')]));
  const VE = d * e / (1 + e), E = [xv, VE];
  steps.push(H.step('The eccentricity line AE', `At V draw VE perpendicular to the axis with VE = VF = ${f1(VE)} mm. Join A to E and extend it. The slope of AE is VE/VA = e, so at any distance x from the directrix this line is e·x high.`, [H.L([xv, 0], E, 'cons'), H.D(E), H.T(E, 'E', 'nw'), H.L([0, 0], [xend, e * xend], 'stage')]));
  const pts = [];
  xs.forEach((x, i) => {
    const y = yAt(x); if (y === null) return; const P1 = [x, y], P2 = [x, -y];
    pts.push([P1, P2]);
    steps.push(H.step(`Point ${i + 1}`, `Mark point ${i + 1} on the axis (points need not be equally spaced). Draw a perpendicular through it to meet AE at ${i + 1}'. With F as centre and radius ${i + 1}–${i + 1}' draw arcs to cut the perpendicular at P${i + 1} and P${i + 1}'.`, [H.L([x, -Math.max(y, 6) - 6], [x, e * x + 2], 'proj'), H.D([x, 0]), H.T([x, 0], String(i + 1), 'sw'), H.D([x, e * x]), H.T([x, e * x], (i + 1) + "'", 'nw'), H.A(F, e * x, -Math.atan2(y, x - d) * R2D, Math.atan2(y, x - d) * R2D, 'arc'), H.D(P1, { c: 'acc' }), H.D(P2, { c: 'acc' }), H.T(P1, 'P' + (i + 1), 'ne')]));
  });
  /* exact curve */
  const up = [], lo = [];
  if (kind === 'ellipse') { for (let k = 0; k <= 80; k++) { const t = k / 80, x = xv + (x2 - xv) * (1 - Math.cos(Math.PI * t)) / 2, y = yAt(x) || 0; up.push([x, y]); lo.push([x, -y]); } }
  else { const xm = xs.at(-1) + 6; for (let k = 0; k <= 80; k++) { const t = k / 80, x = xv + (xm - xv) * t * t, y = yAt(x) || 0; up.push([x, y]); lo.push([x, -y]); } }
  const curve = [...lo.slice().reverse(), ...up.slice(1)];
  steps.push(H.step(`Draw the ${kind}`, kind === 'ellipse' ? 'Join the points with a smooth curve using a French curve. The ellipse is a closed curve with two foci and two directrices. It meets the axis again at the second vertex.' : `Join the points with a smooth curve, starting from V and passing through every point. ${kind === 'parabola' ? 'The parabola is open: it never closes, and its arms keep spreading.' : ''}`, [H.P(curve, 'final'), H.D([xv, 0], { c: 'acc' })]));
  if (kind === 'hyperbola') {
    const u0 = d / (e - 1), us = [1, 1.18, 1.5, 2, 2.7].map(t => u0 * t), prim = [];
    const yl = u => Math.sqrt((e * u) ** 2 - (u + d) ** 2);
    const cu = [], cl = []; for (let k = 0; k <= 60; k++) { const u = u0 + (u0 * 1.9) * (k / 60) ** 2, y = Math.sqrt(Math.max(0, (e * u) ** 2 - (u + d) ** 2)); cu.push([-u, y]); cl.push([-u, -y]); }
    us.forEach((u, i) => { const y = yl(u); prim.push(H.L([-u, -y - 4], [-u, y + 4], 'proj'), H.A(F, e * u, 180 - Math.atan2(y, u + d) * R2D, 180 + Math.atan2(y, u + d) * R2D, 'arc'), H.D([-u, y], { c: 'acc' }), H.D([-u, -y], { c: 'acc' })); });
    steps.push(H.step('The second branch', `A hyperbola has two parts. Extend AE to the left of the directrix and repeat the same construction there. The left vertex is ${f1(u0)} mm to the left of the directrix.`, [H.L([0, 0], [-us.at(-1), -e * us.at(-1)], 'stage'), prim, H.P([...cl.slice().reverse(), ...cu.slice(1)], 'final')]));
  }
  if (p.m) {
    const m = p.m, y = yAt(m);
    if (y !== null && y > 0 && (kind !== 'ellipse' || m <= x2)) {
      const M = [m, y], fm = H.sub(M, F), perp = [-fm[1], fm[0]], t = -F[0] / perp[0], T = H.add(F, H.mul(perp, t));
      const tdir = H.sub(M, T), tl = H.len(tdir), tu = H.mul(tdir, 1 / tl), nu = [-tu[1], tu[0]];
      steps.push(H.step('Join M to the focus', `To draw a tangent and normal, mark the point M which is ${m} mm from the directrix and join it to the focus F.`, [H.D(M, { c: 'acc' }), H.T(M, 'M', 'ne'), H.L(M, F, 'cons'), H.DIM([0, y + 14], [m, y + 14], 0, String(m))]));
      steps.push(H.step('Tangent', 'At F draw a line perpendicular to MF to meet the directrix at T. The line TM, extended, is the tangent to the curve.', [H.L(F, T, 'cons'), H.D(T), H.T(T, 'T', 'nw'), H.L(T, H.add(M, H.mul(tu, 30)), 'tl')]));
      steps.push(H.step('Normal', 'The normal is the line through M perpendicular to the tangent.', [H.L(H.add(M, H.mul(nu, 38)), H.add(M, H.mul(nu, -38)), 'trace'), H.T(H.add(M, H.mul(nu, 38)), 'N', 'e')]));
    }
  }
  return { steps, res: [['Eccentricity', `${p.en}/${p.ed}`], ['Curve', K], ['Vertex from directrix', f1(xv) + ' mm']], warn: null };
};

/* ============ 3. Cycloidal curves ============ */
XB.cycloid = p => {
  const r = p.r, L = TAU * r, steps = [], N = 12, hm = Math.min(p.hm ?? 0, 2 * r - 1);
  const x0 = -r - 4, x1 = L + r + 4, Q = k => [k * L / N, r], cp = k => H.add([0, r], H.pol(r, -90 - 30 * k));
  const Pk = k => { const t = k * 30 * D2R; return [k * L / N - r * Math.sin(t), r * (1 - Math.cos(t))]; };
  steps.push(H.step('Generating circle and directing line', `Draw the generating circle of radius ${r} mm touching the directing line at P. P is the generating point.`, [H.L([x0, 0], [x1, 0], 'xy'), H.A([0, r], r, 0, 360, 'final'), H.D([0, 0], { c: 'acc' }), H.T([0, 0], 'P', 'sw'), H.D([0, r])]));
  steps.push(H.step('Unroll the circumference', `Draw PA along the directing line, equal to the circumference 2πr = ${f1(L)} mm. (Use 2πr or divide: 3 diameters plus 1/7 of a diameter is a good approximation.)`, [H.L([0, 0], [L, 0], 'tl'), H.D([L, 0], { c: 'acc' }), H.T([L, 0], 'A', 'se')]));
  const d1 = [], d2 = [];
  for (let k = 1; k <= N; k++) { d1.push(H.D([k * L / N, 0]), H.T([k * L / N, 0], k + "'", 's')); if (k < N) d2.push(H.D(cp(k)), H.T(cp(k), String(k), k < 6 ? 'w' : 'e')); }
  steps.push(H.step('Divide into 12 equal parts', 'Divide the circle and the line PA into the same number of equal parts, 12 here. The arc between two circle divisions equals the length between two divisions on PA.', [d1, d2]));
  steps.push(H.step('Locus of the centre', 'Draw a line through the centre parallel to PA. It is the locus of the centre of the generating circle. Draw perpendiculars at 1′, 2′ … to meet it at the centres Q₁, Q₂ …', [H.L([0, r], [L, r], 'locus'), ...Array.from({ length: N }, (_, i) => [H.L([(i + 1) * L / N, 0], [(i + 1) * L / N, r], 'proj'), H.D(Q(i + 1)), H.T(Q(i + 1), 'Q' + (i + 1), 'n', { size: 9 })])]));
  const dots = [H.D([0, 0], { c: 'acc' })];
  for (let k = 1; k < N; k++) {
    const pk = Pk(k), c = cp(k);
    dots.push(H.D(pk, { c: 'acc' }));
    steps.push(H.step(`Position ${k}`, `Through ${k} draw a line parallel to PA. With centre Q${k} and radius ${r} mm cut it at P${k}. P${k} is where the generating point is when the circle has rolled to Q${k}.`, [H.L(c, pk, 'cons'), H.cut(Q(k), pk, 'arc', 12), H.D(pk, { c: 'acc' }), H.T(pk, 'P' + k, pk[1] > r ? 'n' : 's', { size: 10 })]));
  }
  const pts = []; for (let i = 0; i <= 120; i++) { const t = i / 120 * TAU; pts.push([r * (t - Math.sin(t)), r * (1 - Math.cos(t))]); }
  steps.push(H.step('Draw the cycloid', 'Join P, P1, P2 … P11, A with a smooth curve. The curve has a cusp at P and at A, and its highest point is 2r above the line.', [H.P(pts, 'final')]));
  if (hm > 0.5) {
    const t = Math.acos(1 - hm / r), M = [r * (t - Math.sin(t)), r * (1 - Math.cos(t))], C = [r * t, r], N1 = [r * t, 0], dir = H.sub(N1, M), du = H.mul(dir, 1 / H.len(dir)), tu = [-du[1], du[0]];
    steps.push(H.step('Mark M', `Mark the point M on the curve at ${f1(hm)} mm above the directing line.`, [H.L([-6, hm], [M[0] + 8, hm], 'cons'), H.D(M, { c: 'acc' }), H.T(M, 'M', 'nw')]));
    steps.push(H.step('Find the centre position', `With M as centre and radius r = ${r} mm, cut the centre line at C. C is the centre of the generating circle when the generating point is at M.`, [H.cut(M, C, 'arc', 14), H.D(C), H.T(C, 'C', 'n'), H.A(C, r, 0, 360, 'cons')]));
    steps.push(H.step('Normal', 'Drop a perpendicular from C to the directing line to get N₁, the point of contact. Join N₁M and extend it: this is the normal, because the circle is turning about N₁ at that instant.', [H.L(C, N1, 'cons'), H.D(N1), H.T(N1, 'N₁', 's'), H.L(H.add(N1, H.mul(du, -8)), H.add(M, H.mul(du, -26)), 'trace')]));
    steps.push(H.step('Tangent', 'Through M draw a line perpendicular to the normal. This is the tangent.', [H.L(H.add(M, H.mul(tu, 36)), H.add(M, H.mul(tu, -36)), 'tl')]));
  }
  return { steps, res: [['Rolling circle radius', r + ' mm'], ['Length of one arch', f1(L) + ' mm'], ['Height of the arch', f1(2 * r) + ' mm']] };
};

/* epicycloid and hypocycloid. Directing circle centre at the origin, generating point P starts at (R, 0). */
XB.roulette = (p, kind) => {
  const r = p.r, R = p.R, epi = kind === 'epi', steps = [], N = 12, th = 360 * r / R, name = epi ? 'epicycloid' : 'hypocycloid';
  const cr = epi ? R + r : R - r, C0 = [cr, 0];
  if (!epi && r >= R) return { steps: [H.step('Check the radii', 'The rolling circle must be smaller than the directing circle.', [])], res: [] };
  const phi = k => k * th / N;
  const Cc = k => H.pol(cr, phi(k)), pdl = t => epi ? [(R + r) * Math.cos(t) - r * Math.cos((R + r) / r * t), (R + r) * Math.sin(t) - r * Math.sin((R + r) / r * t)] : [(R - r) * Math.cos(t) + r * Math.cos((R - r) / r * t), (R - r) * Math.sin(t) - r * Math.sin((R - r) / r * t)];
  const Pk = k => pdl(phi(k) * D2R);
  const q = k => H.add(C0, H.pol(r, epi ? 180 + 30 * k : -30 * k));
  const base = H.A([0, 0], R, -10, th + 25, 'final');
  steps.push(H.step('Directing circle and generating circle', `Draw part of the directing circle of radius R = ${R} mm. The generating circle of radius r = ${r} mm touches it at P, ${epi ? 'outside' : 'inside'} the directing circle. P is the generating point.`, [H.A([0, 0], R, -15, th + 30, 'final'), H.A(C0, r, 0, 360, 'final'), H.D([R, 0], { c: 'acc' }), H.T([R, 0], 'P', epi ? 'sw' : 'se'), H.D([0, 0]), H.T([0, 0], "O'", 'sw'), H.D(C0)]));
  steps.push(H.step('Angle for one revolution', `Arc PA on the directing circle must equal the circumference of the generating circle. It subtends θ = 360° × r/R = 360 × ${r}/${R} = ${f1(th)}° at O′. Draw O′A at θ from O′P.`, [H.L([0, 0], H.pol(R + 16, th), 'tl'), H.A([0, 0], R + 8, 0, th, 'tl'), H.ANG([0, 0], 0, th, f1(th) + '°'), H.D(H.pol(R, th), { c: 'acc' }), H.T(H.pol(R, th), 'A', 'n')]));
  steps.push(H.step('Locus of the centre', `With centre O′ and radius ${f1(cr)} mm (the distance to the centre of the generating circle) draw an arc. This is the locus of the centre.`, [H.A([0, 0], cr, 0, th + 12, 'locus')]));
  const d1 = [], d2 = [];
  for (let k = 1; k <= N; k++) { d1.push(H.D(H.pol(R, phi(k)), { s: 3 }), H.T(H.pol(R, phi(k)), k + "'", 'n', { size: 9 })); if (k < N) d2.push(H.D(q(k)), H.T(q(k), String(k), epi ? 'e' : 'w', { size: 9 })); }
  steps.push(H.step('Divide equally', `Divide the arc PA into 12 equal parts (1′, 2′ …) and the generating circle into 12 equal parts (1, 2 …). ${epi ? '' : 'The points on the rolling circle go clockwise because it rolls anticlockwise. '}Join O′ to each division of PA and extend to cut the centre locus at C₁, C₂ …`, [d1, d2, ...Array.from({ length: N }, (_, i) => [H.L([0, 0], H.pol(cr + 3, phi(i + 1)), 'proj'), H.D(Cc(i + 1)), H.T(Cc(i + 1), 'C' + (i + 1), 'ne', { size: 9 })])]));
  for (let k = 1; k < N; k++) {
    const pt = Pk(k), rho = H.len(q(k)), a0 = H.angOf([0, 0], q(k)), a1 = H.angOf([0, 0], pt);
    steps.push(H.step(`Position ${k}`, `With O′ as centre draw an arc through ${k} on the generating circle. With centre C${k} and radius ${r} mm cut this arc at P${k}.`, [H.A([0, 0], rho, Math.min(a0, a1) - 2, Math.max(a0, a1) + 2, 'cons'), H.cut(Cc(k), pt, 'arc', 14), H.D(pt, { c: 'acc' }), H.T(pt, 'P' + k, 'n', { size: 10 })]));
  }
  const pts = []; for (let i = 0; i <= 140; i++) pts.push(pdl(i / 140 * th * D2R));
  steps.push(H.step(`Draw the ${name}`, 'Join P, P1, P2 … P11 and A with a smooth curve.', [H.P(pts, 'final'), H.D(pts[0], { c: 'acc' })]));
  if (p.m) {
    let best = 0, bd = 1e9; for (let i = 0; i <= 600; i++) { const t = i / 600 * th * D2R, dd = Math.abs(H.len(pdl(t)) - p.m); if (dd < bd) { bd = dd; best = t; } }
    const M = pdl(best), Cm = H.pol(cr, best * R2D), Nn = H.pol(R, best * R2D), dir = H.sub(Nn, M), du = H.mul(dir, 1 / H.len(dir)), tu = [-du[1], du[0]];
    steps.push(H.step('Mark M', `Mark M on the curve at ${p.m} mm from O′. Draw an arc with O′ as centre through M.`, [H.A([0, 0], H.len(M), best * R2D - 6, best * R2D + 6, 'cons'), H.D(M, { c: 'acc' }), H.T(M, 'M', 'ne')]));
    steps.push(H.step('Centre and point of contact', `With M as centre and radius r = ${r} mm cut the locus of the centre at C. Join O′C and extend it to meet the directing circle at N.`, [H.cut(M, Cm, 'arc', 12), H.D(Cm), H.T(Cm, 'C', 'ne'), H.L([0, 0], H.pol(R + 4, best * R2D), 'cons'), H.D(Nn), H.T(Nn, 'N', 'se')]));
    steps.push(H.step('Normal and tangent', 'Join NM and extend it: this is the normal, since the generating circle is turning about its point of contact N. The tangent is the perpendicular to it at M.', [H.L(H.add(Nn, H.mul(du, -6)), H.add(M, H.mul(du, -(epi ? 24 : -24))), 'trace'), H.L(H.add(M, H.mul(tu, 38)), H.add(M, H.mul(tu, -38)), 'tl')]));
  }
  return { steps, res: [['Rolling circle radius', r + ' mm'], ['Directing circle radius', R + ' mm'], ['Angle θ', f1(th) + '°'], ['Curve', epi ? 'Epicycloid' : 'Hypocycloid']] };
};

/* ============ 4. Scales ============ */
const num = v => String(Math.round(v * 1000) / 1000);
/* plain scale: den = 1:den, big = real length in mm of one main division, max main divisions.
   unit / sub are the names of a main division and a tenth of it; mark = a main + b subs; subMul scales the numbers written on the left part */
XB.plain = p => {
  const L = p.big / p.den, n = p.max, len = L * n, steps = [], h = 6, unit = p.unit, sub = p.sub, bigV = p.bigV || 1, subMul = p.subMul || 1;
  const a = p.a, b = p.b, mt = p.markText;
  steps.push(H.step('Representative fraction', `R.F. = 1/${f1(p.den)}. The scale length for a real length is R.F. × that length. One main division, ${unit}, is ${f1(p.big)} mm ÷ ${f1(p.den)} = ${f1(L)} mm on the paper.`, [H.X([0, h + 34], `R.F. = 1 : ${f1(p.den)}`, { al: 'left', c: 'fg', size: 13 }), H.X([0, h + 26], `1 main division (${unit}) = ${f1(L)} mm`, { al: 'left', size: 12 })]));
  steps.push(H.step('Length of the scale', `Length of the scale = ${n} × ${f1(L)} mm = ${f1(len)} mm. Draw a line of this length and a second line ${h} mm above it, with end verticals, to make a thin rectangle.`, [H.P([[0, 0], [len, 0], [len, h], [0, h]], 'final', { close: true }), H.DIM([0, 0], [len, 0], -10, f1(len) + ' mm')]));
  const mk = [], tk = []; for (let i = 0; i <= n; i++) { mk.push(H.L([i * L, 0], [i * L, h], 'final')); tk.push(H.X([i * L, -4], num(i * bigV), { size: 10 })); }
  steps.push(H.step(`Divide into ${n} equal parts`, `Divide the line into ${n} equal parts, each ${f1(L)} mm, and number them 0, ${num(bigV)}, ${num(2 * bigV)} … from the left. Each part is ${unit}.`, [mk, tk]));
  const ls = [], lt = []; for (let i = 0; i <= 10; i++) { ls.push(H.L([-i * L / 10, 0], [-i * L / 10, h], i % 5 ? 'cons' : 'final')); if (i % 5 === 0) lt.push(H.X([-i * L / 10, -4], num(i * subMul), { size: 9 })); }
  steps.push(H.step('Subdivide the first part', `Divide the first main division, to the left of 0, into 10 equal parts. Each is ${sub}, because ${unit} = 10 × ${sub}. Number them from 0 going left.`, [H.P([[0, 0], [-L, 0], [-L, h], [0, h]], 'final', { close: true }), ls, lt]));
  const xa = a * L, xb = -b * L / 10;
  steps.push(H.step(`Mark ${mt}`, `${mt} = ${a} × ${unit} + ${b} × ${sub}. Put a sharp point on the ${num(a * bigV)} mark to the right of 0 and the other point on the ${num(b * subMul)} mark to the left of 0. The distance between the two points is ${mt}.`, [H.D([xa, h / 2], { c: 'acc' }), H.D([xb, h / 2], { c: 'acc' }), H.L([xb, h + 2], [xa, h + 2], 'tl'), H.X([(xa + xb) / 2, h + 10], mt, { size: 11, c: 'acc' })]));
  return { steps, res: [['R.F.', '1/' + f1(p.den)], ['Scale length', f1(len) + ' mm'], ['Reading', mt]] };
};

/* diagonal scale: reads a main divisions, b tenths and c hundredths. names u1, u2, u3 */
XB.diagonal = p => {
  const L = p.big / p.den, n = p.max, s = L / 10, lh = 4, steps = [], len = n * L, [u1, u2, u3] = p.names, bigV = p.bigV || 1;
  const a = p.a, b = p.b, c = p.c, mt = p.markText;
  steps.push(H.step('R.F. and length', `R.F. = 1/${f1(p.den)}. One main division, ${u1}, is ${f1(p.big)} mm ÷ ${f1(p.den)} = ${f1(L)} mm on the paper. For ${n} main divisions the length is ${f1(len)} mm. The scale will read ${u1}, ${u2} and ${u3}.`, [H.X([0, 10 * lh + 26], `R.F. = 1 : ${f1(p.den)}`, { al: 'left', c: 'fg', size: 13 }), H.X([0, 10 * lh + 18], `${n} × ${f1(L)} = ${f1(len)} mm`, { al: 'left', size: 12 })]));
  steps.push(H.step('Draw the rectangle', `Draw a rectangle ${f1(len + L)} mm long (the extra division on the left is used for the subdivisions) and 10 × ${lh} mm = ${10 * lh} mm high.`, [H.P([[-L, 0], [len, 0], [len, 10 * lh], [-L, 10 * lh]], 'final', { close: true })]));
  const v = [], t = []; for (let i = 0; i <= n; i++) { v.push(H.L([i * L, 0], [i * L, 10 * lh], 'final')); t.push(H.X([i * L, -5], num(i * bigV), { size: 10 })); }
  steps.push(H.step('Main divisions', `Divide the length into ${n} equal parts of ${f1(L)} mm and number them. Each is ${u1}. The unit to the left of 0 is the extra part.`, [v, t]));
  const sv = [], st = []; for (let i = 1; i < 10; i++) sv.push(H.L([-i * s, 0], [-i * s, 10 * lh], 'cons')); for (let i = 0; i <= 10; i += 2) st.push(H.X([-i * s, -5], String(i), { size: 9, c: 'acc' }));
  steps.push(H.step('Divide the left unit into 10', `Divide the left unit into 10 equal parts of ${f1(s)} mm, each ${u2}. Number them 0 to 10 leftwards and draw verticals through them.`, [sv, st]));
  const hz = []; for (let j = 1; j < 10; j++) hz.push(H.L([-L, j * lh], [len, j * lh], 'cons'), H.X([len + 3, j * lh - 1.5], String(j), { size: 8, al: 'left' }));
  steps.push(H.step('Ten horizontal levels', `Divide the height into 10 equal parts and draw horizontal lines through them. Number the levels 1 to 9 from the bottom. Each level stands for ${u3}.`, [hz]));
  const dg = []; for (let i = 0; i < 10; i++) dg.push(H.L([-i * s, 0], [-(i + 1) * s, 10 * lh], 'stage'));
  steps.push(H.step('Draw the diagonals', 'Join the bottom of each division to the top of the next one to the left: 0 to the top 1, 1 to the top 2, and so on. By similar triangles, at level c a diagonal has moved c/10 of a subdivision to the left.', [dg]));
  const x2 = a * L, x1 = -b * s - c * s / 10, y = c * lh;
  steps.push(H.step(`Read ${mt}`, `${mt} = ${a} × ${u1} + ${b} × ${u2} + ${c} × ${u3}. Go to level ${c}. Put one point at the meeting of level ${c} with the vertical at the ${num(a * bigV)} mark. Put the other where level ${c} cuts the diagonal that starts at ${b} on the left. The distance between the points is ${mt}.`, [H.D([x2, y], { c: 'acc' }), H.D([x1, y], { c: 'acc' }), H.L([x1, y], [x2, y], 'tl'), H.X([(x1 + x2) / 2, 10 * lh + 6], mt, { size: 11, c: 'acc' })]));
  return { steps, res: [['R.F.', '1/' + f1(p.den)], ['Scale length', f1(len) + ' mm'], ['Reading', mt]] };
};

/* forward vernier: main scale with big divisions of 10 msd, 9 msd divided into 10 vsd */
XB.vernier = p => {
  const L = p.big / p.den, n = p.max, len = n * L, msd = L / 10, unit = p.unit || 'km', steps = [], bigV = p.bigV || 1, msv = bigV / 10, lc = msv / 10;
  const val = p.mark, cnt = Math.round(val / lc), c = (10 - cnt % 10) % 10, a = (cnt - 9 * c) / 10;
  steps.push(H.step('R.F. and length', `R.F. = 1/${f1(p.den)}. One main division of ${bigV} ${unit} is ${f1(p.big)} mm ÷ ${f1(p.den)} = ${f1(L)} mm. The scale is ${n} × ${f1(L)} = ${f1(len)} mm long.`, [H.X([0, 34], `R.F. = 1 : ${f1(p.den)}`, { al: 'left', c: 'fg', size: 13 }), H.X([0, 26], `${n * bigV} ${unit} = ${f1(len)} mm`, { al: 'left', size: 12 })]));
  const h = 8, big = [], tks = [];
  for (let i = 0; i <= n; i++) { big.push(H.L([i * L, 0], [i * L, h], 'final')); tks.push(H.X([i * L, -4], num(i * bigV), { size: 9 })); }
  steps.push(H.step('Main scale', `Draw the main scale ${f1(len)} mm long and divide it into ${n} equal parts of ${bigV} ${unit}. Divide the first part, left of 0, into 10 equal parts as in a plain scale. Each main scale division (msd) = ${num(msv)} ${unit}.`, [H.P([[0, 0], [len, 0], [len, h], [0, h]], 'final', { close: true }), big, tks, Array.from({ length: 10 }, (_, i) => H.L([-(i + 1) * msd, 0], [-(i + 1) * msd, h], i === 9 ? 'final' : 'cons')), H.L([-L, 0], [0, 0], 'final'), H.L([-L, h], [0, h], 'final')]));
  steps.push(H.step('Least count', `Least count = 1 msd − 1 vsd. For a forward vernier, 10 vernier divisions equal 9 main divisions, so 1 vsd = 9/10 msd = ${num(0.9 * msv)} ${unit}. LC = ${num(msv)} − ${num(0.9 * msv)} = ${num(lc)} ${unit}.`, []));
  /* enlarged view of the part around the reading: 8 mm per msd */
  const oy = -28, S = 8, pos = i => (i - (a - 2)) * S;
  const ticks = []; for (let i = a - 2; i <= a + 12; i++) { const x = pos(i); ticks.push(H.L([x, oy], [x, oy + 7], i % 10 === 0 ? 'final' : 'cons')); if (i >= a - 1 && i <= a + 11 && (i - a) % 2 === 0) ticks.push(H.X([x, oy + 11], num(i * msv), { size: 7 })); }
  steps.push(H.step('Enlarge the part to be read', `The divisions are small, so draw the part of the main scale being read enlarged. Here each msd is shown ${S} mm long.`, [H.L([pos(a - 2), oy], [pos(a + 12), oy], 'final'), ticks]));
  const vs = 0.9 * S, vt = [], vl = [];
  for (let k = 0; k <= 10; k++) { const x = pos(a) + k * vs; vt.push(H.L([x, oy], [x, oy - 7], 'final')); vl.push(H.X([x, oy - 13], String(k), { size: 7 })); }
  steps.push(H.step('Draw the vernier', `Take 9 msd = ${num(9 * msv)} ${unit} and divide it into 10 equal parts. Each vernier division (vsd) is 0.9 msd = ${num(0.9 * msv)} ${unit}. Number the divisions 0 to 10 from the zero of the vernier.`, [H.L([pos(a), oy], [pos(a) + 10 * vs, oy], 'final'), vt, vl]));
  const hit = pos(a) + c * vs;
  steps.push(H.step(`Mark ${num(val)} ${unit}`, `${num(val)} ${unit} = ${a} msd + ${c} vsd = ${num(a * msv)} + ${num(c * 0.9 * msv)}. Slide the vernier so its zero is at main division ${a}. The distance from the zero of the main scale to vernier division ${c} is the required length.`, [H.L([hit, oy + 9], [hit, oy - 15], 'tl'), H.D([pos(a), oy], { c: 'acc' }), H.X([hit, oy - 22], `${num(val)} ${unit}`, { size: 10, c: 'acc' })]));
  return { steps, res: [['R.F.', '1/' + f1(p.den)], ['Least count', num(lc) + ' ' + unit], ['Reading', `${num(val)} ${unit}`]] };
};

/* ============ 5. Projection of planes ============ */
const regular = (n, s) => { const v = []; let cur = [0, 0], dir = -90; for (let k = 0; k < n; k++) { v.push(cur); cur = H.add(cur, H.pol(s, dir)); dir += 360 / n; } return v; };
const shapePts = (shape, s, s2) => {
  if (shape === 'rect') return [[0, 0], [0, -s2], [s, -s2], [s, 0]];
  if (shape === 'circ') { const r = s / 2, v = []; for (let i = 0; i < 36; i++) v.push(H.add([r, -r], H.pol(r, 180 + i * 10))); return v; }
  return regular({ tri: 3, sq: 4, pent: 5, hex: 6 }[shape], s);
};
const SH = { tri: 'triangle', sq: 'square', pent: 'pentagon', hex: 'hexagon', rect: 'rectangle', circ: 'circle' };
const grp = (pts, suffix) => { const g = {}; pts.forEach((q, i) => { const k = Math.round(q[0] * 2) / 2 + ',' + Math.round(q[1] * 2) / 2; (g[k] = g[k] || { p: q, l: [] }).l.push(LET[i] + suffix); }); return Object.values(g).map(o => H.X([o.p[0] + 2, o.p[1] + 3], o.l.join(','), { al: 'left', size: 10, c: 'fg' })); };
const rot = (q, c, a) => H.add(c, H.pol(H.dist(q, c), H.angOf(c, q) + a));
const thin = (shape, i) => shape !== 'circ' || i % 3 === 0;
const labelsOf = (pts, sfx, shape) => shape === 'circ' ? [] : grp(pts.slice(0, 26), sfx);
const heightsOK = q => q;

/* surface inclined to HP and perpendicular to VP (edge in HP), with optional third stage */
XB.planeHP = p => {
  const { shape, s, s2, th, ph, d0 } = p, name = SH[shape], steps = [];
  const raw = shapePts(shape, s, s2), cth = Math.cos(th * D2R);
  let d0e = d0;
  if (ph < 89.5) { const a3 = 90 - ph, mx = Math.max(...raw.map(q => rot([q[0] * cth, q[1]], [0, 0], a3)[1])); d0e = Math.max(d0, Math.ceil((mx + 6) / 5) * 5); }
  const pts1 = raw.map(q => [q[0], q[1] - d0e]);
  const xmax = Math.max(...pts1.map(q => q[0])), c = Math.cos(th * D2R), sn = Math.sin(th * D2R), third = ph < 89.5;
  const X2 = xmax + 30, X3 = X2 + xmax + 34;
  const ext = third ? X3 + xmax + 12 : X2 + xmax + 12;
  steps.push(H.step('Reference line and the plane parallel to HP', `Because the surface will be tilted to HP about an edge, start with the plane parallel to HP. Then the top view is its true shape. Draw the ${name} with the resting edge perpendicular to xy (this orientation makes the tilt a simple rotation of a line), ${d0e} mm in front of VP.`, [H.xy(-14, ext), H.P(pts1, 'stage', { close: true }), labelsOf(pts1, '', shape)]));
  const fv1 = pts1.map(q => [q[0], 0]);
  steps.push(H.step('Front view: a line on xy', 'The plane is parallel to HP and its edge is in HP, so its front view is a line on xy, equal to the width of the plane. Project each point up with projectors.', [pts1.map(q => H.L(q, [q[0], 0], 'proj')), H.L([0, 0], [xmax, 0], 'stage'), grp(fv1.map((q, i) => q), "'").slice(0, 0), H.X([xmax / 2, 6], "a'b'c'…", { size: 9, c: 'mu' })]));
  const fv2 = pts1.map(q => [X2 + q[0] * c, q[0] * sn]);
  steps.push(H.step(`Tilt the front view to ${th}°`, `The edge ab is in HP and perpendicular to VP, so it is the pivot, shown as a point a′b′. Tilt the front view line about a′b′ so that it makes ${th}° with xy. Each point keeps its distance from a′b′ along the line.`, [H.L([X2, 0], [X2 + xmax * c, xmax * sn], 'tl'), H.A([X2, 0], xmax * .55, 0, th, 'arc'), H.ANG([X2, 0], 0, th, th + '°'), fv2.map((q, i) => H.D(q, { s: 3 }))]));
  const tv2 = pts1.map((q, i) => [fv2[i][0], q[1]]);
  steps.push(H.step('Second top view', 'Project every point of the tilted front view down. Draw horizontal lines from the corresponding points of the first top view. Where they meet are the points of the new top view. It is the plane as it looks from above, shorter in the x direction.', [fv2.map((q, i) => H.L(q, tv2[i], 'proj')), pts1.map((q, i) => H.L(q, tv2[i], 'proj')), H.P(tv2, third ? 'stage' : 'final', { close: true }), labelsOf(tv2, '', shape)]));
  if (!third) {
    steps.push(H.step('Final front view', `The front view is the tilted line. Darken it. The ${name} makes ${th}° with HP and is perpendicular to VP.`, [H.L([X2, 0], [X2 + xmax * c, xmax * sn], 'final'), H.P(tv2, 'final', { close: true })]));
    return { steps, res: [['Plane', name + ', side ' + s + ' mm'], ['θ with HP', th + '°'], ['Stage count', '2']], bounds: null };
  }
  const a = tv2[0], alpha = 90 - ph, tv3 = tv2.map(q => { const r = rot(q, a, alpha); return [r[0] - X2 + X3, r[1]]; });
  steps.push(H.step(`Rotate the top view so the edge makes ${ph}° with VP`, `The resting edge ab must make ${ph}° with VP, so in the top view it must make ${ph}° with xy. Redraw the top view turned about a until ab is at ${ph}° to xy. The shape and size do not change.`, [H.P(tv3, 'stage', { close: true }), H.L(tv3[0], tv3[1], 'tl'), H.L(tv3[0], [tv3[0][0] + 24, tv3[0][1]], 'cons'), H.ANG(tv3[0], -ph, 0, ph + '°'), labelsOf(tv3, '', shape)]));
  const fv3 = tv3.map((q, i) => [q[0], fv2[i][1]]);
  steps.push(H.step('Final front view', 'Project up from the final top view and across from the tilted front view. Heights do not change when the plane is turned about a vertical line. Join the intersections in order.', [tv3.map((q, i) => H.L(q, fv3[i], 'proj')), fv2.map((q, i) => H.L(q, fv3[i], 'proj')), H.P(fv3, 'final', { close: true }), labelsOf(fv3, "'", shape), H.P(tv3, 'final', { close: true })]));
  return { steps, res: [['Plane', name + ', side ' + s + ' mm'], ['θ with HP', th + '°'], ['φ of the edge with VP', ph + '°'], ['Stage count', '3']] };
};

/* surface perpendicular to HP and inclined to VP */
XB.planeVP = p => {
  const { shape, s, s2, ph, h0, d0, pivot } = p, name = SH[shape], steps = [];
  const raw = shapePts(shape, s, s2), vmin = Math.min(...raw.map(q => q[1])), umin = Math.min(...raw.map(q => q[0])), umax = Math.max(...raw.map(q => q[0]));
  const fv1 = raw.map(q => [q[0] - umin, q[1] - vmin + h0]), W = umax - umin, c = Math.cos(ph * D2R), sn = Math.sin(ph * D2R);
  const up = pivot === 'mid' ? W / 2 : 0, X2 = W + 40, ext = X2 + W + 14;
  steps.push(H.step('The plane parallel to VP', `Because the plane is perpendicular to HP and inclined to VP, start with it parallel to VP. Then the front view is its true shape. Draw the ${name} with its lowest point ${h0} mm above xy.`, [H.xy(-14, ext), H.P(fv1, 'stage', { close: true }), labelsOf(fv1, "'", shape)]));
  steps.push(H.step('Top view: a line parallel to xy', `The plane is parallel to VP, so its top view is a line parallel to xy, equal to its width and ${d0} mm in front of VP.`, [fv1.filter((_, i) => thin(shape, i)).map(q => H.L(q, [q[0], -d0], 'proj')), H.L([0, -d0], [W, -d0], 'stage'), d0 > 0 ? H.DIM([W + 4, 0], [W + 4, -d0], 8, String(d0)) : null]));
  const piv = [up, -d0], tv2 = [[X2 + (0 - up) * c, -d0 - (0 - up) * sn], [X2 + (W - up) * c, -d0 - (W - up) * sn]];
  const tvp = fv1.map(q => [X2 + (q[0] - up) * c, -d0 - (q[0] - up) * sn]);
  steps.push(H.step(`Turn the top view through ${ph}°`, `Redraw the top view line so that it makes ${ph}° with xy, turning it about ${pivot === 'mid' ? 'its middle point' : 'its left end'}. The plane stays perpendicular to HP, so the top view is still a line.`, [H.L(tvp.reduce((m, q) => q[0] < m[0] ? q : m), tvp.reduce((m, q) => q[0] > m[0] ? q : m), 'tl'), H.ANG([X2 + (pivot === 'mid' ? 0 : 0), -d0], -ph, 0, ph + '°'), H.L([X2 - 4, -d0], [X2 + 28, -d0], 'cons')]));
  const fv2 = fv1.map((q, i) => [tvp[i][0], q[1]]);
  steps.push(H.step('Final front view', 'Project up from the points of the turned top view and across from the points of the first front view. Heights stay the same. The intersections give the front view, which is narrower than the true shape.', [tvp.filter((_, i) => thin(shape, i)).map((q, j) => H.L(q, fv2[j * (shape === 'circ' ? 3 : 1)], 'proj')), fv1.filter((_, i) => thin(shape, i)).map((q, j) => H.L(q, fv2[j * (shape === 'circ' ? 3 : 1)], 'proj')), H.P(fv2, 'final', { close: true }), labelsOf(fv2, "'", shape), H.L(tvp.reduce((m, q) => q[0] < m[0] ? q : m), tvp.reduce((m, q) => q[0] > m[0] ? q : m), 'final')]));
  return { steps, res: [['Plane', name + (shape === 'circ' ? ', diameter ' : ', side ') + s + ' mm'], ['φ with VP', ph + '°'], ['Height of lowest point', h0 + ' mm']] };
};

/* plane parallel to HP (or VP): true shape in one view, a line in the other. Shows several side orientations. */
XB.planePar = p => {
  const { shape, s, angs, h, vp } = p, name = SH[shape], steps = [];
  const gap = 18, items = [];
  let x = 0; angs.forEach((ang, i) => {
    const raw = shapePts(shape, s, s), cx = raw.reduce((t, q) => t + q[0], 0) / raw.length, cy = raw.reduce((t, q) => t + q[1], 0) / raw.length;
    const pts = raw.map(q => rot([q[0] - cx, q[1] - cy], [0, 0], ang)); const w = Math.max(...pts.map(q => q[0])) - Math.min(...pts.map(q => q[0])), mid = x - Math.min(...pts.map(q => q[0]));
    items.push({ ang, pts: pts.map(q => [q[0] + mid, q[1]]), x0: x, w }); x += w + gap;
  });
  const tot = x - gap;
  steps.push(H.step('Reference line', vp ? 'The plane is parallel to VP, so the front view shows its true shape and the top view is a line parallel to xy.' : 'The plane is parallel to HP, so the top view shows its true shape and the front view is a line parallel to xy.', [H.xy(-14, tot + 14)]));
  items.forEach((it, i) => {
    const pts = it.pts, ys = pts.map(q => q[1]), cyv = vp ? h + (Math.max(...ys) - Math.min(...ys)) / 2 + 4 : -(h + (Math.max(...ys) - Math.min(...ys)) / 2 + 4);
    const t = pts.map(q => [q[0], q[1] + cyv]), lo = Math.min(...t.map(q => q[0])), hi = Math.max(...t.map(q => q[0]));
    const line = vp ? [[lo, -h], [hi, -h]] : [[lo, h], [hi, h]];
    const desc = it.ang === 0 ? 'with one side parallel to the other plane' : it.ang === 45 && shape === 'sq' ? 'with all sides equally inclined (the diagonals are parallel and perpendicular to the plane)' : `with one side inclined at ${it.ang}°`;
    steps.push(H.step(`${vp ? 'Front' : 'Top'} view, case ${String.fromCharCode(97 + i)}`, `Draw the true shape of the ${name} ${desc}. Then project down or up to get the line view at ${h} mm ${vp ? 'in front of VP' : 'above HP'}.`, [H.P(t, 'final', { close: true }), labelsOf(t, vp ? "'" : '', shape), t.map(q => H.L(q, [q[0], line[0][1]], 'proj')), H.L(line[0], line[1], 'final')]));
  });
  return { steps, res: [['Plane', name + ', side ' + s + ' mm'], ['Distance', h + ' mm'], ['Cases', String(angs.length)]] };
};

/* ============ 6. Three views of an object made of blocks ============ */
/* obj: {add:[[x0,x1,y0,y1,z0,z1],..], cut:[...]}  x to the right, y from the front (0) to the back, z up. First angle projection. */
XB.views = p => {
  const o = p.obj, ax = [[], [], []];
  [...o.add, ...o.cut].forEach(b => b.forEach((v, i) => ax[i >> 1].push(v)));
  const g = ax.map(a => [...new Set(a)].sort((m, n) => m - n)), nn = g.map(a => a.length - 1);
  const inBox = (b, c) => c[0] >= b[0] && c[0] <= b[1] && c[1] >= b[2] && c[1] <= b[3] && c[2] >= b[4] && c[2] <= b[5];
  const occ = (i, j, k) => { if (i < 0 || j < 0 || k < 0 || i >= nn[0] || j >= nn[1] || k >= nn[2]) return false; const c = [(g[0][i] + g[0][i + 1]) / 2, (g[1][j] + g[1][j + 1]) / 2, (g[2][k] + g[2][k + 1]) / 2]; return o.add.some(b => inBox(b, c)) && !o.cut.some(b => inBox(b, c)); };
  const X = g[0].at(-1) - g[0][0], Y = g[1].at(-1) - g[1][0], Z = g[2].at(-1) - g[2][0];
  /* edges along each axis: segment i along axis a at grid corner (u,v) of the other two */
  const segs = []; /* {a, p0:[x,y,z], p1} */
  const cell = (a, s, u, v) => { /* occupancy of the 4 cells around the edge; s = index along the axis, u,v = corner indices on the other axes */
    const idx = [0, 0, 0]; const o1 = (a + 1) % 3, o2 = (a + 2) % 3; const r = [];
    for (const du of [-1, 0]) for (const dv of [-1, 0]) { idx[a] = s; idx[o1] = u + du; idx[o2] = v + dv; r.push(occ(idx[0], idx[1], idx[2])); }
    return r; /* order: (-1,-1),(-1,0),(0,-1),(0,0) */
  };
  for (let a = 0; a < 3; a++) { const o1 = (a + 1) % 3, o2 = (a + 2) % 3; for (let s = 0; s < nn[a]; s++) for (let u = 0; u <= nn[o1]; u++) for (let v = 0; v <= nn[o2]; v++) {
    const c = cell(a, s, u, v), k = c.filter(Boolean).length; let feat = false;
    if (k === 1 || k === 3) feat = true; else if (k === 2 && ((c[0] && c[3]) || (c[1] && c[2]))) feat = true;
    if (feat) { const p0 = [0, 0, 0], p1 = [0, 0, 0]; p0[a] = g[a][s]; p1[a] = g[a][s + 1]; p0[o1] = p1[o1] = g[o1][u]; p0[o2] = p1[o2] = g[o2][v]; segs.push({ a, p0, p1, u, v, s, o1, o2, c }); }
  } }
  /* views: dir = direction of looking; map = projection to paper (before placing). hit(point, step) test occupancy in cells */
  const occAt = pt => { const f = (ax_, val) => { let lo = 0, hi = nn[ax_]; if (val < g[ax_][0] || val > g[ax_][nn[ax_]]) return -1; for (let i = 0; i < nn[ax_]; i++) if (val >= g[ax_][i] && val < g[ax_][i + 1]) return i; return -1; }; return occ(f(0, pt[0]), f(1, pt[1]), f(2, pt[2])); };
  const VIEWS = {
    fv: { to: q => [q[0], q[2]], back: [0, -1, 0] },     /* viewer in front, at small y */
    tv: { to: q => [q[0], -(Y - q[1])], back: [0, 0, 1] }, /* viewer above */
    sv: { to: q => [(Y - q[1]), q[2]], back: [-1, 0, 0] }, /* viewer on the left, drawn on the right of FV */
  };
  const eps = 0.01;
  const collect = vw => {
    const V = VIEWS[vw], list = [];
    segs.forEach(sg => {
      const mid = [0, 1, 2].map(i => (sg.p0[i] + sg.p1[i]) / 2), bk = V.back; let vis = false;
      /* the edge lies on cell corners; test the ray from the points just off the edge on both sides across the viewing axis */
      const ba = bk.findIndex(v => v !== 0), sgn = bk[ba];
      const offs = [0, 1, 2].filter(i => i !== sg.a && i !== ba);
      const tests = [];
      if (sg.a === ba) tests.push([0, 0]); else for (const e1 of [-1, 1]) tests.push([e1, 0]);
      tests.forEach(([e1]) => {
        const pt = mid.slice(); if (sg.a !== ba) { const other = offs[0]; pt[other] += e1 * eps; }
        /* walk from the edge towards the viewer in steps of a grid cell */
        let blocked = false; const cur = pt.slice();
        /* start just beyond the edge toward the viewer */
        cur[ba] += sgn * eps;
        const lim = g[ba][nn[ba]] - g[ba][0] + 2;
        const stepsN = g[ba].length;
        /* check each cell along the ray */
        const inter = g[ba].filter(v => (sgn > 0 ? v > mid[ba] + 1e-9 : v < mid[ba] - 1e-9));
        const cuts = [mid[ba] + sgn * eps, ...inter.map(v => v + sgn * eps)];
        for (const cv of cuts) { const q = pt.slice(); q[ba] = cv; if (cv < g[ba][0] || cv > g[ba][nn[ba]]) continue; if (occAt(q)) { blocked = true; break; } }
        if (!blocked) vis = true;
      });
      list.push({ a: V.to(sg.p0), b: V.to(sg.p1), vis });
    });
    /* merge: unique, hidden removed where visible coincides */
    const key = (a, b) => { const r = v => Math.round(v * 100) / 100; const pa = [r(a[0]), r(a[1])], pb = [r(b[0]), r(b[1])]; return (pa[0] < pb[0] || (pa[0] === pb[0] && pa[1] <= pb[1]) ? [pa, pb] : [pb, pa]).join('|'); };
    const vm = new Map(), hm = new Map();
    list.forEach(e => { if (Math.hypot(e.a[0] - e.b[0], e.a[1] - e.b[1]) < 1e-6) return; (e.vis ? vm : hm).set(key(e.a, e.b), e); });
    const vis = [...vm.values()], hid = [...hm.entries()].filter(([k]) => !vm.has(k)).map(e => e[1]);
    /* join collinear unit segments */
    const joinC = arr => { const hz = {}, vt = {}, out = []; arr.forEach(e => { const [a, b] = e.a[0] <= e.b[0] && e.a[1] <= e.b[1] ? [e.a, e.b] : [e.b, e.a]; if (Math.abs(a[1] - b[1]) < 1e-6) (hz[Math.round(a[1] * 100)] = hz[Math.round(a[1] * 100)] || []).push([a[0], b[0]]); else if (Math.abs(a[0] - b[0]) < 1e-6) (vt[Math.round(a[0] * 100)] = vt[Math.round(a[0] * 100)] || []).push([a[1], b[1]]); else out.push([a, b]); });
      const merge = (m, fn) => Object.entries(m).forEach(([k, iv]) => { iv.sort((x, y) => x[0] - y[0]); let cur = iv[0].slice(); for (let i = 1; i < iv.length; i++) { if (iv[i][0] <= cur[1] + 1e-6) cur[1] = Math.max(cur[1], iv[i][1]); else { out.push(fn(k / 100, cur)); cur = iv[i].slice(); } } out.push(fn(k / 100, cur)); });
      merge(hz, (y, c) => [[c[0], y], [c[1], y]]); merge(vt, (x, c) => [[x, c[0]], [x, c[1]]]); return out; };
    return { vis: joinC(vis), hid: joinC(hid) };
  };
  const gap = p.gap || 24, vF = collect('fv'), vT = collect('tv'), vS = collect('sv');
  const mv = (segsL, dx, dy, st) => segsL.map(([a, b]) => H.L([a[0] + dx, a[1] + dy], [b[0] + dx, b[1] + dy], st));
  const tvDy = -gap, svDx = X + gap, steps = [];
  steps.push(H.step('Choose the front view', `Look at the object from the arrow direction. This gives the front view (FV): it shows length ${X} mm and height ${Z} mm. Draw the reference line xy and the outline of the FV above it.`, [H.xy(-14, X + Y + gap + 20), mv(vF.vis, 0, 0, 'final')]));
  if (vF.hid.length) steps.push(H.step('Hidden edges in the front view', 'Edges behind a face cannot be seen from the front. Show them with short dashes of equal length.', [mv(vF.hid, 0, 0, 'hidden')]));
  const proj = [], pw = vT.vis.concat(vT.hid).flatMap(([a, b]) => [a[0], b[0]]); [...new Set(pw.map(v => Math.round(v * 100) / 100))].forEach(x => proj.push(H.L([x, 0], [x, tvDy - Y], 'proj')));
  steps.push(H.step('Project down for the top view', `Project vertical lines down from the front view. Every point of the top view lies on one of these lines. The depth of the object (${Y} mm) is measured down from xy to get the TV, with its front at the bottom.`, [proj, mv(vT.vis, 0, tvDy, 'final')]));
  if (vT.hid.length) steps.push(H.step('Hidden edges in the top view', 'Show the hidden edges below the top surface with dashed lines.', [mv(vT.hid, 0, tvDy, 'hidden')]));
  const hz = []; [...new Set(vS.vis.concat(vS.hid).flatMap(([a, b]) => [a[1], b[1]]).map(v => Math.round(v * 100) / 100))].forEach(z => hz.push(H.L([X + 2, z], [svDx + Y, z], 'proj')));
  steps.push(H.step('Left side view', `In first angle projection the view from the left is drawn on the right of the front view. Project horizontal lines across from the FV for the heights. The depths come from the top view (use a 45° line, or measure ${Y} mm). The front of the object is at the right of this view.`, [hz, mv(vS.vis, svDx, 0, 'final')]));
  if (vS.hid.length) steps.push(H.step('Hidden edges in the side view', 'Add the dashed hidden edges in the side view.', [mv(vS.hid, svDx, 0, 'hidden')]));
  steps.push(H.step('Name the views and dimension', 'Write the names of the views, add the dimensions and darken the visible outlines. Dimension each size once, between views where possible.', [H.X([X / 2, Z + 8], 'FRONT VIEW', { size: 10, c: 'mu' }), H.X([X / 2, tvDy - Y - 8], 'TOP VIEW', { size: 10, c: 'mu' }), H.X([svDx + Y / 2, Z + 8], 'LEFT SIDE VIEW', { size: 10, c: 'mu' }), H.DIM([0, Z], [X, Z], 12, String(X)), H.DIM([X, 0], [X, Z], -10, String(Z)), H.DIM([0, tvDy], [0, tvDy - Y], 12, String(Y))]));
  return { steps, res: [['Length', X + ' mm'], ['Depth', Y + ' mm'], ['Height', Z + ' mm'], ['Method', 'First angle']] };
};

window.EGB.X = XB;
})();
