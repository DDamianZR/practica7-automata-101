// Circuito lógico equivalente (flip-flops D + compuertas) con valores en vivo, ecuaciones y mapas de Karnaugh.
import { CODIFICACION, NOMBRES, ECUACIONES, nodosLogicos, siguiente } from './fsm.js';
import { s, t, titulo, h, reducido } from './svg.js';

const poly = (pts) => 'M' + pts.map((p) => p.join(',')).join(' L');
const and = (x, y) => `M${x},${y - 22} H${x + 28} A22 22 0 0 1 ${x + 28},${y + 22} H${x} Z`;
const or = (x, y) => `M${x},${y - 24} Q${x + 18},${y - 24} ${x + 56},${y} Q${x + 18},${y + 24} ${x},${y + 24} Q${x + 14},${y} ${x},${y - 24} Z`;

// Cada red (net) agrupa los segmentos que siempre llevan el mismo valor.
const REDES = {
  x: { segs: [[[46, 45], [70, 45], [70, 372]], [[70, 65], [95, 65]], [[70, 101], [330, 101]], [[70, 372], [503, 372]]], dots: [[70, 65], [70, 101]], badge: [70, 200], titulo: 'X' },
  xn: { segs: [[[133, 65], [140, 65], [140, 171], [330, 171]]], dots: [], badge: [140, 115], titulo: "X'" },
  q1: { segs: [[[780, 160], [830, 160], [830, 25], [190, 25], [190, 259], [330, 259]], [[190, 79], [330, 79]]], dots: [[190, 79]], badge: [190, 45], titulo: 'Q1' },
  q0: { segs: [[[780, 360], [850, 360], [850, 555], [240, 555], [240, 149], [330, 149]], [[240, 281], [330, 281]]], dots: [[240, 281]], badge: [240, 450], titulo: 'Q0' },
  q1x: { segs: [[[380, 90], [470, 90], [470, 142], [503, 142]]], dots: [], badge: [470, 116], titulo: 'Q1·X' },
  q0xn: { segs: [[[380, 160], [507, 160]]], dots: [], badge: [445, 160], titulo: "Q0·X'" },
  q1q0: { segs: [[[380, 270], [410, 270]], [[410, 270], [410, 178], [503, 178]], [[410, 270], [410, 348], [503, 348]]], dots: [[410, 270]], badge: [410, 312], titulo: 'Q1·Q0' },
  z: { segs: [[[410, 270], [880, 270]]], dots: [], badge: [760, 270], titulo: 'Z' },
  d1: { segs: [[[556, 160], [680, 160]]], dots: [], badge: [612, 160], titulo: 'D1' },
  d0: { segs: [[[556, 360], [680, 360]]], dots: [], badge: [612, 360], titulo: 'D0' },
  clk: { segs: [[[602, 520], [650, 520], [650, 230], [680, 230]], [[650, 430], [680, 430]]], dots: [[650, 430]], badge: [650, 480], titulo: 'CLK' },
  rst: { segs: [[[940, 60], [730, 60], [730, 112]], [[940, 60], [940, 500], [730, 500], [730, 468]]], dots: [], badge: [940, 200], titulo: 'RESET' },
};

