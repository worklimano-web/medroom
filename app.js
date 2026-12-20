// Сайт объекта для подрядчика (TECH-OM HH DESIGN) — шаблон tools/site/template, данные объекта — site.json
// (tools/site/build_site.py из <объект>/site/site.config.json).
// Вкладки: визуализации (галерея крупных карточек; нажатие — вид плавно раскрывается во весь экран, меню сверху остаётся),
// 3D-прогулка (модель грузится при первом открытии), чертежи (листы и PDF).
// Надписи — сразу на двух языках в одной ячейке (видна одна): смена языка ничего не сдвигает и не обрезает.
// Приложение: manifest.webmanifest + sw.js — «Установить» (Android, ПК) или «На экран „Домой“» (iPhone): открывается без адресной строки.
import { createWalk } from './walk.js?v=202612201901';
const VER = '202612201901';                       // версия сборки: браузер не берёт старые файлы из кэша

const T = {
  ru: {
    tab_renders: 'Визуализации', tab_walk: '3D-прогулка', tab_drawings: 'Чертежи',
    f_views: 'визуализаций', f_sheets: 'листов чертежей', m2: 'м²',
    in3d: 'Встать сюда в 3D', open: 'Открыть во весь экран',
    close: 'Закрыть', prev: 'Предыдущий', next: 'Следующий', zin: 'Увеличить', zout: 'Уменьшить',
    load_h: '3D-<i>прогулка</i>', loading: 'Загрузка модели', mb: 'МБ',
    m_walk: 'Прогулка', m_over: 'Сверху', auto: 'Свет по присутствию', auto_hint: 'включается, когда входите в комнату',
    points: 'Точки обзора', points_hint: 'встать, как на визуализации', points_swipe: 'листайте вбок →', start: 'Вход',
    help_h: 'Как <i>ходить</i>', help_ok: 'Понятно', help_btn: 'Как ходить', light_on: 'свет включён', light_off: 'свет выключен',
    help_pc: ['Осмотреться: зажмите мышь или тачпад и тяните в любую сторону', 'Приблизить и отдалить: колесо мыши, щипок или два пальца вверх-вниз на тачпаде, клавиши + −', 'Идти: ↑ ↓ или W S. Повернуть: ← → или Q E (или два пальца вбок на тачпаде). Шаг вбок: A D. Быстрее — с Shift', 'Нажмите на пол — пройти туда; на план справа внизу — перейти в комнату', 'Точки обзора внизу — встать в точку, откуда снята визуализация', 'Двери открываются сами при подходе. Лампочка у названия комнаты — горит ли там свет', 'Свет по присутствию — включается, когда входите; выключатель у двери — вручную', 'Zoom-кабинка — нажмите: подсветка двери красная — занята, зелёная — свободна'],
    help_touch: ['Осмотреться — ведите пальцем по экрану в любую сторону', 'Приблизить и отдалить — разведите или сведите два пальца', 'Идти — джойстик слева внизу', 'Нажмите на пол — пройти туда; на план справа внизу — перейти в комнату', 'Точки обзора внизу (лента листается вбок) — встать в точку, откуда снята визуализация', 'Двери открываются сами при подходе. Лампочка у названия комнаты — горит ли там свет', 'Свет по присутствию (лампочка внизу справа) — включается, когда входите; выключатель у двери — вручную', 'Zoom-кабинка — нажмите: подсветка двери красная — занята, зелёная — свободна'],
    booth: (i, b) => `Zoom-кабинка ${i} · ${b ? 'занята' : 'свободна'}`,
    lightOn: r => `Свет включён · ${r}`, lightOff: r => `Свет выключен · ${r}`,
    noWebgl: 'Браузер не показывает 3D (нет WebGL). Визуализации и чертежи — в соседних вкладках.', fail: 'Модель не загрузилась. Обновите страницу.',
    d_kick: 'Рабочая документация', d_h: 'Рабочие <i>чертежи</i>',
    sheets_sub: (n, d) => `${n} листов A3 · редакция ${d}`, dl_sheet: 'Скачать лист',
    sheetOf: (i, n) => `Лист ${i} / ${n}`, pdf: 'Скачать PDF', foot: d => `редакция ${d}`, gfoot: n => `${n} визуализаций`,
    install: 'Установить', fs: 'Во весь экран', fsx: 'Выйти из полноэкранного режима',
    ios_h: 'Как <i>приложение</i>', ok: 'Понятно',
    ios: ['Нажмите «Поделиться» в Safari (квадрат со стрелкой)', 'Выберите «На экран „Домой“»', 'Откройте значок — сайт откроется как приложение, без адресной строки']
  },
  en: {
    tab_renders: 'Renders', tab_walk: '3D walk', tab_drawings: 'Drawings',
    f_views: 'renders', f_sheets: 'drawing sheets', m2: 'm²',
    in3d: 'Stand here in 3D', open: 'Open full screen',
    close: 'Close', prev: 'Previous', next: 'Next', zin: 'Zoom in', zout: 'Zoom out',
    load_h: '3D <i>walk</i>', loading: 'Loading model', mb: 'MB',
    m_walk: 'Walk', m_over: 'Top view', auto: 'Presence lighting', auto_hint: 'turns on as you enter a room',
    points: 'Viewpoints', points_hint: 'stand where a render was taken', points_swipe: 'swipe sideways →', start: 'Entrance',
    help_h: 'How to <i>walk</i>', help_ok: 'Got it', help_btn: 'How to walk', light_on: 'light on', light_off: 'light off',
    help_pc: ['Look around: hold the mouse or touchpad and drag in any direction', 'Zoom in and out: mouse wheel, pinch or two fingers up-down on a touchpad, + − keys', 'Walk: ↑ ↓ or W S. Turn: ← → or Q E (or two fingers sideways on a touchpad). Step aside: A D. Hold Shift to go faster', 'Click the floor to walk there; click the plan at bottom right to jump to a room', 'Viewpoints at the bottom — stand where a render was taken', 'Doors open by themselves as you approach. The bulb by the room name shows whether the light is on', 'Presence lighting turns the light on as you enter; the switch at a door works manually', 'Click a Zoom booth: the door light turns red when occupied, green when free'],
    help_touch: ['Look around — slide a finger in any direction', 'Zoom in and out — spread or pinch two fingers', 'Walk — the joystick at bottom left', 'Tap the floor to walk there; tap the plan at bottom right to jump to a room', 'Viewpoints at the bottom (the strip scrolls sideways) — stand where a render was taken', 'Doors open by themselves as you approach. The bulb by the room name shows whether the light is on', 'Presence lighting (the bulb at bottom right) turns the light on as you enter; the switch at a door works manually', 'Tap a Zoom booth: the door light turns red when occupied, green when free'],
    booth: (i, b) => `Zoom booth ${i} · ${b ? 'occupied' : 'free'}`,
    lightOn: r => `Light on · ${r}`, lightOff: r => `Light off · ${r}`,
    noWebgl: 'This browser cannot show 3D (no WebGL). Renders and drawings are in the other tabs.', fail: 'The model did not load. Please reload the page.',
    d_kick: 'Working documentation', d_h: 'Working <i>drawings</i>',
    sheets_sub: (n, d) => `${n} A3 sheets · revision ${d}`, dl_sheet: 'Download sheet',
    sheetOf: (i, n) => `Sheet ${i} / ${n}`, pdf: 'Download PDF', foot: d => `revision ${d}`, gfoot: n => `${n} renders`,
    install: 'Install app', fs: 'Full screen', fsx: 'Exit full screen',
    ios_h: 'As an <i>app</i>', ok: 'Got it',
    ios: ['Tap Share in Safari (the square with an arrow)', 'Choose “Add to Home Screen”', 'Open the icon — the site opens as an app, without the address bar']
  }
};
const LANGS = ['ru', 'en'];
const $ = id => document.getElementById(id);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { } } };
let lang = store.get('mdr-lang') || 'ru';
let site = null, web = null, walk = null, tab = 'renders', pendingView = null, started3d = false;
const tl = (L, k) => { const P = site && site.project && site.project[L]; return P && P[k] !== undefined ? P[k] : T[L][k]; };   // тексты объекта — site.json → project
const t = k => tl(lang, k);
const pad = n => String(n).padStart(2, '0');
const isTouch = matchMedia('(pointer: coarse)').matches;
if (isTouch) document.documentElement.classList.add('touch');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
// надпись на двух языках в одной ячейке: видна одна, место — по более длинной
function dual(host, ru, en, html) {
  const d = el('span', 'dual');
  for (const [L, s] of [['ru', ru], ['en', en]]) {
    const x = el('span'); x.dataset.l = L; x.lang = L;
    if (html) x.innerHTML = s ?? ''; else x.textContent = s ?? '';
    d.append(x);
  }
  host.textContent = ''; host.append(d);
  return d;
}
const fmtA = (a, L) => L === 'en' ? String(a).replace(',', '.') : String(a).replace('.', ',');
const ICON = {
  zoom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 4v11m0 0 4.5-4.5M12 15l-4.5-4.5M5 20h14"/></svg>',
  bulb: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/><path d="M9.5 18.5h5M10.5 21h3" fill="none"/></svg>'
};

