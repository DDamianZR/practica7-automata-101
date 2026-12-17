// Modelo único del autómata de Moore detector de "101". De aquí salen la protoboard, el diagrama
// de estados, el circuito lógico, la tabla, la carta de tiempos y el monitor serie.
// La especificación (estados, transiciones, codificación y ecuaciones) no se modifica.

export const NOMBRES = ['S0', 'S1', 'S2', 'S3'];
export const SIGNIFICADO = ['Inicio / nada útil leído', 'Se leyó 1', 'Se leyó 10', 'Se leyó 101 (acepta)'];

// TRANSICIONES[estado][x] = siguiente estado. S3 es absorbente.
export const TRANSICIONES = [[0, 1], [2, 1], [0, 3], [3, 3]];
// Codificación binaria Q1Q0 y salida Z (Moore: depende solo del estado).
export const CODIFICACION = [{ q1: 0, q0: 0, z: 0 }, { q1: 0, q0: 1, z: 0 }, { q1: 1, q0: 0, z: 0 }, { q1: 1, q0: 1, z: 1 }];
export const ECUACIONES = { d1: "D1 = Q1·Q0 + Q1·X + Q0·X'", d0: 'D0 = X + Q1·Q0', z: 'Z = Q1·Q0' };

export const siguiente = (s, x) => TRANSICIONES[s][x ? 1 : 0];

// Valor de cada nodo del circuito lógico para (Q1, Q0, X).
export function nodosLogicos(q1, q0, x) {
  const xn = x ? 0 : 1;
  const q1q0 = q1 & q0;
  const q1x = q1 & x;
  const q0xn = q0 & xn;
  return { xn, q1q0, q1x, q0xn, d1: q1q0 | q1x | q0xn, d0: x | q1q0, z: q1q0 };
}
export function siguienteEcuaciones(s, x) {
  const { q1, q0 } = CODIFICACION[s];
  const n = nodosLogicos(q1, q0, x ? 1 : 0);
  return (n.d1 << 1) | n.d0;
}

export const limpiar = (cadena) => String(cadena ?? '').replace(/[^01]/g, '');
// Traza de una cadena desde S0: [{ t, x, antes, despues, q1, q0, z }].
export function run(cadena) {
  let s = 0;
  return [...limpiar(cadena)].map((c, i) => {
    const x = Number(c); const antes = s; s = siguiente(s, x);
    return { t: i + 1, x, antes, despues: s, ...CODIFICACION[s] };
  });
}
export const estadoFinal = (cadena) => run(cadena).at(-1)?.despues ?? 0;
export const acepta = (cadena) => CODIFICACION[estadoFinal(cadena)].z === 1;

// Mismo formato que imprime el sketch.
const linea = (t, x, a, d) => `t=${t} X=${x} S${a}->S${d} Q1Q0=${CODIFICACION[d].q1}${CODIFICACION[d].q0} Z=${CODIFICACION[d].z}`;

// Un bit: primero X toma su valor y luego llega el flanco de reloj.
function paso(est, x) {
  const d = siguiente(est.s, x);
  const t = est.t + 1;
  const previo = { ...est, x };
  const nuevo = { ...previo, s: d, t, ult: `S${est.s}-${est.s === 3 ? 'x' : x}`, latido: est.latido ? 0 : 1, bits: (est.bits + x).slice(-24) };
  const aviso = d === siguienteEcuaciones(est.s, x) ? '' : '  [ERROR: tabla != ecuaciones]';
  return [{ est: previo }, { est: nuevo, serie: [linea(t, x, est.s, d) + aviso], flanco: true }];
}
const reset = (est) => ({ est: { ...est, s: 0, t: 0, x: 0, ult: null, bits: '' }, serie: ['RESET -> S0'] });

export const modelo = {
  entradas: { B0: { tipo: 'boton' }, B1: { tipo: 'boton' }, RST: { tipo: 'boton' } },
  inicial: () => ({ s: 0, t: 0, x: 0, ult: null, latido: 0, bits: '' }),
  arranque: () => ["Automata 101 listo. Envia 0/1 o una cadena (ej. 1101). 'r' = reset.", 'RESET -> S0'],
  boton(est, id) {
    if (id === 'B0') return paso(est, 0);
    if (id === 'B1') return paso(est, 1);
    if (id === 'RST') return reset(est);
    return null;
  },
  // Por Serial: cada '0' o '1' es un bit, 'r' es RESET y el fin de línea pide el veredicto.
  texto(est, txt) {
    const pasos = [];
    let e = est;
    for (const c of txt) {
      let r = null;
      if (c === '0' || c === '1') r = paso(e, Number(c));
      else if (c === 'r' || c === 'R') r = [reset(e)];
      if (r) { pasos.push(...r); e = r.at(-1).est; }
    }
    pasos.push({ est: e, serie: [e.s === 3 ? '>> ACEPTADA (contiene 101)' : '>> RECHAZADA'] });
    return pasos;
  },
  senales(est) {
    const { q1, q0, z } = CODIFICACION[est.s];
    const n = nodosLogicos(q1, q0, est.x);
    return { X: est.x, XN: n.xn, Q1: q1, Q0: q0, Q1X: n.q1x, Q0XN: n.q0xn, D1: n.d1, D0: n.d0, Z: z, S: est.s, T: est.t };
  },
  salidas: (est) => ({ pines: { D8: est.s === 0 ? 1 : 0, D9: est.s === 1 ? 1 : 0, D10: est.s === 2 ? 1 : 0, D11: est.s === 3 ? 1 : 0, D13: est.latido } }),
  resumen(est) {
    const c = CODIFICACION[est.s];
    return `Estado ${NOMBRES[est.s]}   Q1Q0 = ${c.q1}${c.q0}   Z = ${c.z}   ${c.z ? 'ACEPTADA' : 'sin 101'}   bits: ${est.bits || '(ninguno)'}`;
  },
};

// Casos de prueba obligatorios: [cadena, acepta, estado final].
export const CASOS = [
  ['101', true, 3], ['1101', true, 3], ['1010', true, 3], ['100', false, 0], ['111', false, 1],
  ['010', false, 2], ['1001', false, 1], ['0101', true, 3], ['11001011', true, 3], ['', false, 0],
];
