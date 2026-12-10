/* Latex equation editor — botones → LaTeX → MathJax (SVG) → PNG/SVG sin pixelar */
(() => {
'use strict';

const R = String.raw;
const { PALETTE, EQUATIONS, COLORS, SIZES } = window.LEE_DATA;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SVGNS = 'http://www.w3.org/2000/svg';
const LS = { lib: 'planotex.library.v1', draft: 'planotex.draft.v1', cfg: 'latexeq.settings.v1' };

function load(k, fb) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? fb; } catch { return fb; } }
function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { toast('No se pudo guardar en este navegador (almacenamiento lleno o bloqueado).'); } }
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e[k] = v;
    else if (['value', 'checked', 'disabled', 'selected', 'hidden'].includes(k)) e[k] = v;
    else e.setAttribute(k, v);
  }
  kids.flat().forEach(c => c != null && e.append(c));
  return e;
}

/* ===================== estado ===================== */
const cfg = Object.assign({ display: true, size: 72, scale: 4, ink: '#000000', bg: 'transparent', bgc: '#fff7d6', tab: 'basic', lang: 'es', autoclose: true }, load(LS.cfg, {}));
let library = load(LS.lib, []);
let doc = Object.assign({ id: null, name: '', tex: '' }, load(LS.draft, {}));
let cur = null, renderToken = 0, lastDeleted = null;

const el = {
  tex: $('#tex'), err: $('#err'), preview: $('#preview'), tabs: $('#tabs'), symbols: $('#symbols'),
  cards: $('#cards'), search: $('#search'), name: $('#name'), count: $('#lib-count'), toast: $('#toast'),
};

/* ===================== MathJax ===================== */
const mjReady = new Promise(res => {
  $('#mjx').addEventListener('error', () => { $('#mjx-fail').hidden = false; });
  const check = () => (window.MathJax && MathJax.startup && MathJax.startup.promise) ? MathJax.startup.promise.then(res) : setTimeout(check, 60);
  check();
});
// Reglas que MathJax pone en su hoja de estilos global; se incrustan en cada SVG para que
// las líneas de tablas/matrices y el grosor del trazo se vean igual en la web y al exportar.
const SVG_CSS = 'line[data-line],rect[data-frame]{stroke-width:70px;fill:none}.mjx-dashed{stroke-dasharray:140}' +
  '.mjx-dotted{stroke-linecap:round;stroke-dasharray:0,140}path[data-c],use[data-c]{stroke-width:3}';
/* Idioma de los operadores (lím, sen, tg…): MathJax siempre escribe «lim», «sin»…, así que al dibujar
   se sustituye cada \operador por su nombre en el idioma elegido. El LaTeX que escribes no cambia. */
const LANGS = {
  en: { name: 'English', ops: {} },
  es: { name: 'Español', ops: { lim: 'l\\acute{ı}m', limsup: 'l\\acute{ı}m\\,sup', liminf: 'l\\acute{ı}m\\,\\acute{ı}nf', max: 'm\\acute{a}x', min: 'm\\acute{ı}n', inf: '\\acute{ı}nf', sin: 'sen', tan: 'tg', cot: 'cotg', csc: 'cosec', arcsin: 'arcsen', arctan: 'arctg', arccot: 'arccotg', sinh: 'senh', tanh: 'tgh', coth: 'cotgh', csch: 'cosech', gcd: 'mcd', mod: 'm\\acute{o}d' } },
  pt: { name: 'Português', ops: { max: 'm\\acute{a}x', min: 'm\\acute{ı}n', inf: '\\acute{ı}nf', sin: 'sen', tan: 'tg', cot: 'cotg', csc: 'cossec', arcsin: 'arcsen', arctan: 'arctg', sinh: 'senh', tanh: 'tgh', coth: 'cotgh', gcd: 'mdc', limsup: 'lim\\,sup', liminf: 'lim\\,inf' } },
  it: { name: 'Italiano', ops: { sin: 'sen', tan: 'tg', cot: 'cotg', csc: 'cosec', arcsin: 'arcsen', arctan: 'arctg', sinh: 'senh', tanh: 'tgh', coth: 'cotgh', gcd: 'MCD', limsup: 'lim\\,sup', liminf: 'lim\\,inf' } },
  fr: { name: 'Français', ops: { sinh: 'sh', cosh: 'ch', tanh: 'th', gcd: 'pgcd', limsup: 'lim\\,sup', liminf: 'lim\\,inf' } },
};
const LIMIT_OPS = new Set(['lim', 'limsup', 'liminf', 'max', 'min', 'inf', 'sup', 'gcd']);
const OP_RE = /\\(limsup|liminf|arcsin|arctan|arccot|sinh|cosh|tanh|coth|csch|sin|tan|cot|csc|gcd|lim|max|min|inf)(?![a-zA-Z@])/g;
function localize(tex) {
  const ops = (LANGS[cfg.lang] || LANGS.en).ops;
  // \bmod, \pmod y \mod se redefinen siempre (MathJax guarda las macros entre llamadas, y así al cambiar de idioma no se quedan las del anterior)
  const m = R`\mathrm{` + (ops.mod || 'mod') + '}';
  const defs = R`\def\bmod{\mathbin{` + m + R`}}\def\pmod#1{\mkern18mu(` + m + R`\,\,#1)}\def\mod#1{\mkern18mu` + m + R`\,\,#1}`;
  return defs + tex.replace(OP_RE, (m, op) => ops[op] ? R`\mathop{\mathrm{` + ops[op] + (LIMIT_OPS.has(op) ? R`}\mkern3mu}` : R`}}\nolimits`) : m);
}

