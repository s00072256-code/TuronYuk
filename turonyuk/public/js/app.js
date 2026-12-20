/* TuronYuk — frontend (vanilla JS SPA) */
'use strict';

/* ===================== Konstantalar ===================== */
const BODY_TYPES = ['Tentli', 'Furgon (yopiq)', 'Refrijerator', 'Izotermik', 'Bortli', 'Ochiq platforma', 'Konteyner tashuvchi', 'Samosval', 'Tral (og\'ir texnika)', 'Sisterna', 'Avtovoz', 'Lesovoz', 'Boshqa'];
const CARGO_TYPES = ['Umumiy yuk', 'Qurilish materiallari', 'Oziq-ovqat', 'Meva-sabzavot', 'Don va un', 'Ichimliklar', 'Mebel', 'Maishiy texnika', 'Texnika va uskunalar', 'Metall', 'Yog\'och', 'Kimyoviy mahsulotlar', 'Suyuqlik', 'Tekstil', 'Avtomobil', 'Ko\'chish (uy buyumlari)', 'Boshqa'];
const CURRENCIES = ['UZS', 'USD', 'RUB', 'KZT', 'EUR'];
const PAYMENTS = ['Naqd', 'Bank o\'tkazmasi', 'Karta orqali', 'Kelishiladi'];
const ROLE_NAMES = { admin: 'Administrator', shipper: 'Yuk egasi', carrier: 'Moshina egasi' };
const STATUS = { active: ['Faol', 'ok'], closed: ['Yopilgan', 'gray'], blocked: ['Bloklangan', 'danger'], pending: ['Kutilmoqda', 'amber'], accepted: ['Qabul qilindi', 'ok'], rejected: ['Rad etildi', 'danger'] };
const DEFAULT_CENTER = [41.3111, 69.2797]; // Toshkent
const TILE = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

/* ===================== Ikonkalar ===================== */
const ICONS = {
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  box: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7"/>',
  map: '<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',
  pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  weight: '<circle cx="12" cy="5" r="3"/><path d="M6.5 8a2 2 0 0 0-1.905 1.46L2.1 18.5A2 2 0 0 0 4 21h16a2 2 0 0 0 1.925-2.54L19.4 9.5A2 2 0 0 0 17.48 8Z"/>',
  cube: '<path d="m21 16-9 5-9-5V8l9-5 9 5z"/><path d="m3 8 9 5 9-5"/><path d="M12 13v8"/>',
  ruler: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>',
  calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  edit: '<path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/>',
  trash: '<path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>',
  locate: '<path d="M2 12h3M19 12h3M12 2v3M12 19v3"/><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  grid: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  money: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
  thermo: '<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/>',
  building: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  okc: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  nav: '<path d="m3 11 19-9-9 19-2-8-8-2z"/>',
  block: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
  crown: '<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/>',
  card: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  phoneapp: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
  share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
};
const icon = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24">${ICONS[n] || ''}</svg>`;

/* ===================== Yordamchilar ===================== */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtNum = (n, d = 2) => (n === null || n === undefined || n === '' ? '—' : Number(n).toLocaleString('ru-RU', { maximumFractionDigits: d }));
const fmtPrice = (p, c) => (p === null || p === undefined ? 'Kelishiladi' : `${fmtNum(p, 0)} ${esc(c || 'UZS')}`);
const fmtDate = (d) => { if (!d) return '—'; const x = new Date(d); return isNaN(x) ? '—' : x.toLocaleDateString('ru-RU'); };
const isoDate = (d) => (d ? String(d).slice(0, 10) : '');
const initials = (n) => esc(String(n || '?').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase());
const optList = (arr, sel, empty) => (empty !== undefined ? `<option value="">${esc(empty)}</option>` : '') + arr.map((x) => `<option ${x === sel ? 'selected' : ''}>${esc(x)}</option>`).join('');
const statusPill = (s) => `<span class="pill ${STATUS[s]?.[1] || ''}">${STATUS[s]?.[0] || esc(s)}</span>`;
function timeAgo(d) {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return 'hozirgina';
  if (s < 3600) return Math.floor(s / 60) + ' daqiqa oldin';
  if (s < 86400) return Math.floor(s / 3600) + ' soat oldin';
  if (s < 86400 * 7) return Math.floor(s / 86400) + ' kun oldin';
  return fmtDate(d);
}
function haversine(a, b, c, d) {
  const r = (x) => (x * Math.PI) / 180;
  const h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

async function api(path, opts = {}) {
  const o = { credentials: 'same-origin', ...opts, headers: { ...(opts.headers || {}) } };
  if (o.body && !(o.body instanceof FormData)) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(o.body); }
  const r = await fetch('/api' + path, o);
  let d = null;
  try { d = await r.json(); } catch (e) { /* bo'sh javob */ }
  if (!r.ok) { const e = new Error((d && d.error) || 'Xatolik yuz berdi'); e.status = r.status; e.code = d && d.code; e.data = d; throw e; }
  return d;
}

function toast(msg, type = 'ok') {
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.innerHTML = icon(type === 'ok' ? 'okc' : 'alert') + `<span>${esc(msg)}</span>`;
  $('#toasts').appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = '.3s'; }, 3200);
  setTimeout(() => el.remove(), 3600);
}

function modal({ title, body, foot = '', onMount, wide }) {
  const root = $('#modal-root');
  root.innerHTML = `<div class="modal-bg"><div class="modal" style="${wide ? 'max-width:720px' : ''}">
    <div class="modal-head"><h3>${title}</h3><button class="icon-btn" style="background:var(--bg);color:var(--text)" data-close>${icon('x')}</button></div>
    <div class="modal-body">${body}</div>${foot ? `<div class="modal-foot">${foot}</div>` : ''}</div></div>`;
  const close = () => { root.innerHTML = ''; document.removeEventListener('keydown', onKey); };
  const onKey = (e) => e.key === 'Escape' && close();
  document.addEventListener('keydown', onKey);
  $('.modal-bg', root).addEventListener('mousedown', (e) => { if (e.target.classList.contains('modal-bg')) close(); });
  $$('[data-close]', root).forEach((b) => b.addEventListener('click', close));
  if (onMount) onMount($('.modal', root), close);
  return close;
}

function confirmBox(text, okText = 'Ha, tasdiqlayman', danger = true) {
  return new Promise((res) => {
    let done = false;
    const close = modal({
      title: 'Tasdiqlang', body: `<p style="margin:0">${text}</p>`,
      foot: `<button class="btn btn-ghost" data-close>Bekor qilish</button><button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="cf-ok">${esc(okText)}</button>`,
      onMount: (m) => $('#cf-ok', m).addEventListener('click', () => { done = true; close(); res(true); }),
    });
    const obs = new MutationObserver(() => { if (!$('#modal-root').innerHTML && !done) { obs.disconnect(); res(false); } });
    obs.observe($('#modal-root'), { childList: true });
  });
}

function formData(form) {
  const o = {};
  new FormData(form).forEach((v, k) => { if (typeof v === 'string') o[k] = v; });
  $$('input[type=checkbox]', form).forEach((c) => { if (c.name) o[c.name] = c.checked; });
  return o;
}

function setBusy(btn, busy, text) {
  if (!btn) return;
  if (busy) { btn.dataset.txt = btn.innerHTML; btn.disabled = true; btn.innerHTML = `<span class="spinner" style="width:16px;height:16px;border-width:2px"></span> ${text || 'Kuting...'}`; }
  else { btn.disabled = false; if (btn.dataset.txt) btn.innerHTML = btn.dataset.txt; }
}

/* ===================== Holat ===================== */
const S = { me: null, unread: 0, maps: [], timers: [], myPos: null };
const go = (path) => { location.hash = '#' + path; };
const can = (...roles) => S.me && roles.includes(S.me.role);

function cleanup() {
  S.maps.forEach((m) => { try { m.remove(); } catch (e) { /* */ } });
  S.maps = [];
  S.timers.forEach(clearInterval); S.timers = [];
  $('#modal-root').innerHTML = '';
}

/* ===================== Xarita yordamchilari ===================== */
function makeMap(el, center = DEFAULT_CENTER, zoom = 6) {
  const m = L.map(el, { zoomControl: true, scrollWheelZoom: true }).setView(center, zoom);
  L.tileLayer(TILE, { maxZoom: 19, attribution: TILE_ATTR }).addTo(m);
  S.maps.push(m);
  setTimeout(() => m.invalidateSize(), 60);
  return m;
}
const PIN_ICON = { cargo: ICONS.box, truck: ICONS.truck, dest: ICONS.pin, me: ICONS.user };
function pinIcon(kind) {
  return L.divIcon({ className: '', html: `<div class="pin ${kind}"><svg viewBox="0 0 24 24">${PIN_ICON[kind]}</svg></div>`, iconSize: [38, 38], iconAnchor: [19, 40], popupAnchor: [0, -38] });
}

async function drawRoute(map, a, b, layer) {
  // OSRM orqali haqiqiy yo'l; bo'lmasa to'g'ri chiziq
  try {
    const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${a[1]},${a[0]};${b[1]},${b[0]}?overview=full&geometries=geojson`);
    const d = await r.json();
    if (d.routes && d.routes[0]) {
      const coords = d.routes[0].geometry.coordinates.map((c) => [c[1], c[0]]);
      L.polyline(coords, { color: '#0A1A33', weight: 7, opacity: .15 }).addTo(layer);
      L.polyline(coords, { color: '#0D9488', weight: 4 }).addTo(layer);
      return { km: d.routes[0].distance / 1000, h: d.routes[0].duration / 3600, real: true };
    }
  } catch (e) { /* tarmoq xatosi */ }
  L.polyline([a, b], { color: '#0D9488', weight: 3, dashArray: '8 8' }).addTo(layer);
  return { km: haversine(a[0], a[1], b[0], b[1]) * 1.25, h: null, real: false };
}

/* ===================== TO'LOVLAR: TOP, PRO, HAMYON ===================== */
const fmtSom = (n) => `${fmtNum(n || 0, 0)} so'm`;
const isTopItem = (x) => !!(x && x.top_until && new Date(x.top_until) > new Date());
const isProUser = (u) => !!(u && u.pro_until && new Date(u.pro_until) > new Date());
const topBadge = (x) => (isTopItem(x) ? `<span class="pill top-pill">${icon('rocket')} TOP</span>` : '');
const proBadge = (on) => (on ? `<span class="pro-badge" title="PRO foydalanuvchi">${icon('crown')} PRO</span>` : '');

async function refreshMe() {
  try { S.me = (await api('/me')).user; renderHeader(); } catch (e) { /* */ }
}

function limitModal(msg) {
  modal({
    title: `${icon('crown')} Bepul tarif chegarasi`,
    body: `<p style="margin:0">${esc(msg)}</p>
      <div class="pro-mini">${icon('check')} Cheksiz e'lon va takliflar<br>${icon('check')} Profilda va e'lonlarda <b>PRO</b> belgisi<br>${icon('check')} Mijozlar ko'proq ishonadi</div>`,
    foot: `<button class="btn btn-ghost" data-close>Keyinroq</button><a class="btn btn-primary" href="#/wallet" data-close>${icon('crown')} PRO'ni ko'rish</a>`,
  });
}

function noFundsHtml(need, balance) {
  return `<div class="err-box">Balansda mablag' yetarli emas. Kerak: <b>${fmtSom(need)}</b>, balansda: <b>${fmtSom(balance)}</b></div>
    <a class="btn btn-dark btn-block" href="#/wallet?amount=${Math.max(1000, need - (balance || 0))}" data-close>${icon('wallet')} Balansni to'ldirish</a>`;
}

async function topModal(kind, item, onDone) {
  let prices;
  try { prices = await api('/billing/prices'); } catch (e) { return toast(e.message, 'err'); }
  const bal = Number(S.me.balance) || 0;
  const name = kind === 'cargo' ? item.title : `${item.brand} ${item.model || ''}`;
  modal({
    title: `${icon('rocket')} E'lonni TOPga ko'tarish`,
    body: `<div class="small muted">${esc(name)}</div>
      <div class="top-explain">${icon('zap')}<span>TOP e'lon ro'yxatlarda va xaritada <b>eng birinchi</b> turadi, sariq ramka va <b>TOP</b> belgisi bilan ajralib turadi.</span></div>
      ${isTopItem(item) ? `<div class="pill ok" style="justify-self:start">Hozir TOPda: ${fmtDate(item.top_until)} gacha — muddat qo'shiladi</div>` : ''}
      <div class="plan-pick">
        <label class="plan-opt"><input type="radio" name="tdays" value="3" checked><span><b>3 kun</b><em>${fmtSom(prices.price_top_3)}</em></span></label>
        <label class="plan-opt"><input type="radio" name="tdays" value="7"><span><b>7 kun</b><em>${fmtSom(prices.price_top_7)}</em><small>Tejamkor</small></span></label>
      </div>
      <div class="row small" style="justify-content:space-between"><span class="muted">Balansingiz</span><b>${fmtSom(bal)}</b></div>
      <div id="top-err" class="grid" style="gap:10px"></div>`,
    foot: `<button class="btn btn-ghost" data-close>Bekor qilish</button><button class="btn btn-primary" id="top-buy">${icon('rocket')} Sotib olish</button>`,
    onMount: (m, close) => $('#top-buy', m).onclick = async (e) => {
      const btn = e.currentTarget;
      const days = +$('input[name=tdays]:checked', m).value;
      setBusy(btn, true);
      try {
        const r = await api('/top', { method: 'POST', body: { kind, id: item.id, days } });
        close(); toast(`E'lon ${fmtDate(r.top_until)} gacha TOPda!`);
        await refreshMe(); if (onDone) onDone();
      } catch (er) {
        setBusy(btn, false);
        if (er.code === 'NO_FUNDS') $('#top-err', m).innerHTML = noFundsHtml(er.data.need, bal);
        else toast(er.message, 'err');
      }
    },
  });
}

