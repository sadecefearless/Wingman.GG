# 🌐 WINGMAN.GG — Özel Domain Bağlama Rehberi (1 Dakika)

Yeni alan adını (ör. `wingman.gg` veya `wingmangg.com`) aldığında hem **Vercel** hem **Netlify** hem de **Riot Developer Portal** tarafında yapacağın adımlar:

## 1. Vercel'e Bağla (Ana Site + API)
1. [vercel.com](https://vercel.com) → `wingman-gg` projeni aç → **Settings → Domains**.
2. Aldığın domaini yazıp **Add** de.
3. Vercel'in verdiği DNS kayıtlarını domain aldığın yere (Cloudflare / GoDaddy / Namecheap / Turhost vb.) ekle:
   - **A Kaydı (`@`):** `76.76.21.21`
   - **CNAME (`www`):** `cname.vercel-dns.com`
4. SSL sertifikası 1–2 dakika içinde otomatik aktif olur.

## 2. Site İçi SEO & Linkleri Güncelle
Domaini bağladıktan sonra bana domain adını yazman yeterli — şu 3 dosyadaki `wingman-gg.vercel.app` linklerini yeni domaininle güncelleyip deploy edelim:
- `index.html` (`canonical`, `og:url`, `og:image`)
- `public/sitemap.xml` ve `public/robots.txt`
- `admin-app/WINGMAN-ADMIN.html` (`API_BASE`)

## 3. Riot Developer Portal Güncellemesi (Opsiyonel)
- Riot onayından sonra istersen **Apps → Wingman.GG → Edit App** kısmından **Product URL** alanını yeni domaininle güncelleyebilirsin (`public/riot.txt` yeni domaininde de otomatik açılır).