// ------------------------------------------------------------ язык
function applyLang() {
  document.documentElement.lang = lang;
  document.title = `${t('title') || document.title.split(' — ')[0]} — TECH-OM HH DESIGN`;
  for (const b of document.querySelectorAll('.lang button')) b.classList.toggle('on', b.dataset.lang === lang);
  for (const e of document.querySelectorAll('[data-t]')) {
    const ru = tl('ru', e.dataset.t), en = tl('en', e.dataset.t);
    if (typeof ru !== 'string' || typeof en !== 'string') continue;
    if (e.dataset.done === ru + '|' + en) continue;
    dual(e, ru, en, e.dataset.html); e.dataset.done = ru + '|' + en;
  }
  const hl = $('help-list'); hl.textContent = '';
  for (const s of t(isTouch ? 'help_touch' : 'help_pc')) hl.append(el('li', '', s));
  const al = $('apphint-list'); al.textContent = '';
  for (const s of t('ios')) al.append(el('li', '', s));
  for (const [id, k] of [['lb-x', 'close'], ['lb-prev', 'prev'], ['lb-next', 'next'], ['lb-in', 'zin'], ['lb-out', 'zout'], ['install', 'install']]) $(id).setAttribute('aria-label', t(k));
  fsLabel();
  if (site) { buildGallery(); buildSheets(); renderChips(); }
  if (lb.open) LI.alt = altLB();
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
  if (lb.open) closeLB(changed);                // нажали вкладку при открытом просмотре — назад к галерее
  if (!changed && !fromHash) return;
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
  if (name !== 'walk') requestAnimationFrame(layoutGallery);
}
for (const b of document.querySelectorAll('.tabs button')) b.addEventListener('click', () => {
  if (lb.open && b.dataset.tab === tab) return userClose();
  setTab(b.dataset.tab);
});
addEventListener('hashchange', () => setTab(location.hash.slice(1), true));
addEventListener('resize', movePill);
document.fonts && document.fonts.ready.then(() => { movePill(); layoutGallery(); });

