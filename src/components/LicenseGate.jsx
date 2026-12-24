import React, { useState, useEffect } from 'react';
import {
  Crown,
  CheckCircle2,
  AlertCircle,
  X,
  Mail
} from 'lucide-react';
import {
  getSavedGoogleEmail,
  loginWithGoogleEmail,
  fetchGoogleAuthClientId,
  loginWithGoogleOAuth
} from '../services/licenseService';
import { resolveCheckoutUrl } from '../config';

function GoogleLogoSvg() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 flex-shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

function loadGoogleGsiScript() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') return reject(new Error('No window'));
    if (window.google?.accounts?.oauth2) return resolve(window.google);
    const existing = document.querySelector('script[data-gsi="1"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google));
      existing.addEventListener('error', reject);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.gsi = '1';
    script.onload = () => resolve(window.google);
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

export default function LicenseGate({
  onActivate,
  onSkipToFree,
  isModal = false,
  onClose,
  requireEmail = false,
  lang = 'tr'
}) {
  const isEn = lang === 'en';
  const [googleEmail, setGoogleEmail] = useState(() => getSavedGoogleEmail());
  const [status, setStatus] = useState({ type: null, message: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleOAuthLoading, setIsGoogleOAuthLoading] = useState(false);
  const [googleClientId, setGoogleClientId] = useState('');
  const emailInputRef = React.useRef(null);

  useEffect(() => {
    setGoogleEmail(getSavedGoogleEmail());
    fetchGoogleAuthClientId().then((id) => {
      if (id) setGoogleClientId(id);
    });
  }, []);

  const paidPlans = isEn
    ? [
        {
          id: 'monthly',
          name: 'Monthly VIP',
          price: '$4.99',
          period: '/mo',
          highlight: 'Ad-Free • Alt+B Overlay • Standard AI Review',
          popular: false
        },
        {
          id: 'annual',
          name: 'Annual Pro',
          price: '$24.99',
          period: '/yr',
          save: 'Save 58%',
          highlight: 'Voice AI Coach • Unlimited 1v1 Wheel • Crown',
          popular: true
        }
      ]
    : [
        {
          id: 'monthly',
          name: 'Aylık VIP',
          price: '₺70',
          period: '/ay',
          highlight: 'Reklamsız • Alt+B Overlay • Standart AI Analiz',
          popular: false
        },
        {
          id: 'annual',
          name: 'Yıllık Pro',
          price: '₺290',
          period: '/yıl',
          save: '%65 Tasarruf',
          highlight: 'Sesli AI Koç • Sınırsız 1v1 Çarkı • Altın Taç',
          popular: true
        }
      ];

  const handleContinueWithGoogle = async () => {
    setStatus({ type: null, message: '' });
    setIsGoogleOAuthLoading(true);
    try {
      const clientId = googleClientId || (await fetchGoogleAuthClientId());
      if (!clientId) {
        setStatus({
          type: 'info',
          message: isEn
            ? 'Direct Google popup requires GOOGLE_CLIENT_ID on server. For now, enter your Gmail below and click "Log in with email".'
            : 'Tek tık Google penceresi için Vercel env içine GOOGLE_CLIENT_ID eklenmeli — şimdilik aşağıya Gmail adresini yazıp "E-posta ile Giriş Yap" butonuna basabilirsin.'
        });
        emailInputRef.current?.focus();
        setIsGoogleOAuthLoading(false);
        return;
      }

      const googleObj = await loadGoogleGsiScript();
      const tokenClient = googleObj?.accounts?.oauth2?.initTokenClient({
        client_id: clientId,
        scope: 'openid email profile',
        callback: async (tokenResponse) => {
          if (!tokenResponse?.access_token) {
            setIsGoogleOAuthLoading(false);
            setStatus({
              type: 'error',
              message: isEn ? 'Google sign-in was canceled.' : 'Google girişi iptal edildi.'
            });
            return;
          }
          const res = await loginWithGoogleOAuth({ accessToken: tokenResponse.access_token });
          setIsGoogleOAuthLoading(false);
          if (res.ok && res.license) {
            setGoogleEmail(res.license.googleEmail || '');
            setStatus({
              type: 'success',
              message: res.license.isPro
                ? (isEn ? `Signed in! ${res.license.tier} active.` : `Hoş geldin! ${res.license.tier} (${res.license.googleEmail}) aktif!`)
                : (isEn ? `Signed in as ${res.license.googleEmail}` : `${res.license.googleEmail} ile giriş yapıldı!`)
            });
            setTimeout(() => {
              onActivate?.(res.license);
              if (!res.license.isPro) onSkipToFree?.(res.license);
            }, 450);
          } else {
            setStatus({
              type: 'error',
              message: res.error || (isEn ? 'Google sign-in failed.' : 'Google hesabı doğrulanamadı.')
            });
          }
        }
      });

      if (!tokenClient) {
        throw new Error('Google OAuth client failed to initialize.');
      }
      tokenClient.requestAccessToken({ prompt: 'select_account' });
    } catch {
      setIsGoogleOAuthLoading(false);
      setStatus({
        type: 'info',
        message: isEn
          ? 'Could not open Google popup. Please enter your Gmail address below.'
          : 'Google penceresi açılamadı (reklam engelleyici veya ağ engeli olabilir). Aşağıya e-postanı yazarak hemen giriş yapabilirsin.'
      });
      emailInputRef.current?.focus();
    }
  };

  const handleEmailSignIn = async (e) => {
    e?.preventDefault?.();
    const clean = googleEmail.trim().toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setStatus({
        type: 'error',
        message: isEn
          ? 'Please enter a valid Google email address to continue.'
          : 'Devam etmek için geçerli bir Google e-posta adresi girin.'
      });
      return;
    }

    setIsLoading(true);
    setStatus({ type: null, message: '' });
    try {
      const res = await loginWithGoogleEmail(clean);
      if (res.ok && res.license) {
        setStatus({
          type: 'success',
          message: res.license.isPro
            ? (isEn ? `Welcome! ${res.license.tier} is active on ${clean}.` : `Hoş geldin! ${res.license.tier} (${clean}) hesabında aktif!`)
            : (isEn ? `Signed in as ${clean} (Free Account).` : `${clean} ile Ücretsiz Üyelik başlatıldı!`)
        });
        setTimeout(() => {
          onActivate?.(res.license);
          if (!res.license.isPro) onSkipToFree?.(res.license);
        }, 450);
      } else {
        setStatus({
          type: 'error',
          message: res.error || (isEn ? 'Could not verify Google account.' : 'Hesap doğrulanamadı.')
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickPlan = (plan) => {
    const clean = googleEmail.trim().toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setStatus({
        type: 'info',
        message: isEn
          ? 'First click "Continue with Google" or enter your email below so your VIP plan binds to your account.'
          : 'Önce "Google ile Devam Et" deyin veya e-postanızı girin; üyeliğiniz doğrudan hesabınıza tanımlansın.'
      });
      emailInputRef.current?.focus();
      return;
    }
    const targetUrl = resolveCheckoutUrl(plan.id, lang, clean);
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
    setStatus({
      type: 'info',
      message: isEn
        ? `${plan.name} (${plan.price}) checkout opened for ${clean}. VIP unlocks automatically once paid!`
        : `${plan.name} (${plan.price}) ödeme ekranı ${clean} için açıldı. Ödeme bitince VIP otomatik açılır!`
    });
  };

  return (
    <div
      className={`${
        isModal
          ? 'fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4'
          : 'min-h-screen w-full flex items-center justify-center bg-[#07090e] p-4'
      } overflow-y-auto`}
    >
      <div className="relative w-full max-w-md rounded-3xl bg-[#0b0e14] border border-white/10 p-6 sm:p-8 shadow-2xl space-y-5 animate-fade-in">
        {isModal && onClose && !requireEmail && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-500/15 border border-yellow-500/30 text-yellow-400 text-[11px] font-black">
            <Crown className="w-3.5 h-3.5" />
            <span>WINGMAN.GG</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight font-['Teko'] uppercase">
            {isEn ? 'SIGN IN TO WINGMAN.GG' : 'WINGMAN.GG HESABINA GİRİŞ YAP'}
          </h1>
          <p className="text-xs text-slate-400 leading-relaxed">
            {isEn
              ? 'Free & VIP access are linked directly to your Google account (no motherboard lock, no codes).'
              : 'Ücretsiz başla veya Aylık/Yıllık VIP hesabını aç — anakart kilidi ve lisans kodu yok.'}
          </p>
        </div>

        {/* Clean Auth Stack Matching Screenshot 2 */}
        <div className="space-y-3">
          {/* 1) Continue with Google Pill Button */}
          <button
            type="button"
            onClick={handleContinueWithGoogle}
            disabled={isGoogleOAuthLoading}
            className="w-full h-12 rounded-full bg-[#12161f] hover:bg-[#19202e] border border-white/20 hover:border-white/40 text-white font-bold text-sm flex items-center justify-center gap-3 transition shadow-md cursor-pointer disabled:opacity-60"
          >
            {isGoogleOAuthLoading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <GoogleLogoSvg />
            )}
            <span>{isEn ? 'Continue with Google' : 'Google ile Devam Et'}</span>
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 py-0.5">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider">
              {isEn ? 'or' : 'veya'}
            </span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* 2) Log in with Email Form + Cyan Pill Button */}
          <form onSubmit={handleEmailSignIn} className="space-y-2.5">
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                ref={emailInputRef}
                type="email"
                required
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                placeholder={isEn ? 'name@gmail.com' : 'adiniz@gmail.com'}
                className="w-full h-11 bg-black/60 border border-white/15 rounded-full pl-11 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#00d4e6] transition"
              />
            </div>

            {status.type && (
              <div
                className={`p-3 rounded-2xl border text-xs flex items-center gap-2.5 ${
                  status.type === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : status.type === 'info'
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                      : 'bg-red-500/10 border-red-500/30 text-red-400'
                }`}
              >
                {status.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                )}
                <span>{status.message}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 rounded-full bg-[#00d4e6] hover:bg-[#1ce6f7] text-black font-black text-sm transition shadow-[0_0_20px_rgba(0,212,230,0.3)] flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isLoading && (
                <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
              )}
              <span>{isEn ? 'Log in with email' : 'E-posta ile Giriş Yap'}</span>
            </button>
          </form>

          {isModal && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 text-xs text-slate-400 hover:text-white font-semibold transition cursor-pointer"
            >
              {isEn ? 'Continue browsing without signing in →' : 'Şimdilik giriş yapmadan siteyi gez →'}
            </button>
          )}
        </div>

        {/* Compact Monthly / Annual Direct Upgrade Row */}
        <div className="pt-3 border-t border-white/10 space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 text-center">
            {isEn ? 'Or Upgrade Directly to VIP' : 'Veya Doğrudan VIP Paket Seç (Kodsuz)'}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {paidPlans.map((pl) => (
              <button
                key={pl.id}
                type="button"
                onClick={() => handleQuickPlan(pl)}
                className={`p-3 rounded-2xl border text-left transition cursor-pointer relative ${
                  pl.popular
                    ? 'bg-yellow-500/10 border-yellow-500/50 hover:bg-yellow-500/15'
                    : 'bg-black/40 border-white/10 hover:border-white/25'
                }`}
              >
                {pl.save && (
                  <span className="absolute -top-2 right-2.5 text-[9px] px-1.5 py-0.5 rounded-full bg-red-600 text-white font-black">
                    {pl.save}
                  </span>
                )}
                <div className="flex items-baseline justify-between">
                  <span className="text-[11px] font-black text-white">{pl.name}</span>
                  <span className="text-sm font-black text-amber-400">
                    {pl.price}
                    <span className="text-[9px] font-normal text-slate-400">{pl.period}</span>
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1 leading-tight">{pl.highlight}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
