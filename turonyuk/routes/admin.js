const express = require('express');
const bcrypt = require('bcryptjs');
const { q, log } = require('../db');
const { requireRole, wrap } = require('../lib/util');
const billing = require('../lib/billing');

const router = express.Router();
router.use(requireRole('admin'));

router.get('/stats', wrap(async (req, res) => {
  const t = await q(`SELECT
    (SELECT count(*)::int FROM users) AS users,
    (SELECT count(*)::int FROM users WHERE role='shipper') AS shippers,
    (SELECT count(*)::int FROM users WHERE role='carrier') AS carriers,
    (SELECT count(*)::int FROM users WHERE is_blocked) AS blocked,
    (SELECT count(*)::int FROM cargos) AS cargos,
    (SELECT count(*)::int FROM cargos WHERE status='active') AS cargos_active,
    (SELECT count(*)::int FROM trucks) AS trucks,
    (SELECT count(*)::int FROM trucks WHERE status='active') AS trucks_active,
    (SELECT count(*)::int FROM offers) AS offers,
    (SELECT count(*)::int FROM offers WHERE status='accepted') AS deals,
    (SELECT count(*)::int FROM users WHERE created_at > now()-interval '7 days') AS users_week`);
  const days = await q(`
    SELECT to_char(d::date,'YYYY-MM-DD') AS day,
      (SELECT count(*)::int FROM users WHERE created_at::date=d::date) AS users,
      (SELECT count(*)::int FROM cargos WHERE created_at::date=d::date) AS cargos,
      (SELECT count(*)::int FROM trucks WHERE created_at::date=d::date) AS trucks
    FROM generate_series(current_date-13, current_date, interval '1 day') d ORDER BY d`);
  const activity = await q(`SELECT a.*, u.name, u.email FROM activity_log a LEFT JOIN users u ON u.id=a.user_id
    ORDER BY a.created_at DESC LIMIT 30`);
  res.json({ totals: t.rows[0], days: days.rows, activity: activity.rows });
}));

router.get('/users', wrap(async (req, res) => {
  const p = []; const w = [];
  if (req.query.q) { p.push('%' + req.query.q + '%'); w.push(`(email ILIKE $${p.length} OR name ILIKE $${p.length} OR phone ILIKE $${p.length} OR company ILIKE $${p.length})`); }
  if (req.query.role) { p.push(req.query.role); w.push(`role=$${p.length}`); }
  if (req.query.blocked === '1') w.push('is_blocked');
  const { rows } = await q(`SELECT id,email,name,phone,company,role,is_blocked,last_login,created_at,balance,pro_until,
      (SELECT count(*)::int FROM cargos c WHERE c.user_id=users.id) AS cargo_count,
      (SELECT count(*)::int FROM trucks t WHERE t.user_id=users.id) AS truck_count
    FROM users ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY created_at DESC LIMIT 500`, p);
  res.json({ items: rows });
}));

router.post('/users', wrap(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const role = ['admin', 'shipper', 'carrier'].includes(req.body.role) ? req.body.role : 'shipper';
  const name = String(req.body.name || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return res.status(400).json({ error: 'Email noto\'g\'ri' });
  if (password.length < 6) return res.status(400).json({ error: 'Parol kamida 6 belgi' });
  if (name.length < 2) return res.status(400).json({ error: 'Ism kiriting' });
  const ex = await q('SELECT 1 FROM users WHERE email=$1', [email]);
  if (ex.rows.length) return res.status(409).json({ error: 'Bu email band' });
  const { rows } = await q(`INSERT INTO users(email,password_hash,name,phone,role) VALUES($1,$2,$3,$4,$5) RETURNING id`,
    [email, await bcrypt.hash(password, 10), name, req.body.phone || null, role]);
  log(req.user.id, 'admin_user_create', `${email} (${role})`);
  res.json({ id: rows[0].id });
}));

router.patch('/users/:id', wrap(async (req, res) => {
  const id = +req.params.id || 0;
  if (id === req.user.id && (req.body.role && req.body.role !== 'admin' || req.body.is_blocked === true)) {
    return res.status(400).json({ error: 'O\'zingizni bloklay yoki admin huquqidan mahrum qila olmaysiz' });
  }
  const sets = []; const p = [id];
  if (['admin', 'shipper', 'carrier'].includes(req.body.role)) { p.push(req.body.role); sets.push(`role=$${p.length}`); }
  if (typeof req.body.is_blocked === 'boolean') { p.push(req.body.is_blocked); sets.push(`is_blocked=$${p.length}`); }
  for (const k of ['name', 'phone', 'company']) if (typeof req.body[k] === 'string') { p.push(req.body[k].trim() || null); sets.push(`${k}=$${p.length}`); }
  if (!sets.length) return res.status(400).json({ error: 'O\'zgartirish yo\'q' });
  const { rows } = await q(`UPDATE users SET ${sets.join(',')} WHERE id=$1 RETURNING id,email,role,is_blocked`, p);
  if (!rows[0]) return res.status(404).json({ error: 'Topilmadi' });
  log(req.user.id, 'admin_user_update', `${rows[0].email}: ${JSON.stringify(req.body)}`);
  res.json(rows[0]);
}));

router.post('/users/:id/password', wrap(async (req, res) => {
  const pw = String(req.body.password || '');
  if (pw.length < 6) return res.status(400).json({ error: 'Parol kamida 6 belgi' });
  const { rows } = await q('UPDATE users SET password_hash=$1 WHERE id=$2 RETURNING email', [await bcrypt.hash(pw, 10), +req.params.id || 0]);
  if (!rows[0]) return res.status(404).json({ error: 'Topilmadi' });
  log(req.user.id, 'admin_password_reset', rows[0].email);
  res.json({ ok: true });
}));

