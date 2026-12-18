// Сайт МЕДРУМ: язык, загрузка модели, точки обзора, галерея, листы, просмотр с увеличением.
import { createWalk } from './walk.js';

const T = {
  ru: {
    nav_walk: '3D-прогулка', nav_views: 'Визуализации', nav_sheets: 'Чертежи',
    h1: 'МЕДРУМ · 1-й этаж', lead: 'Перепланировка офиса под клинику — 3D-прогулка по модели, визуализации и рабочие чертежи',
    loading: 'Загрузка модели…', m_walk: 'Прогулка', m_over: 'Сверху', auto: 'Свет по присутствию',
    views_h: 'Визуализации', views_sub: 'Кабинеты, холл, лаунж, кухня и Zoom-кабинки — как будет после ремонта',
    sheets_h: 'Рабочие чертежи', help_h: 'Как ходить', help_ok: 'Понятно', points: 'Точки обзора', start: 'Вход',
    sheets_sub: (n, d) => `Комплект MDR — ${n} листов A3, редакция ${d}. Нажмите на лист, чтобы увеличить.`,
    help: ['Тяните по экрану — осмотреться', 'Клавиши W A S D или стрелки, на телефоне — джойстик слева внизу', 'Нажмите на пол — пройти туда; на план справа внизу — перейти в комнату', 'Двери открываются при подходе, свет включается при входе', 'Выключатель у двери — нажмите, чтобы включить или выключить свет'],
    tips: [['Ходить', 'W A S D, стрелки или джойстик; Shift — быстрее'], ['Осмотреться', 'тянуть мышью или пальцем'], ['Перейти', 'нажать на пол или на план в углу'], ['Двери и свет', 'двери открываются сами; свет — при входе или выключателем у двери']],
    lightOn: r => `Свет включён: ${r}`, lightOff: r => `Свет выключен: ${r}`, mb: 'МБ', sheetOf: (i, n) => `Лист ${i} из ${n}`,
    noWebgl: 'Браузер не показывает 3D (нет WebGL). Визуализации и чертежи — ниже.', fail: 'Модель не загрузилась. Обновите страницу.',
    foot: d => `Модель и чертежи — редакция ${d}`,
    pdf: 'Скачать комплект чертежей'
  },
  en: {
    nav_walk: '3D walk', nav_views: 'Renders', nav_sheets: 'Drawings',
    h1: 'MEDROOM · 1st floor', lead: 'Office refit into a clinic — 3D walk-through of the model, renders and working drawings',
    loading: 'Loading model…', m_walk: 'Walk', m_over: 'Top view', auto: 'Presence lighting',
    views_h: 'Renders', views_sub: 'Medical rooms, hall, lounge, kitchen and Zoom booths — after the refit',
    sheets_h: 'Working drawings', help_h: 'How to walk', help_ok: 'Got it', points: 'Viewpoints', start: 'Entrance',
    sheets_sub: (n, d) => `MDR set — ${n} A3 sheets, revision ${d}. Tap a sheet to zoom.`,
    help: ['Drag on the screen to look around', 'Keys W A S D or arrows; on a phone — the joystick at bottom left', 'Tap the floor to walk there; tap the plan at bottom right to jump to a room', 'Doors open as you approach, lights switch on as you enter', 'Tap the switch next to a door to turn the light on or off'],
    tips: [['Walk', 'W A S D, arrows or joystick; Shift — faster'], ['Look', 'drag with mouse or finger'], ['Jump', 'tap the floor or the plan in the corner'], ['Doors and lights', 'doors open by themselves; lights on entry or by the switch at the door']],
    lightOn: r => `Light on: ${r}`, lightOff: r => `Light off: ${r}`, mb: 'MB', sheetOf: (i, n) => `Sheet ${i} of ${n}`,
    noWebgl: 'This browser cannot show 3D (no WebGL). Renders and drawings are below.', fail: 'The model did not load. Please reload the page.',
    foot: d => `Model and drawings — revision ${d}`,
    pdf: 'Download the drawing set'
  }
};
const $ = id => document.getElementById(id);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { } } };
let lang = (window.claude?.hot?.data?.lang) || store.get('mdr-lang') || 'ru';
let site = null, web = null, walk = null;
const t = k => T[lang][k];
const isTouch = matchMedia('(pointer: coarse)').matches;
if (isTouch) document.documentElement.classList.add('touch');

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