// ------------------------------------------------------------ визуализации: галерея крупных карточек
function area(num) { const r = web && web.rooms.find(r => r.num === num); return r ? r.area : ''; }
// «Холл · 99,18 м²» — у вида в помещении с другим названием (кухня, лаунж) площадь подписана помещением
function roomLine(v, L) {
  const r = web && web.rooms.find(r => r.num === v.room); if (!r) return '';
  const rn = L === 'en' ? r.en : r.name, vn = L === 'en' ? v.en : v.ru, m2 = L === 'en' ? 'm²' : 'м²';
  return `${vn.toLowerCase().includes(rn.toLowerCase()) ? '' : rn + ' · '}${fmtA(r.area, L)} ${m2}`;
}
let cards = null;
function buildGallery() {
  if (cards || !site) return;
  cards = [];
  const V = site.views, n = V.length;
  const rented = web ? web.rooms.filter(r => r.rented) : [];
  const sum = rented.reduce((a, r) => a + parseFloat(String(r.area).replace(',', '.')), 0);
  // цифры справа от названия
  const F = $('gfacts'); F.textContent = '';
  const fr = tl('ru', 'facts') || [], fe = tl('en', 'facts') || [];
  const facts = fr.map((f, k) => [f.v === 'area' ? (sum ? sum.toFixed(0) : '—') : String(f.v), f.label, (fe[k] || f).label]);
  facts.push([String(n), T.ru.f_views, T.en.f_views], [String(site.sheets.length), T.ru.f_sheets, T.en.f_sheets]);
  for (const [v, ru, en] of facts) { const d = el('div'), s = el('span'); dual(s, ru, en); d.append(el('b', '', v), s); F.append(d); }
  // плашки: картинка, номер, название и площадь — поверх картинки
  const g = $('ggrid'); g.textContent = '';
  V.forEach((v, i) => {
    const b = el('button', 'card'); b.type = 'button';
    const ph = el('div', 'ph');
    const img = el('img'); img.src = v.file; img.width = v.w; img.height = v.h; img.alt = ''; img.decoding = 'async';
    if (i < 4) img.fetchPriority = i ? 'auto' : 'high';
    const zm = el('span', 'zm'); zm.innerHTML = ICON.zoom;
    const ov = el('div', 'ov'), name = el('span', 'name'), ar = el('span', 'ar');
    dual(name, v.ru, v.en); dual(ar, roomLine(v, 'ru'), roomLine(v, 'en'));
    ov.append(name, ar);
    ph.append(img, el('span', 'num', pad(i + 1)), zm, ov);
    b.append(ph);
    b.addEventListener('click', () => openLB('views', i));
    g.append(b);
    cards.push({ b, ph, img });
  });
  layoutGallery();
}
// размер плашек: все на одном экране, как можно крупнее (перебор числа колонок); телефон стоя — визуализации по 3 в ряд,
// плашка вытягивается по высоте экрана (кадр обрезается по центру, Олег 19.12)
function fitGrid(g, n, ar, capH, phone3) {
  if (!n || g.closest('[hidden]')) return;
  const W = g.clientWidth, H = g.clientHeight;
  if (W < 50 || H < 50) return;
  const gap = W < 600 ? 6 : W < 1100 ? 12 : 16;
  let c = 0, w = 0, h = 0;
  if (phone3 && W < 600 && H > W) {
    c = 3; const r = Math.ceil(n / c);
    w = (W - gap * (c - 1)) / c;
    const hf = (H - gap * (r - 1)) / r - capH;
    if (hf >= w / ar) h = Math.min(w * 1.45, hf); else c = 0;
  }
  if (!c) {
    let best = null;
    for (let k = 1; k <= n; k++) {
      const r = Math.ceil(n / k), ww = Math.min((W - gap * (k - 1)) / k, ((H - gap * (r - 1)) / r - capH) * ar);
      if (!best || ww > best.w + 0.5) best = { c: k, w: ww };
    }
    c = best.c; w = best.w; h = w / ar;
  }
  g.style.gap = gap + 'px';
  g.style.gridTemplateColumns = `repeat(${c}, ${Math.floor(w)}px)`;
  g.style.setProperty('--ch', Math.floor(h) + 'px');
  g.style.setProperty('--caph', capH + 'px');
}
const sheetCap = () => innerWidth < 600 ? 58 : 54;
function layoutGallery() {
  if (cards && site) fitGrid($('ggrid'), cards.length, site.views[0].w / site.views[0].h, 0, true);
  if (sheetEls && site) fitGrid($('sgrid'), sheetEls.length, site.sheets[0].w / site.sheets[0].h, sheetCap(), false);
}
new ResizeObserver(layoutGallery).observe($('ggrid'));
new ResizeObserver(layoutGallery).observe($('sgrid'));
function open3d(key) { pendingView = key; if (lb.open) closeLB(true); setTab('walk'); if (walk) { walk.goView(key); pendingView = null; } }

