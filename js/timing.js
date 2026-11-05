// Carta de tiempos SVG: CLK, RESET, X, Q1, Q0, ESTADO y Z, con cursor sincronizado y exportación.
import { run, limpiar, NOMBRES, CODIFICACION } from './fsm.js';
import { s, t, titulo, h, COLOR_ESTADO } from './svg.js';

const X0 = 96, W = 84, SETUP = 0.22 * W, TPD = 0.12 * W;
const TOP = 52, FILA_H = 54, SENALES = ['CLK', 'RESET', 'X', 'Q1', 'Q0', 'ESTADO', 'Z'];
const MAX_BITS = 24;
const FUENTE = 'system-ui, "Segoe UI", Roboto, Arial, sans-serif';
const MONO = 'ui-monospace, Consolas, "Courier New", monospace';

const yFila = (r) => TOP + r * FILA_H;
const yHi = (r) => yFila(r) + 8;
const yLo = (r) => yFila(r) + 38;
const pts = (a) => 'M' + a.map((p) => p.join(',')).join(' L');
const estilo = (color, extra = '') => `fill:none;stroke:${color};stroke-width:2.5;${extra}`;
const txt = (x, y, tx, o = {}) => t(x, y, tx, {
  'font-family': o.mono ? MONO : FUENTE, 'font-size': o.size || 13, 'font-weight': o.bold ? 700 : 400,
  'text-anchor': o.anchor || 'middle', style: `fill:${o.fill || 'var(--ink)'}`,
});

function onda(valores, r) {
  // valores: [{x, v}] cambios ordenados; el primero es el valor inicial en X0. Devuelve path.
  const y = (v) => (v ? yHi(r) : yLo(r));
  let d = [[valores[0].x, y(valores[0].v)]];
  let prev = valores[0].v;
  for (let i = 1; i < valores.length; i++) {
    const { x, v } = valores[i];
    if (v === prev) continue;
    d.push([x, y(prev)], [x, y(v)]);
    prev = v;
  }
  return d;
}

