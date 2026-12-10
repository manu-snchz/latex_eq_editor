/* PlanoTeX — editor de ecuaciones LaTeX (MathJax SVG → PNG/SVG vectorial) */
(() => {
'use strict';

const R = String.raw;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SVGNS = 'http://www.w3.org/2000/svg';
const LS = { lib: 'planotex.library.v1', draft: 'planotex.draft.v1', cfg: 'planotex.settings.v1' };

/* =====================================================================
   Datos: paleta de símbolos y ejemplos
   "@@" = posición del cursor / texto seleccionado · "{}" = hueco (Tab salta)
   ===================================================================== */
const greekLower = 'alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota kappa lambda mu nu xi pi rho sigma tau upsilon phi varphi chi psi omega'.split(' ').map(n => '\\' + n);
const greekUpper = 'Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi Omega'.split(' ').map(n => '\\' + n);
const list = s => s.trim().split(/\s+/);

const PALETTE = [
  { id: 'basic', name: 'Básico', items: [
    'x^{@@}', 'x_{@@}', 'x_{@@}^{}', R`\frac{@@}{}`, R`\sqrt{@@}`, R`\sqrt[{}]{@@}`,
    R`\left(@@\right)`, R`\left[@@\right]`, R`\left\{@@\right\}`, R`\left|@@\right|`, R`\left\langle @@\right\rangle`, R`\left\lfloor @@\right\rfloor`,
    R`\sum_{i=1}^{n} @@`, R`\prod_{i=1}^{n} @@`, R`\int_{a}^{b} @@\,dx`, R`\iint_{D} @@`, R`\oint_{C} @@`, R`\lim_{x\to\infty} @@`,
    R`\frac{d@@}{dx}`, R`\frac{\partial @@}{\partial x}`, R`\binom{@@}{}`, R`\overline{@@}`, R`\vec{@@}`, R`\hat{@@}`,
    R`\dot{@@}`, R`\ddot{@@}`, R`\tilde{@@}`, R`\underbrace{@@}_{}`, R`\overbrace{@@}^{}`, R`\text{@@}`,
    R`\mathbb{@@}`, R`\mathcal{@@}`, R`\mathbf{@@}`, R`\boldsymbol{@@}`, R`\mathrm{@@}`, R`\cancel{@@}`,
  ]},
  { id: 'greek', name: 'Griegas', items: [...greekLower, ...greekUpper] },
  { id: 'ops', name: 'Operadores', items: list(R`\pm \mp \times \div \cdot \ast \star \circ \bullet \oplus \otimes \odot \cup \cap \setminus \wedge \vee \neg \nabla \partial \infty \hbar \ell \Re \Im \angle \degree \prime \dots \cdots \vdots \ddots`) },
  { id: 'rel', name: 'Relaciones', items: ['=', R`\neq`, R`\approx`, R`\sim`, R`\simeq`, R`\cong`, R`\equiv`, '<', '>', R`\leq`, R`\geq`, R`\ll`, R`\gg`, R`\propto`, R`\perp`, R`\parallel`, R`\mid`, R`\nmid`, R`\prec`, R`\succ`, R`\vdash`, R`\models`, R`\doteq`, R`\asymp`] },
  { id: 'sets', name: 'Conjuntos y lógica', items: list(R`\in \notin \ni \subset \subseteq \supset \supseteq \not\subset \emptyset \varnothing \forall \exists \nexists \land \lor \implies \iff \therefore \because \top \bot`).concat([R`\mathbb{N}`, R`\mathbb{Z}`, R`\mathbb{Q}`, R`\mathbb{R}`, R`\mathbb{C}`, R`\mathbb{P}`, R`\mathbb{E}`, R`\aleph`]) },
  { id: 'arrows', name: 'Flechas', items: [R`\to`, R`\gets`, R`\leftrightarrow`, R`\Rightarrow`, R`\Leftarrow`, R`\Leftrightarrow`, R`\mapsto`, R`\longrightarrow`, R`\longleftarrow`, R`\longmapsto`, R`\uparrow`, R`\downarrow`, R`\updownarrow`, R`\nearrow`, R`\searrow`, R`\hookrightarrow`, R`\rightleftharpoons`, R`\leadsto`, R`\xrightarrow{@@}`, R`\xleftarrow{@@}`, R`\overset{@@}{=}`, R`\underset{@@}{=}`] },
  { id: 'funcs', name: 'Funciones', items: list(R`\sin \cos \tan \cot \sec \csc \arcsin \arccos \arctan \sinh \cosh \tanh \ln \log \exp \lim \limsup \liminf \max \min \sup \inf \det \dim \ker \gcd \arg \deg \Pr \hom`) .concat([R`\log_{@@}`, R`\operatorname{@@}`, R`\sqrt[3]{@@}`, R`\lceil @@ \rceil`, R`e^{@@}`]) },
  { id: 'struct', name: 'Estructuras', items: [
    R`\begin{pmatrix} @@ & {} \\ {} & {} \end{pmatrix}`,
    R`\begin{bmatrix} @@ & {} \\ {} & {} \end{bmatrix}`,
    R`\begin{vmatrix} @@ & {} \\ {} & {} \end{vmatrix}`,
    R`\begin{pmatrix} @@ & {} & {} \\ {} & {} & {} \\ {} & {} & {} \end{pmatrix}`,
    R`\begin{pmatrix} @@ \\ {} \\ {} \end{pmatrix}`,
    R`\begin{cases} @@ & \text{si } {} \\ {} & \text{si } {} \end{cases}`,
    R`\begin{aligned} @@ &= {} \\ &= {} \end{aligned}`,
    R`\begin{array}{c|c} @@ & {} \\ \hline {} & {} \end{array}`,
    R`\begin{matrix} @@ & {} \\ {} & {} \end{matrix}`,
    R`\left. @@ \right|_{x=a}`,
    R`\boxed{@@}`, R`\substack{@@ \\ {}}`,
  ]},
  { id: 'eng', name: 'Ingeniería', items: [
    R`\mathrm{j}\omega`, R`e^{\mathrm{j}\omega t}`, R`\mathcal{F}\{@@\}`, R`\mathcal{L}\{@@\}`, R`\mathcal{Z}\{@@\}`,
    R`\nabla\cdot\vec{@@}`, R`\nabla\times\vec{@@}`, R`\nabla^{2}`, R`\vec{F}=m\vec{a}`, R`\Omega`, R`\mu_0`, R`\varepsilon_0`,
    R`\langle @@ |`, R`| @@ \rangle`, R`\langle @@ | {} \rangle`, R`\hbar\omega`, R`\frac{1}{2\pi}\int_{-\infty}^{\infty} @@\,d\omega`,
    R`\sum_{n=-\infty}^{\infty} @@[n]\,z^{-n}`, R`\delta(@@)`, R`\mathrm{sinc}(@@)`, R`\mathrm{rect}\left(@@\right)`,
    R`\ce{@@}`, R`\ce{H2O}`, R`\ce{A + B -> C}`, R`\mathrm{d}`,
  ]},
];

const EXAMPLES = [
  ['Fórmula cuadrática', R`x=\frac{-b\pm\sqrt{b^{2}-4ac}}{2a}`],
  ['Identidad de Euler', R`e^{i\pi}+1=0`],
  ['Integral gaussiana', R`\int_{-\infty}^{\infty} e^{-x^{2}}\,dx=\sqrt{\pi}`],
  ['Ecuaciones de Maxwell', R`\begin{aligned}
\nabla\cdot\vec{E} &= \frac{\rho}{\varepsilon_0} &
\nabla\times\vec{E} &= -\frac{\partial\vec{B}}{\partial t} \\
\nabla\cdot\vec{B} &= 0 &
\nabla\times\vec{B} &= \mu_0\vec{J}+\mu_0\varepsilon_0\frac{\partial\vec{E}}{\partial t}
\end{aligned}`],
  ['Ecuación de Schrödinger', R`i\hbar\frac{\partial}{\partial t}\Psi(\mathbf{r},t)=\hat{H}\,\Psi(\mathbf{r},t)`],
  ['Transformada de Fourier', R`X(\omega)=\int_{-\infty}^{\infty} x(t)\,e^{-\mathrm{j}\omega t}\,dt`],
  ['Transformada de Laplace', R`F(s)=\mathcal{L}\{f(t)\}=\int_{0}^{\infty} f(t)\,e^{-st}\,dt`],
  ['Serie de Taylor', R`f(x)=\sum_{n=0}^{\infty}\frac{f^{(n)}(a)}{n!}\,(x-a)^{n}`],
  ['Matriz y determinante', R`A=\begin{pmatrix}a&b\\c&d\end{pmatrix},\qquad \det A=ad-bc`],
  ['Capacidad de Shannon', R`C=B\log_{2}\!\left(1+\frac{S}{N}\right)`],
  ['Definición de límite', R`\lim_{x\to a}f(x)=L \iff \forall\varepsilon>0\;\exists\delta>0:\;0<|x-a|<\delta\Rightarrow|f(x)-L|<\varepsilon`],
  ['Función definida a trozos', R`f(x)=\begin{cases} x^{2} & \text{si } x\ge 0 \\ -x & \text{si } x<0 \end{cases}`],
  ['Reacción química', R`\ce{2H2 + O2 -> 2H2O}`],
];

const DEFAULT_TEX = EXAMPLES[0][1];

/* =====================================================================
   Estado
   ===================================================================== */
const cfg = Object.assign({
  theme: 'blueprint', display: true, fs: 64, scale: 4, pad: 24,
  ink: '#000000', bg: 'transparent', bgCustom: '#fff6d6', preview: 'plano', tab: 'basic',
}, load(LS.cfg, {}));

let library = load(LS.lib, []);
let doc = Object.assign({ id: null, name: '', tags: '', tex: DEFAULT_TEX }, load(LS.draft, {}));
let cur = null;            // { svg: SVGElement, vb: [x,y,w,h] } de la fórmula actual
let renderToken = 0;
let activeTag = '';
let lastDeleted = null;

function load(k, fb) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? fb; } catch { return fb; } }
function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { toast('No se pudo guardar en este navegador (almacenamiento lleno o bloqueado).'); } }
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* =====================================================================
   Elementos
   ===================================================================== */
