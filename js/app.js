// Orquesta las vistas: un solo estado compartido, simulador, pruebas, tema y navegación.
import { paso, run, limpiar, lineaSerial, CODIFICACION, NOMBRES } from './fsm.js';
import { CASOS } from './casos.js';
import { h } from './svg.js';
import { initDiagram } from './diagram.js';
import { initLogic } from './logic.js';
import { initWiring } from './wiring.js';
import { initSchematic, initFoto, initSketch } from './schematic.js';
import { initTiming } from './timing.js';

const $ = (id) => document.getElementById(id);

/* ---------- Estado compartido ---------- */
const state = { estado: 0, t: 0, historial: [], x: 0, ultima: null, entrada: null, reinicios: 0 };
let contador = 0;
const vistas = [];
const logLineas = ["Automata 101 listo. Envia 0/1 o una cadena (ej. 1101). 'r' = reset.", 'RESET -> S0'];

function emitir() { vistas.forEach((v) => v.update(state)); }

function entrada(x) {
  detenerCorrida();
  aplicar(x);
}

function aplicar(x) {
  const p = paso(state.estado, x, state.t + 1);
  state.estado = p.despues; state.t = p.t; state.x = x;
  state.historial.push(x);
  state.ultima = { ...p, id: ++contador };
  state.entrada = { tipo: x, id: ++contador };
  logLineas.push(lineaSerial(p));
  emitir();
}

function reiniciar() {
  detenerCorrida();
  state.estado = 0; state.t = 0; state.x = 0; state.historial = [];
  state.ultima = null; state.entrada = { tipo: 2, id: ++contador }; state.reinicios++;
  logLineas.push('RESET -> S0');
  emitir();
}

/* ---------- Corrida de cadenas ---------- */
let corrida = null;
const btnPaso = $('btn-paso');
function detenerCorrida() {
  if (!corrida) return;
  clearTimeout(corrida.timer);
  corrida = null;
  btnPaso.textContent = 'Ejecutar paso a paso';
}
function veredicto() {
  logLineas.push(state.estado === 3 ? '>> ACEPTADA (contiene 101)' : '>> RECHAZADA');
}
function ejecutar(cadena, pasoAPaso) {
  const bits = limpiar(cadena);
  reiniciar();
  timing.fijar(bits);
  if (!bits) { veredicto(); emitir(); return; }
  if (!pasoAPaso) {
    for (const b of bits) aplicar(Number(b));
    veredicto(); emitir();
    return;
  }
  const tick = (i) => {
    aplicar(Number(bits[i]));
    if (i + 1 < bits.length) {
      corrida = { timer: setTimeout(() => tick(i + 1), Number($('velocidad').value)) };
      btnPaso.textContent = 'Detener';
    } else { veredicto(); emitir(); }
  };
  tick(0);
}
function validarCadena() {
  const crudo = $('cadena').value.trim();
  if (/[^01]/.test(crudo)) { $('cadena-err').textContent = 'Solo se permiten los caracteres 0 y 1.'; return null; }
  $('cadena-err').textContent = '';
  return crudo;
}

/* ---------- Vista del simulador ---------- */
const ledsEl = $('leds');
const ledNodos = NOMBRES.map((n, i) => {
  const el = h('div', { class: 'led', 'data-s': i }, [h('i'), h('span', { text: n })]);
  ledsEl.append(el);
  return el;
});
let lineasPintadas = 0;
const simVista = {
  update(st) {
    ledNodos.forEach((l, i) => l.classList.toggle('on', i === st.estado));
    const acepta = st.estado === 3;
    const r = $('resultado');
    r.textContent = acepta ? 'ACEPTADA' : 'RECHAZADA';
    r.className = `resultado ${acepta ? 'acepta' : 'rechaza'}${st.t === 0 ? ' vacio' : ''}`;
    const c = CODIFICACION[st.estado];
    $('estado-lbl').textContent = `Estado ${NOMBRES[st.estado]}  ·  Q1Q0=${c.q1}${c.q0}  ·  Z=${c.z}`;
    const hist = $('historial');
    hist.replaceChildren();
    st.historial.forEach((b, i) => hist.append(i === st.historial.length - 1 ? h('b', { text: b }) : document.createTextNode(b)));
    if (!st.historial.length) hist.textContent = '—';
    $('anuncio').textContent = `Estado ${NOMBRES[st.estado]}, Z=${c.z}${acepta ? ', cadena aceptada' : ''}`;
    const log = $('log');
    if (lineasPintadas > logLineas.length) lineasPintadas = 0;
    log.append(document.createTextNode(logLineas.slice(lineasPintadas).join('\n') + '\n'));
    lineasPintadas = logLineas.length;
    log.scrollTop = log.scrollHeight;
  },
};

