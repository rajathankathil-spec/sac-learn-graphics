/* SAC LEARN · Engineering Graphics — isometric projection of solids and combinations */
(() => {
const { H } = window.EGB, GE = window.GEO, Vv = GE.V, D2R = Math.PI / 180;
const { f1, mm } = H;
const K = Math.sqrt(2 / 3); /* 0.8165, the isometric scale factor */
const C30 = Math.cos(30 * D2R);
const PN = { cyl: 'cylinder', cone: 'cone', cfrustum: 'frustum of a cone', prism: 'prism', pyramid: 'pyramid', box: 'block', sphere: 'sphere', hemi: 'hemisphere', slab: 'slab' };
const POLY = { 3: 'triangular', 4: 'square', 5: 'pentagonal', 6: 'hexagonal' };
const partName = p => p.t === 'prism' || p.t === 'pyramid' ? `${POLY[p.n]} ${p.t}` : p.t === 'box' ? (p.h < Math.min(p.a, p.b ?? p.a) / 2 ? 'square slab' : (p.a === p.h && (p.b ?? p.a) === p.a ? 'cube' : 'block')) : PN[p.t];

/* build the 3D scene: parts stacked centrally, z up, centre on the z axis */
function scene(parts) {
  let z = 0; const out = [];
  parts.forEach(p => {
    if (p.t === 'sphere') { const R = p.d / 2, ox = p.off ? p.off[0] : 0, oy = p.off ? p.off[1] : 0, c = [ox, oy, z + R]; out.push({ p, sphere: { c, R }, z0: z, z1: z + 2 * R, contact: [ox, oy, z] }); z += 2 * R; return; }
    if (p.t === 'hemi') { const R = p.d / 2; if (p.up !== false) { const c = [0, 0, z]; out.push({ p, hemi: { c, R, up: true }, z0: z, z1: z + R }); z += R; } else { const c = [0, 0, z + R]; out.push({ p, hemi: { c, R, up: false }, z0: z, z1: z + R, contact: [0, 0, z] }); z += R; } return; }
    let m;
    if (p.t === 'box') m = GE.solid({ type: 'box', a: p.a, b: p.b ?? p.a, h: p.h, n: 4 });
    else if (p.t === 'cyl' || p.t === 'cone') m = GE.solid({ type: p.t, d: p.d, h: p.h });
    else if (p.t === 'cfrustum') m = GE.solid({ type: 'cfrustum', d: p.d, d2: p.d2, h: p.h });
    else m = GE.solid({ type: p.t, n: p.n, side: p.side, h: p.h, orient: p.orient || 'edgeF' });
    m = GE.translate(m, [0, 0, z]);
    out.push({ p, mesh: m, z0: z, z1: z + p.h }); z += p.h;
  });
  return out;
}
function iso(parts, sp) {
  const s = sp.mode === 'view' ? 1 : K, sc = scene(parts), steps = [];
  const P = q => [s * (q[0] - q[1]) * C30, s * (q[2] - (q[0] + q[1]) / 2)];
  /* orthographic views on the left, isometric on the right */
  const R0 = Math.max(...sc.map(x => x.sphere ? x.sphere.R : x.hemi ? x.hemi.R : Math.max(...x.mesh.V.map(v => Math.hypot(v[0], v[1])))));
  const yOff = R0 + 12, Ztop = Math.max(...sc.map(x => x.z1));
  const shifted = sc.map(x => x.mesh ? { ...x, mesh: GE.translate(x.mesh, [0, yOff, 0]) } : x.sphere ? { ...x, sphere: { ...x.sphere, c: Vv.add(x.sphere.c, [0, yOff, 0]) } } : { ...x, hemi: { ...x.hemi, c: Vv.add(x.hemi.c, [0, yOff, 0]) } });
  const pts = []; sc.forEach(x => { if (x.mesh) x.mesh.V.forEach(v => pts.push(P(v))); else { const S = x.sphere || x.hemi; const r = S.R * s / K; const c = P(S.c); pts.push([c[0] - r, c[1] - r], [c[0] + r, c[1] + r]); } });
  const ix0 = Math.min(...pts.map(q => q[0])), iy0 = Math.min(...pts.map(q => q[1]));
  const OX = (sp.views === false ? 0 : R0 + 50) - ix0, OY = -iy0 + (sp.views === false ? 0 : 10);
  const Pi = q => { const r = P(q); return [r[0] + OX, r[1] + OY]; };
  const names = parts.map(partName);
  if (sp.views !== false) {
    const fvE = GE.sceneEdges(shifted, [0, 1, 0]), tvE = GE.sceneEdges(shifted, [0, 0, 1]);
    const fvp = q => [q[0], q[2]], tvp = q => [q[0], -q[1]];
    const draw = (E, f) => H.chain(E.flatMap(e => e.vis.map(pc => pc.map(f)))).map(c => H.P(c, 'final', { fast: true, g: 'v' }));
    steps.push(H.step('Draw xy', 'Start with two orthographic views. They give every dimension you will transfer.', H.xy(-R0 - 14, R0 + 14)));
    steps.push(H.step('Front and top views', `Draw the front view and top view of the ${names.join(' with the ')}. Each part sits centrally on the one below it.`, [draw(fvE, fvp, false), draw(tvE, tvp, false), H.L([0, -yOff - R0 - 6], [0, Ztop + 6], 'axis')]));
  }
  if (sp.mode !== 'view') {
    const Lm = Math.ceil(Math.max(...parts.map(p => Math.max(p.d || 0, p.side || 0, p.a || 0, p.h || 0))) / 10) * 10, ox = -R0 - 6, oy = (sp.views === false ? 0 : -yOff - R0) - 22 - Lm * .72;
    const O = [ox, oy], e45 = H.add(O, H.pol(Lm, 45)), e30 = H.add(O, H.pol(Lm * K, 30));
    steps.push(H.step('Construct the isometric scale', `Draw a line at 45° and mark true lengths on it in 10 mm steps. Draw a line at 30° from the same point. Drop a vertical from each mark onto the 30° line. Lengths on the 30° line are isometric lengths, about 0.816 × true length. Take every dimension of the isometric projection from this scale.`, [H.L(O, e45, 'cons'), H.L(O, e30, 'cons'), H.L(O, [e45[0] + 6, O[1]], 'cons'), H.ANG(O, 0, 30, '30°', { r: 30 }), H.ANG(O, 30, 45, '45°', { r: 52 }), ticks2(O, Lm)]));
  }
  function ticks2(O, Lm) { const r = []; for (let v = 10; v <= Lm; v += 10) { const a = H.add(O, H.pol(v, 45)), b = H.add(O, H.pol(v * K, 30)); r.push(H.L(a, b, 'proj', { g: 'tk', fast: true }), H.T(a, String(v), 'nw', { size: 9, off: 6 })); } return [H.X(H.add(O, H.pol(Lm + 8, 45)), 'True', { size: 10 }), H.X(H.add(O, H.pol(Lm * K + 12, 30)), 'Isometric', { size: 10 }), r]; }
  /* isometric axes */
  const g0 = Pi([0, 0, 0]);
  steps.push(H.step('Draw the isometric axes', `From a point O draw one vertical line and two lines at 30° to the horizontal. Every length parallel to these axes is drawn ${sp.mode === 'view' ? 'full size (isometric view)' : 'with isometric lengths (isometric projection)'}.`, [H.L(g0, Pi([R0 + 15, 0, 0]), 'cons'), H.L(g0, Pi([0, R0 + 15, 0]), 'cons'), H.L(g0, Pi([0, 0, Ztop + 12]), 'cons'), H.ANG(g0, -30, 0, '30°', { r: 30 }), H.ANG(g0, 180, 210, '30°', { r: 30 }), H.T(g0, 'O', 's')]));
  const isoE = GE.sceneEdges(sc, [1, 1, 1]);
  sc.forEach((x, k) => {
    const p = x.p, nm = names[k], cons = [], d = [];
    const circ = (z, r) => { const pp = (u, v) => Pi([u, v, z]); const Pt = pp(-r, -r), Pb = pp(r, r), Pl = pp(-r, r), Pr = pp(r, -r); const mtl = H.lerp(Pt, Pl, .5), mtr = H.lerp(Pt, Pr, .5), mbl = H.lerp(Pb, Pl, .5), mbr = H.lerp(Pb, Pr, .5); const cl = H.ix(Pb, mtl, Pt, mbl), cr = H.ix(Pb, mtr, Pt, mbr); return [H.P([Pt, Pr, Pb, Pl], 'cons', { close: true }), H.L(Pb, mtl, 'cons', { fast: true }), H.L(Pb, mtr, 'cons', { fast: true }), H.L(Pt, mbl, 'cons', { fast: true }), H.L(Pt, mbr, 'cons', { fast: true }), H.arcTo(Pb, mtl, mtr, 'arc', { fast: true }), H.arcTo(Pt, mbl, mbr, 'arc', { fast: true }), cl ? H.arcTo(cl, mtl, mbl, 'arc', { fast: true }) : null, cr ? H.arcTo(cr, mtr, mbr, 'arc', { fast: true }) : null]; };
    if (x.mesh) {
      const z0 = x.z0, z1 = x.z1;
      if (p.t === 'cyl' || p.t === 'cone' || p.t === 'cfrustum') {
        const r0 = p.d / 2, r1 = p.t === 'cyl' ? r0 : p.t === 'cone' ? 0 : p.d2 / 2;
        cons.push(circ(z0, r0)); if (r1) cons.push(circ(z1, r1)); cons.push(H.L(Pi([0, 0, z0]), Pi([0, 0, z1]), 'axis'));
        d.push(`Enclose each circle in a square and draw the square as a rhombus. Use the four-centre method for the ellipse: from each obtuse corner draw lines to the mid-points of the two far sides. The obtuse corners and the two points where these lines cross are the four centres.`);
        if (p.t === 'cyl') d.push('Join the two ellipses with vertical tangents.'); else if (p.t === 'cone') d.push(`Mark the apex ${sp.mode === 'view' ? p.h : f1(p.h * K)} mm above the centre and draw tangents from it to the ellipse.`); else d.push('Join the ellipses with common tangents.');
      } else if (p.t === 'box') {
        const a = p.a / 2, b = (p.b ?? p.a) / 2, pp = (u, v, z) => Pi([u, v, z]); const bx = [pp(-a, -b, z0), pp(a, -b, z0), pp(a, b, z0), pp(-a, b, z0)], tx = bx.map(q => [q[0], q[1] + p.h * s]); cons.push(H.P(bx, 'cons', { close: true }), H.P(tx, 'cons', { close: true }), bx.map((q, i) => H.L(q, tx[i], 'cons', { fast: true, g: 'bv' }))); d.push(`Draw the block as a box: ${p.a} × ${p.b ?? p.a} × ${p.h} mm${sp.mode === 'view' ? '' : ' (take isometric lengths from the scale)'}. Its vertical edges stay vertical and the others run at 30°.`);
      } else {
        const bb = GE.bbox(x.mesh); const pp = (u, v, z) => Pi([u, v, z]);
        const box = [pp(bb.lo[0], bb.lo[1], z0), pp(bb.hi[0], bb.lo[1], z0), pp(bb.hi[0], bb.hi[1], z0), pp(bb.lo[0], bb.hi[1], z0)];
        cons.push(H.P(box, 'cons', { close: true }));
        const n = p.n; const base = x.mesh.V.slice(0, n);
        base.forEach(v => { const q = Pi(v); cons.push(H.L(Pi([v[0], bb.lo[1], z0]), q, 'proj', { fast: true, g: 'bx' }), H.L(Pi([bb.lo[0], v[1], z0]), q, 'proj', { fast: true, g: 'bx2' })); });
        if (p.t === 'pyramid') cons.push(H.L(Pi([0, 0, z0]), Pi([0, 0, z1]), 'axis'));
        else { const tb = box.map((q, i) => [q[0], q[1] + (z1 - z0) * s]); cons.push(H.P(tb, 'cons', { close: true }), box.map((q, i) => H.L(q, tb[i], 'cons', { fast: true, g: 'vb' }))); }
        d.push(`Use the box method. Draw the rectangle that encloses the ${POLY[n]} base in the top view as an isometric parallelogram, and locate each corner by its offsets from the sides of that rectangle.${p.t === 'pyramid' ? ' Erect the axis from the centre of the base and mark the apex on it.' : ' Erect verticals of the prism height from each corner.'}`);
      }
      const vis = H.chain(isoE.filter(e => e.pi === k).flatMap(e => e.vis.map(pc => pc.map(Pi)))).map(c => H.P(c, 'final', { fast: true, g: 'fin' + k }));
      steps.push(H.step(`Isometric of the ${nm}`, d.join(' '), cons));
      steps.push(H.step(`Darken the ${nm}`, `Darken the visible outline of the ${nm}. Hidden edges are not shown in an isometric drawing.${k ? ` Edges of the part below that are now covered stay thin.` : ''}`, vis));
    } else {
      const S = x.sphere || x.hemi, c = Pi(S.c), r = S.R * s / K;
      if (x.sphere || (x.hemi && !x.hemi.up)) {
        const cp = Pi(x.contact);
        steps.push(H.step(`Locate the centre of the ${nm}`, `The ${nm} touches the surface below at one point, its true radius (${f1(S.R)} mm) vertically below the centre. A vertical line is parallel to an isometric axis, so mark the centre ${sp.mode === 'view' ? `${f1(S.R)} mm` : `at the isometric length of the radius, ${f1(S.R * K)} mm,`} above that point.`, [H.D(cp, { r: 2 }), H.L(cp, c, 'cons'), H.D(c, { r: 2.2, c: 'acc' }), H.T(c, 'C', 'e', { c: 'acc' })]));
      } else steps.push(H.step(`Place the ${nm}`, `The flat face of the hemisphere sits on the top face, so its centre is the centre of that face. Draw its rim as an isometric ellipse of diameter ${f1(2 * S.R)} mm.`, [circ(S.c[2], S.R)]));
      const vis = H.chain(isoE.filter(e => e.pi === k).flatMap(e => e.vis.map(pc => pc.map(Pi)))).map(c => H.P(c, 'final', { fast: true, g: 'fin' + k }));
      steps.push(H.step(`Draw the ${nm}`, `A sphere looks the same from every direction, so its outline is a circle. In an isometric projection draw it with its ${sp.mode === 'view' ? 'radius × 1.22 (isometric view enlarges everything)' : `true radius, ${f1(S.R)} mm`}, even though all other lengths are reduced.${x.hemi ? ' For a hemisphere keep only the half of that circle on the curved side, plus the visible part of the rim ellipse.' : ''}`, vis));
    }
  });
  const res = [['Scale', sp.mode === 'view' ? 'Isometric view: full size' : 'Isometric projection: 0.816 × true length'], ['Total height', `${f1(Ztop)} mm true, ${f1(Ztop * s)} mm on the drawing`]];
  return { steps, res, model3d: { kind: 'scene', parts: sc } };
}
window.EGB.iso = iso;
window.EGB.partName = partName;
})();