function construirCircuito() {
  const svg = s('svg', { viewBox: '0 0 1000 590', class: 'min', role: 'img', 'aria-labelledby': 'lg-t' }, [
    titulo('Circuito lógico equivalente con dos flip-flops D, compuertas NOT, AND y OR'),
  ]);
  svg.firstChild.id = 'lg-t';
  const nets = {};
  const badges = {};
  for (const [id, r] of Object.entries(REDES)) {
    const g = s('g', { class: 'net', 'data-v': '0', 'data-net': id });
    r.segs.forEach((p) => g.append(s('path', { class: 'wire', d: poly(p) })));
    r.dots.forEach(([x, y]) => g.append(s('circle', { class: 'junta', cx: x, cy: y, r: 4 })));
    const txt = t(r.badge[0], r.badge[1] + 4, '0');
    g.append(s('g', { class: 'badge' }, [
      s('rect', { x: r.badge[0] - 10, y: r.badge[1] - 9, width: 20, height: 18, rx: 4 }), txt,
    ]));
    badges[id] = txt;
    nets[id] = g;
    svg.append(g);
  }

  const forma = (d, cls = 'gate') => s('path', { class: cls, d });
  const gt = (x, y, tx) => t(x, y, tx, { class: 'gate-t' });
  // Compuertas
  svg.append(
    forma(and(330, 90)), gt(348, 94, 'AND'),
    forma(and(330, 160)), gt(348, 164, 'AND'),
    forma(and(330, 270)), gt(348, 274, 'AND'),
    forma(or(500, 160)), gt(528, 164, 'OR'),
    forma(or(500, 360)), gt(528, 364, 'OR'),
    s('path', { class: 'gate', d: 'M95,52 L95,78 L125,65 Z' }),
    s('circle', { class: 'gate', cx: 129, cy: 65, r: 4 }), gt(110, 94, 'NOT'),
    t(355, 62, 'Q1·X', { class: 'etq-s mono', 'text-anchor': 'middle' }),
    t(355, 132, "Q0·X'", { class: 'etq-s mono', 'text-anchor': 'middle' }),
    t(355, 232, 'compartida', { class: 'etq-s', 'text-anchor': 'middle' }),
    t(355, 245, 'Q1·Q0', { class: 'etq-s mono', 'text-anchor': 'middle' }),
    t(576, 150, 'D1', { class: 'etq-b mono', 'text-anchor': 'middle' }),
    t(576, 350, 'D0', { class: 'etq-b mono', 'text-anchor': 'middle' }),
  );
  // Flip-flops D (74HC74)
  [[120, 'FF1', 'Q1'], [320, 'FF0', 'Q0']].forEach(([y, nom, q]) => {
    const bajaReset = y === 320;
    svg.append(
      s('rect', { class: 'ff', x: 680, y, width: 100, height: 140, rx: 4 }),
      t(692, y + 44, 'D', { class: 'pin-t' }),
      s('path', { class: 'trazo', d: `M680,${y + 102} L692,${y + 110} L680,${y + 118}` }),
      t(698, y + 114, 'CLK', { class: 'pin-t' }),
      t(770, y + 44, 'Q', { class: 'pin-t', 'text-anchor': 'end' }),
      t(805, y + 44, q, { class: 'etq-b mono' }),
      t(730, y + 76, nom, { class: 'etq-b mono', 'text-anchor': 'middle' }),
      t(730, y + 94, '74HC74', { class: 'etq-s mono', 'text-anchor': 'middle' }),
      s('circle', { class: 'gate', cx: 730, cy: bajaReset ? y + 144 : y - 4, r: 4 }),
      t(730, bajaReset ? y + 126 : y + 20, 'CLR', { class: 'pin-t', 'text-anchor': 'middle' }),
    );
  });
  // Puertos
  const puerto = (x, y, tx, ancla) => svg.append(
    s('circle', { class: 'rel', cx: x, cy: y, r: 5 }),
    t(ancla === 'end' ? x - 12 : x + 12, y + 5, tx, { class: 'etq-b mono', 'text-anchor': ancla }),
  );
  puerto(46, 45, 'X', 'end');
  puerto(602, 520, 'CLK', 'end');
  puerto(886, 270, 'Z', 'start');
  svg.append(s('circle', { class: 'rel', cx: 940, cy: 60, r: 5 }), t(940, 40, 'RESET (activo en 0)', { class: 'etq-s mono', 'text-anchor': 'end' }));
  svg.append(
    t(20, 585, 'Lógica combinacional: calcula D1, D0 y Z a partir de Q1, Q0 y X.', { class: 'etq-s' }),
    t(980, 585, 'Registro de estado: 74HC74, CLK y RESET comunes.', { class: 'etq-s', 'text-anchor': 'end' }),
  );
  return { svg, nets, badges };
}

