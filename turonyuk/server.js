require('dotenv').config();
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const { init, pool } = require('./db');
const { loadUser } = require('./lib/util');

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

// OpenStreetMap plitkalari Referer sarlavhasini talab qiladi — "no-referrer" bo'lsa xarita bloklanadi
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}));
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(loadUser);

app.get('/api/health', async (req, res) => {
  try { await pool.query('SELECT 1'); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ ok: false }); }
});

app.use('/api/admin', require('./routes/admin'));
app.use('/api', require('./routes/payments'));
app.use('/api', require('./routes/api'));
app.use('/api', (req, res) => res.status(404).json({ error: 'Topilmadi' }));

// Service worker doim yangi versiyada yuklanishi kerak
app.get('/sw.js', (req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.set('Service-Worker-Allowed', '/');
  res.sendFile(path.join(__dirname, 'public', 'sw.js'));
});
app.get('/manifest.webmanifest', (req, res) => {
  res.type('application/manifest+json');
  res.sendFile(path.join(__dirname, 'public', 'manifest.webmanifest'));
});

app.use('/vendor/leaflet', express.static(path.join(__dirname, 'node_modules/leaflet/dist'), { maxAge: '7d' }));
app.use('/vendor/markercluster', express.static(path.join(__dirname, 'node_modules/leaflet.markercluster/dist'), { maxAge: '7d' }));
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h', index: false }));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

// Xatolarni ushlash
app.use((err, req, res, next) => {
  if (err && err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ error: 'Rasm hajmi 4 MB dan oshmasin' });
  if (err && err.code === 'LIMIT_FILE_COUNT') return res.status(400).json({ error: 'Ko\'pi bilan 8 ta rasm' });
  console.error(err);
  res.status(500).json({ error: 'Serverda xatolik yuz berdi' });
});

const PORT = process.env.PORT || 3000;
init()
  .then(() => require('./lib/push').init().catch((e) => console.error('Push sozlanmadi:', e.message)))
  .then(() => app.listen(PORT, () => console.log(`TuronYuk ishga tushdi: http://localhost:${PORT}`)))
  .catch((e) => { console.error('Bazaga ulanib bo\'lmadi:', e.message); process.exit(1); });
