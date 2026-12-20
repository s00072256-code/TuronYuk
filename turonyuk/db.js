const { Pool, types } = require('pg');

// BIGINT (balans, summalar) JavaScript'da son bo'lib kelsin (qiymatlar xavfsiz oraliqda)
types.setTypeParser(20, (v) => parseInt(v, 10));
const bcrypt = require('bcryptjs');

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('XATO: DATABASE_URL o\'rnatilmagan. .env.example faylini ko\'ring.');
  process.exit(1);
}

// Neon (neon.tech) bazasi SSL talab qiladi. Lokal bazada SSL o'chiriladi.
const isLocal = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
const useSSL = process.env.DATABASE_SSL
  ? process.env.DATABASE_SSL === 'true'
  : !isLocal;

// URL ichidagi sslmode/channel_binding parametrlarini olib tashlaymiz — SSL quyida aniq sozlanadi
let cleanUrl = url;
try {
  const u = new URL(url);
  u.searchParams.delete('sslmode');
  u.searchParams.delete('channel_binding');
  cleanUrl = u.toString();
} catch (e) { /* URL formatida bo'lmasa o'zgartirmaymiz */ }

const pool = new Pool({
  connectionString: cleanUrl,
  ssl: useSSL ? { rejectUnauthorized: false } : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 15000, // Neon uxlab qolgan bazani uyg'otishga vaqt beradi
});

// Neon bo'sh ulanishlarni uzib qo'yishi mumkin — server qulab tushmasligi uchun
pool.on('error', (err) => console.error('PG pool xatosi:', err.message));