// ------------------------------------------------------------ 3D-прогулка
const stage = $('stage');
let toastT = 0;
function toast(s) { const e = $('toast'); e.textContent = s; e.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('show'), 1800); }
function showRoom(r) {
  const c = $('room');
  if (!r || !walk || walk.mode !== 'walk') { c.hidden = true; return; }
  c.hidden = false; c.innerHTML = ICON.bulb;
  c.append(lang === 'en' ? r.en : r.name, el('span', '', `${fmtA(r.area, lang)} ${t('m2')}`));
  c.classList.toggle('on', r.target === 1);
  c.title = t(r.target === 1 ? 'light_on' : 'light_off');
}
function renderChips() {                                   // точки обзора: плашки одного размера, длинное — в две строки
  const box = $('vchips'); box.textContent = '';
  const add = (ru, en, cls, fn) => {
    const b = el('button', cls); b.type = 'button'; dual(b, ru, en);
    b.addEventListener('click', () => { fn(); $('vpanel').classList.remove('open'); $('vtoggle').setAttribute('aria-expanded', 'false'); });
    box.append(b);
  };
  add(T.ru.start, T.en.start, 'start', () => { walk && walk.setMode('walk'); walk && walk.goStart(); });
  for (const v of site.views) if (web && web.views[v.key]) add(v.ru, v.en, '', () => walk && walk.goView(v.key));
}
$('vtoggle').addEventListener('click', () => { const o = $('vpanel').classList.toggle('open'); $('vtoggle').setAttribute('aria-expanded', o); });
new ResizeObserver(() => stage.style.setProperty('--dockh', $('dock').offsetHeight + 'px')).observe($('dock'));
$('helpbtn').addEventListener('click', () => { $('help').hidden = false; $('help-ok').focus(); });
function hideHelp() { $('help').hidden = true; store.set('mdr-help', '1'); }
$('help-ok').addEventListener('click', hideHelp);
$('m-walk').addEventListener('click', () => walk && walk.setMode('walk'));
$('m-over').addEventListener('click', () => walk && walk.setMode('over'));
$('auto').addEventListener('change', e => walk && walk.setAuto(e.target.checked));
$('expand').addEventListener('click', async () => {
  const on = !stage.classList.contains('max');
  stage.classList.toggle('max', on);
  try { if (on && stage.requestFullscreen) await stage.requestFullscreen(); else if (!on && document.fullscreenElement === stage) await document.exitFullscreen(); } catch { }
});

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
    $('loadtxt').textContent = t('loading') + '…';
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
    else {                                                // сразу прогулка, с точки site.json → start.walk (МЕДРУМ — диван в лаунже, взгляд на кухню)
      const w = (site.start || {}).walk;
      if (w) walk.lookAt([w.pos[0], 0, -w.pos[1]], [w.look[0], w.look_z ?? 1.25, -w.look[1]]); else walk.setMode('walk');
      if (!store.get('mdr-help')) $('help').hidden = false;
    }
  } catch (e) {
    console.error(e);
    $('loadtxt').textContent = t('fail');
    started3d = false;
  }
}