async function pageWallet(params) {
  const w = await api('/wallet');
  S.me.balance = w.balance; S.me.pro_until = w.pro_until; renderHeader();
  const s = w.prices; const anyProv = w.providers.payme || w.providers.click;
  const TX = { topup: ['Balans to\'ldirildi', 'ok'], top_cargo: ['Yuk TOP', 'amber'], top_truck: ['Moshina TOP', 'amber'], pro: ['PRO obuna', 'teal'], admin_adjust: ['Administrator', 'gray'], refund: ['Qaytarildi', 'danger'] };
  const presetAmount = +params.get('amount') || 50000;
  $('#app').innerHTML = `
  <div class="page-head"><div class="container"><h1>Hamyon</h1><p>Balans, PRO obuna va to'lovlar tarixi</p></div></div>
  <div class="container page-body" style="max-width:1100px">
    <div id="pay-status"></div>
    <div class="wallet-grid">
      <div class="card bal-card">
        <div class="small" style="opacity:.7;font-weight:700;letter-spacing:.06em">BALANS</div>
        <div class="bal-sum">${fmtSom(w.balance)}</div>
        <div class="row wrap" style="gap:8px">${w.is_pro ? `<span class="pro-badge lg">${icon('crown')} PRO · ${fmtDate(w.pro_until)} gacha</span>` : '<span class="pill" style="background:rgba(255,255,255,.12);color:#fff">Bepul tarif</span>'}</div>
        ${!w.is_pro && (s.free_max_listings || s.free_offers_per_day) ? `<div class="usage">
          ${s.free_max_listings ? `<div><span>Faol e'lonlar</span><b>${w.usage.listings} / ${s.free_max_listings}</b><i style="width:${Math.min(100, (w.usage.listings / s.free_max_listings) * 100)}%"></i></div>` : ''}
          ${s.free_offers_per_day ? `<div><span>Takliflar (24 soat)</span><b>${w.usage.offers} / ${s.free_offers_per_day}</b><i style="width:${Math.min(100, (w.usage.offers / s.free_offers_per_day) * 100)}%"></i></div>` : ''}
        </div>` : ''}
      </div>
      <div class="card card-pad">
        <h3>${icon('card')} Balansni to'ldirish</h3>
        ${anyProv ? `<form id="topup" class="grid" style="gap:14px">
          <div class="amount-chips">${[20000, 50000, 100000, 200000].map((a) => `<button type="button" class="chip ${a === presetAmount ? 'active' : ''}" data-a="${a}">${fmtNum(a, 0)}</button>`).join('')}</div>
          <div class="input-group"><input class="input" id="tu-amount" type="number" min="1000" step="1000" value="${presetAmount}"><span class="suffix">so'm</span></div>
          <div class="prov-pick">
            ${w.providers.payme ? `<label class="prov-opt"><input type="radio" name="prov" value="payme" checked><span class="prov payme">payme</span></label>` : ''}
            ${w.providers.click ? `<label class="prov-opt"><input type="radio" name="prov" value="click" ${w.providers.payme ? '' : 'checked'}><span class="prov click">click</span></label>` : ''}
          </div>
          <button class="btn btn-primary btn-lg" id="tu-go">${icon('arrow')} To'lovga o'tish</button>
          <span class="small muted">Uzcard, Humo va boshqa kartalar. To'lovdan so'ng saytga qaytasiz va balans avtomatik yangilanadi.</span>
        </form>` : `<div class="empty" style="padding:24px"><div class="ic">${icon('card')}</div><p style="margin:0">Onlayn to'lov hali ulanmagan.<br>Balansni to'ldirish uchun administrator bilan bog'laning.</p></div>`}
      </div>
    </div>

    <div class="grid g2" style="margin-top:18px">
      <div class="card card-pad pro-card">
        <h3>${icon('crown')} PRO obuna</h3>
        <ul class="pro-list">
          <li>${icon('check')} <span><b>Cheksiz</b> faol e'lonlar${s.free_max_listings ? ` <span class="muted">(bepul: ${s.free_max_listings} ta)</span>` : ''}</span></li>
          <li>${icon('check')} <span><b>Cheksiz</b> takliflar${s.free_offers_per_day ? ` <span class="muted">(bepul: kuniga ${s.free_offers_per_day} ta)</span>` : ''}</span></li>
          <li>${icon('check')} <span>Profil va e'lonlarda <b>PRO</b> belgisi — mijozlar ishonchi</span></li>
        </ul>
        <div class="plan-pick">
          <button class="plan-opt btn-plan" data-m="1"><span><b>1 oy</b><em>${fmtSom(s.price_pro_1)}</em></span></button>
          <button class="plan-opt btn-plan" data-m="3"><span><b>3 oy</b><em>${fmtSom(s.price_pro_3)}</em>${s.price_pro_1 * 3 > s.price_pro_3 ? `<small>−${Math.round((1 - s.price_pro_3 / (s.price_pro_1 * 3)) * 100)}%</small>` : ''}</span></button>
        </div>
        <div id="pro-err" class="grid" style="gap:10px;margin-top:12px"></div>
      </div>
      <div class="card card-pad">
        <h3>${icon('rocket')} TOP e'lon</h3>
        <p class="muted">E'loningiz ro'yxat va xaritada eng birinchi turadi va sariq ramka bilan ajralib turadi.</p>
        <div class="price-rows"><div><span>3 kun</span><b>${fmtSom(s.price_top_3)}</b></div><div><span>7 kun</span><b>${fmtSom(s.price_top_7)}</b></div></div>
        <a class="btn btn-ghost" href="#/my">${icon('list')} E'lonlarimni TOPga ko'tarish</a>
      </div>
    </div>

    <div class="card" style="margin-top:18px"><div class="card-pad" style="padding-bottom:8px"><h3 style="margin:0">${icon('clock')} Tarix</h3></div>
      ${w.transactions.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Sana</th><th>Turi</th><th>Izoh</th><th style="text-align:right">Summa</th><th style="text-align:right">Balans</th></tr></thead><tbody>
        ${w.transactions.map((t) => `<tr><td class="small">${new Date(t.created_at).toLocaleString('ru-RU')}</td><td><span class="pill ${TX[t.type]?.[1] || ''}">${TX[t.type]?.[0] || esc(t.type)}</span></td>
          <td class="small">${esc(t.note || '')}</td><td style="text-align:right;font-weight:800;color:${t.amount > 0 ? 'var(--ok)' : 'var(--text)'}">${t.amount > 0 ? '+' : ''}${fmtNum(t.amount, 0)}</td><td class="small" style="text-align:right">${fmtNum(t.balance_after, 0)}</td></tr>`).join('')}
      </tbody></table></div>` : '<div class="empty" style="padding:30px">Hali amaliyotlar yo\'q</div>'}
    </div>
  </div>`;

  // To'lovdan qaytganda holatni kuzatish
  const pid = +params.get('payment');
  if (pid) {
    const box = $('#pay-status');
    let tries = 0; let timer = null;
    const check = async () => {
      try {
        const p = await api('/payments/' + pid);
        if (p.status === 'paid') {
          clearInterval(timer);
          box.innerHTML = `<div class="card nudge ok-nudge">${icon('okc')}<div><b>To'lov qabul qilindi!</b><div class="small muted">Balansingizga ${fmtSom(p.amount)} tushdi.</div></div></div>`;
          setTimeout(() => go('/wallet'), 1800);
          return;
        }
        if (p.status === 'cancelled') {
          clearInterval(timer);
          box.innerHTML = `<div class="card nudge">${icon('alert')}<div><b>To'lov bekor qilindi</b><div class="small muted">Pul yechilmagan. Qayta urinib ko'rishingiz mumkin.</div></div></div>`;
          return;
        }
        box.innerHTML = `<div class="card nudge"><span class="spinner" style="width:22px;height:22px;border-width:3px"></span><div><b>To'lov tekshirilmoqda...</b><div class="small muted">Odatda bir necha soniya oladi.</div></div></div>`;
      } catch (e) { clearInterval(timer); }
      if (++tries > 40) clearInterval(timer);
    };
    timer = setInterval(check, 3000); S.timers.push(timer); check();
  }

  $$('.chip').forEach((c) => c.onclick = () => { $$('.chip').forEach((x) => x.classList.toggle('active', x === c)); $('#tu-amount').value = c.dataset.a; });
  const f = $('#topup');
  if (f) f.onsubmit = async (e) => {
    e.preventDefault();
    const amount = +$('#tu-amount').value; const provider = ($('input[name=prov]:checked') || {}).value;
    if (!amount || amount < 1000) return toast('Kamida 1 000 so\'m', 'err');
    setBusy($('#tu-go'), true, 'To\'lov sahifasi ochilmoqda...');
    try { const r = await api('/payments', { method: 'POST', body: { provider, amount } }); location.href = r.url; } catch (er) { toast(er.message, 'err'); setBusy($('#tu-go'), false); }
  };
  $$('.btn-plan').forEach((b) => b.onclick = async () => {
    const months = +b.dataset.m; const price = months === 3 ? s.price_pro_3 : s.price_pro_1;
    if (!(await confirmBox(`PRO obuna <b>${months} oy</b>ga — <b>${fmtSom(price)}</b> balansdan yechiladi.`, 'Sotib olish', false))) return;
    try { const r = await api('/pro', { method: 'POST', body: { months } }); toast(`PRO ${fmtDate(r.pro_until)} gacha faol!`); await refreshMe(); route(); } catch (er) {
      if (er.code === 'NO_FUNDS') { $('#pro-err').innerHTML = noFundsHtml(er.data.need, w.balance); $('#pro-err').scrollIntoView({ behavior: 'smooth', block: 'center' }); } else toast(er.message, 'err');
    }
  });
}

async function adminFinance() {
  const d = await api('/admin/finance'); const t = d.totals; const s = d.settings; const pv = d.providers;
  const card = (ic, cls, v, l) => `<div class="card stat"><div class="ic ${cls}">${icon(ic)}</div><div><b style="font-size:20px">${v}</b><span>${l}</span></div></div>`;
  const PS = { pending: ['Kutilmoqda', 'gray'], processing: ['Jarayonda', 'amber'], paid: ['To\'langan', 'ok'], cancelled: ['Bekor', 'danger'] };
  const TX = { topup: 'To\'ldirish', top_cargo: 'Yuk TOP', top_truck: 'Moshina TOP', pro: 'PRO', admin_adjust: 'Admin', refund: 'Qaytarish' };
  $('#am').innerHTML = `<div class="row wrap" style="justify-content:space-between;margin-bottom:18px"><div><h1 style="margin:0">Moliya</h1><p class="muted" style="margin:0">Tushumlar, narxlar va to'lov tizimlari</p></div>
    <div class="row wrap"><span class="pill ${pv.payme ? 'ok' : 'gray'}">Payme: ${pv.payme ? (pv.payme_test ? 'test rejim' : 'ulangan') : 'ulanmagan'}</span><span class="pill ${pv.click ? 'ok' : 'gray'}">Click: ${pv.click ? 'ulangan' : 'ulanmagan'}</span></div></div>
    <div class="stats" style="margin-bottom:16px">
      ${card('money', 'ic-teal', fmtSom(t.revenue), 'Jami tushum')}${card('calendar', 'ic-navy', fmtSom(t.revenue_month), 'Shu oy')}
      ${card('zap', 'ic-amber', fmtSom(t.revenue_today), 'Bugun')}${card('wallet', 'ic-rose', fmtSom(t.balances), 'Foydalanuvchilar balansi')}
    </div>
    <div class="stats" style="margin-bottom:22px">
      ${card('crown', 'ic-amber', fmtNum(t.pro_active, 0), 'Faol PRO')}${card('rocket', 'ic-teal', fmtNum(t.top_active, 0), 'Faol TOP e\'lonlar')}
      ${card('crown', 'ic-navy', fmtSom(t.spent_pro), 'PRO\'ga sarflangan')}${card('rocket', 'ic-rose', fmtSom(t.spent_top), 'TOP\'ga sarflangan')}
    </div>
    <div class="card card-pad" style="margin-bottom:18px"><h3>${icon('edit')} Narxlar va bepul tarif cheklovlari</h3>
      <form id="bs" class="grid g3">
        <div class="field"><label>TOP 3 kun (so'm)</label><input class="input" type="number" min="0" name="price_top_3" value="${s.price_top_3}"></div>
        <div class="field"><label>TOP 7 kun (so'm)</label><input class="input" type="number" min="0" name="price_top_7" value="${s.price_top_7}"></div>
        <div class="field"><label>PRO 1 oy (so'm)</label><input class="input" type="number" min="0" name="price_pro_1" value="${s.price_pro_1}"></div>
        <div class="field"><label>PRO 3 oy (so'm)</label><input class="input" type="number" min="0" name="price_pro_3" value="${s.price_pro_3}"></div>
        <div class="field"><label>Bepul: faol e'lonlar soni</label><input class="input" type="number" min="0" name="free_max_listings" value="${s.free_max_listings}"><span class="small muted">0 = cheklovsiz</span></div>
        <div class="field"><label>Bepul: kunlik takliflar</label><input class="input" type="number" min="0" name="free_offers_per_day" value="${s.free_offers_per_day}"><span class="small muted">0 = cheklovsiz</span></div>
        <div class="span-all row" style="justify-content:flex-end"><button class="btn btn-dark">${icon('check')} Saqlash</button></div>
      </form></div>
    <div class="card" style="margin-bottom:18px"><div class="card-pad" style="padding-bottom:6px"><h3 style="margin:0">${icon('card')} To'lovlar (Payme / Click)</h3></div>
      <div class="table-wrap">${d.payments.length ? `<table class="tbl"><thead><tr><th>#</th><th>Foydalanuvchi</th><th>Tizim</th><th>Summa</th><th>Holat</th><th>Yaratildi</th><th>To'landi</th></tr></thead><tbody>
      ${d.payments.map((p) => `<tr><td class="small">${p.id}</td><td class="small"><b>${esc(p.name)}</b><div class="muted">${esc(p.email)}</div></td><td><span class="prov sm ${p.provider}">${p.provider}</span></td>
        <td><b>${fmtSom(p.amount)}</b></td><td><span class="pill ${PS[p.status][1]}">${PS[p.status][0]}</span></td><td class="small">${new Date(p.created_at).toLocaleString('ru-RU')}</td><td class="small">${p.paid_at ? new Date(p.paid_at).toLocaleString('ru-RU') : '—'}</td></tr>`).join('')}
      </tbody></table>` : '<div class="empty" style="padding:30px">Hali to\'lovlar yo\'q</div>'}</div></div>
    <div class="card"><div class="card-pad" style="padding-bottom:6px"><h3 style="margin:0">${icon('list')} Balans harakatlari</h3></div>
      <div class="table-wrap">${d.transactions.length ? `<table class="tbl"><thead><tr><th>Sana</th><th>Foydalanuvchi</th><th>Turi</th><th>Izoh</th><th style="text-align:right">Summa</th></tr></thead><tbody>
      ${d.transactions.map((x) => `<tr><td class="small">${new Date(x.created_at).toLocaleString('ru-RU')}</td><td class="small"><b>${esc(x.name)}</b></td><td><span class="pill">${TX[x.type] || esc(x.type)}</span></td>
        <td class="small">${esc(x.note || '')}</td><td style="text-align:right;font-weight:800;color:${x.amount > 0 ? 'var(--ok)' : 'var(--text)'}">${x.amount > 0 ? '+' : ''}${fmtNum(x.amount, 0)}</td></tr>`).join('')}
      </tbody></table>` : '<div class="empty" style="padding:30px">Hali harakatlar yo\'q</div>'}</div></div>`;
  $('#bs').onsubmit = async (e) => { e.preventDefault(); try { await api('/admin/billing-settings', { method: 'PUT', body: formData(e.target) }); toast('Sozlamalar saqlandi'); } catch (er) { toast(er.message, 'err'); } };
}

/* ===================== MOBIL ILOVA (PWA) ===================== */
// Android ilovasi (TuronYuk APK) ichida ochilganmi
const IN_APP = /TuronYukApp/.test(navigator.userAgent);
const isStandalone = () => IN_APP || window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let installEvt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; updateInstallUi(); });
window.addEventListener('appinstalled', () => { installEvt = null; updateInstallUi(); toast('TuronYuk ilovasi o\'rnatildi!'); });
const canInstall = () => !isStandalone() && (!!installEvt || isIOS());
function updateInstallUi() { $$('[data-install]').forEach((el) => el.classList.toggle('hidden', !canInstall())); }

async function installApp() {
  if (installEvt) {
    installEvt.prompt();
    const r = await installEvt.userChoice;
    if (r.outcome === 'accepted') installEvt = null;
    updateInstallUi();
    return;
  }
  if (isStandalone()) return toast('Ilova allaqachon o\'rnatilgan');
  const ios = isIOS();
  modal({
    title: `${icon('phoneapp')} Ilovani o'rnatish`,
    body: ios
      ? `<p style="margin:0">iPhone / iPad'da <b>Safari</b> brauzerida:</p>
        <ol class="install-steps"><li>Pastdagi <b>Ulashish</b> ${icon('share')} tugmasini bosing</li>
        <li><b>"На экран «Домой»" / "Add to Home Screen"</b> ni tanlang</li><li><b>Qo'shish</b> ni bosing</li></ol>
        <p class="small muted" style="margin:0">Bildirishnomalar iPhone'da faqat ilova bosh ekranga o'rnatilgandan keyin ishlaydi (iOS 16.4+).</p>`
      : `<p style="margin:0">Android'da <b>Chrome</b> brauzerida:</p>
        <ol class="install-steps"><li>Yuqori o'ngdagi <b>⋮</b> menyuni oching</li>
        <li><b>"Ilovani o'rnatish"</b> yoki <b>"Bosh ekranga qo'shish"</b> ni tanlang</li><li><b>O'rnatish</b> ni bosing</li></ol>
        <p class="small muted" style="margin:0">Kompyuterda: manzil satridagi ${icon('download')} belgisini bosing.</p>`,
    foot: '<button class="btn btn-dark" data-close>Tushunarli</button>',
  });
}

// --- Push bildirishnomalar
const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
function b64ToU8(b) { const pad = '='.repeat((4 - (b.length % 4)) % 4); const raw = atob((b + pad).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(raw, (c) => c.charCodeAt(0)); }
async function getPushSub() { if (!pushSupported()) return null; const reg = await navigator.serviceWorker.ready; return reg.pushManager.getSubscription(); }
async function pushEnabled() { try { return pushSupported() && Notification.permission === 'granted' && !!(await getPushSub()); } catch (e) { return false; } }
async function enablePush() {
  if (!pushSupported()) {
    if (isIOS() && !isStandalone()) throw new Error('iPhone\'da bildirishnoma olish uchun avval ilovani bosh ekranga o\'rnating');
    throw new Error('Brauzeringiz bildirishnomalarni qo\'llab-quvvatlamaydi');
  }
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('Ruxsat berilmadi. Brauzer sozlamalaridan bildirishnomalarga ruxsat bering.');
  const { key } = await api('/push/key');
  if (!key) throw new Error('Serverda bildirishnomalar sozlanmagan');
  const reg = await navigator.serviceWorker.ready;
  const old = await reg.pushManager.getSubscription();
  if (old) await old.unsubscribe();
  const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(key) });
  await api('/push/subscribe', { method: 'POST', body: sub.toJSON() });
}
async function disablePush() {
  const sub = await getPushSub();
  if (sub) { await api('/push/unsubscribe', { method: 'POST', body: { endpoint: sub.endpoint } }).catch(() => {}); await sub.unsubscribe(); }
}
async function syncPush() {
  try {
    if (!S.me || !pushSupported() || Notification.permission !== 'granted') return;
    const sub = await getPushSub();
    if (sub) await api('/push/subscribe', { method: 'POST', body: sub.toJSON() });
  } catch (e) { /* */ }
}

// --- Moshina joylashuvini GPS orqali avtomatik yangilash
async function autoLocate(force) {
  if (!S.me || !['carrier', 'admin'].includes(S.me.role) || !navigator.geolocation) return null;
  if (!force) {
    let last = 0; try { last = +localStorage.getItem('ty_loc_ts') || 0; } catch (e) { /* */ }
    if (Date.now() - last < 10 * 60 * 1000) return null; // 10 daqiqada bir martadan ko'p emas
    try { localStorage.setItem('ty_loc_ts', String(Date.now())); } catch (e) { /* */ }
    try { // avtomatik yangilash yoqilgan moshina bo'lmasa, GPS'ni bezovta qilmaymiz
      const mine = await api('/trucks?mine=1&limit=100');
      if (!mine.items.some((t) => t.auto_location && t.status !== 'blocked')) return null;
    } catch (e) { return null; }
    if (!IN_APP) {
      if (!navigator.permissions) return null;
      try { const st = await navigator.permissions.query({ name: 'geolocation' }); if (st.state !== 'granted') return null; } catch (e) { return null; }
    }
  }
  return new Promise((resolve) => navigator.geolocation.getCurrentPosition(async (p) => {
    try { localStorage.setItem('ty_loc_ts', String(Date.now())); } catch (e) { /* */ }
    try {
      const r = await api('/trucks/location', { method: 'POST', body: { lat: p.coords.latitude, lng: p.coords.longitude } });
      if (r.updated) toast(`${r.updated} ta moshina joylashuvi yangilandi`);
      else if (force) toast('Avtomatik yangilash yoqilgan moshina yo\'q — moshina tahririda belgilang', 'err');
      resolve(r);
    } catch (e) { if (force) toast(e.message, 'err'); resolve(null); }
  }, () => { if (force) toast('Joylashuvni aniqlab bo\'lmadi. GPS va ruxsatni tekshiring.', 'err'); resolve(null); },
  { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }));
}

// --- Mobil pastki menyu
function renderBottomNav() {
  let el = $('#bottomnav');
  if (!el) { el = document.createElement('nav'); el.id = 'bottomnav'; el.className = 'bottom-nav'; document.body.appendChild(el); }
  const path = (location.hash.slice(1) || '/').split('?')[0];
  const me = S.me;
  const it = (href, ic, label, badge) => {
    const act = href === '/' ? path === '/' : path.startsWith(href);
    return `<a href="#${href}" class="${act ? 'active' : ''}">${icon(ic)}${badge ? `<span class="badge-dot">${badge}</span>` : ''}<span>${label}</span></a>`;
  };
  if (!me) {
    el.innerHTML = it('/', 'home', 'Bosh') + it('/map', 'map', 'Xarita') + it('/cargos', 'box', 'Yuklar') + it('/trucks', 'truck', 'Moshinalar') + it('/login', 'user', 'Kirish');
  } else {
    const fab = me.role === 'carrier' ? ['/new/truck', 'plus', 'Moshina'] : me.role === 'shipper' ? ['/new/cargo', 'plus', 'Yuk'] : ['/admin', 'shield', 'Admin'];
    el.innerHTML = it('/', 'home', 'Bosh') + it('/map', 'map', 'Xarita')
      + `<a href="#${fab[0]}" class="fab-wrap"><span class="fab">${icon(fab[1])}</span><span>${fab[2]}</span></a>`
      + it('/offers', 'inbox', 'Takliflar', S.unread) + it('/profile', 'user', 'Profil');
  }
}

/* ===================== Header / Footer ===================== */
function renderHeader() {
  const path = (location.hash.slice(1) || '/').split('?')[0];
  const act = (p) => (path === p || (p !== '/' && path.startsWith(p)) ? 'active' : '');
  const me = S.me;
  const newBtn = me && me.role !== 'admin'
    ? `<a class="btn btn-primary btn-sm hide-m" href="#/new/${me.role === 'carrier' ? 'truck' : 'cargo'}">${icon('plus')} ${me.role === 'carrier' ? 'Moshina qo\'shish' : 'Yuk e\'lon qilish'}</a>`
    : '';
  $('#topbar').innerHTML = `<div class="container">
    <a href="#/" class="logo"><span class="logo-mark">${icon('truck')}</span><span>Turon<b>Yuk</b></span></a>
    <nav class="nav" id="nav">
      <a href="#/map" class="${act('/map')}">${icon('map')} Xarita</a>
      <a href="#/cargos" class="${act('/cargos')}">${icon('box')} Yuklar</a>
      <a href="#/trucks" class="${act('/trucks')}">${icon('truck')} Moshinalar</a>
      ${me && me.role === 'admin' ? `<a href="#/admin" class="${act('/admin')}">${icon('shield')} Admin panel</a>` : ''}
    </nav>
    <div class="top-actions">
      ${me ? `${newBtn}
        <a class="icon-btn" href="#/offers" title="Takliflar">${icon('inbox')}${S.unread ? `<span class="badge-dot">${S.unread}</span>` : ''}</a>
        <div class="user-menu">
          <button class="user-chip" id="um-btn"><span class="avatar">${initials(me.name)}</span><span class="nm">${esc(me.name.split(' ')[0])}</span></button>
          <div class="dropdown" id="um">
            <div class="dd-head"><b>${esc(me.name)}</b><div class="small muted">${esc(me.email)}</div><span class="pill teal" style="margin-top:6px">${ROLE_NAMES[me.role]}</span> ${proBadge(isProUser(me))}</div>
            ${me.role !== 'carrier' ? `<a href="#/new/cargo">${icon('plus')} Yuk e'lon qilish</a>` : ''}
            ${me.role !== 'shipper' ? `<a href="#/new/truck">${icon('plus')} Moshina qo'shish</a>` : ''}
            <a href="#/wallet" class="dd-wallet">${icon('wallet')} Hamyon <b>${fmtSom(me.balance)}</b></a>
            <a href="#/my">${icon('list')} Mening e'lonlarim</a>
            <a href="#/offers">${icon('inbox')} Takliflar</a>
            <a href="#/profile">${icon('user')} Profil</a>
            <button data-install class="hidden" onclick="installApp()">${icon('download')} Ilovani o'rnatish</button>
            ${me.role === 'admin' ? `<a href="#/admin">${icon('shield')} Admin panel</a>` : ''}
            <button class="danger" id="logout">${icon('logout')} Chiqish</button>
          </div>
        </div>`
    : `<button class="icon-btn hidden" data-install title="Ilovani o'rnatish" onclick="installApp()">${icon('download')}</button><a class="btn btn-light btn-sm" href="#/login">Kirish</a><a class="btn btn-primary btn-sm hide-xs" href="#/register">Ro'yxatdan o'tish</a>`}
      <button class="icon-btn burger" id="burger">${icon('menu')}</button>
    </div></div>`;
  $('#burger').onclick = () => $('#nav').classList.toggle('open');
  updateInstallUi();
  renderBottomNav();
  if (me) {
    $('#um-btn').onclick = (e) => { e.stopPropagation(); $('#um').classList.toggle('open'); };
    $('#logout').onclick = async () => { await disablePush().catch(() => {}); await api('/auth/logout', { method: 'POST' }); S.me = null; toast('Tizimdan chiqdingiz'); go('/'); renderHeader(); };
  }
}
document.addEventListener('click', () => { const d = $('#um'); if (d) d.classList.remove('open'); });

