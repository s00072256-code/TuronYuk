const jwt = require('jsonwebtoken');
const { q } = require('../db');

const SECRET = process.env.JWT_SECRET || 'dev-secret-faqat-local-uchun';
if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
  console.warn('DIQQAT: JWT_SECRET o\'rnatilmagan!');
}

const COOKIE = 'ty_token';

function signToken(user) {
  return jwt.sign({ id: user.id }, SECRET, { expiresIn: '30d' });
}

function setAuthCookie(res, user) {
  res.cookie(COOKIE, signToken(user), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 30 * 24 * 3600 * 1000,
  });
}

async function loadUser(req, res, next) {
  const t = req.cookies && req.cookies[COOKIE];
  if (!t) return next();
  try {
    const p = jwt.verify(t, SECRET);
    const { rows } = await q(
      'SELECT id,email,name,phone,company,role,is_blocked,created_at,balance,pro_until FROM users WHERE id=$1',
      [p.id]
    );
    if (rows[0] && !rows[0].is_blocked) req.user = rows[0];
  } catch (e) { /* yaroqsiz token */ }
  next();
}

const requireAuth = (req, res, next) =>
  req.user ? next() : res.status(401).json({ error: 'Avval tizimga kiring' });

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Avval tizimga kiring' });
  if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Bu amal uchun ruxsat yo\'q' });
  next();
};

// Kiritilgan ma'lumotlarni turiga qarab tozalash
function pick(body, fields) {
  const o = {};
  for (const [k, t] of Object.entries(fields)) {
    let v = body[k];
    if (v === undefined) continue;
    if (v === '' || v === null) { o[k] = t === 'b' ? false : null; continue; }
    if (t[0] === 's') o[k] = String(v).trim().slice(0, +t.slice(1) || 500);
    else if (t === 'n') { const n = parseFloat(String(v).replace(',', '.')); o[k] = isFinite(n) && n >= 0 ? n : null; }
    else if (t === 'c') { const n = parseFloat(v); o[k] = isFinite(n) ? n : null; }
    else if (t === 'i') { const n = parseInt(v, 10); o[k] = isFinite(n) ? n : null; }
    else if (t === 'd') o[k] = /^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? String(v) : null;
    else if (t === 'b') o[k] = v === true || v === 'true' || v === '1' || v === 'on';
  }
  return o;
}

function validCoord(lat, lng) {
  return typeof lat === 'number' && typeof lng === 'number' &&
    lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

function haversineSql(latCol, lngCol, pLat, pLng) {
  return `(6371*acos(least(1,greatest(-1,cos(radians(${pLat}))*cos(radians(${latCol}))*cos(radians(${lngCol})-radians(${pLng}))+sin(radians(${pLat}))*sin(radians(${latCol}))))))`;
}

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Oddiy xotiradagi so'rov cheklovchi (login/registratsiya uchun)
function rateLimit({ windowMs, max }) {
  const hits = new Map();
  setInterval(() => hits.clear(), windowMs).unref();
  return (req, res, next) => {
    const key = req.ip + req.path;
    const n = (hits.get(key) || 0) + 1;
    hits.set(key, n);
    if (n > max) return res.status(429).json({ error: 'Juda ko\'p urinish. Birozdan keyin qayta urinib ko\'ring.' });
    next();
  };
}

module.exports = { COOKIE, setAuthCookie, loadUser, requireAuth, requireRole, pick, validCoord, haversineSql, wrap, rateLimit };
