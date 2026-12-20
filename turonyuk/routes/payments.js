// To'lovlar: hamyon, Payme (Merchant API), Click (SHOP API), TOP e'lon va PRO obuna
const express = require('express');
const crypto = require('crypto');
const { q, log } = require('../db');
const { requireAuth, wrap } = require('../lib/util');
const billing = require('../lib/billing');
const push = require('../lib/push');

const router = express.Router();

const MIN_TOPUP = 1000;
const MAX_TOPUP = 10000000;

const paymeOn = () => !!(process.env.PAYME_MERCHANT_ID && process.env.PAYME_KEY);
const clickOn = () => !!(process.env.CLICK_SERVICE_ID && process.env.CLICK_MERCHANT_ID && process.env.CLICK_SECRET_KEY);

function publicUrl(req) {
  return (process.env.PUBLIC_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');
}

async function credited(payment) {
  log(payment.user_id, 'topup', `${payment.provider} #${payment.id}: ${billing.som(payment.amount)}`);
  push.sendToUser(payment.user_id, {
    title: 'Balans to\'ldirildi ✅',
    body: `Hisobingizga ${billing.som(payment.amount)} tushdi.`,
    url: '/#/wallet', tag: 'pay-' + payment.id,
  });
}

/* ===================== HAMYON ===================== */

router.get('/wallet', requireAuth, wrap(async (req, res) => {
  const uid = req.user.id;
  const s = await billing.getSettings();
  const [tx, pays, usage] = await Promise.all([
    q('SELECT * FROM transactions WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50', [uid]),
    q('SELECT id,provider,amount,status,created_at,paid_at FROM payments WHERE user_id=$1 ORDER BY created_at DESC LIMIT 20', [uid]),
    q(`SELECT
        (SELECT count(*) FROM cargos WHERE user_id=$1 AND status='active') +
        (SELECT count(*) FROM trucks WHERE user_id=$1 AND status='active') AS listings,
        (SELECT count(*) FROM offers WHERE sender_id=$1 AND created_at > now() - interval '24 hours') AS offers`, [uid]),
  ]);
  res.json({
    balance: Number(req.user.balance) || 0,
    pro_until: req.user.pro_until,
    is_pro: billing.isPro(req.user),
    prices: s,
    providers: { payme: paymeOn(), click: clickOn() },
    usage: usage.rows[0],
    transactions: tx.rows,
    payments: pays.rows,
  });
}));

router.get('/billing/prices', wrap(async (req, res) => res.json(await billing.getSettings())));

// Balansni to'ldirish: to'lov yaratish va to'lov sahifasi manzilini qaytarish
router.post('/payments', requireAuth, wrap(async (req, res) => {
  const provider = req.body.provider === 'click' ? 'click' : 'payme';
  const amount = Math.round(Number(req.body.amount));
  if (!Number.isFinite(amount) || amount < MIN_TOPUP || amount > MAX_TOPUP) {
    return res.status(400).json({ error: `Summa ${billing.som(MIN_TOPUP)} dan ${billing.som(MAX_TOPUP)} gacha bo'lishi kerak` });
  }
  if (provider === 'payme' && !paymeOn()) return res.status(400).json({ error: 'Payme hali ulanmagan' });
  if (provider === 'click' && !clickOn()) return res.status(400).json({ error: 'Click hali ulanmagan' });

  const { rows } = await q('INSERT INTO payments(user_id,provider,amount) VALUES($1,$2,$3) RETURNING id', [req.user.id, provider, amount]);
  const id = rows[0].id;
  const back = `${publicUrl(req)}/#/wallet?payment=${id}`;
  let url;
  if (provider === 'payme') {
    const base = process.env.PAYME_TEST === 'true' ? 'https://test.paycom.uz' : 'https://checkout.paycom.uz';
    const params = `m=${process.env.PAYME_MERCHANT_ID};ac.order_id=${id};a=${amount * 100};c=${back}`;
    url = `${base}/${Buffer.from(params).toString('base64')}`;
  } else {
    url = 'https://my.click.uz/services/pay?' + new URLSearchParams({
      service_id: process.env.CLICK_SERVICE_ID,
      merchant_id: process.env.CLICK_MERCHANT_ID,
      amount: String(amount),
      transaction_param: String(id),
      return_url: back,
    });
  }
  res.json({ id, url });
}));

router.get('/payments/:id', requireAuth, wrap(async (req, res) => {
  const { rows } = await q('SELECT id,provider,amount,status,created_at,paid_at FROM payments WHERE id=$1 AND user_id=$2', [+req.params.id || 0, req.user.id]);
  if (!rows[0]) return res.status(404).json({ error: 'To\'lov topilmadi' });
  res.json(rows[0]);
}));

/* ===================== TOP E'LON ===================== */

router.post('/top', requireAuth, wrap(async (req, res) => {
  const kind = req.body.kind === 'truck' ? 'truck' : 'cargo';
  const table = kind === 'truck' ? 'trucks' : 'cargos';
  const days = Number(req.body.days) === 7 ? 7 : 3;
  const id = +req.body.id || 0;
  const { rows } = await q(`SELECT id,user_id,status FROM ${table} WHERE id=$1`, [id]);
  const item = rows[0];
  if (!item) return res.status(404).json({ error: 'E\'lon topilmadi' });
  if (item.user_id !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Bu sizning e\'loningiz emas' });
  if (item.status !== 'active') return res.status(400).json({ error: 'Faqat faol e\'lonni TOPga ko\'tarish mumkin' });

  const s = await billing.getSettings();
  const price = days === 7 ? s.price_top_7 : s.price_top_3;
  try {
    const out = await billing.tx(async (c) => {
      const balance = price > 0
        ? await billing.ledger(c, req.user.id, -price, 'top_' + kind, `#${id} — ${days} kun TOP`, id)
        : Number(req.user.balance);
      const r = await c.query(
        `UPDATE ${table} SET top_until = GREATEST(coalesce(top_until, now()), now()) + make_interval(days => $2)
         WHERE id=$1 RETURNING top_until`, [id, days]);
      return { balance, top_until: r.rows[0].top_until };
    });
    log(req.user.id, 'top_buy', `${kind} #${id}, ${days} kun, ${billing.som(price)}`);
    res.json(out);
  } catch (e) {
    if (e.code === 'NO_FUNDS') return res.status(402).json({ error: e.message, code: 'NO_FUNDS', need: price });
    throw e;
  }
}));

