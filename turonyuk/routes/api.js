const express = require('express');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const { q, log } = require('../db');
const {
  COOKIE, setAuthCookie, requireAuth, requireRole, pick, validCoord, haversineSql, wrap, rateLimit,
} = require('../lib/util');

const push = require('../lib/push');
const billing = require('../lib/billing');

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 8 },
  fileFilter: (req, file, cb) => cb(null, /^image\/(jpeg|png|webp)$/.test(file.mimetype)),
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30 });

/* ===================== AUTH ===================== */

router.post('/auth/register', authLimiter, wrap(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const name = String(req.body.name || '').trim().slice(0, 120);
  const phone = String(req.body.phone || '').trim().slice(0, 40);
  const company = String(req.body.company || '').trim().slice(0, 160);
  const role = req.body.role === 'carrier' ? 'carrier' : 'shipper';

  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Email noto\'g\'ri kiritilgan' });
  if (password.length < 6) return res.status(400).json({ error: 'Parol kamida 6 ta belgidan iborat bo\'lsin' });
  if (name.length < 2) return res.status(400).json({ error: 'Ismingizni kiriting' });

  const exists = await q('SELECT 1 FROM users WHERE email=$1', [email]);
  if (exists.rows.length) return res.status(409).json({ error: 'Bu email bilan allaqachon ro\'yxatdan o\'tilgan' });

  const hash = await bcrypt.hash(password, 10);
  const { rows } = await q(
    `INSERT INTO users(email,password_hash,name,phone,company,role,last_login)
     VALUES($1,$2,$3,$4,$5,$6,now()) RETURNING id,email,name,phone,company,role,created_at`,
    [email, hash, name, phone || null, company || null, role]
  );
  setAuthCookie(res, rows[0]);
  log(rows[0].id, 'register', email);
  res.json({ user: rows[0] });
}));

router.post('/auth/login', authLimiter, wrap(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const { rows } = await q('SELECT * FROM users WHERE email=$1', [email]);
  const u = rows[0];
  if (!u || !(await bcrypt.compare(password, u.password_hash))) {
    return res.status(401).json({ error: 'Email yoki parol noto\'g\'ri' });
  }
  if (u.is_blocked) return res.status(403).json({ error: 'Hisobingiz administrator tomonidan bloklangan' });
  await q('UPDATE users SET last_login=now() WHERE id=$1', [u.id]);
  setAuthCookie(res, u);
  log(u.id, 'login', email);
  delete u.password_hash;
  res.json({ user: u });
}));

router.post('/auth/logout', (req, res) => {
  res.clearCookie(COOKIE);
  res.json({ ok: true });
});

router.get('/me', (req, res) => res.json({ user: req.user || null }));

router.put('/me', requireAuth, wrap(async (req, res) => {
  const name = String(req.body.name || '').trim().slice(0, 120);
  if (name.length < 2) return res.status(400).json({ error: 'Ismingizni kiriting' });
  const { rows } = await q(
    `UPDATE users SET name=$1, phone=$2, company=$3 WHERE id=$4
     RETURNING id,email,name,phone,company,role,created_at`,
    [name, String(req.body.phone || '').trim().slice(0, 40) || null,
      String(req.body.company || '').trim().slice(0, 160) || null, req.user.id]
  );
  res.json({ user: rows[0] });
}));

router.put('/me/password', requireAuth, wrap(async (req, res) => {
  const { current, password } = req.body;
  if (!password || String(password).length < 6) return res.status(400).json({ error: 'Yangi parol kamida 6 ta belgi' });
  const { rows } = await q('SELECT password_hash FROM users WHERE id=$1', [req.user.id]);
  if (!(await bcrypt.compare(String(current || ''), rows[0].password_hash))) {
    return res.status(400).json({ error: 'Joriy parol noto\'g\'ri' });
  }
  await q('UPDATE users SET password_hash=$1 WHERE id=$2', [await bcrypt.hash(String(password), 10), req.user.id]);
  res.json({ ok: true });
}));

/* ===================== UMUMIY STATISTIKA ===================== */

