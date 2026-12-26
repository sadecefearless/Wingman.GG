import crypto from 'crypto';
import { getRedisConfig, resolveVipPlan, generateBzkKey, sendVipLicenseEmail, recordPaidVipOrder } from './_vipHelper.js';

// Vercel Serverless Function: Unified Payment & VIP Delivery Handler
// Supports via rewrite / ?provider=...:
//   - /api/order-webhook     : Generic JSON webhook (Zapier, Make, custom)
//   - /api/shopier-callback  : Shopier OSB callback (provider=shopier-callback)
//   - /api/paytr-token       : PayTR iFrame token generator (provider=paytr-token, standby until env set)
//   - /api/paytr-callback    : PayTR payment callback (provider=paytr-callback)

const PLAN_PRICES_KURUS = {
  monthly: { amount: 7000, tryStr: '70.00', usdStr: '4.99', label: 'WINGMAN.GG Aylik VIP (30 Gun)', labelEn: 'WINGMAN.GG Monthly VIP (30 Days)' },
  annual: { amount: 29000, tryStr: '290.00', usdStr: '24.99', label: 'WINGMAN.GG Yillik Pro VIP (365 Gun)', labelEn: 'WINGMAN.GG Annual Pro VIP (365 Days)' }
};

const memPendingOrders = globalThis.__wingmanPendingOrders || (globalThis.__wingmanPendingOrders = {});

function escapeHtmlAttr(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function savePendingOrder(orderId, record) {
  const storageKey = `wingman:order:${orderId}`;
  memPendingOrders[storageKey] = record;
  const { url, token } = getRedisConfig();
  if (url && token) {
    try {
      await fetch(`${url}/set/${encodeURIComponent(storageKey)}?EX=86400`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
      });
    } catch (_) {}
  }
}

async function getPendingOrder(orderId) {
  const storageKey = `wingman:order:${orderId}`;
  const { url, token } = getRedisConfig();
  if (url && token) {
    try {
      const resp = await fetch(`${url}/get/${encodeURIComponent(storageKey)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (resp.ok) {
        const json = await resp.json();
        if (json?.result) {
          return typeof json.result === 'string' ? JSON.parse(json.result) : json.result;
        }
      }
    } catch (_) {}
  }
  return memPendingOrders[storageKey] || null;
}

const memShopierStoreCache = globalThis.__wingmanShopierStoreCache || (globalThis.__wingmanShopierStoreCache = { ts: 0, links: [] });

async function resolveShopierStoreProductUrl(storeBaseUrl, planKey, priceTry) {
  const now = Date.now();
  let links = memShopierStoreCache.links;
  if (!links.length || now - memShopierStoreCache.ts > 10 * 60 * 1000) {
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 3500);
      const resp = await fetch(storeBaseUrl, {
        signal: controller.signal,
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; WINGMAN.GG/1.0)' }
      });
      clearTimeout(t);
      if (resp.ok) {
        const html = await resp.text();
        const found = [];
        // Extract product hrefs & nearby text from Shopier store HTML
        const anchorRegex = /<a[^>]+href=["'](https?:\/\/(?:www\.)?shopier\.com\/[^"']+|\/[0-9]{5,}[^"']*|\/ShowProductNew\/products\.php\?id=[0-9]+[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
        let m;
        while ((m = anchorRegex.exec(html)) !== null) {
          const href = m[1].startsWith('http') ? m[1] : `https://www.shopier.com${m[1]}`;
          const text = m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          if (href !== storeBaseUrl && !found.some((x) => x.href === href)) {
            found.push({ href, text });
          }
        }
        if (found.length > 0) {
          memShopierStoreCache.links = found;
          memShopierStoreCache.ts = now;
          links = found;
        }
      }
    } catch (_) {}
  }

  if (!links.length) return '';
  const priceInt = String(Math.round(parseFloat(priceTry || '0')));
  const kwMap = {
    monthly: ['aylık', 'aylik', 'monthly'],
    duo: ['duo', 'arkadaş', 'arkadas'],
    quarterly: ['3 aylık', '3 aylik', 'sezon', 'quarterly'],
    semiannual: ['6 aylık', '6 aylik', 'yarı yıl', 'semiannual'],
    annual: ['yıllık', 'yillik', 'annual'],
    lifetime: ['sınırsız', 'sinirsiz', 'ömür', 'omur', 'lifetime']
  };
  const kws = kwMap[planKey] || [];
  const matched =
    links.find((item) => kws.some((k) => item.text.toLowerCase().includes(k))) ||
    links.find((item) => new RegExp(`\\b${priceInt}\\b`).test(item.text));
  return matched ? matched.href : '';
}

function parseBody(req) {
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return Object.fromEntries(new URLSearchParams(req.body));
    }
  }
  return req.body || {};
}

async function handlePaytrToken(req, res) {
  const merchantId = (process.env.PAYTR_MERCHANT_ID || '').trim();
  const merchantKey = (process.env.PAYTR_MERCHANT_KEY || '').trim();
  const merchantSalt = (process.env.PAYTR_MERCHANT_SALT || '').trim();

  if (!merchantId || !merchantKey || !merchantSalt) {
    return res.status(200).json({
      ok: false,
      standby: true,
      message: 'PayTR entegrasyonu kurulu ancak şimdilik askıda (Shopier veya İtemSatış ile ödeme aktif).'
    });
  }

  if (req.method !== 'POST') {
    return res.status(200).json({ ok: true, standby: false, configured: true });
  }

  try {
    const body = parseBody(req);
    const planId = String(body.planId || 'monthly').toLowerCase();
    const plan = PLAN_PRICES_KURUS[planId] || PLAN_PRICES_KURUS.monthly;
    const email = String(body.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ ok: false, error: 'Geçerli bir e-posta adresi gerekli.' });
    }

    const userIp = String(req.headers['x-forwarded-for'] || '127.0.0.1').split(',')[0].trim();
    const merchantOid = `WGM${Date.now()}${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const paymentAmount = plan.amount;
    const userBasket = Buffer.from(
      JSON.stringify([[`${plan.label}|${planId}`, (paymentAmount / 100).toFixed(2), 1]])
    ).toString('base64');
    const noInstallment = '0';
    const maxInstallment = '0';
    const currency = 'TL';
    const testMode = (process.env.PAYTR_TEST_MODE || '0').trim();

    const hashStr = `${merchantId}${userIp}${merchantOid}${email}${paymentAmount}${userBasket}${noInstallment}${maxInstallment}${currency}${testMode}`;
    const paytrToken = crypto
      .createHmac('sha256', merchantKey)
      .update(`${hashStr}${merchantSalt}`)
      .digest('base64');

    const forwardedHost = String(req.headers['x-forwarded-host'] || req.headers.host || 'wingman-gg.vercel.app').split(',')[0].trim();
    const hostOrigin = `https://${forwardedHost}`;
    const form = new URLSearchParams({
      merchant_id: merchantId,
      user_ip: userIp,
      merchant_oid: merchantOid,
      email,
      payment_amount: String(paymentAmount),
      paytr_token: paytrToken,
      user_basket: userBasket,
      debug_on: testMode === '1' ? '1' : '0',
      no_installment: noInstallment,
      max_installment: maxInstallment,
      user_name: String(body.userName || 'WINGMAN Oyuncusu'),
      user_address: 'Dijital Teslimat',
      user_phone: String(body.phone || '05000000000'),
      merchant_ok_url: `${hostOrigin}/?view=premium&payment=success&oid=${encodeURIComponent(merchantOid)}`,
      merchant_fail_url: `${hostOrigin}/?view=premium&payment=failed`,
      timeout_limit: '30',
      currency,
      test_mode: testMode
    });

    const resp = await fetch('https://www.paytr.com/odeme/api/get-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString()
    });
    const data = await resp.json();

    if (data?.status === 'success' && data?.token) {
      return res.status(200).json({
        ok: true,
        token: data.token,
        iframeUrl: `https://www.paytr.com/odeme/guvenli/${data.token}`,
        merchantOid
      });
    }
    return res.status(400).json({ ok: false, error: data?.reason || 'PayTR token alınamadı.' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'PayTR bağlantı hatası.' });
  }
}