const schema = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  company TEXT,
  role TEXT NOT NULL DEFAULT 'shipper' CHECK (role IN ('admin','shipper','carrier')),
  is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cargos (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  cargo_type TEXT,
  from_address TEXT NOT NULL,
  from_lat DOUBLE PRECISION NOT NULL,
  from_lng DOUBLE PRECISION NOT NULL,
  to_address TEXT NOT NULL,
  to_lat DOUBLE PRECISION NOT NULL,
  to_lng DOUBLE PRECISION NOT NULL,
  weight_t NUMERIC NOT NULL,
  volume_m3 NUMERIC,
  length_m NUMERIC,
  width_m NUMERIC,
  height_m NUMERIC,
  quantity INTEGER,
  packaging TEXT,
  body_type TEXT,
  temperature TEXT,
  is_dangerous BOOLEAN NOT NULL DEFAULT FALSE,
  load_date DATE,
  price NUMERIC,
  currency TEXT DEFAULT 'UZS',
  payment_type TEXT,
  description TEXT,
  contact_phone TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','closed','blocked')),
  views INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS trucks (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  brand TEXT NOT NULL,
  model TEXT,
  year INTEGER,
  plate TEXT,
  body_type TEXT NOT NULL,
  capacity_t NUMERIC NOT NULL,
  volume_m3 NUMERIC,
  length_m NUMERIC,
  width_m NUMERIC,
  height_m NUMERIC,
  location_address TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  available_from DATE,
  preferred_routes TEXT,
  price_per_km NUMERIC,
  currency TEXT DEFAULT 'UZS',
  has_gps BOOLEAN NOT NULL DEFAULT FALSE,
  has_insurance BOOLEAN NOT NULL DEFAULT FALSE,
  description TEXT,
  contact_phone TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','closed','blocked')),
  views INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS truck_images (
  id SERIAL PRIMARY KEY,
  truck_id INTEGER NOT NULL REFERENCES trucks(id) ON DELETE CASCADE,
  mime TEXT NOT NULL,
  data BYTEA NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS offers (
  id SERIAL PRIMARY KEY,
  sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cargo_id INTEGER REFERENCES cargos(id) ON DELETE CASCADE,
  truck_id INTEGER REFERENCES trucks(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('cargo','truck')),
  message TEXT,
  price NUMERIC,
  currency TEXT DEFAULT 'UZS',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','rejected')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS activity_log (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Mobil ilova (PWA) uchun
ALTER TABLE trucks ADD COLUMN IF NOT EXISTS auto_location BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE trucks ADD COLUMN IF NOT EXISTS location_updated_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_push_user ON push_subscriptions(user_id);

-- To'lovlar: balans, TOP e'lon, PRO obuna
ALTER TABLE users ADD COLUMN IF NOT EXISTS balance BIGINT NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS pro_until TIMESTAMPTZ;
ALTER TABLE cargos ADD COLUMN IF NOT EXISTS top_until TIMESTAMPTZ;
ALTER TABLE trucks ADD COLUMN IF NOT EXISTS top_until TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS payments (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('payme','click')),
  amount BIGINT NOT NULL,                -- so'mda
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','paid','cancelled')),
  ext_id TEXT,                           -- Payme/Click tranzaksiya ID
  ext_state INTEGER,                     -- Payme holati: 1, 2, -1, -2
  ext_time BIGINT,
  create_time BIGINT,
  perform_time BIGINT,
  cancel_time BIGINT,
  reason INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  paid_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_payments_ext ON payments(provider, ext_id) WHERE ext_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_payments_user ON payments(user_id);

CREATE TABLE IF NOT EXISTS transactions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount BIGINT NOT NULL,                -- + kirim, - chiqim (so'm)
  type TEXT NOT NULL,                    -- topup, top_cargo, top_truck, pro, admin_adjust, refund
  note TEXT,
  ref_id INTEGER,
  balance_after BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_tx_user ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_cargos_status ON cargos(status);
CREATE INDEX IF NOT EXISTS idx_cargos_user ON cargos(user_id);
CREATE INDEX IF NOT EXISTS idx_trucks_status ON trucks(status);
CREATE INDEX IF NOT EXISTS idx_trucks_user ON trucks(user_id);
CREATE INDEX IF NOT EXISTS idx_images_truck ON truck_images(truck_id);
CREATE INDEX IF NOT EXISTS idx_offers_receiver ON offers(receiver_id);
CREATE INDEX IF NOT EXISTS idx_offers_sender ON offers(sender_id);
`;

async function init() {
  await pool.query(schema);

  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  if (email && password) {
    const { rows } = await pool.query('SELECT id FROM users WHERE email=$1', [email]);
    if (!rows.length) {
      const hash = await bcrypt.hash(password, 10);
      await pool.query(
        `INSERT INTO users(email,password_hash,name,role) VALUES($1,$2,'Administrator','admin')`,
        [email, hash]
      );
      console.log('Admin yaratildi:', email);
    } else {
      // mavjud foydalanuvchini admin qilib qo'yamiz (parolni faqat ADMIN_RESET=true bo'lsa yangilaymiz)
      await pool.query(`UPDATE users SET role='admin', is_blocked=false WHERE id=$1`, [rows[0].id]);
      if (process.env.ADMIN_RESET === 'true') {
        const hash = await bcrypt.hash(password, 10);
        await pool.query('UPDATE users SET password_hash=$1 WHERE id=$2', [hash, rows[0].id]);
        console.log('Admin paroli yangilandi');
      }
    }
  } else {
    const { rows } = await pool.query(`SELECT count(*)::int AS c FROM users WHERE role='admin'`);
    if (!rows[0].c) console.warn('DIQQAT: admin yo\'q. ADMIN_EMAIL va ADMIN_PASSWORD o\'rnating.');
  }
}

const q = (text, params) => pool.query(text, params);

async function log(userId, action, details) {
  try {
    await q('INSERT INTO activity_log(user_id,action,details) VALUES($1,$2,$3)', [userId || null, action, details || null]);
  } catch (e) { /* log yozilmasa ham ish to'xtamasin */ }
}

module.exports = { pool, q, init, log };
