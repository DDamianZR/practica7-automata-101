import { iniciarPractica } from '../kit/app.js';
import { modelo, run, CASOS, CODIFICACION, NOMBRES, ECUACIONES, nodosLogicos } from './modelo.js';
import { hw } from './hardware.js';
import { contenido } from './contenido.js';

const S = (v) => `S${v}`;
const bits = (c) => [...c].map((b) => ['pulsar', b === '1' ? 'B1' : 'B0']);

iniciarPractica({
  num: 7,
  titulo: 'Autómata detector de 101',
  subtitulo: 'Máquina de Moore de cuatro estados en un Arduino UNO',
  modelo,
  hw,
  sketch: { ruta: 'arduino/automata101/automata101.ino', nombre: 'automata101.ino' },
  ayuda: 'Cada pulsación de <b>BIT 0</b> o <b>BIT 1</b> mete un bit (un pulso de reloj con ese valor de X). El LED encendido es el estado actual; el verde significa que la cadena ya contiene 101. Teclas: <kbd>0</kbd>, <kbd>1</kbd> y <kbd>R</kbd> para el botón RESET.',
  controles: {
    demos: [
      { nombre: 'Traza de referencia: 11001011', pasos: [['reiniciar'], ...bits('11001011')] },
      { nombre: 'Aceptan: 101, 1101, 1010', pasos: [['reiniciar'], ['enviar', '101'], ['espera', 900], ['enviar', 'r1101'], ['espera', 900], ['enviar', 'r1010']] },
      { nombre: 'Rechazan: 100, 111, 010', pasos: [['reiniciar'], ['enviar', '100'], ['espera', 900], ['enviar', 'r111'], ['espera', 900], ['enviar', 'r010']] },
      { nombre: 'S3 es absorbente: 1010000', pasos: [['reiniciar'], ...bits('1010000'), ['espera', 600], ['pulsar', 'RST']] },
    ],
  },
  tabla: {
    titulo: 'Tabla de estados',
    leyenda: 'Traza del autómata: un renglón por bit leído',
    columnas: [
      { k: 'n', t: 'Pulso' },
      { k: 'T', t: 't', ayuda: 'Número de bit dentro de la cadena actual (vuelve a 1 después de RESET)' },
      { k: 'X', t: 'X' },
      { k: 'S', t: 'Antes', de: 'antes', fmt: S, grupo: 'b' },
      { k: 'S', t: 'Después', fmt: S },
      { k: 'Q1', t: 'Q1', grupo: 'b2' }, { k: 'Q0', t: 'Q0' },
      { k: 'Z', t: 'Z', grupo: 'b3' },
    ],
    nota: 'Cada renglón es un bit leído. <b>t</b> es la posición del bit en la cadena actual, la misma que imprime el Monitor Serie; vuelve a empezar después de RESET.',
  },
  serie: { ejemplo: 'r1101', nota: 'Envía una cadena de bits y el Arduino responde ACEPTADA o RECHAZADA. La letra <code>r</code> hace RESET: <code>r1010</code> prueba 1010 desde S0.' },
  carta: {
    senales: [
      { k: 'CLK', tipo: 'clk' },
      { k: 'X', entrada: true, cls: 'entrada' },
      { k: 'Q1' }, { k: 'Q0' }, { k: 'Z' },
      { k: 'S', etq: 'Estado', tipo: 'bus', fmt: S },
    ],
    intro: 'Se dibuja con el mismo historial que llena la tabla: cada número de arriba es un pulso de reloj y corresponde al renglón con ese número. X queda lista antes del flanco; Q1, Q0 y Z cambian justo después. Z cambia junto con el estado porque la máquina es de Moore.',
  },
  fsmTitulo: 'Diagrama de estados',
  fsmIntro: 'El círculo resaltado es el estado actual y la flecha resaltada es la última transición. Cada estado recuerda cuánto del patrón 101 se lleva leído; el doble círculo es el estado de aceptación.',
  fsm: [{
    titulo: 'Autómata de Moore: en cada flecha, el bit X leído',
    w: 640, h: 208,
    estados: [
      { id: 'S0', x: 90, y: 98, sub: 'Z=0', nota: 'inicio', inicial: true },
      { id: 'S1', x: 240, y: 98, sub: 'Z=0', nota: 'leyó 1' },
      { id: 'S2', x: 390, y: 98, sub: 'Z=0', nota: 'leyó 10' },
      { id: 'S3', x: 540, y: 98, sub: 'Z=1', nota: 'leyó 101', acepta: true },
    ],
    trans: [
      { id: 'S0-0', de: 'S0', a: 'S0', etq: '0' },
      { id: 'S0-1', de: 'S0', a: 'S1', etq: '1' },
      { id: 'S1-1', de: 'S1', a: 'S1', etq: '1' },
      { id: 'S1-0', de: 'S1', a: 'S2', etq: '0' },
      { id: 'S2-1', de: 'S2', a: 'S3', etq: '1' },
      { id: 'S2-0', de: 'S2', a: 'S0', etq: '0', c: -150 },
      { id: 'S3-x', de: 'S3', a: 'S3', etq: '0, 1' },
    ],
    estado: (v, sim) => ({ actual: S(v.S), ultima: sim.est.ult, pulso: sim.n }),
  }],
  logica: {
    titulo: 'Circuito lógico equivalente',
    intro: 'Dos flip-flops D guardan el estado (Q1Q0) y las compuertas calculan el siguiente. X muestra el último bit leído, así que D1 y D0 son el estado que se cargaría con otro flanco con ese mismo bit. El término Q1·Q0 se comparte entre D1, D0 y Z. Los cables que se cruzan sin punto no están conectados.',
    w: 800, h: 308,
    dibujar(e) {
      const xX = 130; const xXn = 170; const xZ = 200; const xQ1 = 230; const xQ0 = 260;
      // Entrada X y su negación
      const tX = e.terminal(96, 70, 'X', 'X');
      const not = e.compuerta('not', 138, 60);
      e.cable('X', [tX, not.e[0]]);
      e.union('X', xX, 70);
      e.cable('XN', [not.y, [xXn, 70], [xXn, 228.67], [310, 228.67]]);
      e.texto(168, 56, "X'", { cls: 'tenue', ancla: 'middle' });
      // Compuertas
      const or0 = e.compuerta('or', 310, 80);
      const a2 = e.compuerta('and', 310, 150);
      const a3 = e.compuerta('and', 310, 210);
      const or1 = e.compuerta('or', 400, 162, { n: 3 });
      e.cable('X', [[xX, 70], [xX, 168.67], a2.e[1]]);
      e.union('X', xX, 89.33); e.cable('X', [[xX, 89.33], or0.e[0]]);
      e.cable('Q1X', [a2.y, [370, 164], [370, 172], or1.e[0]]);
      e.cable('Q0XN', [a3.y, [370, 224], [370, 192], or1.e[2]]);
      e.texto(344, 145, 'Q1·X', { cls: 'tenue' });
      e.texto(344, 243, "Q0·X'", { cls: 'tenue' });
      // Flip-flops
      const ff0 = e.ffd(520, 78, { nombre: 'FF0', q: 'Q0' });
      const ff1 = e.ffd(520, 166, { nombre: 'FF1', q: 'Q1' });
      e.cable('D0', [or0.y, ff0.d]); e.texto(440, 88, 'D0 = X + Q1·Q0', { cls: 'tenue', ancla: 'middle' });
      e.cable('D1', [or1.y, ff1.d]); e.texto(462, 176, 'D1', { cls: 'tenue', ancla: 'middle' });
      // Término compartido Q1·Q0 = Z
      const a1 = e.compuerta('and', 640, 124);
      e.cable('Q0', [ff0.q, [612, 94], [612, 133.33], a1.e[0]]);
      e.cable('Q1', [ff1.q, [612, 182], [612, 142.67], a1.e[1]]);
      const tZ = e.terminal(730, 138, 'Z', 'Z', { lado: 'der' });
      e.cable('Z', [a1.y, tZ]);
      e.texto(654, 118, 'Q1·Q0', { cls: 'tenue', ancla: 'middle' });
      // Realimentación por arriba
      e.union('Z', 690, 138); e.cable('Z', [[690, 138], [690, 20], [xZ, 20], [xZ, 182], or1.e[1]]);
      e.union('Z', xZ, 98.67); e.cable('Z', [[xZ, 98.67], or0.e[1]]);
      e.union('Q1', 604, 182); e.cable('Q1', [[604, 182], [604, 32], [xQ1, 32], [xQ1, 159.33], a2.e[0]]);
      e.union('Q0', 592, 94); e.cable('Q0', [[592, 94], [592, 44], [xQ0, 44], [xQ0, 219.33], a3.e[0]]);
      e.texto(420, 15, 'Z = Q1·Q0', { cls: 'tenue', ancla: 'middle' });
      e.texto(420, 28.5, 'Q1', { cls: 'tenue', ancla: 'middle' });
      e.texto(420, 54, 'Q0', { cls: 'tenue', ancla: 'middle' });
      // Reloj común
      const tClk = e.terminal(96, 286, 'CLK', null);
      e.cable(null, [tClk, [490, 286], [490, 128], ff0.clk]);
      e.union(null, 490, 216); e.cable(null, [[490, 216], ff1.clk]);
      e.texto(548, 252, 'CLR = botón RESET (D4)', { cls: 'tenue', ancla: 'middle' });
      e.texto(96, 262, 'Cada bit leído es un flanco de CLK', { cls: 'tenue' });
    },
    extra(h, tablaSimple) {
      const comb = [];
      for (let q1 = 0; q1 < 2; q1++) for (let q0 = 0; q0 < 2; q0++) for (let x = 0; x < 2; x++) {
        const n = nodosLogicos(q1, q0, x);
        comb.push([q1, q0, x, `<b>${n.d1}</b>`, `<b>${n.d0}</b>`, NOMBRES[(n.d1 << 1) | n.d0]]);
      }
      // Mapa de Karnaugh de una función de (Q1, Q0, X): renglones Q1, columnas Q0X en código Gray.
      const mapa = (titulo, f) => h('div', {}, [h('h3', { text: titulo }), tablaSimple(['Q1 \\ Q0 X', '00', '01', '11', '10'],
        [0, 1].map((q1) => [`<b>${q1}</b>`, ...[[0, 0], [0, 1], [1, 1], [1, 0]].map(([q0, x]) => (f(nodosLogicos(q1, q0, x)) ? '<b class="ok">1</b>' : '0'))]))]);
      return [
        h('div', { class: 'dos' }, [
          h('div', {}, [h('h3', { text: 'Codificación de estados' }), tablaSimple(['Estado', 'Significado', 'Q1 Q0', 'Z'],
            [['S0', 'Inicio, nada útil leído'], ['S1', 'Se leyó 1'], ['S2', 'Se leyó 10'], ['S3', 'Se leyó 101 (acepta)']].map(([s, t], i) => [`<b>${s}</b>`, t, `${CODIFICACION[i].q1}${CODIFICACION[i].q0}`, CODIFICACION[i].z])),
          h('h3', { text: 'Ecuaciones' }), h('p', { html: `<code>${ECUACIONES.d1}</code><br><code>${ECUACIONES.d0}</code><br><code>${ECUACIONES.z}</code>` })]),
          h('div', {}, [h('h3', { text: 'Tabla de excitación (D = Q⁺)' }), tablaSimple(['Q1', 'Q0', 'X', 'D1 = Q1⁺', 'D0 = Q0⁺', 'Siguiente'], comb)]),
        ]),
        h('div', { class: 'dos' }, [
          mapa("D1 = Q1·Q0 + Q1·X + Q0·X'", (n) => n.d1),
          mapa('D0 = X + Q1·Q0', (n) => n.d0),
          mapa('Z = Q1·Q0', (n) => n.z),
        ]),
      ];
    },
  },
  contenido,
  pruebas() {
    return {
      cab: ['Cadena', 'Esperado', 'Obtenido', 'Estado final esperado', 'Estado final obtenido'],
      filas: CASOS.map(([c, esp, fin]) => {
        const tr = run(c);
        const f = tr.length ? tr.at(-1).despues : 0;
        const obt = CODIFICACION[f].z === 1;
        return { celdas: [c ? `<code>${c}</code>` : '(vacía)', esp ? 'Acepta' : 'Rechaza', obt ? 'Acepta' : 'Rechaza', NOMBRES[fin], NOMBRES[f]], ok: obt === esp && f === fin };
      }),
    };
  },
});