async function handlePaytrCallback(req, res) {
  if (req.method !== 'POST') return res.status(405).send('Method not allowed');

  const merchantKey = (process.env.PAYTR_MERCHANT_KEY || '').trim();
  const merchantSalt = (process.env.PAYTR_MERCHANT_SALT || '').trim();
  if (!merchantKey || !merchantSalt) {
    return res.status(503).send('PayTR standby - credentials not configured');
  }

  const body = parseBody(req);
  const merchantOid = String(body.merchant_oid || '');
  const status = String(body.status || '');
  const totalAmount = String(body.total_amount || '');
  const receivedHash = String(body.hash || '');

  const expectedHash = crypto
    .createHmac('sha256', merchantKey)
    .update(`${merchantOid}${merchantSalt}${status}${totalAmount}`)
    .digest('base64');

  if (!receivedHash || receivedHash !== expectedHash) {
    return res.status(403).send('PAYTR notification failed: bad hash');
  }

  if (status === 'success') {
    const amountNum = parseInt(totalAmount, 10) || 0;
    const planHint = amountNum >= 20000 ? 'ANNUAL' : 'MONTHLY';

    const { tierChar, planId, tierLabel, days } = resolveVipPlan(planHint);
    const orderKey = `GOOGLE-${merchantOid}`;
    const customerEmail = String(body.email || '').trim().toLowerCase();
    await recordPaidVipOrder({
      orderId: merchantOid,
      planId,
      tierLabel,
      days,
      key: orderKey,
      email: customerEmail,
      priceText: `${(amountNum / 100).toFixed(2)} TL`,
      source: 'paytr'
    });
    if (customerEmail) await sendVipLicenseEmail({ customerEmail, key: orderKey, tierLabel });
  }

  res.setHeader('Content-Type', 'text/plain');
  return res.status(200).send('OK');
}

function renderShopierResultHtml({ ok, title, subtitle, email = '', tierLabel = '', appOrigin = '' }) {
  const safeEmail = escapeHtmlAttr(email || '');
  const returnUrl = safeEmail
    ? `${appOrigin}/?view=premium&email=${encodeURIComponent(email)}`
    : `${appOrigin}/?view=premium`;
  return `<!doctype html>
<html lang="tr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtmlAttr(title)} • WINGMAN.GG</title>
    <style>
      :root { color-scheme: dark; }
      body {
        margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
        padding: 20px; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        background: radial-gradient(circle at 30% 10%, rgba(234, 179, 8, 0.14), transparent 50%), #07090e;
        color: #f8fafc;
      }
      .card {
        width: 100%; max-width: 520px; border-radius: 24px; padding: 28px;
        background: rgba(13, 18, 28, 0.96); border: 1px solid rgba(255, 255, 255, 0.12);
        box-shadow: 0 25px 60px rgba(0, 0, 0, 0.6); text-align: center;
      }
      .badge {
        display: inline-block; padding: 6px 14px; border-radius: 999px; font-size: 12px; font-weight: 800;
        background: ${ok ? 'rgba(16, 185, 129, 0.16)' : 'rgba(239, 68, 68, 0.16)'};
        color: ${ok ? '#34d399' : '#f87171'};
        border: 1px solid ${ok ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)'};
      }
      h1 { margin: 14px 0 8px; font-size: 24px; }
      p { margin: 0 0 18px; color: #94a3b8; font-size: 14px; line-height: 1.5; }
      .emailbox {
        padding: 14px; border-radius: 16px; margin-bottom: 18px;
        background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.35);
        font-size: 15px; font-weight: 800; color: #34d399; word-break: break-all;
      }
      .btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 8px; width: 100%;
        padding: 13px 18px; border-radius: 14px; font-size: 14px; font-weight: 800;
        cursor: pointer; text-decoration: none; border: none;
        background: linear-gradient(90deg, #eab308, #d97706); color: #000;
      }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="badge">${ok ? '✅ Ödeme Onaylandı • Google Hesabına Tanımlandı' : '❌ İşlem Tamamlanmadı'}</div>
      <h1>${escapeHtmlAttr(title)}</h1>
      <p>${escapeHtmlAttr(subtitle)}${tierLabel ? ` (${escapeHtmlAttr(tierLabel)})` : ''}</p>
      ${safeEmail ? `<div class="emailbox">📧 ${safeEmail}</div>` : ''}
      <a class="btn" href="${escapeHtmlAttr(returnUrl)}">${ok ? '⚡ WINGMAN.GG\'ye Dön (VIP Otomatik Açılır)' : '← Paketlere Geri Dön'}</a>
    </div>
  </body>
</html>`;
}

