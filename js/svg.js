// Utilidades mínimas para construir SVG y DOM sin librerías.
const NS = 'http://www.w3.org/2000/svg';

export function s(tag, attrs = {}, hijos = []) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined) e.setAttribute(k, v);
  for (const h of [].concat(hijos)) if (h) e.append(h);
  return e;
}

export function t(x, y, texto, attrs = {}) {
  const e = s('text', { x, y, ...attrs });
  e.textContent = texto;
  return e;
}

export function titulo(texto) {
  const e = document.createElementNS(NS, 'title');
  e.textContent = texto;
  return e;
}

export function h(tag, attrs = {}, hijos = []) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (v !== null && v !== undefined) e.setAttribute(k, v);
  }
  for (const c of [].concat(hijos)) if (c) e.append(c);
  return e;
}

export const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const COLOR_ESTADO = ['var(--s0)', 'var(--s1)', 'var(--s2)', 'var(--s3)'];
export const TINTA_ESTADO = ['var(--s0i)', 'var(--s1i)', 'var(--s2i)', 'var(--s3i)'];
