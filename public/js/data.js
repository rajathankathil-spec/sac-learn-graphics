/* SAC LEARN · Engineering Graphics — course content: syllabus, notes, problems, papers, quiz, flashcards, rules */
(() => {
const B = window.EGB;
const P = {};
/* ---------- problem helpers ---------- */
const sl = (k, l, min, max, u = '', step = 1) => ({ k, l, min, max, u, step });
const SLL = { TL: sl('TL', 'True length', 40, 120, ' mm'), th: sl('th', 'θ with HP', 0, 85, '°'), ph: sl('ph', 'φ with VP', 0, 85, '°'), Ah: sl('Ah', 'A above HP', -40, 50, ' mm'), Ad: sl('Ad', 'A in front of VP', -40, 50, ' mm') };
function def(id, o) { P[id] = { id, ...o }; }
const POLY = { 3: 'triangular', 4: 'square', 5: 'pentagonal', 6: 'hexagonal' };

/* ===================== MODULE 1 ===================== */
def('lines-bis', { title: 'Lines used in engineering drawing', p: {}, noPredict: true, build: () => B.lineTypes() });
def('dims-bis', { title: 'Elements of a dimension', p: {}, noPredict: true, build: () => B.dimensioning() });
def('sym-first', { title: 'First angle projection symbol', p: {}, noPredict: true, build: () => B.symbols('first') });
def('sym-third', { title: 'Third angle projection symbol', p: {}, noPredict: true, build: () => B.symbols('third') });

def('pt-4q', { m: 1, title: 'Points in all four quadrants', marks: 10,
  q: 'Draw the projections of the following points on the same xy line, keeping the projectors 34 mm apart. A: {a1} mm above HP and {a2} mm in front of VP. B: {b1} mm above HP and {b2} mm behind VP. C: {c1} mm below HP and {c2} mm behind VP. D: {d1} mm below HP and {d2} mm in front of VP.',
  p: { a1: 30, a2: 20, b1: 25, b2: 35, c1: 30, c2: 20, d1: 20, d2: 30 }, sl: [sl('a1', 'A above HP', 5, 50, ' mm'), sl('b2', 'B behind VP', 5, 50, ' mm'), sl('c1', 'C below HP', 5, 50, ' mm'), sl('d2', 'D in front of VP', 5, 50, ' mm')],
  build: p => B.points({ pts: [{ n: 'a', h: p.a1, d: p.a2 }, { n: 'b', h: p.b1, d: -p.b2 }, { n: 'c', h: -p.c1, d: -p.c2 }, { n: 'd', h: -p.d1, d: p.d2 }] }) });
def('pt-planes', { m: 1, title: 'Points lying on the planes', marks: 10,
  q: 'Draw the projections of: E, on HP and {e} mm in front of VP; F, on VP and {f} mm above HP; G, on both HP and VP; H, on HP and {hh} mm behind VP; J, on VP and {j} mm below HP.',
  p: { e: 25, f: 30, hh: 20, j: 25 }, sl: [sl('e', 'E in front of VP', 5, 45, ' mm'), sl('f', 'F above HP', 5, 45, ' mm')],
  build: p => B.points({ pts: [{ n: 'e', h: 0, d: p.e }, { n: 'f', h: p.f, d: 0 }, { n: 'g', h: 0, d: 0 }, { n: 'h', h: 0, d: -p.hh }, { n: 'j', h: -p.j, d: 0 }] }) });
def('pt-mix', { m: 1, title: 'Points: practice set', marks: 10,
  q: 'Draw the projections of: P, {p1} mm above HP and {p2} mm in front of VP; Q, {q1} mm below HP and {q2} mm behind VP; R, {r1} mm above HP and {r2} mm behind VP; S, {s1} mm below HP and on VP.',
  p: { p1: 20, p2: 35, q1: 25, q2: 30, r1: 40, r2: 15, s1: 30 },
  build: p => B.points({ pts: [{ n: 'p', h: p.p1, d: p.p2 }, { n: 'q', h: -p.q1, d: -p.q2 }, { n: 'r', h: p.r1, d: -p.r2 }, { n: 's', h: -p.s1, d: 0 }] }) });
def('pt-same', { m: 1, title: 'Two points on one projector', marks: 10,
  q: 'Point M is {m1} mm above HP and {m2} mm in front of VP. Point N is on the same projector, {n1} mm below HP and {n2} mm behind VP. Draw their projections and state the quadrant of each.',
  p: { m1: 35, m2: 25, n1: 20, n2: 40 },
  build: p => B.points({ pts: [{ n: 'm', h: p.m1, d: p.m2 }, { n: 'n', h: -p.n1, d: -p.n2 }], gap: 40 }) });

def('ln-par', { m: 1, title: 'Line parallel to both HP and VP', marks: 10,
  q: 'A line AB, {L} mm long, is parallel to both HP and VP. It is {Ah} mm above HP and {Ad} mm in front of VP. Draw its projections.',
  p: { L: 70, Ah: 30, Ad: 40 }, sl: [sl('L', 'Length', 30, 100, ' mm'), sl('Ah', 'Height above HP', 5, 60, ' mm'), sl('Ad', 'Distance from VP', 5, 60, ' mm')],
  build: p => B.line({ r: 'ends', Ah: p.Ah, Ad: p.Ad, Bh: p.Ah, Bd: p.Ad, dx: p.L }) });
def('ln-perpHP', { m: 1, title: 'Line perpendicular to HP', marks: 10,
  q: 'A line AB, {TL} mm long, is perpendicular to HP and {Ad} mm in front of VP. Its lower end A is {Ah} mm above HP. Draw its projections.',
  p: { TL: 60, Ad: 20, Ah: 10 }, sl: [sl('TL', 'Length', 30, 90, ' mm'), sl('Ad', 'From VP', 5, 50, ' mm')],
  build: p => B.line({ r: 'one', plane: 'HP', ang: 90, TL: p.TL, Ah: p.Ah, Ad: p.Ad }) });
def('ln-perpVP', { m: 1, title: 'Line perpendicular to VP', marks: 10,
  q: 'A line CD, {TL} mm long, is perpendicular to VP and {Ah} mm above HP. Its end C is {Ad} mm in front of VP. Draw its projections.',
  p: { TL: 40, Ah: 15, Ad: 10 }, sl: [sl('TL', 'Length', 20, 80, ' mm'), sl('Ah', 'Above HP', 5, 50, ' mm')],
  build: p => B.line({ r: 'one', plane: 'VP', ang: 90, TL: p.TL, Ah: p.Ah, Ad: p.Ad, nm: ['c', 'd'] }) });
def('ln-incHP', { m: 1, title: 'Line inclined to HP, parallel to VP', marks: 10,
  q: 'A line AB, {TL} mm long, is inclined at {ang}° to HP and parallel to VP. End A is on HP and {Ad} mm in front of VP. Draw its projections.',
  p: { TL: 75, ang: 30, Ad: 20, Ah: 0 }, sl: [SLL.TL, sl('ang', 'θ with HP', 5, 85, '°')],
  build: p => B.line({ r: 'one', plane: 'HP', TL: p.TL, ang: p.ang, Ah: p.Ah, Ad: p.Ad }) });
def('ln-incVP', { m: 1, title: 'Line inclined to VP, parallel to HP', marks: 10,
  q: 'A line AB, {TL} mm long, is inclined at {ang}° to VP and parallel to HP. End A is {Ah} mm above HP and {Ad} mm in front of VP. Draw its projections.',
  p: { TL: 70, ang: 45, Ah: 20, Ad: 10 }, sl: [SLL.TL, sl('ang', 'φ with VP', 5, 85, '°')],
  build: p => B.line({ r: 'one', plane: 'VP', TL: p.TL, ang: p.ang, Ah: p.Ah, Ad: p.Ad }) });
def('ln-tv60', { m: 1, title: 'Find θ from a given top view length', marks: 10,
  q: 'A line AB, 70 mm long, is parallel to VP and inclined to HP. End A is 10 mm above HP and 20 mm in front of VP. Its top view measures {tv} mm. Draw the projections and find θ.',
  p: { tv: 60 }, sl: [sl('tv', 'Top view length', 20, 69, ' mm')],
  build: p => B.line({ r: 'one', plane: 'HP', TL: 70, ang: Math.acos(p.tv / 70) * 180 / Math.PI, Ah: 10, Ad: 20 }) });

def('ln-rot', { m: 1, title: 'Line inclined to both planes', marks: 15,
  q: 'A line AB, {TL} mm long, is inclined at {th}° to HP and {ph}° to VP. End A is {Ah} mm above HP and {Ad} mm in front of VP. Draw its projections and find the apparent inclinations.',
  p: { TL: 80, th: 30, ph: 45, Ah: 15, Ad: 20 }, sl: [SLL.TL, SLL.th, SLL.ph],
  build: p => B.line({ r: 'rot', ...p }) });
def('ln-model2', { m: 1, title: 'Line with θ, φ and traces', marks: 15, src: 'KTU model paper',
  q: 'A line CD of length {TL} mm is inclined at {th}° to HP and {ph}° to VP. The end D is {Ah} mm above HP and {Ad} mm in front of VP. Draw the projections of the line and locate its traces.',
  p: { TL: 65, th: 45, ph: 30, Ah: 50, Ad: 45 }, sl: [SLL.TL, SLL.th, SLL.ph],
  build: p => B.line({ r: 'rot', ...p, sh: -1, sd: -1, traces: true, nm: ['d', 'c'] }) });
def('ln-int2', { m: 1, title: 'Given θ and the plan angle β', marks: 10, src: 'Internal exam, Nov 2024',
  q: 'One end P of a line PQ, {TL} mm long, is {Ah} mm above HP and {Ad} mm in front of VP. The line is inclined at {th}° to HP and its plan is inclined at {be}° to the xy line. Draw the projections of PQ and find its true inclination with VP.',
  p: { TL: 75, Ah: 10, Ad: 20, th: 45, be: 35 }, sl: [SLL.TL, SLL.th, sl('be', 'β (plan with xy)', 5, 85, '°')],
  build: p => B.line({ r: 'thb', ...p, nm: ['p', 'q'] }) });
def('ln-pha', { m: 1, title: 'Given φ and the elevation angle α', marks: 15,
  q: 'A line AB, {TL} mm long, is inclined at {ph}° to VP. Its front view makes {al}° with xy. End A is {Ah} mm above HP and {Ad} mm in front of VP, and B is above A. Draw the projections and find θ.',
  p: { TL: 80, ph: 30, al: 50, Ah: 15, Ad: 10 }, sl: [SLL.TL, SLL.ph, sl('al', 'α (elevation with xy)', 5, 85, '°')],
  build: p => B.line({ r: 'pha', ...p }) });
def('ln-int1', { m: 1, title: 'Given both apparent angles', marks: 10, src: 'Internal exam, Nov 2024',
  q: 'The front view of a line AB is inclined at {al}° to xy and is {fvL} mm long, while its top view is inclined at {be}° to xy. End A is {Ah} mm above HP and {Ad} mm in front of VP. Draw its projections and find its true length and inclinations with HP and VP.',
  p: { al: 50, fvL: 55, be: 60, Ah: 10, Ad: 20 }, sl: [sl('al', 'α', 10, 80, '°'), sl('be', 'β', 10, 80, '°'), sl('fvL', 'Front view length', 30, 90, ' mm')],
  build: p => B.line({ r: 'ab', ...p }) });
def('ln-ese2', { m: 1, title: 'Given the top view length', marks: 15, src: 'KTU ESE, Dec 2024',
  q: 'A line PQ, {TL} mm long, has its end P {Ad} mm in front of VP and {Ah} mm above HP. The top view of the line measures {tvL} mm. The other end Q is {Bd} mm in front of VP and above HP. Draw the projections, measure the front view, find the true inclinations and show the traces.',
  p: { TL: 80, Ad: 10, Ah: 15, tvL: 65, Bd: 20 }, sl: [SLL.TL, sl('tvL', 'Top view length', 30, 110, ' mm'), sl('Bd', 'Q in front of VP', 0, 60, ' mm')],
  build: p => B.line({ r: 'tltv', ...p, traces: true, nm: ['p', 'q'] }) });
def('ln-pr1', { m: 1, title: 'Practice: θ and φ given', marks: 15,
  q: 'A line PQ, {TL} mm long, is inclined at {th}° to HP and {ph}° to VP. End P is {Ah} mm above HP and {Ad} mm in front of VP, and Q is above P and in front of it. Draw the projections and find α and β.',
  p: { TL: 90, th: 35, ph: 25, Ah: 10, Ad: 15 }, sl: [SLL.TL, SLL.th, SLL.ph],
  build: p => B.line({ r: 'rot', ...p, nm: ['p', 'q'] }) });
def('ln-pr2', { m: 1, title: 'Practice: line in a profile plane', marks: 15,
  q: 'A line AB, {TL} mm long, is inclined at {th}° to HP and {ph}° to VP (so θ + φ = 90°). End A is {Ah} mm above HP and {Ad} mm in front of VP. Draw its projections. What do you notice about them?',
  p: { TL: 65, th: 50, ph: 40, Ah: 10, Ad: 15 }, sl: [SLL.TL, SLL.th],
  build: p => B.line({ r: 'rot', ...p, ph: 90 - p.th }) });

def('tl-ends', { m: 1, title: 'True length from the projections', marks: 15,
  q: 'End A of a line AB is {Ah} mm above HP and {Ad} mm in front of VP. End B is {Bh} mm above HP and {Bd} mm in front of VP. The end projectors are {dx} mm apart. Draw the projections and find the true length and true inclinations.',
  p: { Ah: 40, Ad: 20, Bh: 10, Bd: 50, dx: 60 }, sl: [sl('Bh', 'B above HP', 0, 70, ' mm'), sl('Bd', 'B in front of VP', 0, 70, ' mm'), sl('dx', 'Projector distance', 20, 100, ' mm')],
  build: p => B.line({ r: 'ends', ...p }) });
def('tl-quad', { m: 1, title: 'Ends in two quadrants', marks: 15,
  q: 'A point A in the first quadrant is {Ad} mm from VP and {Ah} mm from HP. Point B is in the third quadrant, {bd} mm from VP and {bh} mm from HP. The projectors of A and B are {dx} mm apart. Draw the projections of AB and find its true length and inclinations.',
  p: { Ad: 40, Ah: 20, bd: 40, bh: 30, dx: 80 }, sl: [sl('dx', 'Projector distance', 30, 110, ' mm')],
  build: p => B.line({ r: 'ends', Ah: p.Ah, Ad: p.Ad, Bh: -p.bh, Bd: -p.bd, dx: p.dx, traces: true }) });
def('tl-oranges', { m: 1, title: 'Two oranges across a wall', marks: 10,
  q: 'Two oranges on a tree are 2 m above the ground. One is 4 m from a 0.5 m thick wall; the other is 2.5 m from the wall on the other side. Measured parallel to the wall they are 10 m apart. Find the true distance between them (scale 1:100).',
  p: {}, noPredict: true,
  build: () => { const r = B.line({ r: 'ends', Ah: 20, Ad: 40, Bh: 20, Bd: -30, dx: 100 }); r.steps[2].d = 'Use HP for the ground and VP for the wall face. The second orange is behind the wall: 25 + 5 (wall thickness) = 30 mm behind VP at 1:100.'; r.res.unshift(['True distance (1:100)', (Math.hypot(100, 70) / 100 * 1000 / 10).toFixed(2) + ' m']); return r; } });

def('tr-ese1', { m: 1, title: 'Apparent angles given, find traces', marks: 15, src: 'KTU ESE, Dec 2024',
  q: 'The top and front views of a line AB are inclined at {be}° and {al}° to the xy line. End A is on both HP and VP, and the other end B is {Bh} mm above HP. The line is in the first quadrant. Draw the projections, find the true length and inclinations, and locate the traces.',
  p: { be: 35, al: 45, Bh: 50, Ah: 0, Ad: 0 }, sl: [sl('al', 'α (front view)', 10, 80, '°'), sl('be', 'β (top view)', 10, 80, '°'), sl('Bh', 'B above HP', 20, 80, ' mm')],
  build: p => B.line({ r: 'ab', ...p, traces: true }) });
def('tr-model1', { m: 1, title: 'Traces from two given ends', marks: 15, src: 'KTU model paper',
  q: 'One end C of a line CD is {Ah} mm above HP and {Ad} mm in front of VP. The other end D is {Bh} mm above HP and {Bd} mm in front of VP. The distance between the end projectors is {dx} mm. Draw the projections and locate the traces. Find the true and apparent lengths and inclinations.',
  p: { Ah: 15, Ad: 20, Bh: 60, Bd: 50, dx: 70 }, sl: [sl('Bh', 'D above HP', 20, 90, ' mm'), sl('Bd', 'D in front of VP', 20, 90, ' mm'), sl('dx', 'Projector distance', 30, 110, ' mm')],
  build: p => B.line({ r: 'ends', ...p, traces: true, nm: ['c', 'd'] }) });
def('tr-int3', { m: 1, title: 'φ, front view length and VT given', marks: 10, src: 'Internal exam, Nov 2024',
  q: 'A line AB, inclined at {ph}° to VP, has its ends {Ah} mm and {Bh} mm above HP. The length of its front view is {fvL} mm and its VT is {VTh} mm above HP. Draw its projections, find its true length and true inclination with HP, and locate HT.',
  p: { ph: 45, Ah: 20, Bh: 50, fvL: 70, VTh: 10 }, sl: [sl('ph', 'φ with VP', 10, 70, '°'), sl('fvL', 'Front view length', 40, 100, ' mm')],
  build: p => B.line({ r: 'vtph', ...p }) });
def('tr-pr1', { m: 1, title: 'Practice: traces from θ and φ', marks: 15,
  q: 'A line AB, {TL} mm long, makes {th}° with HP and {ph}° with VP. End A is {Ah} mm above HP and {Ad} mm in front of VP, and B is farther from both planes. Draw the projections and locate HT and VT.',
  p: { TL: 70, th: 30, ph: 40, Ah: 12, Ad: 10 }, sl: [SLL.TL, SLL.th, SLL.ph],
  build: p => B.line({ r: 'rot', ...p, traces: true }) });

/* ===================== MODULE 2 ===================== */
const ST = sp => B.solidStages(sp);
def('so-hexsv', { m: 2, title: 'Hexagonal prism with side view', marks: 15,
  q: 'A hexagonal prism, side of base {s} mm and height {h} mm, rests on its base on HP with one rectangular face parallel to VP and {g} mm in front of it. Draw its front view, top view and side view from the left.',
  p: { s: 25, h: 55, g: 15 }, sl: [sl('s', 'Side of base', 15, 35, ' mm'), sl('h', 'Height', 30, 80, ' mm')],
  build: p => ST({ solid: { type: 'prism', n: 6, side: p.s, h: p.h }, orient: 'edgeF', gap: p.g, sv: true }) });
def('so-sqp', { m: 2, title: 'Square prism, faces equally inclined', marks: 10,
  q: 'A square prism, side of base {s} mm and height {h} mm, rests on its base on HP with all its rectangular faces equally inclined to VP. Draw its projections with a side view.',
  p: { s: 30, h: 50 }, sl: [sl('s', 'Side of base', 15, 40, ' mm'), sl('h', 'Height', 30, 80, ' mm')],
  build: p => ST({ solid: { type: 'prism', n: 4, side: p.s, h: p.h }, orient: 'cornerF', sv: true }) });
def('so-pentVP', { m: 2, title: 'Pentagonal pyramid, base on VP', marks: 10,
  q: 'A pentagonal pyramid, side of base {s} mm and height {h} mm, rests on its base on VP with one side of the base perpendicular to HP. Draw its projections.',
  p: { s: 25, h: 50 }, sl: [sl('s', 'Side of base', 15, 35, ' mm'), sl('h', 'Height', 30, 80, ' mm')],
  build: p => ST({ solid: { type: 'pyramid', n: 5, side: p.s, h: p.h }, rest: 'VP', orient: 'edgeR' }) });
def('so-tet', { m: 2, title: 'Tetrahedron resting on a face', marks: 10,
  q: 'A tetrahedron of {s} mm edges rests on one face on HP with one edge of that face parallel to VP. Draw its projections and a side view.',
  p: { s: 50 }, sl: [sl('s', 'Edge', 30, 70, ' mm')],
  build: p => ST({ solid: { type: 'tet', side: p.s }, orient: 'edgeF', sv: true }) });
def('so-triX', { m: 2, title: 'Triangular prism lying on a face', marks: 10,
  q: 'A triangular prism, side of base {s} mm and length {h} mm, lies on one of its rectangular faces on HP with its axis parallel to VP. Draw its projections.',
  p: { s: 40, h: 70 }, sl: [sl('s', 'Side of base', 25, 55, ' mm'), sl('h', 'Length', 40, 90, ' mm')],
  build: p => ST({ solid: { type: 'prism', n: 3, side: p.s, h: p.h }, rest: 'X', orient: 'edgeF', gap: 10 }) });
def('so-cylX', { m: 2, title: 'Cylinder lying on HP, axis parallel to VP', marks: 10,
  q: 'A cylinder of base diameter {d} mm and axis {h} mm long lies on a generator on HP with its axis parallel to VP. Draw its projections.',
  p: { d: 40, h: 70 }, sl: [sl('d', 'Diameter', 20, 60, ' mm'), sl('h', 'Length', 40, 90, ' mm')],
  build: p => ST({ solid: { type: 'cyl', d: p.d, h: p.h }, rest: 'X', gap: 10 }) });
def('so-conesv', { m: 2, title: 'Cone with side view', marks: 10,
  q: 'A cone of base diameter {d} mm and height {h} mm rests on its base on HP. Draw its front view, top view and side view.',
  p: { d: 50, h: 60 }, sl: [sl('d', 'Base diameter', 30, 70, ' mm'), sl('h', 'Height', 30, 80, ' mm')],
  build: p => ST({ solid: { type: 'cone', d: p.d, h: p.h }, sv: true }) });
def('so-cylVP', { m: 2, title: 'Cylinder, axis perpendicular to VP', marks: 10,
  q: 'A cylinder of base diameter {d} mm and length {h} mm has one end on VP and its axis perpendicular to VP. Its lowest generator is {zg} mm above HP. Draw its projections.',
  p: { d: 40, h: 60, zg: 10 }, sl: [sl('d', 'Diameter', 20, 60, ' mm'), sl('h', 'Length', 30, 80, ' mm')],
  build: p => ST({ solid: { type: 'cyl', d: p.d, h: p.h }, rest: 'VP', zg: p.zg }) });

def('so-sqpyr45', { m: 2, title: 'Square pyramid on a base edge, axis 45° to HP', marks: 15,
  q: 'A square pyramid, side of base {s} mm and height {h} mm, rests on HP on one side of its base. Its axis is inclined at {th}° to HP and parallel to VP. Draw its projections.',
  p: { s: 30, h: 50, th: 45 }, sl: [sl('s', 'Side of base', 20, 40, ' mm'), sl('h', 'Height', 30, 80, ' mm'), sl('th', 'Axis with HP', 10, 80, '°')],
  build: p => ST({ solid: { type: 'pyramid', n: 4, side: p.s, h: p.h }, orient: 'edgeR', s2: { k: 'axis', v: p.th } }) });
def('so-hang', { m: 2, title: 'Pentagonal pyramid hung from a corner', marks: 15,
  q: 'A pentagonal pyramid, side of base {s} mm and height {h} mm, is freely suspended from a corner of its base. Its axis is parallel to VP. Draw its projections.',
  p: { s: 30, h: 50 }, sl: [sl('s', 'Side of base', 20, 40, ' mm'), sl('h', 'Height', 30, 80, ' mm')],
  build: p => { const r = ST({ solid: { type: 'pyramid', n: 5, side: p.s, h: p.h }, orient: 'cornerR', s2: { k: 'hang', a: 0 } }); const m = r.stages[0].m, g = [m.cg[0], m.cg[2]], c = [m.V[0][0], m.V[0][2]], H = B.H; r.steps.splice(3, 0, { t: 'Locate the centre of gravity', d: 'The centre of gravity of a pyramid lies on the axis at one quarter of its height from the base. When the solid hangs freely, the corner and the centre of gravity lie on one vertical line, so the line from the corner to G is what must become vertical.', prims: [H.D(g, { r: 3, c: 'acc' }), H.T(g, "g'", 'w', { c: 'acc' }), H.L(c, g, 'locus')] }); return r; } });
def('so-coneVP', { m: 2, title: 'Cone lying on VP on a generator', marks: 15,
  q: 'A cone of base diameter {d} mm and height {h} mm lies on VP on one of its generators, with its axis parallel to HP. Draw its projections.',
  p: { d: 50, h: 60 }, sl: [sl('d', 'Base diameter', 30, 70, ' mm'), sl('h', 'Height', 40, 80, ' mm')],
  build: p => ST({ solid: { type: 'cone', d: p.d, h: p.h }, rest: 'VP', s2: { k: 'gen' } }) });
def('so-coneHP', { m: 2, title: 'Cone resting on HP on a generator', marks: 15,
  q: 'A cone of base diameter {d} mm and height {h} mm rests on HP on a generator with its axis parallel to VP. Draw its projections.',
  p: { d: 45, h: 60 }, sl: [sl('d', 'Base diameter', 30, 70, ' mm'), sl('h', 'Height', 40, 80, ' mm')],
  build: p => ST({ solid: { type: 'cone', d: p.d, h: p.h }, s2: { k: 'gen' } }) });
def('so-pentcorner', { m: 2, title: 'Pentagonal prism on a base corner', marks: 15,
  q: 'A pentagonal prism, side of base {s} mm and axis {h} mm long, rests on HP on a corner of its base. Its axis is inclined at {th}° to HP and parallel to VP. Draw its projections.',
  p: { s: 25, h: 55, th: 60 }, sl: [sl('s', 'Side of base', 15, 35, ' mm'), sl('th', 'Axis with HP', 10, 80, '°')],
  build: p => ST({ solid: { type: 'prism', n: 5, side: p.s, h: p.h }, orient: 'cornerR', s2: { k: 'axis', v: p.th } }) });
def('so-sqface', { m: 2, title: 'Square pyramid lying on a triangular face', marks: 15,
  q: 'A square pyramid, side of base {s} mm and height {h} mm, lies on one of its triangular faces on HP with its axis parallel to VP. Draw its projections.',
  p: { s: 30, h: 55 }, sl: [sl('s', 'Side of base', 20, 40, ' mm'), sl('h', 'Height', 35, 80, ' mm')],
  build: p => ST({ solid: { type: 'pyramid', n: 4, side: p.s, h: p.h }, orient: 'edgeR', s2: { k: 'face', lat: 0 } }) });
def('so-cylrim', { m: 2, title: 'Cylinder on a point of its rim', marks: 15,
  q: 'A cylinder of diameter {d} mm and height {h} mm rests on HP on a point of its base circle. Its axis is inclined at {th}° to HP and parallel to VP. Draw its projections.',
  p: { d: 40, h: 60, th: 45 }, sl: [sl('d', 'Diameter', 25, 60, ' mm'), sl('th', 'Axis with HP', 10, 80, '°')],
  build: p => ST({ solid: { type: 'cyl', d: p.d, h: p.h }, s2: { k: 'axis', v: p.th } }) });
def('so-hexVP', { m: 2, title: 'Hexagonal prism, axis inclined to VP', marks: 15,
  q: 'A hexagonal prism, side of base {s} mm and axis {h} mm long, has a side of its base on VP. Its axis is inclined at {ph}° to VP and parallel to HP. Draw its projections.',
  p: { s: 20, h: 50, ph: 45 }, sl: [sl('s', 'Side of base', 15, 30, ' mm'), sl('ph', 'Axis with VP', 10, 80, '°')],
  build: p => ST({ solid: { type: 'prism', n: 6, side: p.s, h: p.h }, rest: 'VP', orient: 'edgeR', s2: { k: 'axis', v: p.ph } }) });

def('so-int4', { m: 2, title: 'Pentagonal prism, axis 45° to HP, edge 30° to VP', marks: 10, src: 'Internal exam, Nov 2024',
  q: 'A pentagonal prism of {s} mm base edge and {h} mm height is on HP on one of its base edges so that the axis is inclined at {th}° with HP, and the base edge on which it rests is inclined at {ph}° with VP. Draw the projections of the solid.',
  p: { s: 30, h: 60, th: 45, ph: 30 }, sl: [sl('s', 'Base edge', 20, 35, ' mm'), sl('th', 'Axis with HP', 10, 80, '°'), sl('ph', 'Edge with VP', 0, 90, '°')],
  build: p => ST({ solid: { type: 'prism', n: 5, side: p.s, h: p.h }, orient: 'edgeR', s2: { k: 'axis', v: p.th }, s3: { k: 'edgeTV', a: 0, b: 1, v: p.ph } }) });
def('so-ese3', { m: 2, title: 'Pentagonal prism, axis 30° to HP and 45° to VP', marks: 15, src: 'KTU ESE, Dec 2024',
  q: 'A pentagonal prism with a base edge of {s} mm and axis length of {h} mm is placed with one of its base edges on HP. The axis is inclined at {th}° to HP and {ph}° to VP. Draw the projections of the prism.',
  p: { s: 25, h: 65, th: 30, ph: 45 }, sl: [sl('th', 'Axis with HP', 10, 80, '°'), sl('ph', 'Axis with VP', 5, 80, '°')],
  build: p => ST({ solid: { type: 'prism', n: 5, side: p.s, h: p.h }, orient: 'edgeR', s2: { k: 'axis', v: p.th }, s3: { k: 'axisVP', v: p.ph } }) });
def('so-int5', { m: 2, title: 'Cone on VP on a generator, front view of axis 40°', marks: 10, src: 'Internal exam, Nov 2024 · ESE Dec 2024',
  q: 'A cone of base diameter {d} mm and axis length {h} mm is resting on VP on one of its generators, with the front view of the axis inclined at {al}° to HP. Draw its projections.',
  p: { d: 50, h: 60, al: 40 }, sl: [sl('d', 'Base diameter', 30, 70, ' mm'), sl('h', 'Axis', 40, 80, ' mm'), sl('al', 'Axis (front view) with xy', 5, 85, '°')],
  build: p => ST({ solid: { type: 'cone', d: p.d, h: p.h }, rest: 'VP', s2: { k: 'gen' }, s3: { k: 'axisFV', v: p.al } }) });
def('so-int6', { m: 2, title: 'Square pyramid on a corner, base 30° to the ground', marks: 10, src: 'Internal exam, Nov 2024',
  q: 'A square pyramid of base {s} mm side and axis {h} mm long has a corner of the base on the ground, such that the square base is inclined at {b}° to the ground and the two base edges containing that corner are equally inclined to HP. Draw its projections if the top view of its axis is inclined at {be}° to xy.',
  p: { s: 25, h: 60, b: 30, be: 40 }, sl: [sl('b', 'Base with HP', 10, 80, '°'), sl('be', 'Axis top view with xy', 0, 90, '°')],
  build: p => ST({ solid: { type: 'pyramid', n: 4, side: p.s, h: p.h }, orient: 'cornerR', s2: { k: 'base', v: p.b }, s3: { k: 'axisTV', v: p.be } }) });
def('so-model3', { m: 2, title: 'Cone on a generator, plane of axis 45° to VP', marks: 15, src: 'KTU model paper',
  q: 'A cone of base {d} mm diameter and axis {h} mm long rests on one of its generators on HP. The plane containing that generator and the axis is perpendicular to HP and inclined at {ph}° to VP. Draw its projections when the base is nearer to VP than the vertex.',
  p: { d: 40, h: 70, ph: 45 }, sl: [sl('ph', 'Plane with VP', 5, 85, '°')],
  build: p => { const r = ST({ solid: { type: 'cone', d: p.d, h: p.h }, s2: { k: 'gen' }, s3: { k: 'axisTV', v: p.ph, pick: 'baseNearVP' } }); return r; } });
def('so-model4', { m: 2, title: 'Triangular pyramid on a base corner', marks: 15, src: 'KTU model paper',
  q: 'Draw the projections of a triangular pyramid, {s} mm side of base and height {h} mm, resting on one of the corners of its base on HP, with the slant edge containing that corner at {th}° to HP and the top view of the axis at {be}° to xy.',
  p: { s: 35, h: 60, th: 30, be: 45 }, sl: [sl('th', 'Slant edge with HP', 10, 70, '°'), sl('be', 'Axis top view with xy', 0, 90, '°')],
  build: p => ST({ solid: { type: 'pyramid', n: 3, side: p.s, h: p.h }, orient: 'cornerR', s2: { k: 'slant', a: 0, v: p.th }, s3: { k: 'axisTV', v: p.be } }) });
def('so-hexese', { m: 2, title: 'Hexagonal prism, edge on HP, opposite edge on VP', marks: 15,
  q: 'A hexagonal prism, side of base {s} mm and height {h} mm, rests on HP on one side of its base. Its axis is inclined at {th}° to HP and {ph}° to VP, and the side of the other end face that is opposite the resting side lies on VP. Draw its projections.',
  p: { s: 20, h: 50, th: 30, ph: 60 }, sl: [],
  build: p => ST({ solid: { type: 'prism', n: 6, side: p.s, h: p.h }, orient: 'edgeR', s2: { k: 'axis', v: p.th }, s3: { k: 'axisVP', v: p.ph, touchVP: [9, 10] } }) });
def('so-sqface45', { m: 2, title: 'Square pyramid on a triangular face, edge 45° to VP', marks: 15,
  q: 'A square pyramid, side of base {s} mm and height {h} mm, rests on HP on a triangular face. The base edge of that face is inclined at {ph}° to VP. Draw its projections.',
  p: { s: 30, h: 50, ph: 45 }, sl: [sl('ph', 'Edge with VP', 0, 90, '°')],
  build: p => ST({ solid: { type: 'pyramid', n: 4, side: p.s, h: p.h }, orient: 'edgeR', s2: { k: 'face', lat: 0 }, s3: { k: 'edgeTV', a: 0, b: 1, v: p.ph } }) });
def('so-pr-cyl', { m: 2, title: 'Practice: cylinder inclined to both planes', marks: 15,
  q: 'A cylinder of diameter {d} mm and axis {h} mm long rests on HP on a point of its base circle. The axis is inclined at {th}° to HP and its top view makes {be}° with xy. Draw its projections.',
  p: { d: 40, h: 60, th: 45, be: 30 }, sl: [sl('th', 'Axis with HP', 10, 80, '°'), sl('be', 'Axis top view', 0, 90, '°')],
  build: p => ST({ solid: { type: 'cyl', d: p.d, h: p.h }, s2: { k: 'axis', v: p.th }, s3: { k: 'axisTV', v: p.be } }) });
def('so-pr-hexpyr', { m: 2, title: 'Practice: hexagonal pyramid, axis 30° to HP and 45° to VP', marks: 15,
  q: 'A hexagonal pyramid, side of base {s} mm and axis {h} mm long, rests on HP on one of its base edges. Its axis is inclined at {th}° to HP and {ph}° to VP. Draw its projections.',
  p: { s: 25, h: 60, th: 30, ph: 45 }, sl: [sl('th', 'Axis with HP', 10, 80, '°'), sl('ph', 'Axis with VP', 5, 80, '°')],
  build: p => ST({ solid: { type: 'pyramid', n: 6, side: p.s, h: p.h }, orient: 'edgeR', s2: { k: 'axis', v: p.th }, s3: { k: 'axisVP', v: p.ph } }) });

/* ===================== MODULE 3 ===================== */
const SEC = sp => B.section(sp), DEV = sp => B.development(sp);
def('sc-hz', { m: 3, title: 'Square prism cut by a horizontal plane', marks: 10,
  q: 'A square prism, side of base {s} mm and height {h} mm, rests on its base on HP with all its rectangular faces equally inclined to VP. It is cut by a horizontal section plane through the mid-point of the axis. Draw the front view and the sectional top view.',
  p: { s: 30, h: 60 }, sl: [sl('s', 'Side of base', 20, 40, ' mm'), sl('h', 'Height', 40, 80, ' mm')],
  build: p => SEC({ solid: { type: 'prism', n: 4, side: p.s, h: p.h }, orient: 'cornerF', plane: { t: 'hp', through: { axis: p.h / 2 } } }) });
def('sc-int1', { m: 3, title: 'Square prism cut by a plane 40° to HP', marks: 10, src: 'Internal exam, Dec 2024',
  q: 'A square prism of base side {s} mm and axis length {h} mm is resting on HP on its base, with one side of the base inclined at {e}° to VP. It is cut by a plane inclined at {ang}° to HP and perpendicular to VP, bisecting the axis of the prism. Draw its front view, sectional top view and true shape of section.',
  p: { s: 30, h: 60, e: 25, ang: 40 }, sl: [sl('ang', 'Plane with HP', 10, 70, '°'), sl('e', 'Base side with VP', 0, 45, '°')],
  build: p => SEC({ solid: { type: 'prism', n: 4, side: p.s, h: p.h }, orient: { edgeAng: p.e }, plane: { t: 'aip', ang: p.ang, through: { axis: p.h / 2 } } }) });
def('sc-hexprism', { m: 3, title: 'Hexagonal prism cut through a top corner', marks: 15,
  q: 'A hexagonal prism, side of base {s} mm and height {h} mm, rests on its base on HP with two sides of the base parallel to VP. It is cut by a plane perpendicular to VP and inclined at {ang}° to HP that passes through the right-most corner of the top face. Draw the front view, sectional top view and true shape.',
  p: { s: 25, h: 65, ang: 45 }, sl: [sl('ang', 'Plane with HP', 20, 60, '°')],
  build: p => SEC({ solid: { type: 'prism', n: 6, side: p.s, h: p.h }, orient: 'edgeF', plane: { t: 'aip', ang: p.ang, dir: 1, through: { v: 8 } } }) });
def('sc-pentAVP', { m: 3, title: 'Pentagonal prism cut by a vertical plane', marks: 15,
  q: 'A pentagonal prism, side of base {s} mm and height {h} mm, rests on its base on HP with one side of the base parallel to VP. It is cut by a plane perpendicular to HP and inclined at {ang}° to VP, {dy} mm in front of the axis. Draw the top view, sectional front view and true shape of the section.',
  p: { s: 30, h: 60, ang: 45, dy: 6 }, sl: [sl('ang', 'Plane with VP', 10, 80, '°'), sl('dy', 'In front of the axis', 0, 15, ' mm')],
  build: p => SEC({ solid: { type: 'prism', n: 5, side: p.s, h: p.h }, orient: 'edgeF', plane: { t: 'avp', ang: p.ang, through: { dy: p.dy }, keep: 'back' } }) });
def('sc-cyl', { m: 3, title: 'Cylinder cut by an inclined plane', marks: 15,
  q: 'A cylinder of diameter {d} mm and height {h} mm rests on its base on HP. It is cut by a plane perpendicular to VP and inclined at {ang}° to HP, passing through a point on the axis {z} mm above the base. Draw the front view, sectional top view and true shape.',
  p: { d: 50, h: 70, ang: 45, z: 35 }, sl: [sl('ang', 'Plane with HP', 10, 60, '°'), sl('z', 'Height on the axis', 20, 55, ' mm')],
  build: p => SEC({ solid: { type: 'cyl', d: p.d, h: p.h }, plane: { t: 'aip', ang: p.ang, through: { axis: p.z } } }) });

def('sc-ese5', { m: 3, title: 'Hexagonal pyramid cut through a base corner', marks: 15, src: 'KTU ESE, Dec 2024',
  q: 'A right regular hexagonal pyramid with a base edge of {s} mm and axis length of {h} mm rests on its base on HP, with one base edge parallel to VP. It is cut by a plane passing through the centre of the axis and one corner of the base, which is at the extreme left. The cutting plane is perpendicular to VP. Draw the front view, sectional top view and true shape of the section.',
  p: { s: 30, h: 80 }, sl: [sl('h', 'Axis length', 50, 100, ' mm')],
  build: p => SEC({ solid: { type: 'pyramid', n: 6, side: p.s, h: p.h }, orient: 'edgeF', plane: { t: 'aip', through: { v: 5 }, to: { axis: p.h / 2 } } }) });
def('sc-model5', { m: 3, title: 'Hexagonal pyramid, edge 30° to VP, plane 45° to HP', marks: 15, src: 'Based on the KTU model paper',
  q: 'A hexagonal pyramid of base {s} mm and axis {h} mm rests with its base on HP and an edge of the base inclined at {e}° to VP. It is cut by a plane inclined at {ang}° to HP and perpendicular to VP, bisecting the axis. Draw its top view, sectional front view and true shape of the section.',
  p: { s: 30, h: 70, e: 30, ang: 45 }, sl: [sl('ang', 'Plane with HP', 15, 65, '°'), sl('e', 'Base edge with VP', 0, 60, '°')],
  build: p => SEC({ solid: { type: 'pyramid', n: 6, side: p.s, h: p.h }, orient: { edgeAng: p.e }, plane: { t: 'aip', ang: p.ang, through: { axis: p.h / 2 } } }) });
def('sc-cone', { m: 3, title: 'Truncated cone', marks: 15,
  q: 'A cone, base diameter {d} mm and height {h} mm, rests on its base on HP. It is cut by a plane perpendicular to VP and inclined at {ang}° to HP, through a point on the axis {z} mm above the base, removing the apex. Draw the front view, sectional top view and true shape of the section.',
  p: { d: 50, h: 60, ang: 30, z: 25 }, sl: [sl('ang', 'Plane with HP', 5, 55, '°'), sl('z', 'Height on the axis', 10, 45, ' mm')],
  build: p => SEC({ solid: { type: 'cone', d: p.d, h: p.h }, plane: { t: 'aip', ang: p.ang, through: { axis: p.z } } }) });
def('sc-hyper', { m: 3, title: 'Cone cut parallel to its axis', marks: 15,
  q: 'A cone, base diameter {d} mm and height {h} mm, rests on its base on HP. It is cut by a plane perpendicular to both HP and VP, {x} mm from the axis. Draw the front view, sectional top view and the true shape (on a side view).',
  p: { d: 50, h: 60, x: 6 }, sl: [sl('x', 'Distance from axis', 0, 20, ' mm')],
  build: p => SEC({ solid: { type: 'cone', d: p.d, h: p.h }, plane: { t: 'pp', through: { dx: p.x }, keep: 'left' } }) });
def('sc-sqpyr', { m: 3, title: 'Square pyramid cut by a plane 45° to HP', marks: 15,
  q: 'A square pyramid, side of base {s} mm and height {h} mm, rests on its base on HP with one side of the base parallel to VP. It is cut by a plane perpendicular to VP and inclined at {ang}° to HP, bisecting the axis. Draw the front view, sectional top view and true shape.',
  p: { s: 50, h: 60, ang: 45 }, sl: [sl('ang', 'Plane with HP', 10, 60, '°')],
  build: p => SEC({ solid: { type: 'pyramid', n: 4, side: p.s, h: p.h }, orient: 'edgeF', plane: { t: 'aip', ang: p.ang, through: { axis: p.h / 2 } } }) });
def('sc-pentpyrAVP', { m: 3, title: 'Pentagonal pyramid cut by a vertical plane', marks: 15,
  q: 'A pentagonal pyramid, side of base {s} mm and height {h} mm, rests on its base on HP with one side of the base parallel to VP. It is cut by a plane perpendicular to HP and inclined at {ang}° to VP, {dy} mm in front of the axis. Draw the top view, sectional front view and true shape.',
  p: { s: 35, h: 65, ang: 30, dy: 8 }, sl: [sl('ang', 'Plane with VP', 10, 80, '°'), sl('dy', 'In front of the axis', 0, 18, ' mm')],
  build: p => SEC({ solid: { type: 'pyramid', n: 5, side: p.s, h: p.h }, orient: 'edgeF', plane: { t: 'avp', ang: p.ang, through: { dy: p.dy }, keep: 'back' } }) });
def('sc-parab', { m: 3, title: 'Cone cut parallel to a generator', marks: 15,
  q: 'A cone, base diameter {d} mm and height {h} mm, rests on its base on HP. It is cut by a plane perpendicular to VP and parallel to the extreme right generator, passing through a point on the axis {z} mm above the base. Draw the sectional top view and true shape.',
  p: { d: 50, h: 60, z: 25 }, sl: [sl('z', 'Height on the axis', 10, 45, ' mm')],
  build: p => SEC({ solid: { type: 'cone', d: p.d, h: p.h }, plane: { t: 'aip', ang: Math.atan2(p.h, p.d / 2) * 180 / Math.PI, dir: -1, through: { axis: p.z } } }) });

def('dv-sq', { m: 3, title: 'Development of a square prism', marks: 10,
  q: 'Draw the development of the lateral surface of a square prism, side of base {s} mm and height {h} mm, resting on its base on HP with its rectangular faces equally inclined to VP.',
  p: { s: 30, h: 50 }, sl: [sl('s', 'Side of base', 20, 40, ' mm'), sl('h', 'Height', 30, 70, ' mm')],
  build: p => DEV({ solid: { type: 'prism', n: 4, side: p.s, h: p.h }, orient: 'cornerF' }) });
def('dv-model6', { m: 3, title: 'Truncated pentagonal prism', marks: 15, src: 'KTU model paper',
  q: 'A pentagonal prism, side of base {s} mm and altitude {h} mm, rests on its base on HP such that one side of the base is parallel to VP and nearer to the observer. It is cut by a plane inclined at {ang}° to HP, perpendicular to VP and passing through the centre of the axis. Draw the development of the lateral surface of the truncated prism.',
  p: { s: 25, h: 50, ang: 45 }, sl: [sl('ang', 'Plane with HP', 10, 60, '°')],
  build: p => DEV({ solid: { type: 'prism', n: 5, side: p.s, h: p.h }, orient: 'edgeF', plane: { t: 'aip', ang: p.ang, through: { axis: p.h / 2 } }, seam: 2 }) });
def('dv-ese6', { m: 3, title: 'Cylinder cut by a 30° plane', marks: 15, src: 'Based on KTU ESE, Dec 2024',
  q: 'A cylinder of {d} mm diameter and {h} mm height rests on its base on HP. It is cut by a plane perpendicular to VP and inclined at {ang}° to HP, passing through the extreme right point of the base. Draw the development of the lateral surface of the lower part.',
  p: { d: 50, h: 70, ang: 30 }, sl: [sl('ang', 'Plane with HP', 10, 50, '°'), sl('d', 'Diameter', 30, 60, ' mm')],
  build: p => DEV({ solid: { type: 'cyl', d: p.d, h: p.h }, plane: { t: 'aip', ang: p.ang, dir: -1, through: { v: 0 } } }) });
def('dv-hex', { m: 3, title: 'Hexagonal prism cut by an inclined plane', marks: 15,
  q: 'A hexagonal prism, side of base {s} mm and height {h} mm, rests on its base on HP with two sides of the base perpendicular to VP. It is cut by a plane perpendicular to VP and inclined at {ang}° to HP, through a point on the axis {z} mm above the base. Develop the lateral surface of the lower part.',
  p: { s: 25, h: 60, ang: 30, z: 35 }, sl: [sl('ang', 'Plane with HP', 10, 50, '°'), sl('z', 'Height on the axis', 20, 50, ' mm')],
  build: p => DEV({ solid: { type: 'prism', n: 6, side: p.s, h: p.h }, orient: 'edgeR', plane: { t: 'aip', ang: p.ang, through: { axis: p.z } } }) });
def('dv-cylfull', { m: 3, title: 'Development of a cylinder', marks: 10,
  q: 'Draw the development of the lateral surface of a cylinder of diameter {d} mm and height {h} mm.',
  p: { d: 40, h: 60 }, sl: [sl('d', 'Diameter', 20, 60, ' mm'), sl('h', 'Height', 30, 80, ' mm')],
  build: p => DEV({ solid: { type: 'cyl', d: p.d, h: p.h } }) });

def('dv-int2', { m: 3, title: 'Truncated pentagonal pyramid', marks: 10, src: 'Internal exam, Dec 2024',
  q: 'A right regular pentagonal pyramid of {s} mm base side and height {h} mm rests on the ground on its base with one of its base edges parallel to VP. It is cut by a plane perpendicular to VP and inclined at {ang}° to HP, meeting the axis {a} mm from the vertex. Draw the development of the truncated pyramid.',
  p: { s: 30, h: 70, ang: 35, a: 20 }, sl: [sl('ang', 'Plane with HP', 10, 50, '°'), sl('a', 'From the vertex', 10, 40, ' mm')],
  build: p => DEV({ solid: { type: 'pyramid', n: 5, side: p.s, h: p.h }, orient: 'edgeF', plane: { t: 'aip', ang: p.ang, through: { fromApex: p.a } } }) });
def('dv-int3', { m: 3, title: 'The ant on the sugar jar', marks: 10, src: 'Internal exam, Dec 2024',
  q: 'A sugar jar is a right circular cone of base diameter {d} mm and height {h} mm resting on its base on HP. An ant starts from the extreme right end of the base, moves around the jar and returns to its starting point. Find the shortest path it can take and show it in the front and top views.',
  p: { d: 90, h: 140 }, sl: [sl('d', 'Base diameter', 50, 100, ' mm'), sl('h', 'Height', 90, 160, ' mm')], noPredict: true,
  build: p => B.antPath({ solid: { type: 'cone', d: p.d, h: p.h } }) });
def('dv-cone', { m: 3, title: 'Truncated cone', marks: 15,
  q: 'A cone, base diameter {d} mm and height {h} mm, rests on its base on HP. It is cut by a plane perpendicular to VP and inclined at {ang}° to HP, passing through a point on the base circle. Draw the development of the part containing the base.',
  p: { d: 50, h: 70, ang: 60 }, sl: [sl('ang', 'Plane with HP', 20, 65, '°')],
  build: p => DEV({ solid: { type: 'cone', d: p.d, h: p.h }, plane: { t: 'aip', ang: p.ang, dir: -1, through: { v: 0 } } }) });
def('dv-sqpyr', { m: 3, title: 'Square pyramid cut by an inclined plane', marks: 15,
  q: 'A square pyramid, side of base {s} mm and height {h} mm, rests on its base on HP with all base edges equally inclined to VP. It is cut by a plane perpendicular to VP and inclined at {ang}° to HP, bisecting the axis. Develop the lateral surface of the part containing the base.',
  p: { s: 40, h: 60, ang: 30 }, sl: [sl('ang', 'Plane with HP', 10, 55, '°')],
  build: p => DEV({ solid: { type: 'pyramid', n: 4, side: p.s, h: p.h }, orient: 'cornerF', plane: { t: 'aip', ang: p.ang, through: { axis: p.h / 2 } } }) });
def('dv-hexpyr', { m: 3, title: 'Hexagonal pyramid frustum', marks: 15,
  q: 'A hexagonal pyramid, side of base {s} mm and height {h} mm, rests on its base on HP with two base edges parallel to VP. It is cut by a horizontal plane {z} mm above the base. Draw the development of the lateral surface of the frustum.',
  p: { s: 25, h: 65, z: 30 }, sl: [sl('z', 'Height of the cut', 10, 55, ' mm')],
  build: p => DEV({ solid: { type: 'pyramid', n: 6, side: p.s, h: p.h }, orient: 'edgeF', plane: { t: 'hp', through: { axis: p.z } } }) });
def('dv-conefull', { m: 3, title: 'Development of a cone', marks: 10,
  q: 'Draw the development of the lateral surface of a cone of base diameter {d} mm and height {h} mm.',
  p: { d: 50, h: 60 }, sl: [sl('d', 'Base diameter', 30, 70, ' mm'), sl('h', 'Height', 30, 90, ' mm')],
  build: p => DEV({ solid: { type: 'cone', d: p.d, h: p.h } }) });

/* ===================== MODULE 4 ===================== */
const ISO = (parts, mode, views) => B.iso(parts, { mode, views });
def('is-4c', { m: 4, title: 'Four-centre method for an isometric circle', marks: 10, noPredict: true,
  q: 'Draw the isometric view of a circle of {d} mm diameter lying on a horizontal face, using the four-centre method.',
  p: { d: 60, iso: 0 }, sl: [sl('d', 'Diameter', 30, 90, ' mm')],
  build: p => B.fourCentre(p) });
def('is-cube', { m: 4, title: 'Isometric projection of a cube', marks: 10,
  q: 'Draw the isometric projection of a cube of {a} mm side resting on HP.',
  p: { a: 50 }, sl: [sl('a', 'Side', 30, 70, ' mm')],
  build: p => ISO([{ t: 'box', a: p.a, h: p.a }], 'proj') });
def('is-pentpyr', { m: 4, title: 'Pentagonal pyramid', marks: 10,
  q: 'A pentagonal pyramid, side of base {s} mm and height {h} mm, rests on its base on HP with one side of the base parallel to VP. Draw its isometric view.',
  p: { s: 30, h: 60 }, sl: [sl('s', 'Side of base', 20, 40, ' mm'), sl('h', 'Height', 30, 80, ' mm')],
  build: p => ISO([{ t: 'pyramid', n: 5, side: p.s, h: p.h, orient: 'edgeF' }], 'view') });
def('is-hexprism', { m: 4, title: 'Hexagonal prism', marks: 10,
  q: 'Draw the isometric projection of a hexagonal prism, side of base {s} mm and height {h} mm, resting on its base on HP with two sides of the base parallel to VP.',
  p: { s: 25, h: 50 }, sl: [sl('s', 'Side of base', 15, 35, ' mm'), sl('h', 'Height', 30, 80, ' mm')],
  build: p => ISO([{ t: 'prism', n: 6, side: p.s, h: p.h, orient: 'edgeF' }], 'proj') });
def('is-cyl', { m: 4, title: 'Cylinder', marks: 10,
  q: 'Draw the isometric view of a cylinder of diameter {d} mm and height {h} mm resting on its base on HP.',
  p: { d: 50, h: 60 }, sl: [sl('d', 'Diameter', 30, 70, ' mm'), sl('h', 'Height', 30, 90, ' mm')],
  build: p => ISO([{ t: 'cyl', d: p.d, h: p.h }], 'view') });
def('is-frustum', { m: 4, title: 'Frustum of a cone', marks: 10,
  q: 'Draw the isometric view of a frustum of a cone with base diameter {d} mm, top diameter {d2} mm and height {h} mm.',
  p: { d: 50, d2: 25, h: 50 }, sl: [sl('d', 'Base diameter', 30, 70, ' mm'), sl('d2', 'Top diameter', 10, 45, ' mm')],
  build: p => ISO([{ t: 'cfrustum', d: p.d, d2: p.d2, h: p.h }], 'view') });
def('is-sqpyr', { m: 4, title: 'Square pyramid', marks: 10,
  q: 'Draw the isometric projection of a square pyramid, side of base {s} mm and height {h} mm, resting on its base on HP with the sides of the base parallel to the axes.',
  p: { s: 40, h: 60 }, sl: [sl('s', 'Side of base', 20, 50, ' mm')],
  build: p => ISO([{ t: 'pyramid', n: 4, side: p.s, h: p.h, orient: 'edgeF' }], 'proj') });
def('is-cone', { m: 4, title: 'Cone', marks: 10,
  q: 'Draw the isometric projection of a cone of base diameter {d} mm and height {h} mm resting on its base on HP.',
  p: { d: 50, h: 60 }, sl: [sl('d', 'Base diameter', 30, 70, ' mm')],
  build: p => ISO([{ t: 'cone', d: p.d, h: p.h }], 'proj') });

def('ic-int4', { m: 4, title: 'Cylinder with a sphere on top', marks: 10, src: 'Internal exam, Dec 2024',
  q: 'A cylinder with a base diameter of {d} mm and a height of {h} mm rests on its base on HP. It is surmounted centrally by a sphere of diameter {ds} mm. Draw the isometric projection of the solids.',
  p: { d: 60, h: 120, ds: 50 }, sl: [sl('ds', 'Sphere diameter', 30, 70, ' mm')],
  build: p => ISO([{ t: 'cyl', d: p.d, h: p.h }, { t: 'sphere', d: p.ds }], 'proj') });
def('ic-int5', { m: 4, title: 'Hemisphere on a cube', marks: 10, src: 'Internal exam, Dec 2024',
  q: 'A hemisphere of radius {r} mm rests centrally on a cube of {a} mm side such that the circular face of the hemisphere is on top. Draw the isometric projection of the solids.',
  p: { r: 25, a: 60 }, sl: [sl('r', 'Hemisphere radius', 15, 30, ' mm')],
  build: p => ISO([{ t: 'box', a: p.a, h: p.a }, { t: 'hemi', d: 2 * p.r, up: false }], 'proj') });
def('ic-int6', { m: 4, title: 'Cone on a square slab', marks: 10, src: 'Internal exam, Dec 2024',
  q: 'A cone of base diameter {d} mm and axis length {h} mm is mounted centrally on top of a square slab of side {a} mm and thickness {t} mm. Draw the isometric view of the solids.',
  p: { d: 40, h: 50, a: 60, t: 15 }, sl: [sl('d', 'Cone diameter', 20, 60, ' mm'), sl('h', 'Cone height', 30, 80, ' mm')],
  build: p => ISO([{ t: 'box', a: p.a, h: p.t }, { t: 'cone', d: p.d, h: p.h }], 'view') });
def('ic-ese7', { m: 4, title: 'Hemisphere on a square prism', marks: 15, src: 'Based on KTU ESE, Dec 2024',
  q: 'A hemisphere of radius {r} mm rests centrally on the top of a square prism of base side {a} mm and height {h} mm. The circular face of the hemisphere is facing upwards. Draw the isometric projection of the solids.',
  p: { r: 30, a: 70, h: 40 }, sl: [sl('r', 'Hemisphere radius', 15, 35, ' mm'), sl('h', 'Prism height', 20, 70, ' mm')],
  build: p => ISO([{ t: 'box', a: p.a, h: p.h }, { t: 'hemi', d: 2 * p.r, up: false }], 'proj') });
def('ic-ese8', { m: 4, title: 'Pentagonal pyramid on a cylinder', marks: 15, src: 'KTU ESE, Dec 2024',
  q: 'Draw the isometric view of a pentagonal pyramid of base side {s} mm and height {h} mm resting with its base centrally on top of a cylinder of diameter {d} mm and height {hc} mm, such that one of the base edges of the pyramid is perpendicular to VP.',
  p: { s: 30, h: 50, d: 80, hc: 30 }, sl: [sl('h', 'Pyramid height', 30, 80, ' mm')],
  build: p => ISO([{ t: 'cyl', d: p.d, h: p.hc }, { t: 'pyramid', n: 5, side: p.s, h: p.h, orient: 'edgeR' }], 'view') });
def('ic-model7', { m: 4, title: 'Pentagonal pyramid on a cylinder (model paper)', marks: 15, src: 'KTU model paper',
  q: 'Draw the isometric view of a pentagonal pyramid, side of base {s} mm and height {h} mm, which rests centrally on a cylinder of diameter {d} mm and height {hc} mm.',
  p: { s: 20, h: 50, d: 60, hc: 20 }, sl: [],
  build: p => ISO([{ t: 'cyl', d: p.d, h: p.hc }, { t: 'pyramid', n: 5, side: p.s, h: p.h, orient: 'edgeF' }], 'view') });
def('ic-model8', { m: 4, title: 'Cone on a square slab (model paper)', marks: 15, src: 'KTU model paper',
  q: 'A cone of diameter {d} mm and height {h} mm is surmounted over a square slab of {a} mm side and {t} mm thickness on HP, such that the edges of the square slab are parallel to VP. Draw the isometric projection of the combination.',
  p: { d: 50, h: 60, a: 60, t: 20 }, sl: [],
  build: p => ISO([{ t: 'box', a: p.a, h: p.t }, { t: 'cone', d: p.d, h: p.h }], 'proj') });
def('ic-frsph', { m: 4, title: 'Sphere on a frustum', marks: 15,
  q: 'Draw the isometric projection of a sphere of diameter {ds} mm placed centrally on the top face of a frustum of a cone. The frustum has a base diameter of {d} mm, top diameter {d2} mm and height {h} mm.',
  p: { ds: 48, d: 60, d2: 48, h: 40 }, sl: [sl('ds', 'Sphere diameter', 30, 60, ' mm')],
  build: p => ISO([{ t: 'cfrustum', d: p.d, d2: p.d2, h: p.h }, { t: 'sphere', d: p.ds }], 'proj') });
def('ic-hemiup', { m: 4, title: 'Hemisphere with its dome up on a cylinder', marks: 15,
  q: 'A hemisphere of diameter {dh} mm rests with its flat face centrally on top of a cylinder of diameter {d} mm and height {h} mm. Draw the isometric projection.',
  p: { dh: 50, d: 60, h: 50 }, sl: [sl('dh', 'Hemisphere diameter', 30, 60, ' mm')],
  build: p => ISO([{ t: 'cyl', d: p.d, h: p.h }, { t: 'hemi', d: p.dh, up: true }], 'proj') });
def('ic-pr1', { m: 4, title: 'Practice: sphere on a hexagonal prism', marks: 15,
  q: 'A sphere of diameter {ds} mm rests centrally on top of a hexagonal prism, side of base {s} mm and height {h} mm, which stands on its base on HP with two base edges parallel to VP. Draw the isometric projection.',
  p: { ds: 40, s: 30, h: 50 }, sl: [sl('ds', 'Sphere diameter', 20, 50, ' mm')],
  build: p => ISO([{ t: 'prism', n: 6, side: p.s, h: p.h, orient: 'edgeF' }, { t: 'sphere', d: p.ds }], 'proj') });
def('ic-pr2', { m: 4, title: 'Practice: three-part combination', marks: 15,
  q: 'A square slab {a} mm side and {t} mm thick carries a cylinder of diameter {d} mm and height {h} mm centrally on top, and the cylinder carries a cone of the same diameter and {hc} mm height. Draw the isometric view.',
  p: { a: 70, t: 15, d: 40, h: 40, hc: 40 }, sl: [],
  build: p => ISO([{ t: 'box', a: p.a, h: p.t }, { t: 'cyl', d: p.d, h: p.h }, { t: 'cone', d: p.d, h: p.hc }], 'view') });
def('cad-plate', { m: 4, title: 'A dimensioned plate in AutoCAD', cad: true, noPredict: true, p: {}, build: () => B.cadPlate() });


/* ===================== PROBLEMS FROM THE COLLEGE NOTES ===================== */
const T = (id, o) => def(id, { src: 'College notes', ...o });
/* Module 1 */
T('n-ln1', { m: 1, title: 'Line in the first quadrant, θ and φ given', marks: 15,
  q: 'A line AB, {TL} mm long, is inclined at {th}° to HP and {ph}° to VP. End A is {Ah} mm above HP and {Ad} mm in front of VP. Draw the projections of the line.',
  p: { TL: 90, th: 30, ph: 40, Ah: 20, Ad: 30 }, sl: [SLL.TL, SLL.th, SLL.ph], build: p => B.line({ r: 'rot', ...p }) });
T('n-ln2', { m: 1, title: 'Line in the third quadrant', marks: 15,
  q: 'A line AB, {TL} mm long, is inclined at {th}° to HP and {ph}° to VP. End A is {Ah} mm below HP and {Ad} mm behind VP, and B is farther from both planes. Draw its projections.',
  p: { TL: 80, th: 30, ph: 45, Ah: -20, Ad: -25 }, sl: [SLL.TL, SLL.th, SLL.ph], build: p => B.line({ r: 'rot', ...p, sh: -1, sd: -1 }) });
T('n-ln3', { m: 1, title: 'Both ends given, find the true length', marks: 15,
  q: 'End A of a line AB is {Ah} mm above HP and {Ad} mm in front of VP. End B is {Bh} mm above HP and {Bd} mm in front of VP. The end projectors are {dx} mm apart. Draw the projections and find the true length and true inclinations.',
  p: { Ah: 25, Ad: 20, Bh: 50, Bd: 65, dx: 55 }, sl: [sl('Bh', 'B above HP', 0, 80, ' mm'), sl('dx', 'Projector distance', 20, 100, ' mm')], build: p => B.line({ r: 'ends', ...p }) });
T('n-ln4', { m: 1, title: 'Top view length given', marks: 15,
  q: 'A line AB, {TL} mm long, has its top view {tvL} mm long. End A is {Ah} mm above HP and {Ad} mm in front of VP, and end B is {Bd} mm in front of VP. Draw its projections and find θ and φ.',
  p: { TL: 80, tvL: 55, Ah: 15, Ad: 20, Bd: 45 }, sl: [sl('tvL', 'Top view length', 40, 75, ' mm')], build: p => B.line({ r: 'tltv', ...p }) });
T('n-ln5', { m: 1, title: 'θ and the plan angle β given', marks: 15,
  q: 'A line AB, {TL} mm long, is inclined at {th}° to HP, and its top view makes {be}° with xy. End A is {Ah} mm above HP and {Ad} mm in front of VP. Draw the projections and find φ.',
  p: { TL: 70, th: 40, be: 30, Ah: 15, Ad: 20 }, sl: [SLL.TL, SLL.th, sl('be', 'β (plan with xy)', 10, 80, '°')], build: p => B.line({ r: 'thb', ...p }) });
T('n-ln6', { m: 1, title: 'Apparent angles α and β given', marks: 15,
  q: 'The front view and top view of a line AB make {al}° and {be}° with xy. End A is on HP and VP, and B is {Bh} mm above HP in the first quadrant. Draw the projections and find the true length, θ and φ.',
  p: { al: 35, be: 45, Bh: 45, Ah: 0, Ad: 0 }, sl: [sl('al', 'α (front view)', 10, 70, '°'), sl('be', 'β (top view)', 10, 70, '°')], build: p => B.line({ r: 'ab', ...p }) });
T('n-tr1', { m: 1, title: 'Traces of a line between two quadrants', marks: 15,
  q: 'End A of a line AB is {a1} mm below HP and {a2} mm behind VP. End B is {Bh} mm above HP and {Bd} mm in front of VP. The end projectors are {dx} mm apart. Draw the projections and locate HT and VT.',
  p: { a1: 25, a2: 30, Bh: 50, Bd: 40, dx: 40 }, sl: [sl('dx', 'Projector distance', 20, 90, ' mm')], build: p => B.line({ r: 'ends', Ah: -p.a1, Ad: -p.a2, Bh: p.Bh, Bd: p.Bd, dx: p.dx, traces: true }) });
T('n-tr2', { m: 1, title: 'Traces of a line starting on HP', marks: 15,
  q: 'A line AB, {TL} mm long, is inclined at {th}° to HP and {ph}° to VP. End A is on HP and {Ad} mm in front of VP. Draw the projections and locate its traces.',
  p: { TL: 100, th: 45, ph: 30, Ah: 0, Ad: 15 }, sl: [SLL.TL, SLL.th, SLL.ph], build: p => B.line({ r: 'rot', ...p, traces: true }) });
T('n-ladder', { m: 1, title: 'Ladder against a wall', marks: 10, noPredict: true,
  q: 'A ladder {L} m long stands on the ground {f} m from a vertical wall and leans against it. Draw its projections to a scale of 1:50, taking the ground as HP and the wall as VP, and find the height reached on the wall.',
  p: { L: 3.2, f: 2.5 }, build: p => { const d = p.f * 20, h = Math.sqrt(p.L * p.L - p.f * p.f) * 20; const r = B.line({ r: 'ends', Ah: 0, Ad: d, Bh: h, Bd: 0, dx: 0.001 }); r.res.unshift(['Height on the wall (1:50)', (h * 50 / 1000).toFixed(2) + ' m']); return r; } });
/* Module 2 */
const SO = (id, title, q, p, sls, solid, extra, marks = 15) => T(id, { m: 2, title, marks, q, p, sl: sls, build: pp => ST({ solid: solid(pp), ...extra(pp) }) });
SO('n-so1', 'Triangular prism on a base edge, edge 45° to VP',
  'A triangular prism of base edge {s} mm and length {h} mm has a base edge on HP, with the axis inclined at {th}° to HP. The base edge on which it rests is inclined at {ph}° to VP. Draw its projections.',
  { s: 30, h: 50, th: 35, ph: 45 }, [sl('th', 'Axis with HP', 10, 80, '°'), sl('ph', 'Edge with VP', 0, 90, '°')], p => ({ type: 'prism', n: 3, side: p.s, h: p.h }),
  p => ({ orient: 'edgeR', s2: { k: 'axis', v: p.th }, s3: { k: 'edgeTV', a: 0, b: 1, v: p.ph } }));
SO('n-so2', 'Square pyramid on a base edge, edge 45° to VP',
  'A square pyramid of base edge {s} mm and height {h} mm has its axis inclined at {th}° to HP. One of its base edges is on HP and is inclined at {ph}° to VP. Draw its projections.',
  { s: 40, h: 60, th: 40, ph: 45 }, [sl('th', 'Axis with HP', 10, 80, '°'), sl('ph', 'Edge with VP', 0, 90, '°')], p => ({ type: 'pyramid', n: 4, side: p.s, h: p.h }),
  p => ({ orient: 'edgeR', s2: { k: 'axis', v: p.th }, s3: { k: 'edgeTV', a: 0, b: 1, v: p.ph } }));
SO('n-so3', 'Pentagonal pyramid on a base corner, slant edge inclined',
  'A pentagonal pyramid of base edge {s} mm and height {h} mm rests on a corner of its base. The slant edge through that corner is inclined at {th}° to HP, and its top view is inclined at {be}° to xy. Draw the projections.',
  { s: 30, h: 60, th: 50, be: 30 }, [sl('th', 'Slant edge with HP', 20, 70, '°'), sl('be', 'Its top view with xy', 0, 80, '°')], p => ({ type: 'pyramid', n: 5, side: p.s, h: p.h }),
  p => ({ orient: 'cornerR', s2: { k: 'slant', a: 0, v: p.th }, s3: { k: 'edgeTV', a: 0, b: 5, v: p.be } }));
SO('n-so4', 'Hexagonal prism, top view of the axis inclined',
  'A hexagonal prism, side of base {s} mm and axis {h} mm, rests on an edge of its base on HP with its axis inclined at {th}° to HP. The top view of the axis is inclined at {be}° to xy. Draw its projections.',
  { s: 30, h: 80, th: 45, be: 40 }, [sl('th', 'Axis with HP', 10, 80, '°'), sl('be', 'Axis top view with xy', 0, 90, '°')], p => ({ type: 'prism', n: 6, side: p.s, h: p.h }),
  p => ({ orient: 'edgeR', s2: { k: 'axis', v: p.th }, s3: { k: 'axisTV', v: p.be } }));
SO('n-so5', 'Hexagonal prism, axis inclined to both planes',
  'A hexagonal prism, side of base {s} mm and axis {h} mm, rests on an edge of its base on HP. Its axis is inclined at {th}° to HP and {ph}° to VP. Draw its projections.',
  { s: 30, h: 80, th: 45, ph: 40 }, [sl('th', 'Axis with HP', 10, 80, '°'), sl('ph', 'Axis with VP', 5, 80, '°')], p => ({ type: 'prism', n: 6, side: p.s, h: p.h }),
  p => ({ orient: 'edgeR', s2: { k: 'axis', v: p.th }, s3: { k: 'axisVP', v: p.ph } }));
SO('n-so6', 'Cone on a point of its base, top view inclined',
  'A cone of base diameter {d} mm and height {h} mm rests on a point of its base on HP. The axis is inclined at {th}° to HP and the top view of the axis makes {be}° with xy. Draw the projections.',
  { d: 40, h: 60, th: 40, be: 45 }, [sl('th', 'Axis with HP', 10, 80, '°'), sl('be', 'Axis top view with xy', 0, 90, '°')], p => ({ type: 'cone', d: p.d, h: p.h }),
  p => ({ s2: { k: 'axis', v: p.th }, s3: { k: 'axisTV', v: p.be } }));
SO('n-so7', 'Cone on a generator, axis plane inclined to VP',
  'A cone of base diameter {d} mm and height {h} mm lies on a generator on HP. The vertical plane containing the axis is inclined at {be}° to VP. Draw its projections.',
  { d: 40, h: 60, be: 40 }, [sl('be', 'Axis top view with xy', 0, 90, '°')], p => ({ type: 'cone', d: p.d, h: p.h }),
  p => ({ s2: { k: 'gen' }, s3: { k: 'axisTV', v: p.be } }));
SO('n-so8', 'Cylinder with its base inclined to HP',
  'A cylinder of diameter {d} mm and height {h} mm rests on HP on a point of its base. The base makes {b}° with HP and the top view of the axis makes {be}° with xy. Draw its projections.',
  { d: 40, h: 60, b: 60, be: 35 }, [sl('b', 'Base with HP', 10, 80, '°'), sl('be', 'Axis top view with xy', 0, 90, '°')], p => ({ type: 'cyl', d: p.d, h: p.h }),
  p => ({ s2: { k: 'base', v: p.b }, s3: { k: 'axisTV', v: p.be } }));
SO('n-so9', 'Hexagonal pyramid on a triangular face',
  'A hexagonal pyramid of base edge {s} mm and height {h} mm lies on a triangular face on HP. The base edge of that face is inclined at {ph}° to VP. Draw its projections.',
  { s: 30, h: 60, ph: 50 }, [sl('ph', 'Edge with VP', 0, 90, '°')], p => ({ type: 'pyramid', n: 6, side: p.s, h: p.h }),
  p => ({ orient: 'edgeR', s2: { k: 'face', lat: 0 }, s3: { k: 'edgeTV', a: 0, b: 1, v: p.ph } }));
SO('n-so10', 'Pyramid hanging from a corner, axis inclined to VP',
  'A square pyramid of base edge {s} mm and height {h} mm hangs freely from a corner of its base. The axis is inclined at {ph}° to VP. Draw its projections.',
  { s: 40, h: 60, ph: 30 }, [sl('ph', 'Axis with VP', 5, 80, '°')], p => ({ type: 'pyramid', n: 4, side: p.s, h: p.h }),
  p => ({ orient: 'cornerR', s2: { k: 'hang', a: 0 }, s3: { k: 'axisVP', v: p.ph } }));
SO('n-so11', 'Cone on a point of its base circle on VP',
  'A cone of base diameter {d} mm and height {h} mm touches VP at a point on its base circle. The axis is inclined at {ph}° to VP and its front view makes {al}° with xy. Draw its projections.',
  { d: 40, h: 60, ph: 30, al: 45 }, [sl('ph', 'Axis with VP', 10, 80, '°'), sl('al', 'Axis front view with xy', 0, 90, '°')], p => ({ type: 'cone', d: p.d, h: p.h }),
  p => ({ rest: 'VP', s2: { k: 'axis', v: p.ph }, s3: { k: 'axisFV', v: p.al } }));
/* Module 3 */
const SC = (id, title, q, p, sls, spec, marks = 15) => T(id, { m: 3, title, marks, q, p, sl: sls, build: pp => SEC(spec(pp)) });
SC('n-sc1', 'Pentagonal pyramid cut bisecting the axis',
  'A pentagonal pyramid of base side {s} mm and height {h} mm rests on its base on HP with one base edge perpendicular to VP. It is cut by a plane perpendicular to VP and inclined at {ang}° to HP, bisecting the axis. Draw the front view, sectional top view and true shape of the section.',
  { s: 30, h: 60, ang: 45 }, [sl('ang', 'Plane with HP', 15, 65, '°')], p => ({ solid: { type: 'pyramid', n: 5, side: p.s, h: p.h }, orient: 'edgeR', plane: { t: 'aip', ang: p.ang, through: { axis: p.h / 2 } } }));
SC('n-sc2', 'Hexagonal pyramid cut near the vertex',
  'A hexagonal pyramid of base side {s} mm and axis {h} mm rests on its base on HP with two base edges parallel to VP. It is cut by a plane perpendicular to VP and inclined at {ang}° to HP, meeting the axis {a} mm from the vertex. Draw the elevation, sectional plan and true shape.',
  { s: 30, h: 60, ang: 30, a: 25 }, [sl('ang', 'Plane with HP', 10, 60, '°'), sl('a', 'From the vertex', 10, 45, ' mm')], p => ({ solid: { type: 'pyramid', n: 6, side: p.s, h: p.h }, orient: 'edgeF', plane: { t: 'aip', ang: p.ang, through: { axis: p.h - p.a } } }));
SC('n-sc3', 'Cylinder cut bisecting the axis',
  'A cylinder of diameter {d} mm and height {h} mm rests on its base on HP. It is cut by a plane perpendicular to VP and inclined at {ang}° to HP, bisecting the axis. Draw the projections of the cut solid and the true shape.',
  { d: 40, h: 60, ang: 30 }, [sl('ang', 'Plane with HP', 10, 60, '°')], p => ({ solid: { type: 'cyl', d: p.d, h: p.h }, plane: { t: 'aip', ang: p.ang, through: { axis: p.h / 2 } } }));
SC('n-sc4', 'Cylinder cut through the base',
  'A cylinder of diameter {d} mm and height {h} mm rests on its base on HP. It is cut by a plane perpendicular to VP and inclined at {ang}° to HP, meeting the axis {z} mm from the base. Draw the projections of the cut solid and the true shape.',
  { d: 40, h: 60, ang: 50, z: 45 }, [sl('ang', 'Plane with HP', 20, 70, '°'), sl('z', 'Height on the axis', 20, 55, ' mm')], p => ({ solid: { type: 'cyl', d: p.d, h: p.h }, plane: { t: 'aip', ang: p.ang, through: { axis: p.z } } }));
SC('n-sc5', 'Cone cut, true shape an ellipse',
  'A cone of base diameter {d} mm and height {h} mm rests on its base on HP. It is cut by a plane perpendicular to VP and inclined at {ang}° to HP, passing through the extreme left point of the base. Draw the projections of the cut solid and the true shape.',
  { d: 50, h: 60, ang: 50 }, [sl('ang', 'Plane with HP', 20, 55, '°')], p => ({ solid: { type: 'cone', d: p.d, h: p.h }, plane: { t: 'aip', ang: p.ang, dir: -1, through: { v: 0 } } }));
SC('n-sc6', 'Pentagonal pyramid cut by a vertical plane',
  'A pentagonal pyramid of base side {s} mm and height {h} mm rests on its base on HP with one base edge perpendicular to VP. It is cut by a plane perpendicular to HP and inclined at {ang}° to VP, {dy} mm from the axis. Draw the top view, sectional front view and true shape.',
  { s: 30, h: 60, ang: 30, dy: 10 }, [sl('ang', 'Plane with VP', 10, 80, '°'), sl('dy', 'From the axis', 0, 15, ' mm')], p => ({ solid: { type: 'pyramid', n: 5, side: p.s, h: p.h }, orient: 'edgeR', plane: { t: 'avp', ang: p.ang, through: { dy: p.dy }, keep: 'back' } }));
SC('n-sc7', 'Hexagonal pyramid cut by a plane perpendicular to both',
  'A hexagonal pyramid of base side {s} mm and axis {h} mm rests on its base on HP with two base edges perpendicular to VP. It is cut by a plane perpendicular to both HP and VP, {dx} mm to the left of the axis. Draw the sectional side view, plan and elevation.',
  { s: 30, h: 60, dx: 15 }, [sl('dx', 'Left of the axis', 0, 25, ' mm')], p => ({ solid: { type: 'pyramid', n: 6, side: p.s, h: p.h }, orient: 'edgeR', plane: { t: 'pp', through: { dx: p.dx }, keep: 'left' } }));
SC('n-sc8', 'Cone cut by a vertical plane, hyperbola',
  'A cone of base diameter {d} mm and axis {h} mm rests on its base on HP. It is cut by a vertical plane parallel to VP, {dy} mm in front of the axis. Draw the sectional front view, top view and true shape.',
  { d: 50, h: 60, dy: 10 }, [sl('dy', 'In front of the axis', 0, 20, ' mm')], p => ({ solid: { type: 'cone', d: p.d, h: p.h }, plane: { t: 'avp', ang: 0, through: { dy: p.dy }, keep: 'back' } }));
SC('n-sc9', 'Square prism cut, plane meeting the axis near the top',
  'A square prism of base edge {s} mm and height {h} mm rests on its base on HP with two rectangular faces equally inclined to VP. It is cut by a plane perpendicular to VP and inclined at {ang}° to HP, meeting the axis {a} mm from the top. Draw the elevation, sectional plan and true shape.',
  { s: 40, h: 70, ang: 55, a: 15 }, [sl('ang', 'Plane with HP', 15, 70, '°'), sl('a', 'From the top', 5, 40, ' mm')], p => ({ solid: { type: 'prism', n: 4, side: p.s, h: p.h }, orient: 'cornerF', plane: { t: 'aip', ang: p.ang, through: { axis: p.h - p.a } } }));
const DV = (id, title, q, p, sls, spec, marks = 15) => T(id, { m: 3, title, marks, q, p, sl: sls, build: pp => DEV(spec(pp)) });
DV('n-dv1', 'Square prism cut bisecting the axis',
  'A square prism of base side {s} mm and height {h} mm rests on its base on HP with a base edge parallel to VP. It is cut by a plane inclined at {ang}° to HP that bisects the axis. Draw the sectional top view and the development of the lateral surface of the lower portion.',
  { s: 40, h: 70, ang: 45 }, [sl('ang', 'Plane with HP', 10, 60, '°')], p => ({ solid: { type: 'prism', n: 4, side: p.s, h: p.h }, orient: 'edgeF', plane: { t: 'aip', ang: p.ang, through: { axis: p.h / 2 } } }));
DV('n-dv2', 'Pentagonal prism cut bisecting the axis',
  'A pentagonal prism of base side {s} mm and height {h} mm rests on its base on HP with two base edges parallel to VP. It is cut by a plane inclined at {ang}° to HP bisecting the axis. Draw the sectional top view and the development of the lower portion.',
  { s: 30, h: 70, ang: 45 }, [sl('ang', 'Plane with HP', 10, 60, '°')], p => ({ solid: { type: 'prism', n: 5, side: p.s, h: p.h }, orient: 'edgeF', plane: { t: 'aip', ang: p.ang, through: { axis: p.h / 2 } }, seam: 2 }));
DV('n-dv3', 'Hexagonal prism cut bisecting the axis',
  'A hexagonal prism of base side {s} mm and height {h} mm rests on its base on HP with two base edges perpendicular to VP. It is cut by a plane inclined at {ang}° to HP bisecting the axis. Draw the sectional top view and the development of the lower portion.',
  { s: 30, h: 70, ang: 30 }, [sl('ang', 'Plane with HP', 10, 60, '°')], p => ({ solid: { type: 'prism', n: 6, side: p.s, h: p.h }, orient: 'edgeR', plane: { t: 'aip', ang: p.ang, through: { axis: p.h / 2 } } }));
DV('n-dv4', 'Cylinder cut through a point on the axis',
  'A cylinder of diameter {d} mm and axis {h} mm rests on its base on HP. It is cut by a plane perpendicular to VP and inclined at {ang}° to HP, passing through a point on the axis {a} mm from the top. Draw the front view, sectional top view and development of the lateral surface.',
  { d: 40, h: 60, ang: 45, a: 20 }, [sl('ang', 'Plane with HP', 10, 65, '°'), sl('a', 'From the top', 5, 40, ' mm')], p => ({ solid: { type: 'cyl', d: p.d, h: p.h }, plane: { t: 'aip', ang: p.ang, through: { axis: p.h - p.a } } }));
DV('n-dv5', 'Cylinder cut through the top point of the axis',
  'A cylinder of diameter {d} mm and axis {h} mm rests on its base on HP. It is cut by a plane perpendicular to VP and inclined at {ang}° to HP, passing through the top point of the axis. Draw the front view, sectional top view and development.',
  { d: 40, h: 60, ang: 60 }, [sl('ang', 'Plane with HP', 10, 70, '°')], p => ({ solid: { type: 'cyl', d: p.d, h: p.h }, plane: { t: 'aip', ang: p.ang, through: { axis: p.h } } }));
DV('n-dv6', 'Square pyramid cut bisecting the axis',
  'A square pyramid of base {s} mm and height {h} mm rests on its base on HP with a base edge parallel to VP. It is cut by a plane bisecting the axis and inclined at {ang}° to HP. Draw the front view, sectional top view and development of the lower portion.',
  { s: 40, h: 60, ang: 45 }, [sl('ang', 'Plane with HP', 10, 55, '°')], p => ({ solid: { type: 'pyramid', n: 4, side: p.s, h: p.h }, orient: 'edgeF', plane: { t: 'aip', ang: p.ang, through: { axis: p.h / 2 } } }));
DV('n-dv7', 'Frustum of a square pyramid',
  'A square pyramid of base side {s} mm rests on its base on HP with two base sides parallel to VP. A plane parallel to the base cuts it {z} mm above the base, leaving a top face of side {t} mm. Draw the development of the lateral surface of the frustum.',
  { s: 40, z: 50, t: 20 }, [sl('z', 'Height of the frustum', 20, 70, ' mm')], p => ({ solid: { type: 'pyramid', n: 4, side: p.s, h: p.z * p.s / (p.s - p.t) }, orient: 'edgeF', plane: { t: 'hp', through: { axis: p.z } } }));
DV('n-dv8', 'Cone cut bisecting the axis',
  'A cone of base diameter {d} mm and height {h} mm rests on its base on HP. It is cut by a plane bisecting the axis and inclined at {ang}° to HP. Draw the front view, sectional top view and development of the lateral surface of the lower portion.',
  { d: 50, h: 60, ang: 30 }, [sl('ang', 'Plane with HP', 5, 55, '°')], p => ({ solid: { type: 'cone', d: p.d, h: p.h }, plane: { t: 'aip', ang: p.ang, through: { axis: p.h / 2 } } }));
/* Module 4 */
const IS = (id, title, q, p, sls, parts, mode = 'proj', marks = 10) => T(id, { m: 4, title, marks, q, p, sl: sls, build: pp => ISO(parts(pp), mode) });
IS('n-is1', 'Cube on a square slab', 'A cube of edge {a} mm is placed on a square slab of side {w} mm and thickness {t} mm. The axes coincide. Draw the isometric projection.',
  { a: 40, w: 60, t: 20 }, [sl('a', 'Cube edge', 25, 55, ' mm')], p => [{ t: 'box', a: p.w, h: p.t }, { t: 'box', a: p.a, h: p.a }]);
IS('n-is2', 'Square pyramid on a hexagonal prism', 'A square pyramid of base {s} mm and height {h} mm stands on a hexagonal slab of side {e} mm and thickness {t} mm. The axes coincide. Draw the isometric projection.',
  { s: 24, h: 40, e: 30, t: 20 }, [sl('h', 'Pyramid height', 25, 60, ' mm')], p => [{ t: 'prism', n: 6, side: p.e, h: p.t, orient: 'edgeF' }, { t: 'pyramid', n: 4, side: p.s, h: p.h, orient: 'edgeF' }], 'view');
IS('n-is3', 'Cone on a cylindrical slab', 'A cone of base diameter {d} mm and height {h} mm stands on a cylindrical slab of diameter {D} mm and thickness {t} mm. The axes coincide. Draw the isometric view.',
  { d: 30, h: 45, D: 50, t: 20 }, [sl('h', 'Cone height', 25, 70, ' mm')], p => [{ t: 'cyl', d: p.D, h: p.t }, { t: 'cone', d: p.d, h: p.h }], 'view');
IS('n-is4', 'Toy: cone on a hemisphere', 'A toy is a cone of height {h} mm placed on a hemisphere, both of diameter {d} mm, with their circular faces together. Draw the isometric projection.',
  { d: 50, h: 70 }, [sl('h', 'Cone height', 40, 90, ' mm')], p => [{ t: 'hemi', d: p.d, up: false }, { t: 'cone', d: p.d, h: p.h }]);
IS('n-is5', 'Square pyramid on a hemisphere', 'A square pyramid of base {s} mm and height {h} mm rests with its base centrally on a hemisphere of diameter {d} mm. Draw the isometric projection.',
  { s: 24, h: 40, d: 50 }, [sl('h', 'Pyramid height', 25, 60, ' mm')], p => [{ t: 'hemi', d: p.d, up: false }, { t: 'pyramid', n: 4, side: p.s, h: p.h, orient: 'edgeF' }]);
IS('n-is6', 'Cone on a rectangular block', 'A right circular cone of diameter {d} mm and height {h} mm rests symmetrically on a rectangular block {a} mm × {b} mm and {t} mm high. Draw the isometric projection.',
  { d: 50, h: 70, a: 50, b: 40, t: 30 }, [sl('h', 'Cone height', 40, 90, ' mm')], p => [{ t: 'box', a: p.a, b: p.b, h: p.t }, { t: 'cone', d: p.d, h: p.h }], 'view');
IS('n-is7', 'Sphere on a square block', 'A sphere of diameter {d} mm rests centrally on a square block of side {a} mm and height {t} mm. Draw the isometric view of the combination.',
  { d: 60, a: 70, t: 20 }, [sl('d', 'Sphere diameter', 30, 70, ' mm')], p => [{ t: 'box', a: p.a, h: p.t }, { t: 'sphere', d: p.d }]);
IS('n-is8', 'Sphere on a cylinder', 'A sphere of diameter {d} mm is placed centrally on a cylindrical slab of diameter {D} mm and height {t} mm. Draw the isometric projection.',
  { d: 40, D: 50, t: 20 }, [sl('d', 'Sphere diameter', 25, 50, ' mm')], p => [{ t: 'cyl', d: p.D, h: p.t }, { t: 'sphere', d: p.d }]);
IS('n-is9', 'Sphere on a hexagonal block', 'A sphere of radius {r} mm rests centrally on a hexagonal block of side {e} mm and height {t} mm. Draw the isometric view of the combination.',
  { r: 20, e: 30, t: 20 }, [sl('r', 'Sphere radius', 12, 30, ' mm')], p => [{ t: 'prism', n: 6, side: p.e, h: p.t, orient: 'edgeF' }, { t: 'sphere', d: 2 * p.r }]);
IS('n-is10', 'Hemispherical bowl on a bucket', 'A hemispherical bowl of diameter {d} mm, circular face up, is placed centrally on a frustum of a cone of base diameter {D} mm, top diameter {d2} mm and height {h} mm. Draw the isometric projection.',
  { d: 40, D: 50, d2: 30, h: 50 }, [sl('h', 'Frustum height', 30, 70, ' mm')], p => [{ t: 'cfrustum', d: p.D, d2: p.d2, h: p.h }, { t: 'hemi', d: p.d, up: true }]);
IS('n-is11', 'Rivet head', 'A rivet head is a hemisphere of diameter {D} mm placed centrally on a cylindrical shank of diameter {d} mm and height {h} mm. Draw the isometric projection.',
  { D: 50, d: 30, h: 60 }, [sl('h', 'Shank height', 30, 80, ' mm')], p => [{ t: 'cyl', d: p.d, h: p.h }, { t: 'hemi', d: p.D, up: true }]);
IS('n-is12', 'Sphere on a sphere', 'A sphere of diameter {d} mm is placed on top of another sphere of diameter {D} mm. Draw the isometric projection.',
  { d: 30, D: 50 }, [sl('d', 'Upper sphere', 20, 45, ' mm')], p => [{ t: 'sphere', d: p.D }, { t: 'sphere', d: p.d }]);


/* ===================== PAST PAPERS: MAY 2025, DEC 2025, MAY 2026 ===================== */
const PQ = (id, m, title, src, q, p, sls, build, marks = 15) => def(id, { m, title, marks, src, q, p, sl: sls, build });
const fvtv = (TL, tv, fv) => { const dx = Math.sqrt(Math.max(0, fv * fv + tv * tv - TL * TL)); return { dx, dh: Math.sqrt(Math.max(0, fv * fv - dx * dx)), dd: Math.sqrt(Math.max(0, tv * tv - dx * dx)) }; };
const M25 = 'KTU ESE, May 2025', D25 = 'KTU ESE, Dec 2025', M26 = 'KTU ESE, May 2026';
/* May 2025 */
PQ('m25-1', 1, 'Line with TL, top view and front view lengths', M25, 'A line MN, {TL} mm long, has a top view of {tv} mm and a front view of {fv} mm. End M is {Ah} mm above HP and {Ad} mm in front of VP. Draw the projections, determine the true and apparent inclinations and locate the traces. The line is in the first quadrant.',
  { TL: 75, tv: 65, fv: 55, Ah: 20, Ad: 10 }, [sl('tv', 'Top view length', 45, 74, ' mm'), sl('fv', 'Front view length', 45, 74, ' mm')],
  p => { const f = fvtv(p.TL, p.tv, p.fv); return B.line({ r: 'ends', Ah: p.Ah, Ad: p.Ad, Bh: p.Ah + f.dh, Bd: p.Ad + f.dd, dx: f.dx, traces: true, nm: ['m', 'n'] }); });
PQ('m25-2', 1, 'Front view inclined 40°, both views 55 mm', M25, 'End C of a line CD is {Ah} mm above HP and {Ad} mm in front of VP. Its front view is {fv} mm long and inclined at {al}° to xy, and its top view is {tv} mm long. Find the true length and inclinations and locate the traces. The line is in the first quadrant.',
  { Ah: 10, Ad: 20, fv: 55, al: 40, tv: 55 }, [sl('al', 'α (front view)', 15, 70, '°')],
  p => { const dx = p.fv * Math.cos(p.al * Math.PI / 180), dh = p.fv * Math.sin(p.al * Math.PI / 180), dd = Math.sqrt(Math.max(0, p.tv * p.tv - dx * dx)); return B.line({ r: 'ends', Ah: p.Ah, Ad: p.Ad, Bh: p.Ah + dh, Bd: p.Ad + dd, dx, traces: true, nm: ['c', 'd'] }); });
PQ('m25-3', 2, 'Pentagonal prism on a corner, slant edge 45° and 45°', M25, 'A pentagonal prism, side of base {s} mm and axis {h} mm, rests on a base corner on HP with its slant edge inclined at {th}° to HP and {ph}° to VP. Draw the projections.',
  { s: 30, h: 80, th: 45, ph: 45 }, [sl('th', 'Edge with HP', 10, 80, '°'), sl('ph', 'Edge with VP', 5, 80, '°')],
  p => ST({ solid: { type: 'prism', n: 5, side: p.s, h: p.h }, orient: 'cornerR', s2: { k: 'axis', v: p.th }, s3: { k: 'axisVP', v: p.ph } }));
PQ('m25-4', 2, 'Pentagonal pyramid, axis 45° to HP and 40° to VP', M25, 'A pentagonal pyramid of base edge {s} mm and height {h} mm rests on HP on a base edge with its axis inclined at {th}° to HP and {ph}° to VP. Draw its projections.',
  { s: 30, h: 50, th: 45, ph: 40 }, [sl('th', 'Axis with HP', 10, 80, '°'), sl('ph', 'Axis with VP', 5, 80, '°')],
  p => ST({ solid: { type: 'pyramid', n: 5, side: p.s, h: p.h }, orient: 'edgeR', s2: { k: 'axis', v: p.th }, s3: { k: 'axisVP', v: p.ph } }));
PQ('m25-5', 3, 'Cylinder cut 10 mm below the top', M25, 'A cylinder of height {h} mm and diameter {d} mm rests on its base on HP. It is cut by a plane perpendicular to VP, inclined at {ang}° to HP, cutting the axis {a} mm below the top face. Draw the projections of the cut cylinder and the true shape of the section.',
  { h: 60, d: 50, ang: 40, a: 10 }, [sl('ang', 'Plane with HP', 15, 60, '°'), sl('a', 'Below the top', 5, 40, ' mm')],
  p => SEC({ solid: { type: 'cyl', d: p.d, h: p.h }, plane: { t: 'aip', ang: p.ang, through: { axis: p.h - p.a } } }));
PQ('m25-6', 3, 'Truncated cone, development', M25, 'A right circular cone of base diameter {d} mm and height {h} mm rests on its base on HP. A plane perpendicular to VP and inclined at {ang}° to HP cuts the cone, bisecting its axis. Draw the development of the truncated cone.',
  { d: 50, h: 60, ang: 30 }, [sl('ang', 'Plane with HP', 10, 50, '°')], p => DEV({ solid: { type: 'cone', d: p.d, h: p.h }, plane: { t: 'aip', ang: p.ang, through: { axis: p.h / 2 } } }));
PQ('m25-7', 4, 'Sphere on a cylindrical slab', M25, 'A sphere of {ds} mm diameter is kept centrally on top of a cylindrical slab of {d} mm diameter and {t} mm thickness. Draw the isometric view of the combination.',
  { ds: 70, d: 60, t: 10 }, [sl('ds', 'Sphere diameter', 40, 80, ' mm')], p => ISO([{ t: 'cyl', d: p.d, h: p.t }, { t: 'sphere', d: p.ds }], 'view'));
PQ('m25-8', 4, 'Sphere off-centre on a rectangular block', M25, 'A sphere of {r} mm radius is kept on top of a rectangular block {L} mm long, {W} mm wide and {t} mm thick. The sphere rests at a point {e} mm from each of two adjacent top edges. Draw the isometric projection of the combination.',
  { r: 25, L: 80, W: 60, t: 15, e: 30 }, [sl('e', 'From the edges', 25, 40, ' mm')], p => ISO([{ t: 'box', a: p.L, b: p.W, h: p.t }, { t: 'sphere', d: 2 * p.r, off: [p.e - p.L / 2, p.e - p.W / 2] }]));
/* December 2025 */
PQ('d25-1', 1, 'Line from a point on HP, θ 30° and φ 45°', D25, 'End C of a line CD is on HP and {Ad} mm in front of VP. The line, {TL} mm long, is inclined at {th}° to HP and {ph}° to VP. Draw its projections, find the apparent lengths and inclinations, and locate the traces.',
  { TL: 80, th: 30, ph: 45, Ah: 0, Ad: 25 }, [SLL.TL, SLL.th, SLL.ph], p => B.line({ r: 'rot', ...p, traces: true, nm: ['c', 'd'] }));
PQ('d25-2', 1, 'Line from TL, top view and front view lengths', D25, 'End P of a line PQ, {TL} mm long, is {Ah} mm above HP and {Ad} mm in front of VP. Its top view is {tv} mm and its front view {fv} mm long. Draw the projections, find the true inclinations and mark the traces.',
  { TL: 60, tv: 50, fv: 40, Ah: 15, Ad: 20 }, [sl('tv', 'Top view length', 35, 59, ' mm'), sl('fv', 'Front view length', 35, 59, ' mm')],
  p => { const f = fvtv(p.TL, p.tv, p.fv); return B.line({ r: 'ends', Ah: p.Ah, Ad: p.Ad, Bh: p.Ah + f.dh, Bd: p.Ad + f.dd, dx: f.dx, traces: true, nm: ['p', 'q'] }); });
PQ('d25-3', 2, 'Hexagonal pyramid on a base corner', D25, 'A hexagonal pyramid of base side {s} mm and axis {h} mm rests on a base corner on HP. Its axis is inclined at {th}° to HP and the top view of the axis is inclined at {be}° to VP. The apex is away from VP and towards the right.',
  { s: 30, h: 60, th: 30, be: 45 }, [sl('th', 'Axis with HP', 10, 80, '°'), sl('be', 'Axis top view with xy', 0, 90, '°')],
  p => ST({ solid: { type: 'pyramid', n: 6, side: p.s, h: p.h }, orient: 'cornerR', s2: { k: 'axis', v: p.th }, s3: { k: 'axisTV', v: p.be } }));
PQ('d25-5', 3, 'Development of a cut pentagonal pyramid', D25, 'A pentagonal pyramid of base edge {s} mm and height {h} mm rests on its base on HP with a base edge parallel to VP. A plane inclined at {ang}° to HP, perpendicular to VP, passes through the mid-point of the axis. The top portion is removed. Draw the development of the remaining portion.',
  { s: 30, h: 60, ang: 40 }, [sl('ang', 'Plane with HP', 10, 55, '°')], p => DEV({ solid: { type: 'pyramid', n: 5, side: p.s, h: p.h }, orient: 'edgeF', plane: { t: 'aip', ang: p.ang, through: { axis: p.h / 2 } } }));
PQ('d25-6', 3, 'Square prism cut through a body diagonal', D25, 'A square prism of base side {s} mm and axis {h} mm rests on its base on HP with a base edge inclined at {e}° to VP. It is cut by a plane perpendicular to VP, inclined to HP and passing through a body diagonal. Draw its front view, sectional top view and true shape. Find the inclination of the plane with xy.',
  { s: 35, h: 65, e: 45 }, [sl('e', 'Base edge with VP', 0, 60, '°')],
  p => SEC({ solid: { type: 'prism', n: 4, side: p.s, h: p.h }, orient: { edgeAng: p.e }, plane: { t: 'aip', through: { v: 0 }, to: { v: 6 } } }));
PQ('d25-7', 4, 'Square pyramid on a hemisphere', D25, 'Draw the isometric view of a square pyramid of base side {s} mm and height {h} mm resting with its base centrally on the circular face of a hemisphere of diameter {d} mm.',
  { s: 24, h: 40, d: 50 }, [sl('h', 'Pyramid height', 25, 60, ' mm')], p => ISO([{ t: 'hemi', d: p.d, up: false }, { t: 'pyramid', n: 4, side: p.s, h: p.h, orient: 'edgeF' }], 'view'));
PQ('d25-8', 4, 'Cylinder on a square plate', D25, 'A cylinder of base diameter {d} mm and axis length {h} mm is placed centrally on the top of a square plate of side {a} mm and thickness {t} mm. Draw the isometric view of the combination.',
  { d: 40, h: 55, a: 55, t: 18 }, [sl('h', 'Cylinder height', 30, 80, ' mm')], p => ISO([{ t: 'box', a: p.a, h: p.t }, { t: 'cyl', d: p.d, h: p.h }], 'view'));
/* May 2026 */
PQ('m26-1', 1, 'Line from a point on VP', M26, 'A line AB, {TL} mm long, is inclined at {ph}° to VP and {th}° to HP. One end is {Ah} mm above HP and in VP. Draw the projections, measure the front view and top view, and determine the inclinations.',
  { TL: 100, th: 30, ph: 45, Ah: 30, Ad: 0 }, [SLL.TL, SLL.th, SLL.ph], p => B.line({ r: 'rot', ...p }));
PQ('m26-2', 1, 'Line from the first to the second quadrant', M26, 'End P of a line PQ, {TL} mm long, is {Ah} mm above HP and {Ad} mm in front of VP. The line is inclined at {th}° to HP and {ph}° to VP. P is in the first quadrant and Q in the second. Draw the projections, indicate the traces and find the apparent inclinations.',
  { TL: 100, th: 45, ph: 30, Ah: 30, Ad: 20 }, [SLL.TL, SLL.th, SLL.ph], p => B.line({ r: 'rot', ...p, sd: -1, traces: true, nm: ['p', 'q'] }));
PQ('m26-3', 2, 'Cube resting on an edge', M26, 'A cube of {s} mm side rests with one of its edges on HP so that a square face containing that edge is inclined at {b}° to HP. The edge on which it rests is inclined at {ph}° to VP. Draw its projections.',
  { s: 30, b: 30, ph: 60 }, [sl('b', 'Face with HP', 10, 80, '°'), sl('ph', 'Edge with VP', 0, 90, '°')],
  p => ST({ solid: { type: 'prism', n: 4, side: p.s, h: p.s }, orient: 'edgeR', s2: { k: 'base', v: p.b }, s3: { k: 'edgeTV', a: 0, b: 1, v: p.ph } }));
PQ('m26-4', 2, 'Pentagonal pyramid lying on VP', M26, 'A pentagonal pyramid of base side {s} mm and axis {h} mm rests on VP on a base edge, with the triangular face containing that edge lying on VP. The front view of the axis makes {al}° with xy. Draw the projections with the vertex nearer to HP.',
  { s: 30, h: 70, al: 45 }, [sl('al', 'Axis front view with xy', 10, 80, '°')],
  p => ST({ solid: { type: 'pyramid', n: 5, side: p.s, h: p.h }, rest: 'VP', orient: 'edgeR', s2: { k: 'face', lat: 0 }, s3: { k: 'axisFV', v: p.al } }));
PQ('m26-5', 3, 'Cone cut by a plane 60° to VP', M26, 'A cone of base diameter {d} mm and axis {h} mm stands on its base on the ground. It is cut by a plane perpendicular to HP and inclined at {ang}° to VP, {dy} mm from the top view of the axis and in front of it. Draw the sectional elevation and the true shape of the section.',
  { d: 60, h: 80, ang: 60, dy: 8 }, [sl('ang', 'Plane with VP', 20, 85, '°'), sl('dy', 'From the axis', 0, 20, ' mm')],
  p => SEC({ solid: { type: 'cone', d: p.d, h: p.h }, plane: { t: 'avp', ang: p.ang, through: { dy: p.dy }, keep: 'back' } }));
PQ('m26-6', 3, 'Square pyramid cut at 45°, development', M26, 'A square pyramid of base side {s} mm and axis {h} mm has its base on HP with all base edges equally inclined to VP. A plane perpendicular to VP and inclined at {ang}° to HP bisects the axis. Draw the sectional top view and the development of the lateral surface of the remaining solid.',
  { s: 40, h: 70, ang: 45 }, [sl('ang', 'Plane with HP', 10, 60, '°')], p => DEV({ solid: { type: 'pyramid', n: 4, side: p.s, h: p.h }, orient: 'cornerF', plane: { t: 'aip', ang: p.ang, through: { axis: p.h / 2 } } }));
PQ('m26-7', 4, 'Pyramid on a cube on a cylindrical slab', M26, 'A cylindrical slab {D} mm in diameter and {t} mm thick is surmounted by a cube of {a} mm side. On top of the cube rests a square pyramid of altitude {h} mm and base side {s} mm. The axes coincide. Draw the isometric view.',
  { D: 75, t: 20, a: 37, h: 37, s: 25 }, [sl('h', 'Pyramid height', 20, 60, ' mm')], p => ISO([{ t: 'cyl', d: p.D, h: p.t }, { t: 'box', a: p.a, h: p.a }, { t: 'pyramid', n: 4, side: p.s, h: p.h, orient: 'edgeF' }], 'view'));
PQ('m26-8', 4, 'Pyramid on a cylinder on a square block', M26, 'A square pyramid rests centrally on a cylindrical block, which rests centrally on a square block. The pyramid has a base of {s} mm side and a {h} mm axis, the cylinder is {d} mm in diameter and {t} mm thick, and the square block is {a} mm side and {t2} mm thick. Draw the isometric projection.',
  { s: 25, h: 40, d: 50, t: 20, a: 70, t2: 15 }, [sl('h', 'Pyramid height', 25, 60, ' mm')], p => ISO([{ t: 'box', a: p.a, h: p.t2 }, { t: 'cyl', d: p.d, h: p.t }, { t: 'pyramid', n: 4, side: p.s, h: p.h, orient: 'edgeF' }]));

/* ===================== SYLLABUS AND NOTES ===================== */
const D = id => `<div class="embed" data-draw="${id}"></div>`, A = id => `<div class="embed" data-anim="${id}"></div>`;
const MOD = [
{ n: 1, title: 'Points, lines and traces', short: 'Points and lines', hours: 9, sum: 'Drawing standards, the principle of projection, points in the four quadrants, lines inclined to one or both planes, true length and true inclinations, and traces.',
  topics: [
  { id: 'intro', title: 'Drawing practice: lines, lettering and dimensions', internal: true, sum: 'Why engineers draw, the BIS line types, and how to dimension a drawing. This part is assessed only internally.', chips: ['BIS SP 46', 'Line types', 'Dimensioning'],
    take: ['Engineering drawing is the language engineers use to describe shape and size without ambiguity.', 'BIS SP 46 (2003) is the Indian code of practice for technical drawing.', 'Use thick lines for visible outlines and thin lines for construction, dimensions and hatching.', 'Hidden edges are dashed, centre lines are thin chain lines, cutting planes are chain lines with thick ends.', 'Dimensions are in millimetres and the unit is not written.', 'In the aligned system the text reads from the bottom or the right of the sheet.'],
    body: `<h2>Why engineering drawing matters</h2><p>A photograph shows what an object looks like; a drawing shows exactly what it <b>is</b>. Every hole, slope and length on a drawing can be measured and made. Graphics also trains you to picture an object from two flat views, which helps in every engineering subject.</p><p>Three kinds of graphic language are used: <b>symbols</b> (as in circuit diagrams), <b>multi-view drawings</b> (orthographic projections, used to make things) and <b>pictorial drawings</b> (isometric and perspective, used to show things).</p>
<h2>Lines</h2><p>BIS SP 46 uses a small set of line types. Each one has a single meaning, so a reader can tell an outline from a centre line at a glance.</p>${D('lines-bis')}

<h2>Dimensioning</h2><p>Every dimension has four parts: <b>extension lines</b>, a <b>dimension line</b>, <b>arrowheads</b> and the <b>dimension text</b>. Notes about features such as holes are joined with a <b>leader</b>.</p>${D('dims-bis')}
<table><tr><th>System</th><th>How the numbers are written</th></tr><tr><td>Aligned</td><td>Above the dimension line, readable from the bottom or the right of the sheet</td></tr><tr><td>Unidirectional</td><td>Always horizontal, readable from the bottom; the dimension line is broken for the text</td></tr></table>
<div class="warn"><b>Common mistakes.</b> Writing "mm" after each number; dimensioning to hidden lines; using a centre line or an outline as a dimension line; crowding dimensions inside a view; giving the same size twice.</div>` },
  { id: 'projection', title: 'Principle of projection and the quadrants', sum: 'How a 3D object becomes 2D views, the reference planes HP and VP, the four quadrants, and first and third angle projection.', chips: ['Orthographic', 'HP and VP', 'xy line', 'Quadrants', 'First angle'],
    take: ['A projection is the image of an object on a plane, made by lines of sight (projectors).', 'In orthographic projection the projectors are parallel to each other and perpendicular to the plane.', 'The horizontal plane (HP) gives the top view; the vertical plane (VP) gives the front view.', 'HP and VP meet along xy and divide space into four quadrants.', 'After the views are drawn, HP is turned clockwise about xy until it lies in VP.', 'India (BIS) uses first angle projection: the object is between the observer and the plane.'],
    body: `<h2>Projection</h2><p>Imagine lines of sight running from every point of an object to a plane. Where they meet the plane, they draw an image: the <b>projection</b>. If the observer is at a finite distance the lines converge (perspective). If the observer is at infinity the lines are parallel (parallel projection). When they are also perpendicular to the plane, we have <b>orthographic projection</b>, the method used in this course.</p>
<h2>Reference planes</h2><ul><li><b>Horizontal plane (HP)</b>: the view on it, seen from above, is the <b>top view</b> (plan).</li><li><b>Vertical plane (VP)</b>: the view on it, seen from the front, is the <b>front view</b> (elevation).</li><li><b>Profile plane (PP)</b>: perpendicular to both. The view on it is a <b>side view</b>.</li><li><b>Auxiliary planes</b>: AVP (perpendicular to HP, inclined to VP) and AIP (perpendicular to VP, inclined to HP). Used for true shapes.</li></ul>
<p>HP and VP intersect along the reference line <b>xy</b>. The planes are imagined to be large, thin and transparent, and they can turn about xy.</p>
<h2>Quadrants</h2><p>Looking along xy from the right, the space above HP and in front of VP is the <b>first quadrant</b>. Going anticlockwise come the second (above HP, behind VP), third (below HP, behind VP) and fourth (below HP, in front of VP).</p>${A('quadrant')}
<p>Turn the 3D view and press <i>Fold HP</i>. Watch where a and a' land for each quadrant: this one picture explains every rule in the next topic.</p>
<h2>First and third angle projection</h2><p>In <b>first angle projection</b> the object is in the first quadrant, between the observer and the plane. The top view comes below the front view, and the view from the left is drawn on the right. In <b>third angle projection</b> the plane is between the observer and the object, so the top view goes above and the left view on the left. BIS recommends first angle; every drawing in this course is in first angle unless the question says otherwise.</p>${D('sym-first')}${D('sym-third')}` },
  { id: 'points', title: 'Projections of points', sum: 'Where the front and top views of a point fall for each quadrant, and how to read the distances from xy.', chips: ['Front view a\'', 'Top view a', 'Four quadrants', 'Points on planes'],
    take: ['The front view a\' is as far from xy as the point is from HP.', 'The top view a is as far from xy as the point is from VP.', 'a and a\' always lie on one projector, perpendicular to xy.', 'First quadrant: a\' above xy, a below. Third: a above, a\' below.', 'Second quadrant: both above xy. Fourth: both below xy.', 'A point on HP has a\' on xy; a point on VP has a on xy.'],
    body: `<h2>The two rules</h2><p>A point A is projected onto HP (giving a, the top view) and onto VP (giving a', the front view). The projectors and the planes form a rectangle, so:</p><ul><li>distance of a' from xy = distance of A from HP</li><li>distance of a from xy = distance of A from VP</li></ul><p>These hold in every quadrant. What changes is which side of xy each view falls on, once HP is folded onto VP.</p>
<table><tr><th>Quadrant</th><th>Position</th><th>Front view a'</th><th>Top view a</th></tr><tr><td>First</td><td>Above HP, in front of VP</td><td>Above xy</td><td>Below xy</td></tr><tr><td>Second</td><td>Above HP, behind VP</td><td>Above xy</td><td>Above xy</td></tr><tr><td>Third</td><td>Below HP, behind VP</td><td>Below xy</td><td>Above xy</td></tr><tr><td>Fourth</td><td>Below HP, in front of VP</td><td>Below xy</td><td>Below xy</td></tr></table>
<h2>Worked example</h2>${D('pt-4q')}
<div class="warn"><b>Where marks are lost.</b> Writing the top view with a dash (it is a, not a'), drawing the projector at an angle to xy, and not dimensioning the distances from xy. In the second and fourth quadrants the two views may overlap; label both clearly.</div>
<h2>Points on the planes</h2><p>A point on HP is at zero height, so its front view is on xy. A point on VP is at zero distance from VP, so its top view is on xy. A point on both has both views on xy.</p>${D('pt-planes')}` },
  { id: 'lines1', title: 'Lines parallel or inclined to one plane', sum: 'Lines parallel to both planes, perpendicular to one, or inclined to one and parallel to the other.', chips: ['True length', 'Parallel', 'Perpendicular', 'θ and φ'],
    take: ['A line parallel to a plane is seen in true length on that plane.', 'A line perpendicular to a plane is seen as a point on that plane.', 'If a line is parallel to one plane, its view on the other plane is parallel to xy.', 'θ is the true inclination of the line with HP; φ with VP.', 'Parallel to VP and inclined to HP: the front view shows the true length and θ.', 'Parallel to HP and inclined to VP: the top view shows the true length and φ.'],
    body: `<h2>Line parallel to both planes</h2><p>Every point of the line is at the same height and the same distance from VP. Both views are parallel to xy and both show the true length.</p>${D('ln-par')}
<h2>Line perpendicular to one plane</h2><p>A line perpendicular to HP is seen end on from above: the top view is a single point. Its front view is perpendicular to xy and shows the true length.</p>${D('ln-perpHP')}
<h2>Line inclined to one plane, parallel to the other</h2><p>If the line is parallel to VP and inclined at θ to HP, the whole triangle of projectors from it lies parallel to VP. The front view shows both the true length and θ. The top view is parallel to xy and shorter: its length is TL cos θ.</p>${D('ln-incHP')}
<p>The same reasoning with the planes swapped: a line parallel to HP and inclined at φ to VP has a top view showing the true length and φ, and a front view parallel to xy.</p>${D('ln-incVP')}
<div class="warn"><b>Watch the angle.</b> θ is always measured in the view that shows the true length. In the view that does not, the line is parallel to xy, so there is no angle to measure there.</div>` },
  { id: 'lines2', title: 'Lines inclined to both planes', sum: 'The rotating-line method: true length, θ and φ given, find the views and the apparent angles α and β.', chips: ['Rotating line method', 'Loci', 'Apparent angles α, β', 'θ + φ ≤ 90°'],
    take: ['When a line is inclined to both planes, no view shows its true length.', 'The length of the top view depends only on θ (TV = TL cos θ); the front view only on φ (FV = TL cos φ).', 'Find both lengths by first making the line parallel to VP (to get TV) and then to HP (to get FV).', 'b\' stays on a horizontal (its locus) as the line turns about A keeping θ; b stays on a horizontal keeping φ.', 'The apparent angles α (FV with xy) and β (TV with xy) are larger than θ and φ.', 'θ + φ ≤ 90°. If θ + φ = 90°, the line lies in a profile plane and both views are perpendicular to xy.'],
    body: `<h2>The idea</h2><p>Hold a pencil at an angle to the floor and turn it about its lower end without changing that angle. Its shadow on the floor (the top view) keeps the same length, whatever direction it points. That is why the top view length depends only on θ, and in the same way the front view length depends only on φ.</p>
<p>So the problem splits into two easy ones. Pretend the line is parallel to VP: the front view is the true length at θ, and the top view length falls out. Pretend it is parallel to HP: the top view is the true length at φ, and the front view length falls out. Then swing the two known lengths onto their loci.</p>${A('line3d')}
<h2>Worked example</h2>${D('ln-rot')}
<div class="tip"><b>Check your drawing.</b> b' and b must land on the same projector. If they don't, an arc was swung with the wrong radius: the front view uses a'b2' (from the φ step), and the top view uses ab1 (from the θ step).</div>
<h2>When β or α is given instead</h2><p>Questions often give θ and the angle of the plan (β), or φ and the angle of the elevation (α). Find the length of the view you can, draw it at the given apparent angle, and project the other view from the locus.</p>${D('ln-int2')}
<h2>Both apparent angles given</h2><p>If α and β are given with one length, draw the two views directly, then find the true length and θ, φ by rotating the views (next topic).</p>${D('ln-int1')}
<div class="warn"><b>Where marks are lost.</b> Swapping the arcs; drawing θ in the top view; forgetting to label b1, b2 and the loci; leaving out α and β when they are asked for; not retaining construction lines (the exam instructions say to keep them).</div>` },
  { id: 'truelength', title: 'True length and true inclinations', sum: 'Given the two views (or the positions of both ends), find the true length, θ and φ by the rotating method.', chips: ['Rotation method', 'Apparent lengths', 'Two quadrants'],
    take: ['If you know both ends, draw both views first. Their lengths are apparent lengths.', 'Rotate the top view about a until it is parallel to xy, then project up to the locus of b\'. a\'b1\' is the true length and shows θ.', 'Rotate the front view about a\' until it is parallel to xy, project down to the locus of b. ab2 is the true length and shows φ.', 'Both rotations must give the same true length: a built-in check.', 'The method works even when the ends are in different quadrants.'],
    body: `<h2>Rotating a view</h2><p>Turning the line about a vertical axis through A changes its top view's direction but not its length or its height difference. When the top view is parallel to xy, the line is parallel to VP and its front view is the true length, at θ. Turning about a horizontal axis perpendicular to VP does the same for φ.</p>${D('tl-ends')}
<h2>Ends in different quadrants</h2><p>The construction is identical, but one end's views fall on the other side of xy. Mark distances carefully with their signs.</p>${D('tl-quad')}
<h2>A real-world problem</h2><p>Choose the planes to match the problem: the ground is HP, the wall is VP.</p>${D('tl-oranges')}
<div class="warn"><b>Common slip.</b> When rotating the top view, the end b moves along an arc about a, and its new front view b1' stays on the <b>horizontal through b'</b>, not on the horizontal through a'.</div>` },
  { id: 'traces', title: 'Traces of a line', sum: 'Where a line, extended if needed, meets HP (HT) and VP (VT).', chips: ['HT', 'VT', 'Extending the views'],
    take: ['The horizontal trace (HT) is the point where the line meets HP; the vertical trace (VT) where it meets VP.', 'HT: extend the front view to meet xy at h\'. A projector from h\' meets the top view (extended) at HT.', 'VT: extend the top view to meet xy at v. A projector from v meets the front view (extended) at VT.', 'A line parallel to a plane has no trace on that plane.', 'A line inclined to both planes has both traces.', 'The front view of HT is on xy; the top view of VT is on xy.'],
    body: `<h2>Finding the traces</h2><p>HT lies on HP, so its height is zero: its front view h' must be on xy, and it must also lie on the front view of the line. That fixes h'. Project down to the top view of the line and you have HT. VT works the same way with the planes swapped.</p>${D('tr-model1')}
<h2>When a trace is given</h2><p>A trace is a known point on the line. If VT is given, its top view v is on xy, so you know both views of one point and can treat it like a known end.</p>${D('tr-int3')}
<h2>Apparent angles and traces together</h2>${D('tr-ese1')}
<div class="warn"><b>Where marks are lost.</b> Extending the wrong view (to find HT you extend the <b>front</b> view to xy); not extending the views far enough; labelling HT on the front view instead of the top view.</div>` },
  ] },
{ n: 2, title: 'Projections of solids', short: 'Solids', hours: 9, sum: 'Prisms, pyramids, cylinders and cones in simple positions (with side views), with the axis inclined to one plane, and with the axis inclined to both planes.',
  topics: [
  { id: 'solids', title: 'Types of solids', sum: 'Polyhedra and solids of revolution, and the terms used for their parts.', chips: ['Prism', 'Pyramid', 'Cylinder', 'Cone', 'Frustum', 'Tetrahedron'],
    take: ['A prism has two equal end faces joined by rectangular faces; it is named after its base (triangular, square, pentagonal, hexagonal).', 'A pyramid has a polygon base and triangular faces meeting at the apex.', 'A cylinder is made by turning a rectangle about one side; a cone by turning a right triangle about one leg.', 'The axis joins the centres of the end faces (prism, cylinder) or the apex to the centre of the base (pyramid, cone).', 'Generators are straight lines on a curved surface: parallel to the axis in a cylinder, through the apex in a cone.', 'A frustum is the part left when a pyramid or cone is cut parallel to its base; a truncated solid is cut at an angle.'],
    body: `<h2>Two families</h2><p><b>Polyhedra</b> have flat faces and straight edges: the regular polyhedra (tetrahedron, cube, octahedron and so on), prisms and pyramids. <b>Solids of revolution</b> are made by turning a flat shape about an axis: cylinders, cones and spheres.</p>${A('solids')}
<p>Only <b>right</b> solids are used here, where the axis is perpendicular to the base. In an oblique solid the axis is inclined to the base.</p>
<h2>Positions of a solid</h2><table><tr><th>Position of the axis</th><th>How many stages</th></tr><tr><td>Perpendicular to HP or VP</td><td>One: draw the true shape of the base first</td></tr><tr><td>Parallel to both HP and VP</td><td>One: the side view shows the base</td></tr><tr><td>Inclined to one plane, parallel to the other</td><td>Two</td></tr><tr><td>Inclined to both planes</td><td>Three</td></tr></table>` },
  { id: 'simple', title: 'Solids in simple positions', sum: 'Axis perpendicular to HP, perpendicular to VP, or parallel to both, with front, top and side views.', chips: ['Axis ⊥ HP', 'Axis ⊥ VP', 'Axis ∥ both', 'Side view', 'Hidden edges'],
    take: ['Start with the view that shows the base in true shape: the top view if the base is on HP, the front view if it is on VP.', 'Project the other view with projectors from every corner.', 'An edge is hidden if it is behind the solid in that view. Draw hidden edges dashed.', 'For the left side view, draw x1y1 perpendicular to xy, a 45° mitre line, and place the view to the right of the front view.', 'For a cylinder or cone, divide the base circle into 12 and project the points.'],
    body: `<h2>Axis perpendicular to HP</h2><p>The base lies on HP, so the top view shows it in true shape. Draw that first, then project the front view: the base is on xy and the top face (or the apex) is at the height of the solid.</p>${D('so-hexsv')}
<h2>Deciding what is hidden</h2><p>Look at the solid from the direction of the view. Any edge behind a face that faces you is hidden. In the top view of an upright prism, the top face hides nothing below it because every lateral edge is seen end on.</p>${D('so-sqp')}
<h2>Axis perpendicular to VP</h2><p>The base is parallel to VP, so the front view shows it in true shape. Draw it first and project the top view.</p>${D('so-pentVP')}
<h2>Axis parallel to both planes</h2><p>The end faces are parallel to the profile plane. Start with the side view.</p>${D('so-triX')}
<h2>Curved solids</h2><p>Divide the base circle into 12 equal parts and number them. Project the points to find the generators. The outline of a cylinder or cone is formed by the extreme generators.</p>${D('so-conesv')}
<div class="warn"><b>Where marks are lost.</b> Missing hidden edges, missing the axis (draw it as a chain line in every view), and placing the left side view on the left (in first angle it goes on the right).</div>` },
  { id: 'inclined1', title: 'Axis inclined to one plane', sum: 'Two-stage method: draw the solid in a simple position, then tilt it. Resting on an edge, a corner, a face, a generator, or hanging freely.', chips: ['Two stages', 'Resting on an edge', 'On a corner', 'On a generator', 'Hanging freely'],
    take: ['Stage 1: draw the solid with its axis perpendicular to the plane it will be inclined to.', 'The edge that will touch the ground must be perpendicular to VP in stage 1 (seen as a point in the front view).', 'A corner that will touch the ground: the diagonal through it parallel to VP.', 'Stage 2: redraw the stage 1 front view tilted. Its shape does not change. Project the new top view.', 'Every point keeps its distance from VP while tilting, so use horizontals from the stage 1 top view.', 'Hanging freely: the corner and the centre of gravity lie on one vertical line. G is at h/4 from the base of a pyramid or cone and h/2 for a prism.'],
    body: `<h2>Why two stages</h2><p>A solid tilted in the front view still has its base in a plane perpendicular to VP, so its front view is just the stage 1 front view turned. Only the top view needs projecting, and every point keeps its distance from VP, so horizontals from stage 1 meet projectors from the new front view.</p>${D('so-sqpyr45')}
<div class="tip"><b>Rule to remember.</b> To keep an edge on HP, keep it perpendicular to VP in stage 1. To keep a point on HP, keep the line through it (the diameter or diagonal) parallel to VP.</div>
<h2>Resting on a generator</h2><p>Tilt the cone until one generator lies on xy in the front view. The axis then makes the semi-apex angle with HP.</p>${D('so-coneVP')}
<h2>Freely suspended</h2>${D('so-hang')}
<h2>Resting on a face</h2>${D('so-sqface')}
<div class="warn"><b>Where marks are lost.</b> Choosing the wrong edge in stage 1 (the resting edge must be perpendicular to xy in the top view); redrawing stage 2 with different dimensions; forgetting that the resting edge is the lowest and so is hidden in the top view when the solid leans over it.</div>` },
  { id: 'inclined2', title: 'Axis inclined to both planes', sum: 'Three-stage method: simple position, tilt in the front view, turn in the top view. Using apparent angles when φ of the axis is given.', chips: ['Three stages', 'Apparent angle β', 'Edge inclined to VP', 'Axis inclined to VP'],
    take: ['Stage 1: simple position. Stage 2: incline the axis to HP (redraw the front view). Stage 3: incline to VP (redraw the top view).', 'In stage 3 the top view keeps its shape because heights do not change. Project the front view with horizontals from stage 2.', 'If an edge on HP must make φ with VP, turn the stage 2 top view until that edge makes φ with xy (a horizontal edge shows its true angle).', 'If the axis itself must make φ with VP, first find its apparent angle β: sin β = sin φ / cos θ.', 'If θ + φ = 90°, the axis lies in a profile plane and appears perpendicular to xy in both views.'],
    body: `<h2>The three stages</h2><p>Each stage changes only one thing. Stage 2 tilts the solid in the front view, so the top view is projected. Stage 3 turns it in the top view, so the front view is projected. That way you never have to draw anything that isn't a copy or a projection.</p>${D('so-int4')}
<h2>When the axis makes φ with VP</h2><p>The axis is a line inclined to both planes. Its top view after stage 2 has a fixed length (axis × cos θ). Find the apparent angle β exactly as for a line: draw the axis in true length at φ, draw the locus, and swing the top-view length onto it.</p>${D('so-ese3')}
<h2>Solids resting on VP</h2><p>Swap the roles of the planes: start with the base on VP, tilt in the top view, then turn in the front view.</p>${D('so-int5')}
<h2>Corner on the ground</h2>${D('so-int6')}
<div class="warn"><b>Where marks are lost.</b> Turning the wrong view in stage 3; using φ directly as the angle of the axis in the top view (it is β, not φ); losing track of hidden edges in the final views. Visibility must be worked out again in every stage.</div>` },
  ] },
{ n: 3, title: 'Sections and development', short: 'Sections and development', hours: 9, sum: 'Sections of prisms, pyramids, cylinders and cones with the axis vertical, the true shape of a section, and the development of lateral surfaces.',
  topics: [
  { id: 'sections', title: 'Section planes and true shape', sum: 'Cutting planes, section lines (hatching), sectional views and how to find the true shape of a section.', chips: ['Cutting plane', 'VT and HT', 'Hatching', 'True shape', 'Auxiliary view'],
    take: ['A section plane is shown by its trace: VT if it is perpendicular to VP, HT if perpendicular to HP.', 'The part between the plane and the observer is removed so the cut surface can be seen.', 'The cut surface is hatched with thin lines at 45°, evenly spaced.', 'A section is seen in true shape only on a plane parallel to it.', 'For a plane perpendicular to VP, draw x1y1 parallel to VT and use distances from the top view.', 'Horizontal cut: the top view already shows the true shape.'],
    body: `<h2>Cutting a solid</h2><p>A solid can be imagined cut by a plane. The new surface is the <b>section</b>. We remove the part between the plane and the observer and look at what is left. The cutting plane is drawn as a thin chain line with thick ends.</p>
<table><tr><th>Section plane</th><th>Seen edge on in</th><th>True shape seen in</th></tr><tr><td>Parallel to HP (horizontal)</td><td>Front view</td><td>Top view</td></tr><tr><td>Parallel to VP</td><td>Top view</td><td>Front view</td></tr><tr><td>Perpendicular to VP, inclined to HP (AIP)</td><td>Front view (VT)</td><td>Auxiliary top view</td></tr><tr><td>Perpendicular to HP, inclined to VP (AVP)</td><td>Top view (HT)</td><td>Auxiliary front view</td></tr><tr><td>Perpendicular to both</td><td>Both views</td><td>Side view</td></tr></table>${D('sc-hz')}
<h2>True shape</h2><p>To see a section in true shape, look at it square on. For a plane perpendicular to VP, draw a new reference line x1y1 parallel to VT. Project each cut point perpendicular to VT and mark its distance from x1y1 equal to its distance from xy in the top view.</p>
<div class="warn"><b>Common mistakes.</b> Hatching the whole solid instead of only the cut surface; hatching at different angles in the same section; joining cut points out of order (go round the solid face by face).</div>` },
  { id: 'secprism', title: 'Sections of prisms and cylinders', sum: 'Horizontal, inclined and vertical cuts of upright prisms and cylinders.', chips: ['Sectional top view', 'Sectional front view', 'Ellipse'],
    take: ['For an upright prism, a cut point on a lateral edge projects straight down onto the corner in the top view.', 'A plane inclined to the axis of a cylinder gives an ellipse as the true shape.', 'If the plane cuts the top face, those cut points lie on the top face edges.', 'With a vertical (AVP) plane, the sectional front view is projected up from the top view.'],
    body: `<h2>Inclined plane through the axis</h2><p>Every lateral edge of an upright prism is a point in the top view, so the cut points 1', 2', ... project down onto the corners. The top view of the section is the base polygon itself (it is not the true shape).</p>${D('sc-int1')}
<h2>Plane through the top face</h2><p>When the plane passes through the top face, some cut points lie on the edges of the top face. Find them in the front view and project down to the matching edges.</p>${D('sc-hexprism')}
<h2>Cylinders</h2><p>Use the 12 generators as edges. The true shape is an ellipse whose major axis is the length of the cut in the front view.</p>${D('sc-cyl')}
<h2>Vertical cutting plane</h2>${D('sc-pentAVP')}` },
  { id: 'secpyr', title: 'Sections of pyramids and cones', sum: 'Cut points on slant edges and generators, the special construction for profile generators, and the conic sections.', chips: ['Slant edges', 'Generators', 'Ellipse, parabola, hyperbola'],
    take: ['A cut point on a slant edge is projected to the same slant edge in the other view.', 'If a slant edge or generator is perpendicular to xy in one view, carry the point horizontally to an extreme edge, project, and swing back with an arc.', 'A plane cutting all generators gives an ellipse; parallel to a generator, a parabola; parallel to the axis, a hyperbola.', 'Through the apex, the section of a cone is a triangle.'],
    body: `<h2>Pyramids</h2><p>Number the cut points on the slant edges in the front view and project each to its slant edge in the top view. Some slant edges look vertical in the top view (perpendicular to xy). A projector can't cut them, so use the horizontal-line method: carry the point across to the extreme slant edge, project down, and swing it back with an arc about the apex.</p>${D('sc-ese5')}${D('sc-model5')}
<h2>Cones</h2>${D('sc-cone')}
<h2>Conic sections</h2><p>The shape of a cone's section depends on the angle of the plane.</p><table><tr><th>Plane</th><th>Section</th></tr><tr><td>Perpendicular to the axis</td><td>Circle</td></tr><tr><td>Inclined to the axis, cutting all generators</td><td>Ellipse</td></tr><tr><td>Parallel to one generator</td><td>Parabola</td></tr><tr><td>Parallel to the axis</td><td>Hyperbola</td></tr><tr><td>Through the apex</td><td>Triangle</td></tr></table>${D('sc-hyper')}
<div class="warn"><b>Where marks are lost.</b> Projecting a point on a vertical generator straight down (it lands anywhere on the line); joining curve points with straight lines instead of a smooth curve.</div>` },
  { id: 'devprism', title: 'Development of prisms and cylinders', sum: 'Parallel-line development: stretch-out lines, transferring heights, truncated solids.', chips: ['Parallel-line method', 'Stretch-out line', 'πD', 'Truncated prism'],
    take: ['The development is the surface unfolded flat; every line in it is a true length.', 'Prisms and cylinders use the parallel-line method.', 'The stretch-out line equals the perimeter of the base (πD for a cylinder).', 'Lateral edges are vertical in the front view, so their true heights come straight across with horizontals.', 'Cut along the shortest edge to save material and welding.', 'Join cut points with straight lines on a prism and a smooth curve on a cylinder.'],
    body: `<h2>What a development is</h2><p>Wrap a solid in paper, cut the paper along one edge, and lay it flat. That flat shape is the development. Sheet-metal ducts, cartons and funnels are all made from developments, which is why every length in a development must be true.</p>${D('dv-sq')}
<h2>Truncated prism</h2><p>Draw the front and top views and the cut. Draw the stretch-out line in line with the base, mark the edges, and carry each cut point across horizontally from the front view to its edge.</p>${D('dv-model6')}
<h2>Cylinder</h2><p>Divide the stretch-out length πD into 12 parts to match the 12 generators.</p>${D('dv-ese6')}
<div class="warn"><b>Where marks are lost.</b> Making the stretch-out line from the top view (use the true side length or πD); numbering the edges in the wrong direction; drawing the curve on a cylinder with straight segments.</div>` },
  { id: 'devpyr', title: 'Development of pyramids and cones', sum: 'Radial-line development: true length of the slant edge, the sector angle 360r/l, transferring true distances, and shortest paths.', chips: ['Radial-line method', 'Sector angle', 'True length of slant edge', 'Shortest path'],
    take: ['Pyramids and cones use the radial-line method, with the apex as centre.', 'The radius of the arc is the true length of a slant edge (or the slant height of a cone).', 'Sector angle of a cone: θ = 360° × r / l.', 'A cut point on a slant edge must be carried horizontally to the true-length edge before measuring its distance from the apex.', 'The shortest path between two points on a surface is a straight line on its development.'],
    body: `<h2>Pyramid</h2><p>Draw an arc with radius equal to the true length of a slant edge. Step off the base edges along it as chords. For cut points, the front view of a slant edge is foreshortened, so carry each point horizontally to a slant edge that shows true length.</p>${D('dv-int2')}
<h2>Cone</h2><p>The surface opens into a sector of radius l (slant height) and angle 360 r / l.</p>${D('dv-cone')}
<h2>Shortest path on a surface</h2><p>On a flat development the shortest path between two points is a straight line. Draw it, then carry the crossing points back to the views.</p>${D('dv-int3')}
<div class="warn"><b>Where marks are lost.</b> Using the front-view length of a slant edge as the arc radius when no slant edge is parallel to VP; getting the sector angle formula upside down (it is r/l, which is always less than 1).</div>` },
  ] },
{ n: 4, title: 'Isometric projection and CAD', short: 'Isometric and CAD', hours: 9, sum: 'Isometric scale, isometric view and projection of prisms, pyramids, cones, cylinders, spheres, hemispheres and their combinations, and an introduction to AutoCAD.',
  topics: [
  { id: 'isobasics', title: 'Isometric scale, planes and circles', sum: 'Why isometric lengths are 0.816 of true lengths, the isometric scale, isometric view versus projection, and the four-centre method.', chips: ['Isometric axes', 'Isometric scale', '0.816', 'Four-centre method'],
    take: ['An isometric projection is the front view of a cube that rests on a corner with a solid diagonal perpendicular to VP.', 'The three axes are 120° apart: one vertical and two at 30° to the horizontal.', 'Lines parallel to the axes are reduced to 0.816 of their true length (isometric length).', 'Isometric view: drawn with true lengths (about 1.22 times larger). Isometric projection: drawn with isometric lengths.', 'A circle on any face becomes an ellipse; the four-centre method draws it with arcs.', 'Non-isometric lines (not parallel to an axis) are found by locating their end points with offsets.'],
    body: `<h2>Where 0.816 comes from</h2><p>Stand a cube on one corner and look along a diagonal. All three edge directions are equally foreshortened and appear 120° apart. The face diagonal stays its true length while the edges shrink, giving isometric length = true length × √(2/3) ≈ 0.816.</p>${D('is-cube')}
<h2>Isometric view or isometric projection</h2><p>Drawing with full-size lengths is quicker and gives the same shape, only larger: that is an <b>isometric view</b>. An <b>isometric projection</b> uses isometric lengths from the isometric scale. When a sphere is involved, use the projection, because a sphere is always drawn with its true radius.</p>
<h2>Circles: the four-centre method</h2>${D('is-4c')}
<div class="warn"><b>Common mistakes.</b> Measuring along a line that is not parallel to an axis (only isometric lines can be measured); using the isometric scale for a sphere's radius; drawing hidden lines (they are left out of isometric drawings).</div>` },
  { id: 'isosolids', title: 'Isometric of prisms, pyramids, cylinders and cones', sum: 'The box method for polygons, verticals for prisms, axis and apex for pyramids, and ellipses joined by tangents for curved solids.', chips: ['Box method', 'Offsets', 'Tangent generators'],
    take: ['Draw two orthographic views first; they give the dimensions.', 'Enclose a polygon base in a rectangle and locate the corners by offsets from its sides.', 'Prism: erect verticals of the height from each corner. Pyramid: erect the axis and mark the apex.', 'Cylinder: two ellipses joined by vertical tangents. Cone: tangents from the apex to the base ellipse.', 'Only visible edges are drawn.'],
    body: `<h2>Box method</h2>${D('is-pentpyr')}<h2>Prisms</h2>${D('is-hexprism')}<h2>Curved solids</h2>${D('is-cyl')}${D('is-frustum')}` },
  { id: 'isocomb', title: 'Spheres, hemispheres and combinations', sum: 'Isometric of a sphere, a hemisphere either way up, and solids placed centrally on one another.', chips: ['Sphere', 'Hemisphere', 'Combinations', 'Centre location'],
    take: ['A sphere looks like a circle of its true radius from every direction.', 'Find the centre of a sphere by going up the isometric length of the radius from its point of contact.', 'Hemisphere with the flat face down: an ellipse for the rim and half a circle for the dome.', 'Hemisphere with the dome down: the centre is the isometric radius above the contact point; the flat face is an ellipse on top.', 'Build combinations from the bottom up, each part centred on the one below.'],
    body: `<h2>Sphere on a solid</h2><p>The sphere touches the top face at one point directly below its centre. The vertical from that point is an isometric line, so measure the radius along it with the isometric scale, then draw the circle with the true radius.</p>${D('ic-int4')}
<h2>Hemisphere with its flat face up</h2>${D('ic-int5')}
<h2>Pyramid on a cylinder</h2>${D('ic-ese8')}<h2>Cone on a slab</h2>${D('ic-int6')}
<div class="warn"><b>Where marks are lost.</b> Placing the sphere's centre a true radius above the face (it is the isometric radius); drawing the sphere with the isometric radius (it is the true radius); showing edges of the lower solid that the upper one hides.</div>` },
  { id: 'cad', title: 'Computer aided drawing (AutoCAD)', internal: true, sum: 'What CAD is, its role in design and its advantages, and drawing a dimensioned 2D part in AutoCAD. Assessed only internally.', chips: ['CAD', 'AutoCAD', 'Coordinates', 'Draw and modify', 'Dimensions'],
    take: ['CAD is the use of computers to create, change, analyse and document designs.', 'Drawings made in CAD are exact, easy to change, easy to copy and share, and reusable.', 'Points can be given as absolute (x,y), relative (@dx,dy) or relative polar (@length<angle) coordinates.', 'Draw commands: LINE, CIRCLE, ARC, RECTANGLE, POLYGON. Modify: TRIM, EXTEND, OFFSET, FILLET, CHAMFER, MIRROR, COPY, MOVE, ROTATE.', 'Dimension commands: DIMLINEAR, DIMALIGNED, DIMRADIUS, DIMDIAMETER, DIMANGULAR.', 'Layers keep line types (centre, hidden, dimensions) separate.'],
    body: `<h2>Role of CAD</h2><p>In product development, CAD holds the master geometry. Designers draft and model in it, analysts test the model, manufacturing uses it to program machines (CAM), and the same file produces the drawings sent to the shop floor.</p><h3>Advantages</h3><ul><li>Accuracy: dimensions come from the geometry, not from measuring paper</li><li>Speed in changes: edit once, every view updates</li><li>Reuse: libraries of standard parts and templates</li><li>Easy storage, copying and sharing; no loss of quality</li><li>Links to analysis (CAE) and manufacturing (CAM)</li></ul>
<h2>A first drawing</h2>${D('cad-plate')}
<table><tr><th>Coordinate entry</th><th>Example</th><th>Meaning</th></tr><tr><td>Absolute</td><td>50,40</td><td>The point x = 50, y = 40</td></tr><tr><td>Relative</td><td>@30,0</td><td>30 to the right of the last point</td></tr><tr><td>Relative polar</td><td>@60&lt;90</td><td>60 units at 90° from the last point</td></tr></table>
<div class="tip">Turn on <b>OSNAP</b> (F3) to snap to ends, centres and intersections, and <b>ORTHO</b> (F8) to draw only horizontal and vertical lines.</div>` },
  ] },
];
const EXTRA_NOTES = {"lines2": "<h2>Problem types and how to start</h2><table><tr><th>Given</th><th>What to do</th></tr><tr><td>Length, θ and φ, one end position</td><td>Rotating-line method: true-length triangle in each view, then loci and arcs.</td></tr><tr><td>Length, θ and β (plan angle)</td><td>Front view first at θ, then the top view at β from the same end; φ comes out of the drawing.</td></tr><tr><td>Length, φ and α (elevation angle)</td><td>Top view at φ first, then the front view at α.</td></tr><tr><td>α, β and one end height</td><td>Draw both views directly, then rotate to find TL, θ and φ.</td></tr><tr><td>Third-quadrant end</td><td>Same method, with the end below HP and behind VP; the other end is farther from both planes.</td></tr></table>", "truelength": "<h2>Problem types and how to start</h2><table><tr><th>Given</th><th>What to do</th></tr><tr><td>Positions of both ends and the projector distance</td><td>Draw both views, then rotate each view to get TL, θ and φ.</td></tr><tr><td>Top view length and TL</td><td>Fix the end on its locus with an arc of the top view length, then use TL for the height.</td></tr><tr><td>Front view length and θ or φ</td><td>Draw the known view first, then project the other from the loci.</td></tr><tr><td>Room or ladder problems</td><td>Ground = HP, wall = VP. Choose a scale, mark the ends, then find TL and the angles.</td></tr></table>", "traces": "<h2>Problem types and how to start</h2><table><tr><th>Given</th><th>What to do</th></tr><tr><td>Two ends given</td><td>Join both views, extend the front view to xy for HT and the top view to xy for VT.</td></tr><tr><td>Length, θ and φ</td><td>Rotating-line method first, then the traces.</td></tr><tr><td>A trace position given</td><td>The trace is a known point on the line, so treat it as a known end.</td></tr><tr><td>Line with one end on HP or VP</td><td>That end is its own trace.</td></tr></table>", "inclined2": "<h2>Problem types and how to start</h2><table><tr><th>Given</th><th>How to start</th></tr><tr><td>Axis θ to HP, edge φ to VP</td><td>Stage 1 axis θ with edge on HP; stage 2 turn until that edge is φ to VP.</td></tr><tr><td>Axis θ to HP, top view of axis β</td><td>Stage 2 turns the top view to β with xy.</td></tr><tr><td>Axis θ to HP and φ to VP</td><td>Use the locus method: find the apparent angle β from sin β = sin φ / cos θ.</td></tr><tr><td>Slant edge θ to HP, its top view β</td><td>Stage 1 tilts the slant edge; stage 2 turns that edge's top view.</td></tr><tr><td>Resting on a face, edge or generator</td><td>Stage 1 rests on the face or generator; stage 2 turns it through the given angle.</td></tr><tr><td>Hanging from a corner</td><td>The corner and the centre of gravity lie on one vertical; then turn the axis to the angle with VP.</td></tr></table>", "secprism": "<h2>Problem types and how to start</h2><table><tr><th>Cutting plane</th><th>What to do</th></tr><tr><td>Plane ⊥ VP, inclined θ to HP</td><td>Draw cut points on the front view, project to the top view, then use an auxiliary plane parallel to the cutting plane for the true shape.</td></tr><tr><td>Plane ⊥ HP, inclined to VP</td><td>Cut points on the top view, project to the front, true shape on an auxiliary plane.</td></tr><tr><td>Plane ⊥ both HP and VP</td><td>The cutting line is vertical in the front view; read the section on a side view.</td></tr><tr><td>Cylinder or cone</td><td>Number generators and project each cut point.</td></tr></table>", "devprism": "<h2>Problem types and how to start</h2><table><tr><th>Solid</th><th>Method</th></tr><tr><td>Plain prism or cylinder</td><td>Stretch-out line of length perimeter (πD for a cylinder); heights as parallel lines.</td></tr><tr><td>Cut by an inclined plane</td><td>Transfer the height of each cut point from the front view to its edge or generator.</td></tr><tr><td>Pyramid or cone frustum</td><td>Radial lines: true length of the slant edge, then subtract the cut part.</td></tr><tr><td>Shortest path (ant)</td><td>Draw the development and join the two points by a straight line.</td></tr></table>", "isosolids": "<h2>Problem types and how to start</h2><table><tr><th>Given</th><th>Method</th></tr><tr><td>Prism or pyramid</td><td>Box method for the base, then the height along the vertical axis.</td></tr><tr><td>Cylinder or cone</td><td>Four-centre ellipse at each end, joined by tangents.</td></tr><tr><td>Isometric view or projection?</td><td>View uses the true lengths; projection uses the isometric scale (0.816 of true).</td></tr></table>", "isocomb": "<h2>Problem types and how to start</h2><table><tr><th>Combination</th><th>Method</th></tr><tr><td>Solid on a slab</td><td>Draw the base solid first, then raise the centre line to the top face.</td></tr><tr><td>Sphere or hemisphere</td><td>A sphere is a circle of the true radius; locate its centre by the isometric height.</td></tr><tr><td>Hemisphere with the flat face up</td><td>Draw the isometric circle of the flat face with the four-centre method.</td></tr></table>"};
MOD.forEach(m => m.topics.forEach(t => { if (EXTRA_NOTES[t.id]) t.body += EXTRA_NOTES[t.id]; }));
const PRACTICE = {
  intro: [], projection: [], points: ['pt-mix', 'pt-same', 'pt-planes'], lines1: ['ln-perpVP', 'ln-tv60', 'ln-incVP'],
  lines2: ['ln-model2', 'ln-ese2', 'ln-pha', 'ln-pr1', 'ln-pr2', 'n-ln1', 'n-ln2', 'n-ln5', 'n-ln6'], truelength: ['tl-quad', 'tr-model1', 'n-ln3', 'n-ln4', 'n-ladder'], traces: ['tr-pr1', 'tr-ese1', 'tr-int3', 'n-tr1', 'n-tr2'],
  solids: [], simple: ['so-tet', 'so-cylX', 'so-cylVP', 'so-pentVP'], inclined1: ['so-coneHP', 'so-pentcorner', 'so-cylrim', 'so-hexVP'],
  inclined2: ['so-model3', 'so-model4', 'so-hexese', 'so-sqface45', 'so-pr-cyl', 'so-pr-hexpyr', 'n-so1', 'n-so2', 'n-so3', 'n-so4', 'n-so5', 'n-so6', 'n-so7', 'n-so8', 'n-so9', 'n-so10', 'n-so11'],
  sections: ['sc-int1'], secprism: ['sc-hexprism', 'sc-pentAVP', 'sc-cyl', 'n-sc3', 'n-sc4', 'n-sc9'], secpyr: ['sc-sqpyr', 'sc-pentpyrAVP', 'sc-parab', 'sc-hyper', 'n-sc1', 'n-sc2', 'n-sc5', 'n-sc6', 'n-sc7', 'n-sc8'],
  devprism: ['dv-hex', 'dv-cylfull', 'dv-ese6', 'n-dv1', 'n-dv2', 'n-dv3', 'n-dv4', 'n-dv5'], devpyr: ['dv-sqpyr', 'dv-hexpyr', 'dv-conefull', 'dv-int3', 'n-dv6', 'n-dv7', 'n-dv8'],
  isobasics: [], isosolids: ['is-sqpyr', 'is-cone', 'n-is3', 'n-is6'], isocomb: ['ic-ese7', 'ic-model7', 'ic-model8', 'ic-frsph', 'ic-hemiup', 'ic-pr1', 'ic-pr2', 'n-is1', 'n-is2', 'n-is4', 'n-is5', 'n-is7', 'n-is8', 'n-is9', 'n-is10', 'n-is11', 'n-is12'], cad: [],
};
MOD.forEach(m => m.topics.forEach(t => { t.m = m.n; t.prac = PRACTICE[t.id] || []; t.draws = [...t.body.matchAll(/data-draw="([^"]+)"/g)].map(x => x[1]); }));
Object.values(P).forEach(p => { if (!p.m) p.m = 0; });
/* topic of each problem */
MOD.forEach(m => m.topics.forEach(t => [...t.draws, ...t.prac].forEach(id => { if (P[id] && !P[id].t) P[id].t = t.id; })));

/* ===================== QUESTION PAPERS ===================== */
const PAPERS = [
  { id: 'ese-2024', title: 'End semester exam, December 2024', kind: 'ESE', marks: 60, dur: '2 hrs 30 min', note: 'Answer any one full question from each module. Each question carries 15 marks. Retain all construction lines and show necessary dimensions.',
    mods: [[['tr-ese1', 15], ['ln-ese2', 15]], [['so-ese3', 15], ['so-int5', 15]], [['sc-ese5', 15], ['dv-ese6', 15]], [['ic-ese7', 15], ['ic-ese8', 15]]] },
  { id: 'model', title: 'KTU model question paper', kind: 'Model', marks: 60, dur: '2 hrs 30 min', note: 'Answer any one full question from each module. Each question carries 15 marks.',
    mods: [[['tr-model1', 15], ['ln-model2', 15]], [['so-model3', 15], ['so-model4', 15]], [['sc-model5', 15], ['dv-model6', 15]], [['ic-model7', 15], ['ic-model8', 15]]] },
  { id: 'int1', title: 'First internal exam, November 2024 (CET)', kind: 'Internal', marks: 40, dur: '2 hrs', note: 'Answer any two questions from each module. Each question carries 10 marks.',
    mods: [[['ln-int1', 10], ['ln-int2', 10], ['tr-int3', 10]], [['so-int4', 10], ['so-int5', 10], ['so-int6', 10]]], modNums: [1, 2] },
  { id: 'int2', title: 'Second internal exam, December 2024 (CET)', kind: 'Internal', marks: 40, dur: '2 hrs', note: 'Answer any two questions from each module. Retain all construction lines; use suitable scales.',
    mods: [[['sc-int1', 10], ['dv-int2', 10], ['dv-int3', 10]], [['ic-int4', 10], ['ic-int5', 10], ['ic-int6', 10]]], modNums: [3, 4] },
  { id: 'set-a', title: 'Practice paper A', kind: 'Practice', marks: 60, dur: '2 hrs 30 min', note: 'Written by SAC LEARN in the KTU pattern. Answer any one full question from each module.',
    mods: [[['ln-rot', 15], ['tl-quad', 15]], [['so-hexese', 15], ['so-sqface45', 15]], [['sc-cone', 15], ['dv-int2', 15]], [['ic-frsph', 15], ['ic-pr1', 15]]] },
  { id: 'set-b', title: 'Practice paper B', kind: 'Practice', marks: 60, dur: '2 hrs 30 min', note: 'Written by SAC LEARN in the KTU pattern. Answer any one full question from each module.',
    mods: [[['ln-pha', 15], ['tr-pr1', 15]], [['so-pr-hexpyr', 15], ['so-pr-cyl', 15]], [['sc-pentpyrAVP', 15], ['dv-hex', 15]], [['ic-hemiup', 15], ['ic-pr2', 15]]] },
  { id: 'ese-may26', title: 'End semester exam, May 2026', kind: 'ESE', marks: 60, dur: '2 hrs 30 min', note: 'Answer any one full question from each module. Each question carries 15 marks. Retain construction lines and show necessary dimensions.',
    mods: [[['m26-1', 15], ['m26-2', 15]], [['m26-3', 15], ['m26-4', 15]], [['m26-5', 15], ['m26-6', 15]], [['m26-7', 15], ['m26-8', 15]]] },
  { id: 'ese-dec25', title: 'End semester exam, December 2025', kind: 'ESE', marks: 60, dur: '2 hrs 30 min', note: 'Answer any one full question from each module. Each question carries 15 marks. Question 4 (cube with its body diagonal perpendicular to VP) is not animated yet; the remaining seven are.',
    mods: [[['d25-1', 15], ['d25-2', 15]], [['d25-3', 15]], [['d25-5', 15], ['d25-6', 15]], [['d25-7', 15], ['d25-8', 15]]] },
  { id: 'ese-may25', title: 'End semester exam, May 2025', kind: 'ESE', marks: 60, dur: '2 hrs 30 min', note: 'Answer any one full question from each module. Each question carries 15 marks. Retain construction lines and show necessary dimensions.',
    mods: [[['m25-1', 15], ['m25-2', 15]], [['m25-3', 15], ['m25-4', 15]], [['m25-5', 15], ['m25-6', 15]], [['m25-7', 15], ['m25-8', 15]]] },
  { id: 'set-c', title: 'Practice paper C (college notes)', kind: 'Practice', marks: 60, dur: '2 hrs 30 min', note: 'Built from the problem types in the college notes. Answer any one full question from each module.',
    mods: [[['n-ln1', 15], ['n-tr1', 15]], [['n-so5', 15], ['n-so3', 15]], [['n-sc2', 15], ['n-dv4', 15]], [['n-is10', 15], ['n-is6', 15]]] },
];

/* ===================== QUIZ ===================== */
const Q = (m, t, q, o, a, e) => ({ m, t, q, o, a, e });
const QUIZ = [
  Q(1, 'intro', 'Which line type is used for hidden edges?', ['Continuous thick', 'Dashed', 'Chain thin', 'Continuous thin'], 1, 'Hidden outlines and edges are drawn with dashed lines.'),
  Q(1, 'intro', 'A centre line is drawn as a', ['dashed line', 'thick chain line', 'thin chain line', 'wavy line'], 2, 'Centre lines and lines of symmetry are thin chain lines (long dash, short dash).'),
  Q(1, 'intro', 'In the aligned system of dimensioning, the text is placed', ['always horizontal', 'above the dimension line, readable from the bottom or right', 'inside a break in the dimension line', 'below the dimension line'], 1, 'Aligned: text above the line, parallel to it, read from the bottom or the right side.'),
  Q(1, 'intro', 'The Indian code of practice for engineering drawing is', ['IS 456', 'SP 46', 'IS 800', 'SP 16'], 1, 'BIS SP 46 is the code of practice for technical drawing.'),
  Q(1, 'intro', 'A cutting plane is shown by a', ['thin chain line, thick at the ends and at changes of direction', 'thick continuous line', 'dashed line', 'zigzag line'], 0, 'The cutting plane line is a thin chain line made thick at its ends.'),
  Q(1, 'projection', 'In orthographic projection the projectors are', ['converging to one point', 'parallel to each other and perpendicular to the plane', 'parallel and inclined to the plane', 'curved'], 1, 'That is the definition of orthographic projection.'),
  Q(1, 'projection', 'BIS recommends', ['third angle projection', 'first angle projection', 'second angle projection', 'either, by choice'], 1, 'India follows first angle projection.'),
  Q(1, 'projection', 'In first angle projection, the top view is placed', ['above the front view', 'below the front view', 'to the left of the front view', 'on the front view'], 1, 'HP is turned down about xy, so the top view lies below.'),
  Q(1, 'projection', 'In first angle projection, the side view from the left is drawn', ['to the left of the front view', 'to the right of the front view', 'above the front view', 'below the top view'], 1, 'The object is between the observer and the plane, so the left view lands on the right.'),
  Q(1, 'projection', 'The second and fourth quadrants are not used for drawing objects because', ['they are not defined', 'the two views can overlap', 'the views come out reversed', 'HP cannot rotate there'], 1, 'In those quadrants both views fall on the same side of xy and may overlap.'),
  Q(1, 'points', 'A point is 20 mm below HP and 30 mm behind VP. It is in the', ['first quadrant', 'second quadrant', 'third quadrant', 'fourth quadrant'], 2, 'Below HP and behind VP is the third quadrant.'),
  Q(1, 'points', 'A point lies on HP and 25 mm in front of VP. Its front view is', ['25 mm above xy', 'on xy', '25 mm below xy', 'not defined'], 1, 'Height above HP is zero, so the front view is on xy.'),
  Q(1, 'points', 'Both views of a point are below xy. The point is in the', ['first quadrant', 'second quadrant', 'third quadrant', 'fourth quadrant'], 3, 'Fourth quadrant: below HP (a\' below xy) and in front of VP (a below xy).'),
  Q(1, 'points', 'The distance of the top view from xy equals', ['the distance of the point from HP', 'the distance of the point from VP', 'the sum of both distances', 'the true length'], 1, 'The top view shows how far the point is from VP.'),
  Q(1, 'lines1', 'A line is perpendicular to HP. Its top view is', ['a line equal to the true length', 'a point', 'a line parallel to xy', 'a line inclined to xy'], 1, 'Seen from above, a vertical line is end on.'),
  Q(1, 'lines1', 'A 70 mm line is parallel to VP and inclined at 60° to HP. Its top view is', ['70 mm', '60.6 mm', '35 mm', '40.4 mm'], 2, 'TV = TL cos θ = 70 × cos 60° = 35 mm.'),
  Q(1, 'lines1', 'If a line is parallel to HP, its front view is', ['perpendicular to xy', 'parallel to xy', 'a point', 'at φ to xy'], 1, 'Every point is at the same height, so the front view is parallel to xy.'),
  Q(1, 'lines2', 'The length of the top view of a line depends only on', ['φ', 'θ', 'both θ and φ', 'the position of the end A'], 1, 'TV = TL cos θ, whatever the inclination to VP.'),
  Q(1, 'lines2', 'For a line inclined to both planes, the apparent angle α compared with θ is', ['smaller', 'equal', 'larger', 'unrelated'], 2, 'The front view is shorter than the true length while the height difference is the same, so α > θ.'),
  Q(1, 'lines2', 'If θ + φ = 90°, the line lies in', ['HP', 'VP', 'a profile plane', 'an auxiliary inclined plane'], 2, 'Both views are then perpendicular to xy: the line is in a profile plane.'),
  Q(1, 'lines2', 'A line 80 mm long has θ = 30° and φ = 45°. The length of its front view is', ['69.3 mm', '56.6 mm', '40 mm', '80 mm'], 1, 'FV = TL cos φ = 80 × cos 45° = 56.6 mm.'),
  Q(1, 'lines2', 'In the rotating-line method, the locus of b\' is', ['a vertical through b1\'', 'a horizontal through b1\'', 'an arc about a\'', 'the line a\'b2\''], 1, 'While θ stays fixed, the height of B is fixed, so b\' moves on a horizontal.'),
  Q(1, 'truelength', 'To find θ from the two views, you rotate', ['the front view about a\' until it is parallel to xy', 'the top view about a until it is parallel to xy', 'both views about xy', 'the line about its mid-point'], 1, 'With the top view parallel to xy the line is parallel to VP, so the new front view shows θ.'),
  Q(1, 'truelength', 'After rotating the top view parallel to xy, b1\' is found on', ['the horizontal through a\'', 'the horizontal through b\'', 'xy', 'the vertical through a'], 1, 'Rotation about a vertical axis does not change heights.'),
  Q(1, 'traces', 'The horizontal trace of a line is the point where the line meets', ['VP', 'HP', 'xy', 'the profile plane'], 1, 'HT is on HP.'),
  Q(1, 'traces', 'To find HT, first extend', ['the top view to xy', 'the front view to xy', 'both views to each other', 'the projector of A'], 1, 'HT has zero height, so its front view is where the front view meets xy.'),
  Q(1, 'traces', 'A line parallel to HP has', ['only an HT', 'only a VT', 'both traces', 'no traces at all'], 1, 'It never meets HP (no HT) but, if inclined to VP, it meets VP.'),
  Q(1, 'traces', 'The top view of VT lies', ['on xy', 'below xy', 'above xy', 'on the top view of A'], 0, 'VT is on VP, so its distance from VP is zero.'),
  Q(2, 'solids', 'A hexagonal prism has how many rectangular faces?', ['4', '6', '8', '12'], 1, 'One for each side of the hexagon.'),
  Q(2, 'solids', 'The centre of gravity of a cone lies on the axis at', ['half the height from the base', 'one quarter of the height from the base', 'one third of the height from the apex', 'the apex'], 1, 'For pyramids and cones G is at h/4 from the base.'),
  Q(2, 'solids', 'A tetrahedron has', ['four equilateral triangle faces', 'six square faces', 'eight triangle faces', 'four square faces'], 0, 'It is a triangular pyramid with all edges equal.'),
  Q(2, 'solids', 'The part of a cone left after cutting it parallel to its base (keeping the base) is a', ['truncated cone', 'frustum', 'sector', 'cylinder'], 1, 'Cut parallel to the base: frustum. Cut at an angle: truncated.'),
  Q(2, 'simple', 'A cone stands on its base on HP. Its top view is', ['a triangle', 'a circle with the apex at the centre', 'an ellipse', 'a rectangle'], 1, 'The base circle in true shape, with the apex seen at its centre.'),
  Q(2, 'simple', 'For a solid with its axis perpendicular to VP, start with the', ['top view', 'front view', 'side view', 'auxiliary view'], 1, 'The base is parallel to VP, so the front view shows its true shape.'),
  Q(2, 'simple', 'Hidden edges are drawn as', ['thin chain lines', 'dashed lines', 'thick lines', 'they are left out'], 1, 'In orthographic views, hidden edges are dashed.'),
  Q(2, 'inclined1', 'A prism is to rest on HP on one base edge with its axis inclined to HP. In stage 1 that edge must be', ['parallel to VP', 'perpendicular to VP', 'inclined at 45° to VP', 'on VP'], 1, 'Then it is seen as a point in the front view and stays on HP while tilting.'),
  Q(2, 'inclined1', 'When a pyramid tilts in the front view, the shape of its front view', ['changes', 'stays the same', 'becomes an ellipse', 'becomes a triangle'], 1, 'It only turns; that is why you can redraw it.'),
  Q(2, 'inclined1', 'A cone lying on a generator on HP has its axis inclined to HP at', ['90°', 'the semi-apex angle', 'twice the semi-apex angle', '45°'], 1, 'The generator is on HP and the axis makes the semi-apex angle with it.'),
  Q(2, 'inclined1', 'A freely suspended solid hangs so that', ['its axis is vertical', 'the point of suspension and its centre of gravity are on one vertical', 'its base is horizontal', 'its apex points down'], 1, 'That is the condition for equilibrium.'),
  Q(2, 'inclined2', 'In stage 3 (inclining a solid to VP), which view is redrawn?', ['Front view', 'Top view', 'Side view', 'Neither'], 1, 'Turning about a vertical axis leaves the top view unchanged in shape.'),
  Q(2, 'inclined2', 'An axis 60 mm long makes θ = 30° with HP and φ = 45° with VP. The apparent angle β of its top view satisfies', ['sin β = sin 45° / cos 30°', 'sin β = sin 30° / cos 45°', 'β = 45°', 'β = 15°'], 0, 'β = sin⁻¹(sin φ / cos θ) = 54.7°.'),
  Q(2, 'inclined2', 'An edge lying on HP is to make 30° with VP. In the top view it is drawn at', ['30° to xy', '60° to xy', 'its apparent angle, found by construction', 'perpendicular to xy'], 0, 'An edge on HP is horizontal, so its top view shows its true inclination with VP.'),
  Q(3, 'sections', 'Section lines are drawn', ['thick at 30°', 'thin at 45°, evenly spaced', 'dashed', 'thin and vertical'], 1, 'Hatching is thin, at 45°, and evenly spaced.'),
  Q(3, 'sections', 'A section plane perpendicular to VP is seen as a line in the', ['top view', 'front view', 'side view', 'no view'], 1, 'Its trace VT appears in the front view.'),
  Q(3, 'sections', 'The true shape of a section by a plane perpendicular to VP is found on a reference line drawn', ['parallel to xy', 'parallel to VT', 'perpendicular to VT', 'at 45° to xy'], 1, 'x1y1 is drawn parallel to the cutting plane to look at it square on.'),
  Q(3, 'sections', 'Distances in the true-shape view (for a plane perpendicular to VP) are taken from the', ['front view', 'top view', 'side view', 'development'], 1, 'They are the distances of the points from xy in the top view.'),
  Q(3, 'secpyr', 'A cone cut by a plane parallel to one generator gives a', ['circle', 'ellipse', 'parabola', 'hyperbola'], 2, 'Parallel to a generator: parabola.'),
  Q(3, 'secpyr', 'A cone cut by a plane parallel to its axis (not through it) gives a', ['triangle', 'hyperbola', 'ellipse', 'parabola'], 1, 'Parallel to the axis: hyperbola.'),
  Q(3, 'secprism', 'A cylinder cut by a plane inclined to its axis has a true shape that is', ['a circle', 'an ellipse', 'a parabola', 'a rectangle'], 1, 'The section of a cylinder by an inclined plane is an ellipse.'),
  Q(3, 'devprism', 'The development of the lateral surface of a cylinder of diameter D and height H is a rectangle of', ['D × H', 'πD × H', '2πD × H', 'πD/2 × H'], 1, 'The stretch-out line is the circumference.'),
  Q(3, 'devprism', 'Prisms and cylinders are developed by the', ['radial-line method', 'parallel-line method', 'triangulation method', 'four-centre method'], 1, 'Their lateral edges or generators are parallel.'),
  Q(3, 'devpyr', 'The sector angle of a cone with base radius 30 mm and slant height 90 mm is', ['90°', '120°', '60°', '180°'], 1, '360 × 30 / 90 = 120°.'),
  Q(3, 'devpyr', 'In the development of a pyramid, the radius of the arc is', ['the height of the pyramid', 'the true length of a slant edge', 'the side of the base', 'the front-view length of a slant edge'], 1, 'Every line in a development is true length.'),
  Q(3, 'devpyr', 'The shortest path between two points on a cone\'s surface appears in its development as', ['an arc', 'a straight line', 'a spiral', 'a zigzag'], 1, 'On the flat sheet the shortest path is a straight line.'),
  Q(4, 'isobasics', 'Isometric length is about what fraction of true length?', ['0.707', '0.816', '0.866', '0.5'], 1, '√(2/3) ≈ 0.816.'),
  Q(4, 'isobasics', 'The angle between any two isometric axes is', ['90°', '120°', '60°', '30°'], 1, 'They are equally spaced around a point.'),
  Q(4, 'isobasics', 'An isometric view is drawn with', ['isometric lengths', 'true lengths', 'half lengths', 'lengths from the side view'], 1, 'Isometric view uses true lengths; isometric projection uses isometric lengths.'),
  Q(4, 'isobasics', 'In the four-centre method, two of the centres are', ['the acute corners of the rhombus', 'the obtuse corners of the rhombus', 'the mid-points of the sides', 'the centre of the circle'], 1, 'The large arcs are centred at the obtuse corners.'),
  Q(4, 'isocomb', 'In an isometric projection, a sphere is drawn as a circle of radius', ['0.816 × true radius', 'true radius', '1.22 × true radius', 'half the radius'], 1, 'A sphere looks the same from every direction; its outline is its true size.'),
  Q(4, 'isocomb', 'The centre of a sphere resting on a horizontal face is located', ['the true radius above the contact point', 'the isometric radius above the contact point', 'on the face itself', 'at the centre of the face ellipse'], 1, 'The vertical from the contact point is an isometric line, so it is measured with the isometric scale.'),
  Q(4, 'isosolids', 'Hidden edges in an isometric drawing are', ['dashed', 'left out', 'thin', 'chain lines'], 1, 'Isometric drawings show only visible edges unless a question asks otherwise.'),
  Q(4, 'cad', '@50<30 in AutoCAD means', ['the point x = 50, y = 30', '50 units at 30° from the last point', '50 units right and 30 up from the last point', 'a circle of radius 50'], 1, 'Relative polar coordinates: @length<angle.'),
  Q(4, 'cad', 'Which command rounds a corner with an arc?', ['CHAMFER', 'FILLET', 'TRIM', 'OFFSET'], 1, 'FILLET replaces a corner with a tangent arc.'),
  Q(4, 'cad', 'Which is not an advantage of CAD?', ['Easy changes', 'Exact dimensions', 'No need to understand projection', 'Reuse of drawings'], 2, 'You still need to know projection to draw correct views.'),
];
/* ===================== FLASHCARDS ===================== */
const F = (m, q, a) => ({ m, q, a });
const FLASH = [
  F(1, 'Which views are on which side of xy in the first quadrant?', 'Front view above xy, top view below xy.'),
  F(1, 'Third quadrant: where are the views?', 'Top view above xy, front view below xy.'),
  F(1, 'What does the distance of a\' from xy tell you?', 'How far the point is from HP.'),
  F(1, 'Length of the top view of a line with true length L and inclination θ to HP', 'L cos θ, whatever φ is.'),
  F(1, 'Length of the front view of a line inclined at φ to VP', 'L cos φ.'),
  F(1, 'θ + φ can be at most', '90°. At 90° the line is in a profile plane and both views are perpendicular to xy.'),
  F(1, 'What are α and β?', 'Apparent angles: α is the front view with xy, β the top view with xy. α ≥ θ and β ≥ φ.'),
  F(1, 'How do you find HT?', 'Extend the front view to xy (h\'), project down to the top view: that point is HT.'),
  F(1, 'How do you find VT?', 'Extend the top view to xy (v), project up to the front view: that point is VT.'),
  F(1, 'Why does b\' move on a horizontal in the rotating-line method?', 'Turning the line about a vertical axis through A keeps θ, so B keeps its height.'),
  F(1, 'First angle symbol', 'Frustum front view with the two circles of its left view drawn to its right.'),
  F(1, 'Two thicknesses of lines', 'Thick (about 0.7 mm) for outlines; thin (about 0.35 mm) for everything else.'),
  F(2, 'When is the true shape of the base seen?', 'In the view on the plane the base is parallel to.'),
  F(2, 'Stage rule for a solid resting on an edge', 'Keep that edge perpendicular to VP in stage 1.'),
  F(2, 'Stage rule for a solid resting on a corner', 'Keep the diagonal or diameter through that corner parallel to VP in stage 1.'),
  F(2, 'Centre of gravity of a pyramid or cone', 'On the axis, one quarter of the height from the base.'),
  F(2, 'Why does the front view keep its shape in stage 2?', 'The solid turns about an axis perpendicular to VP.'),
  F(2, 'Apparent angle of an axis with θ and φ given', 'sin β = sin φ / cos θ (top view); sin α = sin θ / cos φ (front view).'),
  F(2, 'Semi-apex angle of a cone', 'tan⁻¹(r / h). A cone lying on a generator has its axis at this angle to the ground.'),
  F(2, 'Left side view in first angle goes', 'To the right of the front view.'),
  F(3, 'Hatching', 'Thin lines at 45°, evenly spaced (about 2 to 3 mm), only on the cut surface.'),
  F(3, 'Section plane perpendicular to VP: where is it seen as a line?', 'In the front view, as VT.'),
  F(3, 'How to draw the true shape for a VT section', 'x1y1 parallel to VT; projectors perpendicular to VT; distances from x1y1 = distances from xy in the top view.'),
  F(3, 'Conic sections of a cone', 'Perpendicular to axis: circle. Inclined, cutting all generators: ellipse. Parallel to a generator: parabola. Parallel to the axis: hyperbola.'),
  F(3, 'Point on a generator that is vertical in the top view', 'Carry it horizontally to the extreme generator, project down, swing back with an arc about the centre.'),
  F(3, 'Development of a cylinder', 'A rectangle πD long and H high.'),
  F(3, 'Sector angle of a cone', '360° × r / l, where l is the slant height.'),
  F(3, 'Radius of the arc in a pyramid development', 'The true length of a slant edge.'),
  F(3, 'Which edge to cut along?', 'Usually the shortest edge, to save material and welding.'),
  F(3, 'Shortest path on a surface', 'A straight line on the development.'),
  F(4, 'Isometric scale factor', '√(2/3) ≈ 0.816.'),
  F(4, 'Isometric view vs isometric projection', 'View: true lengths. Projection: isometric lengths from the scale.'),
  F(4, 'Sphere in isometric projection', 'Circle of true radius; centre the isometric radius above the point of contact.'),
  F(4, 'Four-centre method centres', 'Two obtuse corners of the rhombus, and the two points where lines from them to the far mid-points cross.'),
  F(4, 'Box method', 'Enclose the shape in a box, draw the box in isometric, and locate points by offsets.'),
  F(4, 'Relative polar coordinates in AutoCAD', '@length<angle, measured from the last point, angles anticlockwise from the x axis.'),
  F(4, 'Three AutoCAD modify commands', 'TRIM, OFFSET, FILLET (also EXTEND, CHAMFER, MIRROR, COPY, MOVE, ROTATE).'),
];
/* ===================== RULES SHEET ===================== */
const RULES = [
  { m: 1, h: 'Points', rows: [['Front view a\'', 'distance from xy = height above (or below) HP'], ['Top view a', 'distance from xy = distance in front of (or behind) VP'], ['First quadrant', 'a\' above xy, a below'], ['Second', 'both above xy'], ['Third', 'a above xy, a\' below'], ['Fourth', 'both below xy']] },
  { m: 1, h: 'Lines', rows: [['Top view length', 'TL cos θ'], ['Front view length', 'TL cos φ'], ['Limit', 'θ + φ ≤ 90°; at 90° the line is in a profile plane'], ['Apparent angles', 'tan α = sin θ / √(cos²θ − sin²φ), and α ≥ θ, β ≥ φ'], ['Parallel to a plane', 'view on that plane = true length; other view ∥ xy'], ['Perpendicular to a plane', 'view on that plane is a point']] },
  { m: 1, h: 'Traces', rows: [['HT', 'extend front view to xy at h\'; project down to the top view'], ['VT', 'extend top view to xy at v; project up to the front view'], ['No HT', 'line parallel to HP'], ['No VT', 'line parallel to VP']] },
  { m: 2, h: 'Solids: the stage method', rows: [['Axis ⊥ HP', 'draw the top view first'], ['Axis ⊥ VP', 'draw the front view first'], ['Inclined to HP', 'stage 2: redraw FV tilted, project TV'], ['Inclined to VP', 'stage 3: redraw TV turned, project FV'], ['Edge on the ground', 'edge ⊥ VP in stage 1'], ['Corner on the ground', 'diagonal through it ∥ VP in stage 1'], ['Axis at φ to VP', 'sin β = sin φ / cos θ'], ['Hanging freely', 'corner and G on one vertical; G at h/4 (pyramid, cone), h/2 (prism, cylinder)']] },
  { m: 3, h: 'Sections', rows: [['Plane ⊥ VP', 'seen as VT in the front view'], ['Plane ⊥ HP', 'seen as HT in the top view'], ['True shape', 'x1y1 parallel to the trace; distances from the other view'], ['Hatching', 'thin, 45°, evenly spaced'], ['Cone sections', 'circle, ellipse, parabola, hyperbola, triangle']] },
  { m: 3, h: 'Development', rows: [['Prism', 'stretch-out = perimeter; heights from the front view'], ['Cylinder', 'rectangle πD × H, 12 generators'], ['Pyramid', 'arc of radius = true length of slant edge; chords = base sides'], ['Cone', 'sector of radius l, angle 360 r / l'], ['Truncated pyramid or cone', 'carry cut points horizontally to the true-length edge first']] },
  { m: 4, h: 'Isometric', rows: [['Axes', 'vertical and 30° to the horizontal, 120° apart'], ['Isometric length', '0.816 × true length'], ['Isometric view', 'true lengths (1.22 × larger than the projection)'], ['Circle', 'four-centre method inside a rhombus'], ['Sphere', 'circle of true radius; centre the isometric radius above the contact'], ['Hidden edges', 'not shown']] },
  { m: 4, h: 'AutoCAD', rows: [['Absolute', 'x,y'], ['Relative', '@dx,dy'], ['Relative polar', '@length<angle'], ['Draw', 'LINE, CIRCLE, ARC, RECTANG, POLYGON'], ['Modify', 'TRIM, EXTEND, OFFSET, FILLET, CHAMFER, MIRROR'], ['Dimension', 'DIMLINEAR, DIMALIGNED, DIMRADIUS, DIMDIAMETER, DIMANGULAR']] },
];

window.EG = { code: 'GMEST103', name: 'Engineering Graphics and Computer Aided Drawing', short: 'Engineering Graphics', modules: MOD, problems: P, papers: PAPERS, quiz: QUIZ, flash: FLASH, rules: RULES,
  ltpr: '2-0-2-0', credits: 3, objectives: ['To learn the principles and techniques of dimensioning and preparing engineering drawings.', 'To develop the ability to accurately interpret and understand engineering drawings.', 'To learn the features of CAD software.'] };
})();