async function handleShopierCheckout(req, res) {
  const planKeyRaw = String(req.query?.plan || req.body?.plan || 'monthly').toLowerCase();
  const planKey = planKeyRaw.includes('annual') ? 'annual' : 'monthly';
  const lang = String(req.query?.lang || req.body?.lang || 'tr').toLowerCase() === 'en' ? 'en' : 'tr';
  const wantsJson = String(req.query?.format || req.body?.format || '').toLowerCase() === 'json';
  const buyerEmailRaw = String(req.query?.email || req.body?.email || '').trim().toLowerCase();
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmailRaw);
  const planCfg = PLAN_PRICES_KURUS[planKey] || PLAN_PRICES_KURUS.monthly;

  // Google account email is required so VIP activates directly on that Google account (zero license codes)
  if (!isValidEmail) {
    if (wantsJson) {
      return res.status(400).json({ ok: false, error: 'INVALID_EMAIL', message: 'Valid Google email is required.' });
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(`<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Google Hesabını Bağla • WINGMAN.GG</title>
    <style>
      body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #07090e; color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 20px; }
      .box { width: 100%; max-width: 420px; padding: 26px; border-radius: 22px; background: #0d121c; border: 1px solid rgba(255,255,255,0.12); }
      h2 { margin: 0 0 8px; font-size: 20px; }
      p { margin: 0 0 16px; color: #94a3b8; font-size: 13px; line-height: 1.5; }
      input { width: 100%; box-sizing: border-box; padding: 12px 14px; border-radius: 12px; background: #06080e; border: 1px solid rgba(255,255,255,0.15); color: #fff; font-size: 14px; margin-bottom: 12px; }
      button { width: 100%; padding: 13px; border-radius: 12px; border: none; background: linear-gradient(90deg, #2563eb, #4f46e5); color: #fff; font-weight: 800; font-size: 14px; cursor: pointer; }
    </style>
  </head>
  <body>
    <form class="box" method="GET" action="/api/shopier-checkout">
      <input type="hidden" name="plan" value="${escapeHtmlAttr(planKey)}" />
      <input type="hidden" name="lang" value="${escapeHtmlAttr(lang)}" />
      <h2>${lang === 'en' ? 'Enter Your Google Account' : 'Google Hesabınızı Girin'}</h2>
      <p>${lang === 'en' ? 'Your VIP subscription is linked directly to this Google account (no license codes).' : 'Satın alacağınız VIP üyelik doğrudan bu Google hesabınıza tanımlanır (kod gerektirmez).'}</p>
      <input type="email" name="email" required placeholder="adiniz@gmail.com" autofocus />
      <button type="submit">${lang === 'en' ? 'Continue to Shopier Payment →' : 'Shopier Kart Ödemesine Geç →'}</button>
    </form>
  </body>
</html>`);
  }

  const buyerEmail = buyerEmailRaw;
  const clientIp = String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || '').split(',')[0].trim();

  const shopierApiKey = (process.env.SHOPIER_API_KEY || '').trim();
  const shopierApiSecret = (process.env.SHOPIER_API_SECRET || '').trim();

  // Direct Card Payment Step via Shopier Payment API (api_pay4.php)
  if (shopierApiKey && shopierApiSecret) {
    const orderId = `WGM${Date.now()}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const randomNr = String(Math.floor(100000 + Math.random() * 900000));
    const isUsd = lang === 'en';
    const totalOrderValue = isUsd ? planCfg.usdStr : planCfg.tryStr;
    const currency = isUsd ? '1' : '0'; // 0: TRY, 1: USD
    const currentLanguage = isUsd ? '1' : '0'; // 0: TR, 1: EN
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'wingman-gg.vercel.app').split(',')[0].trim();
    const proto = String(req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
    const callbackUrl = `${proto}://${host}/api/shopier-callback`;

    const signData = `${randomNr}${orderId}${totalOrderValue}${currency}`;
    const signature = crypto
      .createHmac('sha256', shopierApiSecret)
      .update(signData)
      .digest('base64');

    await savePendingOrder(orderId, {
      planId: planKey,
      lang,
      email: buyerEmail,
      ip: clientIp,
      totalOrderValue,
      currency,
      randomNr,
      createdAt: Date.now()
    });

    const fields = {
      API_key: shopierApiKey,
      website_index: (process.env.SHOPIER_WEBSITE_INDEX || '1').trim(),
      platform_order_id: orderId,
      product_name: isUsd ? planCfg.labelEn : planCfg.label,
      product_type: '1', // 1 = Digital / Downloadable product
      buyer_name: 'WINGMAN',
      buyer_surname: 'Oyuncu',
      buyer_email: buyerEmail,
      buyer_account_age: '30',
      buyer_id_nr: '1',
      buyer_phone: '5000000000',
      billing_address: 'Dijital Teslimat',
      billing_city: 'Istanbul',
      billing_country: isUsd ? 'United States' : 'Turkey',
      billing_postcode: '34000',
      shipping_address: 'Dijital Teslimat',
      shipping_city: 'Istanbul',
      shipping_country: isUsd ? 'United States' : 'Turkey',
      shipping_postcode: '34000',
      total_order_value: totalOrderValue,
      currency,
      platform: '0',
      is_in_frame: '0',
      current_language: currentLanguage,
      modul_version: '1.0.4',
      random_nr: randomNr,
      callback_url: callbackUrl,
      signature
    };

    if (wantsJson) {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({
        ok: true,
        mode: 'post_form',
        action: 'https://www.shopier.com/ShowProduct/api_pay4.php',
        fields
      });
    }

    const inputsHtml = Object.entries(fields)
      .map(([k, v]) => `<input type="hidden" name="${escapeHtmlAttr(k)}" value="${escapeHtmlAttr(String(v))}" />`)
      .join('\n        ');

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(`<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Shopier Güvenli Ödeme • WINGMAN.GG</title>
    <style>
      body {
        margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
        background: #07090e; color: #f8fafc;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .box { text-align: center; padding: 28px; border-radius: 20px; background: #0d121c; border: 1px solid rgba(255,255,255,0.1); max-width: 380px; }
      .spin { width: 32px; height: 32px; border: 3px solid rgba(234,179,8,0.2); border-top-color: #eab308; border-radius: 50%; animation: s 0.8s linear infinite; margin: 0 auto 14px; }
      @keyframes s { to { transform: rotate(360deg); } }
      button { margin-top: 14px; padding: 10px 18px; border-radius: 10px; border: none; background: #eab308; color: #000; font-weight: 800; cursor: pointer; }
    </style>
  </head>
  <body onload="document.getElementById('shopier_pay').submit();">
    <div class="box">
      <div class="spin"></div>
      <div style="font-weight:800;font-size:16px;">${lang === 'en' ? 'Redirecting to Shopier Checkout...' : 'Shopier Kart Ödeme Ekranına Yönlendiriliyorsunuz...'}</div>
      <div style="font-size:12px;color:#94a3b8;margin-top:6px;">${escapeHtmlAttr(isUsd ? planCfg.labelEn : planCfg.label)} • ${escapeHtmlAttr(isUsd ? `$${totalOrderValue}` : `${totalOrderValue} TL`)}</div>
      <form id="shopier_pay" method="POST" action="https://www.shopier.com/ShowProduct/api_pay4.php">
        ${inputsHtml}
        <noscript><button type="submit">${lang === 'en' ? 'Continue to Payment →' : 'Ödemeye Devam Et →'}</button></noscript>
      </form>
    </div>
  </body>
</html>`);
  }

  // Fallback 1: Explicit direct product URL in Vercel Environment Variables or known Shopier product URLs
  const DEFAULT_SHOPIER_PRODUCT_URLS = {
    monthly: 'https://www.shopier.com/54333841',
    annual: 'https://www.shopier.com/54334517'
  };
  const upperKey = planKey.toUpperCase();
  const envDirectUrl = (
    (lang === 'en' ? process.env[`SHOPIER_USD_URL_${upperKey}`] || process.env[`VITE_SHOPIER_USD_${upperKey}_URL`] : '') ||
    process.env[`SHOPIER_URL_${upperKey}`] ||
    process.env[`VITE_SHOPIER_${upperKey}_URL`] ||
    DEFAULT_SHOPIER_PRODUCT_URLS[planKey] ||
    ''
  ).trim();
  if (envDirectUrl) {
    res.setHeader('Cache-Control', 'no-store');
    if (wantsJson) {
      return res.status(200).json({ ok: true, mode: 'redirect', url: envDirectUrl });
    }
    return res.redirect(302, envDirectUrl);
  }

  // Fallback 2: Resolve matching direct product page from the public Shopier store before falling back to store home
  const storeBase = (process.env.SHOPIER_STORE_URL || process.env.VITE_SHOPIER_URL || 'https://www.shopier.com/wingmangg').trim();
  const matchedProductUrl = await resolveShopierStoreProductUrl(storeBase, planKey, planCfg.tryStr);
  const resolvedUrl = matchedProductUrl || storeBase;
  res.setHeader('Cache-Control', 'no-store');
  if (wantsJson) {
    return res.status(200).json({ ok: true, mode: 'redirect', url: resolvedUrl });
  }
  return res.redirect(302, resolvedUrl);
}