const el = {
  tex: $('#tex'), name: $('#name'), tags: $('#tags'), err: $('#err'), status: $('#status'),
  formula: $('#formula'), stage: $('#stage'), dimW: $('#dim-w'), dimH: $('#dim-h'),
  cjName: $('#cj-name'), cjNum: $('#cj-num'), cjScale: $('#cj-scale'), cjSize: $('#cj-size'), cjDate: $('#cj-date'),
  fs: $('#fs'), fsOut: $('#fs-out'), pad: $('#pad'), padOut: $('#pad-out'),
  final: $('#final-size'), cards: $('#cards'), chips: $('#chips'), search: $('#search'), count: $('#lib-count'),
  tabs: $('#tabs'), symbols: $('#symbols'), examples: $('#examples'), toast: $('#toast'),
  inkCustom: $('#ink-custom'), bgCustom: $('#bg-custom'),
};

/* =====================================================================
   MathJax
   ===================================================================== */
const mjReady = new Promise(res => {
  const s = $('#mjx');
  const check = () => {
    if (window.MathJax && MathJax.startup && MathJax.startup.promise) MathJax.startup.promise.then(res);
    else setTimeout(check, 60);
  };
  s.addEventListener('error', () => { $('#mjx-fail').hidden = false; });
  check();
});