async function texToSvg(tex, display) {
  await mjReady;
  const node = await MathJax.tex2svgPromise(localize(tex), { display, em: 16, ex: 8, containerWidth: 1280 });
  const svg = node.querySelector('svg');
  const st = document.createElementNS(SVGNS, 'style'); st.textContent = SVG_CSS; svg.insertBefore(st, svg.firstChild);
  return { svg, vb: svg.getAttribute('viewBox').split(/\s+/).map(Number) };
}
const miniCache = new Map();
async function miniSvg(tex, fs, display = false) {
  const key = cfg.lang + '|' + fs + '|' + display + '|' + tex;
  if (miniCache.has(key)) return miniCache.get(key);
  const { svg, vb } = await texToSvg(tex, display);
  ['style', 'role', 'focusable', 'aria-hidden'].forEach(a => svg.removeAttribute(a));
  svg.setAttribute('width', (vb[2] / 1000 * fs).toFixed(2));
  svg.setAttribute('height', (vb[3] / 1000 * fs).toFixed(2));
  miniCache.set(key, svg.outerHTML);
  return svg.outerHTML;
}

/* ===================== exportación ===================== */
const PAD = 0.28;   // margen = 28 % del tamaño de letra
const bgColor = () => cfg.bg === 'custom' ? cfg.bgc : cfg.bg;
function geom(vb, fs) {
  const p = PAD * 1000;
  const vw = vb[2] + 2 * p, vh = vb[3] + 2 * p;
  return { vx: vb[0] - p, vy: vb[1] - p, vw, vh, w: vw / 1000 * fs, h: vh / 1000 * fs };
}
function buildSvg(scale) {
  const g = geom(cur.vb, cfg.size);
  const svg = cur.svg.cloneNode(true);
  ['style', 'role', 'focusable', 'aria-hidden', 'aria-label', 'width', 'height', 'viewBox'].forEach(a => svg.removeAttribute(a));
  svg.setAttribute('xmlns', SVGNS);
  svg.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  svg.setAttribute('viewBox', `${g.vx} ${g.vy} ${g.vw} ${g.vh}`);
  svg.setAttribute('width', (g.w * scale).toFixed(2));
  svg.setAttribute('height', (g.h * scale).toFixed(2));
  const bg = bgColor();
  if (bg !== 'transparent') {
    const r = document.createElementNS(SVGNS, 'rect');
    r.setAttribute('x', g.vx); r.setAttribute('y', g.vy); r.setAttribute('width', g.vw); r.setAttribute('height', g.vh); r.setAttribute('fill', bg);
    svg.insertBefore(r, svg.firstChild);
  }
  svg.setAttribute('style', `color:${cfg.ink}`);
  const str = new XMLSerializer().serializeToString(svg).replace(/currentColor/g, cfg.ink);
  return { str, w: g.w * scale, h: g.h * scale };
}
function effectiveScale() {
  const g = geom(cur.vb, cfg.size); let s = cfg.scale;
  while (s > 1 && (g.w * s > 16000 || g.h * s > 16000 || g.w * g.h * s * s > 120e6)) s--;
  return s;
}
function svgToPngBlob(str, w, h) {
  return new Promise((resolve, reject) => {
    const W = Math.max(1, Math.round(w)), H = Math.max(1, Math.round(h));
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const ctx = c.getContext('2d'); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, 0, 0, W, H);
      c.toBlob(b => b ? resolve(b) : reject(new Error('La imagen es demasiado grande para este navegador. Baja la calidad.')), 'image/png');
    };
    img.onerror = () => reject(new Error('No se pudo crear la imagen.'));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(str);
  });
}
function download(blob, filename) {
  const url = URL.createObjectURL(blob), a = h('a', { href: url, download: filename });
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
}
function fileBase(name = doc.name) {
  return ((name || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase()) || 'ecuacion';
}
async function exportPng() {
  if (!cur) return toast('Escribe una ecuación primero.');
  const s = effectiveScale(), { str, w, h } = buildSvg(s);
  try { download(await svgToPngBlob(str, w, h), `${fileBase()}.png`); toast('PNG descargado' + (s < cfg.scale ? ' (calidad reducida por el tamaño)' : '')); }
  catch (e) { toast(e.message); }
}
function exportSvg() {
  if (!cur) return toast('Escribe una ecuación primero.');
  download(new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n' + buildSvg(1).str], { type: 'image/svg+xml' }), `${fileBase()}.svg`);
  toast('SVG descargado');
}
async function copyImage() {
  if (!cur) return toast('Escribe una ecuación primero.');
  if (!navigator.clipboard || !window.ClipboardItem) return toast('Tu navegador no permite copiar imágenes; usa «Descargar PNG».');
  const s = effectiveScale(), { str, w, h } = buildSvg(s);
  try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': svgToPngBlob(str, w, h) })]); toast('Imagen copiada'); }
  catch (e) { toast('No se pudo copiar la imagen: ' + (e.message || e)); }
}
async function copyText(t, msg) {
  try { await navigator.clipboard.writeText(t); } catch { el.tex.select(); document.execCommand('copy'); }
  toast(msg);
}
function shareLink() {
  const b64 = btoa(String.fromCharCode(...new TextEncoder().encode(doc.tex))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return location.href.split('#')[0] + '#t=' + b64 + (cfg.display ? '' : '&i=1');
}
function readHash() {
  if (!location.hash.startsWith('#t=')) return null;
  try {
    const p = new URLSearchParams(location.hash.slice(1));
    const bytes = Uint8Array.from(atob(p.get('t').replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    return { tex: new TextDecoder().decode(bytes), inline: p.get('i') === '1' };
  } catch { return null; }
}

/* ===================== vista previa ===================== */
let debounce;
function onInput() { doc.tex = el.tex.value; store(LS.draft, doc); clearTimeout(debounce); debounce = setTimeout(updatePreview, 90); }
const isLight = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 170; };

async function updatePreview() {
  const token = ++renderToken, tex = doc.tex;
  if (!tex.trim()) { cur = null; el.err.hidden = true; el.preview.innerHTML = '<span class="placeholder">Aquí verás la ecuación</span>'; paintBg(); return; }
  try {
    const r = await texToSvg(tex, cfg.display);
    if (token !== renderToken) return;
    cur = r; el.err.hidden = true; paintPreview();
  } catch (e) {
    if (token !== renderToken) return;
    el.err.hidden = false; el.err.textContent = '⚠ ' + String(e.message || e).replace(/^TeX parse error:\s*/i, '');
  }
}
function paintBg() {
  const bg = bgColor();
  el.preview.style.backgroundColor = bg === 'transparent' ? (isLight(cfg.ink) ? '#3a4254' : '#fff') : bg;
  el.preview.style.color = cfg.ink;
}
function paintPreview() {
  if (!cur) return;
  const node = cur.svg.cloneNode(true);
  ['style', 'role', 'focusable', 'aria-hidden', 'width', 'height'].forEach(a => node.removeAttribute(a));
  const fs = 44;
  node.setAttribute('viewBox', cur.vb.join(' '));
  node.setAttribute('width', (cur.vb[2] / 1000 * fs).toFixed(2));
  node.setAttribute('height', (cur.vb[3] / 1000 * fs).toFixed(2));
  el.preview.replaceChildren(node); paintBg();
}

/* ===================== barra de símbolos ===================== */
const showTex = sn => sn.replace(/\\(text|operatorname|mathrm|textbf|textit)\{@@\}/, R`\$1{Aa}`).replace('@@', R`\square`).replace(/\{\}/g, R`{\square}`);

function insertSnippet(sn, { replace = false } = {}) {
  const ta = el.tex; ta.focus();
  if (replace) ta.select();
  const s = ta.selectionStart, e = ta.selectionEnd, sel = replace ? '' : ta.value.slice(s, e);
  // con texto seleccionado: va a @@; si el botón no tiene @@, al primer hueco {}; y si tampoco, se conserva detrás del botón
  let idx = sn.indexOf('@@'), text, caret;
  if (idx >= 0) { text = sn.replace('@@', () => sel); caret = s + idx + sel.length; }
  else if (sel && (idx = sn.indexOf('{}')) >= 0) { text = sn.slice(0, idx + 1) + sel + sn.slice(idx + 1); caret = s + idx + 1 + sel.length; }
  else if (sel) { text = sn + (/[A-Za-z]$/.test(sn) ? ' ' : '') + sel; caret = s + text.length; }
  else { text = sn; caret = s + text.length; }
  autoBusy = true;
  if (!document.execCommand('insertText', false, text)) ta.setRangeText(text, s, e, 'end');
  autoBusy = false;
  ta.setSelectionRange(caret, caret);
  onInput();
}

let tabToken = 0;
function buildTabs() {
  el.tabs.innerHTML = '';
  PALETTE.forEach(t => el.tabs.append(h('button', { class: t.id === cfg.tab ? 'on' : '', role: 'tab', onclick: () => { cfg.tab = t.id; saveCfg(); buildTabs(); buildSymbols(); } }, t.name)));
}
async function buildSymbols() {
  const tab = PALETTE.find(t => t.id === cfg.tab) || PALETTE[0], token = ++tabToken;
  el.symbols.innerHTML = '';
  const jobs = [];
  tab.groups.forEach(items => {
    const g = h('div', { class: 'group' });
    items.forEach(it => {
      const obj = typeof it === 'string' ? { ins: it } : it;
      const b = h('button', { class: 'sym' + (obj.t ? ' label' : ' loading'), type: 'button', title: obj.ins.replace('@@', '▮').trim() });
      b.addEventListener('mousedown', e => e.preventDefault());
      b.onclick = () => insertSnippet(obj.ins);
      if (obj.t) b.textContent = obj.t; else jobs.push([b, obj.ins]);
      g.append(b);
    });
    el.symbols.append(g);
  });
  for (const [b, sn] of jobs) {
    if (token !== tabToken) return;
    try { b.innerHTML = await miniSvg(showTex(sn), sn.length > 38 ? 13 : 21); } catch { b.textContent = sn.slice(0, 8); }
    b.classList.remove('loading');
  }
}

function initLang() {
  const sel = $('#sel-lang');
  Object.entries(LANGS).forEach(([k, v]) => sel.append(h('option', { value: k, selected: k === cfg.lang }, v.name)));
  sel.value = cfg.lang;
  sel.onchange = () => { cfg.lang = sel.value; saveCfg(); buildSymbols(); updatePreview(); renderLibrary(); toast('Idioma de operadores: ' + LANGS[cfg.lang].name); };
}

function initSelects() {
  const color = $('#sel-color'), size = $('#sel-size');
  COLORS.forEach(([n, c]) => color.append(h('option', { value: R`{\color{${c}} @@}` }, '● ' + n)));
  SIZES.forEach(([n, c]) => size.append(h('option', { value: `{${c} @@}` }, n)));
  [color, size].forEach(s => { s.addEventListener('mousedown', () => { s._sel = [el.tex.selectionStart, el.tex.selectionEnd]; }); s.onchange = () => { if (s.value) { el.tex.setSelectionRange(...(s._sel || [el.tex.selectionStart, el.tex.selectionEnd])); insertSnippet(s.value); } s.selectedIndex = 0; }; });
  // los <option> de color llevan su propio color
  $$('option', color).forEach((o, i) => { if (i) o.style.color = COLORS[i - 1][1]; });
}

/* ===================== diálogo: matrices y tablas ===================== */
const dlgTools = $('#dlg-tools');
const T = {
  tab: 'matrix',
  matrix: { rows: 3, cols: 3, type: 'pmatrix', aug: false, data: [] },
  table: { rows: 3, cols: 3, header: true, border: 'all', text: false, align: ['c', 'c', 'c'], data: [] },
  system: { n: 3, vars: 'x, y, z', brace: true, data: [] },
  cases: { mode: 'system', n: 3, data: [] },
};
function resize(data, rows, cols) {
  while (data.length < rows) data.push([]); data.length = rows;
  data.forEach(r => { while (r.length < cols) r.push(''); r.length = cols; });
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v) || a));
const num = (label, val, min, max, on) => h('label', {}, label, h('input', { type: 'number', min, max, value: val, oninput: e => { const v = clamp(e.target.value, min, max); on(v); } }));
function sel(label, opts, val, on) {
  return h('label', {}, label, h('select', { onchange: e => on(e.target.value) }, opts.map(([v, t]) => h('option', { value: v, selected: v === val }, t))));
}
function check(label, val, on) { return h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: val, onchange: e => on(e.target.checked) }), label); }