async function handleShopierCallback(req, res) {
  if (req.method !== 'POST') return res.status(405).send('Method not allowed');

  const shopierSecret = (process.env.SHOPIER_API_SECRET || '').trim();
  const body = parseBody(req);
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'wingman-gg.vercel.app').split(',')[0].trim();
  const proto = String(req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
  const appOrigin = `${proto}://${host}`;

  // Mode A: Direct Shopier API Checkout Return (api_pay4.php callback_url)
  if (body.platform_order_id && body.random_nr && body.signature && !body.res) {
    const orderId = String(body.platform_order_id || '').trim();
    const randomNr = String(body.random_nr || '').trim();
    const status = String(body.status || '').toLowerCase();
    const receivedSig = String(body.signature || '').trim();
    const paymentId = String(body.payment_id || '').trim();
    const pendingOrder = await getPendingOrder(orderId);

    if (!shopierSecret) {
      return res.status(503).send('SHOPIER_API_SECRET missing');
    }

    const candidates = [
      pendingOrder ? `${randomNr}${orderId}${pendingOrder.totalOrderValue}${pendingOrder.currency}` : '',
      `${randomNr}${orderId}`
    ].filter(Boolean);

    let sigOk = false;
    try {
      const recBuf = Buffer.from(receivedSig, 'base64');
      for (const raw of candidates) {
        const calcBuf = crypto.createHmac('sha256', shopierSecret).update(raw).digest();
        if (recBuf.length === calcBuf.length && crypto.timingSafeEqual(recBuf, calcBuf)) {
          sigOk = true;
          break;
        }
      }
    } catch (_) {
      sigOk = false;
    }

    if (!sigOk) {
      return res.status(403).send('Invalid Shopier signature');
    }

    if (status !== 'success') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.status(200).send(
        renderShopierResultHtml({
          ok: false,
          title: 'Ödeme İptal Edildi veya Başarısız',
          subtitle: 'Kart işlemi tamamlanmadığı için üyelik aktif edilmedi.',
          email: '',
          tierLabel: '',
          appOrigin
        })
      );
    }

    const planId = String(pendingOrder?.planId || 'monthly').toLowerCase().includes('annual') ? 'annual' : 'monthly';
    const { tierLabel, days } = resolveVipPlan(planId);
    const tierCfg = STOCK_POOL_TIERS.find((t) => t.id === planId) || STOCK_POOL_TIERS[0];
    const buyerEmail = String(pendingOrder?.email || body.email || '').trim().toLowerCase();

    if (!pendingOrder?.fulfilledKey) {
      const orderRef = `GOOGLE-${orderId}`;
      const buyerIp = String(pendingOrder?.ip || req.headers['x-forwarded-for'] || '').split(',')[0].trim();
      const priceText = pendingOrder
        ? `${pendingOrder.totalOrderValue} ${pendingOrder.currency === '1' ? 'USD' : 'TL'}`
        : '';

      await recordPaidVipOrder({
        orderId,
        paymentId,
        planId,
        tierLabel,
        days,
        key: orderRef,
        email: buyerEmail,
        ip: buyerIp,
        priceText,
        source: 'shopier-direct'
      });

      if (pendingOrder) {
        await savePendingOrder(orderId, { ...pendingOrder, fulfilledKey: orderRef, paymentId });
      }
      const emailSent = buyerEmail ? await sendVipLicenseEmail({ customerEmail: buyerEmail, key: orderRef, tierLabel }) : false;

      const saleText = `🎉 YENİ GOOGLE HESABI VIP ÜYELİĞİ!\n• Paket: ${tierLabel}\n• Google Hesabı: ${buyerEmail || 'Belirtilmedi'}\n• Sipariş No: ${orderId}${paymentId ? ` (#${paymentId})` : ''}\n• Bilgilendirme Maili: ${emailSent ? '✅ Gönderildi' : 'ℹ️ Site üzeri aktif'}`;
      await sendLowStockAlert({
        tierCfg,
        countBefore: 99,
        countAfter: 99,
        added: 0,
        customText: saleText,
        customTitle: '🎉 Yeni Google VIP Üyelik Satışı!'
      });
    }

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(
      renderShopierResultHtml({
        ok: true,
        title: 'VIP Üyeliğin Aktif Edildi!',
        subtitle: 'Kod girmene gerek yok! Bu Google hesabınla WINGMAN.GG uygulamasına girdiğin an VIP açılır.',
        email: buyerEmail,
        tierLabel,
        appOrigin
      })
    );
  }

  // Mode C: Shopier Modern REST Webhook (v1 — Personal Access Token / order.created JSON)
  const webhookHeaderSig = String(
    req.headers['shopier-signature'] || req.headers['x-shopier-signature'] || ''
  ).trim();
  if (!body.res && (webhookHeaderSig || body.event || body.topic || body.lineItems || body.shippingInfo || (body.data && (body.data.id || body.data.order_id || body.data.lineItems)))) {
    const webhookSecret = (process.env.SHOPIER_WEBHOOK_TOKEN || '').trim();
    if (webhookSecret && webhookHeaderSig) {
      const rawPayload = typeof req.body === 'string' ? req.body : JSON.stringify(body);
      const calcHex = crypto.createHmac('sha256', webhookSecret).update(rawPayload).digest('hex').toLowerCase();
      const calcB64 = crypto.createHmac('sha256', webhookSecret).update(rawPayload).digest('base64');
      const sigClean = webhookHeaderSig.replace(/^sha256=/i, '').trim();
      const validHex = sigClean.length === calcHex.length && sigClean.toLowerCase() === calcHex;
      const validB64 = sigClean === calcB64;
      if (!validHex && !validB64) {
        return res.status(403).json({ ok: false, error: 'Invalid Shopier webhook signature' });
      }
    }

    const orderObj = body.data && typeof body.data === 'object' ? body.data : body;
    const eventName = String(body.event || body.topic || 'order.created').toLowerCase();
    const orderStatus = String(orderObj.status || orderObj.paymentStatus || '').toLowerCase();
    if (orderStatus && ['cancelled', 'canceled', 'refunded', 'failed'].includes(orderStatus)) {
      return res.status(200).json({ ok: true, ignored: true, reason: orderStatus });
    }

    const customerEmail = String(
      orderObj.shippingInfo?.email ||
      orderObj.billingInfo?.email ||
      orderObj.buyer?.email ||
      orderObj.customer?.email ||
      orderObj.email ||
      ''
    ).trim().toLowerCase();

    const firstItem = Array.isArray(orderObj.lineItems)
      ? orderObj.lineItems[0]
      : Array.isArray(orderObj.items)
        ? orderObj.items[0]
        : null;
    const rawName = String(
      firstItem?.title ||
      firstItem?.name ||
      orderObj.productName ||
      orderObj.product_name ||
      ''
    ).trim();
    const priceVal = parseFloat(
      orderObj.totals?.total ||
      orderObj.totalPrice ||
      orderObj.total ||
      orderObj.price ||
      '0'
    ) || 0;

    let planHint = rawName;
    if (!planHint || (!/month|ayl|annual|yıl|year/i.test(planHint) && priceVal > 0)) {
      planHint = priceVal >= 200 ? 'ANNUAL' : 'MONTHLY';
    }

    const { planId, tierLabel, days } = resolveVipPlan(planHint);
    const tierCfg = STOCK_POOL_TIERS.find((t) => t.id === planId) || STOCK_POOL_TIERS[0];
    const orderIdRest = String(orderObj.id || orderObj.order_id || orderObj.orderNumber || `RST-${Date.now()}`);

    if (customerEmail) {
      await recordPaidVipOrder({
        orderId: orderIdRest,
        planId,
        tierLabel,
        days,
        key: `GOOGLE-${orderIdRest}`,
        email: customerEmail,
        priceText: priceVal > 0 ? `${priceVal} TL` : '',
        source: `shopier-webhook:${eventName}`
      });

      const emailSent = await sendVipLicenseEmail({ customerEmail, key: `GOOGLE-${orderIdRest}`, tierLabel });
      const saleText = `🎉 YENİ SHOPİER VIP ÜYELİĞİ!\n• Paket: ${tierLabel}\n• Google Hesabı: ${customerEmail}\n• Sipariş No: #${orderIdRest}\n• Otomatik Mail: ${emailSent ? '✅ Gönderildi' : 'ℹ️ Hesaba bağlandı'}`;
      await sendLowStockAlert({
        tierCfg,
        countBefore: 99,
        countAfter: 99,
        added: 0,
        customText: saleText,
        customTitle: '🎉 Yeni Shopier VIP Satışı!'
      });
    }

    return res.status(200).json({ ok: true, orderId: orderIdRest, email: customerEmail || null, tier: tierLabel });
  }

  // Mode B: Shopier OSB Server-to-Server Notification (res + hash/signature)
  const encodedRes = String(body.res || '').trim();
  const signature = String(body.hash || body.signature || '').trim();
  const osbUsername = (process.env.SHOPIER_OSB_USERNAME || process.env.SHOPIER_API_KEY || '').trim();
  const osbPassword = (process.env.SHOPIER_OSB_PASSWORD || shopierSecret || '').trim();

  if (!encodedRes || !signature) return res.status(400).send('missing parameters');

  if (osbPassword) {
    const hashCandidates = [];
    if (osbUsername) hashCandidates.push(`${encodedRes}${osbUsername}`);
    hashCandidates.push(encodedRes);

    const sigLower = signature.toLowerCase();
    const matched = hashCandidates.some((payload) => {
      const expected = crypto.createHmac('sha256', osbPassword).update(payload).digest('hex').toLowerCase();
      if (expected.length !== sigLower.length) return false;
      try {
        return crypto.timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(sigLower, 'utf8'));
      } catch {
        return false;
      }
    });

    if (!matched) {
      return res.status(403).send('invalid signature');
    }
  }

  try {
    const decodedJson = JSON.parse(Buffer.from(encodedRes, 'base64').toString('utf8'));
    const status = String(decodedJson?.status || '').toLowerCase();
    const isTestPing =
      Boolean(decodedJson?.istest) ||
      status === 'test' ||
      String(decodedJson?.orderid || '').toLowerCase().includes('test');
    if (isTestPing || (status && status !== 'success')) {
      res.setHeader('Content-Type', 'text/plain');
      return res.status(200).send('success');
    }

    const customerEmail = String(decodedJson?.email || '').trim().toLowerCase();
    const firstListProduct = Array.isArray(decodedJson?.productlist) ? decodedJson.productlist[0] : null;
    const rawName = String(
      firstListProduct?.name ||
      firstListProduct?.title ||
      decodedJson?.productname ||
      decodedJson?.product_name ||
      ''
    ).trim();
    const priceVal = parseFloat(decodedJson?.price || decodedJson?.total_order_value || '0') || 0;
    if (priceVal > 0 && priceVal < 20 && /test|deneme/i.test(rawName)) {
      res.setHeader('Content-Type', 'text/plain');
      return res.status(200).send('success');
    }

    let planHint = rawName;
    if (!planHint || (!/month|ayl|annual|yıl|year/i.test(planHint) && priceVal > 0)) {
      planHint = priceVal >= 200 ? 'ANNUAL' : 'MONTHLY';
    }

    const { planId, tierLabel, days } = resolveVipPlan(planHint);
    const tierCfg = STOCK_POOL_TIERS.find((t) => t.id === planId) || STOCK_POOL_TIERS[0];
    const orderIdOsb = String(decodedJson?.orderid || decodedJson?.platform_order_id || `OSB-${Date.now()}`);

    await recordPaidVipOrder({
      orderId: orderIdOsb,
      planId,
      tierLabel,
      days,
      key: `GOOGLE-${orderIdOsb}`,
      email: customerEmail,
      priceText: priceVal > 0 ? `${priceVal} TL` : '',
      source: 'shopier-osb'
    });

    const emailSent = await sendVipLicenseEmail({ customerEmail, key: `GOOGLE-${orderIdOsb}`, tierLabel });

    // Notify admin via Discord + Telegram immediately on sale
    const saleText = `🎉 YENİ SHOPİER VIP ÜYELİĞİ!\n• Paket: ${tierLabel}\n• Google Hesabı: ${customerEmail || 'Belirtilmedi'}\n• Otomatik Mail: ${emailSent ? '✅ Gönderildi' : 'ℹ️ Hesaba bağlandı'}`;
    await sendLowStockAlert({
      tierCfg,
      countBefore: 99,
      countAfter: 99,
      added: 0,
      customText: saleText,
      customTitle: '🎉 Yeni Shopier VIP Satışı!'
    });

    res.setHeader('Content-Type', 'text/plain');
    return res.status(200).send('success');
  } catch {
    return res.status(400).send('invalid payload');
  }
}