function tablaExcitacion() {
  const tb = h('tbody');
  for (let s0 = 0; s0 < 4; s0++) for (let x = 0; x < 2; x++) {
    const n = siguiente(s0, x);
    const c = CODIFICACION[s0];
    tb.append(h('tr', {}, [c.q1, c.q0, x, n >> 1, n & 1].map((v) => h('td', { class: 'mono', text: v }))));
  }
  return h('table', {}, [
    h('thead', {}, [h('tr', {}, ['Q1', 'Q0', 'X', 'Q1⁺', 'Q0⁺'].map((v) => h('th', { text: v })))]),
    tb,
  ]);
}

function kmap(nombre, bit, grupos) {
  const X0 = 96, Y0 = 52, W = 62, H = 46;
  const filas = [0, 1, 3, 2]; // Q1Q0 en código Gray
  const svg = s('svg', { viewBox: '0 0 340 340', role: 'img', style: 'width:100%;height:auto;max-width:420px' }, [
    titulo(`Mapa de Karnaugh de ${nombre}`),
    t(X0 + W, 22, 'X', { class: 'etq-b mono', 'text-anchor': 'middle' }),
    t(30, Y0 + 2 * H, 'Q1Q0', { class: 'etq-b mono', 'text-anchor': 'middle' }),
    t(170, 14, nombre, { class: 'etq-b mono', 'text-anchor': 'start', style: 'display:none' }),
  ]);
  [0, 1].forEach((c) => svg.append(t(X0 + c * W + W / 2, Y0 - 8, String(c), { class: 'etq mono', 'text-anchor': 'middle' })));
  filas.forEach((q, r) => {
    svg.append(t(X0 - 12, Y0 + r * H + H / 2 + 5, `${q >> 1}${q & 1}`, { class: 'etq mono', 'text-anchor': 'end' }));
    [0, 1].forEach((x) => {
      const n = siguiente(q, x);
      const v = bit === 1 ? n >> 1 : n & 1;
      const m = (q << 1) | x;
      svg.append(
        s('rect', { class: 'kcel', x: X0 + x * W, y: Y0 + r * H, width: W, height: H }),
        t(X0 + x * W + W / 2, Y0 + r * H + H / 2 + 1, String(v), { class: 'kv', style: v ? '' : 'fill:var(--muted)' }),
        t(X0 + x * W + W - 5, Y0 + r * H + 12, `m${m}`, { class: 'etq-s mono', 'text-anchor': 'end', style: 'font-size:10px' }),
      );
    });
  });
  const estilos = [{ dash: '' , w: 3, c: 'var(--accent)' }, { dash: '9 5', w: 2.5, c: 'var(--ink)' }, { dash: '2 5', w: 3.5, c: 'var(--ink)' }];
  grupos.forEach((g, i) => {
    const e = estilos[i], ins = g.ins;
    svg.append(s('rect', {
      class: 'kgrupo', x: X0 + g.c0 * W + ins, y: Y0 + g.r0 * H + ins,
      width: (g.c1 - g.c0 + 1) * W - 2 * ins, height: (g.r1 - g.r0 + 1) * H - 2 * ins, rx: 12,
      stroke: e.c, 'stroke-width': e.w, 'stroke-dasharray': e.dash,
    }));
    const ly = Y0 + 4 * H + 26 + i * 22;
    svg.append(
      s('line', { x1: X0 - 50, x2: X0 - 14, y1: ly - 5, y2: ly - 5, stroke: e.c, 'stroke-width': e.w, 'stroke-dasharray': e.dash }),
      t(X0 - 4, ly, g.nombre, { class: 'etq mono' }),
    );
  });
  return svg;
}

