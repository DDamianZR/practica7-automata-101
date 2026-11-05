// Circuito real: esquemático eléctrico en vivo, foto del montaje y sketch con resaltado de sintaxis.
import { s, t, titulo, h, COLOR_ESTADO } from './svg.js';

const RUTA_INO = 'arduino/automata101/automata101.ino';

function tierra(x, y) {
  return s('g', { class: 'trazo' }, [
    s('line', { x1: x, y1: y, x2: x, y2: y + 10 }),
    s('line', { x1: x - 14, y1: y + 10, x2: x + 14, y2: y + 10 }),
    s('line', { x1: x - 9, y1: y + 16, x2: x + 9, y2: y + 16 }),
    s('line', { x1: x - 4, y1: y + 22, x2: x + 4, y2: y + 22 }),
  ]);
}

function resistencia(x, y, nombre) {
  return s('g', {}, [
    s('path', { class: 'trazo', d: `M${x},${y} H${x + 8} l6,-9 l12,18 l12,-18 l12,18 l12,-18 l6,9 H${x + 80}` }),
    t(x + 40, y - 20, nombre, { class: 'etq mono', 'text-anchor': 'middle' }),
    t(x + 40, y + 28, '220 Ω', { class: 'etq-s mono', 'text-anchor': 'middle' }),
  ]);
}

function led(x, y, i) {
  // Símbolo de LED horizontal: ánodo a la izquierda, cátodo a la derecha.
  const tri = s('path', { class: 'led-sch', d: `M${x},${y - 16} L${x},${y + 16} L${x + 28},${y} Z`, style: `--c:${COLOR_ESTADO[i]}` });
  const halo = s('circle', { class: 'led-halo', cx: x + 14, cy: y, r: 30, style: `--c:${COLOR_ESTADO[i]}` });
  return { tri, halo, g: s('g', {}, [
    halo, tri,
    s('line', { class: 'trazo', x1: x + 28, y1: y - 16, x2: x + 28, y2: y + 16 }),
    s('path', { class: 'trazo-fino', d: `M${x + 6},${y - 22} l10,-10 m-4,0 h4 v4` }),
    s('path', { class: 'trazo-fino', d: `M${x + 16},${y - 22} l10,-10 m-4,0 h4 v4` }),
  ]) };
}

export function initSchematic(raiz) {
  const svg = s('svg', { viewBox: '0 0 960 520', class: 'min', role: 'img', 'aria-labelledby': 'sc-t' }, [
    titulo('Esquemático eléctrico: tres pulsadores a GND con pull-up interno y cuatro LEDs con resistencia de 220 ohmios conectados al Arduino Uno'),
  ]);
  svg.firstChild.id = 'sc-t';

  // Bloque Arduino
  svg.append(
    s('rect', { class: 'rel', x: 380, y: 30, width: 190, height: 440, rx: 8 }),
    t(475, 62, 'Arduino Uno', { class: 'etq-b', 'text-anchor': 'middle' }),
    t(475, 80, 'ATmega328P', { class: 'etq-s mono', 'text-anchor': 'middle' }),
  );
  const izq = [['D2', 140, '0'], ['D3', 250, '1'], ['D4', 360, 'RESET']];
  const der = [['D8', 100, 0], ['D9', 200, 1], ['D10', 300, 2], ['D11', 400, 3]];
  const botones = [];
  izq.forEach(([pin, y, nom]) => {
    svg.append(
      s('path', { class: 'trazo', d: `M380,${y} H250` }),
      t(390, y + 5, pin, { class: 'etq-b mono' }),
      t(432, y + 5, 'INPUT_PULLUP', { class: 'etq-s mono' }),
      // pulsador: dos terminales y una pala que se cierra al presionar
      s('path', { class: 'trazo', d: `M250,${y} H214 M150,${y} H114` }),
      s('circle', { class: 'rel', cx: 214, cy: y, r: 3.5 }), s('circle', { class: 'rel', cx: 150, cy: y, r: 3.5 }),
      t(182, y - 34, `Botón ${nom}`, { class: 'etq', 'text-anchor': 'middle' }),
      tierra(114, y),
    );
    const pala = s('line', { class: 'trazo', x1: 150, y1: y, x2: 210, y2: y - 20 });
    const tapa = s('path', { class: 'trazo-fino', d: `M164,${y - 22} V${y - 28} M200,${y - 22} V${y - 28} M164,${y - 28} H200` });
    svg.append(pala, tapa);
    botones.push(pala);
  });
  const leds = der.map(([pin, y, i]) => {
    const L = led(720, y, i);
    svg.append(
      s('path', { class: 'trazo', d: `M570,${y} H600 M680,${y} H720 M748,${y} H800` }),
      t(560, y + 5, pin, { class: 'etq-b mono', 'text-anchor': 'end' }),
      resistencia(600, y, `R${i + 1}`),
      L.g,
      t(734, y + 52, `LED S${i}`, { class: 'etq mono', 'text-anchor': 'middle' }),
      t(734, y + 68, ['rojo', 'amarillo', 'azul', 'verde (acepta)'][i], { class: 'etq-s', 'text-anchor': 'middle' }),
      tierra(800, y),
    );
    return L;
  });
  svg.append(
    t(90, 505, 'Botones: activos en LOW (cierran a GND).', { class: 'etq-s' }),
    t(930, 505, 'Cada LED se enciende solo con su estado (Moore).', { class: 'etq-s', 'text-anchor': 'end' }),
  );
  raiz.append(svg);

  let pulso = 0;
  let timer = 0;
  return {
    update(st) {
      leds.forEach((L, i) => {
        L.tri.classList.toggle('on', i === st.estado);
        L.halo.classList.toggle('on', i === st.estado);
      });
      if (st.entrada && st.entrada.id !== pulso) {
        pulso = st.entrada.id;
        const b = botones[st.entrada.tipo];
        clearTimeout(timer);
        b.setAttribute('y2', b.getAttribute('y1'));
        timer = setTimeout(() => b.setAttribute('y2', Number(b.getAttribute('y1')) - 20), 250);
      }
    },
  };
}

