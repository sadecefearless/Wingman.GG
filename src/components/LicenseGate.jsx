import React, { useState, useEffect } from 'react';
import {
  Crown,
  CheckCircle2,
  AlertCircle,
  X,
  ArrowRight,
  Mail,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import {
  getSavedGoogleEmail,
  loginWithGoogleEmail
} from '../services/licenseService';
import { resolveCheckoutUrl } from '../config';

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

  useEffect(() => {
    setGoogleEmail(getSavedGoogleEmail());
  }, []);

  const paidPlans = isEn
    ? [
        {
          id: 'monthly',
          name: 'Monthly VIP',
          price: '$4.99',
          period: '/mo',
          highlight: 'Ad-Free • Alt+B Overlay • Standard AI Match Review',
          popular: false
        },
        {
          id: 'annual',
          name: 'Annual Pro',
          price: '$24.99',
          period: '/yr',
          save: 'Save 58%',
          highlight: 'Deep Voice AI Coach • Unlimited 1v1 Wheel • Gold Crown • Priority Support',
          popular: true
        }
      ]
    : [
        {
          id: 'monthly',
          name: 'Aylık VIP',
          price: '₺70',
          period: '/ay',
          highlight: 'Reklamsız • Alt+B Overlay • Standart AI Analiz & Lineup',
          popular: false
        },
        {
          id: 'annual',
          name: 'Yıllık Pro',
          price: '₺290',
          period: '/yıl',
          save: '%65 Tasarruf',
          highlight: 'Sesli Derin AI Koç • Sınırsız 1v1 Çarkı • Altın Taç • VIP+ Discord',
          popular: true
        }
      ];

  const handleGoogleSignIn = async (e) => {
    e?.preventDefault?.();
    const clean = googleEmail.trim().toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setStatus({
        type: 'error',
        message: isEn
          ? 'Please enter a valid Google email address to continue (required for Free & VIP).'
          : 'Ücretsiz veya VIP üyeliği hesabınıza tanımlamak için geçerli Google e-posta adresinizi girin (zorunlu).'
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
            : (isEn ? `Signed in as ${clean} (Free Account).` : `${clean} Google hesabıyla Ücretsiz Üyelik başlatıldı!`)
        });
        setTimeout(() => {
          onActivate?.(res.license);
          if (!res.license.isPro) onSkipToFree?.(res.license);
        }, 500);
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
        type: 'error',
        message: isEn
          ? 'First enter your Google email below so your subscription attaches directly to your account.'
          : 'Önce aşağıdaki kutuya Google hesabını yaz; satın alacağın üyelik kodsuz şekilde direkt o hesaba tanımlansın.'
      });
      return;
    }
    const targetUrl = resolveCheckoutUrl(plan.id, lang, clean);
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
    setStatus({
      type: 'info',
      message: isEn
        ? `${plan.name} (${plan.price}) Shopier card checkout opened for ${clean}. Once paid, VIP activates automatically!`
        : `${plan.name} (${plan.price}) ödeme ekranı ${clean} için açıldı. Ödeme bitince kod girmeden hesabın VIP olacak!`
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
      <div className="relative w-full max-w-xl rounded-3xl bg-[#0d121c] border border-white/10 p-6 sm:p-8 shadow-2xl space-y-5 animate-fade-in">
        {isModal && onClose && !requireEmail && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border border-yellow-500/30 text-yellow-400 text-xs font-bold mb-1">
            <Crown className="w-3.5 h-3.5" />
            <span>{isEn ? 'WINGMAN.GG GOOGLE ACCOUNT' : 'WINGMAN.GG GOOGLE HESABI'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-wide font-['Teko']">
            {isEn
              ? 'SIGN IN WITH GOOGLE — FREE OR GO VIP'
              : 'GOOGLE HESABINLA GİRİŞ YAP • ÜCRETSİZ BAŞLA VEYA VIP OL'}
          </h1>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            {isEn
              ? 'No motherboard locks, no license keys. Your Free or Monthly/Annual VIP lives safely on your Google account across all PCs.'
              : 'Anakart/cihaz kilidi ve VIP kodu yok! Ücretsiz ya da Aylık/Yıllık üyeliğin doğrudan Google hesabına tanımlanır; istediğin bilgisayardan hesabınla gir.'}
          </p>
        </div>

        {/* Google Email Sign-In Form (Required even for Free Tier) */}
        <form onSubmit={handleGoogleSignIn} className="space-y-3">
          <div className="p-3 rounded-xl bg-cyan-500/5 border border-cyan-500/20 flex items-start gap-2.5 text-[11px] text-cyan-200/90 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-cyan-300">
                {isEn ? 'Google Account Required (Free & VIP):' : 'Google E-postası Zorunlu (Ücretsiz & VIP):'}
              </strong>{' '}
              {isEn
                ? 'Enter your Google email to unlock the Free tier or sync your Monthly/Annual subscription automatically.'
                : 'Ücretsiz hesabı kullanmak veya satın aldığın Aylık/Yıllık VIP üyeliği otomatik açmak için Google e-postanı yaz.'}
            </div>
          </div>

          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-400" />
            <input
              type="email"
              required
              autoFocus
              value={googleEmail}
              onChange={(e) => setGoogleEmail(e.target.value)}
              placeholder={
                isEn
                  ? 'Enter your Google Account (e.g. name@gmail.com)...'
                  : 'Google Hesabınız (Zorunlu — örn: adiniz@gmail.com)...'
              }
              className="w-full bg-black/60 border border-cyan-500/40 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition"
            />
          </div>

          {status.type && (
            <div
              className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 ${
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
            className="w-full py-3 px-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-xs rounded-xl transition shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>
              {isEn ? 'Sign In With Google (Start Free / Restore VIP)' : 'Google Hesabımla Giriş Yap (Ücretsiz Başla / VIP Aç)'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* Only 2 Paid Tiers: Monthly & Annual */}
        <div className="pt-2 border-t border-white/10 space-y-2.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center">
            {isEn ? 'Or Upgrade Directly to VIP (No License Keys Needed)' : 'Veya Doğrudan Google Hesabına VIP Al (Kodsuz Anında Aktivasyon)'}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {paidPlans.map((pl) => (
              <button
                key={pl.id}
                type="button"
                onClick={() => handleQuickPlan(pl)}
                className={`p-3.5 rounded-2xl border text-left transition cursor-pointer relative ${
                  pl.popular
                    ? 'bg-yellow-500/10 border-yellow-500/60 hover:bg-yellow-500/15 shadow-[0_0_20px_rgba(234,179,8,0.18)]'
                    : 'bg-black/45 border-white/10 hover:border-white/30'
                }`}
              >
                {pl.save && (
                  <span className="absolute -top-2.5 right-3 text-[9px] px-2 py-0.5 rounded-full bg-red-600 text-white font-black">
                    {pl.save}
                  </span>
                )}
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-black text-white">{pl.name}</span>
                  <span className="text-lg font-black text-amber-400">
                    {pl.price}
                    <span className="text-[10px] font-normal text-slate-400">{pl.period}</span>
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1 leading-snug">{pl.highlight}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