function gridEditor(data, rows, cols, { heads, wide, onInput }) {
  const tbl = h('table', { class: 'grid' + (wide ? ' wide' : '') });
  if (heads) tbl.append(h('tr', {}, heads.map(x => h('th', {}, x))));
  for (let i = 0; i < rows; i++) {
    const tr = h('tr');
    for (let j = 0; j < cols; j++) {
      const inp = h('input', { type: 'text', value: data[i][j] || '', 'data-r': i, 'data-c': j, autocomplete: 'off', spellcheck: 'false' });
      inp.oninput = () => { data[i][j] = inp.value; onInput(); };
      inp.onkeydown = e => {
        const mv = { ArrowDown: [1, 0], Enter: [1, 0], ArrowUp: [-1, 0] }[e.key];
        if (mv) { e.preventDefault(); const nx = $(`input[data-r="${i + mv[0]}"][data-c="${j + mv[1]}"]`, tbl); if (nx) { nx.focus(); nx.select(); } }
      };
      tr.append(h('td', {}, inp));
    }
    tbl.append(tr);
  }
  return h('div', { class: 'grid-wrap' }, tbl);
}

/* --- generadores de LaTeX --- */
const DELIMS = { pmatrix: ['(', ')'], bmatrix: ['[', ']'], Bmatrix: [R`\{`, R`\}`], vmatrix: ['|', '|'], Vmatrix: [R`\|`, R`\|`], matrix: ['.', '.'] };
function matrixTex(prev) {
  const m = T.matrix, cell = v => v.trim() || (prev ? R`\square` : '{}');
  const body = m.data.map(r => '  ' + r.map(cell).join(' & ')).join(' \\\\\n');
  if (m.aug && m.cols >= 2) {
    const [l, r] = DELIMS[m.type];
    return `\\left${l}\\begin{array}{${'c'.repeat(m.cols - 1)}|c}\n${body}\n\\end{array}\\right${r}`;
  }
  return `\\begin{${m.type}}\n${body}\n\\end{${m.type}}`;
}
function tableTex(prev) {
  const t = T.table;
  const cell = (v, i) => {
    let s = v.trim() || (prev ? R`\square` : '{}');
    if (t.text && v.trim()) s = `\\text{${s}}`;
    if (t.header && i === 0 && v.trim()) s = t.text ? `\\textbf{${v.trim()}}` : `\\mathbf{${s}}`;
    return s;
  };
  const al = t.align.slice(0, t.cols);
  const spec = t.border === 'all' ? '|' + al.join('|') + '|' : t.border === 'frame' ? '|' + al.join('') + '|' : al.join('');
  const lines = [];
  if (t.border === 'all' || t.border === 'frame') lines.push(R`\hline`);
  t.data.forEach((r, i) => {
    let after = t.border === 'all' || (t.border === 'frame' && i === t.rows - 1) || ((t.border === 'frame' || t.border === 'header') && t.header && i === 0);
    lines.push('  ' + r.map(v => cell(v, i)).join(' & ') + (i < t.rows - 1 || after ? ' \\\\' : '') + (after ? ' \\hline' : ''));
  });
  return `\\begin{array}{${spec}}\n${lines.join('\n')}\n\\end{array}`;
}
function systemTex(prev) {
  const s = T.system, vars = s.vars.split(',').map(v => v.trim()).filter(Boolean);
  const lines = s.data.map(r => {
    let out = '';
    vars.forEach((v, j) => {
      let c = (r[j] || '').trim();
      if (c === '' || c === '0') return;
      let neg = c.startsWith('-'); if (neg || c.startsWith('+')) c = c.slice(1).trim();
      const term = c === '1' ? v : (/[+\-]/.test(c) ? `(${c})${v}` : c + v);
      out += out ? (neg ? ' - ' : ' + ') + term : (neg ? '-' : '') + term;
    });
    const rhs = (r[vars.length] || '').trim() || (prev ? R`\square` : '0');
    return `  ${out || '0'} &= ${rhs}`;
  });
  const body = `\\begin{aligned}\n${lines.join(' \\\\\n')}\n\\end{aligned}`;
  return s.brace ? `\\left\\{${body}\\right.` : body;
}
function casesTex(prev) {
  const c = T.cases, e = v => v.trim() || (prev ? R`\square` : '{}');
  if (c.mode === 'cases') {
    return '\\begin{cases}\n' + c.data.map(r => `  ${e(r[0])} & ${r[1].trim() ? `\\text{si } ${r[1].trim()}` : R`\text{en otro caso}`}`).join(' \\\\\n') + '\n\\end{cases}';
  }
  const body = `\\begin{aligned}\n${c.data.map(r => '  ' + e(r[0])).join(' \\\\\n')}\n\\end{aligned}`;
  return c.mode === 'system' ? `\\left\\{${body}\\right.` : body;
}
const GEN = { matrix: matrixTex, table: tableTex, system: systemTex, cases: casesTex };

