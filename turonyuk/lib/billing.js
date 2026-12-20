// Balans, narxlar va cheklovlar
const { pool, q } = require('../db');

// Admin panelda o'zgartirsa bo'ladigan standart qiymatlar (so'mda)
const DEFAULTS = {
  price_top_3: 15000,       // e'lonni 3 kunga TOPga ko'tarish
  price_top_7: 30000,       // 7 kunga
  price_pro_1: 99000,       // PRO 1 oy
  price_pro_3: 249000,      // PRO 3 oy
  free_max_listings: 5,     // bepul foydalanuvchining faol e'lonlari (0 = cheksiz)
  free_offers_per_day: 10,  // bepul foydalanuvchi 24 soatda yuboradigan takliflar (0 = cheksiz)
};

let cache = null; let cacheAt = 0;

async function getSettings() {
  if (cache && Date.now() - cacheAt < 30000) return cache;
  const { rows } = await q('SELECT key, value FROM app_settings WHERE key = ANY($1)', [Object.keys(DEFAULTS)]);
  const s = { ...DEFAULTS };
  rows.forEach((r) => { const n = parseInt(r.value, 10); if (Number.isFinite(n)) s[r.key] = n; });
  cache = s; cacheAt = Date.now();
  return s;
}

async function setSettings(obj) {
  for (const k of Object.keys(DEFAULTS)) {
    if (obj[k] === undefined || obj[k] === '') continue;
    const n = parseInt(obj[k], 10);
    if (!Number.isFinite(n) || n < 0 || n > 100000000) throw Object.assign(new Error(`Noto'g'ri qiymat: ${k}`), { status: 400 });
    await q(`INSERT INTO app_settings(key,value) VALUES($1,$2) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value`, [k, String(n)]);
  }
  cache = null;
  return getSettings();
}

// Bitta bazaviy tranzaksiya ichida bajarish
async function tx(fn) {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const r = await fn(c);
    await c.query('COMMIT');
    return r;
  } catch (e) {
    await c.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

// Balansni o'zgartirish + tarixga yozish. Balans manfiy bo'lib qolmaydi (atomik tekshiruv).
async function ledger(c, userId, amount, type, note, refId) {
  const { rows } = await c.query(
    'UPDATE users SET balance = balance + $2 WHERE id=$1 AND balance + $2 >= 0 RETURNING balance',
    [userId, amount]);
  if (!rows[0]) {
    const e = new Error('Balansda mablag\' yetarli emas');
    e.code = 'NO_FUNDS'; e.status = 402;
    throw e;
  }
  await c.query(
    'INSERT INTO transactions(user_id,amount,type,note,ref_id,balance_after) VALUES($1,$2,$3,$4,$5,$6)',
    [userId, amount, type, note || null, refId || null, rows[0].balance]);
  return Number(rows[0].balance);
}

const isPro = (u) => !!(u && u.pro_until && new Date(u.pro_until) > new Date());
const som = (n) => `${Number(n).toLocaleString('ru-RU')} so'm`;

// Bepul foydalanuvchi cheklovlari
async function checkListingLimit(user) {
  if (!user || user.role === 'admin' || isPro(user)) return null;
  const s = await getSettings();
  if (!s.free_max_listings) return null;
  const { rows } = await q(`SELECT
    (SELECT count(*) FROM cargos WHERE user_id=$1 AND status='active') +
    (SELECT count(*) FROM trucks WHERE user_id=$1 AND status='active') AS n`, [user.id]);
  if (Number(rows[0].n) >= s.free_max_listings) {
    return `Bepul tarifda bir vaqtda ${s.free_max_listings} tagacha faol e'lon bo'ladi. Cheksiz e'lon uchun PRO obunani yoqing yoki eski e'lonni yoping.`;
  }
  return null;
}

async function checkOfferLimit(user) {
  if (!user || user.role === 'admin' || isPro(user)) return null;
  const s = await getSettings();
  if (!s.free_offers_per_day) return null;
  const { rows } = await q(`SELECT count(*)::int AS n FROM offers WHERE sender_id=$1 AND created_at > now() - interval '24 hours'`, [user.id]);
  if (rows[0].n >= s.free_offers_per_day) {
    return `Bepul tarifda kuniga ${s.free_offers_per_day} ta taklif yuborish mumkin. Cheksiz taklif uchun PRO obunani yoqing.`;
  }
  return null;
}

module.exports = { DEFAULTS, getSettings, setSettings, tx, ledger, isPro, som, checkListingLimit, checkOfferLimit };