async function texToSvg(tex, display) {
  await mjReady;
  const node = await MathJax.tex2svgPromise(tex, { display, em: 16, ex: 8, containerWidth: 1280 });
  const svg = node.querySelector('svg');
  const vb = svg.getAttribute('viewBox').split(/\s+/).map(Number);
  return { svg, vb };
}

/* =====================================================================
   Geometría y exportación
   ===================================================================== */
function geom(vb, fs, pad) {
  const p = pad / fs * 1000;
  const vw = vb[2] + 2 * p, vh = vb[3] + 2 * p;
  return { vx: vb[0] - p, vy: vb[1] - p, vw, vh, w: vw / 1000 * fs, h: vh / 1000 * fs };
}
function bgColor() { return cfg.bg === 'custom' ? cfg.bgCustom : cfg.bg; }

function buildSvg(scale, forPreview = false) {
  const g = geom(cur.vb, cfg.fs, cfg.pad);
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
    r.setAttribute('x', g.vx); r.setAttribute('y', g.vy);
    r.setAttribute('width', g.vw); r.setAttribute('height', g.vh);
    r.setAttribute('fill', bg);
    svg.insertBefore(r, svg.firstChild);
  }
  svg.setAttribute('style', `color:${cfg.ink}`);
  let str = new XMLSerializer().serializeToString(svg).replace(/currentColor/g, cfg.ink);
  return { str, w: g.w * scale, h: g.h * scale, node: svg };
}

const MAX_SIDE = 16000, MAX_AREA = 120e6;
function effectiveScale() {
  const g = geom(cur.vb, cfg.fs, cfg.pad);
  let s = cfg.scale;
  while (s > 1 && (g.w * s > MAX_SIDE || g.h * s > MAX_SIDE || g.w * g.h * s * s > MAX_AREA)) s--;
  return s;
}

