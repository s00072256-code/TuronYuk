const express = require('express');
const bcrypt = require('bcryptjs');
const { q, log } = require('../db');
const { requireRole, wrap } = require('../lib/util');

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
  const { rows } = await q(`SELECT id,email,name,phone,company,role,is_blocked,last_login,created_at,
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

module.exports = router;