const STOCK_POOL_TIERS = [
  { id: 'monthly', tierChar: 'M', label: 'Aylık VIP (30 Gün)' },
  { id: 'annual', tierChar: 'Y', label: 'Yıllık Pro (365 Gün)' }
];
const MIN_POOL_THRESHOLD = 25;
const TARGET_POOL_SIZE = 100;
const memStockPool = globalThis.__wingmanStockPool || (globalThis.__wingmanStockPool = {});

async function readPoolKeys(tierId) {
  const { url, token } = getRedisConfig();
  const storageKey = `wingman:pool:${tierId}`;
  if (url && token) {
    try {
      const resp = await fetch(`${url}/get/${encodeURIComponent(storageKey)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (resp.ok) {
        const json = await resp.json();
        if (json?.result) {
          const parsed = typeof json.result === 'string' ? JSON.parse(json.result) : json.result;
          if (Array.isArray(parsed)) return parsed;
        }
        return [];
      }
    } catch (_) {}
  }
  return Array.isArray(memStockPool[storageKey]) ? memStockPool[storageKey] : [];
}

async function savePoolKeys(tierId, list) {
  const { url, token } = getRedisConfig();
  const storageKey = `wingman:pool:${tierId}`;
  memStockPool[storageKey] = list;
  if (url && token) {
    try {
      await fetch(`${url}/set/${encodeURIComponent(storageKey)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(list)
      });
    } catch (_) {}
  }
}

