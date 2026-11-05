// Guía de conexiones: protoboard SVG (estilo Fritzing) + tabla de pines.
import { s, t, titulo, h } from './svg.js';

// Tabla de AGENTS.md sección 3.
export const PINES = [
  { pin: 'D2', comp: 'Botón 0', conn: 'Pin ↔ botón ↔ GND (INPUT_PULLUP, sin resistencia externa)', color: '#e67e22' },
  { pin: 'D3', comp: 'Botón 1', conn: 'Pin ↔ botón ↔ GND (INPUT_PULLUP)', color: '#9b59b6' },
  { pin: 'D4', comp: 'Botón RESET', conn: 'Pin ↔ botón ↔ GND (INPUT_PULLUP)', color: '#d81b84' },
  { pin: 'D8', comp: 'LED S0 (rojo)', conn: 'Pin → 220 Ω → ánodo LED; cátodo → GND', color: '#e53935' },
  { pin: 'D9', comp: 'LED S1 (amarillo)', conn: 'Pin → 220 Ω → ánodo LED; cátodo → GND', color: '#f5c400' },
  { pin: 'D10', comp: 'LED S2 (azul)', conn: 'Pin → 220 Ω → ánodo LED; cátodo → GND', color: '#2f7de1' },
  { pin: 'D11', comp: 'LED S3 / ACEPTA (verde)', conn: 'Pin → 220 Ω → ánodo LED; cátodo → GND', color: '#2e9d4f' },
];

const INK = '#1a1e22';
const COL = (n) => 345 + 17 * (n - 1);
const FILA = { a: 170, b: 186, c: 202, d: 218, e: 234, f: 266, g: 282, h: 298, i: 314, j: 330 };
const RIEL = 382;
const PIN_Y = { D2: 110, D3: 134, D4: 158, D8: 206, D9: 230, D10: 254, D11: 278, GND: 326 };

function cable(p0, p1, color, curva) {
  const [x0, y0] = p0, [x1, y1] = p1;
  const d = curva
    ? `M${x0},${y0} C${x0 + curva[0]},${y0 + curva[1]} ${x1},${y1 - curva[2]} ${x1},${y1}`
    : `M${x0},${y0} L${x1},${y1}`;
  return s('g', {}, [
    s('path', { d, fill: 'none', stroke: 'rgba(255,255,255,.7)', 'stroke-width': 7 }),
    s('path', { d, fill: 'none', stroke: color, 'stroke-width': 4 }),
    s('circle', { cx: x1, cy: y1, r: 4.5, fill: color, stroke: '#0008', 'stroke-width': 1 }),
  ]);
}