function applyLang() {
  document.documentElement.lang = lang;
  $('lang').textContent = lang === 'ru' ? 'EN' : 'RU';
  for (const e of document.querySelectorAll('[data-t]')) { const v = t(e.dataset.t); if (typeof v === 'string') e.textContent = v; }
  const hl = $('help-list'); hl.textContent = '';
  for (const s of t('help')) hl.append(el('li', '', s));
  const tl = $('tips'); tl.textContent = '';
  for (const [a, b] of t('tips')) { const li = el('li'); li.append(el('b', '', a), document.createTextNode(b)); tl.append(li); }
  if (site) { renderViews(); renderSheets(); renderChips(); }
  if (walk) { walk.setLabels(lang); showRoom(walk.room); }
  store.set('mdr-lang', lang);
}
$('lang').addEventListener('click', () => { lang = lang === 'ru' ? 'en' : 'ru'; applyLang(); });
window.claude?.hot?.snapshot?.(() => ({ lang }));

// ------------------------------------------------------------ 3D
const stage = $('stage');
let toastT = 0;
function toast(s) {
  const e = $('toast'); e.textContent = s; e.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('show'), 1800);
}
function showRoom(r) {
  const c = $('room');
  if (!r || !walk || walk.mode !== 'walk') { c.hidden = true; return; }
  c.hidden = false; c.textContent = lang === 'en' ? r.en : r.name;
  c.append(el('span', '', `${r.area} m²`));
  c.classList.toggle('on', r.target === 1);
}
function renderChips() {
  const box = $('vchips'); box.textContent = '';
  box.append(el('b', '', t('points')));
  const st = el('button', '', t('start')); st.type = 'button';
  st.addEventListener('click', () => { walk && walk.setMode('walk'); walk && walk.goStart(); });
  box.append(st);
  for (const v of site.views) {
    if (!web || !web.views[v.key]) continue;
    const b = el('button', '', lang === 'en' ? v.en : v.ru); b.type = 'button';
    b.addEventListener('click', () => { walk && walk.goView(v.key); stage.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    box.append(b);
  }
}
function hideHelp() { $('help').hidden = true; store.set('mdr-help', '1'); }
$('help-ok').addEventListener('click', hideHelp);
$('m-walk').addEventListener('click', () => walk && walk.setMode('walk'));
$('m-over').addEventListener('click', () => walk && walk.setMode('over'));
$('auto').addEventListener('change', e => walk && walk.setAuto(e.target.checked));
$('expand').addEventListener('click', async () => {
  const on = !stage.classList.contains('max');
  stage.classList.toggle('max', on);
  document.body.style.overflow = on ? 'hidden' : '';
  try { if (on && stage.requestFullscreen) await stage.requestFullscreen(); else if (!on && document.fullscreenElement) await document.exitFullscreen(); } catch { }
});
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && stage.classList.contains('max')) { stage.classList.remove('max'); document.body.style.overflow = ''; } });

async function fetchJSON(url, onBytes) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url + ' ' + r.status);
  if (!onBytes || !r.body) return r.json();
  const total = +r.headers.get('Content-Length') || 0, rd = r.body.getReader(), parts = [];
  let got = 0;
  for (; ;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onBytes(got, total); }
  const buf = new Uint8Array(got); let o = 0; for (const p of parts) { buf.set(p, o); o += p.length; }
  return JSON.parse(new TextDecoder().decode(buf));
}
function hasWebGL() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }

async function start3d() {
  if (!hasWebGL()) { $('loadtxt').textContent = t('noWebgl'); $('loadbar').parentElement.hidden = true; return; }
  try {
    const EST = 7.2e6;
    const model = await fetchJSON('model.json', (got, total) => {
      $('loadbar').style.width = Math.min(100, got / (total || EST) * 100) + '%';
      $('loadtxt').textContent = `${t('loading')} ${(got / 1e6).toFixed(1)} ${t('mb')}`;
    });
    walk = createWalk(stage, web, model, {
      joy: $('joy'), labels: $('labels'), mini: $('mini'),
      onRoom: showRoom,
      onMode: m => { stage.dataset.mode = m; $('m-walk').classList.toggle('on', m === 'walk'); $('m-over').classList.toggle('on', m === 'over'); showRoom(walk && walk.room); },
      onLight: (r, on, why) => { if (why === 'switch' || why === 'auto') toast((on ? t('lightOn') : t('lightOff'))(lang === 'en' ? r.en : r.name)); showRoom(walk.room); },
      onInteract: () => { if (!$('help').hidden) hideHelp(); }
    });
    walk.setLabels(lang);
    window.mdrWalk = walk;
    $('load').hidden = true;
    if (!store.get('mdr-help')) $('help').hidden = false;
  } catch (e) {
    console.error(e);
    $('loadtxt').textContent = t('fail');
  }
}

// ------------------------------------------------------------ визуализации и листы
function renderViews() {
  const g = $('vgrid'); g.textContent = '';
  site.views.forEach((v, i) => {
    const b = el('button', 'card'); b.type = 'button';
    const img = el('img'); img.src = v.thumb; img.alt = lang === 'en' ? v.en : v.ru; img.loading = 'lazy'; img.width = 640; img.height = 400;
    b.append(img, el('span', 't', lang === 'en' ? v.en : v.ru));
    b.addEventListener('click', () => openLB('views', i));
    g.append(b);
  });
}
function sheetTitle(s) {
  if (lang === 'en') return `${s.kind_en} ${s.code.replace('MDR-', '')}`;
  return s.title.replace(/^[A-Z]-\d\d\. /, '');
}
function renderSheets() {
  const n = site.sheets.length, d = site.sheets[0]?.date || '';
  $('sheets-sub').textContent = t('sheets_sub')(n, d);
  $('foot-date').textContent = t('foot')(d);
  const pdf = $('pdf');
  if (site.pdf && site.pdf.file) { pdf.href = site.pdf.file; pdf.textContent = t('pdf'); pdf.append(el('span', '', `PDF · ${site.pdf.mb} ${t('mb')}`)); }
  else pdf.hidden = true;
  const lead = $('sgrid-lead'), g = $('sgrid'); lead.textContent = ''; g.textContent = '';
  site.sheets.forEach((s, i) => {
    const b = el('button', 'card sheet'); b.type = 'button';
    const img = el('img'); img.src = s.thumb; img.alt = s.code; img.loading = 'lazy'; img.width = 640; img.height = 452;
    const meta = el('span', 'meta', `${t('sheetOf')(s.n, n)} · ${s.scale}`);
    b.append(img, el('span', 'code', s.code), el('span', 't', lang === 'en' ? sheetTitle(s) : (s.kind === 'P' ? s.name : sheetTitle(s))), meta);
    b.addEventListener('click', () => openLB('sheets', i));
    (s.kind === 'P' ? lead : g).append(b);
  });
}

