import { getRedisConfig } from './_vipHelper.js';

// Vercel Serverless Function: Desktop App Version, Update Feed & Health Diagnostics for WINGMAN.GG
function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderHealthHtml({ service, version, host, timestamp, checks }) {
  const rows = [
    { key: 'henrikApi', label: 'Valorant API (HenrikDev)', desc: 'Canlı rank, K/D ve 100+ maç geçmişi', ok: checks.henrikApi, required: true },
    { key: 'riotLolApi', label: 'League of Legends API (Riot)', desc: 'Sihirdar profili ve canlı maç sorguları', ok: checks.riotLolApi, required: true },
    { key: 'geminiAi', label: 'Gemini AI Motoru', desc: 'Sesli AI Koç, Maç Analizi & LoL Matchup', ok: checks.geminiAi, required: true },
    { key: 'licenseSecret', label: 'VIP Lisans İmza (LICENSE_SECRET)', desc: 'WGM-... VIP kod üretme ve doğrulama', ok: checks.licenseSecret, required: true },
    { key: 'upstashRedis', label: 'Upstash Redis (Kalıcı VIP DB)', desc: 'Google hesabı aboneliklerini kalıcı saklama', ok: checks.upstashRedis, required: false },
    { key: 'googleOAuth', label: 'Google ile Tek Tık Giriş (OAuth)', desc: 'Google hesap seçici açılması için GOOGLE_CLIENT_ID', ok: checks.googleOAuth, required: false },
    { key: 'shopierDirectCheckout', label: 'Shopier Direkt Kart Ödeme API', desc: 'Tıklayınca mağaza yerine direkt kart ekranı açar (SHOPIER_API_KEY)', ok: checks.shopierDirectCheckout, required: false },
    { key: 'shopierOsb', label: 'Shopier OSB Webhook', desc: 'Sipariş sonrası otomatik e-posta teslimi (SHOPIER_API_SECRET)', ok: checks.shopierOsb, required: false },
    { key: 'paytrLive', label: 'PayTR iFrame Ödeme', desc: 'Kurumsal kart ödeme altyapısı (Şimdilik askıda)', ok: checks.paytrLive, required: false },
    { key: 'resendEmail', label: 'Resend Otomatik E-Posta', desc: 'VIP kodunu alıcıya mail atma (Opsiyonel)', ok: checks.resendEmail, required: false },
    { key: 'stockAlerts', label: 'Stok Azalma Bildirimi (Discord/Telegram)', desc: 'Havuz 25 altına düşünce sana mesaj atar', ok: checks.stockAlerts, required: false }
  ];

  const coreHealthy = rows.filter((r) => r.required).every((r) => r.ok);
  const cardsHtml = rows
    .map(
      (r) => `
      <div class="row ${r.ok ? 'row-ok' : r.required ? 'row-err' : 'row-off'}">
        <div class="row-left">
          <div class="row-title">${escapeHtml(r.label)} <span class="mono">(${escapeHtml(r.key)})</span></div>
          <div class="row-desc">${escapeHtml(r.desc)}</div>
        </div>
        <div class="badge ${r.ok ? 'badge-ok' : r.required ? 'badge-err' : 'badge-off'}">
          ${r.ok ? '✅ Aktif' : r.required ? '❌ Eksik' : '❌ Pasif'}
        </div>
      </div>`
    )
    .join('');

  return `<!doctype html>
<html lang="tr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>WINGMAN.GG • Sunucu &amp; API Durumu</title>
    <style>
      :root { color-scheme: dark; }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        background: radial-gradient(circle at 20% 0%, rgba(255, 70, 85, 0.14), transparent 45%),
                    radial-gradient(circle at 80% 10%, rgba(56, 189, 248, 0.12), transparent 45%),
                    #07090e;
        color: #f8fafc;
        min-height: 100vh;
        padding: 32px 16px;
      }
      .wrap { max-width: 780px; margin: 0 auto; }
      .header {
        display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;
        padding: 20px 24px; border-radius: 20px;
        background: rgba(13, 18, 28, 0.92); border: 1px solid rgba(255, 255, 255, 0.1);
        margin-bottom: 18px;
      }
      h1 { margin: 0; font-size: 22px; letter-spacing: 0.03em; }
      .meta { font-size: 12px; color: #94a3b8; margin-top: 4px; }
      .pill {
        padding: 6px 14px; border-radius: 999px; font-size: 12px; font-weight: 800;
        background: ${coreHealthy ? 'rgba(16, 185, 129, 0.16)' : 'rgba(239, 68, 68, 0.16)'};
        color: ${coreHealthy ? '#34d399' : '#f87171'};
        border: 1px solid ${coreHealthy ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'};
      }
      .grid { display: flex; flex-direction: column; gap: 10px; }
      .row {
        display: flex; align-items: center; justify-content: space-between; gap: 14px;
        padding: 14px 18px; border-radius: 16px;
        background: rgba(13, 18, 28, 0.85); border: 1px solid rgba(255, 255, 255, 0.08);
      }
      .row-ok { border-left: 4px solid #10b981; }
      .row-err { border-left: 4px solid #ef4444; }
      .row-off { border-left: 4px solid #475569; }
      .row-title { font-size: 14px; font-weight: 700; color: #f8fafc; }
      .mono { font-family: Consolas, monospace; font-size: 11px; color: #64748b; font-weight: 500; }
      .row-desc { font-size: 12px; color: #94a3b8; margin-top: 2px; }
      .badge {
        white-space: nowrap; font-size: 12px; font-weight: 800;
        padding: 5px 12px; border-radius: 10px;
      }
      .badge-ok { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.35); }
      .badge-err { background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.35); }
      .badge-off { background: rgba(148, 163, 184, 0.12); color: #cbd5e1; border: 1px solid rgba(148, 163, 184, 0.25); }
      .actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }
      .btn {
        display: inline-flex; align-items: center; gap: 6px; padding: 9px 15px; border-radius: 12px;
        background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.12);
        color: #e2e8f0; text-decoration: none; font-size: 12px; font-weight: 700;
      }
      .btn:hover { background: rgba(255, 255, 255, 0.12); color: #fff; }
    </style>
  </head>
  <body>
    <div class="wrap">
      <div class="header">
        <div>
          <h1>🦅 ${escapeHtml(service)} • Sistem &amp; API Durumu</h1>
          <div class="meta">Sunucu: ${escapeHtml(host || 'vercel')} • Sürüm: v${escapeHtml(version)} • Kontrol: ${escapeHtml(timestamp)}</div>
        </div>
        <div class="pill">${coreHealthy ? '✅ Çekirdek Servisler Aktif' : '❌ Eksik Çekirdek Ayar'}</div>
      </div>
      <div class="grid">${cardsHtml}</div>
      <div class="actions">
        <a class="btn" href="/api/health">↻ Yenile</a>
        <a class="btn" href="/api/health?format=json">{ } JSON Görünümü</a>
        <a class="btn" href="/">← WINGMAN.GG&apos;ye Dön</a>
      </div>
    </div>
  </body>
</html>`;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  res.setHeader('Cache-Control', 'no-cache, no-store, max-age=0, must-revalidate');

  const env = process.env;
  const latestVersion = (env.APP_LATEST_VERSION || '2.0.0').trim();

  if (req.query?.health === '1') {
    const redisCfg = getRedisConfig(env);
    const checks = {
      henrikApi: Boolean((env.HENRIK_API_KEY || env.VITE_HENRIK_API_KEY || '').trim()),
      riotLolApi: Boolean((env.RIOT_API_KEY || env.VITE_RIOT_API_KEY || '').trim()),
      geminiAi: Boolean((env.GEMINI_API_KEY || env.VITE_GEMINI_API_KEY || '').trim()),
      licenseSecret: Boolean((env.LICENSE_SECRET || '').trim()),
      upstashRedis: Boolean(redisCfg.url && redisCfg.token),
      googleOAuth: Boolean((env.GOOGLE_CLIENT_ID || env.VITE_GOOGLE_CLIENT_ID || '').trim()),
      shopierDirectCheckout: Boolean((env.SHOPIER_API_KEY || '').trim() && (env.SHOPIER_API_SECRET || '').trim()),
      shopierOsb: Boolean((env.SHOPIER_API_SECRET || '').trim()),
      paytrLive: Boolean(
        (env.PAYTR_MERCHANT_ID || '').trim() &&
        (env.PAYTR_MERCHANT_KEY || '').trim() &&
        (env.PAYTR_MERCHANT_SALT || '').trim()
      ),
      resendEmail: Boolean((env.RESEND_API_KEY || '').trim()),
      stockAlerts: Boolean(
        (env.ADMIN_DISCORD_WEBHOOK || '').trim() ||
        ((env.TELEGRAM_BOT_TOKEN || '').trim() && (env.TELEGRAM_CHAT_ID || '').trim()) ||
        ((env.RESEND_API_KEY || '').trim() && (env.ADMIN_NOTIFY_EMAIL || '').trim())
      )
    };
    const payload = {
      ok: true,
      service: 'WINGMAN.GG',
      version: latestVersion,
      host: req.headers.host || null,
      timestamp: new Date().toISOString(),
      checks
    };

    const wantsJson = req.query?.format === 'json' || !String(req.headers?.accept || '').includes('text/html');
    if (wantsJson) {
      return res.status(200).json(payload);
    }

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(renderHealthHtml(payload));
  }

  const downloadUrl = (
    env.VITE_DOWNLOAD_URL ||
    'https://lpuq6zaujr3r5ivd.public.blob.vercel-storage.com/WINGMAN.GG%20Setup%201.0.0.exe?download=1'
  ).trim();

  return res.status(200).json({
    ok: true,
    version: latestVersion,
    downloadUrl,
    releaseNotes: 'WINGMAN.GG v2.0.0 — 27 Araçlı Pro Lab, Profil Çerçeveleri Stüdyosu, 5 Temalı OBS/Kick/Twitch Overlay, Sesli AI Spiker & Roast, 5v5 Özel Lig, Turnuva Ağacı ve Mobil PWA.'
  });
}