router.get('/stats', wrap(async (req, res) => {
  const { rows } = await q(`SELECT
    (SELECT count(*)::int FROM cargos WHERE status='active') AS cargos,
    (SELECT count(*)::int FROM trucks WHERE status='active') AS trucks,
    (SELECT count(*)::int FROM users WHERE role<>'admin') AS users,
    (SELECT count(*)::int FROM offers WHERE status='accepted') AS deals`);
  res.json(rows[0]);
}));

/* ===================== YUKLAR ===================== */

const CARGO_FIELDS = {
  title: 's200', cargo_type: 's60', from_address: 's300', from_lat: 'c', from_lng: 'c',
  to_address: 's300', to_lat: 'c', to_lng: 'c', weight_t: 'n', volume_m3: 'n', length_m: 'n',
  width_m: 'n', height_m: 'n', quantity: 'i', packaging: 's100', body_type: 's60', temperature: 's40',
  is_dangerous: 'b', load_date: 'd', price: 'n', currency: 's10', payment_type: 's60',
  description: 's3000', contact_phone: 's40',
};

function checkCargo(d, partial) {
  const req = ['title', 'from_address', 'to_address', 'weight_t'];
  for (const k of req) if (!partial || k in d) if (d[k] === null || d[k] === undefined || d[k] === '') return `Majburiy maydon to'ldirilmagan: ${k}`;
  if (!partial || 'from_lat' in d) if (!validCoord(d.from_lat, d.from_lng)) return 'Yuklash joyini xaritada belgilang';
  if (!partial || 'to_lat' in d) if (!validCoord(d.to_lat, d.to_lng)) return 'Tushirish joyini xaritada belgilang';
  return null;
}

function listFilters(req, kind) {
  const p = []; const w = [];
  const add = (sql, v) => { p.push(v); w.push(sql.replace('?', '$' + p.length)); };
  const Q = req.query;
  const a = kind === 'cargo' ? 'c' : 't';

  if (Q.mine === '1' && req.user) add(`${a}.user_id = ?`, req.user.id);
  else if (Q.all === '1' && req.user && req.user.role === 'admin') { if (Q.status) add(`${a}.status = ?`, Q.status); }
  else { w.push(`${a}.status='active'`, 'u.is_blocked=false'); }
  if (Q.user_id && req.user && req.user.role === 'admin') add(`${a}.user_id = ?`, +Q.user_id);

  if (Q.q) {
    p.push('%' + String(Q.q).slice(0, 100) + '%'); const i = '$' + p.length;
    w.push(kind === 'cargo'
      ? `(c.title ILIKE ${i} OR c.from_address ILIKE ${i} OR c.to_address ILIKE ${i} OR c.description ILIKE ${i} OR c.cargo_type ILIKE ${i})`
      : `(t.brand ILIKE ${i} OR t.model ILIKE ${i} OR t.location_address ILIKE ${i} OR t.preferred_routes ILIKE ${i} OR t.description ILIKE ${i})`);
  }
  if (Q.body_type) add(`${a}.body_type = ?`, String(Q.body_type));

  if (kind === 'cargo') {
    if (Q.cargo_type) add('c.cargo_type = ?', String(Q.cargo_type));
    if (Q.min_weight) add('c.weight_t >= ?', +Q.min_weight || 0);
    if (Q.max_weight) add('c.weight_t <= ?', +Q.max_weight || 0);
    if (Q.max_volume) add('c.volume_m3 <= ?', +Q.max_volume || 0);
    if (Q.to) add('c.to_address ILIKE ?', '%' + String(Q.to).slice(0, 100) + '%');
    if (Q.from) add('c.from_address ILIKE ?', '%' + String(Q.from).slice(0, 100) + '%');
  } else {
    if (Q.min_capacity) add('t.capacity_t >= ?', +Q.min_capacity || 0);
    if (Q.min_volume) add('t.volume_m3 >= ?', +Q.min_volume || 0);
    if (Q.min_length) add('t.length_m >= ?', +Q.min_length || 0);
  }

  let distSql = null;
  const lat = parseFloat(Q.lat), lng = parseFloat(Q.lng), radius = parseFloat(Q.radius);
  if (validCoord(lat, lng)) {
    p.push(lat); const li = '$' + p.length; p.push(lng); const gi = '$' + p.length;
    distSql = kind === 'cargo' ? haversineSql('c.from_lat', 'c.from_lng', li, gi) : haversineSql('t.lat', 't.lng', li, gi);
    if (radius > 0) { p.push(radius); w.push(`${distSql} <= $${p.length}`); }
  }
  return { p, where: w.length ? 'WHERE ' + w.join(' AND ') : '', distSql };
}