function renderFooter() {
  $('#footer').innerHTML = `<div class="container">
    <div class="cols">
      <div><a href="#/" class="logo" style="color:#fff;margin-bottom:12px"><span class="logo-mark">${icon('truck')}</span><span>Turon<b>Yuk</b></span></a>
        <p style="max-width:340px">Yukga moshina, moshinaga yuk. O'zbekiston va Markaziy Osiyo bo'ylab yuk tashuvchilar va yuk egalarini bog'laydigan platforma.</p></div>
      <div><h5>Platforma</h5><a href="#/map">Xarita</a><a href="#/cargos">Yuklar</a><a href="#/trucks">Moshinalar</a></div>
      <div><h5>Hisob</h5><a href="#/register">Ro'yxatdan o'tish</a><a href="#/login">Kirish</a><a href="#/my">Mening e'lonlarim</a></div>
      <div><h5>Aloqa</h5><a>${icon('mail')} info@turonyuk.uz</a><a>${icon('pin')} Toshkent, O'zbekiston</a></div>
    </div>
    <div class="bottom"><span>© ${new Date().getFullYear()} TuronYuk. Barcha huquqlar himoyalangan.</span><span>Xarita: © OpenStreetMap</span></div>
  </div>`;
}

async function refreshUnread() {
  if (!S.me) return;
  try { const r = await api('/offers/unread'); if (r.n !== S.unread) { S.unread = r.n; renderHeader(); } } catch (e) { /* */ }
}

/* ===================== Komponentlar ===================== */
function cargoCard(c) {
  return `<div class="card lcard ${isTopItem(c) ? 'is-top' : ''}" onclick="go('/cargo/${c.id}')">
    <div class="cargo-top"></div>
    <div class="lcard-body">
      <div class="row" style="justify-content:space-between;align-items:flex-start">
        <h3>${esc(c.title)} ${proBadge(c.owner_pro)}</h3><span class="row" style="gap:6px">${topBadge(c)}${c.is_dangerous ? `<span class="pill danger">${icon('alert')} Xavfli</span>` : ''}</span>
      </div>
      <div class="route">
        <span class="dot a"></span><span class="addr">${esc(c.from_address)}</span>
        <span class="line"></span><span></span>
        <span class="dot b"></span><span class="addr">${esc(c.to_address)}</span>
      </div>
      <div class="specs">
        <span class="pill amber">${icon('weight')} ${fmtNum(c.weight_t)} t</span>
        ${c.volume_m3 ? `<span class="pill">${icon('cube')} ${fmtNum(c.volume_m3)} m³</span>` : ''}
        ${c.length_m ? `<span class="pill">${icon('ruler')} ${fmtNum(c.length_m)}×${fmtNum(c.width_m)}×${fmtNum(c.height_m)} m</span>` : ''}
        ${c.body_type ? `<span class="pill teal">${icon('truck')} ${esc(c.body_type)}</span>` : ''}
        ${c.load_date ? `<span class="pill">${icon('calendar')} ${fmtDate(c.load_date)}</span>` : ''}
        ${c.distance_km != null ? `<span class="pill">${icon('nav')} ${fmtNum(c.distance_km, 0)} km uzoqda</span>` : ''}
      </div>
    </div>
    <div class="lcard-foot"><span class="price">${fmtPrice(c.price, c.currency)}</span><span class="small muted">${timeAgo(c.created_at)}</span></div>
  </div>`;
}

function truckCard(t) {
  return `<div class="card lcard ${isTopItem(t) ? 'is-top' : ''}" onclick="go('/truck/${t.id}')">
    <div class="truck-photo">
      ${t.image_id ? `<img src="/api/images/${t.image_id}" alt="" loading="lazy">` : `<div class="ph">${icon('truck')}</div>`}
      <span class="tag pill teal" style="background:rgba(255,255,255,.95)">${esc(t.body_type)}</span>${isTopItem(t) ? `<span class="tag-r">${topBadge(t)}</span>` : ''}
    </div>
    <div class="lcard-body">
      <h3>${esc(t.brand)} ${esc(t.model || '')} ${t.year ? `<span class="muted small">· ${t.year}</span>` : ''} ${proBadge(t.owner_pro)}</h3>
      <div class="route"><span class="dot b"></span><span class="addr">${esc(t.location_address)}</span></div>
      <div class="specs">
        <span class="pill amber">${icon('weight')} ${fmtNum(t.capacity_t)} t</span>
        ${t.volume_m3 ? `<span class="pill">${icon('cube')} ${fmtNum(t.volume_m3)} m³</span>` : ''}
        ${t.length_m ? `<span class="pill">${icon('ruler')} ${fmtNum(t.length_m)}×${fmtNum(t.width_m)}×${fmtNum(t.height_m)} m</span>` : ''}
        ${t.distance_km != null ? `<span class="pill">${icon('nav')} ${fmtNum(t.distance_km, 0)} km</span>` : ''}
      </div>
    </div>
    <div class="lcard-foot"><span class="price">${t.price_per_km ? `${fmtNum(t.price_per_km, 0)} ${esc(t.currency)}<small>/km</small>` : 'Kelishiladi'}</span>
      <span class="small muted">${t.available_from ? 'Bo\'sh: ' + fmtDate(t.available_from) : timeAgo(t.created_at)}</span></div>
  </div>`;
}

const emptyBox = (title, text, action = '') => `<div class="card empty"><div class="ic">${icon('search')}</div><h3>${title}</h3><p>${text}</p>${action}</div>`;
const skeletons = (n = 6) => `<div class="list-grid">${'<div class="skeleton"></div>'.repeat(n)}</div>`;

/* ===================== BOSH SAHIFA ===================== */
async function pageHome() {
  const app = $('#app');
  app.innerHTML = `
  <section class="hero"><div class="container">
    <div>
      <div class="hero-badge"><span>YANGI</span> Xaritada real vaqtda yuk va moshina qidiring</div>
      <h1>Yukingizga <span class="hl">moshina</span>,<br>moshinangizga <span class="hl2">yuk</span> — bir zumda</h1>
      <p class="lead">TuronYuk — yuk egalari va yuk tashuvchilarni to'g'ridan-to'g'ri bog'laydigan platforma. Vositachilarsiz, komissiyasiz, xarita orqali qulay qidiruv.</p>
      <div class="hero-cta">
        <a href="#/map?type=cargo" class="btn btn-primary btn-lg">${icon('box')} Yuk topish</a>
        <a href="#/map?type=truck" class="btn btn-light btn-lg">${icon('truck')} Moshina topish</a>
      </div>
    </div>
    <div class="hero-visual">
      <div class="hv-map">
        <svg viewBox="0 0 500 420" preserveAspectRatio="xMidYMid slice">
          <defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#F59E0B"/><stop offset="1" stop-color="#2DD4BF"/></linearGradient></defs>
          <g stroke="rgba(255,255,255,.09)" stroke-width="2" fill="none">
            <path d="M0 90 C120 70 180 150 300 120 S460 60 520 100"/><path d="M0 250 C90 230 170 300 280 270 S420 210 520 240"/>
            <path d="M120 0 C140 120 90 220 140 420"/><path d="M360 0 C330 130 400 260 350 420"/><path d="M0 360 C150 330 300 380 520 340"/>
          </g>
          <path class="route-anim" d="M90 320 C150 250 170 200 240 190 S360 150 400 90" stroke="url(#rg)" stroke-width="5" fill="none" stroke-linecap="round"/>
          <circle cx="90" cy="320" r="12" fill="#F59E0B"/><circle cx="90" cy="320" r="24" fill="#F59E0B" opacity=".2"/>
          <circle cx="400" cy="90" r="12" fill="#2DD4BF"/><circle cx="400" cy="90" r="24" fill="#2DD4BF" opacity=".2"/>
          <g fill="rgba(255,255,255,.55)"><circle cx="300" cy="300" r="5"/><circle cx="200" cy="110" r="5"/><circle cx="430" cy="250" r="5"/><circle cx="60" cy="150" r="5"/></g>
        </svg>
      </div>
      <div class="hv-card c1"><div class="ic ic-amber">${icon('box')}</div><div><b>Qurilish materiallari · 20 t</b><small>Toshkent → Samarqand</small></div></div>
      <div class="hv-card c2"><div class="ic ic-teal">${icon('truck')}</div><div><b>MAN TGX · Tentli 22 t</b><small>Hozir bo'sh · Navoiy</small></div></div>
    </div>
  </div></section>

  <div class="container search-panel">
    <div class="card search-card">
      <div style="padding:6px 6px 0"><div class="tabs" id="stabs">
        <button class="tab active" data-t="cargo">${icon('box')} Yuk qidiryapman</button>
        <button class="tab" data-t="truck">${icon('truck')} Moshina qidiryapman</button>
      </div></div>
      <form class="search-row" id="sform">
        <div class="field"><label id="l1">Qayerdan</label><input class="input" name="a" placeholder="Masalan: Toshkent"></div>
        <div class="field"><label id="l2">Qayerga</label><input class="input" name="b" placeholder="Masalan: Moskva"></div>
        <div class="field"><label>Kuzov turi</label><select class="input" name="body_type">${optList(BODY_TYPES, '', 'Barchasi')}</select></div>
        <div class="field"><label id="l3">Vazn (t) dan</label><input class="input" name="w" type="number" min="0" step="0.1" placeholder="0"></div>
        <div class="field"><label>&nbsp;</label><button class="btn btn-dark" style="height:46px">${icon('search')} Qidirish</button></div>
      </form>
    </div>
  </div>

  <section class="section" style="padding-top:40px"><div class="container">
    <div class="stats" id="stats">
      <div class="card stat"><div class="ic ic-amber">${icon('box')}</div><div><b data-k="cargos">—</b><span>Faol yuklar</span></div></div>
      <div class="card stat"><div class="ic ic-teal">${icon('truck')}</div><div><b data-k="trucks">—</b><span>Bo'sh moshinalar</span></div></div>
      <div class="card stat"><div class="ic ic-navy">${icon('users')}</div><div><b data-k="users">—</b><span>Foydalanuvchilar</span></div></div>
      <div class="card stat"><div class="ic ic-rose">${icon('okc')}</div><div><b data-k="deals">—</b><span>Kelishuvlar</span></div></div>
    </div>
  </div></section>

  <section class="section" style="padding-top:10px"><div class="container">
    <div style="text-align:center;margin-bottom:34px"><div class="eyebrow">Qanday ishlaydi</div><h2 style="font-size:34px">Ikki tomon uchun ham oddiy</h2></div>
    <div class="steps">
      <div class="card step-card">
        <h3><span class="stat"><span class="ic ic-amber" style="width:44px;height:44px">${icon('box')}</span></span>Yuk egalari uchun</h3>
        <ul class="step-list">
          <li><span class="step-num ic-amber">1</span><div><b>Ro'yxatdan o'ting</b><div class="muted small">Email orqali 30 soniyada</div></div></li>
          <li><span class="step-num ic-amber">2</span><div><b>Yukni e'lon qiling</b><div class="muted small">Vazn, hajm, o'lchamlar, marshrut — xaritada belgilang</div></div></li>
          <li><span class="step-num ic-amber">3</span><div><b>Xaritadan moshina toping</b><div class="muted small">Yaqin atrofdagi bo'sh moshinalarni ko'ring va taklif yuboring</div></div></li>
        </ul>
        <a href="#/register?role=shipper" class="btn btn-primary">Yuk e'lon qilish ${icon('arrow')}</a>
      </div>
      <div class="card step-card">
        <h3><span class="stat"><span class="ic ic-teal" style="width:44px;height:44px">${icon('truck')}</span></span>Moshina egalari uchun</h3>
        <ul class="step-list">
          <li><span class="step-num ic-teal">1</span><div><b>Ro'yxatdan o'ting</b><div class="muted small">Moshina egasi sifatida</div></div></li>
          <li><span class="step-num ic-teal">2</span><div><b>Moshinangizni qo'shing</b><div class="muted small">Rasmlar, yuk ko'tarish, kuzov o'lchamlari va joylashuv</div></div></li>
          <li><span class="step-num ic-teal">3</span><div><b>Xaritadan yuk toping</b><div class="muted small">Marshrutingizga mos yuklarni tanlang va bog'laning</div></div></li>
        </ul>
        <a href="#/register?role=carrier" class="btn btn-teal">Moshina qo'shish ${icon('arrow')}</a>
      </div>
    </div>
  </div></section>

  <section class="section" style="padding-top:20px"><div class="container">
    <div class="section-head"><div><div class="eyebrow">Yangi e'lonlar</div><h2>So'nggi yuklar</h2></div><a href="#/cargos" class="btn btn-ghost">Barchasi ${icon('arrow')}</a></div>
    <div id="lc">${skeletons(3)}</div>
  </div></section>

  <section class="section" style="padding-top:10px"><div class="container">
    <div class="section-head"><div><div class="eyebrow">Tayyor transport</div><h2>Bo'sh moshinalar</h2></div><a href="#/trucks" class="btn btn-ghost">Barchasi ${icon('arrow')}</a></div>
    <div id="lt">${skeletons(3)}</div>
  </div></section>

  <section class="section" style="padding-top:10px"><div class="container">
    <div style="text-align:center;margin-bottom:34px"><div class="eyebrow">Afzalliklar</div><h2 style="font-size:34px">Nega aynan TuronYuk?</h2></div>
    <div class="features">
      <div class="card feature"><div class="ic ic-teal">${icon('map')}</div><h4>Interaktiv xarita</h4><p>Yuklar va moshinalarni xaritada ko'ring, marshrut va masofani darhol bilib oling.</p></div>
      <div class="card feature"><div class="ic ic-amber">${icon('ruler')}</div><h4>To'liq xarakteristika</h4><p>Vazn, hajm, uzunlik, eni, balandligi, kuzov turi — hech narsa yashirin emas.</p></div>
      <div class="card feature"><div class="ic ic-navy">${icon('send')}</div><h4>Tezkor takliflar</h4><p>Bir tugma bilan taklif yuboring, qabul qilinganda kontaktlar ochiladi.</p></div>
      <div class="card feature"><div class="ic ic-rose">${icon('shield')}</div><h4>Nazorat ostida</h4><p>Barcha e'lonlar va foydalanuvchilar administrator tomonidan tekshiriladi.</p></div>
      <div class="card feature"><div class="ic ic-teal">${icon('nav')}</div><h4>Yaqin atrofdagilar</h4><p>Joylashuvingiz bo'yicha radius ichida qidiring — bo'sh yurishni kamaytiring.</p></div>
      <div class="card feature"><div class="ic ic-amber">${icon('zap')}</div><h4>Bepul va oson</h4><p>Ro'yxatdan o'tish va e'lon joylash mutlaqo bepul. Telefon va kompyuterda qulay.</p></div>
    </div>
  </div></section>

  <section class="section" style="padding-top:10px"><div class="container">
    <div class="card app-promo">
      <div class="app-icon"><img src="/icons/icon-192.png" alt="TuronYuk"></div>
      <div style="flex:1;min-width:240px"><div class="eyebrow">Mobil ilova</div><h2 style="font-size:28px">TuronYuk telefoningizda</h2>
        <div class="app-feats">
          <span>${icon('bell')} Yangi taklif kelsa darhol bildirishnoma</span>
          <span>${icon('nav')} Moshina joylashuvi GPS orqali avtomatik yangilanadi</span>
          <span>${icon('camera')} Moshina rasmini to'g'ridan-to'g'ri kameradan yuklash</span>
        </div></div>
      <div class="grid" style="gap:8px;min-width:220px">
        ${isStandalone() ? `<span class="pill ok" style="justify-content:center;padding:10px">${icon('check')} Ilova o'rnatilgan</span>` : `<button class="btn btn-primary btn-lg" onclick="installApp()">${icon('download')} Ilovani o'rnatish</button>`}
        <span class="small muted" style="text-align:center">Android · iPhone · Kompyuter — bepul</span>
      </div>
    </div>
  </div></section>

  <section class="section" style="padding-top:10px"><div class="container">
    <div class="cta-band"><div><h2>Bugunoq boshlang</h2><p>Minglab yuk va moshinalar orasidan o'zingizga mosini toping.</p></div>
      <div class="row wrap"><a href="#/register" class="btn btn-primary btn-lg">Bepul ro'yxatdan o'tish</a><a href="#/map" class="btn btn-light btn-lg">${icon('map')} Xaritani ochish</a></div></div>
  </div></section>`;

  let st = 'cargo';
  $$('#stabs .tab').forEach((b) => b.onclick = () => {
    $$('#stabs .tab').forEach((x) => x.classList.remove('active')); b.classList.add('active'); st = b.dataset.t;
    $('#l1').textContent = st === 'cargo' ? 'Qayerdan' : 'Moshina joylashuvi';
    $('#l2').parentElement.style.display = st === 'cargo' ? '' : 'none';
    $('#l3').textContent = st === 'cargo' ? 'Vazn (t) dan' : 'Yuk ko\'tarish (t) dan';
  });
  $('#sform').onsubmit = (e) => {
    e.preventDefault(); const f = formData(e.target); const p = new URLSearchParams();
    if (st === 'cargo') { if (f.a) p.set('from', f.a); if (f.b) p.set('to', f.b); if (f.w) p.set('min_weight', f.w); }
    else { if (f.a) p.set('q', f.a); if (f.w) p.set('min_capacity', f.w); }
    if (f.body_type) p.set('body_type', f.body_type);
    go(`/${st === 'cargo' ? 'cargos' : 'trucks'}?${p}`);
  };

  api('/stats').then((s) => $$('#stats [data-k]').forEach((el) => el.textContent = fmtNum(s[el.dataset.k], 0))).catch(() => {});
  api('/cargos?limit=6').then((r) => $('#lc').innerHTML = r.items.length ? `<div class="list-grid">${r.items.map(cargoCard).join('')}</div>` : emptyBox('Hozircha yuklar yo\'q', 'Birinchi bo\'lib yuk e\'lon qiling!')).catch(() => {});
  api('/trucks?limit=6').then((r) => $('#lt').innerHTML = r.items.length ? `<div class="list-grid">${r.items.map(truckCard).join('')}</div>` : emptyBox('Hozircha moshinalar yo\'q', 'Birinchi bo\'lib moshinangizni qo\'shing!')).catch(() => {});
}

