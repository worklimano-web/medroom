// Сайт объекта для подрядчика (TECH-OM HH DESIGN) — шаблон tools/site/template, данные объекта — site.json
// (tools/site/build_site.py из <объект>/site/site.config.json).
// Вкладки: визуализации (по одной на экран), 3D-прогулка (модель грузится при первом открытии), чертежи (листы и PDF).
import { createWalk } from './walk.js?v=202612181539';
const VER = '202612181539';                       // версия сборки: браузер не берёт старые файлы из кэша

const T = {
  ru: {
    tab_renders: 'Визуализации', tab_walk: '3D-прогулка', tab_drawings: 'Чертежи',
    f_views: 'визуализаций', f_sheets: 'листов чертежей',
    scroll: 'Листайте', in3d: 'Встать сюда в 3D', zoom: 'Во весь экран',
    load_h: '3D-<i>прогулка</i>', loading: 'Загрузка модели', mb: 'МБ',
    m_walk: 'Прогулка', m_over: 'Сверху', auto: 'Свет по присутствию', points: 'Точки', start: 'Вход',
    help_h: 'Как <i>ходить</i>', help_ok: 'Понятно',
    help: ['Тяните по экрану — осмотреться', 'W A S D или стрелки; на телефоне — джойстик слева внизу', 'Нажмите на пол — пройти туда; на план — перейти в комнату', 'Двери открываются при подходе, свет включается при входе', 'Выключатель у двери — включить или выключить свет', 'Zoom-кабинка — нажмите: подсветка двери красная — занята, зелёная — свободна'],
    booth: (i, b) => `Zoom-кабинка ${i} · ${b ? 'занята' : 'свободна'}`,
    lightOn: r => `Свет включён · ${r}`, lightOff: r => `Свет выключен · ${r}`,
    noWebgl: 'Браузер не показывает 3D (нет WebGL). Визуализации и чертежи — в соседних вкладках.', fail: 'Модель не загрузилась. Обновите страницу.',
    d_kick: 'Рабочая документация', d_h: 'Рабочие <i>чертежи</i>',
    sheets_sub: (n, d) => `Комплект из ${n} листов A3, редакция ${d}. Нажмите на лист — откроется во весь экран с увеличением.`,
    sheetOf: (i, n) => `Лист ${i} / ${n}`, pdf: 'Скачать PDF', foot: d => `редакция ${d}`
  },
  en: {
    tab_renders: 'Renders', tab_walk: '3D walk', tab_drawings: 'Drawings',
    f_views: 'renders', f_sheets: 'drawing sheets',
    scroll: 'Scroll', in3d: 'Stand here in 3D', zoom: 'Full screen',
    load_h: '3D <i>walk</i>', loading: 'Loading model', mb: 'MB',
    m_walk: 'Walk', m_over: 'Top view', auto: 'Presence lighting', points: 'Views', start: 'Entrance',
    help_h: 'How to <i>walk</i>', help_ok: 'Got it',
    help: ['Drag on the screen to look around', 'W A S D or arrows; on a phone — the joystick at bottom left', 'Tap the floor to walk there; tap the plan to jump to a room', 'Doors open as you approach, lights switch on as you enter', 'Tap the switch at a door to turn the light on or off', 'Tap a Zoom booth: the door light turns red when occupied, green when free'],
    booth: (i, b) => `Zoom booth ${i} · ${b ? 'occupied' : 'free'}`,
    lightOn: r => `Light on · ${r}`, lightOff: r => `Light off · ${r}`,
    noWebgl: 'This browser cannot show 3D (no WebGL). Renders and drawings are in the other tabs.', fail: 'The model did not load. Please reload the page.',
    d_kick: 'Working documentation', d_h: 'Working <i>drawings</i>',
    sheets_sub: (n, d) => `A set of ${n} A3 sheets, revision ${d}. Tap a sheet to open it full screen and zoom.`,
    sheetOf: (i, n) => `Sheet ${i} / ${n}`, pdf: 'Download PDF', foot: d => `revision ${d}`
  }
};
const $ = id => document.getElementById(id);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { } } };
let lang = store.get('mdr-lang') || 'ru';
let site = null, web = null, walk = null, tab = 'renders', cur = 0, pendingView = null, started3d = false;
const t = k => { const P = site && site.project && site.project[lang]; return P && P[k] !== undefined ? P[k] : T[lang][k]; };   // тексты объекта — site.json → project
const pad = n => String(n).padStart(2, '0');
const isTouch = matchMedia('(pointer: coarse)').matches;
if (isTouch) document.documentElement.classList.add('touch');
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
const ICON = {
  cube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 2.8 20 7.4v9.2l-8 4.6-8-4.6V7.4z"/><path d="M4 7.4l8 4.6 8-4.6M12 12v9.2"/></svg>',
  zoom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 4v11m0 0 4.5-4.5M12 15l-4.5-4.5M5 20h14"/></svg>'
};
function btn(cls, icon, text, small) {
  const b = el('button', cls); b.type = 'button';
  b.innerHTML = ICON[icon] || ''; b.append(el('span', '', text));
  if (small) b.append(el('small', '', small));
  return b;
}