function orderBy(sort, a, distSql) {
  return `(${a}.top_until IS NOT NULL AND ${a}.top_until > now()) DESC, ` + baseOrder(sort, a, distSql);
}
function baseOrder(sort, a, distSql) {
  switch (sort) {
    case 'price_asc': return `${a}.price${a === 't' ? '_per_km' : ''} ASC NULLS LAST`;
    case 'price_desc': return `${a}.price${a === 't' ? '_per_km' : ''} DESC NULLS LAST`;
    case 'weight_desc': return a === 'c' ? 'c.weight_t DESC' : 't.capacity_t DESC';
    case 'distance': return distSql ? distSql + ' ASC' : `${a}.created_at DESC`;
    default: return `${a}.created_at DESC`;
  }
}

router.get('/cargos', wrap(async (req, res) => {
  const { p, where, distSql } = listFilters(req, 'cargo');
  const limit = Math.min(parseInt(req.query.limit) || 24, 500);
  const offset = Math.max(parseInt(req.query.offset) || 0, 0);
  const total = await q(`SELECT count(*)::int AS n FROM cargos c JOIN users u ON u.id=c.user_id ${where}`, p);
  const { rows } = await q(
    `SELECT c.*, u.name AS owner_name, u.company AS owner_company, (u.pro_until > now()) AS owner_pro
       ${distSql ? `, round(${distSql}::numeric,1) AS distance_km` : ''}
     FROM cargos c JOIN users u ON u.id=c.user_id ${where}
     ORDER BY ${orderBy(req.query.sort, 'c', distSql)} LIMIT ${limit} OFFSET ${offset}`, p);
  res.json({ items: rows, total: total.rows[0].n });
}));

router.get('/cargos/:id', wrap(async (req, res) => {
  const { rows } = await q(
    `SELECT c.*, u.name AS owner_name, u.company AS owner_company, (u.pro_until > now()) AS owner_pro, u.phone AS owner_phone,
            u.email AS owner_email, u.created_at AS owner_since, u.is_blocked AS owner_blocked
     FROM cargos c JOIN users u ON u.id=c.user_id WHERE c.id=$1`, [+req.params.id || 0]);
  const c = rows[0];
  const isOwner = req.user && (req.user.id === c?.user_id || req.user.role === 'admin');
  if (!c || ((c.status !== 'active' || c.owner_blocked) && !isOwner)) return res.status(404).json({ error: 'E\'lon topilmadi' });
  if (!req.user) { delete c.owner_phone; delete c.owner_email; c.contact_phone = c.contact_phone ? c.contact_phone.slice(0, 7) + ' ** **' : null; c.contact_hidden = true; }
  if (!isOwner) q('UPDATE cargos SET views=views+1 WHERE id=$1', [c.id]).catch(() => {});
  res.json(c);
}));

router.post('/cargos', requireRole('shipper', 'admin'), wrap(async (req, res) => {
  const lim = await billing.checkListingLimit(req.user);
  if (lim) return res.status(403).json({ error: lim, code: 'LIMIT' });
  const d = pick(req.body, CARGO_FIELDS);
  const err = checkCargo(d, false);
  if (err) return res.status(400).json({ error: err });
  const keys = Object.keys(d);
  const { rows } = await q(
    `INSERT INTO cargos(user_id,${keys.join(',')}) VALUES($1,${keys.map((_, i) => '$' + (i + 2)).join(',')}) RETURNING *`,
    [req.user.id, ...keys.map((k) => d[k])]);
  log(req.user.id, 'cargo_create', `#${rows[0].id} ${rows[0].title}`);
  res.json(rows[0]);
}));

async function ownOr404(table, id, user) {
  const { rows } = await q(`SELECT * FROM ${table} WHERE id=$1`, [+id || 0]);
  if (!rows[0]) return null;
  if (rows[0].user_id !== user.id && user.role !== 'admin') return false;
  return rows[0];
}