/* ---------- Vistas ---------- */
const diagrama = initDiagram($('diagrama'), $('tabla-trans'), $('tabla-cod'));
const logica = initLogic({ raiz: $('logic'), fase: $('logic-fase'), ecuaciones: $('ecuaciones'), exc: $('tabla-exc'), mapas: $('kmaps') });
initWiring($('wiring'), $('tabla-pines'));
const esquema = initSchematic($('schem'));
initFoto($('foto'));
initSketch({ codigoEl: $('codigo'), copiar: $('btn-copiar'), descargar: $('btn-descargar'), msg: $('copiar-msg') });
const timing = initTiming({
  raiz: $('timing'), tip: $('t-tip'), nota: $('t-nota'), tabla: $('t-traza'), form: $('form-tiempos'), input: $('t-seq'),
  err: $('t-err'), btnSvg: $('t-svg'), btnPng: $('t-png'), btnPlay: $('t-play'),
  alReproducir: (seq) => { $('cadena').value = seq; ejecutar(seq, true); },
});
vistas.push(simVista, diagrama, logica, esquema, timing);

/* ---------- Controles del simulador ---------- */
$('b0').addEventListener('click', () => entrada(0));
$('b1').addEventListener('click', () => entrada(1));
$('bR').addEventListener('click', reiniciar);
$('form-cadena').addEventListener('submit', (e) => {
  e.preventDefault();
  if (corrida) { detenerCorrida(); return; }
  const c = validarCadena();
  if (c !== null) ejecutar(c, true);
});
$('btn-todo').addEventListener('click', () => {
  const c = validarCadena();
  if (c !== null) ejecutar(c, false);
});
$('velocidad').addEventListener('input', (e) => { $('vel-val').textContent = `${e.target.value} ms por bit`; });
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = (e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
  if (e.key === '0' || e.key === '1') { e.preventDefault(); entrada(Number(e.key)); }
  else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); reiniciar(); }
});

/* ---------- Pruebas ---------- */
const tbody = $('p-tabla').querySelector('tbody');
let correctas = 0, total = 0;
function filaPrueba(cadena, esperaAcepta, esperaFinal) {
  const traza = run(cadena);
  const final = traza.length ? traza[traza.length - 1].despues : 0;
  const obtAcepta = CODIFICACION[final].z === 1;
  const bien = obtAcepta === esperaAcepta && (esperaFinal === undefined || final === esperaFinal);
  total++; if (bien) correctas++;
  tbody.append(h('tr', {}, [
    h('td', { class: 'mono', text: cadena || '(vacía)' }),
    h('td', { text: esperaAcepta ? 'Acepta' : 'Rechaza' }),
    h('td', { text: obtAcepta ? 'Acepta' : 'Rechaza' }),
    h('td', {}, [h('span', { class: `chip-estado s${final}`, text: NOMBRES[final] })]),
    h('td', { class: bien ? 'ok' : 'mal', text: bien ? '✓' : '✗', 'aria-label': bien ? 'correcta' : 'incorrecta' }),
  ]));
  $('p-resumen').textContent = `${correctas}/${total} correctas`;
}
CASOS.forEach(([c, a, f]) => filaPrueba(c, a, f));
$('p-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = $('p-input').value.trim();
  if (/[^01]/.test(v)) { $('p-input').setCustomValidity('Solo 0 y 1'); $('p-input').reportValidity(); return; }
  $('p-input').setCustomValidity('');
  // Referencia independiente: la cadena debe aceptarse si y solo si contiene la subcadena "101".
  filaPrueba(v, v.includes('101'));
  $('p-input').value = '';
});

/* ---------- Tema ---------- */
const btnTema = $('tema');
const esOscuro = () => (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
function pintarTema() { btnTema.textContent = esOscuro() ? 'Tema: oscuro' : 'Tema: claro'; btnTema.setAttribute('aria-pressed', String(esOscuro())); }
btnTema.addEventListener('click', () => {
  const nuevo = esOscuro() ? 'light' : 'dark';
  document.documentElement.dataset.theme = nuevo;
  try { localStorage.setItem('tema', nuevo); } catch (e) { /* sin almacenamiento */ }
  pintarTema();
});
pintarTema();

/* ---------- Navegación: sección actual ---------- */
const enlaces = [...document.querySelectorAll('.nav li a')];
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((ents) => {
    ents.forEach((en) => {
      if (!en.isIntersecting) return;
      enlaces.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === `#${en.target.id}`)));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('main section').forEach((sec) => io.observe(sec));
}

emitir();