// ------------------------------------------------------------ чертежи
function sheetTitle(s, L) {
  if (L === 'en') return `${s.kind_en} ${s.code.replace((site.code || '') + '-', '')}`;
  return s.kind === 'P' ? s.name : s.title.replace(/^[A-Z]-\d\d\. /, '');
}
let sheetEls = null;
const sheetShort = (s, L) => L === 'en' ? `${s.kind_en} ${s.code.replace((site.code || '') + '-', '')}` : (s.kind === 'P' ? s.name.split(',')[0] : s.name.replace(': ', ' ').replace(/([A-Z])-(\d)/g, '$1\u2011$2'));   // план — коротко, до запятой; «E-05» не рвётся
function buildSheets() {
  if (sheetEls || !site) return;
  const n = site.sheets.length, d = site.sheets[0]?.date || '';
  dual($('sheets-sub'), T.ru.sheets_sub(n, d), T.en.sheets_sub(n, d));
  dual($('d-kick'), `${T.ru.d_kick} · ${site.code || ''}`, `${T.en.d_kick} · ${site.code || ''}`);
  const pdf = $('pdf');
  if (site.pdf && site.pdf.file) {
    pdf.href = site.pdf.file; pdf.innerHTML = ICON.dl;
    const s = el('span', 'pl'); dual(s, T.ru.pdf, T.en.pdf);
    const m = el('small'); dual(m, `${site.pdf.mb} ${T.ru.mb}`, `${site.pdf.mb} ${T.en.mb}`);
    pdf.append(s, m);
  } else pdf.hidden = true;
  sheetEls = [];
  const g = $('sgrid'); g.textContent = '';
  site.sheets.forEach((s, i) => {                          // плашка: лист и короткая подпись под ним (код, название)
    const b = el('button', 'card sheetc'); b.type = 'button';
    const ph = el('div', 'ph');
    const img = el('img'); img.src = s.thumb; img.alt = s.code; img.decoding = 'async'; img.width = 640; img.height = 452;
    ph.append(img);
    const cap = el('div', 'cap'), ti = el('span', 't');
    dual(ti, sheetShort(s, 'ru'), sheetShort(s, 'en'));
    cap.append(el('span', 'code', s.code), ti);
    b.append(ph, cap);
    b.addEventListener('click', () => openLB('sheets', i));
    g.append(b);
    sheetEls.push({ b, img });
  });
  layoutGallery();
}

