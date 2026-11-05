// Núcleo del autómata Moore detector de "101". Fuente única de verdad (AGENTS.md, sección 2).

export const ESTADOS = [0, 1, 2, 3];
export const NOMBRES = ['S0', 'S1', 'S2', 'S3'];
export const SIGNIFICADO = [
  'Inicio / nada útil leído',
  'Se leyó 1',
  'Se leyó 10',
  'Se leyó 101 (acepta)',
];

// TRANSICIONES[estado][x] = siguiente estado
export const TRANSICIONES = [
  [0, 1], // S0
  [2, 1], // S1
  [0, 3], // S2
  [3, 3], // S3 (absorbente)
];

// CODIFICACION[estado] = { q1, q0, z }
export const CODIFICACION = [
  { q1: 0, q0: 0, z: 0 },
  { q1: 0, q0: 1, z: 0 },
  { q1: 1, q0: 0, z: 0 },
  { q1: 1, q0: 1, z: 1 },
];

export const ECUACIONES = {
  d1: "D1 = Q1·Q0 + Q1·X + Q0·X'",
  d0: 'D0 = X + Q1·Q0',
  z: 'Z = Q1·Q0',
};

export function siguiente(s, x) {
  return TRANSICIONES[s][x ? 1 : 0];
}

// Valores de cada nodo del circuito lógico para (q1, q0, x). Lo usan logic.js y siguienteEcuaciones.
export function nodosLogicos(q1, q0, x) {
  const xn = x ? 0 : 1;
  const q1q0 = q1 & q0;
  const q1x = q1 & x;
  const q0xn = q0 & xn;
  const d1 = q1q0 | q1x | q0xn;
  const d0 = x | q1q0;
  return { xn, q1q0, q1x, q0xn, d1, d0, z: q1q0 };
}

export function siguienteEcuaciones(s, x) {
  const { q1, q0 } = CODIFICACION[s];
  const n = nodosLogicos(q1, q0, x ? 1 : 0);
  return (n.d1 << 1) | n.d0;
}

export function salida(s) {
  return CODIFICACION[s].z;
}

export function paso(s, x, t = 1) {
  const despues = siguiente(s, x);
  const c = CODIFICACION[despues];
  return { t, x, antes: s, despues, q1: c.q1, q0: c.q0, z: c.z };
}

export function limpiar(cadena) {
  return String(cadena ?? '').replace(/[^01]/g, '');
}

export function run(cadena) {
  const bits = limpiar(cadena);
  const traza = [];
  let s = 0;
  for (let i = 0; i < bits.length; i++) {
    const p = paso(s, Number(bits[i]), i + 1);
    traza.push(p);
    s = p.despues;
  }
  return traza;
}

export function estadoFinal(cadena) {
  const t = run(cadena);
  return t.length ? t[t.length - 1].despues : 0;
}

export function acepta(cadena) {
  return salida(estadoFinal(cadena)) === 1;
}

// Formato idéntico al que imprime el sketch por Serial.
export function lineaSerial(p) {
  return `t=${p.t} X=${p.x} ${NOMBRES[p.antes]}->${NOMBRES[p.despues]} Q1Q0=${p.q1}${p.q0} Z=${p.z}`;
}