router.put('/cargos/:id', requireAuth, wrap(async (req, res) => {
  const row = await ownOr404('cargos', req.params.id, req.user);
  if (row === null) return res.status(404).json({ error: 'Topilmadi' });
  if (row === false) return res.status(403).json({ error: 'Ruxsat yo\'q' });
  const d = pick(req.body, CARGO_FIELDS);
  const err = checkCargo({ ...row, ...d }, false);
  if (err) return res.status(400).json({ error: err });
  const keys = Object.keys(d);
  if (!keys.length) return res.json(row);
  const { rows } = await q(
    `UPDATE cargos SET ${keys.map((k, i) => `${k}=$${i + 2}`).join(',')}, updated_at=now() WHERE id=$1 RETURNING *`,
    [row.id, ...keys.map((k) => d[k])]);
  res.json(rows[0]);
}));

router.patch('/cargos/:id/status', requireAuth, wrap(async (req, res) => {
  const row = await ownOr404('cargos', req.params.id, req.user);
  if (!row) return res.status(row === null ? 404 : 403).json({ error: 'Ruxsat yo\'q' });
  const s = req.body.status;
  const allowed = req.user.role === 'admin' ? ['active', 'closed', 'blocked'] : ['active', 'closed'];
  if (!allowed.includes(s)) return res.status(400).json({ error: 'Noto\'g\'ri holat' });
  if (row.status === 'blocked' && req.user.role !== 'admin') return res.status(403).json({ error: 'E\'lon admin tomonidan bloklangan' });
  if (s === 'active' && row.status !== 'active' && req.user.role !== 'admin') {
    const owner = (await q('SELECT id, role, pro_until FROM users WHERE id=$1', [row.user_id])).rows[0];
    const lim = await billing.checkListingLimit(owner);
    if (lim) return res.status(403).json({ error: lim, code: 'LIMIT' });
  }
  await q('UPDATE cargos SET status=$1, updated_at=now() WHERE id=$2', [s, row.id]);
  log(req.user.id, 'cargo_status', `#${row.id} → ${s}`);
  res.json({ ok: true });
}));

router.delete('/cargos/:id', requireAuth, wrap(async (req, res) => {
  const row = await ownOr404('cargos', req.params.id, req.user);
  if (!row) return res.status(row === null ? 404 : 403).json({ error: 'Ruxsat yo\'q' });
  await q('DELETE FROM cargos WHERE id=$1', [row.id]);
  log(req.user.id, 'cargo_delete', `#${row.id} ${row.title}`);
  res.json({ ok: true });
}));

/* ===================== MOSHINALAR ===================== */

const TRUCK_FIELDS = {
  brand: 's80', model: 's80', year: 'i', plate: 's20', body_type: 's60', capacity_t: 'n',
  volume_m3: 'n', length_m: 'n', width_m: 'n', height_m: 'n', location_address: 's300',
  lat: 'c', lng: 'c', available_from: 'd', preferred_routes: 's500', price_per_km: 'n',
  currency: 's10', has_gps: 'b', has_insurance: 'b', auto_location: 'b', description: 's3000', contact_phone: 's40',
};

function checkTruck(d) {
  for (const k of ['brand', 'body_type', 'capacity_t', 'location_address']) {
    if (d[k] === null || d[k] === undefined || d[k] === '') return `Majburiy maydon to'ldirilmagan: ${k}`;
  }
  if (!validCoord(d.lat, d.lng)) return 'Moshina joylashuvini xaritada belgilang';
  if (d.year && (d.year < 1950 || d.year > new Date().getFullYear() + 1)) return 'Ishlab chiqarilgan yil noto\'g\'ri';
  return null;
}

const TRUCK_SELECT = `t.*, u.name AS owner_name, u.company AS owner_company, (u.pro_until > now()) AS owner_pro,
  (SELECT id FROM truck_images i WHERE i.truck_id=t.id ORDER BY position,id LIMIT 1) AS image_id,
  (SELECT count(*)::int FROM truck_images i WHERE i.truck_id=t.id) AS image_count`;