/* ===================== RO'YXAT SAHIFASI ===================== */
async function pageList(kind, params) {
  const isC = kind === 'cargo';
  const P = Object.fromEntries(params);
  $('#app').innerHTML = `
  <div class="page-head"><div class="container">
    <div class="row wrap" style="justify-content:space-between">
      <div><h1>${isC ? 'Yuklar' : 'Moshinalar'}</h1><p>${isC ? 'Tashish uchun yuklar — marshrut, vazn va o\'lchamlar bilan' : 'Bo\'sh yuk moshinalari — xarakteristika va rasmlar bilan'}</p></div>
      <div class="row wrap">
        <a class="btn btn-light" href="#/map?type=${kind}">${icon('map')} Xaritada ko'rish</a>
        ${S.me && (isC ? can('shipper', 'admin') : can('carrier', 'admin')) ? `<a class="btn btn-primary" href="#/new/${kind}">${icon('plus')} ${isC ? 'Yuk e\'lon qilish' : 'Moshina qo\'shish'}</a>` : ''}
      </div>
    </div>
  </div></div>
  <div class="container page-body">
    <form class="card filters" id="flt">
      <div class="field"><label>Qidiruv</label><input class="input" name="q" value="${esc(P.q || '')}" placeholder="${isC ? 'Nomi, manzil...' : 'Marka, shahar, marshrut...'}"></div>
      ${isC ? `
        <div class="field"><label>Qayerdan</label><input class="input" name="from" value="${esc(P.from || '')}" placeholder="Shahar"></div>
        <div class="field"><label>Qayerga</label><input class="input" name="to" value="${esc(P.to || '')}" placeholder="Shahar"></div>
        <div class="field"><label>Kuzov</label><select class="input" name="body_type">${optList(BODY_TYPES, P.body_type, 'Barchasi')}</select></div>
        <div class="field"><label>Vazn, t (gacha)</label><input class="input" type="number" step="0.1" name="max_weight" value="${esc(P.max_weight || '')}" placeholder="∞"></div>`
    : `
        <div class="field"><label>Kuzov</label><select class="input" name="body_type">${optList(BODY_TYPES, P.body_type, 'Barchasi')}</select></div>
        <div class="field"><label>Yuk ko'tarish, t (dan)</label><input class="input" type="number" step="0.1" name="min_capacity" value="${esc(P.min_capacity || '')}"></div>
        <div class="field"><label>Hajm, m³ (dan)</label><input class="input" type="number" step="0.1" name="min_volume" value="${esc(P.min_volume || '')}"></div>
        <div class="field"><label>Uzunlik, m (dan)</label><input class="input" type="number" step="0.1" name="min_length" value="${esc(P.min_length || '')}"></div>`}
      <button class="btn btn-dark" style="height:46px">${icon('filter')} Saralash</button>
    </form>
    <div class="result-bar"><b id="cnt">Yuklanmoqda...</b>
      <select class="input" id="sort" style="width:auto">
        <option value="new">Eng yangilari</option><option value="price_asc">Narx: arzonidan</option>
        <option value="price_desc">Narx: qimmatidan</option><option value="weight_desc">${isC ? 'Vazn' : 'Yuk ko\'tarish'}: kattasidan</option>
      </select></div>
    <div id="res">${skeletons()}</div>
    <div class="pager" id="pager"></div>
  </div>`;
  if (P.sort) $('#sort').value = P.sort;
  const PER = 24;
  const page = Math.max(1, +P.page || 1);
  const build = (extra = {}) => {
    const f = { ...formData($('#flt')), sort: $('#sort').value, ...extra };
    const p = new URLSearchParams(); Object.entries(f).forEach(([k, v]) => { if (v && v !== 'new') p.set(k, v); });
    return p;
  };
  $('#flt').onsubmit = (e) => { e.preventDefault(); go(`/${kind}s?${build()}`); };
  $('#sort').onchange = () => go(`/${kind}s?${build()}`);

  const qp = new URLSearchParams(params); qp.delete('page'); qp.set('limit', PER); qp.set('offset', (page - 1) * PER);
  try {
    const r = await api(`/${kind}s?${qp}`);
    $('#cnt').textContent = `${fmtNum(r.total, 0)} ta e'lon topildi`;
    $('#res').innerHTML = r.items.length ? `<div class="list-grid">${r.items.map(isC ? cargoCard : truckCard).join('')}</div>`
      : emptyBox('Hech narsa topilmadi', 'Filtrlarni o\'zgartirib ko\'ring.');
    const pages = Math.ceil(r.total / PER);
    if (pages > 1) {
      let h = '';
      for (let i = 1; i <= pages && i <= 20; i++) h += `<a class="btn btn-sm ${i === page ? 'btn-dark' : 'btn-ghost'}" href="#/${kind}s?${build({ page: i })}">${i}</a>`;
      $('#pager').innerHTML = h;
    }
  } catch (e) { $('#res').innerHTML = emptyBox('Xatolik', esc(e.message)); }
}

/* ===================== XARITA SAHIFASI ===================== */
async function pageMap(params) {
  document.body.classList.add('no-footer');
  let type = params.get('type') || (S.me && S.me.role === 'shipper' ? 'truck' : 'cargo');
  $('#app').innerHTML = `
  <div class="map-page" id="mp">
    <aside class="map-side">
      <div class="side-head">
        <div class="tabs" style="width:100%"><button class="tab" style="flex:1;justify-content:center" data-t="cargo">${icon('box')} Yuklar</button><button class="tab" style="flex:1;justify-content:center" data-t="truck">${icon('truck')} Moshinalar</button></div>
        <form id="mf" class="grid" style="gap:10px">
          <div class="input-group"><input class="input" name="q" placeholder="Qidiruv: shahar, nom, marka..."><span class="suffix">${icon('search')}</span></div>
          <div class="grid g2" style="gap:10px">
            <select class="input" name="body_type">${optList(BODY_TYPES, '', 'Kuzov: barchasi')}</select>
            <input class="input" name="w" type="number" min="0" step="0.1" id="wfield">
          </div>
          <div class="grid g2" style="gap:10px">
            <select class="input" name="radius"><option value="">Radius: cheklanmagan</option><option value="25">25 km ichida</option><option value="50">50 km ichida</option><option value="100">100 km ichida</option><option value="300">300 km ichida</option><option value="700">700 km ichida</option></select>
            <button type="button" class="btn btn-ghost" id="near">${icon('locate')} Yaqinimda</button>
          </div>
          <button class="btn btn-dark">${icon('search')} Qidirish</button>
        </form>
        <div class="row small" style="justify-content:space-between"><b id="mcnt">—</b><span class="muted" id="mhint"></span></div>
      </div>
      <div class="side-list" id="mlist"></div>
    </aside>
    <div class="map-wrap"><div id="bigmap"></div></div>
    <button class="btn btn-dark map-toggle" id="mtog">${icon('map')} Xaritani ko'rsatish</button>
  </div>`;

  const map = makeMap($('#bigmap'), DEFAULT_CENTER, 6);
  let cluster = null; const routeLayer = L.layerGroup().addTo(map); const markers = {}; let meMarker = null;

  const setTab = () => {
    $$('.side-head .tab').forEach((b) => b.classList.toggle('active', b.dataset.t === type));
    $('#wfield').placeholder = type === 'cargo' ? 'Vazn gacha, t' : 'Ko\'taradi dan, t';
  };
  $$('.side-head .tab').forEach((b) => b.onclick = () => { type = b.dataset.t; history.replaceState(null, '', '#/map?type=' + type); setTab(); load(); });
  $('#mtog').onclick = () => {
    const mp = $('#mp'); mp.classList.toggle('show-map');
    $('#mtog').innerHTML = mp.classList.contains('show-map') ? `${icon('list')} Ro'yxatni ko'rsatish` : `${icon('map')} Xaritani ko'rsatish`;
    setTimeout(() => map.invalidateSize(), 50);
  };
  $('#near').onclick = () => {
    if (!navigator.geolocation) return toast('Brauzer joylashuvni qo\'llab-quvvatlamaydi', 'err');
    navigator.geolocation.getCurrentPosition((p) => {
      S.myPos = [p.coords.latitude, p.coords.longitude];
      if (meMarker) meMarker.remove();
      meMarker = L.marker(S.myPos, { icon: pinIcon('me') }).addTo(map).bindPopup('Siz shu yerdasiz');
      map.setView(S.myPos, 9);
      if (!$('#mf').radius.value) $('#mf').radius.value = '100';
      load();
    }, () => toast('Joylashuvni aniqlab bo\'lmadi. Brauzer ruxsatini tekshiring.', 'err'), { timeout: 10000 });
  };
  $('#mf').onsubmit = (e) => { e.preventDefault(); load(); };

  function popupHtml(it) {
    if (type === 'cargo') return `<div class="popup"><h4>${esc(it.title)}</h4>
      <div class="route"><span class="dot a"></span><span>${esc(it.from_address)}</span><span class="line"></span><span></span><span class="dot b"></span><span>${esc(it.to_address)}</span></div>
      <div class="specs"><span class="pill amber">${fmtNum(it.weight_t)} t</span>${it.volume_m3 ? `<span class="pill">${fmtNum(it.volume_m3)} m³</span>` : ''}${it.body_type ? `<span class="pill teal">${esc(it.body_type)}</span>` : ''}</div>
      <div class="row" style="justify-content:space-between"><b>${fmtPrice(it.price, it.currency)}</b><a class="btn btn-primary btn-sm" href="#/cargo/${it.id}">Batafsil</a></div></div>`;
    return `<div class="popup">${it.image_id ? `<img src="/api/images/${it.image_id}" alt="">` : ''}<h4>${esc(it.brand)} ${esc(it.model || '')}</h4>
      <div class="small muted">${esc(it.location_address)}</div>
      <div class="specs"><span class="pill amber">${fmtNum(it.capacity_t)} t</span>${it.volume_m3 ? `<span class="pill">${fmtNum(it.volume_m3)} m³</span>` : ''}<span class="pill teal">${esc(it.body_type)}</span></div>
      <div class="row" style="justify-content:space-between"><b>${it.price_per_km ? fmtNum(it.price_per_km, 0) + ' ' + esc(it.currency) + '/km' : 'Kelishiladi'}</b><a class="btn btn-teal btn-sm" href="#/truck/${it.id}">Batafsil</a></div></div>`;
  }

  function showRoute(it) {
    routeLayer.clearLayers();
    if (type !== 'cargo') return;
    L.marker([it.to_lat, it.to_lng], { icon: pinIcon('dest') }).addTo(routeLayer).bindTooltip('Tushirish: ' + it.to_address);
    L.polyline([[it.from_lat, it.from_lng], [it.to_lat, it.to_lng]], { color: '#0D9488', weight: 3, dashArray: '8 8' }).addTo(routeLayer);
  }

  function select(id, fly) {
    $$('#mlist .mini').forEach((x) => x.classList.toggle('active', +x.dataset.id === id));
    const m = markers[id]; if (!m) return;
    const it = m.item;
    if (fly) {
      if ($('#mp').classList.contains('show-map') === false && window.innerWidth <= 900) $('#mtog').click();
      cluster.zoomToShowLayer(m, () => m.openPopup());
    }
    showRoute(it);
    const el = $(`#mlist .mini[data-id="${id}"]`); if (el && !fly) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  async function load() {
    const f = formData($('#mf'));
    const p = new URLSearchParams({ limit: 500 });
    if (f.q) p.set('q', f.q);
    if (f.body_type) p.set('body_type', f.body_type);
    if (f.w) p.set(type === 'cargo' ? 'max_weight' : 'min_capacity', f.w);
    if (f.radius) {
      const c = S.myPos || [map.getCenter().lat, map.getCenter().lng];
      p.set('lat', c[0]); p.set('lng', c[1]); p.set('radius', f.radius); p.set('sort', 'distance');
      $('#mhint').textContent = S.myPos ? 'Joylashuvingizdan' : 'Xarita markazidan';
    } else $('#mhint').textContent = '';
    $('#mlist').innerHTML = '<div class="page-loader" style="min-height:200px"><div class="spinner"></div></div>';
    routeLayer.clearLayers();
    if (cluster) map.removeLayer(cluster);
    cluster = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 50, iconCreateFunction: (cl) => L.divIcon({ html: `<div><span>${cl.getChildCount()}</span></div>`, className: `marker-cluster marker-cluster-${cl.getChildCount() < 10 ? 'small' : cl.getChildCount() < 50 ? 'medium' : 'large'} ${type === 'cargo' ? 'cl-cargo' : ''}`, iconSize: [40, 40] }) });
    Object.keys(markers).forEach((k) => delete markers[k]);
    try {
      const r = await api(`/${type}s?${p}`);
      $('#mcnt').textContent = `${r.total} ta ${type === 'cargo' ? 'yuk' : 'moshina'}`;
      const items = r.items;
      items.forEach((it) => {
        const ll = type === 'cargo' ? [it.from_lat, it.from_lng] : [it.lat, it.lng];
        const m = L.marker(ll, { icon: pinIcon(type) }).bindPopup(popupHtml(it), { maxWidth: 280 });
        m.item = it; m.on('click', () => select(it.id, false));
        markers[it.id] = m; cluster.addLayer(m);
      });
      map.addLayer(cluster);
      if (items.length && !f.radius) {
        const b = L.latLngBounds(items.map((it) => (type === 'cargo' ? [it.from_lat, it.from_lng] : [it.lat, it.lng])));
        map.fitBounds(b.pad(0.15), { maxZoom: 11 });
      } else if (items.length && f.radius) {
        const c = S.myPos || map.getCenter();
        map.fitBounds(L.latLng(c).toBounds(+f.radius * 2000), { maxZoom: 11 });
      }
      $('#mlist').innerHTML = items.length ? items.map((it) => type === 'cargo'
        ? `<div class="mini" data-id="${it.id}"><div class="row" style="justify-content:space-between"><h4>${esc(it.title)}</h4><b class="small">${fmtPrice(it.price, it.currency)}</b></div>
            <div class="route"><span class="dot a"></span><span class="addr">${esc(it.from_address)}</span><span class="line"></span><span></span><span class="dot b"></span><span class="addr">${esc(it.to_address)}</span></div>
            <div class="specs"><span class="pill amber">${fmtNum(it.weight_t)} t</span>${it.volume_m3 ? `<span class="pill">${fmtNum(it.volume_m3)} m³</span>` : ''}${it.body_type ? `<span class="pill teal">${esc(it.body_type)}</span>` : ''}${it.distance_km != null ? `<span class="pill">${fmtNum(it.distance_km, 0)} km</span>` : ''}</div></div>`
        : `<div class="mini with-img" data-id="${it.id}">${it.image_id ? `<img class="thumb" src="/api/images/${it.image_id}" loading="lazy" alt="">` : `<div class="thumb">${icon('truck')}</div>`}
            <div style="display:grid;gap:6px;min-width:0"><h4>${esc(it.brand)} ${esc(it.model || '')}</h4><div class="small muted addr" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${icon('pin')} ${esc(it.location_address)}</div>
            <div class="specs"><span class="pill amber">${fmtNum(it.capacity_t)} t</span><span class="pill teal">${esc(it.body_type)}</span>${it.distance_km != null ? `<span class="pill">${fmtNum(it.distance_km, 0)} km</span>` : ''}</div></div></div>`).join('')
        : `<div class="empty"><div class="ic">${icon('search')}</div><b>Hech narsa topilmadi</b><p class="small">Filtrlarni o'zgartiring yoki radiusni kattalashtiring.</p></div>`;
      $$('#mlist .mini').forEach((el) => el.onclick = () => select(+el.dataset.id, true));
    } catch (e) { $('#mlist').innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
  }
  setTab(); load();
}

/* ===================== YUK TAFSILOTI ===================== */
function ownerActions(kind, it) {
  if (!S.me || (S.me.id !== it.user_id && S.me.role !== 'admin')) return '';
  return `<div class="card card-pad" style="margin-top:16px"><h4>${S.me.role === 'admin' && S.me.id !== it.user_id ? 'Admin boshqaruvi' : 'E\'lonni boshqarish'}</h4>
    <div class="row" style="margin-bottom:12px">Holat: ${statusPill(it.status)} <span class="muted small">· ${fmtNum(it.views, 0)} ko'rish</span></div>
    <div class="grid" style="gap:8px">
      ${it.status === 'active' ? `<button class="btn btn-primary" id="buy-top">${icon('rocket')} ${isTopItem(it) ? `TOPda ${fmtDate(it.top_until)} gacha — uzaytirish` : 'TOPga ko\'tarish'}</button>` : ''}
      <a class="btn btn-ghost" href="#/edit/${kind}/${it.id}">${icon('edit')} Tahrirlash</a>
      ${it.status === 'active' ? `<button class="btn btn-ghost" data-st="closed">${icon('lock')} Yopish (band)</button>` : it.status === 'closed' || S.me.role === 'admin' ? `<button class="btn btn-ghost" data-st="active">${icon('refresh')} Faollashtirish</button>` : ''}
      ${S.me.role === 'admin' && it.status !== 'blocked' ? `<button class="btn btn-ghost" data-st="blocked">${icon('block')} Bloklash</button>` : ''}
      <button class="btn btn-danger" id="del">${icon('trash')} O'chirish</button>
    </div></div>`;
}
function bindOwnerActions(kind, it) {
  $$('[data-st]').forEach((b) => b.onclick = async () => {
    try { await api(`/${kind}s/${it.id}/status`, { method: 'PATCH', body: { status: b.dataset.st } }); toast('Holat yangilandi'); route(); } catch (e) { if (e.code === 'LIMIT') limitModal(e.message); else toast(e.message, 'err'); }
  });
  const bt = $('#buy-top'); if (bt) bt.onclick = () => topModal(kind, it, () => route());
  const d = $('#del'); if (d) d.onclick = async () => {
    if (!(await confirmBox('E\'lonni butunlay o\'chirasizmi? Bu amalni qaytarib bo\'lmaydi.', 'O\'chirish'))) return;
    try { await api(`/${kind}s/${it.id}`, { method: 'DELETE' }); toast('E\'lon o\'chirildi'); go('/my'); } catch (e) { toast(e.message, 'err'); }
  };
}

