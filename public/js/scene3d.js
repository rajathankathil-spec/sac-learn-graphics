/* SAC LEARN · Engineering Graphics — small 3D renderer: insets, quadrant and folding animations, landing story */
(() => {
const GE = window.GEO, Vv = GE.V, D2R = Math.PI / 180, TAU = Math.PI * 2;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pal = () => window.DRAFT.pal();
/* world: x along xy, y towards the observer (in front of VP), z up */
function cam(yaw, pitch, W, H, box, pad = 20, zoom = 1) {
  const cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), cp = Math.cos(pitch * D2R), sp = Math.sin(pitch * D2R);
  const pr = p => { const x1 = p[0] * cy + p[1] * sy, y1 = -p[0] * sy + p[1] * cy; return [x1, p[2] * cp - y1 * sp, y1 * cp + p[2] * sp]; };
  let lo = [1e9, 1e9], hi = [-1e9, -1e9]; box.forEach(p => { const q = pr(p); lo = [Math.min(lo[0], q[0]), Math.min(lo[1], q[1])]; hi = [Math.max(hi[0], q[0]), Math.max(hi[1], q[1])]; });
  const s = Math.min((W - 2 * pad) / (hi[0] - lo[0]), (H - 2 * pad) / (hi[1] - lo[1])) * zoom, ox = W / 2 - s * (lo[0] + hi[0]) / 2, oy = H / 2 + s * (lo[1] + hi[1]) / 2;
  const f = p => { const q = pr(p); return [ox + s * q[0], oy - s * q[1], q[2]]; };
  f.s = s; return f;
}
/* viewing direction (towards viewer) for yaw/pitch */
const viewDir = (yaw, pitch) => { const cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), cp = Math.cos(pitch * D2R), sp = Math.sin(pitch * D2R); return Vv.norm([-sy * cp, cy * cp, sp]); };
function seg(c, f, a, b, col, w = 1, dash) { const p = f(a), q = f(b); c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); }
function quad(c, f, pts, fill, stroke, alpha = .14) { const q = pts.map(f); c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.globalAlpha = alpha; c.fillStyle = fill; c.fill(); c.globalAlpha = .6; c.strokeStyle = stroke; c.lineWidth = 1; c.setLineDash([]); c.stroke(); c.globalAlpha = 1; }
function txt(c, f, p, t, col, size = 12, dx = 0, dy = 0) { const q = f(p); c.fillStyle = col; c.font = `${size}px Geist,system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; window.DRAFT.label(c, q[0] + dx, q[1] + dy, t, col, size); }
function dot(c, f, p, col, r = 3) { const q = f(p); c.beginPath(); c.arc(q[0], q[1], r, 0, TAU); c.fillStyle = col; c.fill(); }
/* planes HP and VP (with their other halves) */
function planes(c, f, P, X, Y, Z, o = {}) {
  const fold = o.fold || 0, a = fold * 90 * D2R;
  const hp = (x, y) => [x, y * Math.cos(a), -y * Math.sin(a)];
  quad(c, f, [[X[0], 0, 0], [X[1], 0, 0], [X[1], 0, Z], [X[0], 0, Z]], P.acc, P.acc, .1);
  if (o.full) quad(c, f, [[X[0], 0, 0], [X[1], 0, 0], [X[1], 0, -Z], [X[0], 0, -Z]], P.acc, P.acc, .05);
  quad(c, f, [hp(X[0], 0), hp(X[1], 0), hp(X[1], Y), hp(X[0], Y)], P.vio, P.vio, .1);
  if (o.full) quad(c, f, [hp(X[0], 0), hp(X[1], 0), hp(X[1], -Y), hp(X[0], -Y)], P.vio, P.vio, .05);
  seg(c, f, [X[0], 0, 0], [X[1], 0, 0], P.fg, 1.4);
  txt(c, f, [X[0] + 6, 0, Z - 6], 'VP', P.acc, 12); txt(c, f, hp(X[0] + 8, Y - 6), 'HP', P.vio, 12);
  txt(c, f, [X[0] - 4, 0, 0], 'x', P.fg, 12, -6, 0); txt(c, f, [X[1] + 4, 0, 0], 'y', P.fg, 12, 6, 0);
  return hp;
}
/* ---------- inset beside a construction ---------- */
function inset(cv, model) {
  const c = cv.getContext('2d'); let yaw = -32, pitch = 22, drag = null, raf = 0, M = model, t0 = performance.now(), auto = !RM;
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = r.width * d; cv.height = r.height * d; c.setTransform(d, 0, 0, d, 0, 0); return r; };
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, yaw, pitch]; auto = false; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!drag) return; yaw = drag[2] + (e.clientX - drag[0]) * .5; pitch = Math.max(-5, Math.min(80, drag[3] + (e.clientY - drag[1]) * .4)); });
  cv.addEventListener('pointerup', () => drag = null);
  function frame(now) {
    if (!cv.isConnected) return; raf = requestAnimationFrame(frame); if (cv.hidden) return;
    const r = size(), W = r.width, H = r.height, P = pal(); c.clearRect(0, 0, W, H);
    if (auto) yaw = -32 + Math.sin((now - t0) / 2600) * 16;
    drawModel(c, W, H, M, yaw, pitch, P);
  }
  raf = requestAnimationFrame(frame);
  return { set(m) { M = m; }, stop() { cancelAnimationFrame(raf); } };
}
function modelBox(M) {
  if (M.kind === 'line') { const A = [M.A[0], M.A[1], M.A[2]], B = [M.B[0], M.B[1], M.B[2]]; return [A, B]; }
  if (M.kind === 'points') return M.pts.map(q => q.p);
  if (M.kind === 'mesh') return M.mesh.V;
  if (M.kind === 'scene') return M.parts.flatMap(x => x.mesh ? x.mesh.V : (() => { const S = x.sphere || x.hemi; return [Vv.add(S.c, [S.R, S.R, S.R]), Vv.sub(S.c, [S.R, S.R, S.R])]; })());
  return [[0, 0, 0]];
}
function drawModel(c, W, H, M, yaw, pitch, P) {
  if (!M) return;
  const pts = modelBox(M); let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; pts.forEach(p => { for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); } });
  const scene = M.kind === 'scene';
  const X = [Math.min(lo[0], 0) - 12, hi[0] + 12], Y = Math.max(hi[1], 10) + 12, Z = Math.max(hi[2], 10) + 12;
  const full = lo[1] < -1 || lo[2] < -1;
  const box = [[X[0], 0, 0], [X[1], 0, 0], [X[0], full ? -Y : Y, 0], [X[1], Y, 0], [X[0], 0, Z], [X[1], 0, full ? -Z : Z], [X[1], Y, Z]];
  const f = cam(yaw, pitch, W, H, scene ? pts : box, 14);
  if (!scene) planes(c, f, P, X, Y, Z, { full });
  if (M.kind === 'line' || M.kind === 'points') {
    const list = M.kind === 'line' ? [[M.A, M.nm[0]], [M.B, M.nm[1]]] : M.pts.map(q => [q.p, q.n]);
    list.forEach(([p, n]) => { const fv = [p[0], 0, p[2]], tv = [p[0], p[1], 0]; seg(c, f, p, fv, P.sub, .8, [3, 3]); seg(c, f, p, tv, P.sub, .8, [3, 3]); seg(c, f, fv, [p[0], 0, 0], P.sub, .6, [2, 3]); seg(c, f, tv, [p[0], 0, 0], P.sub, .6, [2, 3]); dot(c, f, fv, P.acc, 2.4); dot(c, f, tv, P.vio, 2.4); txt(c, f, fv, n + "'", P.acc, 11, 8, -7); txt(c, f, tv, n, P.vio, 11, 8, 7); dot(c, f, p, P.fg, 3.4); txt(c, f, p, n.toUpperCase(), P.fg, 12, 8, -8); });
    if (M.kind === 'line') { const A = M.A, B = M.B; seg(c, f, [A[0], 0, A[2]], [B[0], 0, B[2]], P.acc, 1.8); seg(c, f, [A[0], A[1], 0], [B[0], B[1], 0], P.vio, 1.8); seg(c, f, A, B, P.fg, 2.6); }
  }
  if (M.kind === 'mesh' || scene) {
    const d = viewDir(yaw, pitch);
    const parts = scene ? M.parts : [{ mesh: M.mesh }];
    const E = GE.sceneEdges(parts, d);
    E.forEach(e => { e.vis.forEach(pc => { c.strokeStyle = P.fg; c.lineWidth = 1.6; c.setLineDash([]); c.beginPath(); pc.forEach((p, i) => { const q = f(p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.stroke(); }); });
    if (!scene) { /* shadows of the solid on the planes */ const m = M.mesh; const ed = GE.edges(m).filter(e => !(e.f.length === 2 && m.F[e.f[0]].smooth && m.F[e.f[1]].smooth)); c.globalAlpha = .55; ed.forEach(e => { const a = m.V[e.a], b = m.V[e.b]; seg(c, f, [a[0], 0, a[2]], [b[0], 0, b[2]], P.acc, .8); seg(c, f, [a[0], a[1], 0], [b[0], b[1], 0], P.vio, .8); }); c.globalAlpha = 1; }
    if (M.path) { c.strokeStyle = P.bad; c.lineWidth = 2; c.beginPath(); M.path.forEach((p, i) => { const q = f(p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.stroke(); }
  }
  c.font = '11px Geist,system-ui,sans-serif'; c.fillStyle = P.sub; c.textAlign = 'left'; c.textBaseline = 'bottom'; c.fillText('Drag to turn', 8, H - 6);
}

/* ---------- quadrants and folding (Module 1) ---------- */
/* opts: {kind:'quadrant'|'point'|'line'} ; sliders built by caller through api */
function foldScene(host, kind) {
  const root = document.createElement('div'); root.className = 'anim';
  const T = { quadrant: ['The four quadrants', 'HP and VP cut space into four quadrants. Move the point and fold HP to see where its views land.'], line: ['A line and its projections', 'Change the true length and inclinations. Fold HP down to see the two views on one sheet.'], first: ['First and third angle', 'In first angle projection the object sits between you and the plane. Fold to see where the views land.'] }[kind];
  root.innerHTML = `<div class="ah"><div><h3>${T[0]}</h3><p>${T[1]}</p></div><button class="btn sm" data-play>Fold HP</button></div><div class="cv" style="position:relative"><canvas style="width:100%;display:block;touch-action:none"></canvas></div><div class="ctrls"></div><div class="out"></div>`;
  host.innerHTML = ''; host.appendChild(root);
  const cv = root.querySelector('canvas'), c = cv.getContext('2d'), ctl = root.querySelector('.ctrls'), out = root.querySelector('.out');
  const st = kind === 'line' ? { TL: 70, th: 30, ph: 40, fold: 0 } : { h: 30, d: 25, fold: 0 };
  const sl = (k, l, a, b, u = '') => { const w = document.createElement('label'); w.className = 'ctl'; w.innerHTML = `<span class="r"><span>${l}</span><b>${st[k]}${u}</b></span><input type="range" min="${a}" max="${b}" value="${st[k]}">`; const i = w.querySelector('input'), bb = w.querySelector('b'); i.oninput = () => { st[k] = +i.value; bb.textContent = st[k] + u; }; ctl.appendChild(w); return i; };
  if (kind === 'line') { sl('TL', 'True length', 40, 90, ' mm'); sl('th', 'θ with HP', 0, 80, '°'); sl('ph', 'φ with VP', 0, 80, '°'); } else { sl('h', 'Height above HP (negative: below)', -40, 40, ' mm'); sl('d', 'Distance in front of VP (negative: behind)', -40, 40, ' mm'); }
  const foldI = sl('fold', 'Fold HP onto VP', 0, 100, '%');
  let yaw = -34, pitch = 20, drag = null, anim = null;
  root.querySelector('[data-play]').onclick = () => { const from = st.fold, to = st.fold > 50 ? 0 : 100, t0 = performance.now(); anim = now => { const u = Math.min(1, (now - t0) / 1400), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; st.fold = Math.round(from + (to - from) * e); foldI.value = st.fold; foldI.previousElementSibling.querySelector('b').textContent = st.fold + '%'; if (u >= 1) anim = null; }; };
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, yaw, pitch]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!drag) return; yaw = Math.max(-80, Math.min(10, drag[2] + (e.clientX - drag[0]) * .4)); pitch = Math.max(-10, Math.min(70, drag[3] + (e.clientY - drag[1]) * .3)); });
  cv.addEventListener('pointerup', () => drag = null);
  let raf = 0;
  function frame(now) {
    if (!cv.isConnected) return; raf = requestAnimationFrame(frame); if (anim) anim(now);
    const r = cv.getBoundingClientRect(), dp = Math.min(2, devicePixelRatio || 1), W = r.width, H = Math.round(Math.max(300, Math.min(520, W * .58))); if (cv.width !== Math.round(W * dp) || cv.height !== Math.round(H * dp)) { cv.width = W * dp; cv.height = H * dp; cv.style.height = H + 'px'; }
    c.setTransform(dp, 0, 0, dp, 0, 0); c.clearRect(0, 0, W, H); const P = pal();
    const fold = st.fold / 100, yy = yaw * (1 - fold * .9), pp = pitch * (1 - fold * .9);
    const X = [-60, 100], Y = 55, Z = 55;
    const f = cam(yy, pp, W, H, [[X[0], -Y, -Z], [X[1], Y, Z], [X[0], Y, Z], [X[1], -Y, -Z], [X[0], Y, -Z], [X[1], -Y, Z]], 16);
    const hp = planes(c, f, P, X, Y, Z, { fold, full: true });
    const a = fold * 90 * D2R, fh = q => [q[0], q[1] * Math.cos(a), -q[1] * Math.sin(a)];
    if (kind !== 'line') {
      const q = { first: 'First', second: 'Second', third: 'Third', fourth: 'Fourth' };
      [[0, 30, 30, 'I'], [0, -30, 30, 'II'], [0, -30, -30, 'III'], [0, 30, -30, 'IV']].forEach(([x, y, z, n]) => { c.globalAlpha = .45 * (1 - fold); txt(c, f, [X[0] + 10, y, z], n, P.sub, 14); c.globalAlpha = 1; });
      const p = [20, st.d, st.h], fv = [20, 0, st.h], tv = [20, st.d, 0];
      c.globalAlpha = 1 - fold; seg(c, f, p, fv, P.sub, .8, [3, 3]); seg(c, f, p, tv, P.sub, .8, [3, 3]); dot(c, f, p, P.fg, 4); txt(c, f, p, 'A', P.fg, 12, 9, -9); c.globalAlpha = 1;
      seg(c, f, fv, [20, 0, 0], P.sub, .7, [2, 3]); seg(c, f, fh(tv), [20, 0, 0], P.sub, .7, [2, 3]);
      dot(c, f, fv, P.acc, 3.2); txt(c, f, fv, "a'", P.acc, 12, 10, 0); dot(c, f, fh(tv), P.vio, 3.2); txt(c, f, fh(tv), 'a', P.vio, 12, 10, 0);
      const quadN = st.h >= 0 ? (st.d >= 0 ? 'first' : 'second') : (st.d >= 0 ? 'fourth' : 'third');
      const msg = { first: "a' above xy, a below xy", second: "a' and a both above xy", third: "a above xy, a' below xy", fourth: "a' and a both below xy" }[quadN];
      out.innerHTML = `<span>Quadrant: <b>${q[quadN]}</b></span><span>After folding: <b>${msg}</b></span>`;
    } else {
      const A = [0, 15, 12], dh = st.TL * Math.sin(st.th * D2R), dd = st.TL * Math.sin(st.ph * D2R); const ok = st.th + st.ph <= 90; const dx = ok ? Math.sqrt(Math.max(0, st.TL ** 2 - dh * dh - dd * dd)) : 0; const B = [dx, 15 + dd, 12 + dh];
      [A, B].forEach((p, i) => { const fv = [p[0], 0, p[2]], tv = [p[0], p[1], 0]; c.globalAlpha = 1 - fold; seg(c, f, p, fv, P.sub, .8, [3, 3]); seg(c, f, p, tv, P.sub, .8, [3, 3]); c.globalAlpha = 1; seg(c, f, fv, [p[0], 0, 0], P.sub, .6, [2, 3]); seg(c, f, fh(tv), [p[0], 0, 0], P.sub, .6, [2, 3]); });
      seg(c, f, [A[0], 0, A[2]], [B[0], 0, B[2]], P.acc, 2.2); seg(c, f, fh([A[0], A[1], 0]), fh([B[0], B[1], 0]), P.vio, 2.2);
      c.globalAlpha = 1 - fold; seg(c, f, A, B, P.fg, 3); txt(c, f, A, 'A', P.fg, 12, -9, -9); txt(c, f, B, 'B', P.fg, 12, 9, -9); c.globalAlpha = 1;
      txt(c, f, [A[0], 0, A[2]], "a'", P.acc, 11, -9, -4); txt(c, f, [B[0], 0, B[2]], "b'", P.acc, 11, 9, -4); txt(c, f, fh([A[0], A[1], 0]), 'a', P.vio, 11, -9, 4); txt(c, f, fh([B[0], B[1], 0]), 'b', P.vio, 11, 9, 4);
      const fvL = Math.hypot(dx, dh), tvL = Math.hypot(dx, dd);
      out.innerHTML = ok ? `<span>Front view <b>${fvL.toFixed(1)} mm</b></span><span>Top view <b>${tvL.toFixed(1)} mm</b></span><span>α <b>${(Math.atan2(dh, dx) / D2R).toFixed(1)}°</b></span><span>β <b>${(Math.atan2(dd, dx) / D2R).toFixed(1)}°</b></span>` : '<span><b>θ + φ must be 90° or less</b></span>';
    }
    c.font = '11px Geist,system-ui,sans-serif'; c.fillStyle = P.sub; c.textAlign = 'left'; c.textBaseline = 'bottom'; c.fillText('Drag to turn', 8, H - 6);
  }
  raf = requestAnimationFrame(frame);
  return { stop() { cancelAnimationFrame(raf); } };
}

/* ---------- a solid shown in 3D with its terms ---------- */
function solidViewer(host) {
  const types = [['prism', 'Prism', { type: 'prism', n: 6, side: 22, h: 60 }], ['pyramid', 'Pyramid', { type: 'pyramid', n: 5, side: 28, h: 60 }], ['cyl', 'Cylinder', { type: 'cyl', d: 46, h: 60 }], ['cone', 'Cone', { type: 'cone', d: 50, h: 60 }], ['tet', 'Tetrahedron', { type: 'tet', side: 55 }], ['frustum', 'Frustum', { type: 'frustum', n: 4, side: 44, side2: 24, h: 45 }]];
  const terms = { prism: ['Two equal end faces joined by rectangular faces', 'Axis: joins the centres of the end faces', 'Longer (lateral) edges are parallel to the axis'], pyramid: ['A polygon base and triangular slant faces', 'Slant edges meet at the apex', 'Axis: joins the apex to the centre of the base'], cyl: ['A rectangle turned about one side', 'Generators: straight lines on the curved surface, parallel to the axis'], cone: ['A right triangle turned about one leg', 'Generators run from the base circle to the apex', 'Semi-apex angle = tan⁻¹(r/h)'], tet: ['Four equal equilateral triangles', 'Height = side × √(2/3)'], frustum: ['A pyramid cut parallel to its base', 'The cut-off part near the apex is removed'] };
  const root = document.createElement('div'); root.className = 'anim';
  root.innerHTML = `<div class="ah"><div><h3>Solids in the syllabus</h3><p>Pick a solid and drag to turn it.</p></div></div><div class="cv"><canvas style="width:100%;display:block;touch-action:none"></canvas></div><div class="ctrls"><div class="seg">${types.map((t, i) => `<button class="${i ? '' : 'on'}" data-k="${i}">${t[1]}</button>`).join('')}</div></div><div class="out"></div>`;
  host.innerHTML = ''; host.appendChild(root);
  const cv = root.querySelector('canvas'), c = cv.getContext('2d'), out = root.querySelector('.out'); let k = 0, yaw = -30, pitch = 18, drag = null, t0 = performance.now(), auto = !RM, raf = 0;
  const meshes = types.map(t => GE.solid({ ...t[2], orient: 'edgeF' }));
  root.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { k = +b.dataset.k; root.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', x === b)); });
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, yaw, pitch]; auto = false; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!drag) return; yaw = drag[2] + (e.clientX - drag[0]) * .5; pitch = Math.max(-20, Math.min(80, drag[3] + (e.clientY - drag[1]) * .4)); });
  cv.addEventListener('pointerup', () => drag = null);
  function frame(now) {
    if (!cv.isConnected) return; raf = requestAnimationFrame(frame);
    const r = cv.getBoundingClientRect(), dp = Math.min(2, devicePixelRatio || 1), W = r.width, H = Math.round(Math.max(280, Math.min(420, W * .5))); if (cv.width !== Math.round(W * dp)) { cv.width = W * dp; cv.height = H * dp; cv.style.height = H + 'px'; }
    c.setTransform(dp, 0, 0, dp, 0, 0); c.clearRect(0, 0, W, H); const P = pal();
    if (auto) yaw = -30 + ((now - t0) / 60) % 360;
    const m = meshes[k], f = cam(yaw, pitch, W, H, [[-40, -40, 0], [40, 40, 0], [-40, 40, 62], [40, -40, 62]], 24), d = viewDir(yaw, pitch);
    const E = GE.sceneEdges([{ mesh: m }], d);
    const all = GE.edges(m).filter(e => !(e.f.length === 2 && m.F[e.f[0]].smooth && m.F[e.f[1]].smooth));
    all.forEach(e => seg(c, f, m.V[e.a], m.V[e.b], P.sub, .8, [4, 3]));
    E.forEach(e => e.vis.forEach(pc => { c.strokeStyle = P.fg; c.lineWidth = 1.8; c.setLineDash([]); c.beginPath(); pc.forEach((p, i) => { const q = f(p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.stroke(); }));
    seg(c, f, Vv.add(m.P.bc, [0, 0, -8]), Vv.add(m.P.tc, [0, 0, 8]), P.acc, 1, [10, 3, 2, 3]); txt(c, f, Vv.add(m.P.tc, [0, 0, 12]), 'axis', P.acc, 11);
    if (m.apex) txt(c, f, m.V[m.n], 'apex', P.fg, 11, 18, -4);
    out.innerHTML = terms[types[k][0]].map(t => `<span>${t}</span>`).join('');
  }
  raf = requestAnimationFrame(frame);
}

/* ---------- landing story: an object projected onto HP, VP and PP, then unfolded ---------- */
function blockModel() {
  const prof = [[0, 0], [70, 0], [70, 18], [30, 18], [30, 50], [12, 50], [0, 38]], y0 = 12, y1 = 52;
  const V = [], E = [];
  prof.forEach(p => V.push([p[0], y1, p[1]])); prof.forEach(p => V.push([p[0], y0, p[1]]));
  const n = prof.length; for (let i = 0; i < n; i++) { E.push([i, (i + 1) % n], [n + i, n + (i + 1) % n], [i, n + i]); }
  /* slot through the base, from the front */
  const mk = (pts) => { const m = { V: [], F: [] }; pts.forEach(p => m.V.push([p[0], y1, p[1]])); pts.forEach(p => m.V.push([p[0], y0, p[1]])); const k = pts.length; m.F.push({ v: [...Array(k).keys()] }, { v: [...Array(k).keys()].map(i => k + i) }); for (let i = 0; i < k; i++) m.F.push({ v: [i, (i + 1) % k, k + (i + 1) % k, k + i] }); GE.fixNormals({ ...m, F: m.F }); return m; };
  const parts = [mk([[0, 0], [70, 0], [70, 18], [0, 18]]), mk([[0, 18], [30, 18], [30, 50], [12, 50], [0, 38]])];
  parts.forEach(p => { p.F.forEach(f => f.n = GE.newell(p.V, f.v)); GE.fixNormals(p); });
  return { V, E, solids: parts.map(p => GE.convexOf(p)) };
}
function story(cv, getP) {
  const c = cv.getContext('2d'), B = blockModel(); const XPP = 100;
  const views = {}; /* precompute the visible/hidden pieces in each principal view */
  [['F', [0, 1, 0]], ['T', [0, 0, 1]], ['S', [-1, 0, 0]]].forEach(([k, d]) => { views[k] = B.E.map(([a, b]) => { const pts = [B.V[a], B.V[b]]; const vis = GE.visiblePieces(pts, d, B.solids, .6); return { pts, vis }; }); });
  let raf = 0, t0 = performance.now();
  const sz = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(r.width * d) || cv.height !== Math.round(r.height * d)) { cv.width = r.width * d; cv.height = r.height * d; } c.setTransform(d, 0, 0, d, 0, 0); return r; };
  const seg01 = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a))), ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function frame(now) {
    if (!cv.isConnected) return; raf = requestAnimationFrame(frame);
    const r = sz(), W = r.width, H = r.height, P = pal(); c.clearRect(0, 0, W, H); if (W < 10) return;
    const p = getP(), t = (now - t0) / 1000;
    const eIn = ease(Math.min(1, t / 1.2)), eF = ease(seg01(p, .12, .26)), eT = ease(seg01(p, .28, .42)), eS = ease(seg01(p, .44, .58)), eO = ease(seg01(p, .6, .66)), eH = ease(seg01(p, .66, .8)), eP = ease(seg01(p, .8, .92)), eC = ease(seg01(p, .62, .96));
    const yaw = -38 * (1 - eC) + (RM ? 0 : Math.sin(t * .4) * 4 * (1 - eC)), pitch = 24 * (1 - eC);
    const a = eH * 90 * D2R, b = eP * 90 * D2R;
    const hp = q => [q[0], q[1] * Math.cos(a), -q[1] * Math.sin(a)], pp = q => [XPP + q[1] * Math.sin(b), q[1] * Math.cos(b), q[2]];
    const box = [[-20, 0, -80], [XPP + 80, 0, 80], [-20, 80, 80], [XPP + 10, 80, -10], [-20, 0, 80]];
    const f = cam(yaw, pitch, W, H, box, 18);
    const Xr = [-20, XPP], Ym = 72, Zm = 72;
    /* planes */
    c.globalAlpha = eIn;
    quad(c, f, [[Xr[0], 0, 0], [Xr[1], 0, 0], [Xr[1], 0, Zm], [Xr[0], 0, Zm]], P.acc, P.acc, .08);
    quad(c, f, [hp([Xr[0], 0, 0]), hp([Xr[1], 0, 0]), hp([Xr[1], Ym, 0]), hp([Xr[0], Ym, 0])], P.vio, P.vio, .08);
    quad(c, f, [pp([XPP, 0, 0]), pp([XPP, Ym, 0]), pp([XPP, Ym, Zm]), pp([XPP, 0, Zm])], P.good, P.good, .07);
    c.globalAlpha = eIn; txt(c, f, [Xr[0] + 10, 0, Zm - 7], 'VP', P.acc, 12); txt(c, f, hp([Xr[0] + 10, Ym - 8, 0]), 'HP', P.vio, 12); txt(c, f, pp([XPP, Ym - 10, Zm - 7]), 'PP', P.good, 12);
    seg(c, f, [Xr[0] - 6, 0, 0], [Xr[1], 0, 0], P.fg, 1.2); c.globalAlpha = 1;
    /* projected views */
    const drawView = (k, map, amt, col) => { if (amt <= 0) return; c.globalAlpha = amt; views[k].forEach(e => { const all = e.pts.map(map); seg(c, f, all[0], all[1], col, 1, [4, 3]); e.vis.forEach(pc => seg(c, f, map(pc[0]), map(pc.at(-1)), col, 2)); }); c.globalAlpha = 1; };
    drawView('F', q => [q[0], 0, q[2]], eF, P.acc);
    drawView('T', q => hp([q[0], q[1], 0]), eT, P.vio);
    drawView('S', q => pp([XPP, q[1], q[2]]), eS, P.good);
    /* rays during each projection phase */
    const rays = (amt, map, col) => { if (amt <= 0 || amt >= 1) return; c.globalAlpha = Math.sin(amt * Math.PI) * .7; B.V.forEach(v => seg(c, f, v, map(v), col, .7, [2, 3])); c.globalAlpha = 1; };
    rays(seg01(p, .12, .3), q => [q[0], 0, q[2]], P.acc); rays(seg01(p, .28, .46), q => [q[0], q[1], 0], P.vio); rays(seg01(p, .44, .62), q => [XPP, q[1], q[2]], P.good);
    /* object */
    const oa = eIn * (1 - eO);
    if (oa > 0) { const d = viewDir(yaw, pitch); c.globalAlpha = oa; B.E.forEach(([i, j]) => { const pts = [B.V[i], B.V[j]]; seg(c, f, pts[0], pts[1], P.sub, .8, [3, 3]); GE.visiblePieces(pts, d, B.solids, 1.2).forEach(pc => seg(c, f, pc[0], pc.at(-1), P.fg, 2.2)); }); c.globalAlpha = 1; }
    /* final labels */
    if (eP > .6) { c.globalAlpha = (eP - .6) / .4; txt(c, f, [35, 0, 62], 'Front view', P.fg, 13); txt(c, f, hp([35, 72, 0]), 'Top view', P.fg, 13, 0, 10); txt(c, f, pp([XPP, 32, 62]), 'Side view (from the left)', P.fg, 13); c.globalAlpha = 1; }
  }
  raf = requestAnimationFrame(frame);
  return { stop() { cancelAnimationFrame(raf); } };
}

window.S3 = { inset, foldScene, solidViewer, story, cam, viewDir, drawModel };
})();