// ------------------------------------------------------------ просмотр с увеличением (колесо, щипок, перетаскивание)
const lb = { set: null, i: 0, s: 1, x: 0, y: 0, fit: 1, ptr: new Map(), last: null };
const LV = $('lb-view'), LI = $('lb-img');
function openLB(set, i) { lb.set = set; lb.i = i; $('lb').hidden = false; document.body.style.overflow = 'hidden'; showLB(); $('lb-x').focus(); }
function closeLB() { $('lb').hidden = true; document.body.style.overflow = stage.classList.contains('max') ? 'hidden' : ''; LI.removeAttribute('src'); }
function itemLB() { return site[lb.set][lb.i]; }
function showLB() {
  const it = itemLB(), list = site[lb.set];
  const cap = $('lb-cap'); cap.textContent = '';
  if (lb.set === 'sheets') {
    cap.append(document.createTextNode(`${it.code} — ${lang === 'en' ? sheetTitle(it) : (it.kind === 'P' ? it.name : sheetTitle(it))}`));
    cap.append(el('small', '', `${t('sheetOf')(it.n, list.length)} · ${it.scale} · ${it.date}`));
  } else cap.textContent = lang === 'en' ? it.en : it.ru;
  LI.style.opacity = 0;
  LI.onload = () => { fitLB(); LI.style.opacity = 1; };
  LI.src = it.file;
  LI.alt = it.code || it.ru;
}
function fitLB() {
  const it = itemLB(), w = LV.clientWidth, h = LV.clientHeight;
  lb.fit = Math.min(w / it.w, h / it.h);
  lb.s = lb.fit; lb.x = (w - it.w * lb.s) / 2; lb.y = (h - it.h * lb.s) / 2;
  LI.width = it.w; LI.height = it.h;
  drawLB();
}
function drawLB() { LI.style.transform = `translate(${lb.x}px,${lb.y}px) scale(${lb.s})`; }
function zoomLB(k, cx, cy) {
  const r = LV.getBoundingClientRect();
  cx = cx == null ? r.width / 2 : cx - r.left; cy = cy == null ? r.height / 2 : cy - r.top;
  const s = Math.max(lb.fit, Math.min(lb.fit * 8, lb.s * k)), f = s / lb.s;
  lb.x = cx - (cx - lb.x) * f; lb.y = cy - (cy - lb.y) * f; lb.s = s;
  drawLB();
}
function stepLB(d) { const n = site[lb.set].length; lb.i = (lb.i + d + n) % n; showLB(); }
$('lb-x').addEventListener('click', closeLB);
$('lb-in').addEventListener('click', () => zoomLB(1.6));
$('lb-out').addEventListener('click', () => zoomLB(1 / 1.6));
$('lb-prev').addEventListener('click', () => stepLB(-1));
$('lb-next').addEventListener('click', () => stepLB(1));
LV.addEventListener('wheel', e => { e.preventDefault(); zoomLB(Math.exp(-e.deltaY * 0.0018), e.clientX, e.clientY); }, { passive: false });
LV.addEventListener('dblclick', e => { if (e.target.closest('button')) return; lb.s > lb.fit * 1.05 ? fitLB() : zoomLB(3, e.clientX, e.clientY); });
LV.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; LV.setPointerCapture(e.pointerId); lb.ptr.set(e.pointerId, [e.clientX, e.clientY]); lb.last = null; });
LV.addEventListener('pointermove', e => {
  if (!lb.ptr.has(e.pointerId)) return;
  const prev = lb.ptr.get(e.pointerId);
  lb.ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (lb.ptr.size === 1) { lb.x += e.clientX - prev[0]; lb.y += e.clientY - prev[1]; drawLB(); }
  else if (lb.ptr.size === 2) {
    const [a, b] = [...lb.ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (lb.last) zoomLB(d / lb.last, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    lb.last = d;
  }
});
const lbUp = e => { lb.ptr.delete(e.pointerId); if (lb.ptr.size < 2) lb.last = null; };
LV.addEventListener('pointerup', lbUp); LV.addEventListener('pointercancel', lbUp);
document.addEventListener('keydown', e => {
  if ($('lb').hidden) { if (e.key === 'Escape' && stage.classList.contains('max')) $('expand').click(); return; }
  if (e.key === 'Escape') closeLB();
  else if (e.key === 'ArrowLeft') stepLB(-1);
  else if (e.key === 'ArrowRight') stepLB(1);
  else if (e.key === '+' || e.key === '=') zoomLB(1.6);
  else if (e.key === '-') zoomLB(1 / 1.6);
});
new ResizeObserver(() => { if (!$('lb').hidden && LI.complete) fitLB(); }).observe(LV);

// ------------------------------------------------------------ старт
applyLang();
(async () => {
  [site, web] = await Promise.all([fetchJSON('site.json'), fetchJSON('web.json')]);
  applyLang();
  start3d();
})();