// ------------------------------------------------------------ язык
function applyLang() {
  document.documentElement.lang = lang;
  document.title = `${t('title') || ''} — TECH-OM HH DESIGN`;
  for (const b of document.querySelectorAll('.lang button')) b.classList.toggle('on', b.dataset.lang === lang);
  for (const e of document.querySelectorAll('[data-t]')) {
    const v = t(e.dataset.t);
    if (typeof v !== 'string') continue;
    if (e.dataset.html) e.innerHTML = v; else e.textContent = v;
  }
  const hl = $('help-list'); hl.textContent = '';
  for (const s of t('help')) hl.append(el('li', '', s));
  if (site) { renderReel(); renderSheets(); renderChips(); }
  if (walk) { walk.setLabels(lang); showRoom(walk.room); }
  store.set('mdr-lang', lang);
  requestAnimationFrame(movePill);
}
for (const b of document.querySelectorAll('.lang button')) b.addEventListener('click', () => { if (lang !== b.dataset.lang) { lang = b.dataset.lang; applyLang(); } });

// ------------------------------------------------------------ вкладки
const TABS = ['renders', 'walk', 'drawings'];
function movePill() {
  const b = document.querySelector('.tabs button[aria-selected=true]'), p = document.querySelector('.pill');
  if (!b || !p) return;
  p.style.width = b.offsetWidth + 'px';
  p.style.transform = `translateX(${b.offsetLeft}px)`;
}
function setTab(name, fromHash) {
  if (!TABS.includes(name)) name = 'renders';
  const changed = name !== tab;
  tab = name;
  document.body.dataset.tab = name;
  for (const n of TABS) {
    const s = $('tab-' + n), on = n === name;
    s.hidden = !on;
    if (on && changed) { s.classList.remove('in'); void s.offsetWidth; s.classList.add('in'); }
    $('t-' + n).setAttribute('aria-selected', on);
  }
  movePill();
  if (!fromHash && location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
  if (name === 'walk') start3d();
  if (name === 'renders') $('reel').focus({ preventScroll: true });
}
for (const b of document.querySelectorAll('.tabs button')) b.addEventListener('click', () => setTab(b.dataset.tab));
addEventListener('hashchange', () => setTab(location.hash.slice(1), true));
addEventListener('resize', movePill);

// ------------------------------------------------------------ визуализации: по одной на экран
const reel = $('reel');
reel.tabIndex = -1;
let io = null;
function area(num) { const r = web && web.rooms.find(r => r.num === num); return r ? r.area : ''; }
let slides = null;          // DOM слайдов строится один раз; смена языка меняет только надписи (картинки и места не двигаются)
function renderReel() {
  if (slides) return textReel();
  slides = [];
  reel.textContent = ''; $('rail').textContent = '';
  io = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) setCur(+e.target.dataset.i);
  }, { root: reel, threshold: 0.55 });
  const V = site.views, n = V.length;
  const rented = web ? web.rooms.filter(r => r.rented) : [];
  const sum = rented.reduce((a, r) => a + parseFloat(String(r.area).replace(',', '.')), 0);
  V.forEach((v, i) => {
    const S = { v };
    const s = el('article', 'slide' + (i === 0 ? ' hero' : '')); s.dataset.i = i;
    const bg = el('img', 'bg'); bg.src = v.thumb; bg.alt = ''; bg.loading = 'lazy'; bg.decoding = 'async';
    const ph = el('div', 'ph');
    const img = S.img = el('img'); img.src = v.file; img.width = v.w; img.height = v.h; img.decoding = 'async';
    if (i < 2) img.fetchPriority = i ? 'auto' : 'high'; else img.loading = 'lazy';
    ph.append(img);
    ph.addEventListener('click', () => openLB('views', i));
    const cap = el('div', 'cap');
    S.kick = el('div', 'kick');
    if (i === 0) {
      S.h = el('h1'); S.p = el('p', 'lead');
      const facts = el('div', 'facts');
      const F = (t('facts') || []).map(f => f.v === 'area' ? (sum ? sum.toFixed(0) : '—') : String(f.v));
      S.facts = [];
      for (const b of [...F, String(n), String(site.sheets.length)]) {
        const d = el('div'), lab = el('span'); d.append(el('b', '', b), lab); facts.append(d); S.facts.push(lab);
      }
      cap.append(S.kick, S.h, S.p, facts);
      const hint = el('div', 'scrollhint'); S.hint = el('span'); hint.append(S.hint, el('i'));
      s.append(bg, ph, cap, hint);
    } else {
      S.h = el('h2'); S.p = el('p', 'lead');
      const acts = el('div', 'acts');
      if (web && web.views[v.key]) { S.b3d = btn('btn solid', 'cube', ''); S.b3d.addEventListener('click', () => open3d(v.key)); acts.append(S.b3d); }
      S.bz = btn('btn', 'zoom', ''); S.bz.addEventListener('click', () => openLB('views', i)); acts.append(S.bz);
      cap.append(S.kick, S.h, S.p, acts);
      s.append(bg, ph, cap);
    }
    reel.append(s);
    io.observe(s);
    const r = el('button'); r.type = 'button'; S.rail = el('span'); S.railBtn = r;
    r.append(S.rail, el('i'));
    r.addEventListener('click', () => go(i));
    $('rail').append(r);
    slides.push(S);
  });
  $('cnt-n').textContent = pad(n);
  textReel();
  setCur(0);
}
function textReel() {
  const n = site.views.length, m2 = lang === 'en' ? 'm²' : 'м²';
  const setT = (e, s) => { if (e) e.querySelector('span') ? e.querySelector('span').textContent = s : e.textContent = s; };
  slides.forEach((S, i) => {
    const v = S.v, name = lang === 'en' ? v.en : v.ru, ar = area(v.room);
    S.img.alt = name;
    if (i === 0) {
      S.kick.textContent = t('hero_kick');
      S.h.innerHTML = t('hero_h');
      S.p.textContent = t('hero_p');
      const L = [...(t('facts') || []).map(f => f.label), t('f_views'), t('f_sheets')];
      S.facts.forEach((e, k) => { e.textContent = L[k] || ''; });
      S.hint.textContent = t('scroll');
      S.rail.textContent = t('title');
    } else {
      S.kick.textContent = `${pad(i + 1)} / ${pad(n)} · ${name}${ar ? ` · ${ar} ${m2}` : ''}`;
      S.h.textContent = name;
      S.p.textContent = (lang === 'en' ? v.d_en : v.d_ru) || '';
      setT(S.b3d, t('in3d'));
      setT(S.bz, t('zoom'));
      S.rail.textContent = name;
    }
    S.railBtn.setAttribute('aria-label', S.rail.textContent);
  });
}
function setCur(i) {
  cur = i;
  [...reel.children].forEach((s, k) => s.classList.toggle('on', k === i));
  [...$('rail').children].forEach((b, k) => b.classList.toggle('on', k === i));
  $('cnt-i').textContent = pad(i + 1);
  $('cnt-p').style.setProperty('--p', (i + 1) / site.views.length);
}
function go(i) {
  const n = site.views.length;
  i = Math.max(0, Math.min(n - 1, i));
  reel.children[i]?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}