router.delete('/users/:id', wrap(async (req, res) => {
  const id = +req.params.id || 0;
  if (id === req.user.id) return res.status(400).json({ error: 'O\'zingizni o\'chira olmaysiz' });
  const { rows } = await q('DELETE FROM users WHERE id=$1 RETURNING email', [id]);
  if (rows[0]) log(req.user.id, 'admin_user_delete', rows[0].email);
  res.json({ ok: true });
}));

router.get('/offers', wrap(async (req, res) => {
  const { rows } = await q(`SELECT o.*, s.name AS sender_name, s.email AS sender_email, r.name AS receiver_name, r.email AS receiver_email,
      c.title AS cargo_title, t.brand AS truck_brand, t.model AS truck_model
    FROM offers o JOIN users s ON s.id=o.sender_id JOIN users r ON r.id=o.receiver_id
    LEFT JOIN cargos c ON c.id=o.cargo_id LEFT JOIN trucks t ON t.id=o.truck_id
    ORDER BY o.created_at DESC LIMIT 300`);
  res.json({ items: rows });
}));

router.delete('/offers/:id', wrap(async (req, res) => {
  await q('DELETE FROM offers WHERE id=$1', [+req.params.id || 0]);
  res.json({ ok: true });
}));

/* ===================== MOLIYA ===================== */

router.get('/finance', wrap(async (req, res) => {
  const t = await q(`SELECT
    (SELECT coalesce(sum(amount),0)::bigint FROM payments WHERE status='paid') AS revenue,
    (SELECT coalesce(sum(amount),0)::bigint FROM payments WHERE status='paid' AND paid_at >= date_trunc('month', now())) AS revenue_month,
    (SELECT coalesce(sum(amount),0)::bigint FROM payments WHERE status='paid' AND paid_at >= current_date) AS revenue_today,
    (SELECT count(*) FROM payments WHERE status='paid') AS paid_count,
    (SELECT coalesce(sum(balance),0)::bigint FROM users) AS balances,
    (SELECT coalesce(-sum(amount),0)::bigint FROM transactions WHERE type IN ('top_cargo','top_truck')) AS spent_top,
    (SELECT coalesce(-sum(amount),0)::bigint FROM transactions WHERE type='pro') AS spent_pro,
    (SELECT count(*) FROM users WHERE pro_until > now()) AS pro_active,
    (SELECT count(*) FROM cargos WHERE top_until > now()) + (SELECT count(*) FROM trucks WHERE top_until > now()) AS top_active`);
  const pays = await q(`SELECT p.*, u.name, u.email FROM payments p JOIN users u ON u.id=p.user_id ORDER BY p.created_at DESC LIMIT 200`);
  const txs = await q(`SELECT t.*, u.name, u.email FROM transactions t JOIN users u ON u.id=t.user_id ORDER BY t.created_at DESC LIMIT 200`);
  res.json({
    totals: t.rows[0],
    payments: pays.rows,
    transactions: txs.rows,
    settings: await billing.getSettings(),
    providers: {
      payme: !!(process.env.PAYME_MERCHANT_ID && process.env.PAYME_KEY),
      payme_test: process.env.PAYME_TEST === 'true',
      click: !!(process.env.CLICK_SERVICE_ID && process.env.CLICK_MERCHANT_ID && process.env.CLICK_SECRET_KEY),
    },
  });
}));

router.put('/billing-settings', wrap(async (req, res) => {
  try {
    const s = await billing.setSettings(req.body || {});
    log(req.user.id, 'admin_billing_settings', JSON.stringify(req.body));
    res.json(s);
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message });
  }
}));

// Balansni qo'lda o'zgartirish (bonus, naqd to'lov, tuzatish)
router.post('/users/:id/balance', wrap(async (req, res) => {
  const amount = Math.round(Number(req.body.amount));
  if (!Number.isFinite(amount) || amount === 0 || Math.abs(amount) > 100000000) return res.status(400).json({ error: 'Summani kiriting (masalan 50000 yoki -20000)' });
  const note = String(req.body.note || '').trim().slice(0, 200) || 'Admin tomonidan';
  try {
    const balance = await billing.tx((c) => billing.ledger(c, +req.params.id || 0, amount, 'admin_adjust', note));
    log(req.user.id, 'admin_balance', `#${req.params.id}: ${amount > 0 ? '+' : ''}${amount} (${note})`);
    res.json({ balance });
  } catch (e) {
    if (e.code === 'NO_FUNDS') return res.status(400).json({ error: 'Balans manfiy bo\'lib qoladi' });
    throw e;
  }
}));

// PRO'ni sovg'a qilish yoki o'chirish
router.post('/users/:id/pro', wrap(async (req, res) => {
  const days = parseInt(req.body.days, 10);
  if (!Number.isFinite(days) || days < 0 || days > 3650) return res.status(400).json({ error: 'Kunlar soni 0–3650' });
  const { rows } = await q(days === 0
    ? 'UPDATE users SET pro_until=NULL WHERE id=$1 RETURNING pro_until'
    : `UPDATE users SET pro_until = GREATEST(coalesce(pro_until, now()), now()) + make_interval(days => $2) WHERE id=$1 RETURNING pro_until`,
  days === 0 ? [+req.params.id || 0] : [+req.params.id || 0, days]);
  if (!rows[0] && days !== 0) return res.status(404).json({ error: 'Topilmadi' });
  log(req.user.id, 'admin_pro', `#${req.params.id}: ${days} kun`);
  res.json({ pro_until: rows[0] ? rows[0].pro_until : null });
}));

module.exports = router;
