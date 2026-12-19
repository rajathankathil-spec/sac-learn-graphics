/* SAC LEARN · Engineering Graphics — line types, dimensioning, projection symbols, four-centre method, AutoCAD session */
(() => {
const { H } = window.EGB, D2R = Math.PI / 180;
const { f1 } = H;

function lineTypes() {
  const rows = [
    ['A', 'Continuous thick', 'final', 'Visible outlines and edges'],
    ['B', 'Continuous thin', 'cons', 'Dimension, extension and projection lines, hatching, leaders'],
    ['C', 'Continuous thin, freehand', 'wavy', 'Short break lines, edges of partial views'],
    ['D', 'Thin with zigzags', 'zig', 'Long break lines'],
    ['E', 'Dashed (thick or thin)', 'hidden', 'Hidden outlines and edges'],
    ['F', 'Chain thin', 'axis', 'Centre lines, lines of symmetry, paths of motion'],
    ['G', 'Chain thin, thick at the ends', 'cut', 'Cutting planes'],
  ];
  const steps = [H.step('Lines in engineering drawing (BIS SP 46)', 'BIS SP 46 recommends a small set of line types. Each has one job, so a reader can tell an outline from a centre line at a glance. Use two thicknesses, thick about 0.7 mm and thin about 0.35 mm on paper.', [H.X([0, 6], 'Line', { al: 'left', c: 'fg', w: 500 }), H.X([118, 6], 'Used for', { al: 'left', c: 'fg', w: 500 })])];
  rows.forEach(([k, n, s, use], i) => {
    const y = -12 - i * 16, prims = [H.X([0, y + 5], `${k}  ${n}`, { al: 'left', size: 11 })];
    if (s === 'wavy') { const pts = []; for (let x = 0; x <= 100; x += 2) pts.push([x, y - 2 + Math.sin(x / 5) * 1.6]); prims.push(H.P(pts, 'cons')); }
    else if (s === 'zig') prims.push(H.P([[0, y - 2], [44, y - 2], [47, y + 2], [50, y - 6], [53, y - 2], [100, y - 2]], 'cons'));
    else prims.push(H.L([0, y - 2], [100, y - 2], s));
    prims.push(H.X([118, y - 2], use, { al: 'left', size: 11 }));
    steps.push(H.step(`${k}: ${n}`, use + '.', prims));
  });
  /* example part */
  const ox = 0, oy = -178;
  const R = (x, y) => [ox + x, oy + y];
  steps.push(H.step('All of them on one drawing', 'Front view of a block with a drilled hole: the outline is thick (A), the hole is hidden (E), its axis is a chain line (F), and the dimensions use thin lines (B).', [
    H.P([R(0, 0), R(90, 0), R(90, 40), R(0, 40)], 'final', { close: true }),
    H.L(R(35, 0), R(35, 40), 'hidden'), H.L(R(55, 0), R(55, 40), 'hidden'), H.L(R(45, -6), R(45, 46), 'axis'),
    H.DIM(R(0, 40), R(90, 40), 8, '90'), H.DIM(R(90, 0), R(90, 40), -8, '40'), H.DIM(R(35, 0), R(55, 0), -8, '⌀20'),
    H.L(R(-12, 20), R(102, 20), 'cut'), H.X(R(108, 20), 'A–A', { size: 11, al: 'left' }),
  ]));
  return { steps };
}

function dimensioning() {
  const steps = []; const o = (x, y) => [x, y];
  const plate = [o(0, 0), o(100, 0), o(100, 60), o(0, 60)];
  steps.push(H.step('The object', 'A plate 100 × 60 mm with a hole of 24 mm diameter. Draw its outline first with thick lines.', [H.P(plate, 'final', { close: true }), H.A([65, 30], 12, 0, 360, 'final'), H.L([65, 14], [65, 46], 'axis'), H.L([49, 30], [81, 30], 'axis')]));
  steps.push(H.step('Extension lines', 'Thin lines that carry the edges out of the view. Leave a small gap (about 1 mm) from the outline and run them about 3 mm past the dimension line.', [H.L([0, 62], [0, 76], 'cons'), H.L([100, 62], [100, 76], 'cons'), H.L([102, 0], [118, 0], 'cons'), H.L([102, 60], [118, 60], 'cons')]));
  steps.push(H.step('Dimension lines and arrowheads', 'A thin line parallel to the feature, ending in arrowheads that touch the extension lines. Arrowheads are about three times as long as they are wide.', [H.DIM([0, 60], [100, 60], 12, ''), H.DIM([100, 0], [100, 60], -14, '')]));
  steps.push(H.step('Dimension text', 'Write the size in millimetres without the unit. In the aligned system (used here) the text sits above the dimension line and reads from the bottom or from the right of the sheet.', [H.DIM([0, 60], [100, 60], 12, '100'), H.DIM([100, 0], [100, 60], -14, '60')]));
  steps.push(H.step('Leader for the hole', 'A leader is a thin line from a note to the feature, ending in an arrowhead on the circle. Diameters are written with the symbol ⌀.', [H.L([73.5, 38.5], [92, 54], 'cons'), H.L([92, 54], [108, 54], 'cons'), H.X([118, 54], '⌀24', { size: 12, c: 'fg' })]));
  steps.push(H.step('Locate the hole', 'Position features from a datum, here the left and bottom edges. Never dimension to a hidden line, and never use the outline itself as a dimension line.', [H.L([65, -2], [65, -18], 'cons'), H.L([0, -2], [0, -18], 'cons'), H.DIM([0, 0], [65, 0], -14, '65'), H.L([-2, 30], [-18, 30], 'cons'), H.L([-2, 0], [-18, 0], 'cons'), H.DIM([0, 0], [0, 30], 14, '30')]));
  return { steps, res: [['System used', 'Aligned'], ['Units', 'mm, not written']] };
}

function symbols(kind) {
  const steps = []; const third = kind === 'third';
  const tz = (ox) => [[ox, -8], [ox + 30, -14], [ox + 30, 14], [ox, 8]];
  const fvX = third ? 40 : 0, svX = third ? 10 : 55;
  steps.push(H.step('Front view of the frustum', 'The symbol is drawn from a frustum of a cone lying with its axis horizontal, small end on the left.', [H.P(tz(fvX), 'final', { close: true }), H.L([fvX - 5, 0], [fvX + 35, 0], 'axis')]));
  steps.push(H.step(third ? 'View from the left, placed on the left' : 'View from the left, placed on the right', third ? 'In third angle projection the plane is between you and the object, so the view from the left is drawn on the left.' : 'In first angle projection the object is between you and the plane, so the view from the left is drawn on the right of the front view.', [H.A([svX, 0], 14, 0, 360, 'final'), H.A([svX, 0], 8, 0, 360, 'final'), H.L([svX - 18, 0], [svX + 18, 0], 'axis'), H.L([svX, -18], [svX, 18], 'axis')]));
  return { steps, res: [['Projection', third ? 'Third angle' : 'First angle (BIS)']] };
}

function fourCentre(p) {
  const r = p.d / 2, s = p.iso ? Math.sqrt(2 / 3) : 1, c30 = Math.cos(30 * D2R), P = (u, v) => [s * (u - v) * c30, -s * (u + v) / 2];
  const Pt = P(-r, -r), Pb = P(r, r), Pl = P(-r, r), Pr = P(r, -r), mtl = H.lerp(Pt, Pl, .5), mtr = H.lerp(Pt, Pr, .5), mbl = H.lerp(Pb, Pl, .5), mbr = H.lerp(Pb, Pr, .5), cl = H.ix(Pb, mtl, Pt, mbl), cr = H.ix(Pb, mtr, Pt, mbr);
  const steps = [];
  steps.push(H.step('Enclose the circle in a square', `A circle of ${p.d} mm diameter on a horizontal face fits inside a square of side ${p.d} mm. In isometric the square becomes a rhombus with sides at 30°${p.iso ? `, each ${f1(p.d * s)} mm long (isometric length)` : ` of ${p.d} mm`}.`, [H.P([Pt, Pr, Pb, Pl], 'cons', { close: true }), H.L(Pl, Pr, 'axis'), H.L(Pt, Pb, 'axis')]));
  steps.push(H.step('Mark the mid-points', 'The ellipse touches the rhombus at the mid-points of its four sides.', [mtl, mtr, mbl, mbr].map(q => H.D(q, { r: 2.4, c: 'acc' }))));
  steps.push(H.step('Join obtuse corners to far mid-points', 'From each obtuse (120°) corner draw lines to the mid-points of the two opposite sides. They cross on the long diagonal at two points.', [H.L(Pb, mtl, 'cons'), H.L(Pb, mtr, 'cons'), H.L(Pt, mbl, 'cons'), H.L(Pt, mbr, 'cons'), H.D(cl, { r: 2.6 }), H.T(cl, 'C3', 's'), H.D(cr, { r: 2.6 }), H.T(cr, 'C4', 's'), H.D(Pb, { r: 2.6 }), H.T(Pb, 'C1', 's'), H.D(Pt, { r: 2.6 }), H.T(Pt, 'C2', 'n')]));
  steps.push(H.step('Draw the two large arcs', 'With each obtuse corner (C1, C2) as centre, draw the arc between the two far mid-points.', [H.arcTo(Pb, mtl, mtr, 'final'), H.arcTo(Pt, mbl, mbr, 'final')]));
  steps.push(H.step('Draw the two small arcs', 'With the crossing points (C3, C4) as centres, close the ellipse with the two small arcs. The four arcs meet smoothly at the mid-points.', [H.arcTo(cl, mtl, mbl, 'final'), H.arcTo(cr, mtr, mbr, 'final')]));
  return { steps, res: [['Major axis', f1(p.d * s * 1.2247) + ' mm'], ['Minor axis', f1(p.d * s * .7071) + ' mm']] };
}

function cadPlate() {
  const steps = [];
  const cmd = (c, d, prims) => ({ t: c, d, prims: prims.flat().filter(Boolean), cmd: c });
  const corner = [[20, 20], [120, 20], [120, 80], [20, 80]];
  steps.push(cmd('LIMITS', '<code>LIMITS</code> ↵ <code>0,0</code> ↵ <code>297,210</code> ↵, then <code>ZOOM</code> ↵ <code>A</code> ↵. This sets an A4 sheet in millimetres and fits it to the screen.', [H.P([[0, 0], [160, 0], [160, 110], [0, 110]], 'ghost', { close: true })]));
  steps.push(cmd('LINE', '<code>LINE</code> ↵ <code>20,20</code> ↵ <code>@100&lt;0</code> ↵ <code>@60&lt;90</code> ↵ <code>@100&lt;180</code> ↵ <code>C</code> ↵. Absolute coordinates for the first point, then relative polar coordinates (@length&lt;angle). C closes the shape.', [H.P(corner, 'cad', { close: true })]));
  steps.push(cmd('CIRCLE', '<code>CIRCLE</code> ↵ <code>85,50</code> ↵ <code>12</code> ↵. Centre point, then the radius (type <code>D</code> first to give a diameter).', [H.A([85, 50], 12, 0, 360, 'cad')]));
  steps.push(cmd('CIRCLE (second hole)', '<code>CIRCLE</code> ↵ <code>45,50</code> ↵ <code>D</code> ↵ <code>16</code> ↵, this time giving the diameter.', [H.A([45, 50], 8, 0, 360, 'cad')]));
  steps.push(cmd('FILLET', '<code>FILLET</code> ↵ <code>R</code> ↵ <code>10</code> ↵, then pick the two lines at the top right corner. The corner is trimmed and replaced with a tangent arc.', [H.A([110, 70], 10, 0, 90, 'cad'), H.L([110, 80], [120, 80], 'ghost'), H.L([120, 70], [120, 80], 'ghost')]));
  steps.push(cmd('Centre lines', '<code>LINETYPE</code> loads CENTER, then <code>LINE</code> draws the centre lines of each hole on a separate layer (<code>LAYER</code> lets you give it its own colour and line type).', [H.L([85, 34], [85, 66], 'axis'), H.L([69, 50], [101, 50], 'axis'), H.L([45, 38], [45, 62], 'axis'), H.L([33, 50], [57, 50], 'axis')]));
  steps.push(cmd('DIMLINEAR', '<code>DIMLINEAR</code> ↵, pick the two end points, then place the dimension line. Repeat for the height. AutoCAD measures the length for you.', [H.DIM([20, 20], [120, 20], -12, '100'), H.DIM([20, 20], [20, 80], 12, '60')]));
  steps.push(cmd('DIMDIAMETER and DIMRADIUS', '<code>DIMDIAMETER</code> ↵ picks a circle and adds ⌀24; <code>DIMRADIUS</code> ↵ picks the fillet and adds R10.', [H.L([93.5, 58.5], [106, 96], 'dim'), H.X([112, 98], '⌀24', { c: 'fg', size: 12 }), H.L([117, 77], [132, 92], 'dim'), H.X([138, 94], 'R10', { c: 'fg', size: 12 }), H.L([39.3, 55.7], [30, 96], 'dim'), H.X([24, 98], '⌀16', { c: 'fg', size: 12 })]));
  steps.push(cmd('Locate the holes', '<code>DIMLINEAR</code> again from the left edge to each hole centre. Always dimension from a datum edge.', [H.DIM([20, 50], [45, 50], 28, '25'), H.DIM([45, 50], [85, 50], 28, '40'), H.DIM([120, 20], [120, 50], -14, '30')]));
  return { steps, res: [['Commands used', 'LIMITS, LINE, CIRCLE, FILLET, LINETYPE, DIMLINEAR, DIMDIAMETER, DIMRADIUS']] };
}

Object.assign(window.EGB, { lineTypes, dimensioning, symbols, fourCentre, cadPlate });
})();
