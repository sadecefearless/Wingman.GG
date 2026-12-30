import crypto from 'crypto';

export function getRedisConfig(env = process.env) {
  const directPairs = [
    ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'],
    ['KV_REST_API_URL', 'KV_REST_API_TOKEN']
  ];
  for (const [uKey, tKey] of directPairs) {
    const url = (env[uKey] || '').trim().replace(/\/+$/, '');
    const token = (env[tKey] || '').trim();
    if (url && token) return { url, token };
  }

  // Fallback for custom-prefixed Vercel Marketplace integrations (e.g. SKY_KV_REST_API_URL)
  for (const key of Object.keys(env)) {
    if (key.endsWith('_REST_API_URL') || key.endsWith('_REDIS_REST_URL')) {
      const tokenKey = key.replace(/_URL$/, '_TOKEN');
      const url = (env[key] || '').trim().replace(/\/+$/, '');
      const token = (env[tokenKey] || '').trim();
      if (url && token) return { url, token };
    }
  }
  return { url: '', token: '' };
}

export function resolveVipPlan(rawPlanInput = 'MONTHLY') {
  const rawPlan = String(rawPlanInput || 'MONTHLY').toUpperCase();
  if (
    rawPlan.includes('LIFETIME') ||
    rawPlan.includes('SINIRSIZ') ||
    rawPlan.includes('OMUR') ||
    rawPlan.includes('ÖMÜR') ||
    rawPlan.includes('FOREVER') ||
    rawPlan === 'VIP'
  ) {
    return { tierChar: 'V', planId: 'lifetime', tierLabel: 'Sınırsız VIP (Ömür Boyu)', days: 36500 };
  }
  if (rawPlan.includes('ANNUAL') || rawPlan.includes('YILLIK') || rawPlan.includes('YEAR') || rawPlan.includes('365')) {
    return { tierChar: 'Y', planId: 'annual', tierLabel: 'Yıllık Pro (365 Gün)', days: 365 };
  }
  return { tierChar: 'M', planId: 'monthly', tierLabel: 'Aylık VIP (30 Gün)', days: 30 };
}

export function generateBzkKey(tierChar = 'M') {
  const secret = (process.env.LICENSE_SECRET || 'WINGMAN_GG_MASTER_HMAC_2026').trim();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const randChars = (len) =>
    Array.from(crypto.randomBytes(len), (b) => alphabet[b % alphabet.length]).join('');

  const part1 = `${tierChar}${randChars(3)}`;
  const part2 = randChars(4);
  const sig4 = crypto
    .createHmac('sha256', secret)
    .update(`WGM-${part1}-${part2}`)
    .digest('hex')
    .slice(0, 4)
    .toUpperCase();

  return `WGM-${part1}-${part2}-${sig4}`;
}

export async function sendVipLicenseEmail({ customerEmail, key, tierLabel }) {
  const cleanEmail = String(customerEmail || '').trim().toLowerCase();
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const mailFrom = (process.env.MAIL_FROM || 'WINGMAN.GG VIP <onboarding@resend.dev>').trim();

  if (!resendKey || !cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return false;
  }

  try {
    const mailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: mailFrom,
        to: [cleanEmail],
        subject: `🦅 WINGMAN.GG ${tierLabel} Hesabınıza Aktif Edildi!`,
        html: `
          <div style="font-family:Segoe UI,sans-serif;background:#07090e;color:#f8fafc;padding:32px;border-radius:16px;max-width:520px;margin:auto;">
            <h2 style="color:#facc15;margin:0 0 12px;">🦅 WINGMAN.GG VIP Üyeliğiniz Başladı!</h2>
            <p style="color:#cbd5e1;font-size:14px;">Satın aldığınız <strong>${tierLabel}</strong> paketi doğrudan Google hesabınıza (<strong>${cleanEmail}</strong>) tanımlandı.</p>
            <div style="background:#0e131e;border:1px solid #34d399;border-radius:12px;padding:16px;text-align:center;font-size:16px;font-weight:800;color:#34d399;margin:20px 0;">
              ✅ Lisans kodu gerekmez — Uygulamaya bu e-posta ile giriş yaptığınızda VIP otomatik açılır!
            </div>
          </div>
        `
      })
    });
    return mailRes.ok;
  } catch {
    return false;
  }
}

const memVipVault = globalThis.__wingmanVipVault || (globalThis.__wingmanVipVault = new Map());

export async function redisGetJson(storageKey, fallbackMap = memVipVault) {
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
        return null;
      }
    } catch (_) {}
  }
  return fallbackMap?.get ? fallbackMap.get(storageKey) || null : null;
}