function contactBlock(it, kind) {
  const phone = it.contact_phone || it.owner_phone;
  const offerFor = kind === 'cargo' ? ['carrier', 'admin'] : ['shipper', 'admin'];
  const isOwner = S.me && S.me.id === it.user_id;
  return `<div class="card card-pad owner-card">
    <div class="muted small" style="font-weight:700">${kind === 'cargo' ? 'TAKLIF QILINGAN NARX' : 'TARIF'}</div>
    <div style="font-size:30px;font-weight:800;letter-spacing:-.03em;margin:4px 0 16px">${kind === 'cargo' ? fmtPrice(it.price, it.currency) : (it.price_per_km ? `${fmtNum(it.price_per_km, 0)} ${esc(it.currency)}<span class="muted" style="font-size:16px">/km</span>` : 'Kelishiladi')}</div>
    ${kind === 'cargo' && it.payment_type ? `<div class="small muted" style="margin:-10px 0 16px">To'lov: ${esc(it.payment_type)}</div>` : ''}
    <div class="row" style="margin-bottom:16px"><span class="avatar" style="width:46px;height:46px;border-radius:13px">${initials(it.owner_name)}</span>
      <div><b>${esc(it.owner_name)}</b> ${proBadge(it.owner_pro)}<div class="small muted">${it.owner_company ? esc(it.owner_company) + ' · ' : ''}${fmtDate(it.owner_since)} dan beri</div></div></div>
    ${it.contact_hidden
    ? `<div class="contact-line">${icon('phone')} ${esc(phone || '—')}</div><a class="btn btn-dark btn-block" href="#/login?next=${encodeURIComponent(location.hash.slice(1))}">Raqamni ko'rish uchun kiring</a>`
    : `${phone ? `<a class="contact-line" href="tel:${esc(phone)}">${icon('phone')} ${esc(phone)}</a>` : ''}${it.owner_email ? `<a class="contact-line" href="mailto:${esc(it.owner_email)}">${icon('mail')} ${esc(it.owner_email)}</a>` : ''}`}
    ${S.me && !isOwner && offerFor.includes(S.me.role) && it.status === 'active' ? `<button class="btn ${kind === 'cargo' ? 'btn-primary' : 'btn-teal'} btn-block btn-lg" id="offer" style="margin-top:6px">${icon('send')} Taklif yuborish</button>` : ''}
    ${S.me && !isOwner && !offerFor.includes(S.me.role) ? `<p class="small muted" style="margin:10px 0 0">Taklif yuborish ${kind === 'cargo' ? 'moshina egalari' : 'yuk egalari'} uchun.</p>` : ''}
  </div>`;
}

async function offerModal(kind, it) {
  const attachKind = kind === 'cargo' ? 'truck' : 'cargo';
  let mine = [];
  try { mine = (await api(`/${attachKind}s?mine=1&limit=100`)).items.filter((x) => x.status === 'active'); } catch (e) { /* */ }
  modal({
    title: 'Taklif yuborish',
    body: `<div class="muted small">${kind === 'cargo' ? `Yuk: <b>${esc(it.title)}</b>` : `Moshina: <b>${esc(it.brand)} ${esc(it.model || '')}</b>`}</div>
      <div class="field"><label>${kind === 'cargo' ? 'Qaysi moshinangiz bilan?' : 'Qaysi yukingiz uchun?'}</label>
        <select class="input" id="of-att"><option value="">— Tanlanmagan —</option>${mine.map((m) => `<option value="${m.id}">${esc(attachKind === 'truck' ? `${m.brand} ${m.model || ''} · ${m.capacity_t} t` : `${m.title} · ${m.weight_t} t`)}</option>`).join('')}</select>
        ${!mine.length ? `<span class="small muted">Sizda faol ${attachKind === 'truck' ? 'moshina' : 'yuk'} e'loni yo'q — ixtiyoriy.</span>` : ''}</div>
      <div class="grid g2" style="grid-template-columns:2fr 1fr"><div class="field"><label>Narx taklifi</label><input class="input" id="of-price" type="number" min="0" placeholder="Ixtiyoriy"></div>
        <div class="field"><label>Valyuta</label><select class="input" id="of-cur">${optList(CURRENCIES, it.currency || 'UZS')}</select></div></div>
      <div class="field"><label>Xabar</label><textarea class="input" id="of-msg" placeholder="Salom! Men sizning ${kind === 'cargo' ? 'yukingizni olib keta olaman' : 'moshinangiz bilan yuk jo\'natmoqchiman'}..."></textarea></div>`,
    foot: `<button class="btn btn-ghost" data-close>Bekor qilish</button><button class="btn btn-primary" id="of-send">${icon('send')} Yuborish</button>`,
    onMount: (m, close) => $('#of-send', m).onclick = async (e) => {
      setBusy(e.currentTarget, true);
      try {
        await api('/offers', { method: 'POST', body: { target_type: kind, target_id: it.id, attach_id: $('#of-att').value, price: $('#of-price').value, currency: $('#of-cur').value, message: $('#of-msg').value } });
        close(); toast('Taklif yuborildi! Javobni "Takliflar" bo\'limida kuting.');
      } catch (er) { setBusy(e.currentTarget, false); if (er.code === 'LIMIT') { close(); limitModal(er.message); } else toast(er.message, 'err'); }
    },
  });
}

async function pageCargo(id) {
  let c;
  try { c = await api('/cargos/' + id); } catch (e) { $('#app').innerHTML = `<div class="container section">${emptyBox('E\'lon topilmadi', 'Bu e\'lon o\'chirilgan yoki yopilgan bo\'lishi mumkin.', '<a class="btn btn-dark" href="#/cargos">Yuklarga qaytish</a>')}</div>`; return; }
  const sp = (l, v) => `<div><span>${l}</span><b>${v}</b></div>`;
  $('#app').innerHTML = `
  <div class="page-head"><div class="container">
    <div class="crumbs"><a href="#/">Bosh sahifa</a> / <a href="#/cargos">Yuklar</a> / #${c.id}</div>
    <div class="row wrap"><h1>${esc(c.title)}</h1>${c.status !== 'active' ? statusPill(c.status) : ''}${c.is_dangerous ? `<span class="pill danger">${icon('alert')} Xavfli yuk</span>` : ''}</div>
    <p>${icon('pin')} ${esc(c.from_address)} &nbsp;→&nbsp; ${esc(c.to_address)}</p>
  </div></div>
  <div class="container page-body"><div class="detail">
    <div class="grid" style="gap:18px">
      <div class="card card-pad">
        <div class="dist-box" id="dist">${icon('route')} Masofa hisoblanmoqda...</div>
        <div class="detail-map" id="dmap"></div>
      </div>
      <div class="card card-pad"><h3>Yuk xususiyatlari</h3>
        <div class="spec-table">
          ${sp('Vazn', fmtNum(c.weight_t) + ' t')}${sp('Hajm', c.volume_m3 ? fmtNum(c.volume_m3) + ' m³' : '—')}${sp('Soni', c.quantity ? fmtNum(c.quantity, 0) + ' dona' : '—')}
          ${sp('Uzunlik', c.length_m ? fmtNum(c.length_m) + ' m' : '—')}${sp('Eni', c.width_m ? fmtNum(c.width_m) + ' m' : '—')}${sp('Balandlik', c.height_m ? fmtNum(c.height_m) + ' m' : '—')}
          ${sp('Yuk turi', esc(c.cargo_type || '—'))}${sp('Qadoqlash', esc(c.packaging || '—'))}${sp('Kerakli kuzov', esc(c.body_type || 'Farqi yo\'q'))}
          ${sp('Yuklash sanasi', fmtDate(c.load_date))}${sp('Harorat', esc(c.temperature || '—'))}${sp('Joylandi', timeAgo(c.created_at))}
        </div>
        ${c.description ? `<h4 style="margin-top:22px">Qo'shimcha ma'lumot</h4><p style="white-space:pre-wrap;margin:0">${esc(c.description)}</p>` : ''}
      </div>
    </div>
    <div>${contactBlock(c, 'cargo')}${ownerActions('cargo', c)}</div>
  </div></div>`;
  const map = makeMap($('#dmap'));
  const a = [c.from_lat, c.from_lng], b = [c.to_lat, c.to_lng];
  L.marker(a, { icon: pinIcon('cargo') }).addTo(map).bindTooltip('Yuklash: ' + c.from_address);
  L.marker(b, { icon: pinIcon('dest') }).addTo(map).bindTooltip('Tushirish: ' + c.to_address);
  map.fitBounds(L.latLngBounds([a, b]).pad(0.2));
  const layer = L.layerGroup().addTo(map);
  drawRoute(map, a, b, layer).then((r) => {
    $('#dist').innerHTML = `${icon('route')} ${r.real ? '' : '~'}${fmtNum(r.km, 0)} km${r.h ? ` · taxminan ${Math.floor(r.h)} soat ${Math.round((r.h % 1) * 60)} daqiqa yo'l` : ' (taxminiy)'}`;
  });
  bindOwnerActions('cargo', c);
  const o = $('#offer'); if (o) o.onclick = () => offerModal('cargo', c);
}

async function pageTruck(id) {
  let t;
  try { t = await api('/trucks/' + id); } catch (e) { $('#app').innerHTML = `<div class="container section">${emptyBox('E\'lon topilmadi', 'Bu e\'lon o\'chirilgan yoki yopilgan bo\'lishi mumkin.', '<a class="btn btn-dark" href="#/trucks">Moshinalarga qaytish</a>')}</div>`; return; }
  const sp = (l, v) => `<div><span>${l}</span><b>${v}</b></div>`;
  $('#app').innerHTML = `
  <div class="page-head"><div class="container">
    <div class="crumbs"><a href="#/">Bosh sahifa</a> / <a href="#/trucks">Moshinalar</a> / #${t.id}</div>
    <div class="row wrap"><h1>${esc(t.brand)} ${esc(t.model || '')}</h1>${t.status !== 'active' ? statusPill(t.status) : ''}<span class="pill teal">${esc(t.body_type)}</span></div>
    <p>${icon('pin')} ${esc(t.location_address)}</p>
  </div></div>
  <div class="container page-body"><div class="detail">
    <div class="grid" style="gap:18px">
      <div class="card card-pad">
        ${t.images.length ? `<div class="gallery-main"><img id="gmain" src="/api/images/${t.images[0]}" alt=""></div>
          ${t.images.length > 1 ? `<div class="thumbs">${t.images.map((im, i) => `<img src="/api/images/${im}" data-i="${im}" class="${i ? '' : 'active'}" alt="">`).join('')}</div>` : ''}`
    : `<div class="gallery-main truck-photo" style="aspect-ratio:16/7"><div class="ph">${icon('truck')}</div></div>`}
      </div>
      <div class="card card-pad"><h3>Moshina xarakteristikasi</h3>
        <div class="spec-table">
          ${sp('Yuk ko\'tarish', fmtNum(t.capacity_t) + ' t')}${sp('Kuzov hajmi', t.volume_m3 ? fmtNum(t.volume_m3) + ' m³' : '—')}${sp('Kuzov turi', esc(t.body_type))}
          ${sp('Uzunlik', t.length_m ? fmtNum(t.length_m) + ' m' : '—')}${sp('Eni', t.width_m ? fmtNum(t.width_m) + ' m' : '—')}${sp('Balandlik', t.height_m ? fmtNum(t.height_m) + ' m' : '—')}
          ${sp('Marka / model', esc(`${t.brand} ${t.model || ''}`))}${sp('Yili', t.year || '—')}${sp('Davlat raqami', esc(t.plate || '—'))}
          ${sp('Bo\'sh sanasi', t.available_from ? fmtDate(t.available_from) : 'Hozir')}${sp('GPS', t.has_gps ? '✓ Bor' : '—')}${sp('Sug\'urta', t.has_insurance ? '✓ Bor' : '—')}
        </div>
        ${t.preferred_routes ? `<h4 style="margin-top:22px">Afzal yo'nalishlar</h4><p style="margin:0">${esc(t.preferred_routes)}</p>` : ''}
        ${t.description ? `<h4 style="margin-top:22px">Qo'shimcha ma'lumot</h4><p style="white-space:pre-wrap;margin:0">${esc(t.description)}</p>` : ''}
      </div>
      <div class="card card-pad"><h3>Joylashuv</h3><div class="detail-map" id="dmap" style="height:300px"></div></div>
    </div>
    <div>${contactBlock(t, 'truck')}${ownerActions('truck', t)}</div>
  </div></div>`;
  $$('.thumbs img').forEach((im) => im.onclick = () => { $('#gmain').src = '/api/images/' + im.dataset.i; $$('.thumbs img').forEach((x) => x.classList.toggle('active', x === im)); });
  const map = makeMap($('#dmap'), [t.lat, t.lng], 11);
  L.marker([t.lat, t.lng], { icon: pinIcon('truck') }).addTo(map).bindTooltip(t.location_address);
  bindOwnerActions('truck', t);
  const o = $('#offer'); if (o) o.onclick = () => offerModal('truck', t);
}

/* ===================== JOYLASHUV TANLASH KOMPONENTI ===================== */
function pickerHtml(id, label, names, val = {}) {
  return `<div class="loc-picker" id="${id}">
    <div class="field"><label>${label} <span class="req">*</span></label>
      <div class="loc-search"><div class="row" style="gap:8px">
        <input class="input loc-q" name="${names.addr}" value="${esc(val.addr || '')}" placeholder="Manzilni yozing yoki xaritada bosing" autocomplete="off" required>
        <button type="button" class="btn btn-ghost loc-find" title="Qidirish">${icon('search')}</button>
        <button type="button" class="btn btn-ghost loc-me" title="Mening joylashuvim">${icon('locate')}</button>
      </div><div class="loc-results hidden"></div></div></div>
    <input type="hidden" name="${names.lat}" value="${val.lat ?? ''}"><input type="hidden" name="${names.lng}" value="${val.lng ?? ''}">
    <div class="loc-map"></div>
    <div class="loc-chosen ${val.lat ? 'ok' : ''}">${val.lat ? icon('check') + ' Belgilangan' : icon('pin') + ' Xaritada nuqtani bosing yoki manzilni qidiring'}</div>
  </div>`;
}

function mountPicker(id, names, kind) {
  const root = $('#' + id);
  const qIn = $('.loc-q', root), res = $('.loc-results', root), chosen = $('.loc-chosen', root);
  const latIn = $(`[name="${names.lat}"]`, root), lngIn = $(`[name="${names.lng}"]`, root);
  const has = latIn.value !== '';
  const map = makeMap($('.loc-map', root), has ? [+latIn.value, +lngIn.value] : DEFAULT_CENTER, has ? 12 : 6);
  let marker = null;
  function set(lat, lng, name, view) {
    latIn.value = lat.toFixed(6); lngIn.value = lng.toFixed(6);
    if (name !== undefined) qIn.value = name;
    if (marker) marker.setLatLng([lat, lng]);
    else { marker = L.marker([lat, lng], { icon: pinIcon(kind), draggable: true }).addTo(map); marker.on('dragend', () => { const p = marker.getLatLng(); set(p.lat, p.lng); reverse(p.lat, p.lng); }); }
    if (view) map.setView([lat, lng], 12);
    chosen.className = 'loc-chosen ok'; chosen.innerHTML = `${icon('check')} Belgilandi: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
  async function reverse(lat, lng) {
    try { const r = await api(`/reverse?lat=${lat}&lng=${lng}`); if (r.name) qIn.value = r.name; else if (!qIn.value) qIn.value = `${lat.toFixed(4)}, ${lng.toFixed(4)}`; } catch (e) { /* */ }
  }
  if (has) set(+latIn.value, +lngIn.value);
  map.on('click', (e) => { set(e.latlng.lat, e.latlng.lng); reverse(e.latlng.lat, e.latlng.lng); });
  async function search() {
    const s = qIn.value.trim(); if (s.length < 2) return;
    res.classList.remove('hidden'); res.innerHTML = '<div class="muted">Qidirilmoqda...</div>';
    try {
      const list = await api('/geocode?q=' + encodeURIComponent(s));
      res.innerHTML = list.length ? list.map((x, i) => `<div data-i="${i}">${icon('pin')} ${esc(x.name)}</div>`).join('') : '<div class="muted">Topilmadi. Xaritada nuqtani bosing.</div>';
      $$('[data-i]', res).forEach((el) => el.onclick = () => { const x = list[+el.dataset.i]; set(x.lat, x.lng, x.name, true); res.classList.add('hidden'); });
    } catch (e) { res.innerHTML = '<div class="muted">Xatolik</div>'; }
  }
  $('.loc-find', root).onclick = search;
  qIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); search(); } });
  qIn.addEventListener('input', debounce(() => { if (qIn.value.trim().length >= 3) search(); }, 700));
  document.addEventListener('click', (e) => { if (!root.contains(e.target)) res.classList.add('hidden'); });
  $('.loc-me', root).onclick = () => navigator.geolocation && navigator.geolocation.getCurrentPosition(
    (p) => { set(p.coords.latitude, p.coords.longitude, undefined, true); reverse(p.coords.latitude, p.coords.longitude); },
    () => toast('Joylashuvni aniqlab bo\'lmadi', 'err'));
}

/* ===================== YUK FORMASI ===================== */
async function pageCargoForm(id) {
  let c = {};
  if (id) { try { c = await api('/cargos/' + id); } catch (e) { toast(e.message, 'err'); return go('/my'); } }
  if (id && S.me.id !== c.user_id && S.me.role !== 'admin') return go('/');
  $('#app').innerHTML = `
  <div class="page-head"><div class="container"><div class="crumbs"><a href="#/my">Mening e'lonlarim</a> / ${id ? 'Tahrirlash' : 'Yangi yuk'}</div>
    <h1>${id ? 'Yukni tahrirlash' : 'Yuk e\'lon qilish'}</h1><p>Ma'lumotlarni qanchalik to'liq yozsangiz, shunchalik tez moshina topiladi</p></div></div>
  <div class="container page-body" style="max-width:980px">
    <form id="cf">
      <div class="card form-section"><h3><span class="n">1</span> Asosiy ma'lumot</h3>
        <div class="grid g2">
          <div class="field span2"><label>Yuk nomi <span class="req">*</span></label><input class="input" name="title" required maxlength="200" value="${esc(c.title || '')}" placeholder="Masalan: Sement qoplarda, 20 tonna"></div>
          <div class="field"><label>Yuk turi</label><select class="input" name="cargo_type">${optList(CARGO_TYPES, c.cargo_type, 'Tanlang')}</select></div>
          <div class="field"><label>Qadoqlash</label><input class="input" name="packaging" value="${esc(c.packaging || '')}" placeholder="Qop, paleta, quti, quyma..."></div>
          <div class="field"><label>Soni (dona / paleta)</label><input class="input" type="number" min="0" name="quantity" value="${c.quantity ?? ''}"></div>
          <div class="field" style="justify-content:end"><label class="check"><input type="checkbox" name="is_dangerous" ${c.is_dangerous ? 'checked' : ''}> Xavfli yuk (ADR)</label></div>
        </div></div>

      <div class="card form-section"><h3><span class="n">2</span> Marshrut</h3>
        <div class="grid g2">
          ${pickerHtml('pk-from', 'Yuklash joyi', { addr: 'from_address', lat: 'from_lat', lng: 'from_lng' }, { addr: c.from_address, lat: c.from_lat, lng: c.from_lng })}
          ${pickerHtml('pk-to', 'Tushirish joyi', { addr: 'to_address', lat: 'to_lat', lng: 'to_lng' }, { addr: c.to_address, lat: c.to_lat, lng: c.to_lng })}
          <div class="field"><label>Yuklash sanasi</label><input class="input" type="date" name="load_date" value="${isoDate(c.load_date)}"></div>
        </div></div>

      <div class="card form-section"><h3><span class="n">3</span> Vazn va o'lchamlar</h3>
        <div class="grid g3">
          <div class="field"><label>Vazn <span class="req">*</span></label><div class="input-group"><input class="input" type="number" step="0.01" min="0" name="weight_t" required value="${c.weight_t ?? ''}"><span class="suffix">tonna</span></div></div>
          <div class="field"><label>Hajm</label><div class="input-group"><input class="input" type="number" step="0.01" min="0" name="volume_m3" id="vol" value="${c.volume_m3 ?? ''}"><span class="suffix">m³</span></div></div>
          <div class="field"><label>Kerakli kuzov turi</label><select class="input" name="body_type">${optList(BODY_TYPES, c.body_type, 'Farqi yo\'q')}</select></div>
          <div class="field"><label>Uzunlik</label><div class="input-group"><input class="input dim" type="number" step="0.01" min="0" name="length_m" value="${c.length_m ?? ''}"><span class="suffix">m</span></div></div>
          <div class="field"><label>Eni</label><div class="input-group"><input class="input dim" type="number" step="0.01" min="0" name="width_m" value="${c.width_m ?? ''}"><span class="suffix">m</span></div></div>
          <div class="field"><label>Balandlik</label><div class="input-group"><input class="input dim" type="number" step="0.01" min="0" name="height_m" value="${c.height_m ?? ''}"><span class="suffix">m</span></div></div>
          <div class="field"><label>Harorat rejimi</label><input class="input" name="temperature" value="${esc(c.temperature || '')}" placeholder="Masalan: +2…+6 °C"></div>
          <div class="field span2"><span class="small muted" id="volhint" style="margin-top:28px"></span></div>
        </div></div>

      <div class="card form-section"><h3><span class="n">4</span> Narx va aloqa</h3>
        <div class="grid g3">
          <div class="field"><label>Narx</label><input class="input" type="number" min="0" name="price" value="${c.price ?? ''}" placeholder="Bo'sh = kelishiladi"></div>
          <div class="field"><label>Valyuta</label><select class="input" name="currency">${optList(CURRENCIES, c.currency || 'UZS')}</select></div>
          <div class="field"><label>To'lov turi</label><select class="input" name="payment_type">${optList(PAYMENTS, c.payment_type, 'Tanlang')}</select></div>
          <div class="field"><label>Aloqa telefoni</label><input class="input" name="contact_phone" value="${esc(c.contact_phone || S.me.phone || '')}" placeholder="+998 90 123 45 67"></div>
          <div class="field span2"><label>Qo'shimcha ma'lumot</label><textarea class="input" name="description" maxlength="3000" placeholder="Yuklash shartlari, talablar va boshqalar">${esc(c.description || '')}</textarea></div>
        </div></div>
      <div class="err-box hidden" id="ferr"></div>
      <div class="form-actions"><a class="btn btn-ghost" href="#/my">Bekor qilish</a><button class="btn btn-primary btn-lg" id="fsave">${icon('check')} ${id ? 'Saqlash' : 'E\'lon qilish'}</button></div>
    </form>
  </div>`;
  mountPicker('pk-from', { addr: 'from_address', lat: 'from_lat', lng: 'from_lng' }, 'cargo');
  mountPicker('pk-to', { addr: 'to_address', lat: 'to_lat', lng: 'to_lng' }, 'dest');
  const calc = () => {
    const [l, w, h] = $$('.dim').map((x) => parseFloat(x.value));
    $('#volhint').textContent = l && w && h ? `O'lchamlar bo'yicha hajm: ${fmtNum(l * w * h)} m³` + (!$('#vol').value ? ' (avtomatik kiritiladi)' : '') : '';
  };
  $$('.dim').forEach((x) => x.addEventListener('input', calc)); calc();
  $('#cf').onsubmit = async (e) => {
    e.preventDefault();
    const d = formData(e.target);
    if (!d.volume_m3 && d.length_m && d.width_m && d.height_m) d.volume_m3 = (d.length_m * d.width_m * d.height_m).toFixed(2);
    const err = !d.from_lat ? 'Yuklash joyini xaritada belgilang' : !d.to_lat ? 'Tushirish joyini xaritada belgilang' : '';
    if (err) { $('#ferr').textContent = err; $('#ferr').classList.remove('hidden'); return; }
    setBusy($('#fsave'), true, 'Saqlanmoqda...');
    try {
      const r = await api(id ? '/cargos/' + id : '/cargos', { method: id ? 'PUT' : 'POST', body: d });
      toast(id ? 'O\'zgarishlar saqlandi' : 'Yuk e\'lon qilindi!'); go('/cargo/' + r.id);
    } catch (er) { setBusy($('#fsave'), false); if (er.code === 'LIMIT') return limitModal(er.message); $('#ferr').textContent = er.message; $('#ferr').classList.remove('hidden'); }
  };
}