export function initWiring(raiz, tablaRaiz) {
  const svg = s('svg', { viewBox: '0 0 1000 440', class: 'min', role: 'img', 'aria-labelledby': 'wr-t' }, [
    titulo('Vista de protoboard: Arduino Uno a la izquierda, tres botones cruzando el canal central y cuatro LEDs con resistencia de 220 ohmios'),
  ]);
  svg.firstChild.id = 'wr-t';

  // Arduino Uno
  svg.append(
    s('rect', { x: 20, y: 40, width: 230, height: 360, rx: 14, fill: '#0e6b73', stroke: '#08454b', 'stroke-width': 3 }),
    s('rect', { x: 20, y: 70, width: 70, height: 66, rx: 4, fill: '#c9ced4', stroke: '#8b939b', 'stroke-width': 2 }),
    t(55, 107, 'USB', { fill: INK, 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle' }),
    s('rect', { x: 110, y: 240, width: 70, height: 90, rx: 4, fill: '#1c2126' }),
    t(145, 290, 'ATmega', { fill: '#cfd6dc', 'font-size': 12, 'text-anchor': 'middle', 'font-family': 'monospace' }),
    t(110, 380, 'Arduino Uno', { fill: '#ffffff', 'font-size': 20, 'font-weight': 700 }),
    s('rect', { x: 238, y: 92, width: 12, height: 252, fill: '#1c2126' }),
  );
  for (const [nom, y] of Object.entries(PIN_Y)) {
    svg.append(
      s('rect', { x: 243, y: y - 5, width: 10, height: 10, fill: '#e3c76b', stroke: '#8a7424' }),
      t(232, y + 5, nom === 'GND' ? 'GND' : nom, { fill: '#ffffff', 'font-size': 15, 'font-weight': 700, 'text-anchor': 'end', 'font-family': 'ui-monospace, Consolas, monospace' }),
    );
  }

  // Protoboard
  svg.append(
    s('rect', { x: 320, y: 140, width: 660, height: 276, rx: 8, fill: '#e8e3d3', stroke: '#a8a08a', 'stroke-width': 2 }),
    s('rect', { x: 322, y: 246, width: 656, height: 8, fill: '#c9c2ac' }),
  );
  const holes = s('g', { fill: '#7b7564' });
  for (let n = 1; n <= 36; n++) {
    for (const y of Object.values(FILA)) holes.append(s('circle', { cx: COL(n), cy: y, r: 2.4 }));
    if (n % 5 === 0 || n === 1) svg.append(t(COL(n), 160, String(n), { fill: '#5b564a', 'font-size': 10, 'text-anchor': 'middle' }));
  }
  for (const [l, y] of Object.entries(FILA)) svg.append(t(332, y + 3, l, { fill: '#5b564a', 'font-size': 9, 'text-anchor': 'middle' }));
  // Riel de tierra y de alimentación (no usada)
  svg.append(
    s('line', { x1: 340, x2: 950, y1: RIEL - 12, y2: RIEL - 12, stroke: '#2f7de1', 'stroke-width': 2 }),
    s('line', { x1: 340, x2: 950, y1: RIEL + 18, y2: RIEL + 18, stroke: '#d33', 'stroke-width': 2 }),
    t(956, RIEL - 7, '−', { fill: '#2f7de1', 'font-size': 18, 'font-weight': 700 }),
    t(956, RIEL + 24, '+', { fill: '#d33', 'font-size': 18, 'font-weight': 700 }),
  );
  for (let n = 1; n <= 36; n++) {
    holes.append(s('circle', { cx: COL(n), cy: RIEL, r: 2.4 }), s('circle', { cx: COL(n), cy: RIEL + 12, r: 2.4 }));
  }
  svg.append(holes);
  svg.append(t(335, 408, 'Riel de GND (−)', { fill: '#5b564a', 'font-size': 11 }));
  const nota = t(630, 408, 'Riel + sin usar', { fill: '#5b564a', 'font-size': 11 });
  svg.append(nota);

  const cables = s('g');
  const piezas = s('g');
  // Botones
  [['0', 3, 'D2'], ['1', 9, 'D3'], ['RESET', 15, 'D4']].forEach(([nom, c, pin], i) => {
    const color = PINES[i].color;
    const x1 = COL(c), x2 = COL(c + 2);
    piezas.append(
      s('rect', { x: x1 - 11, y: 224, width: x2 - x1 + 22, height: 52, rx: 6, fill: '#2b3036', stroke: '#111', 'stroke-width': 2 }),
      s('circle', { cx: (x1 + x2) / 2, cy: 250, r: 13, fill: '#4a525b', stroke: '#111', 'stroke-width': 2 }),
    );
    for (const [x, y] of [[x1, FILA.e], [x2, FILA.e], [x1, FILA.f], [x2, FILA.f]]) {
      piezas.append(s('rect', { x: x - 3.5, y: y - 3.5, width: 7, height: 7, fill: '#c9ced4', stroke: '#6b727a' }));
    }
    piezas.append(
      t((x1 + x2) / 2, 302, `Botón ${nom}`, { fill: INK, 'font-size': 13, 'font-weight': 700, 'text-anchor': 'middle' }),
      t(x1 - 6, FILA.e - 10, 'señal', { fill: INK, 'font-size': 10, 'text-anchor': 'middle' }),
      t(x2 + 4, FILA.f + 18, 'GND', { fill: INK, 'font-size': 10, 'text-anchor': 'middle' }),
    );
    cables.append(cable([250, PIN_Y[pin]], [x1, FILA.a], color, [90, -40, 60]));
    cables.append(cable([x2, FILA.j], [x2, RIEL], '#15181c'));
  });

  // LEDs con resistencia de 220 ohmios que cruza el canal
  const leds = [['D8', 22, '#e53935', 'S0'], ['D9', 26, '#f5c400', 'S1'], ['D10', 30, '#2f7de1', 'S2'], ['D11', 34, '#2e9d4f', 'S3']];
  leds.forEach(([pin, X, color, nom]) => {
    const xa = COL(X), xc = COL(X + 1);
    // resistencia: cuerpo con bandas rojo-rojo-marrón-dorado (220 Ω)
    piezas.append(
      s('line', { x1: xa, x2: xa, y1: FILA.e, y2: FILA.f, stroke: '#9aa0a6', 'stroke-width': 2.5 }),
      s('rect', { x: xa - 6, y: 237, width: 12, height: 26, rx: 5, fill: '#d9b98a', stroke: '#8a6f3f' }),
      ...[[241, '#c62828'], [246, '#c62828'], [251, '#6b3f1d'], [257, '#c9a227']].map(([y, f]) => s('rect', { x: xa - 6, y, width: 12, height: 2.6, fill: f })),
      t(xa - 10, 254, '220Ω', { fill: INK, 'font-size': 10, 'text-anchor': 'end' }),
    );
    // LED: pata larga = ánodo (columna de la resistencia), pata corta = cátodo
    piezas.append(
      s('line', { x1: xa, y1: 304, x2: xa, y2: FILA.i, stroke: '#9aa0a6', 'stroke-width': 2.5 }),
      s('line', { x1: xc, y1: 304, x2: xc, y2: FILA.i - 4, stroke: '#9aa0a6', 'stroke-width': 2.5 }),
      s('circle', { cx: (xa + xc) / 2, cy: 296, r: 12, fill: color, stroke: '#0006', 'stroke-width': 1.5 }),
      s('rect', { x: xc + 5, y: 290, width: 2, height: 12, fill: '#0006' }),
      t(xa - 2, 346, '+', { fill: INK, 'font-size': 14, 'font-weight': 700, 'text-anchor': 'end' }),
      t(xc + 2, 346, '−', { fill: INK, 'font-size': 14, 'font-weight': 700 }),
      t(xa - 14, 362, `LED ${nom}`, { fill: INK, 'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle' }),
    );
    cables.append(cable([250, PIN_Y[pin]], [xa, FILA.a], color, [90 + (X - 22) * 3, -60, 70]));
    cables.append(cable([xc, FILA.j], [xc, RIEL], '#15181c'));
  });
  // GND del Arduino al riel
  cables.append(cable([250, PIN_Y.GND], [COL(1), RIEL], '#15181c', [40, 30, 30]));

  svg.append(piezas, cables);
  svg.append(
    t(20, 428, 'Pata larga del LED (+) = ánodo, del lado de la resistencia. Pata corta (−) = cátodo, hacia GND.', { 'font-size': 13, fill: 'var(--muted)' }),
  );
  raiz.append(svg);

  // Tabla pin → componente → conexión
  tablaRaiz.append(h('table', {}, [
    h('thead', {}, [h('tr', {}, ['Pin', 'Componente', 'Conexión'].map((x) => h('th', { text: x })))]),
    h('tbody', {}, PINES.map((p) => h('tr', {}, [
      h('td', { class: 'mono', text: p.pin }), h('td', { text: p.comp, style: 'text-align:left' }), h('td', { text: p.conn, style: 'text-align:left' }),
    ]))),
    h('caption', { text: 'D0 y D1 no se usan: están reservados para el Serial. El botón activo es LOW y el antirrebote es por software (30 ms).' }),
  ]));
}
