// Casos de prueba obligatorios (AGENTS.md, sección 2): [cadena, acepta, estado final].
export const CASOS = [
  ['101', true, 3], ['1101', true, 3], ['1010', true, 3], ['100', false, 0],
  ['111', false, 1], ['010', false, 2], ['1001', false, 1], ['0101', true, 3],
  ['11001011', true, 3], ['', false, 0],
];