async function sendTelegramWithAutoDiscovery(tgToken, configuredChatId, textMsg) {
  const sendTo = async (chatId) => {
    const r = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: textMsg })
    });
    return { ok: r.ok, status: r.status, detail: r.ok ? 'sent' : await r.text() };
  };

  // Try configured chat ID first (cleaned of stray whitespace/quotes)
  const cleanConfigured = String(configuredChatId || '').replace(/["'\s]/g, '');
  if (cleanConfigured) {
    const firstTry = await sendTo(cleanConfigured);
    if (firstTry.ok) return { channel: 'telegram', ...firstTry };
  }

  // Fallback 1: check cached discovered chat_id in Redis
  const { url: redisUrl, token: redisToken } = getRedisConfig();
  if (redisUrl && redisToken) {
    try {
      const cacheRes = await fetch(`${redisUrl}/get/${encodeURIComponent('wingman:tg:chat_id')}`, {
        headers: { Authorization: `Bearer ${redisToken}` }
      });
      if (cacheRes.ok) {
        const cacheJson = await cacheRes.json();
        const cachedId = String(cacheJson?.result || '').trim();
        if (cachedId && cachedId !== cleanConfigured) {
          const cachedTry = await sendTo(cachedId);
          if (cachedTry.ok) return { channel: 'telegram', ...cachedTry, autoDiscoveredChatId: cachedId };
        }
      }
    } catch (_) {}
  }

  // Fallback 2: call Telegram getUpdates to find whoever recently pressed /start on this bot
  let updatesFound = 0;
  try {
    const updRes = await fetch(`https://api.telegram.org/bot${tgToken}/getUpdates?limit=20`);
    if (updRes.ok) {
      const updJson = await updRes.json();
      const updates = Array.isArray(updJson?.result) ? updJson.result : [];
      updatesFound = updates.length;
      const candidateChats = updates
        .map((u) => u?.message?.chat?.id ?? u?.edited_message?.chat?.id ?? u?.my_chat_member?.chat?.id)
        .filter((id) => id !== undefined && id !== null)
        .reverse();

      for (const cid of candidateChats) {
        const retry = await sendTo(String(cid));
        if (retry.ok) {
          if (redisUrl && redisToken) {
            try {
              await fetch(`${redisUrl}/set/${encodeURIComponent('wingman:tg:chat_id')}`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${redisToken}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(String(cid))
              });
            } catch (_) {}
          }
          return { channel: 'telegram', ...retry, autoDiscoveredChatId: String(cid) };
        }
      }
    }
  } catch (_) {}

  // Still failing: fetch getMe to identify which @bot_username this token belongs to
  let botUsername = null;
  try {
    const meRes = await fetch(`https://api.telegram.org/bot${tgToken}/getMe`);
    if (meRes.ok) {
      const meJson = await meRes.json();
      botUsername = meJson?.result?.username ? `@${meJson.result.username}` : null;
    }
  } catch (_) {}

  return {
    channel: 'telegram',
    ok: false,
    status: 400,
    botUsername,
    updatesFound,
    configuredChatIdLen: cleanConfigured.length,
    detail: botUsername
      ? `${botUsername} botuna henüz /start atılmamış veya TELEGRAM_CHAT_ID hatalı. Telegram'da ${botUsername} botunu açıp /start yaz.`
      : 'TELEGRAM_BOT_TOKEN geçersiz görünüyor (@BotFather tokenını kontrol et).'
  };
}