export function dibujar(seq) {
  const traza = run(seq);
  const n = traza.length;
  const p = (i) => X0 + W * i;           // flanco de subida del ciclo i (i = 1..n)
  const fin = p(n + 1);
  const bajo = yFila(SENALES.length);
  const ancho = fin + 24, alto = bajo + 78;
  const svg = s('svg', {
    viewBox: `0 0 ${ancho} ${alto}`, width: ancho, height: alto,
    role: 'img', 'aria-labelledby': 'tm-t', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'font-family': FUENTE,
  }, [titulo(`Carta de tiempos de la secuencia ${seq}: CLK, RESET, X, Q1, Q0, estado y Z`)]);
  svg.firstChild.id = 'tm-t';
  svg.style.minWidth = `${Math.round(ancho * 0.85)}px`;

  const cursor = s('rect', { class: 't-cursor', x: X0, y: TOP - 14, width: W, height: bajo - TOP + 54, rx: 4, style: 'fill:var(--accent);fill-opacity:.15;stroke:var(--accent);stroke-width:1.5;stroke-dasharray:5 4', visibility: 'hidden' });
  svg.append(cursor);

  // Zonas de setup (X estable antes del flanco)
  for (let i = 1; i <= n; i++) {
    svg.append(s('rect', { x: p(i) - SETUP, y: yFila(2) + 2, width: SETUP, height: FILA_H - 4, style: 'fill:var(--muted);fill-opacity:.2' }));
  }
  svg.append(txt(p(1) - SETUP / 2, yFila(2) - 2, 'setup', { size: 10, fill: 'var(--muted)' }));
  svg.append(txt(p(1) + TPD + 3, yLo(3) + 12, 'tpd', { size: 10, fill: 'var(--muted)', anchor: 'start' }));

  // Líneas de flanco y etiquetas t1..tn
  for (let i = 1; i <= n; i++) {
    svg.append(
      s('line', { x1: p(i), x2: p(i), y1: TOP - 10, y2: bajo, style: 'stroke:var(--muted);stroke-width:1.2;stroke-dasharray:3 4' }),
      txt(p(i), TOP - 22, `t${i}`, { bold: true, mono: true, size: 13 }),
    );
  }

  // Etiquetas de señal y líneas base
  SENALES.forEach((nom, r) => {
    svg.append(
      txt(X0 - 12, yFila(r) + 27, nom, { anchor: 'end', bold: true, mono: true }),
      s('line', { x1: X0, x2: fin, y1: yFila(r) + FILA_H - 2, y2: yFila(r) + FILA_H - 2, style: 'stroke:var(--line);stroke-width:1;opacity:.6' }),
    );
  });
  svg.append(txt(X0 - 12, bajo + 24, 'bit leído', { anchor: 'end', size: 12, fill: 'var(--muted)' }));

  // CLK
  const clk = [[X0, yLo(0)]];
  for (let i = 1; i <= n; i++) clk.push([p(i), yLo(0)], [p(i), yHi(0)], [p(i) + W / 2, yHi(0)], [p(i) + W / 2, yLo(0)]);
  clk.push([fin, yLo(0)]);
  svg.append(s('path', { d: pts(clk), style: estilo('var(--ink)') }));

  // RESET (activo en 0): asertado al inicio, liberado antes del primer flanco
  svg.append(s('path', { d: pts([[X0, yLo(1)], [X0 + W * 0.4, yLo(1)], [X0 + W * 0.4, yHi(1)], [fin, yHi(1)]]), style: estilo('var(--ink)') }));
  svg.append(txt(X0 + 6, yFila(1) + 6, 'activo en 0', { size: 9, fill: 'var(--muted)', anchor: 'start' }));

  // X: se estabiliza SETUP antes del flanco
  const xs = [{ x: X0, v: 0 }, ...traza.map((q) => ({ x: p(q.t) - SETUP, v: q.x }))];
  svg.append(s('path', { d: pts([...onda(xs, 2), [fin, xs.reduce((_, q) => (q.v ? yHi(2) : yLo(2)), 0)]]), style: estilo('var(--ink)') }));

  // Q1, Q0, Z: cambian TPD después del flanco
  const cambios = (f) => [{ x: X0, v: 0 }, ...traza.map((q) => ({ x: p(q.t) + TPD, v: f(q) }))];
  const dibujaDigital = (r, f) => {
    const c = cambios(f);
    const ult = c.reduce((_, q) => (q.v ? yHi(r) : yLo(r)), 0);
    svg.append(s('path', { d: pts([...onda(c, r), [fin, ult]]), style: estilo('var(--ink)') }));
  };
  dibujaDigital(3, (q) => q.q1);
  dibujaDigital(4, (q) => q.q0);
  dibujaDigital(6, (q) => q.z);

  // Bus de ESTADO
  const segs = [];
  let ini = X0, cur = 0;
  traza.forEach((q) => { if (q.despues !== cur) { segs.push([ini, p(q.t) + TPD, cur]); ini = p(q.t) + TPD; cur = q.despues; } });
  segs.push([ini, fin, cur]);
  const yt = yFila(5) + 8, yb = yFila(5) + 38, ym = (yt + yb) / 2, k = 7;
  segs.forEach(([a, b, e], idx) => {
    const l = idx === 0 ? 0 : k, rr = idx === segs.length - 1 ? 0 : k;
    const d = `M${a + (l ? l : 0)},${yt} L${b - rr},${yt} L${b},${rr ? ym : yt} ${rr ? '' : `L${b},${yb} `}L${b - rr},${yb} L${a + l},${yb} L${a},${l ? ym : yb} ${l ? '' : `L${a},${yt} `}Z`;
    svg.append(
      s('path', { d, style: `fill:${COLOR_ESTADO[e]};fill-opacity:.32;stroke:${COLOR_ESTADO[e]};stroke-width:2.5` }),
      txt((a + b) / 2, ym + 5, NOMBRES[e], { bold: true, mono: true, size: 14 }),
    );
  });

  // Bits leídos
  traza.forEach((q) => svg.append(txt(p(q.t) + W / 2 - SETUP / 2, bajo + 26, String(q.x), { bold: true, mono: true, size: 18 })));
  if (!n) svg.append(txt(X0 + 40, bajo + 26, '(cadena vacía: sin flancos)', { size: 12, fill: 'var(--muted)', anchor: 'start' }));

  // Zonas sensibles por ciclo
  const hits = traza.map((q) => {
    const info = filaTraza(q);
    const r = s('rect', { class: 't-ciclo', x: p(q.t), y: TOP - 14, width: W, height: bajo - TOP + 54, tabindex: 0, 'aria-label': info.replace(/\n/g, ', '), 'data-t': q.t });
    r.__info = info;
    svg.append(r);
    return r;
  });

  const geom = (i) => (i === 0 ? { x: X0, w: W } : { x: p(i), w: W });
  return { svg, traza, hits, cursor, n, geom, ancho };
}