// ------------------------------------------------------------ просмотр во весь экран: раскрывается из карточки, назад — в неё
// (колесо, щипок, двойной щелчок — увеличение; перетаскивание — сдвиг; свайп, стрелки и ‹ › — соседний вид)
const lb = { open: false, set: 'views', i: 0, s: 1, x: 0, y: 0, fit: 1, ptr: new Map(), last: null, down: null, busy: 0, pushed: false };
const LB = $('lb'), LV = $('lb-view'), LI = $('lb-img'), LBG = $('lb-blur');
const DUR = reduce ? 0 : 580;
const itemLB = () => site[lb.set][lb.i];
const altLB = () => { const it = itemLB(); return lb.set === 'views' ? (lang === 'en' ? it.en : it.ru) : `${it.code} — ${sheetTitle(it, lang)}`; };
const radius = e => { const c = e && e.closest('.card'); return c ? parseFloat(getComputedStyle(c.classList.contains('sheetc') ? c : e).borderTopLeftRadius) || 0 : 0; };
function thumbEl(set, i) { return set === 'views' ? cards && cards[i] && cards[i].ph : sheetEls && sheetEls[i] && sheetEls[i].img; }
function firstSrc(set, it) { return set === 'views' ? it.file : it.thumb; }   // уже показанная картинка — без ожидания
function fitState(it) {
  const w = LV.clientWidth, h = LV.clientHeight;
  const p = lb.set === 'sheets' ? { t: $('lb-top').offsetHeight, r: 14, b: 82, l: 14 } : { t: 0, r: 0, b: 0, l: 0 };   // снизу — «Скачать лист»
  if (lb.set === 'views') {                                // телефон стоя: картинка выше подписи, если обе помещаются
    const I = $('lb-info'), ih = I.offsetHeight - parseFloat(getComputedStyle(I).paddingTop) + 12;
    if (h - ih - 64 >= w * it.h / it.w) { p.b = ih; p.t = 64; }
  }
  const s = Math.min((w - p.l - p.r) / it.w, (h - p.t - p.b) / it.h);
  return { s, x: p.l + (w - p.l - p.r - it.w * s) / 2, y: p.t + (h - p.t - p.b - it.h * s) / 2 };
}
function rectState(it, e) {                              // плашка может быть обрезана по центру: картинка по «cover» + маска по краям плашки
  const r = e.getBoundingClientRect(), v = LV.getBoundingClientRect();
  const s = Math.max(r.width / it.w, r.height / it.h), cx = (it.w * s - r.width) / 2 / s, cy = (it.h * s - r.height) / 2 / s;
  return { s, x: r.left - v.left - cx * s, y: r.top - v.top - cy * s, clip: [cy, cx, cy, cx] };
}
// картинка просмотра — лёгкий слой размером «во весь экран» (lb.base — его пикселей на пиксель файла), а не файл 3400 px:
// иначе каждый кадр раскрытия перерисовывался огромный лист — рывки «как стробоскоп» (Олег 19.12)
function sizeLB(it, base) { lb.base = base; LI.style.width = it.w * base + 'px'; LI.style.height = it.h * base + 'px'; }
function drawLB() {
  LI.style.transform = `translate(${lb.x}px,${lb.y}px) scale(${lb.s / lb.base})`;
  LB.classList.toggle('zoomed', lb.s > lb.fit * 1.03);
}
const cropped = st => !!st.clip && st.clip.some(v => v * lb.base > 0.5);
function clipCss(c, rad) { const k = lb.s / lb.base; return `inset(${c.map(v => (v * lb.base).toFixed(2) + 'px').join(' ')} round ${((rad || 0) / k).toFixed(2)}px)`; }
function put(st, rad) {                                  // маска — только у обрезанной плашки (телефон), иначе без неё
  lb.s = st.s; lb.x = st.x; lb.y = st.y;
  LI.style.clipPath = st.clip ? clipCss(st.clip, rad) : 'none';
  drawLB();
}
function animTo(st, rad, done) {
  LI.classList.add('anim'); put(st, rad);
  clearTimeout(lb.busy);
  lb.busy = setTimeout(() => { LI.classList.remove('anim'); lb.busy = 0; done && done(); }, DUR + 30);
}
function fullSrc(it) {                                   // после превью — полный файл (листы 3400 px)
  if (LI.getAttribute('src') === it.file) return;
  const im = new Image(); im.src = it.file;
  im.decode().then(() => { if (lb.open && itemLB() === it) LI.src = it.file; }, () => { });
}
function fillInfo() {
  const it = itemLB(), n = site[lb.set].length;
  LB.dataset.set = lb.set;
  if (lb.set === 'views') {
    const rl = L => { const x = roomLine(it, L); return `${pad(lb.i + 1)} / ${pad(n)}${x ? ' · ' + x : ''}`; };
    dual($('lbi-kick'), rl('ru'), rl('en'));
    dual($('lbi-h'), it.ru, it.en);
    dual($('lbi-p'), it.d_ru || '', it.d_en || '');
    $('lbi-3d').hidden = !(web && web.views[it.key]);
    LBG.src = it.thumb;
  } else {
    const cap = $('lb-cap'); cap.textContent = '';
    const a = el('span'), b = el('small');
    dual(a, `${it.code} — ${sheetTitle(it, 'ru')}`, `${it.code} — ${sheetTitle(it, 'en')}`);
    dual(b, `${T.ru.sheetOf(it.n, n)} · ${it.scale} · ${it.date}`, `${T.en.sheetOf(it.n, n)} · ${it.scale} · ${it.date}`);
    cap.append(a, b);
    const dl = $('lb-dl'); dl.href = it.pdf || site.pdf?.file || '#';
    dl.setAttribute('download', (it.pdf ? it.code.replace(/[^\w.-]+/g, '_') : (site.pdf?.file || 'sheets')) + (it.pdf ? '.pdf' : ''));
  }
  LI.alt = altLB();
}
function openLB(set, i) {
  if (lb.open || !site) return;
  Object.assign(lb, { open: true, set, i });
  const it = itemLB(), te = thumbEl(set, i);
  LB.classList.remove('open', 'clean', 'zoomed');
  LB.hidden = false;
  fillInfo();
  LI.classList.remove('anim'); LI.style.opacity = 1;
  LI.removeAttribute('width'); LI.removeAttribute('height');
  LI.src = firstSrc(set, it);
  const f = fitState(it); lb.fit = f.s; sizeLB(it, f.s);
  if (te && DUR) {
    const st0 = rectState(it, te), crop = cropped(st0);
    if (!crop) st0.clip = null;
    put(st0, crop ? radius(te) : 0);
    te.style.visibility = 'hidden';
    void LI.offsetWidth;
    requestAnimationFrame(() => {
      LB.classList.add('open');
      animTo(crop ? { ...f, clip: [0, 0, 0, 0] } : f, 0, () => { te.style.visibility = ''; LI.style.clipPath = 'none'; fullSrc(it); });
    });
  } else { put(f, 0); LB.classList.add('open'); fullSrc(it); }
  history.pushState({ lb: 1 }, ''); lb.pushed = true;      // «назад» на телефоне закрывает просмотр
  $('lb-x').focus({ preventScroll: true });
}
function closeLB(instant) {
  if (!lb.open) return;
  lb.open = false; lb.pushed = false;
  const it = itemLB(), te = thumbEl(lb.set, lb.i), was = document.activeElement;
  LB.classList.remove('open', 'clean', 'zoomed');
  const end = () => { LB.hidden = true; LI.removeAttribute('src'); LBG.removeAttribute('src'); if (te) te.style.visibility = ''; };
  if (!instant && te && DUR && !$('tab-' + (lb.set === 'views' ? 'renders' : 'drawings')).hidden) {
    te.scrollIntoView({ block: 'nearest' });
    te.style.visibility = 'hidden';
    const st = rectState(it, te);
    if (cropped(st)) {                                   // обрезанная плашка: маску включить без анимации, потом сжать к плашке
      LI.classList.remove('anim'); LI.style.clipPath = clipCss([0, 0, 0, 0], 0); void LI.offsetWidth;
      animTo(st, radius(te), end);
    } else { st.clip = null; animTo(st, 0, end); }
    const card = lb.set === 'views' ? cards[lb.i].b : sheetEls[lb.i].b;
    if (was && LB.contains(was)) card.focus({ preventScroll: true });
  } else end();
}
function userClose() { if (lb.pushed && history.state && history.state.lb) history.back(); else closeLB(false); }
addEventListener('popstate', () => { if (lb.open && !(history.state && history.state.lb)) closeLB(false); });
function stepLB(d) {
  const n = site[lb.set].length; if (n < 2 || !lb.open) return;
  const old = thumbEl(lb.set, lb.i); if (old) old.style.visibility = '';
  lb.i = (lb.i + d + n) % n;
  const it = itemLB();
  fillInfo();
  LI.classList.add('anim'); LI.style.opacity = 0; lb.x -= d * 80; drawLB();          // уходит в сторону свайпа
  clearTimeout(lb.busy);
  lb.busy = setTimeout(() => {
    LI.classList.remove('anim');
    const f = fitState(it); lb.fit = f.s; sizeLB(it, f.s);
    put({ s: f.s, x: f.x + d * 80, y: f.y }, 0);
    LI.src = firstSrc(lb.set, it);
    const show = () => { if (itemLB() !== it) return; void LI.offsetWidth; LI.classList.add('anim'); LI.style.opacity = 1; put(f, 0); lb.busy = setTimeout(() => { LI.classList.remove('anim'); lb.busy = 0; fullSrc(it); }, DUR); };
    LI.decode().then(show, show);
  }, reduce ? 0 : 200);
}
function zoomLB(k, cx, cy) {
  if (lb.busy) return;
  const r = LV.getBoundingClientRect();
  cx = cx == null ? r.width / 2 : cx - r.left; cy = cy == null ? r.height / 2 : cy - r.top;
  const s = Math.max(lb.fit, Math.min(lb.fit * 8, lb.s * k)), f = s / lb.s;
  lb.x = cx - (cx - lb.x) * f; lb.y = cy - (cy - lb.y) * f; lb.s = s;
  if (s <= lb.fit * 1.001) { const F = fitState(itemLB()); lb.x = F.x; lb.y = F.y; }
  drawLB();
}
$('lb-x').addEventListener('click', userClose);
$('lb-in').addEventListener('click', () => zoomLB(1.6));
$('lb-out').addEventListener('click', () => zoomLB(1 / 1.6));
$('lb-prev').addEventListener('click', () => stepLB(-1));
$('lb-next').addEventListener('click', () => stepLB(1));
$('lbi-3d').addEventListener('click', () => open3d(itemLB().key));
LV.addEventListener('wheel', e => { e.preventDefault(); zoomLB(Math.exp(-e.deltaY * 0.0018), e.clientX, e.clientY); }, { passive: false });
LV.addEventListener('dblclick', e => { lb.s > lb.fit * 1.05 ? animTo(fitState(itemLB()), 0) : zoomLB(3, e.clientX, e.clientY); });
LV.addEventListener('pointerdown', e => {
  if (lb.busy) return;
  try { LV.setPointerCapture(e.pointerId); } catch { } lb.ptr.set(e.pointerId, [e.clientX, e.clientY]); lb.last = null;
  lb.down = lb.ptr.size === 1 ? { x: e.clientX, y: e.clientY, moved: false, fit: lb.s <= lb.fit * 1.03 } : null;
});
LV.addEventListener('pointermove', e => {
  if (!lb.ptr.has(e.pointerId)) return;
  const prev = lb.ptr.get(e.pointerId);
  lb.ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (lb.ptr.size === 1) {
    if (lb.down && Math.hypot(e.clientX - lb.down.x, e.clientY - lb.down.y) > 8) lb.down.moved = true;
    lb.x += e.clientX - prev[0];
    if (!(lb.down && lb.down.fit)) lb.y += e.clientY - prev[1];     // целиком — только в сторону (свайп)
    drawLB();
  } else if (lb.ptr.size === 2) {
    if (lb.down) lb.down = null;
    const [a, b] = [...lb.ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (lb.last) zoomLB(d / lb.last, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    lb.last = d;
  }
});
const lbUp = e => {
  if (!lb.ptr.has(e.pointerId)) return;
  lb.ptr.delete(e.pointerId); if (lb.ptr.size < 2) lb.last = null;
  const D = lb.down; lb.down = null;
  if (!D || lb.ptr.size) return;
  const dx = e.clientX - D.x, dy = e.clientY - D.y;
  if (!D.moved) { if (e.type === 'pointerup') LB.classList.toggle('clean'); return; }   // касание — спрятать или показать кнопки
  if (D.fit) { if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) stepLB(dx < 0 ? 1 : -1); else animTo(fitState(itemLB()), 0); }
};
LV.addEventListener('pointerup', lbUp); LV.addEventListener('pointercancel', lbUp);
new ResizeObserver(() => { if (lb.open && !lb.busy) { const it = itemLB(), f = fitState(it); lb.fit = f.s; sizeLB(it, f.s); put(f, 0); } }).observe(LV);

document.addEventListener('keydown', e => {
  if (!$('apphint').hidden && e.key === 'Escape') return hideHint();
  if (!lb.open) return;
  if (e.key === 'Escape') userClose();
  else if (e.key === 'ArrowLeft') stepLB(-1);
  else if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); stepLB(1); }
  else if (e.key === '+' || e.key === '=') zoomLB(1.6);
  else if (e.key === '-') zoomLB(1 / 1.6);
});