/* ===================== MOSHINA FORMASI ===================== */
async function resizeImage(file) {
  try {
    const img = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((r) => c.toBlob((b) => r(b || file), 'image/jpeg', 0.85));
  } catch (e) { return file; }
}

async function pageTruckForm(id) {
  let t = { images: [] };
  if (id) { try { t = await api('/trucks/' + id); } catch (e) { toast(e.message, 'err'); return go('/my'); } }
  if (id && S.me.id !== t.user_id && S.me.role !== 'admin') return go('/');
  const newFiles = []; const removed = new Set();
  $('#app').innerHTML = `
  <div class="page-head"><div class="container"><div class="crumbs"><a href="#/my">Mening e'lonlarim</a> / ${id ? 'Tahrirlash' : 'Yangi moshina'}</div>
    <h1>${id ? 'Moshinani tahrirlash' : 'Moshina qo\'shish'}</h1><p>Rasmlar va aniq xarakteristikalar ko'proq mijoz olib keladi</p></div></div>
  <div class="container page-body" style="max-width:980px">
    <form id="tf">
      <div class="card form-section"><h3><span class="n">1</span> Moshina</h3>
        <div class="grid g3">
          <div class="field"><label>Marka <span class="req">*</span></label><input class="input" name="brand" required value="${esc(t.brand || '')}" placeholder="MAN, Volvo, Isuzu, Kamaz..." list="brands"><datalist id="brands">${['MAN', 'Volvo', 'Mercedes-Benz', 'Scania', 'DAF', 'Renault', 'Iveco', 'Kamaz', 'MAZ', 'Isuzu', 'Howo', 'Shacman', 'FAW', 'Foton', 'Hyundai', 'GAZ'].map((b) => `<option value="${b}">`).join('')}</datalist></div>
          <div class="field"><label>Model</label><input class="input" name="model" value="${esc(t.model || '')}" placeholder="TGX 18.440"></div>
          <div class="field"><label>Ishlab chiqarilgan yil</label><input class="input" type="number" min="1950" max="${new Date().getFullYear() + 1}" name="year" value="${t.year ?? ''}"></div>
          <div class="field"><label>Kuzov turi <span class="req">*</span></label><select class="input" name="body_type" required>${optList(BODY_TYPES, t.body_type, 'Tanlang')}</select></div>
          <div class="field"><label>Davlat raqami</label><input class="input" name="plate" value="${esc(t.plate || '')}" placeholder="01 A 123 BC"></div>
        </div></div>

      <div class="card form-section"><h3><span class="n">2</span> Xarakteristika</h3>
        <div class="grid g3">
          <div class="field"><label>Yuk ko'tarish <span class="req">*</span></label><div class="input-group"><input class="input" type="number" step="0.01" min="0" name="capacity_t" required value="${t.capacity_t ?? ''}"><span class="suffix">tonna</span></div></div>
          <div class="field"><label>Kuzov hajmi</label><div class="input-group"><input class="input" type="number" step="0.01" min="0" name="volume_m3" value="${t.volume_m3 ?? ''}"><span class="suffix">m³</span></div></div>
          <div></div>
          <div class="field"><label>Kuzov uzunligi</label><div class="input-group"><input class="input" type="number" step="0.01" min="0" name="length_m" value="${t.length_m ?? ''}"><span class="suffix">m</span></div></div>
          <div class="field"><label>Kuzov eni</label><div class="input-group"><input class="input" type="number" step="0.01" min="0" name="width_m" value="${t.width_m ?? ''}"><span class="suffix">m</span></div></div>
          <div class="field"><label>Kuzov balandligi</label><div class="input-group"><input class="input" type="number" step="0.01" min="0" name="height_m" value="${t.height_m ?? ''}"><span class="suffix">m</span></div></div>
          <label class="check"><input type="checkbox" name="has_gps" ${t.has_gps ? 'checked' : ''}> GPS kuzatuv bor</label>
          <label class="check"><input type="checkbox" name="has_insurance" ${t.has_insurance ? 'checked' : ''}> Yuk sug'urtasi bor</label>
        </div></div>

      <div class="card form-section"><h3><span class="n">3</span> Joylashuv va yo'nalish</h3>
        <div class="grid g2">
          <div class="span2">${pickerHtml('pk-loc', 'Moshina hozir qayerda', { addr: 'location_address', lat: 'lat', lng: 'lng' }, { addr: t.location_address, lat: t.lat, lng: t.lng })}</div>
          <label class="check span2 auto-loc"><input type="checkbox" name="auto_location" ${t.auto_location ? 'checked' : ''}>
            <span>${icon('nav')} <b>Ilovani ochganimda joylashuvni GPS orqali avtomatik yangilash</b><br><span class="small muted">Har safar ilovani ochganingizda (10 daqiqada bir marta) moshina xaritadagi joyi o'zi yangilanadi${t.location_updated_at ? ` · oxirgi: ${timeAgo(t.location_updated_at)}` : ''}</span></span></label>
          <div class="field"><label>Qachondan bo'sh</label><input class="input" type="date" name="available_from" value="${isoDate(t.available_from)}"></div>
          <div class="field"><label>Afzal yo'nalishlar</label><input class="input" name="preferred_routes" value="${esc(t.preferred_routes || '')}" placeholder="Toshkent — Moskva, O'zbekiston bo'ylab..."></div>
        </div></div>

      <div class="card form-section"><h3><span class="n">4</span> Rasmlar <span class="muted small" style="font-weight:600">(8 tagacha)</span></h3>
        <div class="upload-btns">
          <label class="uploader" for="cam"><div class="ic ic-amber" style="width:52px;height:52px;border-radius:14px;display:grid;place-items:center;margin:0 auto 10px">${icon('camera')}</div>
            <b>Kameradan rasmga olish</b><div class="small muted">Telefon kamerasi ochiladi</div></label>
          <label class="uploader" for="imgs"><div class="ic ic-teal" style="width:52px;height:52px;border-radius:14px;display:grid;place-items:center;margin:0 auto 10px">${icon('image')}</div>
            <b>Galereyadan tanlash</b><div class="small muted">Bir nechtasini birdan · avtomatik siqiladi</div></label>
        </div>
        <input type="file" id="cam" accept="image/*" capture="environment" hidden>
        <input type="file" id="imgs" accept="image/*" multiple hidden>
        <div class="previews" id="pv"></div>
      </div>

      <div class="card form-section"><h3><span class="n">5</span> Narx va aloqa</h3>
        <div class="grid g3">
          <div class="field"><label>Narx (1 km uchun)</label><input class="input" type="number" min="0" name="price_per_km" value="${t.price_per_km ?? ''}" placeholder="Bo'sh = kelishiladi"></div>
          <div class="field"><label>Valyuta</label><select class="input" name="currency">${optList(CURRENCIES, t.currency || 'UZS')}</select></div>
          <div class="field"><label>Aloqa telefoni</label><input class="input" name="contact_phone" value="${esc(t.contact_phone || S.me.phone || '')}" placeholder="+998 90 123 45 67"></div>
          <div class="field span-all"><label>Qo'shimcha ma'lumot</label><textarea class="input" name="description" maxlength="3000" placeholder="Haydovchi tajribasi, qo'shimcha jihozlar, shartlar...">${esc(t.description || '')}</textarea></div>
        </div></div>
      <div class="err-box hidden" id="ferr"></div>
      <div class="form-actions"><a class="btn btn-ghost" href="#/my">Bekor qilish</a><button class="btn btn-teal btn-lg" id="fsave">${icon('check')} ${id ? 'Saqlash' : 'Moshinani qo\'shish'}</button></div>
    </form>
  </div>`;
  mountPicker('pk-loc', { addr: 'location_address', lat: 'lat', lng: 'lng' }, 'truck');

  const renderPv = () => {
    const existing = t.images.filter((i) => !removed.has(i));
    $('#pv').innerHTML = existing.map((i) => `<div class="pv"><img src="/api/images/${i}"><button type="button" data-old="${i}">${icon('x')}</button></div>`).join('')
      + newFiles.map((f, i) => `<div class="pv"><img src="${f.url}"><button type="button" data-new="${i}">${icon('x')}</button></div>`).join('');
    $$('[data-old]').forEach((b) => b.onclick = () => { removed.add(+b.dataset.old); renderPv(); });
    $$('[data-new]').forEach((b) => b.onclick = () => { URL.revokeObjectURL(newFiles[+b.dataset.new].url); newFiles.splice(+b.dataset.new, 1); renderPv(); });
  };
  renderPv();
  $('#imgs').onchange = $('#cam').onchange = async (e) => {
    for (const f of e.target.files) {
      if (!/^image\//.test(f.type)) continue;
      if (t.images.filter((i) => !removed.has(i)).length + newFiles.length >= 8) { toast('Ko\'pi bilan 8 ta rasm', 'err'); break; }
      const blob = await resizeImage(f);
      newFiles.push({ blob, url: URL.createObjectURL(blob) });
    }
    e.target.value = ''; renderPv();
  };
  $('#tf').onsubmit = async (e) => {
    e.preventDefault();
    const d = formData(e.target);
    if (!d.lat) { $('#ferr').textContent = 'Moshina joylashuvini xaritada belgilang'; $('#ferr').classList.remove('hidden'); return; }
    const fd = new FormData();
    Object.entries(d).forEach(([k, v]) => fd.append(k, v));
    newFiles.forEach((f, i) => fd.append('images', f.blob, `photo${i}.jpg`));
    if (removed.size) fd.append('remove_images', [...removed].join(','));
    setBusy($('#fsave'), true, 'Saqlanmoqda...');
    try {
      const r = await api(id ? '/trucks/' + id : '/trucks', { method: id ? 'PUT' : 'POST', body: fd });
      toast(id ? 'O\'zgarishlar saqlandi' : 'Moshina qo\'shildi!'); go('/truck/' + r.id);
    } catch (er) { setBusy($('#fsave'), false); if (er.code === 'LIMIT') return limitModal(er.message); $('#ferr').textContent = er.message; $('#ferr').classList.remove('hidden'); }
  };
}

/* ===================== MENING E'LONLARIM ===================== */
async function pageMy(params) {
  const me = S.me;
  const kinds = me.role === 'shipper' ? ['cargo'] : me.role === 'carrier' ? ['truck'] : ['cargo', 'truck'];
  let tab = params.get('tab') || kinds[0];
  if (!kinds.includes(tab)) tab = kinds[0];
  $('#app').innerHTML = `
  <div class="page-head"><div class="container"><div class="row wrap" style="justify-content:space-between">
    <div><h1>Mening e'lonlarim</h1><p>E'lonlaringizni boshqaring, yoping yoki tahrirlang</p></div>
    <div class="row wrap">${tab === 'truck' ? `<button class="btn btn-light" id="locnow">${icon('nav')} Joylashuvni yangilash</button>` : ''}
    <a class="btn btn-primary" href="#/new/${tab}">${icon('plus')} ${tab === 'cargo' ? 'Yuk e\'lon qilish' : 'Moshina qo\'shish'}</a></div></div></div></div>
  <div class="container page-body">
    ${kinds.length > 1 ? `<div class="card" style="padding:8px;margin-bottom:16px;display:inline-flex"><div class="tabs">${kinds.map((k) => `<a class="tab ${k === tab ? 'active' : ''}" href="#/my?tab=${k}">${icon(k === 'cargo' ? 'box' : 'truck')} ${k === 'cargo' ? 'Yuklarim' : 'Moshinalarim'}</a>`).join('')}</div></div>` : ''}
    <div id="myl">${skeletons(3)}</div>
  </div>`;
  const ln = $('#locnow'); if (ln) ln.onclick = async () => { setBusy(ln, true, 'GPS...'); const r = await autoLocate(true); setBusy(ln, false); if (r && r.updated) route(); };
  const r = await api(`/${tab}s?mine=1&limit=200`);
  if (!r.items.length) {
    $('#myl').innerHTML = emptyBox('Hali e\'lonlar yo\'q', tab === 'cargo' ? 'Birinchi yukingizni e\'lon qiling va moshina toping.' : 'Moshinangizni qo\'shing va yuk topishni boshlang.',
      `<a class="btn btn-primary" href="#/new/${tab}">${icon('plus')} Boshlash</a>`);
    return;
  }
  $('#myl').innerHTML = `<div class="card table-wrap"><table class="tbl"><thead><tr><th>E'lon</th><th>${tab === 'cargo' ? 'Vazn' : 'Yuk ko\'tarish'}</th><th>Narx</th><th>Holat</th><th>Ko'rishlar</th><th>Sana</th><th></th></tr></thead><tbody>
    ${r.items.map((x) => `<tr>
      <td><a href="#/${tab}/${x.id}"><b>${esc(tab === 'cargo' ? x.title : `${x.brand} ${x.model || ''}`)}</b></a><div class="small muted">${esc(tab === 'cargo' ? `${x.from_address.split(',')[0]} → ${x.to_address.split(',')[0]}` : x.location_address.split(',').slice(0, 2).join(','))}</div></td>
      <td>${fmtNum(tab === 'cargo' ? x.weight_t : x.capacity_t)} t</td>
      <td>${tab === 'cargo' ? fmtPrice(x.price, x.currency) : (x.price_per_km ? fmtNum(x.price_per_km, 0) + ' ' + esc(x.currency) + '/km' : 'Kelishiladi')}</td>
      <td>${statusPill(x.status)} ${topBadge(x)}</td><td>${fmtNum(x.views, 0)}</td><td class="small">${fmtDate(x.created_at)}</td>
      <td><div class="actions">
        ${x.status === 'active' ? `<button class="btn btn-sm ${isTopItem(x) ? 'btn-ghost' : 'btn-primary'}" data-top="${x.id}" title="TOPga ko'tarish">${icon('rocket')} ${isTopItem(x) ? 'Uzaytirish' : 'TOP'}</button>` : ''}
        <a class="btn btn-ghost btn-sm" href="#/edit/${tab}/${x.id}" title="Tahrirlash">${icon('edit')}</a>
        ${x.status === 'active' ? `<button class="btn btn-ghost btn-sm" data-s="closed" data-id="${x.id}">${icon('lock')} Yopish</button>` : x.status === 'closed' ? `<button class="btn btn-ghost btn-sm" data-s="active" data-id="${x.id}">${icon('refresh')} Ochish</button>` : ''}
        <button class="btn btn-danger btn-sm" data-del="${x.id}" title="O'chirish">${icon('trash')}</button>
      </div></td></tr>`).join('')}</tbody></table></div>`;
  $$('[data-top]').forEach((b) => b.onclick = () => topModal(tab, r.items.find((x) => x.id === +b.dataset.top), () => route()));
  $$('[data-s]').forEach((b) => b.onclick = async () => { try { await api(`/${tab}s/${b.dataset.id}/status`, { method: 'PATCH', body: { status: b.dataset.s } }); toast('Holat yangilandi'); route(); } catch (e) { if (e.code === 'LIMIT') limitModal(e.message); else toast(e.message, 'err'); } });
  $$('[data-del]').forEach((b) => b.onclick = async () => {
    if (!(await confirmBox('E\'lonni o\'chirasizmi?', 'O\'chirish'))) return;
    try { await api(`/${tab}s/${b.dataset.del}`, { method: 'DELETE' }); toast('O\'chirildi'); route(); } catch (e) { toast(e.message, 'err'); }
  });
}

/* ===================== TAKLIFLAR ===================== */
async function pageOffers(params) {
  const box = params.get('box') === 'sent' ? 'sent' : 'inbox';
  $('#app').innerHTML = `
  <div class="page-head"><div class="container"><h1>Takliflar</h1><p>Sizga kelgan va siz yuborgan takliflar</p></div></div>
  <div class="container page-body" style="max-width:900px">
    <div class="card" style="padding:8px;margin-bottom:16px;display:inline-flex"><div class="tabs">
      <a class="tab ${box === 'inbox' ? 'active' : ''}" href="#/offers">${icon('inbox')} Kelganlar</a>
      <a class="tab ${box === 'sent' ? 'active' : ''}" href="#/offers?box=sent">${icon('send')} Yuborilganlar</a></div></div>
    <div id="push-nudge"></div>
    <div id="ol" class="grid" style="gap:12px">${skeletons(2)}</div>
  </div>`;
  pushEnabled().then((on) => {
    if (on || IN_APP || !$('#push-nudge')) return;
    const iosNeedsInstall = isIOS() && !isStandalone();
    if (!iosNeedsInstall && (!pushSupported() || Notification.permission === 'denied')) return;
    $('#push-nudge').innerHTML = `<div class="card nudge">${icon('bell')}<div style="flex:1"><b>Yangi takliflarni o'tkazib yubormang</b><div class="small muted">${iosNeedsInstall ? 'iPhone\'da bildirishnoma uchun ilovani bosh ekranga o\'rnating' : 'Taklif kelganda telefoningizga darhol xabar keladi'}</div></div>
      <button class="btn btn-dark btn-sm" id="nudge-btn">${iosNeedsInstall ? 'O\'rnatish' : 'Yoqish'}</button></div>`;
    $('#nudge-btn').onclick = async () => {
      if (iosNeedsInstall) return installApp();
      try { await enablePush(); toast('Bildirishnomalar yoqildi!'); $('#push-nudge').innerHTML = ''; } catch (e) { toast(e.message, 'err'); }
    };
  });
  const r = await api('/offers?box=' + box);
  S.unread = box === 'inbox' ? 0 : S.unread; renderHeader();
  if (!r.items.length) { $('#ol').innerHTML = emptyBox('Takliflar yo\'q', box === 'inbox' ? 'Sizga hali taklif kelmagan.' : 'Siz hali taklif yubormagansiz. Xaritadan mos e\'lonni toping!', '<a class="btn btn-dark" href="#/map">Xaritani ochish</a>'); return; }
  $('#ol').innerHTML = r.items.map((o) => `<div class="card offer">
    <span class="avatar" style="width:46px;height:46px;border-radius:13px">${initials(o.other_name)}</span>
    <div>
      <div class="row wrap" style="gap:8px"><b>${esc(o.other_name)}</b>${o.other_company ? `<span class="muted small">${esc(o.other_company)}</span>` : ''}${statusPill(o.status)}<span class="small muted">${timeAgo(o.created_at)}</span></div>
      <div class="small" style="margin-top:6px">
        ${o.cargo_id ? `<a href="#/cargo/${o.cargo_id}" class="pill amber">${icon('box')} ${esc(o.cargo_title || 'Yuk')} ${o.weight_t ? '· ' + fmtNum(o.weight_t) + ' t' : ''}</a>` : ''}
        ${o.truck_id ? `<a href="#/truck/${o.truck_id}" class="pill teal">${icon('truck')} ${esc(`${o.truck_brand || ''} ${o.truck_model || ''}`)} ${o.capacity_t ? '· ' + fmtNum(o.capacity_t) + ' t' : ''}</a>` : ''}
      </div>
      ${o.message ? `<div class="msg">${esc(o.message)}</div>` : ''}
      ${o.price ? `<div style="margin-top:8px;font-weight:800">${icon('money')} ${fmtNum(o.price, 0)} ${esc(o.currency)}</div>` : ''}
      ${o.other_phone || o.other_email ? `<div class="row wrap" style="margin-top:10px">${o.other_phone ? `<a class="pill ok" href="tel:${esc(o.other_phone)}">${icon('phone')} ${esc(o.other_phone)}</a>` : ''}${o.other_email ? `<a class="pill" href="mailto:${esc(o.other_email)}">${icon('mail')} ${esc(o.other_email)}</a>` : ''}</div>`
    : box === 'sent' && o.status === 'pending' ? '<div class="small muted" style="margin-top:8px">Taklif qabul qilinganda aloqa ma\'lumotlari ochiladi.</div>' : ''}
    </div>
    <div class="grid" style="gap:6px">
      ${box === 'inbox' && o.status === 'pending' ? `<button class="btn btn-teal btn-sm" data-a="accepted" data-id="${o.id}">${icon('check')} Qabul qilish</button><button class="btn btn-danger btn-sm" data-a="rejected" data-id="${o.id}">${icon('x')} Rad etish</button>` : ''}
      ${box === 'sent' && o.status === 'pending' ? `<button class="btn btn-ghost btn-sm" data-cancel="${o.id}">Bekor qilish</button>` : ''}
    </div></div>`).join('');
  $$('[data-a]').forEach((b) => b.onclick = async () => { try { await api('/offers/' + b.dataset.id, { method: 'PATCH', body: { status: b.dataset.a } }); toast(b.dataset.a === 'accepted' ? 'Taklif qabul qilindi' : 'Taklif rad etildi'); route(); } catch (e) { toast(e.message, 'err'); } });
  $$('[data-cancel]').forEach((b) => b.onclick = async () => { await api('/offers/' + b.dataset.cancel, { method: 'DELETE' }); toast('Taklif bekor qilindi'); route(); });
}

/* ===================== PROFIL ===================== */
function pageProfile() {
  const me = S.me;
  $('#app').innerHTML = `
  <div class="page-head"><div class="container"><h1>Profil</h1><p>Shaxsiy ma'lumotlar va xavfsizlik</p></div></div>
  <div class="container page-body" style="max-width:900px"><div class="grid" style="grid-template-columns:1fr;gap:18px">
    <div class="card card-pad"><div class="row" style="margin-bottom:22px"><span class="avatar lg">${initials(me.name)}</span>
      <div><h3 style="margin:0">${esc(me.name)}</h3><div class="muted">${esc(me.email)}</div><span class="pill teal" style="margin-top:6px">${ROLE_NAMES[me.role]}</span> ${proBadge(isProUser(me))}</div></div>
      <form id="pf" class="grid g3">
        <div class="field"><label>Ism familiya</label><input class="input" name="name" value="${esc(me.name)}" required></div>
        <div class="field"><label>Telefon</label><input class="input" name="phone" value="${esc(me.phone || '')}" placeholder="+998 90 123 45 67"></div>
        <div class="field"><label>Kompaniya</label><input class="input" name="company" value="${esc(me.company || '')}"></div>
        <div class="span-all row" style="justify-content:flex-end"><button class="btn btn-dark">${icon('check')} Saqlash</button></div>
      </form></div>
    <div class="card card-pad"><h3>${icon('lock')} Parolni o'zgartirish</h3>
      <form id="pw" class="grid g3">
        <div class="field"><label>Joriy parol</label><input class="input" type="password" name="current" required autocomplete="current-password"></div>
        <div class="field"><label>Yangi parol</label><input class="input" type="password" name="password" minlength="6" required autocomplete="new-password"></div>
        <div class="field"><label>&nbsp;</label><button class="btn btn-ghost">Parolni yangilash</button></div>
      </form></div>
    <div class="card card-pad"><h3>${icon('wallet')} Hamyon va obuna</h3>
      <div class="setting-row"><div><b>Balans: ${fmtSom(me.balance)}</b> ${proBadge(isProUser(me))}<div class="small muted">${isProUser(me) ? `PRO ${fmtDate(me.pro_until)} gacha faol` : 'Bepul tarif — PRO bilan cheklovlarsiz ishlang'}</div></div>
        <a class="btn btn-dark" href="#/wallet">${icon('wallet')} Hamyonni ochish</a></div></div>
    <div class="card card-pad"><h3>${icon('phoneapp')} Mobil ilova</h3>
      <div class="setting-row"><div><b>${isStandalone() ? 'Ilova o\'rnatilgan ✓' : 'TuronYuk\'ni telefoningizga o\'rnating'}</b><div class="small muted">Bosh ekranda ikonka, to'liq ekranli rejim, tezkor ochilish</div></div>
        ${isStandalone() ? '' : `<button class="btn btn-primary" onclick="installApp()">${icon('download')} O'rnatish</button>`}</div></div>
    <div class="card card-pad"><h3>${icon('bell')} Bildirishnomalar</h3>
      <div class="setting-row"><div><b>Takliflar haqida xabar</b><div class="small muted" id="push-st">Tekshirilmoqda...</div></div>
        <div class="row"><button class="btn btn-ghost hidden" id="push-test">Sinash</button><button class="btn btn-dark" id="push-btn" disabled>...</button></div></div></div>
    ${me.role !== 'shipper' ? `<div class="card card-pad"><h3>${icon('nav')} GPS joylashuv</h3>
      <div class="setting-row"><div><b>Moshina joylashuvini avtomatik yangilash</b><div class="small muted">Moshina tahririda "GPS orqali avtomatik yangilash" belgilangan moshinalar ilova ochilganda o'zi yangilanadi. Brauzerga joylashuv ruxsatini bering.</div></div>
        <button class="btn btn-ghost" id="loc-now">${icon('locate')} Hozir yangilash</button></div></div>` : ''}
  </div></div>`;
  const pst = $('#push-st'), pbtn = $('#push-btn'), ptest = $('#push-test');
  const refreshPush = async () => {
    if (IN_APP) {
      pst.textContent = 'TuronYuk ilovasi yangi takliflarni o\'zi tekshiradi (taxminan har 15 daqiqada) va telefonga xabar yuboradi. O\'chirish: telefon Sozlamalari → Ilovalar → TuronYuk → Bildirishnomalar.';
      pbtn.classList.add('hidden'); ptest.classList.add('hidden'); return;
    }
    const on = await pushEnabled();
    if (!pushSupported()) {
      pst.textContent = isIOS() && !isStandalone() ? 'iPhone\'da avval ilovani bosh ekranga o\'rnating, keyin shu yerda yoqing.' : 'Bu brauzer bildirishnomalarni qo\'llab-quvvatlamaydi.';
      pbtn.textContent = 'Mavjud emas'; pbtn.disabled = true; return;
    }
    if (Notification.permission === 'denied') { pst.textContent = 'Bloklangan — brauzer/telefon sozlamalaridan TuronYuk uchun ruxsat bering.'; pbtn.textContent = 'Bloklangan'; pbtn.disabled = true; return; }
    pst.textContent = on ? 'Yoqilgan — yangi taklif va javoblar haqida xabar olasiz.' : 'O\'chirilgan';
    pbtn.disabled = false; pbtn.innerHTML = on ? 'O\'chirish' : `${icon('bell')} Yoqish`;
    pbtn.className = on ? 'btn btn-ghost' : 'btn btn-dark';
    ptest.classList.toggle('hidden', !on);
  };
  pbtn.onclick = async () => {
    setBusy(pbtn, true);
    try { if (await pushEnabled()) { await disablePush(); toast('Bildirishnomalar o\'chirildi'); } else { await enablePush(); toast('Bildirishnomalar yoqildi!'); } } catch (e) { toast(e.message, 'err'); }
    setBusy(pbtn, false); refreshPush();
  };
  ptest.onclick = async () => { await api('/push/test', { method: 'POST' }); toast('Sinov xabari yuborildi'); };
  refreshPush();
  const ln = $('#loc-now'); if (ln) ln.onclick = async () => { setBusy(ln, true, 'GPS...'); await autoLocate(true); setBusy(ln, false); };
  $('#pf').onsubmit = async (e) => { e.preventDefault(); try { S.me = (await api('/me', { method: 'PUT', body: formData(e.target) })).user; toast('Profil yangilandi'); renderHeader(); } catch (er) { toast(er.message, 'err'); } };
  $('#pw').onsubmit = async (e) => { e.preventDefault(); try { await api('/me/password', { method: 'PUT', body: formData(e.target) }); toast('Parol yangilandi'); e.target.reset(); } catch (er) { toast(er.message, 'err'); } };
}

/* ===================== KIRISH / RO'YXAT ===================== */
const authSide = () => `<div class="auth-side"><div style="max-width:440px">
  <a href="#/" class="logo" style="margin-bottom:40px"><span class="logo-mark">${icon('truck')}</span><span>Turon<b>Yuk</b></span></a>
  <h2>Yuk va transport — bir platformada</h2><p>O'zbekiston va Markaziy Osiyo bo'ylab minglab yuk tashish imkoniyatlari.</p>
  <ul class="auth-points">
    <li><span>${icon('map')}</span> Xaritada yuk va moshinalarni qidiring</li>
    <li><span>${icon('send')}</span> Bir tugmada taklif yuboring</li>
    <li><span>${icon('shield')}</span> Moderatsiya qilingan e'lonlar</li>
    <li><span>${icon('zap')}</span> Mutlaqo bepul</li>
  </ul></div></div>`;

function pageLogin(params) {
  if (S.me) return go('/');
  document.body.classList.add('no-footer');
  $('#app').innerHTML = `<div class="auth-wrap">${authSide()}<div class="auth-form"><div class="auth-box">
    <h1>Xush kelibsiz!</h1><p class="muted">Hisobingizga email orqali kiring</p>
    <form id="lf" class="grid" style="gap:16px;margin-top:24px">
      <div class="field"><label>Email</label><input class="input" type="email" name="email" required autocomplete="email" placeholder="siz@example.com"></div>
      <div class="field"><label>Parol</label><input class="input" type="password" name="password" required autocomplete="current-password" placeholder="••••••"></div>
      <div class="err-box hidden" id="lerr"></div>
      <button class="btn btn-dark btn-lg btn-block" id="lbtn">Kirish ${icon('arrow')}</button>
      <p class="muted" style="text-align:center;margin:0">Hisobingiz yo'qmi? <a href="#/register" style="color:var(--teal);font-weight:700">Ro'yxatdan o'ting</a></p>
    </form></div></div></div>`;
  $('#lf').onsubmit = async (e) => {
    e.preventDefault(); setBusy($('#lbtn'), true);
    try {
      S.me = (await api('/auth/login', { method: 'POST', body: formData(e.target) })).user;
      toast(`Xush kelibsiz, ${S.me.name}!`); renderHeader(); refreshUnread(); syncPush(); autoLocate();
      go(params.get('next') || (S.me.role === 'admin' ? '/admin' : '/map'));
    } catch (er) { $('#lerr').textContent = er.message; $('#lerr').classList.remove('hidden'); setBusy($('#lbtn'), false); }
  };
}

function pageRegister(params) {
  if (S.me) return go('/');
  document.body.classList.add('no-footer');
  let role = params.get('role') === 'carrier' ? 'carrier' : 'shipper';
  $('#app').innerHTML = `<div class="auth-wrap">${authSide()}<div class="auth-form"><div class="auth-box">
    <h1>Ro'yxatdan o'tish</h1><p class="muted">Bepul hisob yarating — 30 soniya</p>
    <form id="rf" class="grid" style="gap:16px;margin-top:24px">
      <div class="field"><label>Siz kimsiz?</label><div class="role-pick">
        <div class="role-opt" data-r="shipper"><div class="ic ic-amber">${icon('box')}</div><b>Yuk egasi</b><small>Yukim bor, moshina kerak</small></div>
        <div class="role-opt" data-r="carrier"><div class="ic ic-teal">${icon('truck')}</div><b>Moshina egasi</b><small>Moshinam bor, yuk kerak</small></div>
      </div></div>
      <div class="field"><label>Ism familiya</label><input class="input" name="name" required placeholder="Ism Familiya"></div>
      <div class="grid g2" style="gap:12px">
        <div class="field"><label>Email</label><input class="input" type="email" name="email" required autocomplete="email" placeholder="siz@example.com"></div>
        <div class="field"><label>Telefon</label><input class="input" name="phone" placeholder="+998 90 123 45 67"></div>
      </div>
      <div class="field"><label>Kompaniya (ixtiyoriy)</label><input class="input" name="company"></div>
      <div class="field"><label>Parol</label><input class="input" type="password" name="password" minlength="6" required autocomplete="new-password" placeholder="Kamida 6 ta belgi"></div>
      <div class="err-box hidden" id="rerr"></div>
      <button class="btn btn-primary btn-lg btn-block" id="rbtn">Hisob yaratish ${icon('arrow')}</button>
      <p class="muted" style="text-align:center;margin:0">Hisobingiz bormi? <a href="#/login" style="color:var(--teal);font-weight:700">Kirish</a></p>
    </form></div></div></div>`;
  const setRole = () => $$('.role-opt').forEach((o) => o.classList.toggle('active', o.dataset.r === role));
  $$('.role-opt').forEach((o) => o.onclick = () => { role = o.dataset.r; setRole(); }); setRole();
  $('#rf').onsubmit = async (e) => {
    e.preventDefault(); setBusy($('#rbtn'), true);
    try {
      S.me = (await api('/auth/register', { method: 'POST', body: { ...formData(e.target), role } })).user;
      toast('Hisob yaratildi! Xush kelibsiz.'); renderHeader();
      go(role === 'carrier' ? '/new/truck' : '/new/cargo');
    } catch (er) { $('#rerr').textContent = er.message; $('#rerr').classList.remove('hidden'); setBusy($('#rbtn'), false); }
  };
}

/* ===================== ADMIN PANEL ===================== */
async function pageAdmin(section, params) {
  document.body.classList.add('no-footer');
  section = section || 'dashboard';
  const nav = [['dashboard', 'grid', 'Boshqaruv paneli'], ['users', 'users', 'Foydalanuvchilar'], ['cargos', 'box', 'Yuklar'], ['trucks', 'truck', 'Moshinalar'], ['offers', 'send', 'Takliflar'], ['finance', 'wallet', 'Moliya']];
  $('#app').innerHTML = `<div class="admin">
    <aside class="admin-nav"><div class="ttl">Admin panel</div>
      ${nav.map(([k, ic, t]) => `<a href="#/admin/${k}" class="${k === section ? 'active' : ''}">${icon(ic)} ${t}</a>`).join('')}
    </aside>
    <div class="admin-main" id="am"><div class="page-loader"><div class="spinner"></div></div></div></div>`;
  const fn = { dashboard: adminDash, users: adminUsers, cargos: () => adminListings('cargo', params), trucks: () => adminListings('truck', params), offers: adminOffers, finance: adminFinance }[section];
  if (!fn) return go('/admin');
  try { await fn(params); } catch (e) { $('#am').innerHTML = emptyBox('Xatolik', esc(e.message)); }
}

async function adminDash() {
  const d = await api('/admin/stats'); const t = d.totals;
  const card = (ic, cls, v, l, sub = '') => `<div class="card stat"><div class="ic ${cls}">${icon(ic)}</div><div><b>${fmtNum(v, 0)}</b><span>${l}</span>${sub ? `<div class="small muted">${sub}</div>` : ''}</div></div>`;
  const max = Math.max(1, ...d.days.map((x) => Math.max(x.users, x.cargos, x.trucks)));
  const ACT = { register: 'Ro\'yxatdan o\'tdi', login: 'Tizimga kirdi', cargo_create: 'Yuk e\'lon qildi', truck_create: 'Moshina qo\'shdi', cargo_delete: 'Yukni o\'chirdi', truck_delete: 'Moshinani o\'chirdi', cargo_status: 'Yuk holatini o\'zgartirdi', truck_status: 'Moshina holatini o\'zgartirdi', offer_create: 'Taklif yubordi', offer_accepted: 'Taklifni qabul qildi', offer_rejected: 'Taklifni rad etdi', admin_user_update: 'Foydalanuvchini o\'zgartirdi', admin_user_delete: 'Foydalanuvchini o\'chirdi', admin_user_create: 'Foydalanuvchi yaratdi', admin_password_reset: 'Parolni tikladi' };
  $('#am').innerHTML = `<div class="row wrap" style="justify-content:space-between;margin-bottom:20px"><div><h1 style="margin:0">Boshqaruv paneli</h1><p class="muted" style="margin:0">Platformaning umumiy holati</p></div>
    <button class="btn btn-ghost" onclick="route()">${icon('refresh')} Yangilash</button></div>
    <div class="stats" style="margin-bottom:16px">
      ${card('users', 'ic-navy', t.users, 'Foydalanuvchilar', `+${t.users_week} shu haftada`)}${card('box', 'ic-amber', t.cargos, 'Jami yuklar', `${t.cargos_active} faol`)}
      ${card('truck', 'ic-teal', t.trucks, 'Jami moshinalar', `${t.trucks_active} faol`)}${card('okc', 'ic-rose', t.deals, 'Kelishuvlar', `${t.offers} ta taklifdan`)}
    </div>
    <div class="stats stats-3" style="margin-bottom:22px">
      ${card('box', 'ic-amber', t.shippers, 'Yuk egalari')}${card('truck', 'ic-teal', t.carriers, 'Moshina egalari')}${card('block', 'ic-rose', t.blocked, 'Bloklanganlar')}
    </div>
    <div class="grid admin-split">
      <div class="card card-pad"><div class="row" style="justify-content:space-between"><h3 style="margin:0">So'nggi 14 kun</h3>
        <div class="legend"><span><i style="background:#6366F1"></i>Foydalanuvchi</span><span><i style="background:var(--amber)"></i>Yuk</span><span><i style="background:var(--teal)"></i>Moshina</span></div></div>
        <div class="chart">${d.days.map((x) => `<div class="col"><div class="bars">
          <div class="bar" style="height:${(x.users / max) * 100}%;background:#6366F1" title="${x.users} foydalanuvchi"></div>
          <div class="bar" style="height:${(x.cargos / max) * 100}%;background:var(--amber)" title="${x.cargos} yuk"></div>
          <div class="bar" style="height:${(x.trucks / max) * 100}%;background:var(--teal)" title="${x.trucks} moshina"></div></div>
          <span class="lbl">${x.day.slice(8)}</span></div>`).join('')}</div></div>
      <div class="card card-pad"><h3>${icon('activity')} So'nggi faollik</h3><div class="activity">
        ${d.activity.length ? d.activity.map((a) => `<div><span class="avatar" style="width:28px;height:28px;font-size:11px;border-radius:8px">${initials(a.name)}</span>
          <div style="min-width:0"><b>${esc(a.name || 'O\'chirilgan')}</b> <span class="muted">${ACT[a.action] || esc(a.action)}</span>
          ${a.details && !a.action.includes('login') ? `<div class="small muted" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(a.details)}</div>` : ''}<div class="small muted">${timeAgo(a.created_at)}</div></div></div>`).join('') : '<p class="muted">Hali faollik yo\'q</p>'}
      </div></div>
    </div>`;
}

async function adminUsers() {
  $('#am').innerHTML = `<div class="row wrap" style="justify-content:space-between;margin-bottom:18px"><div><h1 style="margin:0">Foydalanuvchilar</h1><p class="muted" style="margin:0">Rollar, bloklash, parolni tiklash</p></div>
    <button class="btn btn-primary" id="nu">${icon('plus')} Yangi foydalanuvchi</button></div>
    <form class="card" id="uf" style="padding:14px;display:grid;grid-template-columns:2fr 1fr 1fr auto;gap:10px;margin-bottom:16px">
      <input class="input" name="q" placeholder="Email, ism, telefon, kompaniya...">
      <select class="input" name="role"><option value="">Barcha rollar</option><option value="admin">Administrator</option><option value="shipper">Yuk egasi</option><option value="carrier">Moshina egasi</option></select>
      <select class="input" name="blocked"><option value="">Barcha holatlar</option><option value="1">Faqat bloklanganlar</option></select>
      <button class="btn btn-dark">${icon('search')}</button></form>
    <div class="card table-wrap" id="ut"></div>`;
  const load = async () => {
    const p = new URLSearchParams(Object.entries(formData($('#uf'))).filter(([, v]) => v));
    const r = await api('/admin/users?' + p);
    $('#ut').innerHTML = r.items.length ? `<table class="tbl"><thead><tr><th>Foydalanuvchi</th><th>Telefon</th><th>Rol</th><th>E'lonlar</th><th>Balans</th><th>Ro'yxatdan</th><th>Oxirgi kirish</th><th>Holat</th><th></th></tr></thead><tbody>
      ${r.items.map((u) => `<tr>
        <td><div class="row" style="gap:10px"><span class="avatar">${initials(u.name)}</span><div><b>${esc(u.name)}</b><div class="small muted">${esc(u.email)}</div>${u.company ? `<div class="small muted">${esc(u.company)}</div>` : ''}</div></div></td>
        <td class="small">${esc(u.phone || '—')}</td>
        <td><select class="input" data-role="${u.id}" ${u.id === S.me.id ? 'disabled' : ''}>${Object.entries(ROLE_NAMES).map(([k, v]) => `<option value="${k}" ${k === u.role ? 'selected' : ''}>${v}</option>`).join('')}</select></td>
        <td class="small"><a href="#/admin/cargos?user_id=${u.id}">${u.cargo_count} yuk</a> · <a href="#/admin/trucks?user_id=${u.id}">${u.truck_count} moshina</a></td>
        <td class="small" style="white-space:nowrap"><b>${fmtSom(u.balance)}</b>${isProUser(u) ? `<div>${proBadge(true)} <span class="muted">${fmtDate(u.pro_until)}</span></div>` : ''}</td>
        <td class="small">${fmtDate(u.created_at)}</td><td class="small">${u.last_login ? timeAgo(u.last_login) : '—'}</td>
        <td>${u.is_blocked ? '<span class="pill danger">Bloklangan</span>' : '<span class="pill ok">Faol</span>'}</td>
        <td><div class="actions"><button class="btn btn-ghost btn-sm" data-bal="${u.id}" data-name="${esc(u.name)}" title="Balansni o'zgartirish">${icon('wallet')}</button><button class="btn btn-ghost btn-sm" data-pro="${u.id}" data-name="${esc(u.name)}" title="PRO berish">${icon('crown')}</button>${u.id === S.me.id ? '' : `
          <button class="btn btn-ghost btn-sm" data-block="${u.id}" data-v="${!u.is_blocked}" title="${u.is_blocked ? 'Blokdan chiqarish' : 'Bloklash'}">${icon(u.is_blocked ? 'okc' : 'block')}</button>
          <button class="btn btn-ghost btn-sm" data-pw="${u.id}" data-email="${esc(u.email)}" title="Parolni tiklash">${icon('key')}</button>
          <button class="btn btn-danger btn-sm" data-del="${u.id}" data-email="${esc(u.email)}" title="O'chirish">${icon('trash')}</button>`}</div></td></tr>`).join('')}</tbody></table>`
      : '<div class="empty">Foydalanuvchi topilmadi</div>';
    $$('[data-role]').forEach((s) => s.onchange = async () => { try { await api('/admin/users/' + s.dataset.role, { method: 'PATCH', body: { role: s.value } }); toast('Rol o\'zgartirildi'); } catch (e) { toast(e.message, 'err'); load(); } });
    $$('[data-block]').forEach((b) => b.onclick = async () => { try { await api('/admin/users/' + b.dataset.block, { method: 'PATCH', body: { is_blocked: b.dataset.v === 'true' } }); toast(b.dataset.v === 'true' ? 'Foydalanuvchi bloklandi' : 'Blokdan chiqarildi'); load(); } catch (e) { toast(e.message, 'err'); } });
    $$('[data-bal]').forEach((b) => b.onclick = () => modal({
      title: `${icon('wallet')} Balans: ${esc(b.dataset.name)}`,
      body: `<div class="field"><label>Summa (so'm)</label><input class="input" id="ba-amount" type="number" placeholder="50000 — qo'shish, -20000 — ayirish"></div>
        <div class="field"><label>Izoh</label><input class="input" id="ba-note" placeholder="Masalan: naqd to'lov, bonus"></div>`,
      foot: `<button class="btn btn-ghost" data-close>Bekor</button><button class="btn btn-primary" id="ba-save">Saqlash</button>`,
      onMount: (m, close) => $('#ba-save', m).onclick = async () => { try { const r = await api(`/admin/users/${b.dataset.bal}/balance`, { method: 'POST', body: { amount: $('#ba-amount').value, note: $('#ba-note').value } }); close(); toast(`Yangi balans: ${fmtSom(r.balance)}`); load(); if (+b.dataset.bal === S.me.id) refreshMe(); } catch (e) { toast(e.message, 'err'); } },
    }));
    $$('[data-pro]').forEach((b) => b.onclick = () => modal({
      title: `${icon('crown')} PRO: ${esc(b.dataset.name)}`,
      body: `<div class="field"><label>Necha kun qo'shilsin</label><input class="input" id="pr-days" type="number" min="0" value="30"><span class="small muted">0 — PRO'ni o'chirish</span></div>`,
      foot: `<button class="btn btn-ghost" data-close>Bekor</button><button class="btn btn-primary" id="pr-save">Saqlash</button>`,
      onMount: (m, close) => $('#pr-save', m).onclick = async () => { try { const r = await api(`/admin/users/${b.dataset.pro}/pro`, { method: 'POST', body: { days: $('#pr-days').value } }); close(); toast(r.pro_until ? `PRO ${fmtDate(r.pro_until)} gacha` : 'PRO o\'chirildi'); load(); } catch (e) { toast(e.message, 'err'); } },
    }));
    $$('[data-pw]').forEach((b) => b.onclick = () => modal({
      title: 'Parolni tiklash', body: `<p class="muted" style="margin:0">${b.dataset.email} uchun yangi parol</p><div class="field"><label>Yangi parol</label><input class="input" id="npw" type="text" minlength="6"></div>`,
      foot: `<button class="btn btn-ghost" data-close>Bekor</button><button class="btn btn-primary" id="spw">Saqlash</button>`,
      onMount: (m, close) => $('#spw', m).onclick = async () => { try { await api(`/admin/users/${b.dataset.pw}/password`, { method: 'POST', body: { password: $('#npw').value } }); close(); toast('Parol yangilandi'); } catch (e) { toast(e.message, 'err'); } },
    }));
    $$('[data-del]').forEach((b) => b.onclick = async () => {
      if (!(await confirmBox(`<b>${b.dataset.email}</b> va uning barcha e'lonlari o'chiriladi. Davom etasizmi?`, 'O\'chirish'))) return;
      try { await api('/admin/users/' + b.dataset.del, { method: 'DELETE' }); toast('Foydalanuvchi o\'chirildi'); load(); } catch (e) { toast(e.message, 'err'); }
    });
  };
  $('#uf').onsubmit = (e) => { e.preventDefault(); load(); };
  $('#nu').onclick = () => modal({
    title: 'Yangi foydalanuvchi',
    body: `<div class="field"><label>Ism</label><input class="input" id="n-name"></div><div class="field"><label>Email</label><input class="input" id="n-email" type="email"></div>
      <div class="grid g2"><div class="field"><label>Telefon</label><input class="input" id="n-phone"></div><div class="field"><label>Rol</label><select class="input" id="n-role">${Object.entries(ROLE_NAMES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div></div>
      <div class="field"><label>Parol</label><input class="input" id="n-pw" type="text" minlength="6"></div>`,
    foot: `<button class="btn btn-ghost" data-close>Bekor</button><button class="btn btn-primary" id="n-save">Yaratish</button>`,
    onMount: (m, close) => $('#n-save', m).onclick = async () => {
      try { await api('/admin/users', { method: 'POST', body: { name: $('#n-name').value, email: $('#n-email').value, phone: $('#n-phone').value, role: $('#n-role').value, password: $('#n-pw').value } }); close(); toast('Foydalanuvchi yaratildi'); load(); } catch (e) { toast(e.message, 'err'); }
    },
  });
  await load();
}