function filaTraza(q) {
  return `t${q.t}  X=${q.x}\n${NOMBRES[q.antes]} → ${NOMBRES[q.despues]}\nQ1Q0=${q.q1}${q.q0}  Z=${q.z}`;
}

function tablaTraza(traza) {
  if (!traza.length) return h('p', { text: 'Sin flancos: la cadena vacía se queda en S0.', style: 'color:var(--muted)' });
  return h('table', {}, [
    h('thead', {}, [h('tr', {}, ['Flanco', 'X', 'Antes', 'Después', 'Q1Q0', 'Z'].map((x) => h('th', { text: x })))]),
    h('tbody', {}, traza.map((q) => h('tr', {}, [
      h('td', { class: 'mono', text: q.t }), h('td', { class: 'mono', text: q.x }),
      h('td', {}, [h('span', { class: `chip-estado s${q.antes}`, text: NOMBRES[q.antes] })]),
      h('td', {}, [h('span', { class: `chip-estado s${q.despues}`, text: NOMBRES[q.despues] })]),
      h('td', { class: 'mono', text: `${q.q1}${q.q0}` }), h('td', { class: 'mono', text: q.z }),
    ]))),
  ]);
}

function resolverVars(texto) {
  const cs = getComputedStyle(document.documentElement);
  return texto.replace(/var\(--([\w-]+)\)/g, (_, n) => cs.getPropertyValue(`--${n}`).trim() || '#000');
}

function serializar(svg) {
  const copia = svg.cloneNode(true);
  copia.removeAttribute('style');
  copia.querySelectorAll('.t-ciclo, .t-cursor').forEach((e) => e.remove());
  const [, , w, hh] = svg.getAttribute('viewBox').split(' ');
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--surface').trim() || '#fff';
  const fondo = s('rect', { x: 0, y: 0, width: w, height: hh, fill: bg });
  copia.insertBefore(fondo, copia.firstChild.nextSibling);
  return { texto: resolverVars(new XMLSerializer().serializeToString(copia)), w: Number(w), h: Number(hh) };
}