function open3d(key) { pendingView = key; setTab('walk'); if (walk) { walk.goView(key); pendingView = null; } }

// ------------------------------------------------------------ 3D-прогулка
const stage = $('stage');
let toastT = 0;
function toast(s) { const e = $('toast'); e.textContent = s; e.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('show'), 1800); }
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
    b.addEventListener('click', () => walk && walk.goView(v.key));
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
  try { if (on && stage.requestFullscreen) await stage.requestFullscreen(); else if (!on && document.fullscreenElement) await document.exitFullscreen(); } catch { }
});
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) stage.classList.remove('max'); });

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
  if (started3d || !web) return;
  started3d = true;
  if (!hasWebGL()) { $('loadtxt').textContent = t('noWebgl'); $('loadbar').parentElement.hidden = true; return; }
  try {
    const EST = 7.4e6;
    const model = await fetchJSON('model.json?v=' + VER, (got, total) => {
      $('loadbar').style.width = Math.min(100, got / (total || EST) * 100) + '%';
      $('loadtxt').textContent = `${t('loading')} · ${(got / 1e6).toFixed(1)} ${t('mb')}`;
    });
    walk = createWalk(stage, web, model, {
      start: site.start,
      joy: $('joy'), labels: $('labels'), mini: $('mini'),
      onRoom: showRoom,
      onMode: m => { stage.dataset.mode = m; $('m-walk').classList.toggle('on', m === 'walk'); $('m-over').classList.toggle('on', m === 'over'); showRoom(walk && walk.room); },
      onLight: (r, on, why) => { if (why === 'switch' || why === 'auto') toast((on ? t('lightOn') : t('lightOff'))(lang === 'en' ? r.en : r.name)); showRoom(walk.room); },
      onBooth: (i, b) => toast(t('booth')(i, b)),
      onInteract: () => { if (!$('help').hidden) hideHelp(); }
    });
    walk.setLabels(lang);
    window.mdrWalk = walk;
    $('load').hidden = true;
    if (pendingView) { walk.goView(pendingView); pendingView = null; }
    else if (!store.get('mdr-help')) $('help').hidden = false;
  } catch (e) {
    console.error(e);
    $('loadtxt').textContent = t('fail');
    started3d = false;
  }
}

