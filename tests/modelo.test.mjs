import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crearSim, filasTabla, tramosCarta } from '../kit/sim.js';
import { modelo, run, acepta, estadoFinal, siguiente, siguienteEcuaciones, CASOS, TRANSICIONES } from '../src/modelo.js';

test('los 10 casos obligatorios: acepta o rechaza y estado final', () => {
  for (const [c, esp, fin] of CASOS) {
    assert.equal(acepta(c), esp, `acepta("${c}")`);
    assert.equal(estadoFinal(c), fin, `estado final de "${c}"`);
  }
});
test('casos del enunciado: aceptan 101, 1101, 1010 y rechazan 100, 111, 010', () => {
  for (const c of ['101', '1101', '1010']) assert.ok(acepta(c), c);
  for (const c of ['100', '111', '010']) assert.ok(!acepta(c), c);
});
test('la tabla del enunciado no cambió', () => {
  assert.deepEqual(TRANSICIONES, [[0, 1], [2, 1], [0, 3], [3, 3]]);
});
test('tabla = ecuaciones en las 8 combinaciones (Q1, Q0, X)', () => {
  for (let s = 0; s < 4; s++) for (const x of [0, 1]) assert.equal(siguienteEcuaciones(s, x), siguiente(s, x), `S${s}, X=${x}`);
});
test('traza de referencia de 11001011', () => {
  const ref = [[1, 0, 1, '01', 0], [1, 1, 1, '01', 0], [0, 1, 2, '10', 0], [0, 2, 0, '00', 0], [1, 0, 1, '01', 0], [0, 1, 2, '10', 0], [1, 2, 3, '11', 1], [1, 3, 3, '11', 1]];
  assert.deepEqual(run('11001011').map((p) => [p.x, p.antes, p.despues, `${p.q1}${p.q0}`, p.z]), ref);
});
test('acepta exactamente las cadenas que contienen 101 (todas las de hasta 10 bits)', () => {
  for (let n = 0; n <= 10; n++) for (let v = 0; v < 2 ** n; v++) {
    const c = n ? v.toString(2).padStart(n, '0') : '';
    assert.equal(acepta(c), c.includes('101'), c);
  }
});
test('S3 es absorbente hasta RESET', () => {
  const sim = crearSim(modelo);
  sim.enviar('1010000111');
  assert.equal(sim.est.s, 3);
  sim.pulsar('RST');
  assert.equal(sim.est.s, 0);
  assert.equal(sim.est.t, 0);
});
test('tabla y carta de tiempos salen del mismo historial', () => {
  const sim = crearSim(modelo);
  for (const b of '11001011') sim.pulsar(b === '1' ? 'B1' : 'B0');
  const filas = filasTabla(sim.hist, [{ k: 'n' }, { k: 'X' }, { k: 'S', de: 'antes' }, { k: 'S' }, { k: 'Z' }]);
  assert.deepEqual(filas.slice(1).map((f) => f.celdas.join('')), ['11010', '21110', '30120', '40200', '51010', '60120', '71231', '81331']);
  const tr = tramosCarta(sim.hist);
  const flancos = tr.filter((t) => t.flanco);
  assert.deepEqual(flancos.map((t) => t.v.S), [1, 1, 2, 0, 1, 2, 3, 3]);
  // X ya vale lo correcto en el medio ciclo anterior a cada flanco.
  flancos.forEach((f, i) => assert.equal(tr[tr.indexOf(f) - 1].v.X, Number('11001011'[i])));
});
test('un solo LED de estado encendido a la vez', () => {
  const sim = crearSim(modelo);
  for (const b of '0110100') {
    sim.pulsar(b === '1' ? 'B1' : 'B0');
    const p = sim.salidas().pines;
    assert.equal(p.D8 + p.D9 + p.D10 + p.D11, 1);
  }
});