export function initLogic({ raiz, fase, ecuaciones, exc, mapas }) {
  const { svg, nets, badges } = construirCircuito();
  raiz.append(svg);

  ecuaciones.append(
    h('div', { text: ECUACIONES.d1 }), h('div', { text: ECUACIONES.d0 }), h('div', { text: ECUACIONES.z }),
    h('div', { text: 'Q1⁺ = D1,  Q0⁺ = D0', style: 'color:var(--muted);font-size:.9rem' }),
  );
  exc.append(tablaExcitacion());
  mapas.append(
    h('div', { class: 'card' }, [h('h3', { text: 'D1 = Q1·Q0 + Q1·X + Q0·X\'', style: 'margin-top:0;font-family:var(--mono);font-size:1rem' }),
      kmap('D1', 1, [
        { c0: 0, c1: 1, r0: 2, r1: 2, ins: 4, nombre: 'Q1·Q0  (m6, m7)' },
        { c0: 1, c1: 1, r0: 2, r1: 3, ins: 9, nombre: 'Q1·X  (m5, m7)' },
        { c0: 0, c1: 0, r0: 1, r1: 2, ins: 9, nombre: "Q0·X'  (m2, m6)" },
      ])]),
    h('div', { class: 'card' }, [h('h3', { text: 'D0 = X + Q1·Q0', style: 'margin-top:0;font-family:var(--mono);font-size:1rem' }),
      kmap('D0', 0, [
        { c0: 1, c1: 1, r0: 0, r1: 3, ins: 4, nombre: 'X  (m1, m3, m5, m7)' },
        { c0: 0, c1: 1, r0: 2, r1: 2, ins: 10, nombre: 'Q1·Q0  (m6, m7)' },
      ])]),
  );

  const set = (id, v) => { nets[id].dataset.v = v ? '1' : '0'; badges[id].textContent = v ? '1' : '0'; };
  function pintar(q1, q0, x, clk = 0, rst = 1) {
    const n = nodosLogicos(q1, q0, x);
    set('x', x); set('xn', n.xn); set('q1', q1); set('q0', q0);
    set('q1x', n.q1x); set('q0xn', n.q0xn); set('q1q0', n.q1q0);
    set('d1', n.d1); set('d0', n.d0); set('z', n.z); set('clk', clk); set('rst', rst);
    return n;
  }

  let ultimoId = -1, ultimoReset = 0, timers = [], ocupado = false;
  const limpiar = () => { timers.forEach(clearTimeout); timers = []; ocupado = false; };
  const espera = (fn, ms) => timers.push(setTimeout(fn, ms));
  const reposo = (st) => {
    const c = CODIFICACION[st.estado];
    const n = pintar(c.q1, c.q0, st.x);
    fase.innerHTML = `Reposo en <b>${NOMBRES[st.estado]}</b> (Q1Q0=${c.q1}${c.q0}), X=${st.x}. Las compuertas ya calcularon D1=${n.d1}, D0=${n.d0}; Z=${n.z}.`;
  };

  return {
    update(st) {
      const u = st.ultima;
      if (st.reinicios !== ultimoReset) {
        ultimoReset = st.reinicios; ultimoId = u ? u.id : -1; limpiar();
        pintar(0, 0, 0, 0, 0);
        fase.innerHTML = '<b>RESET</b>: la entrada CLR pone Q1 y Q0 en 0 sin esperar el reloj.';
        if (reducido()) { reposo(st); return; }
        ocupado = true;
        espera(() => { ocupado = false; reposo(st); }, 400);
        return;
      }
      if (u && u.id !== ultimoId) {
        ultimoId = u.id; limpiar();
        const a = CODIFICACION[u.antes], d = CODIFICACION[u.despues];
        const n = pintar(a.q1, a.q0, u.x);
        if (reducido()) { reposo(st); return; }
        ocupado = true;
        fase.innerHTML = `1) <b>Combinacional</b>: X=${u.x} se propaga con Q1Q0=${a.q1}${a.q0} (${NOMBRES[u.antes]}). Resultan D1=${n.d1}, D0=${n.d0}.`;
        espera(() => {
          pintar(d.q1, d.q0, u.x, 1);
          fase.innerHTML = `2) <b>Flanco ↑ de CLK</b>: Q1←D1=${n.d1}, Q0←D0=${n.d0}. Nuevo estado <b>${NOMBRES[u.despues]}</b>, Z=${d.z}.`;
        }, 420);
        espera(() => { ocupado = false; reposo(st); }, 1100);
        return;
      }
      if (!ocupado) reposo(st);
    },
  };
}
