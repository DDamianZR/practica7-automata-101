// node tests/fsm.test.mjs
import { run, acepta, estadoFinal, siguiente, siguienteEcuaciones, NOMBRES } from '../js/fsm.js';

export const CASOS = [
  ['101', true, 3], ['1101', true, 3], ['1010', true, 3], ['100', false, 0],
  ['111', false, 1], ['010', false, 2], ['1001', false, 1], ['0101', true, 3],
  ['11001011', true, 3], ['', false, 0],
];

let fallos = 0;
const ok = (cond, msg) => { if (!cond) { fallos++; console.error('FALLO:', msg); } };

for (const [c, esp, fin] of CASOS) {
  ok(acepta(c) === esp, `acepta("${c}") esperado ${esp}`);
  ok(estadoFinal(c) === fin, `estado final de "${c}" esperado ${NOMBRES[fin]}, obtenido ${NOMBRES[estadoFinal(c)]}`);
}

let comb = 0;
for (let q1 = 0; q1 <= 1; q1++) for (let q0 = 0; q0 <= 1; q0++) for (let x = 0; x <= 1; x++) {
  const s = (q1 << 1) | q0;
  ok(siguiente(s, x) === siguienteEcuaciones(s, x), `tabla != ecuaciones en Q1=${q1} Q0=${q0} X=${x}`);
  comb++;
}

// Traza de referencia (AGENTS.md sección 2)
const ref = [[1,0,1,'01',0],[1,1,1,'01',0],[0,1,2,'10',0],[0,2,0,'00',0],[1,0,1,'01',0],[0,1,2,'10',0],[1,2,3,'11',1],[1,3,3,'11',1]];
const tr = run('11001011');
ok(tr.length === 8, 'la traza debe tener 8 flancos');
ref.forEach(([x, a, d, q, z], i) => {
  const p = tr[i];
  ok(p && p.x === x && p.antes === a && p.despues === d && `${p.q1}${p.q0}` === q && p.z === z, `traza de referencia, flanco ${i + 1}`);
});

if (fallos) { console.error(`${fallos} fallo(s)`); process.exit(1); }
console.log(`OK: ${CASOS.length}/${CASOS.length} casos, ${comb}/8 combinaciones tabla = ecuaciones, traza de referencia de 8 flancos`);