/* ===================== PRO OBUNA ===================== */

router.post('/pro', requireAuth, wrap(async (req, res) => {
  const months = Number(req.body.months) === 3 ? 3 : 1;
  const s = await billing.getSettings();
  const price = months === 3 ? s.price_pro_3 : s.price_pro_1;
  try {
    const out = await billing.tx(async (c) => {
      const balance = price > 0
        ? await billing.ledger(c, req.user.id, -price, 'pro', `PRO ${months} oy`)
        : Number(req.user.balance);
      const r = await c.query(
        `UPDATE users SET pro_until = GREATEST(coalesce(pro_until, now()), now()) + make_interval(months => $2)
         WHERE id=$1 RETURNING pro_until`, [req.user.id, months]);
      return { balance, pro_until: r.rows[0].pro_until };
    });
    log(req.user.id, 'pro_buy', `${months} oy, ${billing.som(price)}`);
    res.json(out);
  } catch (e) {
    if (e.code === 'NO_FUNDS') return res.status(402).json({ error: e.message, code: 'NO_FUNDS', need: price });
    throw e;
  }
}));

/* ===================== PAYME (Merchant API, JSON-RPC) ===================== */
// Payme kabinetida "Endpoint URL": https://SAYT/api/payments/payme

const PAYME_TIMEOUT = 12 * 3600 * 1000; // 12 soat
class PErr extends Error {
  constructor(code, msg, data) { super(msg); this.code = code; this.data = data; }
}
const pMsg = (t) => ({ uz: t, ru: t, en: t });

