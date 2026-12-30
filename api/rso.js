// Vercel Serverless Function: Riot Sign On (RSO) OAuth 2.0 Infrastructure for WINGMAN.GG
// Ready for VALORANT & LoL Production API approval — just set RIOT_RSO_CLIENT_ID & RIOT_RSO_CLIENT_SECRET in Vercel Env Vars!

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const clientId = (process.env.RIOT_RSO_CLIENT_ID || '').trim();
  const clientSecret = (process.env.RIOT_RSO_CLIENT_SECRET || '').trim();
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'wingman-gg.vercel.app';
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const redirectUri = (process.env.RIOT_RSO_REDIRECT_URI || `${proto}://${host}/api/rso?action=callback`).trim();

  const action = String(req.query?.action || 'status').toLowerCase();

  // 1. Check whether Riot RSO credentials are configured
  if (action === 'status') {
    return res.status(200).json({
      ok: true,
      configured: Boolean(clientId && clientSecret),
      redirectUri
    });
  }

  // 2. Start Riot Sign On OAuth flow
  if (action === 'login') {
    if (!clientId) {
      return res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').send(`<!doctype html>
        <html lang="tr"><head><meta charset="utf-8"><title>Riot Sign On (RSO) — WINGMAN.GG</title>
        <style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#090B0E;color:#f8fafc;font-family:system-ui,sans-serif;padding:20px}
        .box{max-width:460px;background:#151921;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:28px;text-align:center}
        a{display:inline-block;margin-top:16px;padding:10px 18px;border-radius:8px;background:#E63946;color:#fff;text-decoration:none;font-weight:800;font-size:13px}</style></head>
        <body><div class="box">
          <div style="font-size:36px">🎮</div>
          <h2 style="margin:10px 0 8px">Riot Sign On (RSO) Hazır!</h2>
          <p style="font-size:13px;color:#94a3b8;line-height:1.6">
            Riot Games Production API &amp; RSO onayı geldiğinde Vercel ortam değişkenlerine
            <code>RIOT_RSO_CLIENT_ID</code> ve <code>RIOT_RSO_CLIENT_SECRET</code> eklenerek tek tıkla Riot ile giriş anında aktif olacaktır.
          </p>
          <a href="/">← WINGMAN.GG’ye Dön</a>
        </div></body></html>`);
    }

    const authUrl = new URL('https://auth.riotgames.com/authorize');
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('client_id', clientId);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'openid offline_access');
    return res.redirect(302, authUrl.toString());
  }

  // 3. Handle Riot OAuth Callback
  if (action === 'callback') {
    const code = String(req.query?.code || '').trim();
    if (!code || !clientId || !clientSecret) {
      return res.redirect(302, '/?rso_error=missing_code');
    }

    try {
      const basic = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
      const tokenRes = await fetch('https://auth.riotgames.com/token', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${basic}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code,
          redirect_uri: redirectUri
        }).toString()
      });

      if (!tokenRes.ok) {
        return res.redirect(302, '/?rso_error=token_exchange_failed');
      }
      const tokenJson = await tokenRes.json();
      const accessToken = tokenJson.access_token;

      // Resolve user's Riot ID via accounts/me
      const meRes = await fetch('https://europe.api.riotgames.com/riot/account/v1/accounts/me', {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (!meRes.ok) {
        return res.redirect(302, '/?rso_error=account_fetch_failed');
      }
      const me = await meRes.json();
      const dest = `/?rso_name=${encodeURIComponent(me.gameName || '')}&rso_tag=${encodeURIComponent(me.tagLine || '')}`;
      return res.redirect(302, dest);
    } catch {
      return res.redirect(302, '/?rso_error=network');
    }
  }

  return res.status(400).json({ ok: false, error: 'Unknown RSO action' });
}
