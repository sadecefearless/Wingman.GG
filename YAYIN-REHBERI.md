# WINGMAN.GG — Basit Yayın Rehberi (`.env.local` GitHub'a Yüklenmeden!)

**Önemli:** `.env.local` dosyan `.gitignore` ile korunuyor — GitHub'a **ASLA yüklenmez**. API anahtarların sadece Vercel sunucusunda güvenle saklanır!

---

## 1. GitHub'a Temiz Yükleme
Bu klasörü (`Wingman.GG`) GitHub'a (Public veya Private yeni bir repo açıp) yükle:
- `.env.local`, `node_modules/`, `release/` (`.exe`'ler) ve `admin-app/` otomatik olarak hariç tutulur.
- Sadece temiz kaynak kod ve `api/` sunucu dosyaların yüklenir.

## 2. Vercel'de Tek Tıkla Yayına Alma (Hem Site Hem İndirme Merkezi!)
1. [vercel.com](https://vercel.com) → **Add New Project** → GitHub reponu seç → **Import**.
2. **Environment Variables** bölümüne şu 4 gizli anahtarı ekle (`.env.local` yerine doğrudan buradan çalışır):
   - `HENRIK_API_KEY` = `HDEV-...` (HenrikDev anahtarın)
   - `GEMINI_API_KEY` = `AIza...` (Google Gemini anahtarın)
   - `LICENSE_SECRET` = Kendi belirlediğin güçlü bir gizli kelime (ör: `wingman_vip_2026_gizli`)
   - `ADMIN_SECRET` = Web yönetim paneline (`/wingman-yonetim.html`) giriş şifren
   - *(Opsiyonel ama önerilir)* Kalıcı VIP eşleştirme veritabanı için ücretsiz Upstash Redis ekleyebilirsin: `UPSTASH_REDIS_REST_URL` ve `UPSTASH_REDIS_REST_TOKEN`.
3. **Deploy** butonuna bas!
4. Siten yayınlandığında ziyaretçiler:
   - Doğrudan tarayıcıdan **tüm uygulamayı kullanabilecek**,
   - Üst menüdeki **"Uygulamayı İndir"** veya `/download.html` üzerinden **Windows `.exe` / Android / iOS** sürümlerini indirebilecek,
   - Sen ise `/wingman-yonetim.html` adresinden şifrenle girip VIP kodlarını yönetebileceksin.

## 3. Windows `.exe`'yi Vercel Sunucuna Bağlama (Sıfır Gömülü Anahtar!)
1. Vercel sana adresini verdiğinde (ör: `https://wingman-gg.vercel.app`), [src/config.js](src/config.js) dosyasındaki `BACKEND_URL` satırına bu adresi yaz.
2. `release/WINGMAN.GG Setup 1.0.0.exe` dosyasını GitHub repondaki **Releases → Create a new release** kısmına veya Vercel Blob'a yükle.
3. Artık hem web sitesi hem indirdiğin `.exe` tamamen Vercel sunucun üzerinden güvenli ve anahtarsız çalışır!
