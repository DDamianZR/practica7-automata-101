// Diagrama de estados SVG + tablas de transición y codificación.
import { TRANSICIONES, CODIFICACION, NOMBRES } from './fsm.js';
import { s, t, titulo, h, COLOR_ESTADO, TINTA_ESTADO } from './svg.js';

const R = 38;
const POS = [[130, 150], [320, 150], [510, 150], [700, 150]];

function flecha(tipX, tipY, ang) {
  const L = 13, A = 0.42;
  const p = (a) => `${tipX - L * Math.cos(ang + a)},${tipY - L * Math.sin(ang + a)}`;
  return s('polygon', { points: `${tipX},${tipY} ${p(A)} ${p(-A)}` });
}

function recta(x1, y1, x2, y2) {
  return { d: `M${x1},${y1} L${x2 - 11 * Math.cos(Math.atan2(y2 - y1, x2 - x1))},${y2}`, tip: [x2, y2], ang: Math.atan2(y2 - y1, x2 - x1) };
}

function cubica(p0, p1, p2, p3) {
  const ang = Math.atan2(p3[1] - p2[1], p3[0] - p2[0]);
  const fin = [p3[0] - 11 * Math.cos(ang), p3[1] - 11 * Math.sin(ang)];
  return { d: `M${p0} C${p1} ${p2} ${fin}`, tip: p3, ang };
}

function lazo([cx, cy]) {
  return cubica([cx - 22, cy - 31], [cx - 52, cy - 100], [cx + 52, cy - 100], [cx + 22, cy - 31]);
}

export function initDiagram(rootSvg, rootTrans, rootCod) {
  const svg = s('svg', { viewBox: '0 0 800 300', class: 'min', role: 'img', 'aria-labelledby': 'dg-t' }, [
    titulo('Diagrama de estados del autómata detector de 101'),
  ]);
  svg.firstChild.id = 'dg-t';

  const aristas = {}; // clave "estado-x" -> elemento <g>
  function arista(claves, geo, etiqueta, [lx, ly]) {
    const g = s('g', { class: 'arista' }, [s('path', { d: geo.d }), flecha(geo.tip[0], geo.tip[1], geo.ang), t(lx, ly, etiqueta)]);
    for (const c of claves) aristas[c] = g;
    svg.append(g);
  }

  // Inicio -> S0
  svg.append(s('g', { class: 'arista' }, [
    s('path', { d: `M30,150 L${POS[0][0] - R - 11},150` }), flecha(POS[0][0] - R, 150, 0),
    t(30, 134, 'inicio', { class: 'etq-s', style: 'text-anchor:start;font:12px var(--sans);fill:var(--muted)' }),
  ]));

  const [p0, p1, p2, p3] = POS;
  arista(['0-1'], recta(p0[0] + R, 150, p1[0] - R, 150), '1', [(p0[0] + p1[0]) / 2, 138]);
  arista(['1-0'], recta(p1[0] + R, 150, p2[0] - R, 150), '0', [(p1[0] + p2[0]) / 2, 138]);
  arista(['2-1'], recta(p2[0] + R, 150, p3[0] - R, 150), '1', [(p2[0] + p3[0]) / 2, 138]);
  arista(['2-0'], cubica([p2[0] - 20, 150 + 33], [p2[0] - 60, 285], [p0[0] + 60, 285], [p0[0] + 20, 150 + 33]), '0', [(p0[0] + p2[0]) / 2, 284]);
  arista(['0-0'], lazo(p0), '0', [p0[0], 56]);
  arista(['1-1'], lazo(p1), '1', [p1[0], 56]);
  arista(['3-0', '3-1'], lazo(p3), '0,1', [p3[0], 56]);

  const estados = POS.map(([cx, cy], i) => {
    const c = CODIFICACION[i];
    const g = s('g', { class: 'est', style: `--c:${COLOR_ESTADO[i]};--on:${TINTA_ESTADO[i]}` }, [
      s('circle', { class: 'estado-c', cx, cy, r: R }),
      i === 3 ? s('circle', { class: 'estado-c', cx, cy, r: R - 7, style: 'fill:none' }) : null,
      t(cx, cy - 2, NOMBRES[i], { class: 'estado-t' }),
      t(cx, cy + 15, `Z=${c.z}`, { class: 'estado-z' }),
      t(cx, cy + R + 18, `Q1Q0=${c.q1}${c.q0}`, { class: 'etq-s mono', 'text-anchor': 'middle' }),
    ]);
    svg.append(g);
    return g;
  });
  rootSvg.append(svg);

  // Tablas
  const filasT = [];
  const celdas = [];
  const tbT = h('tbody');
  TRANSICIONES.forEach((fila, i) => {
    const tr = h('tr', {}, [
      h('th', { class: 'mono', text: NOMBRES[i], scope: 'row' }),
      ...fila.map((d, x) => {
        const td = h('td', { class: 'mono', text: NOMBRES[d] });
        celdas[`${i}-${x}`] = td;
        return td;
      }),
    ]);
    filasT.push(tr);
    tbT.append(tr);
  });
  rootTrans.append(h('table', {}, [
    h('caption', { text: 'Fila resaltada: estado actual. Celda marcada: última transición tomada.' }),
    h('thead', {}, [h('tr', {}, [h('th', { text: 'Actual' }), h('th', { text: 'X=0' }), h('th', { text: 'X=1' })])]),
    tbT,
  ]));

  const filasC = [];
  const tbC = h('tbody');
  CODIFICACION.forEach((c, i) => {
    const tr = h('tr', {}, [
      h('th', { class: 'mono', text: NOMBRES[i], scope: 'row' }),
      h('td', { class: 'mono', text: c.q1 }), h('td', { class: 'mono', text: c.q0 }), h('td', { class: 'mono', text: c.z }),
    ]);
    filasC.push(tr);
    tbC.append(tr);
  });
  rootCod.append(h('table', {}, [
    h('caption', { text: 'Codificación binaria y salida Moore.' }),
    h('thead', {}, [h('tr', {}, [h('th', { text: 'Estado' }), h('th', { text: 'Q1' }), h('th', { text: 'Q0' }), h('th', { text: 'Z' })])]),
    tbC,
  ]));

  let ultimoId = -1;
  let timer = 0;
  return {
    update(st) {
      estados.forEach((g, i) => g.classList.toggle('activo', i === st.estado));
      filasT.forEach((tr, i) => tr.classList.toggle('activa', i === st.estado));
      filasC.forEach((tr, i) => tr.classList.toggle('activa', i === st.estado));
      Object.values(celdas).forEach((td) => td.classList.remove('celda-activa'));
      const u = st.ultima;
      if (u) celdas[`${u.antes}-${u.x}`].classList.add('celda-activa');
      if (u && u.id !== ultimoId) {
        ultimoId = u.id;
        const g = aristas[`${u.antes}-${u.x}`];
        clearTimeout(timer);
        Object.values(aristas).forEach((a) => a.classList.remove('tomada'));
        g.classList.add('tomada');
        timer = setTimeout(() => g.classList.remove('tomada'), 400);
      }
      if (!u) { clearTimeout(timer); Object.values(aristas).forEach((a) => a.classList.remove('tomada')); }
    },
  };
}