/* ---- Foto del montaje ---- */
// Cambia FOTO_SUBIDA a true cuando subas img/montaje.jpg (evita una petición 404 en consola mientras no exista).
const FOTO_SUBIDA = false;

export function initFoto(raiz) {
  if (!FOTO_SUBIDA) return;
  const img = new Image();
  img.alt = 'Foto del montaje real del circuito';
  img.onload = () => { raiz.replaceChildren(img); };
  img.src = 'img/montaje.jpg';
}

/* ---- Resaltado de sintaxis a mano (C++ de Arduino) ---- */
const PALABRAS = new Set(['if', 'else', 'for', 'while', 'switch', 'case', 'default', 'return', 'const', 'enum', 'struct', 'void', 'bool', 'true', 'false', 'unsigned', 'static']);
const TIPOS = new Set(['uint8_t', 'int', 'long', 'char', 'Estado', 'Boton']);
const FUNCIONES = new Set(['pinMode', 'digitalRead', 'digitalWrite', 'millis', 'setup', 'loop']);
const CONSTANTES = new Set(['HIGH', 'LOW', 'INPUT_PULLUP', 'OUTPUT', 'Serial']);

function esc(x) { return x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

export function resaltar(codigo) {
  const re = /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*")|(\b\d+(?:\.\d+)?[uUlL]*\b)|([A-Za-z_]\w*)|(\s+|.)/g;
  let out = '';
  for (const m of codigo.matchAll(re)) {
    const [txt, com, str, num, id] = m;
    if (com) out += `<span class="tk-c">${esc(com)}</span>`;
    else if (str) out += `<span class="tk-s">${esc(str)}</span>`;
    else if (num) out += `<span class="tk-n">${esc(num)}</span>`;
    else if (id) {
      if (PALABRAS.has(id)) out += `<span class="tk-k">${id}</span>`;
      else if (TIPOS.has(id)) out += `<span class="tk-t">${id}</span>`;
      else if (CONSTANTES.has(id)) out += `<span class="tk-p">${id}</span>`;
      else if (FUNCIONES.has(id) || /^(print|println|begin|read|available)$/.test(id) || (codigo[m.index + id.length] === '(' && !PALABRAS.has(id))) out += `<span class="tk-f">${id}</span>`;
      else out += esc(id);
    } else out += esc(txt);
  }
  return out;
}

export async function initSketch({ codigoEl, copiar, descargar, msg }) {
  let fuente = '';
  try {
    const r = await fetch(RUTA_INO);
    if (!r.ok) throw new Error(r.status);
    fuente = await r.text();
    codigoEl.innerHTML = resaltar(fuente);
  } catch (e) {
    codigoEl.textContent = `No se pudo cargar ${RUTA_INO}. Ábrelo directamente desde el repositorio.`;
    return;
  }
  const aviso = (m) => { msg.textContent = m; setTimeout(() => { msg.textContent = ''; }, 2000); };
  copiar.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(fuente); aviso('Copiado'); }
    catch { const r = document.createRange(); r.selectNodeContents(codigoEl); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); aviso('Selecciona y copia con Ctrl+C'); }
  });
  descargar.addEventListener('click', () => {
    const a = h('a', { href: URL.createObjectURL(new Blob([fuente], { type: 'text/plain;charset=utf-8' })), download: 'automata101.ino' });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    aviso('Descargado');
  });
}