// ------------------------------------------------------------ чертежи
function sheetTitle(s) {
  if (lang === 'en') return `${s.kind_en} ${s.code.replace((site.code || '') + '-', '')}`;
  return s.kind === 'P' ? s.name : s.title.replace(/^[A-Z]-\d\d\. /, '');
}
let sheetEls = null;
function renderSheets() {
  const n = site.sheets.length, d = site.sheets[0]?.date || '';
  $('sheets-sub').textContent = t('sheets_sub')(n, d);
  $('foot-date').textContent = `${t('title') || ''} · ${t('foot')(d)}`;
  $('d-kick') && ($('d-kick').textContent = `${t('d_kick')} · ${site.code || ''}`);
  const pdf = $('pdf');
  if (site.pdf && site.pdf.file) { pdf.href = site.pdf.file; pdf.innerHTML = ICON.dl; pdf.append(el('span', '', t('pdf')), el('small', '', `${site.pdf.mb} ${t('mb')}`)); }
  else pdf.hidden = true;
  if (!sheetEls) {
    sheetEls = [];
    const lead = $('sgrid-lead'), g = $('sgrid'); lead.textContent = ''; g.textContent = '';
    site.sheets.forEach((s, i) => {
      const b = el('button', 'sheet'); b.type = 'button';
      const paper = el('div', 'paper');
      const img = el('img'); img.src = s.thumb; img.alt = s.code; img.loading = 'lazy'; img.decoding = 'async'; img.width = 640; img.height = 452;
      paper.append(img);
      const meta = el('span', 'meta'), ti = el('span', 't');
      const row = el('div', 'row'); row.append(el('span', 'code', s.code), meta);
      b.append(paper, row, ti);
      b.addEventListener('click', () => openLB('sheets', i));
      (s.kind === 'P' ? lead : g).append(b);
      sheetEls.push({ s, meta, ti });
    });
  }
  for (const E of sheetEls) { E.meta.textContent = `${t('sheetOf')(E.s.n, n)} · ${E.s.scale}`; E.ti.textContent = sheetTitle(E.s); }
}

// ------------------------------------------------------------ просмотр с увеличением (колесо, щипок, перетаскивание)
const lb = { set: null, i: 0, s: 1, x: 0, y: 0, fit: 1, ptr: new Map(), last: null };
const LV = $('lb-view'), LI = $('lb-img');
function openLB(set, i) { lb.set = set; lb.i = i; $('lb').hidden = false; showLB(); $('lb-x').focus(); }
function closeLB() { $('lb').hidden = true; LI.removeAttribute('src'); if (tab === 'renders') reel.focus({ preventScroll: true }); }
function itemLB() { return site[lb.set][lb.i]; }
function showLB() {
  const it = itemLB(), list = site[lb.set];
  const cap = $('lb-cap'); cap.textContent = '';
  if (lb.set === 'sheets') {
    cap.append(document.createTextNode(`${it.code} — ${sheetTitle(it)}`));
    cap.append(el('small', '', `${t('sheetOf')(it.n, list.length)} · ${it.scale} · ${it.date}`));
  } else {
    cap.append(document.createTextNode(lang === 'en' ? it.en : it.ru));
    cap.append(el('small', '', `${pad(lb.i + 1)} / ${pad(list.length)}`));
  }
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
new ResizeObserver(() => { if (!$('lb').hidden && LI.complete) fitLB(); }).observe(LV);

document.addEventListener('keydown', e => {
  if (!$('lb').hidden) {
    if (e.key === 'Escape') closeLB();
    else if (e.key === 'ArrowLeft') stepLB(-1);
    else if (e.key === 'ArrowRight') stepLB(1);
    else if (e.key === '+' || e.key === '=') zoomLB(1.6);
    else if (e.key === '-') zoomLB(1 / 1.6);
    return;
  }
  if (tab !== 'renders' || !site || e.target.closest('input')) return;
  if (['ArrowDown', 'PageDown', ' ', 'ArrowRight'].includes(e.key)) { e.preventDefault(); go(cur + 1); }
  else if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
  else if (e.key === 'Home') { e.preventDefault(); go(0); }
  else if (e.key === 'End') { e.preventDefault(); go(site.views.length - 1); }
});

// ------------------------------------------------------------ старт: сразу визуализации
applyLang();
setTab(location.hash.slice(1) || 'renders', true);
(async () => {
  [site, web] = await Promise.all([fetchJSON('site.json?v=' + VER), fetchJSON('web.json?v=' + VER)]);
  applyLang();
  if (tab === 'walk') start3d();
})();