// ------------------------------------------------------------ как приложение: установка, полный экран
const standalone = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
if (standalone) document.documentElement.classList.add('app');
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let installEv = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEv = e; $('install').hidden = false; });
addEventListener('appinstalled', () => { installEv = null; $('install').hidden = true; });
if (isIOS && !standalone) $('install').hidden = false;
function hideHint() { $('apphint').hidden = true; $('scrim').hidden = true; }
$('install').addEventListener('click', async () => {
  if (installEv) { installEv.prompt(); try { await installEv.userChoice; } catch { } installEv = null; $('install').hidden = true; }
  else { $('apphint').hidden = false; $('scrim').hidden = false; $('apphint-ok').focus(); }
});
$('apphint-ok').addEventListener('click', hideHint);
$('scrim').addEventListener('click', hideHint);
const fsBtn = $('fs');
fsBtn.hidden = !(document.fullscreenEnabled && !standalone && !isIOS);
function fsLabel() { const on = document.fullscreenElement === document.documentElement; fsBtn.classList.toggle('on', on); fsBtn.setAttribute('aria-label', t(on ? 'fsx' : 'fs')); fsBtn.title = t(on ? 'fsx' : 'fs'); }
fsBtn.addEventListener('click', () => { document.fullscreenElement ? document.exitFullscreen().catch(() => { }) : document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => { }); });
document.addEventListener('fullscreenchange', () => { fsLabel(); if (document.fullscreenElement !== stage) stage.classList.remove('max'); });
if ('serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) navigator.serviceWorker.register('sw.js').catch(() => { });

// ------------------------------------------------------------ старт: сразу визуализации
applyLang();
setTab(location.hash.slice(1) || 'renders', true);
(async () => {
  [site, web] = await Promise.all([fetchJSON('site.json?v=' + VER), fetchJSON('web.json?v=' + VER)]);
  applyLang();
  if (tab === 'walk') start3d();
})();
