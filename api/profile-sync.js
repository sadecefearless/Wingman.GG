import crypto from 'crypto';
import { getRedisConfig } from './_vipHelper.js';

// Vercel Serverless Function: Cross-Device Cloud Profile Sync (PC <-> Web <-> Mobile)
// Stores favorite players, recent searches, and custom settings via Upstash Redis REST (when configured).
const memProfiles = globalThis.__wingmanCloudProfiles || (globalThis.__wingmanCloudProfiles = new Map());

function makeProfileKey(email, licenseKey) {
  const secret = (process.env.LICENSE_SECRET || 'WINGMAN_GG_MASTER_HMAC_2026').trim();
  const id = `${String(email || '').trim().toLowerCase()}|${String(licenseKey || '').trim().toUpperCase()}`;
  return 'wingman:sync:' + crypto.createHmac('sha256', secret).update(id).digest('hex').slice(0, 24);
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  const { action = 'pull', email = '', licenseKey = '', payload = null } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanLic = String(licenseKey || '').trim().toUpperCase();

  if (!cleanEmail && !cleanLic) {
    return res.status(400).json({ ok: false, error: 'Senkronizasyon için e-posta veya lisans anahtarı gerekli.' });
  }

  const storageKey = makeProfileKey(cleanEmail, cleanLic);
  const { url: redisUrl, token: redisToken } = getRedisConfig();
  const hasRedis = Boolean(redisUrl && redisToken);

  if (action === 'push') {
    const safeData = {
      updatedAt: new Date().toISOString(),
      valRecents: Array.isArray(payload?.valRecents) ? payload.valRecents.slice(0, 10) : [],
      lolRecents: Array.isArray(payload?.lolRecents) ? payload.lolRecents.slice(0, 10) : [],
      discordWebhook: String(payload?.discordWebhook || '').slice(0, 300),
      lang: String(payload?.lang || 'tr').slice(0, 8)
    };
    memProfiles.set(storageKey, safeData);

    if (hasRedis) {
      try {
        await fetch(`${redisUrl}/set/${encodeURIComponent(storageKey)}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${redisToken}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(safeData)
        });
      } catch (_) {}
    }

    return res.status(200).json({ ok: true, persistent: hasRedis, updatedAt: safeData.updatedAt });
  }

  // action === 'pull'
  let found = null;
  if (hasRedis) {
    try {
      const r = await fetch(`${redisUrl}/get/${encodeURIComponent(storageKey)}`, {
        headers: { Authorization: `Bearer ${redisToken}` }
      });
      if (r.ok) {
        const json = await r.json();
        if (json?.result) {
          found = typeof json.result === 'string' ? JSON.parse(json.result) : json.result;
        }
      }
    } catch (_) {}
  }
  if (!found) found = memProfiles.get(storageKey) || null;

  return res.status(200).json({ ok: true, persistent: hasRedis, profile: found });
}