router.get('/trucks', wrap(async (req, res) => {
  const { p, where, distSql } = listFilters(req, 'truck');
  const limit = Math.min(parseInt(req.query.limit) || 24, 500);
  const offset = Math.max(parseInt(req.query.offset) || 0, 0);
  const total = await q(`SELECT count(*)::int AS n FROM trucks t JOIN users u ON u.id=t.user_id ${where}`, p);
  const { rows } = await q(
    `SELECT ${TRUCK_SELECT} ${distSql ? `, round(${distSql}::numeric,1) AS distance_km` : ''}
     FROM trucks t JOIN users u ON u.id=t.user_id ${where}
     ORDER BY ${orderBy(req.query.sort, 't', distSql)} LIMIT ${limit} OFFSET ${offset}`, p);
  res.json({ items: rows, total: total.rows[0].n });
}));

router.get('/trucks/:id', wrap(async (req, res) => {
  const { rows } = await q(
    `SELECT ${TRUCK_SELECT}, u.phone AS owner_phone, u.email AS owner_email,
            u.created_at AS owner_since, u.is_blocked AS owner_blocked
     FROM trucks t JOIN users u ON u.id=t.user_id WHERE t.id=$1`, [+req.params.id || 0]);
  const t = rows[0];
  const isOwner = req.user && (req.user.id === t?.user_id || req.user.role === 'admin');
  if (!t || ((t.status !== 'active' || t.owner_blocked) && !isOwner)) return res.status(404).json({ error: 'E\'lon topilmadi' });
  const imgs = await q('SELECT id FROM truck_images WHERE truck_id=$1 ORDER BY position,id', [t.id]);
  t.images = imgs.rows.map((r) => r.id);
  if (!req.user) { delete t.owner_phone; delete t.owner_email; t.contact_phone = t.contact_phone ? t.contact_phone.slice(0, 7) + ' ** **' : null; t.contact_hidden = true; }
  if (!isOwner) q('UPDATE trucks SET views=views+1 WHERE id=$1', [t.id]).catch(() => {});
  res.json(t);
}));

async function saveImages(truckId, files) {
  const { rows } = await q('SELECT count(*)::int AS n, coalesce(max(position),0) AS m FROM truck_images WHERE truck_id=$1', [truckId]);
  let n = rows[0].n, pos = rows[0].m;
  for (const f of files || []) {
    if (n >= 8) break;
    await q('INSERT INTO truck_images(truck_id,mime,data,position) VALUES($1,$2,$3,$4)', [truckId, f.mimetype, f.buffer, ++pos]);
    n++;
  }
}

router.post('/trucks', requireRole('carrier', 'admin'), upload.array('images', 8), wrap(async (req, res) => {
  const lim = await billing.checkListingLimit(req.user);
  if (lim) return res.status(403).json({ error: lim, code: 'LIMIT' });
  const d = pick(req.body, TRUCK_FIELDS);
  const err = checkTruck(d);
  if (err) return res.status(400).json({ error: err });
  const keys = Object.keys(d);
  const { rows } = await q(
    `INSERT INTO trucks(user_id,${keys.join(',')}) VALUES($1,${keys.map((_, i) => '$' + (i + 2)).join(',')}) RETURNING *`,
    [req.user.id, ...keys.map((k) => d[k])]);
  await saveImages(rows[0].id, req.files);
  log(req.user.id, 'truck_create', `#${rows[0].id} ${rows[0].brand}`);
  res.json(rows[0]);
}));

router.put('/trucks/:id', requireAuth, upload.array('images', 8), wrap(async (req, res) => {
  const row = await ownOr404('trucks', req.params.id, req.user);
  if (row === null) return res.status(404).json({ error: 'Topilmadi' });
  if (row === false) return res.status(403).json({ error: 'Ruxsat yo\'q' });
  const d = pick(req.body, TRUCK_FIELDS);
  const err = checkTruck({ ...row, ...d });
  if (err) return res.status(400).json({ error: err });
  const keys = Object.keys(d);
  let out = row;
  if (keys.length) {
    const r = await q(
      `UPDATE trucks SET ${keys.map((k, i) => `${k}=$${i + 2}`).join(',')}, updated_at=now() WHERE id=$1 RETURNING *`,
      [row.id, ...keys.map((k) => d[k])]);
    out = r.rows[0];
  }
  const remove = String(req.body.remove_images || '').split(',').map((x) => parseInt(x)).filter(Boolean);
  if (remove.length) await q('DELETE FROM truck_images WHERE truck_id=$1 AND id = ANY($2::int[])', [row.id, remove]);
  await saveImages(row.id, req.files);
  res.json(out);
}));