export async function redisSetJson(storageKey, value, fallbackMap = memVipVault, ttlSeconds = 0) {
  if (fallbackMap?.set) fallbackMap.set(storageKey, value);
  const { url, token } = getRedisConfig();
  if (url && token) {
    try {
      const suffix = ttlSeconds > 0 ? `?EX=${Math.floor(ttlSeconds)}` : '';
      await fetch(`${url}/set/${encodeURIComponent(storageKey)}${suffix}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(value)
      });
    } catch (_) {}
  }
}

export async function getGoogleAccount(email = '') {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return null;
  return redisGetJson(`wingman:account:${cleanEmail}`);
}

export async function upsertGoogleAccount({
  email = '',
  plan = 'free',
  tierLabel = 'Ücretsiz Hesap',
  days = 0,
  orderId = '',
  source = 'login',
  priceText = ''
}) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return null;

  const storageKey = `wingman:account:${cleanEmail}`;
  const existing = (await redisGetJson(storageKey)) || {};
  const now = Date.now();
  const prevOrders = Array.isArray(existing.orders) ? existing.orders : [];

  if (plan === 'free' && existing.plan && existing.plan !== 'free' && Number(existing.expiresAt || 0) > now) {
    // Preserve active paid plan on normal login
    const updated = { ...existing, updatedAt: now };
    await redisSetJson(storageKey, updated);
    return updated;
  }

  let nextExpiresAt = existing.expiresAt || 0;
  let nextPlan = plan;
  let nextTier = tierLabel;

  if (plan === 'monthly' || plan === 'annual' || plan === 'lifetime') {
    const baseTime = existing.expiresAt && existing.expiresAt > now ? existing.expiresAt : now;
    nextExpiresAt = baseTime + (Number(days) || 30) * 24 * 60 * 60 * 1000;
  } else {
    nextPlan = 'free';
    nextTier = 'Ücretsiz Hesap';
    nextExpiresAt = 0;
  }

  const nextOrders =
    orderId && (plan === 'monthly' || plan === 'annual' || plan === 'lifetime')
      ? [
          {
            orderId,
            planId: nextPlan,
            tierLabel: nextTier,
            days: Number(days) || 30,
            priceText: priceText || '',
            source,
            createdAt: now,
            expiresAt: nextExpiresAt
          },
          ...prevOrders.filter((o) => o?.orderId !== orderId)
        ].slice(0, 20)
      : prevOrders;

  const record = {
    email: cleanEmail,
    plan: nextPlan,
    tierLabel: nextTier,
    expiresAt: nextExpiresAt,
    createdAt: existing.createdAt || now,
    updatedAt: now,
    orders: nextOrders
  };
  await redisSetJson(storageKey, record);
  return record;
}

export async function revokeGoogleAccount(email = '') {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return null;
  const now = Date.now();
  const record = {
    email: cleanEmail,
    plan: 'free',
    tierLabel: 'Ücretsiz Hesap',
    expiresAt: 0,
    orders: [],
    revokedAt: now,
    updatedAt: now
  };
  await redisSetJson(`wingman:account:${cleanEmail}`, record);
  await redisSetJson(`wingman:orders:email:${cleanEmail}`, []);
  return record;
}

export async function recordPaidVipOrder({
  orderId = '',
  paymentId = '',
  planId = 'monthly',
  tierLabel = 'Aylık VIP (30 Gün)',
  days = 30,
  key = '',
  email = '',
  hwid = '',
  ip = '',
  priceText = '',
  source = 'shopier'
}) {
  const cleanKey = String(key || `GOOGLE-${Date.now()}`).trim().toUpperCase();
  const cleanEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim().toLowerCase())
    ? String(email).trim().toLowerCase()
    : '';
  const cleanHwid = String(hwid || '').trim().slice(0, 64);
  const now = Date.now();
  const rawP = String(planId || '').toLowerCase();
  const normalizedPlan = rawP.includes('lifetime') ? 'lifetime' : rawP.includes('annual') ? 'annual' : 'monthly';

  if (cleanEmail) {
    await upsertGoogleAccount({
      email: cleanEmail,
      plan: normalizedPlan,
      tierLabel,
      days,
      orderId: orderId || `ORD-${now}`,
      source,
      priceText
    });
  }

  const expiresAt = now + (Number(days) || 30) * 24 * 60 * 60 * 1000;
  const orderEntry = {
    orderId: orderId || `ORD-${now}`,
    paymentId: paymentId || '',
    planId: normalizedPlan,
    tierLabel,
    days: Number(days) || 30,
    key: cleanKey,
    email: cleanEmail,
    hwid: cleanHwid,
    priceText: priceText || '',
    source,
    createdAt: now,
    expiresAt
  };

  if (cleanEmail) {
    const listKey = `wingman:orders:email:${cleanEmail}`;
    const prev = await redisGetJson(listKey);
    const list = Array.isArray(prev) ? prev : [];
    const next = [orderEntry, ...list.filter((item) => item?.orderId !== orderEntry.orderId)].slice(0, 20);
    await redisSetJson(listKey, next);
  }

  return orderEntry;
}

export async function getVipOrdersForUser({ email = '', hwid = '' }) {
  const cleanEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim().toLowerCase())
    ? String(email).trim().toLowerCase()
    : '';
  const cleanHwid = String(hwid || '').trim().slice(0, 64);

  const byKey = new Map();
  const keysToRead = [];
  if (cleanEmail) keysToRead.push(`wingman:orders:email:${cleanEmail}`);
  if (cleanHwid) keysToRead.push(`wingman:orders:hwid:${cleanHwid}`);

  for (const storageKey of keysToRead) {
    const list = await redisGetJson(storageKey);
    if (Array.isArray(list)) {
      for (const item of list) {
        if (item?.key && !byKey.has(item.key)) {
          byKey.set(item.key, item);
        }
      }
    }
  }

  return Array.from(byKey.values()).sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
}