function bajar(blob, nombre) {
  const a = h('a', { href: URL.createObjectURL(blob), download: nombre });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

export function initTiming({ raiz, tip, nota, tabla, form, input, err, btnSvg, btnPng, btnPlay, alReproducir }) {
  let actual = null;
  let seq = '';
  let ultimoSt = null;
  const wrap = raiz.parentElement;

  function ocultarTip() { tip.classList.remove('visible'); }
  function mostrarTip(rect) {
    tip.textContent = rect.__info;
    tip.classList.add('visible');
    const w = wrap.getBoundingClientRect(), r = rect.getBoundingClientRect();
    const izq = r.left + r.width / 2 - w.left;
    tip.style.left = `${Math.max(4, Math.min(izq - tip.offsetWidth / 2, w.width - tip.offsetWidth - 4))}px`;
    tip.style.top = `${Math.max(4, r.top - w.top + 8)}px`;
  }

  function fijar(nuevo) {
    seq = limpiar(nuevo);
    input.value = seq;
    actual = dibujar(seq);
    raiz.replaceChildren(actual.svg);
    tabla.replaceChildren(tablaTraza(actual.traza));
    actual.hits.forEach((r) => {
      r.addEventListener('pointerenter', () => mostrarTip(r));
      r.addEventListener('pointerdown', () => mostrarTip(r));
      r.addEventListener('pointerleave', ocultarTip);
      r.addEventListener('focus', () => mostrarTip(r));
      r.addEventListener('blur', ocultarTip);
    });
    if (ultimoSt) pintarCursor(ultimoSt);
  }

  function pintarCursor(st) {
    ultimoSt = st;
    if (!actual) return;
    const hist = st.historial.join('');
    if (!seq.startsWith(hist)) {
      actual.cursor.setAttribute('visibility', 'hidden');
      nota.textContent = 'El historial del simulador no coincide con esta secuencia. Usa «Reproducir en el simulador» para sincronizarlos.';
      return;
    }
    nota.textContent = hist.length ? `Cursor en t${hist.length}: ${NOMBRES[st.estado]}.` : 'Cursor en el estado inicial (antes del primer flanco).';
    const g = actual.geom(hist.length);
    actual.cursor.setAttribute('x', g.x);
    actual.cursor.setAttribute('width', g.w);
    actual.cursor.setAttribute('visibility', 'visible');
    // mantiene el ciclo activo a la vista dentro del contenedor desplazable
    const caja = raiz.getBoundingClientRect(), esc = caja.width ? actual.svg.getBoundingClientRect().width / actual.ancho : 1;
    const xPx = g.x * esc - raiz.scrollLeft;
    if (xPx < 0 || xPx + g.w * esc > caja.width) raiz.scrollLeft = Math.max(0, g.x * esc - caja.width / 2);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const crudo = input.value.trim();
    if (/[^01]/.test(crudo)) { err.textContent = 'Solo se permiten los caracteres 0 y 1.'; return; }
    if (!crudo) { err.textContent = 'Escribe al menos un bit.'; return; }
    if (crudo.length > MAX_BITS) { err.textContent = `Máximo ${MAX_BITS} bits en la carta.`; return; }
    err.textContent = '';
    fijar(crudo);
  });
  btnPlay.addEventListener('click', () => {
    const crudo = input.value.trim();
    if (/[^01]/.test(crudo) || !crudo || crudo.length > MAX_BITS) { form.requestSubmit(); return; }
    err.textContent = '';
    fijar(crudo);
    alReproducir(seq);
  });
  btnSvg.addEventListener('click', () => {
    const { texto } = serializar(actual.svg);
    bajar(new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${texto}`], { type: 'image/svg+xml' }), `carta-de-tiempos-${seq || 'vacia'}.svg`);
  });
  btnPng.addEventListener('click', () => {
    const { texto, w, h: alto } = serializar(actual.svg);
    const img = new Image();
    img.onload = () => {
      const esc = 2, c = document.createElement('canvas');
      c.width = w * esc; c.height = alto * esc;
      const ctx = c.getContext('2d');
      ctx.scale(esc, esc); ctx.drawImage(img, 0, 0, w, alto);
      c.toBlob((b) => bajar(b, `carta-de-tiempos-${seq || 'vacia'}.png`), 'image/png');
    };
    img.onerror = () => { err.textContent = 'No se pudo generar el PNG en este navegador. Exporta el SVG.'; };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(texto);
  });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest || !e.target.closest('.t-ciclo')) ocultarTip(); });

  fijar(input.value);
  return {
    update: pintarCursor,
    fijar(nuevo) { const l = limpiar(nuevo).slice(0, MAX_BITS); if (l && l !== seq) fijar(l); },
  };
}