function svgToPngBlob(str, w, h) {
  return new Promise((resolve, reject) => {
    const W = Math.max(1, Math.round(w)), H = Math.max(1, Math.round(h));
    const img = new Image();
    img.decoding = 'sync';
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, W, H);
      c.toBlob(b => b ? resolve(b) : reject(new Error('El navegador no pudo crear el PNG (imagen demasiado grande).')), 'image/png');
    };
    img.onerror = () => reject(new Error('No se pudo rasterizar el SVG.'));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(str);
  });
}

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
function fileBase() {
  const n = (doc.name || '').trim() || 'ecuacion';
  return n.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'ecuacion';
}

async function exportPng() {
  if (!cur) return toast('Escribe una fórmula válida primero.');
  const s = effectiveScale();
  const { str, w, h } = buildSvg(s);
  try {
    const blob = await svgToPngBlob(str, w, h);
    download(blob, `${fileBase()}@${s}x.png`);
    toast(`PNG descargado · ${Math.round(w)} × ${Math.round(h)} px` + (s < cfg.scale ? ` (resolución limitada a ×${s} por el navegador)` : ''));
  } catch (e) { toast(e.message); }
}
function exportSvg() {
  if (!cur) return toast('Escribe una fórmula válida primero.');
  const { str } = buildSvg(1);
  download(new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n' + str], { type: 'image/svg+xml' }), `${fileBase()}.svg`);
  toast('SVG vectorial descargado');
}
async function copyImage() {
  if (!cur) return toast('Escribe una fórmula válida primero.');
  if (!navigator.clipboard || !window.ClipboardItem) return toast('Tu navegador no permite copiar imágenes; usa Descargar PNG.');
  const s = effectiveScale();
  const { str, w, h } = buildSvg(s);
  try {
    // Safari exige pasar la promesa dentro del ClipboardItem
    const p = svgToPngBlob(str, w, h);
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': p })]);
    toast('Imagen copiada al portapapeles');
  } catch (e) { toast('No se pudo copiar la imagen: ' + (e.message || e)); }
}
async function copyText(t, msg) {
  try { await navigator.clipboard.writeText(t); toast(msg); }
  catch { el.tex.select(); document.execCommand('copy'); toast(msg); }
}
function shareLink() {
  const b64 = btoa(String.fromCharCode(...new TextEncoder().encode(doc.tex))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return location.href.split('#')[0] + '#t=' + b64 + (cfg.display ? '' : '&i=1') + (doc.name ? '&n=' + encodeURIComponent(doc.name) : '');
}
function readHash() {
  if (!location.hash.startsWith('#t=')) return null;
  try {
    const p = new URLSearchParams(location.hash.slice(1));
    const b64 = p.get('t').replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    return { tex: new TextDecoder().decode(bytes), inline: p.get('i') === '1', name: p.get('n') || '' };
  } catch { return null; }
}

/* =====================================================================
   Vista previa
   ===================================================================== */
let debounce;
function onInput() {
  doc.tex = el.tex.value;
  clearTimeout(debounce);
  debounce = setTimeout(updatePreview, 90);
  persistDraft(); updateStatus();
}
function persistDraft() { store(LS.draft, doc); }

async function updatePreview() {
  const tex = doc.tex;
  const token = ++renderToken;
  if (!tex.trim()) { cur = null; el.formula.innerHTML = ''; el.err.hidden = true; refreshMeta(); return; }
  try {
    const r = await texToSvg(tex, cfg.display);
    if (token !== renderToken) return;
    cur = r; el.err.hidden = true;
    paintPreview();
  } catch (e) {
    if (token !== renderToken) return;
    el.err.hidden = false;
    el.err.textContent = '⚠ ' + String(e.message || e).replace(/^TeX parse error:\s*/i, '');
  }
}

function paintPreview() {
  if (!cur) return;
  const previewFs = Math.min(cfg.fs, 56);
  el.stage.classList.toggle('checker', cfg.preview === 'export' && bgColor() === 'transparent');
  let node;
  if (cfg.preview === 'export') {
    const { str } = buildSvg(1);
    const wrap = document.createElement('div'); wrap.innerHTML = str; node = wrap.firstChild;
  } else {
    node = cur.svg.cloneNode(true);
    ['style', 'role', 'focusable', 'aria-hidden', 'width', 'height'].forEach(a => node.removeAttribute(a));
    node.setAttribute('viewBox', cur.vb.join(' '));
    node.setAttribute('width', (cur.vb[2] / 1000 * previewFs).toFixed(2));
    node.setAttribute('height', (cur.vb[3] / 1000 * previewFs).toFixed(2));
  }
  if (cfg.preview === 'export') {
    const g = geom(cur.vb, cfg.fs, cfg.pad);
    const k = Math.min(1, 56 / cfg.fs, 900 / g.w);
    node.setAttribute('width', (g.w * k).toFixed(2)); node.setAttribute('height', (g.h * k).toFixed(2));
  }
  el.formula.replaceChildren(node);
  refreshMeta();
}

function refreshMeta() {
  const num = doc.id ? '#' + String(library.length - library.findIndex(x => x.id === doc.id)).padStart(3, '0') : 'BORRADOR';
  el.cjName.textContent = (doc.name || '').trim() || 'Sin título';
  el.cjNum.textContent = num;
  el.cjDate.textContent = new Date().toLocaleDateString('es-ES');
  el.cjScale.textContent = cfg.scale + ':1';
  if (cur) {
    const s = effectiveScale(); const g = geom(cur.vb, cfg.fs, cfg.pad);
    const txt = `${Math.round(g.w * s)} × ${Math.round(g.h * s)} px`;
    el.cjSize.textContent = txt; el.final.textContent = 'PNG: ' + txt + (s < cfg.scale ? ` (×${s})` : '');
    const trim = cfg.preview === 'export' ? 0 : 2 * cfg.pad * s;
    el.dimW.textContent = Math.round(g.w * s - trim) + ' px';
    el.dimH.textContent = Math.round(g.h * s - trim) + ' px';
  } else { el.cjSize.textContent = '—'; el.final.textContent = '—'; }
}

function updateStatus() {
  const saved = doc.id && library.find(x => x.id === doc.id);
  const dirty = saved && (saved.tex !== doc.tex || saved.name !== doc.name || saved.tags !== doc.tags);
  const lines = doc.tex ? doc.tex.split('\n').length : 0;
  el.status.innerHTML = `${doc.tex.length} car. · ${lines} lín. · ` + (doc.id ? (dirty ? '<span class="dirty">● cambios sin archivar</span>' : 'archivado ✓') : 'borrador');
  refreshMeta();
}

/* =====================================================================
   Paleta
   ===================================================================== */
const miniCache = new Map();
async function miniSvg(tex, fs, display = false) {
  const key = tex + '|' + fs + '|' + display;
  if (miniCache.has(key)) return miniCache.get(key);
  const { svg, vb } = await texToSvg(tex, display);
  ['style', 'role', 'focusable', 'aria-hidden'].forEach(a => svg.removeAttribute(a));
  svg.setAttribute('width', (vb[2] / 1000 * fs).toFixed(2));
  svg.setAttribute('height', (vb[3] / 1000 * fs).toFixed(2));
  const html = svg.outerHTML;
  miniCache.set(key, html);
  return html;
}
const showTex = sn => sn.replace(/\\(text|operatorname)\{@@\}/, R`\$1{Aa}`).replace('@@', R`\square`).replace(/\{\}/g, R`{\square}`);

let tabToken = 0;
function buildTabs() {
  el.tabs.innerHTML = '';
  PALETTE.forEach(t => {
    const b = document.createElement('button');
    b.textContent = t.name; b.dataset.id = t.id; b.setAttribute('role', 'tab');
    b.classList.toggle('on', t.id === cfg.tab);
    b.onclick = () => { cfg.tab = t.id; saveCfg(); buildTabs(); buildSymbols(); };
    el.tabs.appendChild(b);
  });
}
async function buildSymbols() {
  const tab = PALETTE.find(t => t.id === cfg.tab) || PALETTE[0];
  const token = ++tabToken;
  el.symbols.innerHTML = '';
  const buttons = tab.items.map(sn => {
    const b = document.createElement('button');
    b.className = 'sym loading'; b.title = sn.replace('@@', '▮'); b.type = 'button';
    b.setAttribute('aria-label', sn);
    b.addEventListener('mousedown', e => e.preventDefault());   // no robar el foco del textarea
    b.onclick = () => insertSnippet(sn);
    el.symbols.appendChild(b);
    return [b, sn];
  });
  for (const [b, sn] of buttons) {
    if (token !== tabToken) return;
    try { b.innerHTML = await miniSvg(showTex(sn), sn.length > 40 ? 12 : 20); b.classList.remove('loading'); }
    catch { b.textContent = sn.slice(0, 6); b.classList.remove('loading'); }
  }
}

function insertSnippet(sn) {
  const ta = el.tex; ta.focus();
  const s = ta.selectionStart, e = ta.selectionEnd, sel = ta.value.slice(s, e);
  const idx = sn.indexOf('@@');
  const text = idx >= 0 ? sn.replace('@@', () => sel) : sn;
  const caret = idx >= 0 ? s + idx + sel.length : s + text.length;
  if (!document.execCommand('insertText', false, text)) ta.setRangeText(text, s, e, 'end');
  ta.setSelectionRange(caret, caret);
  onInput();
}

/* =====================================================================
   Biblioteca
   ===================================================================== */
function parseTags(s) { return [...new Set((s || '').split(',').map(t => t.trim().toLowerCase()).filter(Boolean))]; }

function archive(asNew) {
  if (!doc.tex.trim()) return toast('No hay nada que archivar.');
  const now = Date.now();
  const name = (doc.name || '').trim() || 'Sin título';
  const existing = !asNew && doc.id && library.find(x => x.id === doc.id);
  if (existing) {
    Object.assign(existing, { name, tags: doc.tags, tex: doc.tex, display: cfg.display, updated: now });
  } else {
    const item = { id: uid(), name, tags: doc.tags, tex: doc.tex, display: cfg.display, created: now, updated: now };
    library.unshift(item); doc.id = item.id;
  }
  doc.name = name; el.name.value = name;
  store(LS.lib, library); persistDraft();
  renderLibrary(); updateStatus();
  toast(existing ? 'Plano actualizado' : 'Plano archivado');
}

function openItem(item) {
  doc = { id: item.id, name: item.name, tags: item.tags || '', tex: item.tex };
  cfg.display = item.display !== false; saveCfg();
  syncUi(); persistDraft(); updatePreview(); renderLibrary();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function removeItem(item) {
  const i = library.findIndex(x => x.id === item.id);
  library.splice(i, 1); lastDeleted = { item, i };
  if (doc.id === item.id) { doc.id = null; persistDraft(); }
  store(LS.lib, library); renderLibrary(); updateStatus();
  toast(`«${item.name}» eliminado`, { label: 'Deshacer', fn: () => { library.splice(lastDeleted.i, 0, lastDeleted.item); store(LS.lib, library); renderLibrary(); updateStatus(); hideToast(); } });
}
function duplicateItem(item) {
  const c = Object.assign({}, item, { id: uid(), name: item.name + ' (copia)', created: Date.now(), updated: Date.now() });
  library.unshift(c); store(LS.lib, library); renderLibrary(); toast('Plano duplicado');
}
async function quickPng(item) {
  try {
    const r = await texToSvg(item.tex, item.display !== false);
    const saved = cur; cur = r;
    const s = effectiveScale(); const out = buildSvg(s); cur = saved;
    download(await svgToPngBlob(out.str, out.w, out.h), `${item.name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase()}@${s}x.png`);
    toast('PNG descargado');
  } catch (e) { toast('No se pudo exportar: ' + (e.message || e)); }
}

function renderLibrary() {
  el.count.textContent = library.length;
  const q = el.search.value.trim().toLowerCase();
  const allTags = [...new Set(library.flatMap(x => parseTags(x.tags)))].sort();
  if (activeTag && !allTags.includes(activeTag)) activeTag = '';
  el.chips.innerHTML = '';
  allTags.forEach(t => {
    const b = document.createElement('button'); b.textContent = '#' + t; b.classList.toggle('on', t === activeTag);
    b.onclick = () => { activeTag = activeTag === t ? '' : t; renderLibrary(); };
    el.chips.appendChild(b);
  });
  const items = library.filter(x => (!q || (x.name + ' ' + x.tex + ' ' + (x.tags || '')).toLowerCase().includes(q)) && (!activeTag || parseTags(x.tags).includes(activeTag)));
  el.cards.innerHTML = '';
  if (!items.length) {
    const d = document.createElement('div'); d.className = 'lib-empty';
    d.innerHTML = library.length ? 'Nada coincide con la búsqueda.' : 'Aún no hay planos archivados.<br>Escribe una fórmula y pulsa <b>Archivar</b> (Ctrl/⌘+S).';
    el.cards.appendChild(d); return;
  }
  items.forEach(item => {
    const n = library.length - library.findIndex(x => x.id === item.id);
    const c = document.createElement('div'); c.className = 'card' + (item.id === doc.id ? ' active' : '');
    c.innerHTML = `<div class="thumb" title="Abrir"></div>
      <div class="meta"><b></b><small>#${String(n).padStart(3, '0')}</small></div>
      <div class="tg"></div>
      <div class="acts"><button data-a="open">Abrir</button><button data-a="png">PNG</button><button data-a="copy">LaTeX</button><button data-a="dup">Duplicar</button><button data-a="del" class="del">Eliminar</button></div>`;
    $('b', c).textContent = item.name;
    $('.tg', c).textContent = parseTags(item.tags).map(t => '#' + t).join(' ');
    $('.thumb', c).onclick = () => openItem(item);
    c.addEventListener('click', e => {
      const a = e.target.dataset && e.target.dataset.a; if (!a) return;
      if (a === 'open') openItem(item);
      if (a === 'png') quickPng(item);
      if (a === 'copy') copyText(item.tex, 'LaTeX copiado');
      if (a === 'dup') duplicateItem(item);
      if (a === 'del') removeItem(item);
    });
    el.cards.appendChild(c);
    miniSvg(item.tex, 26, false).then(h => { $('.thumb', c).innerHTML = h; }).catch(() => { $('.thumb', c).textContent = '⚠ error de sintaxis'; });
  });
}

function exportLibrary() {
  const data = { app: 'planotex', version: 1, exported: new Date().toISOString(), formulas: library };
  download(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), `planotex-copia-${new Date().toISOString().slice(0, 10)}.json`);
}
function importLibrary(file) {
  const fr = new FileReader();
  fr.onload = () => {
    try {
      const data = JSON.parse(fr.result);
      const arr = Array.isArray(data) ? data : data.formulas;
      if (!Array.isArray(arr)) throw new Error('formato');
      let added = 0, updated = 0;
      arr.forEach(f => {
        if (!f || typeof f.tex !== 'string') return;
        const item = { id: f.id || uid(), name: String(f.name || 'Sin título'), tags: f.tags || '', tex: f.tex, display: f.display !== false, created: f.created || Date.now(), updated: f.updated || Date.now() };
        const ex = library.find(x => x.id === item.id);
        if (ex) { if (item.updated > ex.updated) { Object.assign(ex, item); updated++; } }
        else { library.push(item); added++; }
      });
      library.sort((a, b) => b.created - a.created);
      store(LS.lib, library); renderLibrary(); updateStatus();
      toast(`Importado: ${added} nuevos, ${updated} actualizados`);
    } catch { toast('El archivo no es una copia válida de PlanoTeX.'); }
  };
  fr.readAsText(file);
}

/* =====================================================================
   UI: ajustes, toasts, eventos
   ===================================================================== */
function saveCfg() { store(LS.cfg, cfg); }
let toastTimer;
function toast(msg, action) {
  el.toast.hidden = false; el.toast.textContent = msg;
  if (action) { const b = document.createElement('button'); b.textContent = action.label; b.onclick = action.fn; el.toast.appendChild(b); }
  clearTimeout(toastTimer); toastTimer = setTimeout(hideToast, action ? 6500 : 2800);
}
function hideToast() { el.toast.hidden = true; }

function setSeg(sel, val) { $$(sel + ' button').forEach(b => b.classList.toggle('on', b.dataset.val === String(val))); }
function syncUi() {
  document.documentElement.dataset.theme = cfg.theme;
  $('#theme-label').textContent = cfg.theme === 'blueprint' ? 'plano azul' : 'papel de delineante';
  el.tex.value = doc.tex; el.name.value = doc.name; el.tags.value = doc.tags;
  el.fs.value = cfg.fs; el.fsOut.textContent = cfg.fs + ' px';
  el.pad.value = cfg.pad; el.padOut.textContent = cfg.pad + ' px';
  setSeg('#seg-mode', cfg.display ? 'display' : 'inline');
  setSeg('#seg-scale', cfg.scale);
  setSeg('#seg-bg', cfg.bg);
  setSeg('#seg-preview', cfg.preview);
  $$('#ink-sw button').forEach(b => b.classList.toggle('on', b.dataset.c.toLowerCase() === cfg.ink.toLowerCase()));
  el.inkCustom.value = cfg.ink; el.bgCustom.value = cfg.bgCustom; el.bgCustom.hidden = cfg.bg !== 'custom';
  updateStatus();
}
function changed() { saveCfg(); syncUi(); if (cur) paintPreview(); }

function bind() {
  el.tex.addEventListener('input', onInput);
  el.name.addEventListener('input', () => { doc.name = el.name.value; persistDraft(); updateStatus(); });
  el.tags.addEventListener('input', () => { doc.tags = el.tags.value; persistDraft(); updateStatus(); });
  el.search.addEventListener('input', renderLibrary);

  // Tab → siguiente hueco {}
  el.tex.addEventListener('keydown', e => {
    if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      const i = el.tex.value.indexOf('{}', el.tex.selectionEnd);
      if (i >= 0) { e.preventDefault(); el.tex.setSelectionRange(i + 1, i + 1); }
    }
  });
  document.addEventListener('keydown', e => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); archive(e.shiftKey); }
    if (mod && e.key.toLowerCase() === 'e') { e.preventDefault(); exportPng(); }
  });

  $('#btn-save').onclick = () => archive(false);
  $('#btn-save-new').onclick = () => archive(true);
  $('#btn-clear').onclick = () => { doc = { id: null, name: '', tags: '', tex: '' }; syncUi(); persistDraft(); updatePreview(); renderLibrary(); el.tex.focus(); };
  $('#btn-png').onclick = exportPng;
  $('#btn-svg').onclick = exportSvg;
  $('#btn-copy-img').onclick = copyImage;
  $('#btn-copy-tex').onclick = () => copyText(doc.tex, 'LaTeX copiado');
  $('#btn-copy-link').onclick = () => copyText(shareLink(), 'Enlace copiado: contiene la fórmula');
  $('#btn-export-all').onclick = exportLibrary;
  $('#btn-import').onclick = () => $('#file-import').click();
  $('#file-import').onchange = e => { if (e.target.files[0]) importLibrary(e.target.files[0]); e.target.value = ''; };
  $('#btn-help').onclick = () => $('#help').showModal();
  $('#btn-theme').onclick = () => { cfg.theme = cfg.theme === 'blueprint' ? 'paper' : 'blueprint'; changed(); };

  $('#seg-mode').onclick = e => { const v = e.target.dataset.val; if (!v) return; cfg.display = v === 'display'; saveCfg(); syncUi(); updatePreview(); };
  $('#seg-scale').onclick = e => { const v = e.target.dataset.val; if (!v) return; cfg.scale = +v; changed(); };
  $('#seg-bg').onclick = e => { const v = e.target.dataset.val; if (!v) return; cfg.bg = v; changed(); };
  $('#seg-preview').onclick = e => { const v = e.target.dataset.val; if (!v) return; cfg.preview = v; changed(); };
  el.fs.oninput = () => { cfg.fs = +el.fs.value; el.fsOut.textContent = cfg.fs + ' px'; saveCfg(); if (cur) paintPreview(); };
  el.pad.oninput = () => { cfg.pad = +el.pad.value; el.padOut.textContent = cfg.pad + ' px'; saveCfg(); if (cur) paintPreview(); };
  $('#ink-sw').onclick = e => { const c = e.target.dataset && e.target.dataset.c; if (c) { cfg.ink = c; changed(); } };
  el.inkCustom.oninput = () => { cfg.ink = el.inkCustom.value; changed(); };
  el.bgCustom.oninput = () => { cfg.bgCustom = el.bgCustom.value; saveCfg(); if (cur) paintPreview(); };

  EXAMPLES.forEach(([n, t], i) => { const o = document.createElement('option'); o.value = i; o.textContent = n; el.examples.appendChild(o); });
  el.examples.onchange = () => {
    const i = el.examples.value; if (i === '') return;
    doc = { id: null, name: EXAMPLES[i][0], tags: 'ejemplo', tex: EXAMPLES[i][1] };
    el.examples.value = ''; syncUi(); persistDraft(); updatePreview(); renderLibrary();
  };

  window.addEventListener('hashchange', applyHash);
  window.addEventListener('storage', e => { if (e.key === LS.lib) { library = load(LS.lib, []); renderLibrary(); updateStatus(); } });
}

function applyHash() {
  const h = readHash(); if (!h) return;
  doc = { id: null, name: h.name, tags: '', tex: h.tex };
  cfg.display = !h.inline; syncUi(); persistDraft(); updatePreview();
}

/* =====================================================================
   Arranque
   ===================================================================== */
bind();
const fromHash = readHash();
if (fromHash) { doc = { id: null, name: fromHash.name, tags: '', tex: fromHash.tex }; cfg.display = !fromHash.inline; }
buildTabs(); buildSymbols(); renderLibrary(); syncUi(); updatePreview();
})();
