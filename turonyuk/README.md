# TuronYuk 🚚

**Yukga moshina, moshinaga yuk** — yuk egalari va yuk tashuvchilarni xarita orqali bog'laydigan platforma.

## Imkoniyatlar

**Rollar**
| Rol | Nima qila oladi |
|---|---|
| **Yuk egasi** (shipper) | Yuk e'lon qiladi (vazn, hajm, uzunlik/eni/balandlik, kuzov turi, marshrut, narx...), xaritadan moshina topadi, moshinalarga taklif yuboradi |
| **Moshina egasi** (carrier) | Moshina qo'shadi (xarakteristika + 8 tagacha rasm + joylashuv), xaritadan yuk topadi, yuklarga taklif yuboradi |
| **Administrator** | Hamma narsani boshqaradi: statistika, foydalanuvchilar (rol, bloklash, parol tiklash, o'chirish, yangi admin yaratish), barcha e'lonlarni bloklash/tahrirlash/o'chirish, takliflar, faollik jurnali |

**Boshqa**
- Email + parol bilan kirish (xavfsiz httpOnly cookie, bcrypt)
- Interaktiv xarita (OpenStreetMap — API kalit kerak emas): klaster markerlar, radius bo'yicha qidiruv, "Yaqinimda" tugmasi
- Yuk sahifasida haqiqiy yo'l marshruti va masofa (OSRM)
- Manzilni yozib qidirish yoki xaritada bosib belgilash
- Takliflar tizimi: taklif qabul qilinganda telefon/email ochiladi
- Ro'yxatdan o'tmaganlarga telefon raqam yashiriladi
- Mobil telefonga moslashgan dizayn

**Mobil ilova (PWA)**
- Android, iPhone va kompyuterga ilova sifatida o'rnatiladi (Play Market/App Store shart emas)
- Pastki menyu, to'liq ekranli rejim, internet bo'lmasa ham ilova ochiladi
- **Push bildirishnomalar:** yangi taklif kelganda, taklif qabul/rad qilinganda telefonga xabar keladi
- **GPS:** moshina tahririda "avtomatik yangilash" belgilansa, ilova ochilganda moshina joylashuvi o'zi yangilanadi
- **Kamera:** moshina rasmini to'g'ridan-to'g'ri kameradan olish

**Texnologiyalar:** Node.js + Express, PostgreSQL (Neon), vanilla JS, Leaflet, Web Push.

---

## 📱 Mobil ilovani o'rnatish (foydalanuvchilar uchun)

**Android (Chrome):** saytni oching → "Ilovani o'rnatish" tugmasi (bosh sahifa yoki profil) → **O'rnatish**. Yoki ⋮ menyu → "Ilovani o'rnatish".

**iPhone (Safari):** saytni oching → pastdagi **Ulashish** tugmasi → **"На экран «Домой»" / "Add to Home Screen"** → **Qo'shish**.
iPhone'da bildirishnomalar faqat shu tarzda o'rnatilgan ilovada ishlaydi (iOS 16.4 va undan yangi).

**Bildirishnomani yoqish:** ilovada **Profil → Bildirishnomalar → Yoqish** (yoki "Takliflar" sahifasidagi sariq banner). "Sinash" tugmasi bilan tekshirib ko'ring.

> Push uchun maxfiy kalitlar (VAPID) birinchi ishga tushishda **avtomatik yaratilib Neon bazasida saqlanadi** — hech narsa sozlash shart emas. Xohlasangiz o'zingiz `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` env o'zgaruvchilarini berishingiz mumkin.

---

## Render + Neon'ga joylash (qadamma-qadam)

### 1. Neon bazasini yaratish
1. https://neon.tech saytida ro'yxatdan o'ting → **New Project**.
2. Region sifatida sizga yaqinini tanlang (masalan, Frankfurt — `eu-central-1`).
3. **Dashboard → Connect** tugmasini bosing, **Pooled connection** yoqilgan holda connection string'ni nusxalang. U shunday ko'rinadi:
   ```
   postgresql://neondb_owner:xxxx@ep-xxxx-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require
   ```
   Jadvallarni yaratish shart emas — sayt birinchi ishga tushganda o'zi yaratadi.

### 2. Kodni GitHub'ga yuklash
1. GitHub'da yangi repository oching (masalan `turonyuk`).
2. Shu papkadagi barcha fayllarni yuklang (`node_modules` papkasisiz).
   ```bash
   git init && git add . && git commit -m "TuronYuk"
   git branch -M main
   git remote add origin https://github.com/SIZNING_LOGIN/turonyuk.git
   git push -u origin main
   ```

### 3. Render'da ishga tushirish
1. https://render.com → **New → Blueprint** → GitHub repository'ni tanlang (`render.yaml` avtomatik o'qiladi).
   *(Yoki **New → Web Service**: Build command `npm install`, Start command `npm start`.)*
2. Environment o'zgaruvchilarini kiriting:
   | Nomi | Qiymati |
   |---|---|
   | `DATABASE_URL` | Neon'dan nusxalangan satr |
   | `ADMIN_EMAIL` | admin emailingiz, masalan `admin@turonyuk.uz` |
   | `ADMIN_PASSWORD` | kuchli parol |
   | `JWT_SECRET` | Blueprint o'zi yaratadi (qo'lda bo'lsa — uzun tasodifiy satr) |
   | `NODE_ENV` | `production` |
3. **Deploy** tugmasini bosing. Bir necha daqiqadan so'ng sayt `https://turonyuk.onrender.com` kabi manzilda ochiladi.
4. Saytga `ADMIN_EMAIL` / `ADMIN_PASSWORD` bilan kiring → yuqori menyuda **Admin panel** paydo bo'ladi.

> Admin parolini unutib qo'ysangiz: Render'da `ADMIN_PASSWORD` ni yangilang, `ADMIN_RESET=true` qo'shing va qayta deploy qiling. Keyin `ADMIN_RESET` ni olib tashlang.

### Eslatmalar
- Render'ning bepul tarifida sayt bir muddat ishlatilmasa "uxlab qoladi" — keyingi birinchi ochilish biroz sekin bo'ladi. Pullik tarifda bu muammo yo'q.
- Moshina rasmlari Neon bazasida saqlanadi (har biri brauzerda avtomatik siqiladi). Bepul Neon tarifida joy cheklangan — rasmlar ko'payganda Neon tarifini tekshiring.
- Xarita va manzil qidiruv OpenStreetMap'ning bepul xizmatlaridan foydalanadi. Juda katta trafik bo'lsa, pullik plitka/geokod provayderiga o'tish mumkin.

---

## Kompyuterda ishga tushirish

```bash
npm install
cp .env.example .env     # DATABASE_URL va admin ma'lumotlarini yozing
npm start                # http://localhost:3000
```

## Tuzilma
```
server.js          — Express server
db.js              — PostgreSQL ulanish, jadvallar, admin yaratish
lib/util.js        — autentifikatsiya, rollar, validatsiya
routes/api.js      — auth, yuklar, moshinalar, rasmlar, takliflar, geokod
routes/admin.js    — admin API
public/            — frontend (index.html, css/style.css, js/app.js)
render.yaml        — Render Blueprint
```

---

## 💳 To'lovlar: TOP e'lon va PRO obuna

**Qanday ishlaydi:** foydalanuvchi **Hamyon** sahifasida balansni Payme yoki Click orqali to'ldiradi, keyin balansdan:
- **TOP e'lon** (3 yoki 7 kun) — e'lon ro'yxat va xaritada birinchi turadi, sariq ramka va TOP belgisi bilan;
- **PRO obuna** (1 yoki 3 oy) — cheksiz e'lon va takliflar, PRO belgisi.

Narxlar va bepul tarif cheklovlari **Admin panel → Moliya** bo'limida o'zgartiriladi (standart: TOP 15 000 / 30 000, PRO 99 000 / 249 000 so'm; bepul: 5 ta faol e'lon, kuniga 10 ta taklif; `0` = cheklovsiz).

Payme/Click ulanmagan bo'lsa ham tizim ishlaydi: admin **Foydalanuvchilar** bo'limida 💼 tugmasi bilan balansni qo'lda to'ldiradi (masalan, naqd to'lov) yoki 👑 tugmasi bilan PRO beradi.

### Payme ulash
1. YaTT yoki MChJ nomidan https://business.paycom.uz da kabinet oching va kassa yarating.
2. Kassa sozlamalarida **Endpoint URL**: `https://SIZNING-SAYT.onrender.com/api/payments/payme`
3. Hisob parametri (account) nomi: **`order_id`**
4. Render → Environment:
   | Key | Value |
   |---|---|
   | `PAYME_MERCHANT_ID` | kassa ID (Merchant ID) |
   | `PAYME_KEY` | avval **test kaliti**, keyin haqiqiy kalit |
   | `PAYME_TEST` | `true` (sinov paytida), ishga tushgach `false` |
5. Payme'ning test muhitida (sandbox) barcha tekshiruvlardan o'ting, keyin haqiqiy kalitni qo'yib `PAYME_TEST=false` qiling.

### Click ulash
1. Click bilan shartnoma tuzing va https://merchant.click.uz kabinetida xizmat (service) yarating.
2. Xizmat sozlamalarida:
   - **Prepare URL**: `https://SIZNING-SAYT.onrender.com/api/payments/click/prepare`
   - **Complete URL**: `https://SIZNING-SAYT.onrender.com/api/payments/click/complete`
3. Render → Environment: `CLICK_SERVICE_ID`, `CLICK_MERCHANT_ID`, `CLICK_SECRET_KEY`.

> Ixtiyoriy: `PUBLIC_URL=https://SIZNING-SAYT.onrender.com` — to'lovdan keyin qaytish manzili uchun (odatda avtomatik aniqlanadi).
