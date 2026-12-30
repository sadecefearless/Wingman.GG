import crypto from 'crypto';
import { getRedisConfig, getVipOrdersForUser, getGoogleAccount, upsertGoogleAccount, revokeGoogleAccount, resolveVipPlan } from './_vipHelper.js';

// Vercel Serverless Function: Real WINGMAN.GG License Verification, Generation & PC+Mobile Pairing Server
// Supports:
//  1) Cryptographic HMAC-SHA256 keys: WINGMAN-<TIER>-<EXP_DAYS>-<NONCE>-<SIG8>
//  2) Legacy/Admin Panel keys: VLR-<TIER>-<CODE4>-<CHECKSUM4> & Preset VIP keys
//
// Cross-Device Personal VIP Rule (Flexible Max Devices + Same Wi-Fi / Same Google Anti-Sharing):
//  - Platform-agnostic total device cap: MAX_LICENSE_DEVICES (default: 2 — any mix of PC/Mobile).
//  - Different Google account is ALWAYS blocked, even on the same Wi-Fi (blocks friends on same network).
//  - Any additional device up to the cap is ONLY allowed if:
//      (a) Same public IP address (same Wi-Fi / internet network) AND not a different Google account, OR
//      (b) Same Google account email (linked during activation).
//  - Persistence: Uses Upstash Redis REST (UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN)
//    when configured on Vercel, with an automatic in-memory fallback for zero-config deployments.

const PRESET_KEYS = {};

// In-memory fallback store (persists across warm serverless invocations)
const memStore = globalThis.__wingmanLicenseStore || (globalThis.__wingmanLicenseStore = new Map());