router.patch('/trucks/:id/status', requireAuth, wrap(async (req, res) => {
  const row = await ownOr404('trucks', req.params.id, req.user);
  if (!row) return res.status(row === null ? 404 : 403).json({ error: 'Ruxsat yo\'q' });
  const s = req.body.status;
  const allowed = req.user.role === 'admin' ? ['active', 'closed', 'blocked'] : ['active', 'closed'];
  if (!allowed.includes(s)) return res.status(400).json({ error: 'Noto\'g\'ri holat' });
  if (row.status === 'blocked' && req.user.role !== 'admin') return res.status(403).json({ error: 'E\'lon admin tomonidan bloklangan' });
  if (s === 'active' && row.status !== 'active' && req.user.role !== 'admin') {
    const owner = (await q('SELECT id, role, pro_until FROM users WHERE id=$1', [row.user_id])).rows[0];
    const lim = await billing.checkListingLimit(owner);
    if (lim) return res.status(403).json({ error: lim, code: 'LIMIT' });
  }
  await q('UPDATE trucks SET status=$1, updated_at=now() WHERE id=$2', [s, row.id]);
  log(req.user.id, 'truck_status', `#${row.id} → ${s}`);
  res.json({ ok: true });
}));

router.delete('/trucks/:id', requireAuth, wrap(async (req, res) => {
  const row = await ownOr404('trucks', req.params.id, req.user);
  if (!row) return res.status(row === null ? 404 : 403).json({ error: 'Ruxsat yo\'q' });
  await q('DELETE FROM trucks WHERE id=$1', [row.id]);
  log(req.user.id, 'truck_delete', `#${row.id} ${row.brand}`);
  res.json({ ok: true });
}));

router.get('/images/:id', wrap(async (req, res) => {
  const { rows } = await q('SELECT mime,data FROM truck_images WHERE id=$1', [+req.params.id || 0]);
  if (!rows[0]) return res.status(404).end();
  res.set('Content-Type', rows[0].mime);
  res.set('Cache-Control', 'public, max-age=604800, immutable');
  res.send(rows[0].data);
}));

/* ===================== TAKLIFLAR ===================== */

