// Public non-secret configuration for WINGMAN.GG (Web, Windows .exe & Mobile)
// Zero API keys here — all secret keys live safely on Vercel Environment Variables.

function resolveBackendUrl() {
  const envUrl = (import.meta.env.VITE_BACKEND_URL || '').trim().replace(/\/+$/, '');
  if (envUrl) return envUrl;
  if (typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
    const host = window.location.hostname || '';
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return window.location.origin;
    }
  }
  return 'https://wingman-gg.vercel.app';
}

export const APP_CONFIG = {
  // Canlı Vercel adresi (Web + Live Desktop otomatik olarak aktif domaini kullanır; offline/mobil fallback: wingman-gg.vercel.app)
  BACKEND_URL: resolveBackendUrl(),

  // Windows .exe doğrudan indirme linki (Vercel Blob CDN — ek sekme açmaz)
  DOWNLOAD_URL:
    (import.meta.env.VITE_DOWNLOAD_URL || '').trim() ||
    'https://lpuq6zaujr3r5ivd.public.blob.vercel-storage.com/WINGMAN.GG%20Setup%201.0.0.exe?download=1',

  // Google OAuth Client ID (opsiyonel - set edildiğinde "Google ile Devam Et" gerçek hesap seçiciyi açar)
  GOOGLE_CLIENT_ID: (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim(),

  // İsteğe bağlı mağaza & ödeme linkleri
  PLAYSTORE_URL: (import.meta.env.VITE_PLAYSTORE_URL || '').trim(),
  APPSTORE_URL: (import.meta.env.VITE_APPSTORE_URL || '').trim(),
  CHECKOUT_URL: (import.meta.env.VITE_CHECKOUT_URL || '').trim(),
  SHOPIER_URL: (import.meta.env.VITE_SHOPIER_URL || 'https://www.shopier.com/wingmangg').trim(),
  SHOPIER_PLAN_URLS: {
    monthly: (import.meta.env.VITE_SHOPIER_MONTHLY_URL || 'https://www.shopier.com/54333841').trim(),
    annual: (import.meta.env.VITE_SHOPIER_ANNUAL_URL || 'https://www.shopier.com/54334517').trim()
  },
  SHOPIER_USD_PLAN_URLS: {
    monthly: (import.meta.env.VITE_SHOPIER_USD_MONTHLY_URL || '').trim(),
    annual: (import.meta.env.VITE_SHOPIER_USD_ANNUAL_URL || '').trim()
  },
  ITEMSATS_URL: (
    import.meta.env.VITE_ITEMSATS_URL ||
    'https://www.itemsatis.com/diger-urun-satislari/wingmangg-aylik-vip-30-gun-oto-teslim-6292615.html'
  ).trim(),
  ITEMSATS_PLAN_URLS: {
    monthly: (
      import.meta.env.VITE_ITEMSATS_MONTHLY_URL ||
      'https://www.itemsatis.com/diger-urun-satislari/wingmangg-aylik-vip-30-gun-oto-teslim-6292615.html'
    ).trim(),
    annual: (
      import.meta.env.VITE_ITEMSATS_ANNUAL_URL ||
      'https://www.itemsatis.com/diger-urun-satislari/wingmangg-yillik-vip-365-gun-oto-teslim-6292633.html'
    ).trim()
  },
  PAYTR_ENABLED: false
};

export function resolveCheckoutUrl(planId = 'monthly', lang = 'tr', email = '') {
  const key = String(planId || 'monthly').toLowerCase().includes('annual') ? 'annual' : 'monthly';
  if (lang === 'en') {
    const usdSpecific = APP_CONFIG.SHOPIER_USD_PLAN_URLS?.[key];
    if (usdSpecific) return usdSpecific;
  }
  const specific = APP_CONFIG.SHOPIER_PLAN_URLS?.[key];
  if (specific) return specific;
  const backend = (APP_CONFIG.BACKEND_URL || 'https://wingman-gg.vercel.app').replace(/\/+$/, '');
  const params = new URLSearchParams({
    plan: key,
    lang: lang === 'en' ? 'en' : 'tr'
  });
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (cleanEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    params.set('email', cleanEmail);
  }
  return `${backend}/api/shopier-checkout?${params.toString()}`;
}