async function adminListings(kind, params) {
  const isC = kind === 'cargo';
  const uid = params.get('user_id');
  $('#am').innerHTML = `<div style="margin-bottom:18px"><h1 style="margin:0">${isC ? 'Yuklar' : 'Moshinalar'}</h1><p class="muted" style="margin:0">Barcha e'lonlarni ko'rish, bloklash, tahrirlash va o'chirish${uid ? ` · <b>foydalanuvchi #${esc(uid)}</b> <a href="#/admin/${kind}s" style="color:var(--teal)">(filtrni olib tashlash)</a>` : ''}</p></div>
    <form class="card" id="lf2" style="padding:14px;display:grid;grid-template-columns:2fr 1fr auto;gap:10px;margin-bottom:16px">
      <input class="input" name="q" placeholder="Qidiruv..."><select class="input" name="status"><option value="">Barcha holatlar</option><option value="active">Faol</option><option value="closed">Yopilgan</option><option value="blocked">Bloklangan</option></select>
      <button class="btn btn-dark">${icon('search')}</button></form>
    <div class="card table-wrap" id="lt2"></div>`;
  const load = async () => {
    const p = new URLSearchParams({ all: '1', limit: '500', ...Object.fromEntries(Object.entries(formData($('#lf2'))).filter(([, v]) => v)) });
    if (uid) p.set('user_id', uid);
    const r = await api(`/${kind}s?${p}`);
    $('#lt2').innerHTML = r.items.length ? `<table class="tbl"><thead><tr><th>E'lon</th><th>Egasi</th><th>${isC ? 'Vazn' : 'Sig\'im'}</th><th>Narx</th><th>Holat</th><th>Sana</th><th></th></tr></thead><tbody>
      ${r.items.map((x) => `<tr>
        <td><a href="#/${kind}/${x.id}"><b>${esc(isC ? x.title : `${x.brand} ${x.model || ''}`)}</b></a><div class="small muted">#${x.id} · ${esc(isC ? `${x.from_address.split(',')[0]} → ${x.to_address.split(',')[0]}` : x.location_address.split(',')[0])}</div></td>
        <td class="small">${esc(x.owner_name)}</td><td>${fmtNum(isC ? x.weight_t : x.capacity_t)} t</td>
        <td class="small">${isC ? fmtPrice(x.price, x.currency) : (x.price_per_km ? fmtNum(x.price_per_km, 0) + '/km' : '—')}</td>
        <td><select class="input" data-st="${x.id}">${['active', 'closed', 'blocked'].map((s) => `<option value="${s}" ${s === x.status ? 'selected' : ''}>${STATUS[s][0]}</option>`).join('')}</select></td>
        <td class="small">${fmtDate(x.created_at)}</td>
        <td><div class="actions"><a class="btn btn-ghost btn-sm" href="#/${kind}/${x.id}">${icon('eye')}</a><a class="btn btn-ghost btn-sm" href="#/edit/${kind}/${x.id}">${icon('edit')}</a><button class="btn btn-danger btn-sm" data-del="${x.id}">${icon('trash')}</button></div></td></tr>`).join('')}</tbody></table>`
      : '<div class="empty">E\'lonlar topilmadi</div>';
    $$('[data-st]').forEach((s) => s.onchange = async () => { try { await api(`/${kind}s/${s.dataset.st}/status`, { method: 'PATCH', body: { status: s.value } }); toast('Holat o\'zgartirildi'); } catch (e) { toast(e.message, 'err'); } });
    $$('[data-del]').forEach((b) => b.onclick = async () => {
      if (!(await confirmBox('E\'lonni o\'chirasizmi?', 'O\'chirish'))) return;
      try { await api(`/${kind}s/${b.dataset.del}`, { method: 'DELETE' }); toast('O\'chirildi'); load(); } catch (e) { toast(e.message, 'err'); }
    });
  };
  $('#lf2').onsubmit = (e) => { e.preventDefault(); load(); };
  await load();
}

async function adminOffers() {
  const r = await api('/admin/offers');
  $('#am').innerHTML = `<div style="margin-bottom:18px"><h1 style="margin:0">Takliflar</h1><p class="muted" style="margin:0">Foydalanuvchilar o'rtasidagi barcha takliflar</p></div>
    <div class="card table-wrap">${r.items.length ? `<table class="tbl"><thead><tr><th>Kimdan</th><th>Kimga</th><th>E'lon</th><th>Narx</th><th>Xabar</th><th>Holat</th><th>Sana</th><th></th></tr></thead><tbody>
    ${r.items.map((o) => `<tr><td class="small"><b>${esc(o.sender_name)}</b><div class="muted">${esc(o.sender_email)}</div></td><td class="small"><b>${esc(o.receiver_name)}</b><div class="muted">${esc(o.receiver_email)}</div></td>
      <td class="small">${o.cargo_id ? `<a href="#/cargo/${o.cargo_id}" class="pill amber">${esc(o.cargo_title)}</a> ` : ''}${o.truck_id ? `<a href="#/truck/${o.truck_id}" class="pill teal">${esc(o.truck_brand)} ${esc(o.truck_model || '')}</a>` : ''}</td>
      <td class="small">${o.price ? fmtNum(o.price, 0) + ' ' + esc(o.currency) : '—'}</td><td class="small" style="max-width:240px">${esc(o.message || '')}</td>
      <td>${statusPill(o.status)}</td><td class="small">${fmtDate(o.created_at)}</td>
      <td><button class="btn btn-danger btn-sm" data-del="${o.id}">${icon('trash')}</button></td></tr>`).join('')}</tbody></table>` : '<div class="empty">Takliflar yo\'q</div>'}</div>`;
  $$('[data-del]').forEach((b) => b.onclick = async () => { if (!(await confirmBox('Taklifni o\'chirasizmi?', 'O\'chirish'))) return; await api('/admin/offers/' + b.dataset.del, { method: 'DELETE' }); toast('O\'chirildi'); adminOffers(); });
}

/* ===================== ROUTER ===================== */
const ROUTES = [
  [/^\/$/, () => pageHome()],
  [/^\/map$/, (m, p) => pageMap(p)],
  [/^\/cargos$/, (m, p) => pageList('cargo', p)],
  [/^\/trucks$/, (m, p) => pageList('truck', p)],
  [/^\/cargo\/(\d+)$/, (m) => pageCargo(m[1])],
  [/^\/truck\/(\d+)$/, (m) => pageTruck(m[1])],
  [/^\/new\/cargo$/, () => pageCargoForm(), ['shipper', 'admin']],
  [/^\/edit\/cargo\/(\d+)$/, (m) => pageCargoForm(m[1]), ['shipper', 'carrier', 'admin']],
  [/^\/new\/truck$/, () => pageTruckForm(), ['carrier', 'admin']],
  [/^\/edit\/truck\/(\d+)$/, (m) => pageTruckForm(m[1]), ['shipper', 'carrier', 'admin']],
  [/^\/my$/, (m, p) => pageMy(p), ['shipper', 'carrier', 'admin']],
  [/^\/offers$/, (m, p) => pageOffers(p), ['shipper', 'carrier', 'admin']],
  [/^\/profile$/, () => pageProfile(), ['shipper', 'carrier', 'admin']],
  [/^\/wallet$/, (m, p) => pageWallet(p), ['shipper', 'carrier', 'admin']],
  [/^\/login$/, (m, p) => pageLogin(p)],
  [/^\/register$/, (m, p) => pageRegister(p)],
  [/^\/admin(?:\/(\w+))?$/, (m, p) => pageAdmin(m[1], p), ['admin']],
];

async function route() {
  cleanup();
  document.body.classList.remove('no-footer');
  const h = location.hash.slice(1) || '/';
  const [path, qs] = h.split('?');
  const params = new URLSearchParams(qs || '');
  renderHeader();
  window.scrollTo(0, 0);
  for (const [re, fn, roles] of ROUTES) {
    const m = path.match(re);
    if (!m) continue;
    if (roles) {
      if (!S.me) return go('/login?next=' + encodeURIComponent(h));
      if (!roles.includes(S.me.role)) {
        $('#app').innerHTML = `<div class="container section">${emptyBox('Ruxsat yo\'q', `Bu sahifa ${roles.filter((r) => r !== 'admin').map((r) => ROLE_NAMES[r].toLowerCase()).join(' va ') || 'administrator'} uchun.`, '<a class="btn btn-dark" href="#/">Bosh sahifa</a>')}</div>`;
        return;
      }
    }
    $('#app').innerHTML = '<div class="page-loader"><div class="spinner"></div></div>';
    try { await fn(m, params); } catch (e) { console.error(e); if (e.status === 401) { S.me = null; return go('/login'); } $('#app').innerHTML = `<div class="container section">${emptyBox('Xatolik', esc(e.message))}</div>`; }
    return;
  }
  $('#app').innerHTML = `<div class="container section">${emptyBox('Sahifa topilmadi', '404 — bunday sahifa mavjud emas.', '<a class="btn btn-dark" href="#/">Bosh sahifa</a>')}</div>`;
}

(async function boot() {
  // /admin kabi oddiy yo'llarni hash'ga o'tkazamiz
  if (location.pathname !== '/' && !location.hash) { history.replaceState(null, '', '/#' + location.pathname + location.search); }
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch((e) => console.warn('SW:', e));
    navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.go) location.href = e.data.go; });
  }
  try { S.me = (await api('/me')).user; } catch (e) { S.me = null; }
  renderFooter();
  window.addEventListener('hashchange', route);
  await route();
  refreshUnread(); syncPush(); autoLocate();
  setInterval(refreshUnread, 60000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { refreshUnread(); autoLocate(); } });
})();
