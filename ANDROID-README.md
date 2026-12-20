# TuronYuk — Android ilovasi (APK)

Ilova saytingizni to'liq ekranda ochadi va telefonning imkoniyatlarini ulaydi:

- 📍 **GPS** — xaritada "Yaqinimda", moshina joylashuvini avtomatik yangilash
- 📷 **Kamera** — moshina rasmini to'g'ridan-to'g'ri kameradan olish yoki galereyadan tanlash
- 🔔 **Bildirishnomalar** — ilova yopiq bo'lsa ham taxminan har 15 daqiqada yangi takliflar tekshiriladi
- 📞 Telefon raqamini bossangiz — qo'ng'iroq oynasi ochiladi
- 📶 Internet yo'q bo'lsa — "Qayta urinish" ekrani
- ⬅️ Telefonning "orqaga" tugmasi sayt sahifalari bo'yicha orqaga qaytaradi

Saytga kiritilgan o'zgarishlar ilovada **avtomatik** ko'rinadi — ilovani qayta o'rnatish shart emas.

---

## 1. GitHub'ga yuklash

Bu arxivdagi fayllar repository'ning **asosiy (eng yuqori) papkasiga** yuklanadi — `turonyuk` papkasining ichiga **emas**. Natijada shunday bo'ladi:

```
repo/
├── .github/workflows/android-apk.yml   ← yangi
├── android-app/                        ← yangi
└── turonyuk/                           ← sayt (avvalgidek)
```

1. **`android-app/site-url.txt`** faylini oching va ichiga saytingiz manzilini yozing, masalan:
   ```
   https://turonyuk.onrender.com
   ```
2. GitHub'da repository'ning asosiy sahifasida **Add file → Upload files** → `android-app` papkasini va `ANDROID-README.md` ni sudrab tashlang → **Commit changes**.
3. **`.github` papkasi** (nuqta bilan boshlangani uchun) ba'zan yuklanmay qoladi. Shuning uchun uni alohida yarating:
   - **Add file → Create new file**
   - Fayl nomiga aynan shuni yozing: `.github/workflows/android-apk.yml`
   - Arxivdagi `.github/workflows/android-apk.yml` faylining ichidagi matnni to'liq nusxalab joylang
   - **Commit changes**

## 2. APK'ni yig'ish

Fayl yuklangach, GitHub ilovani **o'zi yig'a boshlaydi** (5–8 daqiqa).

- Holatini **Actions** bo'limida ko'rasiz: ✅ yashil — tayyor, ❌ qizil — xato (logni menga yuboring).
- Qo'lda ishga tushirish: **Actions → Android APK → Run workflow**. Bu yerda sayt manzilini ham yozish mumkin.

## 3. Telefonga o'rnatish

1. Telefonda GitHub repository'ingizni oching → **Releases** (o'ng tomonda yoki pastda).
   Yoki to'g'ridan-to'g'ri havola: `https://github.com/LOGIN/REPO/releases/latest`
2. **TuronYuk.apk** ni bosib yuklab oling.
3. Yuklangan faylni oching → **O'rnatish**.
4. Telefon **"Noma'lum manbalardan o'rnatish"** ga ruxsat so'rasa → **Sozlamalar** → ruxsat bering → orqaga qaytib **O'rnatish**.
5. "Play Protect" ogohlantirsa → **"Baribir o'rnatish" / "Install anyway"**. (Ilova Play Market'dan emasligi uchun shunday chiqadi.)
6. Ilovani oching → bildirishnoma va joylashuvga **Ruxsat berish**.

> **Repository yopiq (private) bo'lsa**, Releases sahifasini ko'rish uchun telefonda GitHub hisobingizga kirgan bo'lishingiz kerak. Boshqalarga tarqatmoqchi bo'lsangiz, APK faylni yuklab olib Telegram orqali yuborishingiz mumkin.

## Yangilash

`android-app` ichida biror narsa o'zgartirsangiz, GitHub yangi APK yig'adi. Uni eski ilova ustidan o'rnatasiz — kirish ma'lumotlari saqlanib qoladi.

## Bildirishnomalar haqida

- Ilova yangi takliflarni **taxminan har 15 daqiqada** tekshiradi (Android fon vazifalarini shundan tez-tez ishlatishga ruxsat bermaydi).
- Xiaomi/Redmi/POCO, Huawei, Oppo, Vivo telefonlarida batareya tejash fon ishini to'xtatib qo'yishi mumkin. Bunda: **Sozlamalar → Ilovalar → TuronYuk → Batareya → "Cheklovsiz" / "No restrictions"** ni tanlang (Xiaomi'da yana **"Avtomatik ishga tushirish"** ni yoqing).

## Play Market'ga chiqarish (keyinchalik)

Hozirgi APK **umumiy imzo kaliti** bilan imzolanadi — telefonga o'rnatish va yangilash uchun yetarli, lekin Play Market uchun shaxsiy kalit kerak. Kerak bo'lganda GitHub → Settings → Secrets'ga quyidagilarni qo'shasiz:
`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. Play Market uchun yana AAB formatida yig'ish va bir martalik 25$ to'lov kerak.