/* --- construcción de cada pestaña --- */
function buildTools() {
  const body = $('#tools-body'); body.innerHTML = '';
  $$('#tools-tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === T.tab));
  const refresh = () => { updateToolsPreview(); };
  const rebuild = () => { buildTools(); };

  if (T.tab === 'matrix') {
    const m = T.matrix; resize(m.data, m.rows, m.cols);
    body.append(
      h('div', { class: 'row' },
        num('Filas', m.rows, 1, 12, v => { m.rows = v; rebuild(); }),
        num('Columnas', m.cols, 1, 12, v => { m.cols = v; rebuild(); }),
        sel('Delimitadores', [['pmatrix', '( ) paréntesis'], ['bmatrix', '[ ] corchetes'], ['Bmatrix', '{ } llaves'], ['vmatrix', '| | determinante'], ['Vmatrix', '‖ ‖ norma'], ['matrix', 'ninguno']], m.type, v => { m.type = v; refresh(); }),
        check('Matriz aumentada (barra antes de la última columna)', m.aug, v => { m.aug = v; refresh(); })),
      h('div', { class: 'fill-row' }, 'Rellenar con:',
        ...[['Vacío', () => ''], ['Ceros', () => '0'], ['Identidad', (i, j) => i === j ? '1' : '0'], ['Unos', () => '1'], ['a₁₁, a₁₂…', (i, j) => `a_{${m.rows > 9 || m.cols > 9 ? `${i + 1},${j + 1}` : `${i + 1}${j + 1}`}}`], ['1, 2, 3…', (i, j) => String(i * m.cols + j + 1)], ['Diagonal', (i, j) => i === j ? `a_{${i + 1}}` : '0']]
          .map(([n, f]) => h('button', { type: 'button', onclick: () => { m.data.forEach((r, i) => r.forEach((_, j) => { r[j] = f(i, j); })); rebuild(); } }, n))),
      gridEditor(m.data, m.rows, m.cols, { onInput: refresh }));
  }

  if (T.tab === 'table') {
    const t = T.table; resize(t.data, t.rows, t.cols);
    while (t.align.length < t.cols) t.align.push('c');
    const alignRow = h('table', { class: 'grid' }, h('tr', {}, t.align.slice(0, t.cols).map((a, j) => h('td', {}, h('select', { onchange: e => { t.align[j] = e.target.value; refresh(); } }, [['l', 'izq.'], ['c', 'centro'], ['r', 'der.']].map(([v, n]) => h('option', { value: v, selected: v === a }, n)))))));
    body.append(
      h('div', { class: 'row' },
        num('Filas', t.rows, 1, 15, v => { t.rows = v; rebuild(); }),
        num('Columnas', t.cols, 1, 10, v => { t.cols = v; rebuild(); }),
        sel('Bordes', [['all', 'Todos'], ['frame', 'Marco y cabecera'], ['header', 'Solo cabecera'], ['none', 'Sin bordes']], t.border, v => { t.border = v; refresh(); }),
        check('Primera fila es cabecera (negrita)', t.header, v => { t.header = v; refresh(); }),
        check('Celdas como texto normal', t.text, v => { t.text = v; refresh(); })),
      h('div', { class: 'fill-row' }, 'Alineación de cada columna:'),
      h('div', { class: 'grid-wrap' }, alignRow),
      gridEditor(t.data, t.rows, t.cols, { onInput: refresh }));
  }

  if (T.tab === 'system') {
    const s = T.system, vars = s.vars.split(',').map(v => v.trim()).filter(Boolean);
    resize(s.data, s.n, vars.length + 1);
    body.append(
      h('div', { class: 'row' },
        num('Ecuaciones', s.n, 1, 8, v => { s.n = v; rebuild(); }),
        h('label', {}, 'Incógnitas (separadas por comas)', h('input', { type: 'text', value: s.vars, onchange: e => { s.vars = e.target.value; rebuild(); } })),
        check('Con llave', s.brace, v => { s.brace = v; refresh(); })),
      h('div', { class: 'fill-row' }, 'Escribe los coeficientes de cada incógnita y el término independiente (vacío o 0 = no aparece).'),
      gridEditor(s.data, s.n, vars.length + 1, { heads: [...vars, '= término'], onInput: refresh }));
  }

  if (T.tab === 'cases') {
    const c = T.cases; resize(c.data, c.n, 2);
    body.append(
      h('div', { class: 'row' },
        sel('Tipo', [['system', 'Sistema con llave'], ['aligned', 'Ecuaciones alineadas'], ['cases', 'Función a trozos']], c.mode, v => { c.mode = v; rebuild(); }),
        num('Líneas', c.n, 1, 10, v => { c.n = v; rebuild(); })),
      h('div', { class: 'fill-row' }, c.mode === 'cases' ? 'Cada fila: expresión y su condición (p. ej. «x^2» si «x\\ge 0»).' : 'Escribe cada línea. Usa & para alinear (p. ej. x + y &= 3).'),
      gridEditor(c.data, c.n, c.mode === 'cases' ? 2 : 1, { heads: c.mode === 'cases' ? ['expresión', 'condición'] : null, wide: true, onInput: refresh }));
  }
  updateToolsPreview();
}
let toolsToken = 0;
async function updateToolsPreview() {
  const pv = $('#tools-preview'), token = ++toolsToken;
  try { const html = await miniSvg(GEN[T.tab](true), 30, true); if (token === toolsToken) pv.innerHTML = html; }
  catch (e) { if (token === toolsToken) pv.textContent = '⚠ ' + String(e.message || e).slice(0, 120); }
}

/* ===================== diálogo: ecuaciones ===================== */
const dlgEqs = $('#dlg-eqs');
const EQ_CATS = ['Todas', ...new Set(EQUATIONS.map(e => e[0]))];
let eqCat = 'Todas', eqToken = 0;
function buildEqTabs() {
  const box = $('#eq-tabs'); box.innerHTML = '';
  EQ_CATS.forEach(c => box.append(h('button', { class: c === eqCat ? 'on' : '', onclick: () => { eqCat = c; buildEqTabs(); renderEqs(); } }, c)));
}
async function renderEqs() {
  const q = $('#eq-search').value.trim().toLowerCase(), token = ++eqToken, box = $('#eq-list');
  const items = EQUATIONS.filter(([c, n, t]) => (eqCat === 'Todas' || c === eqCat) && (!q || (n + ' ' + c + ' ' + t).toLowerCase().includes(q)));
  box.innerHTML = '';
  if (!items.length) { box.append(h('div', { class: 'eq-empty' }, 'No hay ecuaciones que coincidan.')); return; }
  const jobs = items.map(([c, n, t]) => {
    const prev = h('div', { class: 'prev' });
    box.append(h('button', { class: 'eqcard', title: t, onclick: () => { dlgEqs.close(); insertSnippet(t, { replace: $('#eq-replace').checked }); } }, prev, h('span', {}, n)));
    return [prev, t];
  });
  for (const [p, t] of jobs) {
    if (token !== eqToken) return;
    try { p.innerHTML = await miniSvg(t, 24, false); } catch { p.textContent = '⚠'; }
  }
}

/* ===================== mis fórmulas ===================== */
function saveFormula(asNew) {
  if (!doc.tex.trim()) return toast('No hay nada que guardar.');
  const now = Date.now();
  let name = el.name.value.trim();
  const ex = !asNew && doc.id && library.find(x => x.id === doc.id);
  if (!name) name = ex ? ex.name : 'Fórmula ' + (library.length + 1);
  if (ex) Object.assign(ex, { name, tex: doc.tex, display: cfg.display, updated: now });
  else { const it = { id: uid(), name, tex: doc.tex, display: cfg.display, created: now, updated: now }; library.unshift(it); doc.id = it.id; }
  doc.name = name; el.name.value = name;
  store(LS.lib, library); store(LS.draft, doc); renderLibrary(); toast(ex ? 'Fórmula actualizada' : 'Fórmula guardada');
}
function openItem(it) {
  doc = { id: it.id, name: it.name, tex: it.tex }; cfg.display = it.display !== false;
  el.tex.value = doc.tex; el.name.value = doc.name; syncUi(); store(LS.draft, doc); saveCfg(); updatePreview(); renderLibrary();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function removeItem(it) {
  const i = library.findIndex(x => x.id === it.id); library.splice(i, 1); lastDeleted = { it, i };
  if (doc.id === it.id) { doc.id = null; store(LS.draft, doc); }
  store(LS.lib, library); renderLibrary(); syncUi();
  toast(`«${it.name}» eliminada`, { label: 'Deshacer', fn: () => { library.splice(lastDeleted.i, 0, lastDeleted.it); store(LS.lib, library); renderLibrary(); hideToast(); } });
}
async function quickPng(it) {
  try {
    const saved = cur; cur = await texToSvg(it.tex, it.display !== false);
    const s = effectiveScale(), o = buildSvg(s); cur = saved;
    download(await svgToPngBlob(o.str, o.w, o.h), `${fileBase(it.name)}.png`); toast('PNG descargado');
  } catch (e) { toast('No se pudo exportar: ' + (e.message || e)); }
}
function renderLibrary() {
  el.count.textContent = library.length;
  $('#btn-save-new').hidden = !doc.id;
  $('#btn-save').textContent = doc.id ? 'Actualizar' : 'Guardar';
  const q = el.search.value.trim().toLowerCase();
  const items = library.filter(x => !q || (x.name + ' ' + x.tex).toLowerCase().includes(q));
  el.cards.innerHTML = '';
  if (!items.length) { el.cards.append(h('div', { class: 'lib-empty' }, library.length ? 'Nada coincide con la búsqueda.' : 'Todavía no has guardado ninguna fórmula.')); return; }
  items.forEach(it => {
    const thumb = h('div', { class: 'thumb', title: 'Abrir', onclick: () => openItem(it) });
    el.cards.append(h('div', { class: 'fcard' + (it.id === doc.id ? ' active' : '') }, thumb, h('div', { class: 'name' }, it.name),
      h('div', { class: 'acts' },
        h('button', { onclick: () => openItem(it) }, 'Abrir'),
        h('button', { onclick: () => quickPng(it) }, 'PNG'),
        h('button', { onclick: () => copyText(it.tex, 'LaTeX copiado') }, 'LaTeX'),
        h('button', { class: 'del', onclick: () => removeItem(it) }, 'Borrar'))));
    miniSvg(it.tex, 26, false).then(s => { thumb.innerHTML = s; }).catch(() => { thumb.textContent = '⚠ error'; });
  });
}
function exportLibrary() {
  download(new Blob([JSON.stringify({ app: 'latex-equation-editor', version: 1, formulas: library }, null, 2)], { type: 'application/json' }), `mis-formulas-${new Date().toISOString().slice(0, 10)}.json`);
}
function importLibrary(file) {
  const fr = new FileReader();
  fr.onload = () => {
    try {
      const d = JSON.parse(fr.result), arr = Array.isArray(d) ? d : d.formulas; if (!Array.isArray(arr)) throw 0;
      let add = 0;
      arr.forEach(f => {
        if (!f || typeof f.tex !== 'string') return;
        const it = { id: f.id || uid(), name: String(f.name || 'Sin título'), tex: f.tex, display: f.display !== false, created: f.created || Date.now(), updated: f.updated || Date.now() };
        const ex = library.find(x => x.id === it.id);
        if (ex) { if (it.updated > ex.updated) Object.assign(ex, it); } else { library.push(it); add++; }
      });
      library.sort((a, b) => b.created - a.created); store(LS.lib, library); renderLibrary(); toast(`Importadas ${add} fórmulas nuevas`);
    } catch { toast('El archivo no es una copia válida.'); }
  };
  fr.readAsText(file);
}

/* ===================== UI ===================== */
function saveCfg() { store(LS.cfg, cfg); }
let toastTimer;
function toast(msg, action) {
  el.toast.hidden = false; el.toast.textContent = msg;
  if (action) el.toast.append(h('button', { onclick: action.fn }, action.label));
  clearTimeout(toastTimer); toastTimer = setTimeout(hideToast, action ? 6500 : 2600);
}
function hideToast() { el.toast.hidden = true; }

function syncUi() {
  $$('#seg-mode button').forEach(b => b.classList.toggle('on', b.dataset.val === (cfg.display ? 'display' : 'inline')));
  $('#o-size').value = cfg.size; $('#o-scale').value = cfg.scale; $('#o-ink').value = cfg.ink; $('#o-bg').value = cfg.bg;
  $('#o-bgc').value = cfg.bgc; $('#o-bgc').hidden = cfg.bg !== 'custom';
  renderLibrary();
}

/* Cierre automático: al escribir { ( [ se añade } ) ] y el cursor queda dentro.
   Si hay texto seleccionado, lo envuelve. Escribir el cierre sobre uno ya puesto lo salta,
   y Retroceso entre un par vacío borra los dos. No actúa tras una barra invertida (\{ \}).
   Se usa beforeinput (no keydown) para que funcione con cualquier teclado: en un Mac español
   las llaves y corchetes se escriben con Option y keydown las trataría como atajos. */
const PAIRS = { '{': '}', '(': ')', '[': ']' }, CLOSERS = new Set(Object.values(PAIRS));
let autoBusy = false;
function autoClose(e) {
  if (!cfg.autoclose || autoBusy || e.isComposing) return;
  const ta = el.tex, s = ta.selectionStart, end = ta.selectionEnd, v = ta.value, esc = v[s - 1] === '\\';
  const put = t => { autoBusy = true; if (!document.execCommand('insertText', false, t)) ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end'); autoBusy = false; };
  if (e.inputType === 'insertText' && e.data && e.data.length === 1) {
    const k = e.data;
    if (PAIRS[k] && !esc) {
      e.preventDefault();
      const sel = v.slice(s, end);
      put(k + sel + PAIRS[k]);
      const c = s + 1 + sel.length; ta.setSelectionRange(c, c); onInput();
    } else if (CLOSERS.has(k) && s === end && v[s] === k && !esc) {
      e.preventDefault(); ta.setSelectionRange(s + 1, s + 1);
    }
  } else if (e.inputType === 'deleteContentBackward' && s === end && s > 0 && PAIRS[v[s - 1]] === v[s] && v[s - 2] !== '\\') {
    e.preventDefault(); ta.setSelectionRange(s - 1, s + 1); put(''); ta.setSelectionRange(s - 1, s - 1); onInput();
  }
}

function bind() {
  el.tex.addEventListener('input', onInput);
  el.tex.addEventListener('keydown', e => {
    if (e.key === 'Tab' && !e.shiftKey) { const i = el.tex.value.indexOf('{}', el.tex.selectionEnd); if (i >= 0) { e.preventDefault(); el.tex.setSelectionRange(i + 1, i + 1); } }
  });
  el.tex.addEventListener('beforeinput', autoClose);
  document.addEventListener('keydown', e => {
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (mod && k === 's') { e.preventDefault(); saveFormula(e.shiftKey); }
    if (mod && k === 'e') { e.preventDefault(); exportPng(); }
  });
  el.name.addEventListener('keydown', e => { if (e.key === 'Enter') saveFormula(false); });
  el.search.addEventListener('input', renderLibrary);

  $('#btn-undo').onmousedown = e => e.preventDefault();
  $('#btn-redo').onmousedown = e => e.preventDefault();
  $('#btn-undo').onclick = () => { el.tex.focus(); document.execCommand('undo'); onInput(); };
  $('#btn-redo').onclick = () => { el.tex.focus(); document.execCommand('redo'); onInput(); };
  $('#btn-clear').onclick = () => { doc = { id: null, name: '', tex: '' }; el.tex.value = ''; el.name.value = ''; store(LS.draft, doc); updatePreview(); renderLibrary(); el.tex.focus(); };
  $('#o-autoclose').checked = cfg.autoclose; $('#o-autoclose').onchange = e => { cfg.autoclose = e.target.checked; saveCfg(); };
  $('#btn-nobreaks').onclick = () => { el.tex.value = el.tex.value.replace(/\s*\n\s*/g, ' '); onInput(); };

  $('#seg-mode').onclick = e => { const v = e.target.dataset.val; if (!v) return; cfg.display = v === 'display'; saveCfg(); syncUi(); updatePreview(); };
  $('#o-size').onchange = e => { cfg.size = +e.target.value; saveCfg(); };
  $('#o-scale').onchange = e => { cfg.scale = +e.target.value; saveCfg(); };
  $('#o-ink').oninput = e => { cfg.ink = e.target.value; saveCfg(); paintBg(); };
  $('#o-bg').onchange = e => { cfg.bg = e.target.value; saveCfg(); syncUi(); paintBg(); };
  $('#o-bgc').oninput = e => { cfg.bgc = e.target.value; saveCfg(); paintBg(); };

  $('#btn-png').onclick = exportPng; $('#btn-svg').onclick = exportSvg; $('#btn-copy-img').onclick = copyImage;
  $('#btn-copy-tex').onclick = () => copyText(doc.tex, 'LaTeX copiado');
  $('#btn-copy-link').onclick = () => copyText(shareLink(), 'Enlace copiado: contiene la ecuación');
  $('#btn-save').onclick = () => saveFormula(false); $('#btn-save-new').onclick = () => saveFormula(true);
  $('#btn-export-all').onclick = exportLibrary; $('#btn-import').onclick = () => $('#file-import').click();
  $('#file-import').onchange = e => { if (e.target.files[0]) importLibrary(e.target.files[0]); e.target.value = ''; };

  // diálogos
  $$('[data-close]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); b.closest('dialog').close(); }));
  [dlgTools, dlgEqs].forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
  $('#btn-tools').onclick = () => { dlgTools.showModal(); buildTools(); };
  $('#tools-tabs').onclick = e => { const t = e.target.dataset.t; if (t) { T.tab = t; buildTools(); } };
  $('#tools-insert').onclick = () => { dlgTools.close(); insertSnippet(GEN[T.tab](false)); };
  $('#btn-eqs').onclick = () => { dlgEqs.showModal(); buildEqTabs(); renderEqs(); $('#eq-search').focus(); };
  $('#eq-search').oninput = renderEqs;

  window.addEventListener('hashchange', () => { const hh = readHash(); if (hh) { doc = { id: null, name: '', tex: hh.tex }; cfg.display = !hh.inline; el.tex.value = doc.tex; syncUi(); updatePreview(); } });
}

/* ===================== arranque ===================== */
const fromHash = readHash();
if (fromHash) { doc = { id: null, name: '', tex: fromHash.tex }; cfg.display = !fromHash.inline; }
el.tex.value = doc.tex; el.name.value = doc.name || '';
initSelects(); initLang(); bind(); buildTabs(); buildSymbols(); syncUi(); updatePreview();
window.__lee = { PALETTE, EQUATIONS, texToSvg, GEN, T, cfg, localize, getCur: () => cur, bgColor, isLight, download, fileBase, toast };   // para anim.js y pruebas
})();
