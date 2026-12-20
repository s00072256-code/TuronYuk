// Web Push bildirishnomalari.
// VAPID kalitlari env'da berilmasa, birinchi ishga tushishda avtomatik yaratilib bazada saqlanadi.
const webpush = require('web-push');
const { q } = require('../db');

let publicKey = null;

async function init() {
  let pub = process.env.VAPID_PUBLIC_KEY;
  let priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) {
    const read = async () => {
      const r = await q(`SELECT key, value FROM app_settings WHERE key IN ('vapid_public','vapid_private')`);
      return Object.fromEntries(r.rows.map((x) => [x.key, x.value]));
    };
    let m = await read();
    if (!m.vapid_public || !m.vapid_private) {
      const k = webpush.generateVAPIDKeys();
      await q(`INSERT INTO app_settings(key,value) VALUES('vapid_public',$1),('vapid_private',$2) ON CONFLICT (key) DO NOTHING`,
        [k.publicKey, k.privateKey]);
      m = await read(); // bir vaqtda ikki server ishga tushsa ham bir xil kalit ishlatiladi
    }
    pub = m.vapid_public; priv = m.vapid_private;
  }
  const subject = process.env.VAPID_SUBJECT || `mailto:${process.env.ADMIN_EMAIL || 'admin@turonyuk.uz'}`;
  webpush.setVapidDetails(subject, pub, priv);
  publicKey = pub;
  console.log('Push bildirishnomalar tayyor');
}

const getPublicKey = () => publicKey;

async function sendToUser(userId, payload) {
  if (!publicKey || !userId) return;
  try {
    const { rows } = await q('SELECT id, endpoint, p256dh, auth FROM push_subscriptions WHERE user_id=$1', [userId]);
    await Promise.all(rows.map(async (s) => {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify(payload),
          { TTL: 24 * 3600 }
        );
      } catch (e) {
        // obuna eskirgan bo'lsa o'chiramiz
        if (e.statusCode === 404 || e.statusCode === 410) await q('DELETE FROM push_subscriptions WHERE id=$1', [s.id]);
        else console.error('Push xatosi:', e.statusCode || e.message);
      }
    }));
  } catch (e) { console.error('Push yuborilmadi:', e.message); }
}

module.exports = { init, getPublicKey, sendToUser };