async function sendLowStockAlert({
  tierCfg,
  countBefore,
  countAfter,
  added,
  isTest = false,
  includeDetails = false,
  customText = '',
  customTitle = ''
}) {
  const discordUrl = (process.env.ADMIN_DISCORD_WEBHOOK || '').trim();
  const discordUserId = (process.env.ADMIN_DISCORD_USER_ID || '').replace(/[<@!>\s]/g, '');
  const tgToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const tgChatId = (process.env.TELEGRAM_CHAT_ID || '').trim();
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const adminEmail = (process.env.ADMIN_NOTIFY_EMAIL || '').trim();
  const mailFrom = (process.env.MAIL_FROM || 'WINGMAN.GG Stok <onboarding@resend.dev>').trim();

  const textMsg = customText
    ? customText
    : isTest
    ? `✅ WINGMAN.GG Stok Bildirim Testi: Bildirim kanalınız aktif! Havuz 25 kodun altına düştüğünde otomatik +100 kod üretilip size buradan haber verilecek.`
    : `⚠️ WINGMAN.GG Stok Uyarısı: "${tierCfg.label}" paketinde kalan VIP kodu ${countBefore} adede düştü! Sistem otomatik olarak +${added} yeni kod üretip stoğu ${countAfter} adede çıkardı — bilginiz olsun.`;

  const jobs = [];
  if (discordUrl.startsWith('https://discord.com/api/webhooks/')) {
    const mentionPrefix = /^\d{15,22}$/.test(discordUserId) ? `<@${discordUserId}> ` : '';
    const embedTitle = customTitle || (isTest ? '✅ Stok Bildirim Testi' : '⚠️ VIP Stok Azaldı — Otomatik Yenilendi!');
    jobs.push(
      fetch(discordUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'WINGMAN.GG Stok Botu',
          content: mentionPrefix ? `${mentionPrefix}${customTitle || (isTest ? 'Bildirim testi başarılı!' : 'VIP stok azaldı, otomatik yenilendi!')}` : undefined,
          allowed_mentions: /^\d{15,22}$/.test(discordUserId) ? { users: [discordUserId] } : undefined,
          embeds: [
            {
              title: embedTitle,
              description: textMsg,
              color: customTitle ? 3066993 : isTest ? 3447003 : 15844367,
              fields: isTest || customText
                ? []
                : [
                    { name: 'Paket', value: tierCfg.label, inline: true },
                    { name: 'Kalan', value: `${countBefore} kod`, inline: true },
                    { name: 'Yeni Stok', value: `${countAfter} kod (+${added})`, inline: true }
                  ],
              timestamp: new Date().toISOString()
            }
          ]
        })
      }).then(async (r) => ({ channel: 'discord', ok: r.ok, status: r.status, detail: r.ok ? 'sent' : await r.text() }))
    );
  }

  if (tgToken) {
    jobs.push(sendTelegramWithAutoDiscovery(tgToken, tgChatId, textMsg));
  }

  if (resendKey && adminEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
    jobs.push(
      fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: mailFrom,
          to: [adminEmail],
          subject: isTest ? '✅ WINGMAN.GG Stok Bildirim Testi' : `⚠️ ${tierCfg.label} Stok Yenilendi (${countBefore} → ${countAfter})`,
          html: `<p style="font-family:Segoe UI,sans-serif;font-size:15px;">${textMsg}</p>`
        })
      }).then(async (r) => ({ channel: 'email', ok: r.ok, status: r.status, detail: r.ok ? 'sent' : await r.text() }))
    );
  }

  const settled = jobs.length > 0 ? await Promise.allSettled(jobs) : [];
  const results = settled.map((s) => (s.status === 'fulfilled' ? s.value : { ok: false, detail: String(s.reason) }));
  return includeDetails ? results : results.filter((r) => r.ok).length;
}

async function ensureAndReplenishTier(
  tierCfg,
  minCount = MIN_POOL_THRESHOLD,
  targetCount = TARGET_POOL_SIZE,
  notifyOnReplenish = true
) {
  const current = await readPoolKeys(tierCfg.id);
  const countBefore = current.length;
  const existingSet = new Set(current);
  let replenished = 0;
  let notifiedChannels = 0;
  if (countBefore < minCount) {
    while (current.length < targetCount) {
      const candidate = generateBzkKey(tierCfg.tierChar);
      if (!existingSet.has(candidate)) {
        existingSet.add(candidate);
        current.push(candidate);
        replenished++;
      }
    }
    await savePoolKeys(tierCfg.id, current);
    if (notifyOnReplenish && countBefore > 0 && replenished > 0) {
      notifiedChannels = await sendLowStockAlert({
        tierCfg,
        countBefore,
        countAfter: current.length,
        added: replenished
      });
    }
  }
  return { keys: current, replenished, notifiedChannels };
}