router.post('/offers', requireAuth, wrap(async (req, res) => {
  const lim = await billing.checkOfferLimit(req.user);
  if (lim) return res.status(403).json({ error: lim, code: 'LIMIT' });
  const type = req.body.target_type === 'truck' ? 'truck' : 'cargo';
  const targetId = +req.body.target_id || 0;
  const attachId = +req.body.attach_id || null;
  const message = String(req.body.message || '').trim().slice(0, 1000);
  const price = parseFloat(req.body.price); const currency = String(req.body.currency || 'UZS').slice(0, 10);

  const table = type === 'cargo' ? 'cargos' : 'trucks';
  const label = type === 'cargo' ? 'title' : `brand || ' ' || coalesce(model,'')`;
  const { rows } = await q(`SELECT id,user_id,status,${label} AS label FROM ${table} WHERE id=$1`, [targetId]);
  const target = rows[0];
  if (!target || target.status !== 'active') return res.status(404).json({ error: 'E\'lon topilmadi yoki faol emas' });
  if (target.user_id === req.user.id) return res.status(400).json({ error: 'O\'z e\'loningizga taklif yubora olmaysiz' });
  if (!message && !isFinite(price)) return res.status(400).json({ error: 'Xabar yoki narx kiriting' });

  let cargoId = type === 'cargo' ? targetId : null;
  let truckId = type === 'truck' ? targetId : null;
  if (attachId) {
    const at = type === 'cargo' ? 'trucks' : 'cargos';
    const a = await q(`SELECT id FROM ${at} WHERE id=$1 AND user_id=$2`, [attachId, req.user.id]);
    if (a.rows[0]) { if (type === 'cargo') truckId = attachId; else cargoId = attachId; }
  }
  const dup = await q(
    `SELECT 1 FROM offers WHERE sender_id=$1 AND target_type=$2 AND ${type}_id=$3 AND status='pending'`,
    [req.user.id, type, targetId]);
  if (dup.rows.length) return res.status(409).json({ error: 'Siz bu e\'longa allaqachon taklif yuborgansiz' });

  const r = await q(
    `INSERT INTO offers(sender_id,receiver_id,cargo_id,truck_id,target_type,message,price,currency)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [req.user.id, target.user_id, cargoId, truckId, type, message || null, isFinite(price) ? price : null, currency]);
  log(req.user.id, 'offer_create', `${type} #${targetId}`);
  push.sendToUser(target.user_id, {
    title: 'Yangi taklif 📩',
    body: `${req.user.name}: ${target.label}${isFinite(price) ? ` — ${price.toLocaleString('ru-RU')} ${currency}` : ''}`,
    url: '/#/offers', tag: 'offer-' + r.rows[0].id,
  });
  res.json(r.rows[0]);
}));

router.get('/offers', requireAuth, wrap(async (req, res) => {
  const box = req.query.box === 'sent' ? 'sent' : 'inbox';
  const col = box === 'sent' ? 'o.sender_id' : 'o.receiver_id';
  const other = box === 'sent' ? 'o.receiver_id' : 'o.sender_id';
  const { rows } = await q(
    `SELECT o.*, ou.name AS other_name, ou.company AS other_company,
            CASE WHEN o.status='accepted' OR $2='inbox' THEN ou.phone END AS other_phone,
            CASE WHEN o.status='accepted' OR $2='inbox' THEN ou.email END AS other_email,
            c.title AS cargo_title, c.from_address, c.to_address, c.weight_t,
            t.brand AS truck_brand, t.model AS truck_model, t.body_type AS truck_body, t.capacity_t
     FROM offers o JOIN users ou ON ou.id=${other}
     LEFT JOIN cargos c ON c.id=o.cargo_id LEFT JOIN trucks t ON t.id=o.truck_id
     WHERE ${col}=$1 ORDER BY o.created_at DESC LIMIT 200`, [req.user.id, box]);
  if (box === 'inbox') q('UPDATE offers SET is_read=true WHERE receiver_id=$1 AND is_read=false', [req.user.id]).catch(() => {});
  res.json({ items: rows });
}));

router.get('/offers/unread', requireAuth, wrap(async (req, res) => {
  const { rows } = await q('SELECT count(*)::int AS n FROM offers WHERE receiver_id=$1 AND is_read=false', [req.user.id]);
  res.json(rows[0]);
}));

router.patch('/offers/:id', requireAuth, wrap(async (req, res) => {
  const s = req.body.status;
  if (!['accepted', 'rejected'].includes(s)) return res.status(400).json({ error: 'Noto\'g\'ri holat' });
  const { rows } = await q('UPDATE offers SET status=$1 WHERE id=$2 AND receiver_id=$3 RETURNING *', [s, +req.params.id || 0, req.user.id]);
  if (!rows[0]) return res.status(404).json({ error: 'Taklif topilmadi' });
  log(req.user.id, 'offer_' + s, `#${rows[0].id}`);
  push.sendToUser(rows[0].sender_id, {
    title: s === 'accepted' ? 'Taklifingiz qabul qilindi ✅' : 'Taklifingiz rad etildi',
    body: s === 'accepted' ? `${req.user.name} taklifingizni qabul qildi. Aloqa ma'lumotlari ochildi.` : `${req.user.name} taklifingizni rad etdi.`,
    url: '/#/offers?box=sent', tag: 'offer-' + rows[0].id,
  });
  res.json(rows[0]);
}));

router.delete('/offers/:id', requireAuth, wrap(async (req, res) => {
  await q(`DELETE FROM offers WHERE id=$1 AND sender_id=$2 AND status='pending'`, [+req.params.id || 0, req.user.id]);
  res.json({ ok: true });
}));

/* ===================== PUSH OBUNA ===================== */

router.get('/push/key', (req, res) => res.json({ key: push.getPublicKey() }));

router.post('/push/subscribe', requireAuth, wrap(async (req, res) => {
  const s = req.body || {};
  const endpoint = String(s.endpoint || '');
  const p256dh = s.keys && String(s.keys.p256dh || '');
  const auth = s.keys && String(s.keys.auth || '');
  if (!/^https:\/\//.test(endpoint) || !p256dh || !auth) return res.status(400).json({ error: 'Obuna ma\'lumoti noto\'g\'ri' });
  await q(`INSERT INTO push_subscriptions(user_id,endpoint,p256dh,auth) VALUES($1,$2,$3,$4)
           ON CONFLICT (endpoint) DO UPDATE SET user_id=EXCLUDED.user_id, p256dh=EXCLUDED.p256dh, auth=EXCLUDED.auth`,
    [req.user.id, endpoint.slice(0, 1000), p256dh.slice(0, 200), auth.slice(0, 100)]);
  res.json({ ok: true });
}));

router.post('/push/unsubscribe', wrap(async (req, res) => {
  if (req.body && req.body.endpoint) await q('DELETE FROM push_subscriptions WHERE endpoint=$1', [String(req.body.endpoint)]);
  res.json({ ok: true });
}));

router.post('/push/test', requireAuth, wrap(async (req, res) => {
  await push.sendToUser(req.user.id, { title: 'TuronYuk', body: 'Bildirishnomalar ishlayapti! 🎉', url: '/#/offers' });
  res.json({ ok: true });
}));

/* ===================== MOSHINA JOYLASHUVINI AVTOMATIK YANGILASH ===================== */

router.post('/trucks/location', requireRole('carrier', 'admin'), wrap(async (req, res) => {
  const lat = parseFloat(req.body.lat), lng = parseFloat(req.body.lng);
  if (!validCoord(lat, lng)) return res.status(400).json({ error: 'Koordinata noto\'g\'ri' });
  const { rows } = await q('SELECT id FROM trucks WHERE user_id=$1 AND auto_location=true AND status<>\'blocked\'', [req.user.id]);
  if (!rows.length) return res.json({ updated: 0 });
  let address = null;
  try {
    const d = await nominatim(`/reverse?format=json&zoom=12&lat=${lat.toFixed(4)}&lon=${lng.toFixed(4)}`);
    address = d.display_name || null;
  } catch (e) { /* manzil topilmasa koordinatalarni yozamiz */ }
  const r = await q(
    `UPDATE trucks SET lat=$2, lng=$3, location_address=coalesce($4, location_address), location_updated_at=now(), updated_at=now()
     WHERE user_id=$1 AND auto_location=true AND status<>'blocked' RETURNING id`,
    [req.user.id, lat, lng, address ? address.slice(0, 300) : null]);
  res.json({ updated: r.rowCount, address });
}));

/* ===================== GEOKODLASH (OpenStreetMap Nominatim) ===================== */

const geoCache = new Map();
async function nominatim(path) {
  if (geoCache.has(path)) return geoCache.get(path);
  const r = await fetch('https://nominatim.openstreetmap.org' + path, {
    headers: { 'User-Agent': 'TuronYuk/1.0 (logistics platform)', 'Accept-Language': 'uz,ru,en' },
  });
  if (!r.ok) throw new Error('geocode ' + r.status);
  const data = await r.json();
  if (geoCache.size > 2000) geoCache.clear();
  geoCache.set(path, data);
  return data;
}

router.get('/geocode', wrap(async (req, res) => {
  const s = String(req.query.q || '').trim().slice(0, 150);
  if (s.length < 2) return res.json([]);
  try {
    const data = await nominatim(`/search?format=json&limit=6&countrycodes=uz,kz,kg,tj,tm,ru,af,tr,cn,ir&q=${encodeURIComponent(s)}`);
    res.json(data.map((x) => ({ name: x.display_name, lat: +x.lat, lng: +x.lon })));
  } catch (e) { res.json([]); }
}));

router.get('/reverse', wrap(async (req, res) => {
  const lat = parseFloat(req.query.lat), lng = parseFloat(req.query.lng);
  if (!validCoord(lat, lng)) return res.json({ name: '' });
  try {
    const data = await nominatim(`/reverse?format=json&zoom=14&lat=${lat.toFixed(5)}&lon=${lng.toFixed(5)}`);
    res.json({ name: data.display_name || '' });
  } catch (e) { res.json({ name: '' }); }
}));

module.exports = router;
