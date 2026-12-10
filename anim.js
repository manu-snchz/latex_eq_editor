/* Latex equation editor — animación de la ecuación al estilo Manim y exportación a vídeo.
   Cada glifo del SVG de MathJax se pasa a un Path2D con su posición real; en «Escribir»
   primero se dibuja su contorno y luego se rellena (como Write / DrawBorderThenFill de Manim).
   Se pinta en un canvas y se graba con MediaRecorder: sin librerías y con muy poco consumo. */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const lee = () => window.__lee;
const dlg = $('#dlg-anim'), cv = $('#anim-canvas'), ctx = cv.getContext('2d');
const status = $('#an-status');
const THEMES = { dark: { bg: '#0f1117', ink: '#f4f1ea' }, light: { bg: '#ffffff', ink: '#16181d' } };
const LEAD = 0.3, HOLD = 1.4;          // segundos en blanco al principio y quietos al final
let scene = null, raf = 0, recording = null;

const opts = () => ({ style: $('#an-style').value, dur: +$('#an-dur').value, theme: $('#an-theme').value, res: +$('#an-res').value, fps: +$('#an-fps').value });
const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
const smooth = x => { x = clamp01(x); return x * x * x * (x * (6 * x - 15) + 10); };

function theme(o) {
  if (o.theme !== 'result') return THEMES[o.theme];
  const L = lee(), bg = L.bgColor();
  return { ink: L.cfg.ink, bg: bg === 'transparent' ? (L.isLight(L.cfg.ink) ? '#0f1117' : '#ffffff') : bg };
}

/* SVG de MathJax → lista de trazos con su matriz real (en unidades del viewBox) */
function buildScene(o) {
  const cur = lee().getCur();
  if (!cur) return null;
  const th = theme(o), vb = cur.vb;
  const svg = cur.svg.cloneNode(true);
  svg.setAttribute('viewBox', vb.join(' '));
  svg.setAttribute('width', vb[2] / 1000 * 40); svg.setAttribute('height', vb[3] / 1000 * 40);
  svg.style.color = th.ink;
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none;z-index:-1';
  host.append(svg); document.body.append(host);
  const toRoot = svg.getScreenCTM().inverse();
  const items = [];
  svg.querySelectorAll('use, path, rect, line').forEach(el => {
    if (el.closest('defs')) return;
    const tag = el.tagName.toLowerCase(), cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return;
    let m = toRoot.multiply(el.getScreenCTM());
    let p0 = new Path2D(), len = 0, kind = 'fill';
    if (tag === 'use' || tag === 'path') {
      let src = el;
      if (tag === 'use') {
        const id = (el.getAttribute('href') || el.getAttribute('xlink:href') || '').slice(1);
        src = svg.querySelector(`[id="${CSS.escape(id)}"]`);
        const x = +el.getAttribute('x') || 0, y = +el.getAttribute('y') || 0;
        if (x || y) m = m.translate(x, y);
      }
      const d = src && src.getAttribute('d');
      if (!d || !d.trim()) return;
      p0 = new Path2D(d);
      try { len = src.getTotalLength(); } catch { len = 3000; }
    } else if (tag === 'rect') {
      const x = +el.getAttribute('x') || 0, y = +el.getAttribute('y') || 0, w = +el.getAttribute('width') || 0, h = +el.getAttribute('height') || 0;
      if (w <= 0 || h <= 0) return;
      if (el.hasAttribute('data-frame') || cs.fill === 'none') kind = 'stroke';
      p0.rect(x, y, w, h); len = 2 * (w + h);
    } else {
      const x1 = +el.getAttribute('x1') || 0, y1 = +el.getAttribute('y1') || 0, x2 = +el.getAttribute('x2') || 0, y2 = +el.getAttribute('y2') || 0;
      p0.moveTo(x1, y1); p0.lineTo(x2, y2); len = Math.hypot(x2 - x1, y2 - y1); kind = 'stroke';
    }
    const s = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1;
    const path = new Path2D(); path.addPath(p0, new DOMMatrix([m.a, m.b, m.c, m.d, m.e, m.f]));
    const r = el.getBoundingClientRect();
    items.push({
      path, kind, len: Math.max(1, len * s),
      color: kind === 'fill' ? cs.fill : cs.stroke,
      sw: kind === 'stroke' ? (parseFloat(cs.strokeWidth) || 40) * s : 0,
      x: r.left + r.width * .25, y: r.top,
    });
  });
  host.remove();
  items.sort((a, b) => (a.x - b.x) || (a.y - b.y));   // de izquierda a derecha, como se lee
  return { items, vb, th, o };
}

function setSize(o) { const W = o.res === 1080 ? 1920 : 1280, H = o.res === 1080 ? 1080 : 720; if (cv.width !== W) { cv.width = W; cv.height = H; } }