async function paymeOrder(account) {
  const id = parseInt(account && account.order_id, 10);
  if (!id) throw new PErr(-31050, 'Buyurtma topilmadi', 'order_id');
  const { rows } = await q(`SELECT * FROM payments WHERE id=$1 AND provider='payme'`, [id]);
  if (!rows[0]) throw new PErr(-31050, 'Buyurtma topilmadi', 'order_id');
  return rows[0];
}
const paymeByExt = async (extId) => (await q(`SELECT * FROM payments WHERE provider='payme' AND ext_id=$1`, [String(extId)])).rows[0];

async function paymeCancel(p, reason) {
  const now = Date.now();
  await q(`UPDATE payments SET ext_state=-1, cancel_time=$2, reason=$3, status='cancelled' WHERE id=$1 AND ext_state=1`, [p.id, now, reason]);
  return now;
}

const PAYME = {
  async CheckPerformTransaction({ amount, account }) {
    const o = await paymeOrder(account);
    if (Number(amount) !== Number(o.amount) * 100) throw new PErr(-31001, 'Noto\'g\'ri summa');
    if (o.status !== 'pending') throw new PErr(-31051, 'Buyurtma to\'langan yoki bekor qilingan', 'order_id');
    return { allow: true };
  },

  async CreateTransaction({ id, time, amount, account }) {
    const ex = await paymeByExt(id);
    if (ex) {
      if (ex.ext_state !== 1) throw new PErr(-31008, 'Tranzaksiyani bajarib bo\'lmaydi');
      if (Date.now() - ex.create_time > PAYME_TIMEOUT) {
        await paymeCancel(ex, 4);
        throw new PErr(-31008, 'Tranzaksiya muddati o\'tgan');
      }
      return { create_time: ex.create_time, transaction: String(ex.id), state: 1 };
    }
    const o = await paymeOrder(account);
    if (Number(amount) !== Number(o.amount) * 100) throw new PErr(-31001, 'Noto\'g\'ri summa');
    if (o.status !== 'pending' || o.ext_id) throw new PErr(-31051, 'Buyurtma band yoki to\'langan', 'order_id');
    const now = Date.now();
    const r = await q(
      `UPDATE payments SET ext_id=$2, ext_state=1, ext_time=$3, create_time=$4, status='processing'
       WHERE id=$1 AND ext_id IS NULL AND status='pending' RETURNING id`, [o.id, String(id), Number(time) || now, now]);
    if (!r.rows[0]) throw new PErr(-31051, 'Buyurtma band', 'order_id');
    return { create_time: now, transaction: String(o.id), state: 1 };
  },

  async PerformTransaction({ id }) {
    const p = await paymeByExt(id);
    if (!p) throw new PErr(-31003, 'Tranzaksiya topilmadi');
    if (p.ext_state === 2) return { transaction: String(p.id), perform_time: p.perform_time, state: 2 };
    if (p.ext_state !== 1) throw new PErr(-31008, 'Tranzaksiyani bajarib bo\'lmaydi');
    if (Date.now() - p.create_time > PAYME_TIMEOUT) {
      await paymeCancel(p, 4);
      throw new PErr(-31008, 'Tranzaksiya muddati o\'tgan');
    }
    const now = Date.now();
    const done = await billing.tx(async (c) => {
      const r = await c.query(
        `UPDATE payments SET ext_state=2, perform_time=$2, status='paid', paid_at=now() WHERE id=$1 AND ext_state=1 RETURNING *`, [p.id, now]);
      if (!r.rows[0]) return null;
      await billing.ledger(c, p.user_id, Number(p.amount), 'topup', `Payme orqali to'ldirish #${p.id}`, p.id);
      return r.rows[0];
    });
    if (done) { credited(done); return { transaction: String(p.id), perform_time: now, state: 2 }; }
    const fresh = await paymeByExt(id);
    return { transaction: String(fresh.id), perform_time: fresh.perform_time, state: fresh.ext_state };
  },

  async CancelTransaction({ id, reason }) {
    const p = await paymeByExt(id);
    if (!p) throw new PErr(-31003, 'Tranzaksiya topilmadi');
    if (p.ext_state === 1) {
      const t = await paymeCancel(p, reason);
      return { transaction: String(p.id), cancel_time: t, state: -1 };
    }
    if (p.ext_state === 2) {
      const now = Date.now();
      try {
        await billing.tx(async (c) => {
          await billing.ledger(c, p.user_id, -Number(p.amount), 'refund', `Payme qaytarish #${p.id}`, p.id);
          await c.query(`UPDATE payments SET ext_state=-2, cancel_time=$2, reason=$3, status='cancelled' WHERE id=$1`, [p.id, now, reason]);
        });
      } catch (e) {
        if (e.code === 'NO_FUNDS') throw new PErr(-31007, 'Mablag\' sarflangan, bekor qilib bo\'lmaydi');
        throw e;
      }
      return { transaction: String(p.id), cancel_time: now, state: -2 };
    }
    return { transaction: String(p.id), cancel_time: p.cancel_time, state: p.ext_state };
  },

  async CheckTransaction({ id }) {
    const p = await paymeByExt(id);
    if (!p) throw new PErr(-31003, 'Tranzaksiya topilmadi');
    return {
      create_time: p.create_time || 0, perform_time: p.perform_time || 0, cancel_time: p.cancel_time || 0,
      transaction: String(p.id), state: p.ext_state, reason: p.reason ?? null,
    };
  },

  async GetStatement({ from, to }) {
    const { rows } = await q(
      `SELECT * FROM payments WHERE provider='payme' AND ext_id IS NOT NULL AND create_time BETWEEN $1 AND $2 ORDER BY create_time`,
      [Number(from) || 0, Number(to) || Date.now()]);
    return {
      transactions: rows.map((p) => ({
        id: p.ext_id, time: p.ext_time || p.create_time, amount: Number(p.amount) * 100,
        account: { order_id: String(p.id) },
        create_time: p.create_time || 0, perform_time: p.perform_time || 0, cancel_time: p.cancel_time || 0,
        transaction: String(p.id), state: p.ext_state, reason: p.reason ?? null,
      })),
    };
  },
};

