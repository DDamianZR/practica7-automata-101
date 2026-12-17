// Guiones que se ejecutan igual en el modelo de la página y en el sketch compilado.
const bits = (c) => [...c].map((b) => ['pulsar', b === '1' ? 'B1' : 'B0']);
export const escenarios = [
  { nombre: 'traza de referencia 11001011 con los botones', pasos: [...bits('11001011'), ['pulsar', 'B0'], ['pulsar', 'RST'], ...bits('100')] },
  { nombre: 'casos que aceptan, por Serial', pasos: [['enviar', '101'], ['enviar', 'r1101'], ['enviar', 'r1010'], ['enviar', 'r0101'], ['enviar', 'r11001011']] },
  { nombre: 'casos que rechazan, por Serial', pasos: [['enviar', '100'], ['enviar', 'r111'], ['enviar', 'r010'], ['enviar', 'r1001'], ['enviar', 'r'], ['enviar', '']] },
  { nombre: 'RESET a media cadena, botón sostenido y reinicio de la placa', pasos: [
    ['pulsar', 'B1'], ['pulsar', 'B0'], ['pulsar', 'RST'], ['pulsar', 'B1'], ['presionar', 'B1'], ['esperar', 300], ['soltar', 'B1'],
    ['pulsar', 'B0'], ['pulsar', 'B1'], ['pulsar', 'B0'], ['reiniciar'], ['pulsar', 'B1'], ['enviar', '01'] ] },
];