/* dibuja el fotograma del instante t (segundos desde que empieza a escribir) */
function render(t) {
  const { items, vb, th, o } = scene, W = cv.width, H = cv.height;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.setLineDash([]);
  ctx.fillStyle = th.bg; ctx.fillRect(0, 0, W, H);
  const sc = Math.min(W * .84 / vb[2], H * .76 / vb[3], H * .15 / 1000);   // 1 em ≤ 15 % del alto
  const ox = (W - vb[2] * sc) / 2 - vb[0] * sc, oy = (H - vb[3] * sc) / 2 - vb[1] * sc;
  ctx.setTransform(sc, 0, 0, sc, ox, oy);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const n = items.length, T = o.dur;
  const lag = o.style === 'write' ? Math.min(4 / (n + 1), .2) : Math.min(.12, 1.2 / n);
  const d = T / (1 + (n - 1) * lag);
  const thin = (2.4 * H / 1080) / sc;             // grosor del contorno: ~2,4 px a 1080p
  items.forEach((it, i) => {
    const p = clamp01((t - i * lag * d) / d);
    if (p <= 0) return;
    if (o.style === 'fade') {
      const e = smooth(p);
      ctx.save(); ctx.globalAlpha = e; ctx.translate(0, (1 - e) * 260);
      if (it.kind === 'fill') { ctx.fillStyle = it.color; ctx.fill(it.path); }
      else { ctx.strokeStyle = it.color; ctx.lineWidth = it.sw; ctx.stroke(it.path); }
      ctx.restore(); return;
    }
    if (it.kind === 'stroke') {                     // líneas de tablas: se trazan sin más
      const a = smooth(p);
      ctx.globalAlpha = 1; ctx.strokeStyle = it.color; ctx.lineWidth = it.sw;
      ctx.setLineDash([a * it.len, it.len + 1]); ctx.stroke(it.path); ctx.setLineDash([]);
      return;
    }
    const draw = smooth(p * 2), fill = smooth(p * 2 - 1);   // 1.ª mitad: contorno · 2.ª: relleno
    if (fill < 1) {
      ctx.globalAlpha = 1 - fill; ctx.strokeStyle = it.color; ctx.lineWidth = thin;
      ctx.setLineDash([draw * it.len, it.len + 1]); ctx.stroke(it.path); ctx.setLineDash([]);
    }
    if (fill > 0) { ctx.globalAlpha = fill; ctx.fillStyle = it.color; ctx.fill(it.path); }
  });
  ctx.globalAlpha = 1;
}

const total = () => LEAD + scene.o.dur + HOLD;
function play(onDone) {
  cancelAnimationFrame(raf);
  const t0 = performance.now();
  const step = now => {
    const t = (now - t0) / 1000;
    render(t - LEAD);
    if (t < total()) raf = requestAnimationFrame(step);
    else { render(scene.o.dur + 1); onDone && onDone(); }
  };
  render(-1);
  raf = requestAnimationFrame(step);
}

function refresh(autoplay = true) {
  const o = opts(); setSize(o);
  scene = buildScene(o);
  if (!scene) { status.textContent = 'Escribe una ecuación primero.'; return; }
  status.textContent = `${scene.items.length} trazos · ${(total()).toFixed(1).replace('.', ',')} s de vídeo`;
  autoplay ? play() : render(scene.o.dur + 1);
}

function pickMime() {
  const c = ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  return c.find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
}

function exportVideo() {
  if (recording) return;
  if (!window.MediaRecorder || !cv.captureStream) return lee().toast('Este navegador no puede grabar vídeo. Prueba con Chrome, Edge, Firefox o Safari actualizados.');
  refresh(false);
  if (!scene) return;
  const mime = pickMime(), ext = mime.includes('mp4') ? 'mp4' : 'webm';
  const stream = cv.captureStream(scene.o.fps);
  const rec = new MediaRecorder(stream, { mimeType: mime || undefined, videoBitsPerSecond: scene.o.res === 1080 ? 12e6 : 6e6 });
  const chunks = []; recording = rec;
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  rec.onstop = () => {
    stream.getTracks().forEach(t => t.stop());
    const ok = recording === rec && !rec._cancel; recording = null; setBusy(false);
    if (!ok) { status.textContent = 'Grabación cancelada.'; return; }
    lee().download(new Blob(chunks, { type: mime || 'video/webm' }), `${lee().fileBase()}.${ext}`);
    status.textContent = `Vídeo ${ext.toUpperCase()} descargado.`;
  };
  setBusy(true);
  status.textContent = 'Grabando… no cambies de pestaña hasta que termine.';
  render(-1);
  rec.start();
  setTimeout(() => play(() => setTimeout(() => rec.state !== 'inactive' && rec.stop(), 120)), 120);
}
function setBusy(b) { $('#an-export').disabled = b; $('#an-play').disabled = b; dlg.querySelectorAll('select').forEach(s => s.disabled = b); }

$('#btn-anim').addEventListener('click', () => {
  if (!lee().getCur()) return lee().toast('Escribe una ecuación primero.');
  dlg.showModal(); refresh();
});
$('#an-play').addEventListener('click', () => scene ? play() : refresh());
$('#an-export').addEventListener('click', exportVideo);
dlg.querySelectorAll('select').forEach(s => s.addEventListener('change', () => refresh()));
dlg.addEventListener('click', e => { if (e.target === dlg && !recording) dlg.close(); });
dlg.addEventListener('close', () => {
  cancelAnimationFrame(raf);
  if (recording) { recording._cancel = true; recording.stop(); }
});
dlg.addEventListener('cancel', e => { if (recording) e.preventDefault(); });
})();