router.post('/payments/payme', async (req, res) => {
  const body = req.body || {};
  const rid = body.id ?? null;
  const fail = (code, msg, data) => res.json({ id: rid, error: { code, message: pMsg(msg), data } });

  // Basic auth: "Paycom:<kalit>"
  const key = process.env.PAYME_KEY;
  const h = req.headers.authorization || '';
  let ok = false;
  if (key && h.startsWith('Basic ')) {
    const dec = Buffer.from(h.slice(6), 'base64').toString();
    const i = dec.indexOf(':');
    ok = i > 0 && dec.slice(i + 1) === key;
  }
  if (!ok) return fail(-32504, 'Ruxsat yo\'q');

  const fn = PAYME[body.method];
  if (!fn) return fail(-32601, 'Metod topilmadi', body.method);
  try {
    const result = await fn(body.params || {});
    res.json({ id: rid, result });
  } catch (e) {
    if (e instanceof PErr) return fail(e.code, e.message, e.data);
    console.error('Payme xatosi:', e);
    fail(-32400, 'Ichki xatolik');
  }
});

/* ===================== CLICK (SHOP API) ===================== */
// Click kabinetida: Prepare URL = https://SAYT/api/payments/click/prepare
//                   Complete URL = https://SAYT/api/payments/click/complete