async function handleStockPool(req, res) {
  const expectedSecret = (process.env.WEBHOOK_SECRET || process.env.ADMIN_SECRET || '').trim();
  const providedSecret = String(
    req.headers['x-webhook-secret'] || req.query?.secret || req.body?.secret || ''
  ).trim();
  if (!expectedSecret || providedSecret !== expectedSecret) {
    return res.status(403).json({ ok: false, error: 'Yetkisiz istek (WEBHOOK_SECRET / ADMIN_SECRET gerekli).' });
  }

  if (req.query?.testAlert === '1') {
    const results = await sendLowStockAlert({ tierCfg: STOCK_POOL_TIERS[1], isTest: true, includeDetails: true });
    const okCount = results.filter((r) => r.ok).length;
    return res.status(200).json({
      ok: true,
      tested: true,
      channelsTriggered: okCount,
      results,
      message: results.length > 0
        ? `${okCount}/${results.length} bildirim kanalına test mesajı gönderildi!`
        : 'Vercel env içinde ADMIN_DISCORD_WEBHOOK, TELEGRAM_BOT_TOKEN+TELEGRAM_CHAT_ID veya ADMIN_NOTIFY_EMAIL henüz tanımlı değil.'
    });
  }

  // Plain-text batch export for pasting into Itemsatis / Shopier stock
  const downloadTier = String(req.query?.download || '').toLowerCase();
  if (req.method === 'GET' && downloadTier) {
    const cfg = STOCK_POOL_TIERS.find((t) => t.id === downloadTier) || STOCK_POOL_TIERS[1];
    const takeCount = Math.max(1, Math.min(500, parseInt(req.query?.count, 10) || 100));
    const { keys } = await ensureAndReplenishTier(cfg, takeCount, takeCount + TARGET_POOL_SIZE, false);
    const exported = keys.splice(0, takeCount);
    await savePoolKeys(cfg.id, keys);
    await ensureAndReplenishTier(cfg, MIN_POOL_THRESHOLD, TARGET_POOL_SIZE, false);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${cfg.id}-vip-stok.txt"`);
    return res.status(200).send(exported.join('\n') + '\n');
  }

  // Pop 1 unused key for external webhook / partner automation and auto-refill pool
  const body = parseBody(req);
  const action = String(req.query?.action || body?.action || '').toLowerCase();
  if (req.method === 'POST' || action === 'pop') {
    const tierHint = String(req.query?.tier || body?.tier || 'monthly').toLowerCase();
    const cfg = STOCK_POOL_TIERS.find((t) => t.id === tierHint) || STOCK_POOL_TIERS[1];
    const { keys } = await ensureAndReplenishTier(cfg, 1, TARGET_POOL_SIZE, false);
    const key = keys.shift();
    await savePoolKeys(cfg.id, keys);
    const after = await ensureAndReplenishTier(cfg, MIN_POOL_THRESHOLD, TARGET_POOL_SIZE, true);
    return res.status(200).json({
      ok: true,
      tier: cfg.id,
      label: cfg.label,
      key,
      remainingInPool: after.keys.length,
      autoReplenished: after.replenished,
      notifiedChannels: after.notifiedChannels
    });
  }

  // Status & auto-replenish check across all 4 tiers
  const pools = {};
  for (const cfg of STOCK_POOL_TIERS) {
    const { keys, replenished, notifiedChannels } = await ensureAndReplenishTier(
      cfg,
      MIN_POOL_THRESHOLD,
      TARGET_POOL_SIZE,
      true
    );
    pools[cfg.id] = { label: cfg.label, available: keys.length, autoReplenished: replenished, notifiedChannels };
  }
  return res.status(200).json({
    ok: true,
    storage: getRedisConfig().url ? 'upstash-redis' : 'memory',
    minThreshold: MIN_POOL_THRESHOLD,
    targetPoolSize: TARGET_POOL_SIZE,
    pools
  });
}

async function handleShopierRegisterWebhook(req, res) {
  const adminSecret = (process.env.ADMIN_SECRET || process.env.WEBHOOK_SECRET || '').trim();
  const providedSecret = String(req.headers['x-webhook-secret'] || req.query?.secret || '').trim();
  if (adminSecret && providedSecret !== adminSecret) {
    return res.status(403).json({ ok: false, error: 'Unauthorized' });
  }

  const pat = (process.env.SHOPIER_PAT || '').trim();
  if (!pat) {
    return res.status(400).json({
      ok: false,
      error: 'SHOPIER_PAT env var missing. Add your Shopier Personal Access Token to Vercel first.'
    });
  }

  const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'wingman-gg.netlify.app').split(',')[0].trim();
  const targetUrl = `https://${host.includes('vercel.app') ? 'wingman-gg.netlify.app' : host}/api/shopier-callback`;
  const headers = {
    Authorization: `Bearer ${pat}`,
    'Content-Type': 'application/json',
    Accept: 'application/json'
  };

  try {
    const listResp = await fetch('https://api.shopier.com/v1/webhooks', { headers });
    const existingList = await listResp.json().catch(() => null);
    const items = Array.isArray(existingList) ? existingList : Array.isArray(existingList?.data) ? existingList.data : [];
    const already = items.find((w) => String(w.url || '').includes('/api/shopier-callback'));
    if (already) {
      return res.status(200).json({ ok: true, alreadyRegistered: true, webhook: already, targetUrl });
    }

    let createResp = await fetch('https://api.shopier.com/v1/webhooks', {
      method: 'POST',
      headers,
      body: JSON.stringify({ event: 'order.created', url: targetUrl })
    });
    let createData = await createResp.json().catch(() => null);

    if (!createResp.ok) {
      createResp = await fetch('https://api.shopier.com/v1/webhooks', {
        method: 'POST',
        headers,
        body: JSON.stringify({ topic: 'order.created', url: targetUrl })
      });
      createData = await createResp.json().catch(() => null);
    }

    return res.status(createResp.ok ? 200 : createResp.status).json({
      ok: createResp.ok,
      targetUrl,
      response: createData
    });
  } catch (err) {
    return res.status(502).json({ ok: false, error: err?.message || 'Shopier API error' });
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Webhook-Secret');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const provider = String(req.query?.provider || '').toLowerCase();
  if (provider === 'paytr-token') return handlePaytrToken(req, res);
  if (provider === 'paytr-callback') return handlePaytrCallback(req, res);
  if (provider === 'shopier-checkout') return handleShopierCheckout(req, res);
  if (provider === 'shopier-callback') return handleShopierCallback(req, res);
  if (provider === 'shopier-register-webhook') return handleShopierRegisterWebhook(req, res);
  if (provider === 'stock-pool') return handleStockPool(req, res);

  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const webhookSecret = (process.env.WEBHOOK_SECRET || process.env.ADMIN_SECRET || '').trim();
  const providedSecret = String(
    req.headers['x-webhook-secret'] || req.query?.secret || req.body?.secret || ''
  ).trim();

  if (webhookSecret && providedSecret !== webhookSecret) {
    return res.status(403).json({ ok: false, error: 'Unauthorized webhook request.' });
  }

  const body = parseBody(req);
  const customerEmail = String(
    body.email || body.buyer_email || body.customer_email || body.data?.attributes?.user_email || ''
  )
    .trim()
    .toLowerCase();
  const rawPlan = String(
    body.tier || body.plan || body.product_name || body.data?.attributes?.first_order_item?.product_name || 'MONTHLY'
  ).toUpperCase();

  const { tierChar, tierLabel, days } = resolveVipPlan(rawPlan);
  const key = generateBzkKey(tierChar);
  const emailSent = await sendVipLicenseEmail({ customerEmail, key, tierLabel });

  return res.status(200).json({
    ok: true,
    key,
    tier: tierLabel,
    days,
    customerEmail: customerEmail || null,
    emailSent,
    message: `WINGMAN.GG ${tierLabel} kodu otomatik olarak üretildi!`
  });
}