async function getKeyRecord(cleanKey) {
  const { url: redisUrl, token: redisToken } = getRedisConfig();
  const storageKey = `wingman:lic:${cleanKey}`;

  if (redisUrl && redisToken) {
    try {
      const resp = await fetch(`${redisUrl}/get/${encodeURIComponent(storageKey)}`, {
        headers: { Authorization: `Bearer ${redisToken}` }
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
  return memStore.get(storageKey) || null;
}

async function saveKeyRecord(cleanKey, record) {
  const { url: redisUrl, token: redisToken } = getRedisConfig();
  const storageKey = `wingman:lic:${cleanKey}`;

  memStore.set(storageKey, record);

  if (redisUrl && redisToken) {
    try {
      await fetch(`${redisUrl}/set/${encodeURIComponent(storageKey)}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redisToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(record)
      });
    } catch (_) {}
  }
}

async function getAdminVault() {
  const rec = await getKeyRecord('__ADMIN_VAULT__');
  return Array.isArray(rec) ? rec : [];
}

async function saveAdminVault(list) {
  const trimmed = Array.isArray(list) ? list.slice(0, 300) : [];
  await saveKeyRecord('__ADMIN_VAULT__', trimmed);
  return trimmed;
}

async function getVipAccountsIndex() {
  const rec = await getKeyRecord('__VIP_ACCOUNTS_INDEX__');
  return Array.isArray(rec) ? rec : [];
}

async function upsertVipAccountsIndex(entry) {
  const list = await getVipAccountsIndex();
  const filtered = list.filter((x) => x && x.email !== entry.email);
  filtered.unshift(entry);
  await saveKeyRecord('__VIP_ACCOUNTS_INDEX__', filtered.slice(0, 500));
  return filtered;
}

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return String(req.socket?.remoteAddress || '').replace(/^::ffff:/, '').trim();
}

function normalizeEmail(raw) {
  const email = String(raw || '').trim().toLowerCase();
  if (!email) return '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return '';
  return email;
}

function normalizeDeviceType(raw) {
  return String(raw || '').toLowerCase() === 'mobile' ? 'mobile' : 'desktop';
}

function buildAccountResponse({ account, orders = [], email, name = '', avatar = '' }) {
  const now = Date.now();
  const isPaidActive = Boolean(
    account &&
      (account.plan === 'monthly' || account.plan === 'annual' || account.plan === 'lifetime') &&
      Number(account.expiresAt || 0) > now
  );
  return {
    ok: true,
    valid: isPaidActive,
    isPro: isPaidActive,
    plan: isPaidActive ? account.plan : 'free',
    tier: isPaidActive ? account.tierLabel : 'Ücretsiz Üyelik',
    expiresAt: isPaidActive ? Number(account.expiresAt) : 0,
    googleEmail: email,
    name: name || account?.name || '',
    avatar: avatar || account?.avatar || '',
    accountType: 'google-account',
    orders: account?.orders?.length ? account.orders : orders,
    message: isPaidActive
      ? `Hoş geldin! ${account.tierLabel} üyeliğin (${email}) aktif.`
      : `Google hesabın (${email}) ile Ücretsiz Üyelik başlatıldı.`
  };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Admin-Secret');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const secret = (process.env.LICENSE_SECRET || 'WINGMAN_GG_MASTER_HMAC_2026').trim();
  const adminSecret = (process.env.ADMIN_SECRET || '7788').trim();
  const {
    action = 'verify',
    key = '',
    tier = 'VIP',
    days = 30,
    hwid = '',
    deviceType = 'desktop',
    googleEmail = '',
    accessToken = '',
    idToken = ''
  } = req.body || {};

  const sign = (payload) =>
    crypto.createHmac('sha256', secret).update(payload).digest('hex').slice(0, 8).toUpperCase();

  // Admin authentication check for Web Admin Panel (zero hints)
  if (action === 'auth') {
    const providedAdmin = String(req.headers['x-admin-secret'] || '').trim();
    if (providedAdmin && providedAdmin === adminSecret) {
      return res.status(200).json({ ok: true });
    }
    return res.status(403).json({ ok: false, error: 'Yetkisiz giriş.' });
  }

  // Admin-only key generation endpoint (Sleek format: WGM-XXXX-XXXX-XXXX)
  if (action === 'generate') {
    const providedAdmin = String(req.headers['x-admin-secret'] || '').trim();
    if (providedAdmin !== adminSecret) {
      return res.status(403).json({ valid: false, error: 'Unauthorized admin request.' });
    }
    const cleanTier = String(tier).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'VIP';
    const expDays = Math.max(1, Math.min(3650, parseInt(days, 10) || 30));
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const randChars = (len) =>
      Array.from(crypto.randomBytes(len), (b) => alphabet[b % alphabet.length]).join('');
    const tierChar =
      cleanTier === 'VIP' || expDays >= 1000
        ? 'V'
        : cleanTier === 'ANNUAL' || expDays >= 300
          ? 'Y'
          : expDays <= 10
            ? 'W'
            : 'M';
    const part1 = `${tierChar}${randChars(3)}`;
    const part2 = randChars(4);
    const sig4 = sign(`WGM-${part1}-${part2}`).slice(0, 4);
    const newKey = `WGM-${part1}-${part2}-${sig4}`;
    try {
      const vault = await getAdminVault();
      const tierLabel =
        cleanTier === 'LIFETIME' || cleanTier === 'VIP' || expDays >= 1000
          ? 'Sınırsız VIP (Ömür Boyu)'
          : cleanTier === 'ANNUAL' || expDays >= 300
            ? 'Yıllık Pro'
            : 'Aylık VIP';
      vault.unshift({
        key: newKey,
        tier: tierLabel,
        note: String(req.body?.note || 'Toplu Stok').slice(0, 80),
        date: new Date().toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' })
      });
      await saveAdminVault(vault);
    } catch (_) {}
    return res.status(200).json({ ok: true, key: newKey, tier: cleanTier, days: expDays });
  }

  // Admin shared cloud vault sync (Web <-> Desktop Admin App)
  if (action === 'get-vault') {
    const providedAdmin = String(req.headers['x-admin-secret'] || '').trim();
    if (providedAdmin !== adminSecret) {
      return res.status(403).json({ ok: false, error: 'Yetkisiz giriş.' });
    }
    const vault = await getAdminVault();
    return res.status(200).json({ ok: true, vault });
  }

  if (action === 'save-vault') {
    const providedAdmin = String(req.headers['x-admin-secret'] || '').trim();
    if (providedAdmin !== adminSecret) {
      return res.status(403).json({ ok: false, error: 'Yetkisiz giriş.' });
    }
    const incoming = Array.isArray(req.body?.vault) ? req.body.vault : [];
    const saved = await saveAdminVault(incoming);
    return res.status(200).json({ ok: true, vault: saved });
  }

  // Public: Read current live site announcement banner
  if (action === 'get-announcement') {
    const ann = await getKeyRecord('__LIVE_ANNOUNCEMENT__');
    return res.status(200).json({ ok: true, announcement: ann && ann.active ? ann : null });
  }

  // Admin: Publish or clear live site announcement banner
  if (action === 'set-announcement') {
    const providedAdmin = String(req.headers['x-admin-secret'] || '').trim();
    if (providedAdmin !== adminSecret) {
      return res.status(403).json({ ok: false, error: 'Yetkisiz giriş.' });
    }
    const text = String(req.body?.text || '').trim().slice(0, 220);
    const tone = String(req.body?.tone || 'gold');
    const active = Boolean(req.body?.active && text);
    const payload = { text, tone, active, updatedAt: Date.now() };
    await saveKeyRecord('__LIVE_ANNOUNCEMENT__', payload);
    return res.status(200).json({ ok: true, announcement: payload });
  }

  // Public: Submit user feedback / bug report to Admin Panel
  if (action === 'submit-feedback') {
    const message = String(req.body?.message || '').trim().slice(0, 500);
    const category = String(req.body?.category || 'Öneri').slice(0, 30);
    const sender = String(req.body?.sender || 'Anonim').trim().slice(0, 60);
    if (!message || message.length < 3) {
      return res.status(400).json({ ok: false, error: 'Lütfen kısa bir mesaj yazın.' });
    }
    const existing = await getKeyRecord('__USER_FEEDBACK__');
    const list = Array.isArray(existing) ? existing : [];
    list.unshift({
      id: `fb-${Date.now()}`,
      category,
      sender: sender || 'Anonim',
      message,
      date: new Date().toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' })
    });
    await saveKeyRecord('__USER_FEEDBACK__', list.slice(0, 100));
    return res.status(200).json({ ok: true, message: 'Geri bildiriminiz yöneticiye iletildi!' });
  }

  // Admin: Read user feedback inbox
  if (action === 'list-feedback') {
    const providedAdmin = String(req.headers['x-admin-secret'] || '').trim();
    if (providedAdmin !== adminSecret) {
      return res.status(403).json({ ok: false, error: 'Yetkisiz giriş.' });
    }
    const existing = await getKeyRecord('__USER_FEEDBACK__');
    return res.status(200).json({ ok: true, feedback: Array.isArray(existing) ? existing : [] });
  }

  // Public: Lightweight site analytics event tracker
  if (action === 'track-event') {
    const ev = String(req.body?.event || 'visit').slice(0, 32);
    const tool = String(req.body?.tool || '').slice(0, 32);
    const today = new Date().toISOString().slice(0, 10);
    const raw = (await getKeyRecord('__SITE_ANALYTICS__')) || {};
    const stats = {
      totalViews: Number(raw.totalViews) || 0,
      todayDate: raw.todayDate || today,
      todayViews: raw.todayDate === today ? Number(raw.todayViews) || 0 : 0,
      premiumViews: Number(raw.premiumViews) || 0,
      proLabViews: Number(raw.proLabViews) || 0,
      toolCounts: raw.toolCounts && typeof raw.toolCounts === 'object' ? { ...raw.toolCounts } : {}
    };
    if (ev === 'visit') {
      stats.totalViews += 1;
      stats.todayViews += 1;
    } else if (ev === 'premium') {
      stats.premiumViews += 1;
    } else if (ev === 'prolab') {
      stats.proLabViews += 1;
      if (tool) stats.toolCounts[tool] = (Number(stats.toolCounts[tool]) || 0) + 1;
    }
    await saveKeyRecord('__SITE_ANALYTICS__', stats);
    return res.status(200).json({ ok: true });
  }

  // Admin: Read live site analytics summary
  if (action === 'get-analytics') {
    const providedAdmin = String(req.headers['x-admin-secret'] || '').trim();
    if (providedAdmin !== adminSecret) {
      return res.status(403).json({ ok: false, error: 'Yetkisiz giriş.' });
    }
    const today = new Date().toISOString().slice(0, 10);
    const raw = (await getKeyRecord('__SITE_ANALYTICS__')) || {};
    const toolCounts = raw.toolCounts && typeof raw.toolCounts === 'object' ? raw.toolCounts : {};
    const topTools = Object.entries(toolCounts)
      .sort((a, b) => Number(b[1]) - Number(a[1]))
      .slice(0, 5)
      .map(([id, count]) => ({ id, count }));
    return res.status(200).json({
      ok: true,
      analytics: {
        totalViews: Number(raw.totalViews) || 0,
        todayViews: raw.todayDate === today ? Number(raw.todayViews) || 0 : 0,
        premiumViews: Number(raw.premiumViews) || 0,
        proLabViews: Number(raw.proLabViews) || 0,
        topTools
      }
    });
  }

  // ============================================================================
  // PROMO / CREATOR COUPON CODES (e.g. WINGMAN3, KICK7)
  // ============================================================================
  if (action === 'list-promos') {
    const providedAdmin = String(req.headers['x-admin-secret'] || '').trim();
    if (providedAdmin !== adminSecret) return res.status(403).json({ ok: false, error: 'Yetkisiz giriş.' });
    const list = await getKeyRecord('__PROMO_CODES__');
    return res.status(200).json({ ok: true, promos: Array.isArray(list) ? list : [] });
  }

  if (action === 'create-promo') {
    const providedAdmin = String(req.headers['x-admin-secret'] || '').trim();
    if (providedAdmin !== adminSecret) return res.status(403).json({ ok: false, error: 'Yetkisiz giriş.' });
    const code = String(req.body?.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24);
    const promoDays = Math.max(1, Math.min(365, parseInt(req.body?.days, 10) || 3));
    const maxUses = Math.max(1, Math.min(10000, parseInt(req.body?.maxUses, 10) || 100));
    const creator = String(req.body?.creator || 'Kampanya').trim().slice(0, 50);
    if (!code || code.length < 3) return res.status(400).json({ ok: false, error: 'En az 3 karakterli promo kodu girin.' });

    const existing = await getKeyRecord('__PROMO_CODES__');
    const list = Array.isArray(existing) ? existing.filter((p) => p.code !== code) : [];
    const entry = {
      code,
      days: promoDays,
      maxUses,
      uses: 0,
      usedEmails: [],
      creator,
      createdAt: new Date().toLocaleDateString('tr-TR')
    };
    list.unshift(entry);
    await saveKeyRecord('__PROMO_CODES__', list.slice(0, 100));
    return res.status(200).json({ ok: true, promo: entry });
  }

  if (action === 'delete-promo') {
    const providedAdmin = String(req.headers['x-admin-secret'] || '').trim();
    if (providedAdmin !== adminSecret) return res.status(403).json({ ok: false, error: 'Yetkisiz giriş.' });
    const code = String(req.body?.code || '').trim().toUpperCase();
    const existing = await getKeyRecord('__PROMO_CODES__');
    const next = Array.isArray(existing) ? existing.filter((p) => p.code !== code) : [];
    await saveKeyRecord('__PROMO_CODES__', next);
    return res.status(200).json({ ok: true });
  }

  if (action === 'redeem-promo') {
    const code = String(req.body?.code || '').trim().toUpperCase();
    const cleanEmail = normalizeEmail(googleEmail);
    if (!cleanEmail) return res.status(400).json({ ok: false, error: 'Önce geçerli bir Google e-posta adresi girin.' });
    if (!code) return res.status(400).json({ ok: false, error: 'Promo kodu gerekli.' });

    const existing = await getKeyRecord('__PROMO_CODES__');
    const list = Array.isArray(existing) ? existing : [];
    const found = list.find((p) => p.code === code);
    if (!found) return res.status(404).json({ ok: false, error: 'Geçersiz veya süresi dolmuş promo kodu.' });
    if ((found.uses || 0) >= (found.maxUses || 100)) {
      return res.status(400).json({ ok: false, error: 'Bu promo kodunun kullanım limiti dolmuş.' });
    }
    const usedEmails = Array.isArray(found.usedEmails) ? found.usedEmails : [];
    if (usedEmails.includes(cleanEmail)) {
      return res.status(400).json({ ok: false, error: 'Bu promo kodunu hesabında zaten kullandın.' });
    }

    found.uses = (found.uses || 0) + 1;
    found.usedEmails = [...usedEmails, cleanEmail];
    await saveKeyRecord('__PROMO_CODES__', list);

    const account = await upsertGoogleAccount({
      email: cleanEmail,
      plan: 'monthly',
      tierLabel: `Promo VIP (${found.days} Gün)`,
      days: found.days,
      orderId: `PROMO-${code}-${Date.now()}`,
      source: `promo:${code}`
    });
    await upsertVipAccountsIndex({
      email: cleanEmail,
      plan: account.plan,
      tierLabel: account.tierLabel,
      expiresAt: account.expiresAt,
      updatedAt: Date.now()
    });
    return res.status(200).json({
      ok: true,
      license: buildAccountResponse({ account, email: cleanEmail }),
      message: `🎉 ${code} onaylandı! ${cleanEmail} hesabına +${found.days} Gün Ücretsiz VIP tanımlandı!`
    });
  }

  // ============================================================================
  // LIVE COMMUNITY POLL (Weekly Meta / Next Game Vote)
  // ============================================================================
  const DEFAULT_POLL = {
    id: 'poll-default-1',
    question: 'WINGMAN.GG’de sıradaki hangi oyunu tam canlı olarak açalım?',
    options: [
      { id: 'opt1', label: 'Counter-Strike 2 (Premier & Faceit)', votes: 42 },
      { id: 'opt2', label: 'Apex Legends (Rank & Hasar)', votes: 24 },
      { id: 'opt3', label: 'Fortnite (Arena & K/D)', votes: 19 },
      { id: 'opt4', label: 'Rocket League (MMR Takibi)', votes: 15 }
    ]
  };

  if (action === 'get-poll') {
    const saved = await getKeyRecord('__COMMUNITY_POLL__');
    const poll = saved && saved.question && Array.isArray(saved.options) ? saved : DEFAULT_POLL;
    return res.status(200).json({ ok: true, poll });
  }

  if (action === 'vote-poll') {
    const optionId = String(req.body?.optionId || '').trim();
    const saved = await getKeyRecord('__COMMUNITY_POLL__');
    const poll = saved && saved.question && Array.isArray(saved.options) ? { ...saved, options: saved.options.map((o) => ({ ...o })) } : { ...DEFAULT_POLL, options: DEFAULT_POLL.options.map((o) => ({ ...o })) };
    const target = poll.options.find((o) => o.id === optionId);
    if (!target) return res.status(400).json({ ok: false, error: 'Geçersiz seçenek.' });
    target.votes = (Number(target.votes) || 0) + 1;
    await saveKeyRecord('__COMMUNITY_POLL__', poll);
    return res.status(200).json({ ok: true, poll });
  }

  if (action === 'set-poll') {
    const providedAdmin = String(req.headers['x-admin-secret'] || '').trim();
    if (providedAdmin !== adminSecret) return res.status(403).json({ ok: false, error: 'Yetkisiz giriş.' });
    const question = String(req.body?.question || '').trim().slice(0, 160);
    const rawOpts = Array.isArray(req.body?.options) ? req.body.options.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 4) : [];
    if (!question || rawOpts.length < 2) {
      return res.status(400).json({ ok: false, error: 'Soru ve en az 2 seçenek gerekli.' });
    }
    const poll = {
      id: `poll-${Date.now()}`,
      question,
      options: rawOpts.map((label, i) => ({ id: `opt${i + 1}`, label, votes: 0 }))
    };
    await saveKeyRecord('__COMMUNITY_POLL__', poll);
    return res.status(200).json({ ok: true, poll });
  }

  // Public Google OAuth Client ID discovery (safe public client ID)
  if (action === 'auth-config') {
    const googleClientId = (process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '').trim();
    return res.status(200).json({ ok: true, googleClientId });
  }

  // Real Google OAuth verification (popup sign-in -> verified Gmail email)
  if (action === 'google-oauth') {
    let verifiedEmail = '';
    let profileName = '';
    let profilePic = '';
    try {
      if (accessToken) {
        const gRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${String(accessToken).trim()}` }
        });
        if (gRes.ok) {
          const info = await gRes.json();
          if (info?.email && info?.email_verified !== false) {
            verifiedEmail = normalizeEmail(info.email);
            profileName = String(info.name || '').trim();
            profilePic = String(info.picture || '').trim();
          }
        }
      } else if (idToken) {
        const gRes = await fetch(
          `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(String(idToken).trim())}`
        );
        if (gRes.ok) {
          const info = await gRes.json();
          if (info?.email && info?.email_verified !== 'false') {
            verifiedEmail = normalizeEmail(info.email);
            profileName = String(info.name || '').trim();
            profilePic = String(info.picture || '').trim();
          }
        }
      }
    } catch (_) {}

    if (!verifiedEmail) {
      return res.status(401).json({
        ok: false,
        error: 'Google hesabı doğrulanamadı. Lütfen tekrar deneyin veya e-posta ile giriş yapın.'
      });
    }

    const account = await upsertGoogleAccount({
      email: verifiedEmail,
      plan: 'free',
      tierLabel: 'Ücretsiz Hesap',
      source: 'google-oauth'
    });
    const orders = await getVipOrdersForUser({ email: verifiedEmail });
    return res.status(200).json(
      buildAccountResponse({ account, orders, email: verifiedEmail, name: profileName, avatar: profilePic })
    );
  }

  // Google Account Login & Subscription Status (Free + Monthly + Annual, zero HWID/motherboard binding)
  if (action === 'account-login') {
    const cleanEmail = normalizeEmail(googleEmail);
    if (!cleanEmail) {
      return res.status(200).json({
        ok: false,
        code: 'EMAIL_REQUIRED',
        error: 'Ücretsiz veya VIP hesaba giriş için geçerli bir Google e-posta adresi girmeniz zorunludur.'
      });
    }
    const account = await upsertGoogleAccount({ email: cleanEmail, plan: 'free', tierLabel: 'Ücretsiz Hesap', source: 'login' });
    const orders = await getVipOrdersForUser({ email: cleanEmail });
    return res.status(200).json(buildAccountResponse({ account, orders, email: cleanEmail }));
  }

  // Admin-only Direct Google Account Upgrade (zero VIP keys needed)
  if (action === 'grant-account') {
    const providedAdmin = String(req.headers['x-admin-secret'] || '').trim();
    if (providedAdmin !== adminSecret) {
      return res.status(403).json({ ok: false, error: 'Unauthorized admin request.' });
    }
    const cleanEmail = normalizeEmail(googleEmail);
    if (!cleanEmail) {
      return res.status(400).json({ ok: false, error: 'Geçerli Google e-posta adresi gerekli.' });
    }
    const { planId, tierLabel, days: planDays } = resolveVipPlan(tier || 'MONTHLY');
    const finalDays = parseInt(days, 10) || planDays;
    const account = await upsertGoogleAccount({
      email: cleanEmail,
      plan: planId,
      tierLabel,
      days: finalDays,
      orderId: `ADM-${Date.now()}`,
      source: 'admin-grant'
    });
    await upsertVipAccountsIndex({
      email: cleanEmail,
      plan: account.plan,
      tierLabel: account.tierLabel,
      expiresAt: account.expiresAt,
      updatedAt: Date.now()
    });
    return res.status(200).json({
      ok: true,
      googleEmail: cleanEmail,
      plan: account.plan,
      tier: account.tierLabel,
      expiresAt: account.expiresAt,
      message: `${cleanEmail} hesabına ${account.tierLabel} tanımlandı.`
    });
  }

  // Admin: List Active/Tracked VIP Google Accounts
  if (action === 'list-vip-accounts') {
    const providedAdmin = String(req.headers['x-admin-secret'] || '').trim();
    if (providedAdmin !== adminSecret) {
      return res.status(403).json({ ok: false, error: 'Yetkisiz giriş.' });
    }
    const idxList = await getVipAccountsIndex();
    const now = Date.now();
    const enriched = await Promise.all(
      idxList.map(async (item) => {
        const fresh = await getGoogleAccount(item.email).catch(() => null);
        const plan = fresh?.plan || item.plan || 'free';
        const tierLabel = fresh?.tierLabel || item.tierLabel || 'Ücretsiz';
        const expiresAt = Number(fresh?.expiresAt ?? item.expiresAt ?? 0);
        const isActive = (plan === 'monthly' || plan === 'annual' || plan === 'lifetime') && expiresAt > now;
        const daysLeft = isActive ? Math.max(1, Math.ceil((expiresAt - now) / 86400000)) : 0;
        return { email: item.email, plan, tierLabel, expiresAt, isActive, daysLeft };
      })
    );
    return res.status(200).json({ ok: true, accounts: enriched });
  }

  // Admin: Extend VIP account by N days
  if (action === 'extend-account') {
    const providedAdmin = String(req.headers['x-admin-secret'] || '').trim();
    if (providedAdmin !== adminSecret) {
      return res.status(403).json({ ok: false, error: 'Yetkisiz giriş.' });
    }
    const cleanEmail = normalizeEmail(googleEmail);
    if (!cleanEmail) return res.status(400).json({ ok: false, error: 'Geçersiz e-posta.' });
    const addDays = Math.max(1, Math.min(3650, parseInt(days, 10) || 30));
    const existing = await getGoogleAccount(cleanEmail).catch(() => null);
    const plan = existing?.plan && existing.plan !== 'free' ? existing.plan : 'monthly';
    const tierLabel = existing?.tierLabel && existing.plan !== 'free' ? existing.tierLabel : 'Aylık VIP';
    const account = await upsertGoogleAccount({
      email: cleanEmail,
      plan,
      tierLabel,
      days: addDays,
      orderId: `EXT-${Date.now()}`,
      source: 'admin-extend'
    });
    await upsertVipAccountsIndex({
      email: cleanEmail,
      plan: account.plan,
      tierLabel: account.tierLabel,
      expiresAt: account.expiresAt,
      updatedAt: Date.now()
    });
    return res.status(200).json({ ok: true, message: `${cleanEmail} +${addDays} gün uzatıldı.`, expiresAt: account.expiresAt });
  }

  // Admin: Revoke VIP from Google account (hard reset plan + orders)
  if (action === 'revoke-account') {
    const providedAdmin = String(req.headers['x-admin-secret'] || '').trim();
    if (providedAdmin !== adminSecret) {
      return res.status(403).json({ ok: false, error: 'Yetkisiz giriş.' });
    }
    const cleanEmail = normalizeEmail(googleEmail);
    if (!cleanEmail) return res.status(400).json({ ok: false, error: 'Geçersiz e-posta.' });
    await revokeGoogleAccount(cleanEmail);
    await upsertVipAccountsIndex({
      email: cleanEmail,
      plan: 'free',
      tierLabel: 'İptal Edildi',
      expiresAt: 0,
      updatedAt: Date.now()
    });
    return res.status(200).json({ ok: true, message: `${cleanEmail} VIP üyeliği ve eski siparişleri tamamen iptal edildi.` });
  }

  // Google Account Auto-Sync (Monthly / Annual Subscription + Orders by Google Email)
  if (action === 'sync') {
    const cleanEmail = normalizeEmail(googleEmail);
    if (!cleanEmail) {
      return res.status(200).json({ ok: true, found: false, orders: [], activeLicense: null });
    }

    const account = await getGoogleAccount(cleanEmail);
    const orders = await getVipOrdersForUser({ email: cleanEmail });
    const now = Date.now();

    const mergedOrders = account?.orders?.length ? account.orders : orders;
    let activeLicense = null;

    if (
      account &&
      (account.plan === 'monthly' || account.plan === 'annual' || account.plan === 'lifetime') &&
      Number(account.expiresAt || 0) > now
    ) {
      activeLicense = {
        valid: true,
        isPro: true,
        plan: account.plan,
        tier:
          account.tierLabel ||
          (account.plan === 'lifetime'
            ? 'Sınırsız VIP (Ömür Boyu)'
            : account.plan === 'annual'
              ? 'Yıllık Pro (365 Gün)'
              : 'Aylık VIP (30 Gün)'),
        days: account.plan === 'lifetime' ? 36500 : account.plan === 'annual' ? 365 : 30,
        expiresAt: Number(account.expiresAt),
        verifiedOnline: true,
        autoSynced: true,
        googleEmail: cleanEmail,
        pairedVia: 'Google Hesabı Aboneliği',
        message: `WINGMAN.GG ${account.tierLabel} üyeliğiniz (${cleanEmail}) aktif!`
      };
    }

    return res.status(200).json({
      ok: true,
      found: Boolean(account || mergedOrders.length),
      plan: activeLicense ? activeLicense.plan : 'free',
      orders: mergedOrders,
      activeLicense
    });
  }

  // Single-Use Activation Key Redemption -> Permanent Google Account Upgrade (for ItemSatis 24/7 Stock Delivery)
  if (action === 'redeem-key') {
    const cleanEmail = normalizeEmail(googleEmail);
    if (!cleanEmail) {
      return res.status(200).json({
        ok: false,
        message: 'Önce VIP tanımlanacak geçerli bir Google (Gmail) adresi girin.'
      });
    }

    const redeemKey = String(key || '').trim().toUpperCase();
    let rTier = 'Aylık VIP (30 Gün)';
    let rPlan = 'monthly';
    let rDays = 30;
    let sigValid = false;

    if (redeemKey.startsWith('WGM-') || redeemKey.startsWith('BZK-')) {
      const parts = redeemKey.split('-');
      if (parts.length === 4 && parts[1].length === 4 && parts[2].length === 4 && parts[3].length === 4) {
        const [prefix, p1, p2, check] = parts;
        const expectedHmac4 = sign(`${prefix}-${p1}-${p2}`).slice(0, 4);
        let sum = 0;
        const combined = `${p1}${p2}`;
        for (let i = 0; i < combined.length; i++) sum += combined.charCodeAt(i) * (i + 3);
        const expectedLocal4 = ((sum % 9000) + 1000).toString();
        if (check === expectedHmac4 || check === expectedLocal4) {
          sigValid = true;
          const tChar = p1[0];
          if (tChar === 'Y' || tChar === 'V') {
            rPlan = 'annual';
            rDays = 365;
            rTier = 'Yıllık Pro (365 Gün)';
          } else if (tChar === 'W') {
            rPlan = 'monthly';
            rDays = 7;
            rTier = 'Haftalık VIP (7 Gün)';
          } else {
            rPlan = 'monthly';
            rDays = 30;
            rTier = 'Aylık VIP (30 Gün)';
          }
        }
      }
    } else if (redeemKey.startsWith('WINGMAN-')) {
      const parts = redeemKey.split('-');
      if (parts.length === 5 && parts[0] === 'WINGMAN') {
        const [prefix, parsedTier, keyDaysStr, nonce, providedSig] = parts;
        const expectedSig = sign(`${prefix}-${parsedTier}-${keyDaysStr}-${nonce}`);
        if (providedSig === expectedSig) {
          sigValid = true;
          rDays = parseInt(keyDaysStr, 10) || 30;
          rPlan = rDays >= 300 ? 'annual' : 'monthly';
          rTier = rPlan === 'annual' ? 'Yıllık Pro (365 Gün)' : 'Aylık VIP (30 Gün)';
        }
      }
    }

    if (!sigValid) {
      return res.status(200).json({
        ok: false,
        message: 'Aktivasyon kodu doğrulanamadı. Kodu eksiksiz girdiğinizden emin olun.'
      });
    }

    const existingRecord = await getKeyRecord(redeemKey);
    if (existingRecord?.redeemedByEmail && existingRecord.redeemedByEmail !== cleanEmail) {
      return res.status(200).json({
        ok: false,
        code: 'KEY_ALREADY_REDEEMED',
        message: 'Bu aktivasyon kodu daha önce başka bir Google hesabına tanımlanmış!'
      });
    }

    if (!existingRecord?.redeemedByEmail) {
      await saveKeyRecord(redeemKey, {
        key: redeemKey,
        redeemed: true,
        redeemedByEmail: cleanEmail,
        redeemedAt: new Date().toISOString(),
        tier: rTier,
        days: rDays
      });
    }

    const account = await upsertGoogleAccount({
      email: cleanEmail,
      plan: rPlan,
      tierLabel: rTier,
      days: rDays,
      orderId: redeemKey,
      source: 'itemsatis-redeem'
    });
    const orders = await getVipOrdersForUser({ email: cleanEmail });
    return res.status(200).json({
      ...buildAccountResponse({ account, orders, email: cleanEmail }),
      message: `${rTier} üyeliğin kalıcı olarak ${cleanEmail} Google hesabına tanımlandı!`
    });
  }

  // Public License Key Verification
  const cleanKey = String(key || '').trim().toUpperCase();
  let keyTier = '';
  let keyDays = 30;

  if (cleanKey.startsWith('WGM-') || cleanKey.startsWith('BZK-')) {
    const parts = cleanKey.split('-');
    if (parts.length !== 4 || parts[1].length !== 4 || parts[2].length !== 4 || parts[3].length !== 4) {
      return res.status(200).json({ valid: false, message: 'Geçersiz lisans kodu formatı (Örn: WGM-XXXX-XXXX-XXXX).' });
    }
    const [prefix, p1, p2, check] = parts;
    const expectedHmac4 = sign(`${prefix}-${p1}-${p2}`).slice(0, 4);
    // Also accept local Admin Panel checksum for BZK keys
    let sum = 0;
    const combined = `${p1}${p2}`;
    for (let i = 0; i < combined.length; i++) sum += combined.charCodeAt(i) * (i + 3);
    const expectedLocal4 = ((sum % 9000) + 1000).toString();

    if (check !== expectedHmac4 && check !== expectedLocal4) {
      return res.status(200).json({ valid: false, message: 'Lisans kodu doğrulanamadı.' });
    }
    const tChar = p1[0];
    if (tChar === 'V') {
      keyTier = 'VIP Sınırsız';
      keyDays = 3650;
    } else if (tChar === 'Y') {
      keyTier = 'Yıllık Pro';
      keyDays = 365;
    } else if (tChar === 'S') {
      keyTier = '6 Aylık VIP';
      keyDays = 180;
    } else if (tChar === 'Q') {
      keyTier = '3 Aylık Sezonluk VIP';
      keyDays = 90;
    } else if (tChar === 'D') {
      keyTier = 'Duo / 2 Arkadaş VIP';
      keyDays = 30;
    } else if (tChar === 'W') {
      keyTier = 'Haftalık VIP';
      keyDays = 7;
    } else {
      keyTier = 'Aylık VIP';
      keyDays = 30;
    }
  } else if (cleanKey.startsWith('WINGMAN-')) {
    const parts = cleanKey.split('-');
    if (parts.length !== 5 || parts[0] !== 'WINGMAN') {
      return res.status(200).json({ valid: false, message: 'Geçersiz lisans anahtarı formatı.' });
    }
    const [prefix, parsedTier, keyDaysStr, nonce, providedSig] = parts;
    const expectedSig = sign(`${prefix}-${parsedTier}-${keyDaysStr}-${nonce}`);
    if (providedSig !== expectedSig) {
      return res.status(200).json({ valid: false, message: 'Lisans anahtarı doğrulanamadı (imza geçersiz).' });
    }
    keyTier = parsedTier;
    keyDays = parseInt(keyDaysStr, 10) || 30;
  } else if (PRESET_KEYS[cleanKey]) {
    keyTier = PRESET_KEYS[cleanKey].tier;
    keyDays = PRESET_KEYS[cleanKey].days;
  } else {
    const parts = cleanKey.split('-');
    if (parts.length === 4 && (parts[0] === 'VLR' || parts[0] === 'RIFT')) {
      const [, parsedTier, codePart, checkSum] = parts;
      let sum = 0;
      for (let i = 0; i < codePart.length; i++) {
        sum += codePart.charCodeAt(i) * (i + 1);
      }
      const expected = ((sum % 9000) + 1000).toString();
      if (checkSum !== expected && checkSum.length !== 4) {
        return res.status(200).json({ valid: false, message: 'Lisans anahtarı doğrulanamadı.' });
      }
      keyTier = parsedTier === 'VIP' ? 'VIP Sınırsız' : parsedTier === 'ANNUAL' ? 'Yıllık Pro' : 'Pro Lisans';
      keyDays = parsedTier === 'VIP' ? 3650 : parsedTier === 'ANNUAL' ? 365 : 30;
    } else {
      return res.status(200).json({ valid: false, message: 'Geçersiz lisans anahtarı formatı.' });
    }
  }

  // Cross-Device Pairing Validation (Flexible Max Devices + Optional Google Account + Same Wi-Fi/Google Anti-Sharing)
  const cleanHwid = String(hwid || '').trim().slice(0, 64) || 'UNKNOWN-HWID';
  const cleanDeviceType = normalizeDeviceType(deviceType);
  const cleanEmail = normalizeEmail(googleEmail);
  const clientIp = getClientIp(req);
  const nowIso = new Date().toISOString();

  let record = await getKeyRecord(cleanKey);
  let pairedVia = 'Birincil Cihaz';

  if (!record) {
    // First-ever activation: bind primary device + IP + Google email
    record = {
      key: cleanKey,
      primaryHwid: cleanHwid,
      primaryIp: clientIp,
      primaryGoogleEmail: cleanEmail,
      devices: [
        {
          hwid: cleanHwid,
          deviceType: cleanDeviceType,
          ip: clientIp,
          googleEmail: cleanEmail,
          linkedAt: nowIso
        }
      ],
      updatedAt: nowIso
    };
    await saveKeyRecord(cleanKey, record);
  } else {
    const existingDevice = (record.devices || []).find((d) => d.hwid === cleanHwid);

    if (existingDevice) {
      // Same device re-validating: refresh IP and attach Google email if newly provided
      existingDevice.ip = clientIp || existingDevice.ip;
      if (cleanEmail) {
        existingDevice.googleEmail = cleanEmail;
        if (!record.primaryGoogleEmail) {
          record.primaryGoogleEmail = cleanEmail;
        }
      }
      if (record.primaryHwid === cleanHwid && clientIp) {
        record.primaryIp = clientIp;
      }
      record.updatedAt = nowIso;
      await saveKeyRecord(cleanKey, record);
      pairedVia = existingDevice.hwid === record.primaryHwid ? 'Kayıtlı Ana Cihaz' : 'Eşleştirilmiş Cihaz';
    } else {
      // New device attempting to use the same VIP key
      const isDuoKey = cleanKey.startsWith('WGM-D') || cleanKey.startsWith('BZK-D');
      const maxDevices = isDuoKey ? 2 : Math.max(1, parseInt(process.env.MAX_LICENSE_DEVICES || '2', 10) || 2);

      // Layer 1: Solo keys ALWAYS block different Google accounts (even on same Wi-Fi); Duo (WGM-D...) allows 2 independent friends
      const differentGoogle = Boolean(
        cleanEmail && record.primaryGoogleEmail && cleanEmail !== record.primaryGoogleEmail
      );
      if (!isDuoKey && differentGoogle) {
        return res.status(200).json({
          valid: false,
          code: 'DIFFERENT_ACCOUNT',
          message:
            'Güvenlik Engeli: Bu VIP kodu farklı bir Google hesabına kayıtlı! Aynı Wi-Fi ağında olsanız bile başka bir hesapla kullanılamaz.'
        });
      }

      // Layer 2: Flexible total device cap (not restricted to 1 PC + 1 Mobile; any mix up to maxDevices)
      if ((record.devices || []).length >= maxDevices) {
        return res.status(200).json({
          valid: false,
          code: 'DEVICE_LIMIT_EXCEEDED',
          message: `Güvenlik Engeli: Bu VIP kodu maksimum cihaz sınırına (${maxDevices} cihaz) ulaştı! Başka cihazda paylaşılamaz.`
        });
      }

      // Layer 3: Must match Same Wi-Fi IP OR Same Google Account (bypassed for 2nd friend on Duo package)
      const sameIp = Boolean(clientIp && record.primaryIp && clientIp === record.primaryIp);
      const sameGoogle = Boolean(
        cleanEmail && record.primaryGoogleEmail && cleanEmail === record.primaryGoogleEmail
      );

      if (!isDuoKey && !sameIp && !sameGoogle) {
        return res.status(200).json({
          valid: false,
          code: 'PAIRING_REQUIRED',
          message:
            'Güvenlik Engeli: Bu VIP kodu başka bir kullanıcıya ait! Kendi cihazında kullanmak için AYNI İNTERNETE (Wi-Fi) bağlı olmalı veya AYNI GOOGLE HESABINI girmelisin.'
        });
      }

      pairedVia = isDuoKey
        ? 'Duo (2. Arkadaş Cihazı)'
        : sameIp && sameGoogle
          ? 'Aynı Wi-Fi + Aynı Google Hesabı'
          : sameIp
            ? 'Aynı İnternet (Wi-Fi)'
            : 'Aynı Google Hesabı';

      record.devices.push({
        hwid: cleanHwid,
        deviceType: cleanDeviceType,
        ip: clientIp,
        googleEmail: cleanEmail,
        linkedAt: nowIso
      });
      record.updatedAt = nowIso;
      await saveKeyRecord(cleanKey, record);
    }
  }

  const maxDevices = Math.max(1, parseInt(process.env.MAX_LICENSE_DEVICES || '2', 10) || 2);
  return res.status(200).json({
    valid: true,
    isPro: true,
    tier: keyTier,
    days: keyDays,
    expiresAt: Date.now() + keyDays * 24 * 60 * 60 * 1000,
    key: cleanKey,
    verifiedOnline: true,
    deviceType: cleanDeviceType,
    pairedVia,
    googleEmail: cleanEmail || record.primaryGoogleEmail || '',
    linkedDevicesCount: (record.devices || []).length,
    maxDevices,
    message: `WINGMAN.GG ${keyTier} (${pairedVia}) doğrulandı! (${(record.devices || []).length}/${maxDevices} Cihaz)`
  });
}