const md5 = (s) => crypto.createHash('md5').update(s).digest('hex');

async function clickHandle(req, res, action) {
  const b = req.body || {};
  const reply = (o) => res.json({ click_trans_id: b.click_trans_id, merchant_trans_id: b.merchant_trans_id, ...o });
  const secret = process.env.CLICK_SECRET_KEY;
  if (!secret) return reply({ error: -8, error_note: 'Click sozlanmagan' });
  if (String(b.action) !== String(action)) return reply({ error: -3, error_note: 'Action not found' });

  const src = `${b.click_trans_id}${b.service_id}${secret}${b.merchant_trans_id}`
    + `${action === 1 ? (b.merchant_prepare_id ?? '') : ''}${b.amount}${b.action}${b.sign_time}`;
  if (!b.sign_string || md5(src) !== String(b.sign_string).toLowerCase()) {
    return reply({ error: -1, error_note: 'SIGN CHECK FAILED!' });
  }
  if (String(b.service_id) !== String(process.env.CLICK_SERVICE_ID)) {
    return reply({ error: -8, error_note: 'Error in request from click' });
  }

  const { rows } = await q(`SELECT * FROM payments WHERE id=$1 AND provider='click'`, [parseInt(b.merchant_trans_id, 10) || 0]);
  const p = rows[0];
  if (!p) return reply({ error: -5, error_note: 'User does not exist' });
  if (Math.abs(parseFloat(b.amount) - Number(p.amount)) > 0.01) return reply({ error: -2, error_note: 'Incorrect parameter amount' });

  if (action === 0) {
    if (p.status === 'paid') return reply({ error: -4, error_note: 'Already paid' });
    if (p.status === 'cancelled') return reply({ error: -9, error_note: 'Transaction cancelled' });
    await q(`UPDATE payments SET ext_id=$2, status='processing', create_time=$3 WHERE id=$1`, [p.id, String(b.click_trans_id), Date.now()]);
    return reply({ merchant_prepare_id: p.id, error: 0, error_note: 'Success' });
  }

  // Complete
  if (String(b.merchant_prepare_id) !== String(p.id) || String(p.ext_id) !== String(b.click_trans_id)) {
    return reply({ error: -6, error_note: 'Transaction does not exist' });
  }
  if (p.status === 'paid') return reply({ merchant_confirm_id: p.id, error: -4, error_note: 'Already paid' });
  if (p.status === 'cancelled') return reply({ merchant_confirm_id: p.id, error: -9, error_note: 'Transaction cancelled' });
  if (parseInt(b.error, 10) < 0) {
    await q(`UPDATE payments SET status='cancelled', cancel_time=$2 WHERE id=$1`, [p.id, Date.now()]);
    return reply({ merchant_confirm_id: p.id, error: -9, error_note: 'Transaction cancelled' });
  }
  const done = await billing.tx(async (c) => {
    const r = await c.query(`UPDATE payments SET status='paid', paid_at=now(), perform_time=$2 WHERE id=$1 AND status<>'paid' RETURNING *`, [p.id, Date.now()]);
    if (!r.rows[0]) return null;
    await billing.ledger(c, p.user_id, Number(p.amount), 'topup', `Click orqali to'ldirish #${p.id}`, p.id);
    return r.rows[0];
  });
  if (done) credited(done);
  return reply({ merchant_confirm_id: p.id, error: 0, error_note: 'Success' });
}

router.post('/payments/click/prepare', (req, res) => clickHandle(req, res, 0).catch((e) => {
  console.error('Click xatosi:', e); res.json({ error: -7, error_note: 'Failed to update user' });
}));
router.post('/payments/click/complete', (req, res) => clickHandle(req, res, 1).catch((e) => {
  console.error('Click xatosi:', e); res.json({ error: -7, error_note: 'Failed to update user' });
}));

module.exports = router;
