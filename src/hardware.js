// Montaje físico: de esta descripción salen el dibujo de la protoboard, la guía pin a pin,
// la tabla de pines y wokwi/diagram.json.
import { crearHW } from '../kit/hw.js';

export const hw = crearHW()
  .boton('B0', { col: 9, pin: 'D2', etiqueta: '0', corto: 'BIT 0', color: 'blanco', cable: 'naranja', tecla: '0', nota: 'Mete un 0: un pulso de reloj con X = 0' })
  .boton('B1', { col: 14, pin: 'D3', etiqueta: '1', corto: 'BIT 1', color: 'azul', cable: 'amarillo', tecla: '1', nota: 'Mete un 1: un pulso de reloj con X = 1' })
  .boton('RST', { col: 19, pin: 'D4', etiqueta: 'RESET', color: 'rojo', cable: 'blanco', tecla: 'r', nota: 'Regresa el autómata a S0' })
  .led('S0', { col: 26, pin: 'D8', color: 'rojo', cable: 'cafe' })
  .led('S1', { col: 29, pin: 'D9', color: 'amarillo', cable: 'verde' })
  .led('S2', { col: 32, pin: 'D10', color: 'azul', cable: 'violeta' })
  .led('S3', { col: 35, pin: 'D11', color: 'verde', etiqueta: 'S3 (acepta)', corto: 'S3', cable: 'gris' })
  .pin('D13', 'Salida', 'LED integrado "L"', 'Cambia en cada bit leído')
  .fin();
