import React, { useState } from 'react';
import {
  Check,
  Crown,
  Sparkles,
  ShieldCheck,
  Zap,
  Key,
  CreditCard,
  Lock,
  ArrowRight,
  Gift,
  Flame,
  Bot,
  Compass,
  Crosshair,
  Radar,
  Building2,
  Wallet,
  X,
  Globe,
  Info,
  PackageCheck,
  RefreshCw,
  Copy
} from 'lucide-react';
import {
  loginWithGoogleEmail,
  signOutGoogleAccount,
  syncVipOrdersOnline,
  redeemKeyForGoogleAccount,
  getSavedGoogleEmail,
  getReferralState,
  redeemFriendReferralCode
} from '../services/licenseService';
import { pushUserNotification } from '../services/notificationService';
import {
  PROFILE_FRAMES,
  getActiveProfileFrame,
  isFrameUnlocked,
  saveProfileFrame
} from '../services/frameService';
import { isAnnualProLicense, getAnnualGiftCode } from '../services/proLabService';
import { APP_CONFIG, resolveCheckoutUrl } from '../config';

export default function PremiumView({ license, onActivatePro, onOpenKeyGen, lang = 'tr' }) {
  const isEn = lang === 'en';
  const [subTab, setSubTab] = useState('membership');
  const [googleEmail, setGoogleEmail] = useState(() => getSavedGoogleEmail());
  const [statusMsg, setStatusMsg] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState('monthly');
  const [isProcessing, setIsProcessing] = useState(false);
  const [referral, setReferral] = useState(() => getReferralState());
  const [friendCodeInput, setFriendCodeInput] = useState('');
  const [refMsg, setRefMsg] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [checkoutMethod, setCheckoutMethod] = useState('shopier');
  const [paytrIframeUrl, setPaytrIframeUrl] = useState('');
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [myOrders, setMyOrders] = useState([]);
  const [isSyncingOrders, setIsSyncingOrders] = useState(false);
  const [awaitingPaymentSync, setAwaitingPaymentSync] = useState(false);
  const [copiedOrderKey, setCopiedOrderKey] = useState('');
  const [showCodeRedeem, setShowCodeRedeem] = useState(false);
  const [redeemCodeInput, setRedeemCodeInput] = useState('');
  const [redeemBusy, setRedeemBusy] = useState(false);
  const [redeemMsg, setRedeemMsg] = useState(null);
  const [promoInput, setPromoInput] = useState('');
  const [promoBusy, setPromoBusy] = useState(false);
  const [promoMsg, setPromoMsg] = useState(null);
  const [activeFrameId, setActiveFrameId] = useState(() => getActiveProfileFrame(license).id);
  const [previewFrameId, setPreviewFrameId] = useState(() => getActiveProfileFrame(license).id);
  const [frameToast, setFrameToast] = useState('');
  const [copiedGift, setCopiedGift] = useState(false);
  const isAnnualPro = isAnnualProLicense(license);
  const annualGiftCode = React.useMemo(() => getAnnualGiftCode(), []);
  const comparisonRef = React.useRef(null);

  const handleRedeemPromoCode = async (e) => {
    e.preventDefault();
    setPromoMsg(null);
    const cleanEmail = (googleEmail || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setPromoMsg({ type: 'error', text: 'Önce yukarıya Google e-posta adresini gir!' });
      return;
    }
    if (!promoInput.trim()) return;
    setPromoBusy(true);
    try {
      const base = (APP_CONFIG.BACKEND_URL || '').replace(/\/+$/, '');
      const res = await fetch(`${base}/api/license`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'redeem-promo', code: promoInput.trim(), googleEmail: cleanEmail })
      });
      const data = await res.json();
      if (res.ok && data.ok && data.license) {
        onActivatePro(data.license);
        setPromoInput('');
        setPromoMsg({ type: 'success', text: data.message || 'Promo kodu aktif edildi!' });
      } else {
        setPromoMsg({ type: 'error', text: data.error || 'Promo kodu geçersiz.' });
      }
    } catch {
      setPromoMsg({ type: 'error', text: 'Sunucuya bağlanılamadı.' });
    } finally {
      setPromoBusy(false);
    }
  };

  const handleRedeemItemSatisCode = async (e) => {
    e.preventDefault();
    setRedeemMsg(null);
    setRedeemBusy(true);
    try {
      const res = await redeemKeyForGoogleAccount(redeemCodeInput, googleEmail);
      if (res.ok && res.license) {
        onActivatePro(res.license);
        if (res.orders) setMyOrders(res.orders);
        setRedeemCodeInput('');
        setRedeemMsg({ type: 'success', text: res.message || 'VIP Google hesabına tanımlandı!' });
        pushUserNotification({
          title: `👑 ${res.license.tier} Aktif`,
          desc: `${googleEmail} hesabına İtemSatış aktivasyon kodu ile tanımlandı.`
        });
      } else {
        setRedeemMsg({ type: 'error', text: res.error || 'Kod doğrulanamadı.' });
      }
    } finally {
      setRedeemBusy(false);
    }
  };

  const runOrderSync = React.useCallback(async (emailOverride = googleEmail, silent = false) => {
    if (!silent) setIsSyncingOrders(true);
    try {
      const res = await syncVipOrdersOnline(emailOverride);
      if (res.orders) setMyOrders(res.orders);
      if (res.activeLicense?.valid) {
        setAwaitingPaymentSync(false);
        if (!license?.isPro || license?.tier !== res.activeLicense.tier) {
          onActivatePro(res.activeLicense);
        }
        if (!silent) {
          setStatusMsg({
            type: 'success',
            text: isEn
              ? `Found & synced your ${res.activeLicense.tier} on ${emailOverride || googleEmail}!`
              : `${res.activeLicense.tier} aboneliğin (${emailOverride || googleEmail}) otomatik aktif edildi!`
          });
        }
        return true;
      } else if (!silent) {
        setStatusMsg({
          type: 'info',
          text: isEn
            ? 'This Google account is currently on the Free tier.'
            : 'Bu Google hesabında aktif VIP aboneliği görünmüyor (Ücretsiz Üyelik aktif).'
        });
      }
    } finally {
      if (!silent) setIsSyncingOrders(false);
    }
    return false;
  }, [googleEmail, isEn, license?.isPro, license?.tier, onActivatePro]);

  React.useEffect(() => {
    if (googleEmail) runOrderSync(googleEmail, true);
  }, []);

  React.useEffect(() => {
    if (!awaitingPaymentSync) return;
    let attempts = 0;
    const timer = setInterval(async () => {
      attempts += 1;
      const found = await runOrderSync(googleEmail, true);
      if (found || attempts >= 45) {
        setAwaitingPaymentSync(false);
      }
    }, 4000);
    return () => clearInterval(timer);
  }, [awaitingPaymentSync, googleEmail, runOrderSync]);

  React.useEffect(() => {
    try {
      const emailParam = new URLSearchParams(window.location.search).get('email');
      if (emailParam && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailParam.trim())) {
        const clean = emailParam.trim().toLowerCase();
        setGoogleEmail(clean);
        runOrderSync(clean, false);
      }
    } catch (_) {}
  }, []);

  const handleOpenComparison = (e) => {
    e?.stopPropagation?.();
    setShowComparison(true);
    setTimeout(() => {
      comparisonRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleCopyReferral = () => {
    const shareText = isEn
      ? `Join WINGMAN.GG and get +7 Days Free VIP instantly with my referral code: ${referral.myCode}`
      : `WINGMAN.GG'ye katıl, benim davet kodumla (${referral.myCode}) anında +7 Gün Ücretsiz VIP kazan!`;
    navigator.clipboard.writeText(shareText);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  const handleRedeemReferral = (e) => {
    e.preventDefault();
    const res = redeemFriendReferralCode(friendCodeInput);
    if (res.ok) {
      setReferral(res.state);
      setFriendCodeInput('');
      setRefMsg({
        type: 'success',
        text: isEn ? 'Referral accepted! +7 Days Free VIP activated on your device.' : res.message
      });
      pushUserNotification({
        title: isEn ? '🎁 +7 Days Free VIP Unlocked!' : '🎁 +7 Gün Ücretsiz VIP Kazandın!',
        desc: isEn
          ? 'Your friend referral code was verified and +7 days of VIP access has been activated.'
          : 'Arkadaş davet kodu onaylandı ve hesabına 7 günlük VIP erişim tanımlandı.'
      });
      setTimeout(() => onActivatePro(res.license), 700);
    } else {
      setRefMsg({ type: 'error', text: res.error });
    }
  };

  const isPro = license?.isPro;

  const plans = isEn
    ? [
        {
          id: 'monthly',
          name: 'MONTHLY VIP',
          label: '30 Days Full VIP Access',
          price: '$4.99',
          period: '/mo',
          usdPrice: 'Global USD',
          saveBadge: null,
          popular: false,
          features: [
            '100% Ad-Free Experience (No Ads)',
            'Live Voice AI Esports Coach (Gemini Voice) & Deep Match Analysis',
            'Alt+B In-Game Overlay & Live Match Radar',
            'Pro Lineup Vault & Visual Smoke Guide',
            'Unlimited 1v1 World/TR Stat Wheel & Challenges',
            'VIP Profile Badge (Google Account Linked)'
          ]
        },
        {
          id: 'annual',
          name: 'ANNUAL PRO',
          label: 'Best Value (365 Days)',
          price: '$24.99',
          period: '/yr',
          usdPrice: '$2.08/mo',
          subText: 'Only $2.08/month • All VIP Features + Annual Bonus Perks',
          saveBadge: 'Save 58%',
          popular: true,
          featured: true,
          features: [
            'All Monthly VIP Features Included (Voice AI, Overlay, Unlimited 1v1)',
            '58% Cheaper Than Monthly ($2.08/mo)',
            'Exclusive Golden Crown Profile Frames & VIP+ Badge',
            'VIP+ Discord Role & Early Access to New Games',
            'Priority Support & Early Feature Drops'
          ]
        }
      ]
    : [
        {
          id: 'monthly',
          name: 'PREMIUM AYLIK',
          label: 'Aylık Tam VIP (30 Gün)',
          price: '₺70',
          period: '/ay',
          usdPrice: null,
          subText: 'Tüm ana VIP özellikler açık • Google hesabına tanımlanır',
          saveBadge: null,
          popular: false,
          features: [
            'Tamamen Reklamsız Deneyim (No Ads)',
            'Canlı Sesli AI Espor Koçu (Gemini Voice) & Detaylı Maç Analizi',
            'Alt+B Oyun İçi Overlay & Canlı Lobi Radarı',
            'Pro Lineup Arşivi & Görsel Smoke Rehberi',
            'Sınırsız 1v1 Dünya / TR Eşleşme Çarkı',
            'VIP Profil Rozeti (Anakart değil, Google Hesabı)'
          ]
        },
        {
          id: 'annual',
          name: 'PREMIUM YILLIK',
          label: 'Yıllık Pro (365 Gün)',
          price: '₺290',
          period: '/yıl',
          usdPrice: null,
          subText: 'Aylık sadece ₺24 (%65 daha ucuz) + Yıllık Özel Rozetler',
          saveBadge: '%65 Tasarruf',
          popular: true,
          featured: true,
          features: [
            'Aylık VIP’teki Tüm Özellikler Dahil (Sesli AI Koç, Overlay, Sınırsız 1v1)',
            'Aylığa Göre %65 Fiyat Avantajı (₺24/ay)',
            'Özel Altın Taç Profil Çerçeveleri & VIP+ Rozet',
            'Özel VIP+ Discord Rolü & Yeni Oyunlara Erken Erişim',
            'Öncelikli Geliştirici Desteği'
          ]
        }
      ];

  const handleGoogleAccountLogin = async (e) => {
    e?.preventDefault();
    const trimmedEmail = googleEmail.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatusMsg({
        type: 'error',
        text: isEn
          ? 'Please enter a valid Google email address (e.g. name@gmail.com).'
          : 'Lütfen geçerli bir Google e-posta adresi girin (örn: adiniz@gmail.com).'
      });
      return;
    }
    setIsProcessing(true);
    setStatusMsg({
      type: 'info',
      text: isEn ? 'Syncing Google account & subscription...' : 'Google hesabı ve abonelik kontrol ediliyor...'
    });
    try {
      const res = await loginWithGoogleEmail(trimmedEmail);
      if (res.ok && res.license) {
        if (res.orders) setMyOrders(res.orders);
        onActivatePro(res.license);
        setStatusMsg({
          type: 'success',
          text: res.license.isPro
            ? (isEn ? `${res.license.tier} is active on ${trimmedEmail}!` : `Tebrikler! ${res.license.tier} (${trimmedEmail}) hesabında aktif!`)
            : (isEn ? `Signed in as ${trimmedEmail} (Free Account).` : `${trimmedEmail} Google hesabınla Ücretsiz Üyelik girişi yapıldı.`)
        });
      } else {
        setStatusMsg({ type: 'error', text: res.error || (isEn ? 'Could not verify account.' : 'Hesap doğrulanamadı.') });
      }
    } catch {
      setStatusMsg({ type: 'error', text: isEn ? 'Could not reach server. Please try again.' : 'Sunucuya bağlanılamadı. Lütfen tekrar deneyin.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleOpenCheckoutModal = (plan) => {
    setSelectedPlan(plan.id);
    setCheckoutPlan(plan);
    setCheckoutMethod('shopier');
    setPaytrIframeUrl('');
    setCheckoutError('');
  };

  const handleCompleteCheckout = async () => {
    if (!checkoutPlan) return;
    setCheckoutError('');

    if (checkoutMethod === 'itemsatis') {
      const isAnnualPlan = String(checkoutPlan.id || '').toLowerCase().includes('annual');
      const targetItemsatisUrl = isAnnualPlan
        ? APP_CONFIG.ITEMSATS_PLAN_URLS?.annual || APP_CONFIG.ITEMSATS_URL
        : APP_CONFIG.ITEMSATS_PLAN_URLS?.monthly || APP_CONFIG.ITEMSATS_URL;
      if (targetItemsatisUrl) {
        window.open(targetItemsatisUrl, '_blank', 'noopener,noreferrer');
        setShowCodeRedeem(true);
        setStatusMsg({
          type: 'info',
          text: isEn
            ? `${checkoutPlan.name} ItemSatis listing opened! After buying, paste your delivered WGM-... code into "Have an ItemSatis code?" below.`
            : `${checkoutPlan.name} İtemSatış ilanı açıldı! Satın aldıktan sonra teslim edilen WGM-... kodunu aşağıdaki "İtemSatış Aktivasyon Kodun mu Var?" kutusuna yapıştır.`
        });
        setCheckoutPlan(null);
      } else {
        setCheckoutError(
          isEn
            ? 'ItemSatis link is not set yet. Please use Shopier Card Checkout above.'
            : 'İtemSatış mağaza linki henüz bağlanmadı. Üstteki Shopier Kart seçeneği ile anında alabilirsiniz.'
        );
      }
      return;
    }

    const cleanEmail = (googleEmail || '').trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setCheckoutError(
        isEn
          ? 'Please enter your Google email above — VIP activates directly on this account (no keys needed).'
          : 'Lütfen yukarıya Google e-postanızı girin — VIP üyelik kod gerektirmeden direkt bu hesaba tanımlanır.'
      );
      return;
    }

    if (checkoutMethod === 'shopier') {
      const targetUrl = resolveCheckoutUrl(checkoutPlan.id, lang, cleanEmail);
      const fallbackStoreUrl = APP_CONFIG.SHOPIER_URL || 'https://www.shopier.com/wingmangg';

      // Direct external product link (no /api/shopier-checkout intermediate route)
      if (!targetUrl.includes('/api/shopier-checkout')) {
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      } else {
        // Synchronously open popup tab on user click so browser popup blockers never block it,
        // and show a clean dark connecting screen instead of a blank page.
        const payWin = window.open('', 'wingman_shopier_checkout');
        if (payWin) {
          try {
            payWin.document.open();
            payWin.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Shopier Güvenli Ödeme • WINGMAN.GG</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#090B0E;color:#f8fafc;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}.box{text-align:center;padding:28px 24px;border-radius:8px;background:#151921;border:1px solid rgba(255,255,255,0.08);max-width:360px}.spin{width:28px;height:28px;border:3px solid rgba(255,70,85,0.2);border-top-color:#E63946;border-radius:50%;animation:s .8s linear infinite;margin:0 auto 14px}@keyframes s{to{transform:rotate(360deg)}}</style></head><body><div class="box"><div class="spin"></div><div style="font-weight:700;font-size:15px">${isEn ? 'Connecting to Shopier Checkout...' : 'Shopier Güvenli Ödemeye Bağlanılıyor...'}</div><div style="font-size:12px;color:#94a3b8;margin-top:6px">${isEn ? 'Please wait, redirecting...' : 'Lütfen bekleyin, yönlendiriliyorsunuz...'}</div></div></body></html>`);
            payWin.document.close();
          } catch (_) {}
        }

        setCheckoutBusy(true);
        try {
          const jsonUrl = `${targetUrl}${targetUrl.includes('?') ? '&' : '?'}format=json`;
          const resp = await fetch(jsonUrl, { cache: 'no-store' });
          const ctype = resp.headers.get('content-type') || '';
          const data = ctype.includes('application/json') ? await resp.json().catch(() => null) : null;

          if (data?.ok && data.mode === 'post_form' && data.action && data.fields) {
            if (payWin) {
              const doc = payWin.document;
              const form = doc.createElement('form');
              form.method = 'POST';
              form.action = data.action;
              Object.entries(data.fields).forEach(([k, v]) => {
                const input = doc.createElement('input');
                input.type = 'hidden';
                input.name = k;
                input.value = String(v);
                form.appendChild(input);
              });
              doc.body.appendChild(form);
              form.submit();
            } else {
              window.open(targetUrl, '_blank', 'noopener,noreferrer');
            }
          } else if (data?.ok && data.url) {
            if (payWin) payWin.location.replace(data.url);
            else window.open(data.url, '_blank', 'noopener,noreferrer');
          } else {
            if (payWin) payWin.location.replace(fallbackStoreUrl);
            else window.open(fallbackStoreUrl, '_blank', 'noopener,noreferrer');
          }
        } catch {
          if (payWin) payWin.location.replace(fallbackStoreUrl);
          else window.open(fallbackStoreUrl, '_blank', 'noopener,noreferrer');
        } finally {
          setCheckoutBusy(false);
        }
      }

      setAwaitingPaymentSync(true);
      setStatusMsg({
        type: 'info',
        text: isEn
          ? `${checkoutPlan.name} (${checkoutPlan.price}) card checkout opened for ${cleanEmail}. VIP activates automatically once paid!`
          : `${checkoutPlan.name} (${checkoutPlan.price}) ödeme adımı ${cleanEmail} için açıldı. Ödeme bitince kod girmeden hesabın VIP olur!`
      });
      setCheckoutPlan(null);
      return;
    }

    if (checkoutMethod === 'paytr_card' || checkoutMethod === 'paytr_eft') {
      const emailToUse = cleanEmail;
      setCheckoutBusy(true);
      try {
        const resp = await fetch(`${APP_CONFIG.BACKEND_URL}/api/paytr-token`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ planId: checkoutPlan.id, email: emailToUse })
        });
        const data = await resp.json().catch(() => ({}));
        if (data?.ok && data?.iframeUrl) {
          setPaytrIframeUrl(data.iframeUrl);
        } else {
          setCheckoutError(
            data?.message ||
              data?.error ||
              (isEn
                ? 'PayTR is currently on standby. Please use Shopier Card Checkout above.'
                : 'PayTR şu an hazırlık aşamasında. Üstteki Shopier Kart seçeneğiyle anında ödeme yapabilirsiniz.')
          );
        }
      } catch {
        setCheckoutError(
          isEn ? 'Could not connect to payment server.' : 'Ödeme sunucusuna bağlanılamadı.'
        );
      } finally {
        setCheckoutBusy(false);
      }
      return;
    }
  };

  return (
    <div className="relative min-h-full font-sans select-none pb-10">
      <div className="relative z-10 max-w-5xl mx-auto space-y-6">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-6 border-b border-white/[0.07] pb-2.5">
          <button
            onClick={() => setSubTab('membership')}
            className={`text-xs font-bold tracking-wide transition pb-1.5 relative cursor-pointer ${
              subTab === 'membership'
                ? 'text-white border-b-2 border-[#E63946]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {isEn ? 'Membership' : 'Üyelik Paketleri'}
          </button>
          <button
            onClick={() => setSubTab('frameshop')}
            className={`text-xs font-bold tracking-wide transition pb-1.5 relative cursor-pointer ${
              subTab === 'frameshop'
                ? 'text-white border-b-2 border-[#E63946]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {isEn ? 'Frames & Badges' : 'Profil Çerçeveleri'}
          </button>
        </div>

        {/* Clean Authoritative Header */}
        {subTab === 'frameshop' ? (() => {
          const previewFrame = PROFILE_FRAMES.find((f) => f.id === previewFrameId) || PROFILE_FRAMES[0];
          const isPreviewUnlocked = isFrameUnlocked(previewFrame, license);
          const displayName = (license?.googleEmail || googleEmail || 'WingmanOyuncu').split('@')[0];

          const handleEquipFrame = (frame) => {
            setPreviewFrameId(frame.id);
            if (!isFrameUnlocked(frame, license)) return;
            saveProfileFrame(frame.id);
            setActiveFrameId(frame.id);
            setFrameToast(
              isEn
                ? `"${frame.nameEn}" frame equipped!`
                : `"${frame.name}" profil çerçevesi aktif edildi!`
            );
            setTimeout(() => setFrameToast(''), 2500);
          };

          return (
            <div className="space-y-6">
              <div className="space-y-1 pl-3 border-l-2 border-[#E5A93C]">
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {isEn ? 'Profile Frames & Badges Studio' : 'Özel Profil Çerçeveleri & Rozet Stüdyosu'}
                </h1>
                <p className="text-xs text-slate-400 max-w-2xl">
                  {isEn
                    ? 'Customize your WINGMAN.GG profile avatar and top-bar badge. Click any frame to preview it live.'
                    : 'WINGMAN.GG profil avatarını ve üst menü rozetini kişiselleştir. İstediğin çerçeveye tıklayıp anında önizle!'}
                </p>
              </div>

              {/* Live Avatar & Pill Preview Card */}
              <div className="p-5 rounded-xl bg-[#151921] border border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-5">
                <div className="flex items-center gap-4">
                  <div
                    className={`relative w-16 h-16 rounded-xl p-0.5 transition-all ${previewFrame.ringClass}`}
                    style={{ boxShadow: previewFrame.glowStyle }}
                  >
                    <img
                      src="./icon.png"
                      alt="Profile Preview"
                      className="w-full h-full rounded-[10px] object-cover bg-[#090B0E]"
                    />
                    {previewFrame.badge && (
                      <span
                        className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded text-[9px] font-black whitespace-nowrap bg-[#090B0E] border text-white"
                        style={{ borderColor: previewFrame.accentColor, color: previewFrame.accentColor }}
                      >
                        {previewFrame.badge}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-black text-white">{displayName}</span>
                      <span
                        className="text-[10px] px-2 py-0.5 rounded font-bold border"
                        style={{
                          borderColor: `${previewFrame.accentColor}55`,
                          color: previewFrame.accentColor,
                          backgroundColor: `${previewFrame.accentColor}15`
                        }}
                      >
                        {isEn ? previewFrame.tierLabelEn : previewFrame.tierLabel}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 font-semibold">
                      {isEn ? `Previewing: ${previewFrame.nameEn}` : `Önizlenen: ${previewFrame.name}`}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {isEn ? previewFrame.descEn : previewFrame.desc}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {isPreviewUnlocked ? (
                    <button
                      type="button"
                      onClick={() => handleEquipFrame(previewFrame)}
                      disabled={activeFrameId === previewFrame.id}
                      className={`px-4 py-2.5 rounded-md text-xs font-bold transition cursor-pointer ${
                        activeFrameId === previewFrame.id
                          ? 'bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/35 cursor-default'
                          : 'bg-[#E63946] hover:bg-[#CF2E3B] text-white'
                      }`}
                    >
                      {activeFrameId === previewFrame.id
                        ? isEn ? '✓ Equipped' : '✓ Şu An Kullanılıyor'
                        : isEn ? 'Equip Frame' : 'Çerçeveyi Kullan'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSubTab('membership');
                        setSelectedPlan(previewFrame.tier === 'annual' ? 'annual' : 'monthly');
                      }}
                      className="px-4 py-2.5 rounded-md bg-[#E5A93C] hover:bg-[#d4972a] text-black text-xs font-black flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Crown className="w-3.5 h-3.5" />
                      <span>
                        {previewFrame.tier === 'annual'
                          ? isEn ? 'Unlock with Annual Pro' : 'Yıllık Pro ile Aç'
                          : isEn ? 'Unlock with VIP' : 'VIP ile Aç'}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {frameToast && (
                <div className="p-3 rounded-lg bg-[#22C55E]/15 border border-[#22C55E]/35 text-[#22C55E] text-xs font-bold">
                  ✓ {frameToast}
                </div>
              )}

              {/* Frames Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {PROFILE_FRAMES.map((frame) => {
                  const unlocked = isFrameUnlocked(frame, license);
                  const isEquipped = activeFrameId === frame.id;
                  const isPreviewing = previewFrameId === frame.id;

                  return (
                    <div
                      key={frame.id}
                      onClick={() => setPreviewFrameId(frame.id)}
                      className={`p-4 rounded-xl border transition cursor-pointer flex flex-col justify-between gap-3 ${
                        isPreviewing
                          ? 'bg-[#1C212B] border-white/30'
                          : 'bg-[#151921] border-white/[0.07] hover:bg-[#1A1F29]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div
                          className={`relative w-12 h-12 rounded-lg p-0.5 ${frame.ringClass}`}
                          style={{ boxShadow: frame.glowStyle }}
                        >
                          <img
                            src="./icon.png"
                            alt={frame.name}
                            className="w-full h-full rounded-[6px] object-cover bg-[#090B0E]"
                          />
                        </div>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-bold border ${
                            frame.tier === 'annual'
                              ? 'bg-[#E5A93C]/15 text-[#E5A93C] border-[#E5A93C]/35'
                              : frame.tier === 'monthly'
                              ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35'
                              : 'bg-white/5 text-slate-300 border-white/10'
                          }`}
                        >
                          {isEn ? frame.tierLabelEn : frame.tierLabel}
                        </span>
                      </div>

                      <div>
                        <div className="text-xs font-black text-white flex items-center gap-1.5">
                          <span>{isEn ? frame.nameEn : frame.name}</span>
                          {frame.badge && <span className="text-[10px] opacity-90">{frame.badge}</span>}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                          {isEn ? frame.descEn : frame.desc}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-white/[0.06]">
                        {isEquipped ? (
                          <div className="w-full py-1.5 rounded text-center text-[11px] font-bold bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30">
                            ✓ {isEn ? 'Active' : 'Aktif'}
                          </div>
                        ) : unlocked ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEquipFrame(frame);
                            }}
                            className="w-full py-1.5 rounded text-[11px] font-bold bg-white/10 hover:bg-[#E63946] text-white transition cursor-pointer"
                          >
                            {isEn ? 'Equip' : 'Seç & Kullan'}
                          </button>
                        ) : (
                          <div className="w-full py-1.5 rounded text-center text-[11px] font-bold bg-white/[0.04] text-slate-400 flex items-center justify-center gap-1">
                            <Lock className="w-3 h-3" />
                            <span>{isEn ? 'Locked (Click to Preview)' : 'Kilitli (Önizle)'}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })() : (
        <>
        <div className="space-y-1 pl-3 border-l-2 border-white/25">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {isEn ? 'WINGMAN.GG Membership' : 'WINGMAN.GG Üyelik Planları'}
          </h1>
          <p className="text-xs text-slate-400 max-w-2xl">
            {isEn
              ? 'Ad-free stats, Alt+B live overlay, 1v1 stat matchmaking wheel, and AI coaching bound directly to your Google account.'
              : 'Reklamsız arayüz, Alt+B oyun içi overlay, 1v1 eşleşme çarkı ve sesli AI koç — doğrudan Google hesabınıza tanımlanır.'}
          </p>
        </div>

        {/* Active Status Badge if Already PRO */}
        {isPro && (
          <div className="p-4 rounded-lg bg-[#151921] border border-[#E5A93C]/40 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-[#E5A93C]/15 flex items-center justify-center border border-[#E5A93C]/35">
                <Crown className="w-5 h-5 text-[#E5A93C] stroke-[1.75]" />
              </div>
              <div>
                <p className="text-xs font-bold text-white flex items-center gap-2">
                  <span>{isEn ? 'Active Plan:' : 'Aktif Üyelik:'}</span>
                  <span className="text-[#E5A93C]">{license.tier}</span>
                </p>
                <p className="text-[11px] text-slate-400">
                  {isEn ? 'Google Account:' : 'Google Hesabı:'}{' '}
                  <span className="font-semibold text-white">{license.googleEmail || googleEmail || '—'}</span> • {isEn ? 'Valid Until:' : 'Geçerlilik:'}{' '}
                  <span className="text-[#22C55E] font-semibold tabular-nums">{license.expires || (license.expiresAt ? new Date(license.expiresAt).toLocaleDateString('tr-TR') : 'Aktif')}</span>
                </p>
              </div>
            </div>
            <span className="text-[11px] px-2.5 py-1 rounded bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30 font-bold">
              {isEn ? 'Active' : 'Aktif'}
            </span>
          </div>
        )}

        {/* 2 Focused Matte Pricing Cards (Aylık & Yıllık) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
          {plans.map((p) => {
            const isFeatured = p.featured;
            const isSelected = selectedPlan === p.id;

            return (
              <div
                key={p.id}
                onClick={() => setSelectedPlan(p.id)}
                className={`relative rounded-lg p-5 flex flex-col justify-between transition cursor-pointer border ${
                  isSelected
                    ? 'bg-[#1C212B] border-[#E63946]'
                    : isFeatured
                    ? 'bg-[#151921] border-[#E5A93C]/50 hover:bg-[#1C212B]'
                    : 'bg-[#151921] border-white/[0.07] hover:bg-[#1C212B]'
                }`}
              >
                {p.saveBadge && (
                  <div className="absolute -top-2.5 right-4 px-2 py-0.5 rounded bg-[#E5A93C] text-black text-[10px] font-bold uppercase tracking-wider">
                    {p.saveBadge}
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-white">
                      {p.name}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {p.label}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-1 mb-1 tabular-nums">
                    <span className="text-3xl font-black text-white">{p.price}</span>
                    <span className="text-xs font-semibold text-slate-400">{p.period}</span>
                    {p.usdPrice && (
                      <span className="text-[11px] text-slate-500 font-mono ml-auto">({p.usdPrice})</span>
                    )}
                  </div>

                  {p.subText && (
                    <p className="text-[11px] text-slate-400 font-medium mb-3">
                      {p.subText}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenCheckoutModal(p);
                    }}
                    className={`w-full py-2.5 px-4 rounded-md font-bold text-xs transition my-3 flex items-center justify-center gap-2 cursor-pointer ${
                      isFeatured
                        ? 'bg-[#E5A93C] hover:bg-[#d4972a] text-black'
                        : 'bg-[#E63946] hover:bg-[#CF2E3B] text-white'
                    }`}
                  >
                    <Crown className="w-3.5 h-3.5 stroke-[1.75]" />
                    <span>{isEn ? 'Select Plan' : 'Ödeme Adımına Geç'}</span>
                  </button>

                  <div className="space-y-2 pt-2.5 border-t border-white/[0.06]">
                    {p.features.map((feat, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                        <Check className="w-3.5 h-3.5 text-[#22C55E] flex-shrink-0 mt-0.5 stroke-[2]" />
                        <span className="leading-snug">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 mt-4 text-[11px] text-slate-400 flex items-center justify-between border-t border-white/[0.06]">
                  <button
                    type="button"
                    onClick={handleOpenComparison}
                    className="hover:text-white text-slate-300 font-semibold transition cursor-pointer"
                  >
                    {isEn ? 'Compare Plans ↓' : 'Özellik Karşılaştırması ↓'}
                  </button>
                  <span className="text-[#22C55E] font-medium">{isEn ? 'Instant Google Sync' : 'Otomatik Aktivasyon'}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Side-by-Side Plan Comparison Matrix */}
        <div ref={comparisonRef} className="space-y-3">
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setShowComparison((v) => !v)}
              className="px-4 py-2 rounded-md bg-[#151921] hover:bg-[#1C212B] border border-white/[0.08] text-xs font-bold text-slate-200 flex items-center gap-2 transition cursor-pointer"
            >
              <span>
                {showComparison
                  ? isEn
                    ? 'Hide Comparison ▲'
                    : 'Karşılaştırmayı Gizle ▲'
                  : isEn
                  ? 'Compare Free vs Monthly vs Annual ▼'
                  : 'Ücretsiz / Aylık / Yıllık Karşılaştırması ▼'}
              </span>
            </button>
          </div>

          {showComparison && (() => {
            const cols = isEn
              ? [
                  { id: 'free', label: 'Free (Google)', sub: '$0' },
                  { id: 'monthly', label: 'Monthly VIP', sub: '$4.99/mo' },
                  { id: 'annual', label: 'Annual Pro', sub: '$24.99/yr', highlight: true }
                ]
              : [
                  { id: 'free', label: 'Ücretsiz (Google)', sub: '₺0' },
                  { id: 'monthly', label: 'Aylık VIP', sub: '₺70/ay' },
                  { id: 'annual', label: 'Yıllık Pro', sub: '₺290/yıl', highlight: true }
                ];

            const rows = isEn
              ? [
                  { feature: 'Google Account Sign-In (No Motherboard Lock)', values: [true, true, true] },
                  { feature: 'Valorant 100+ Matches & LoL Live Tracker', values: [true, true, true] },
                  { feature: '100% Ad-Free Experience (No Ads)', values: [false, true, true] },
                  { feature: 'Alt+B In-Game Overlay & Live Map Radar', values: [false, true, true] },
                  { feature: 'Pro Lineup Vault & Visual Smoke Guide', values: [false, true, true] },
                  { feature: 'AI Post-Match Tactical Report', values: [false, true, true] },
                  { feature: 'Live Voice AI Esports Coach (Gemini Voice)', values: [false, true, true] },
                  { feature: '1v1 World / TR Stat Roulette Wheel', values: [false, 'Unlimited', 'Unlimited'] },
                  { feature: 'Custom Profile Borders & Badges', values: [false, 'VIP Badge', 'Golden Crown'] },
                  { feature: 'VIP+ Discord Role & Early Game Access', values: [false, false, true] },
                  { feature: 'Priority Developer Support', values: [false, true, true] }
                ]
              : [
                  { feature: 'Google Hesabı ile Kullanım (Anakart Kilidi Yok)', values: [true, true, true] },
                  { feature: 'Valorant 100+ Maç & LoL Canlı İstatistik', values: [true, true, true] },
                  { feature: 'Tamamen Reklamsız Deneyim (No Ads)', values: [false, true, true] },
                  { feature: 'Alt+B Oyun İçi Overlay & Canlı Harita Radarı', values: [false, true, true] },
                  { feature: 'Pro Lineup Arşivi & Görsel Smoke Rehberi', values: [false, true, true] },
                  { feature: 'AI Detaylı Maç Analizi & Koçluk Raporu', values: [false, true, true] },
                  { feature: 'Canlı Sesli AI Espor Koçu & Roast Spikeri', values: [false, '3 Standart Mod', '6 Mod (+Sert Koç, Gece, Sensei)'] },
                  { feature: 'Paylaşılabilir HD Espor Kartı (PNG İndir)', values: ['Standart', 'Standart', 'Filigransız HD + 3 Özel Tema'] },
                  { feature: 'Özel Uygulama Temaları (OLED / Tokyo / Radiant)', values: ['3 Standart', '3 Standart', 'Tüm 6 Pro Tema'] },
                  { feature: 'Çoklu Riot Hesabı & Arkadaş Takip Slotu', values: ['1 Hesap', '2 Hesap', 'Sınırsız'] },
                  { feature: 'Pro DNA, Draft Sihirbazı & Tilt Kalkanı', values: [true, true, true] },
                  { feature: '5 Kategorili Detaylı Sezon Karnesi (S+ / A / B + PNG)', values: [false, 'Tam Detaylı Karne', 'Tam Karne + Altın/Radiant Tema'] },
                  { feature: 'Özel Turnuva Ağacı (Bracket + Şampiyon PNG)', values: [false, '4 Takımlık', '4 / 8 / 16 Takım + Kupa PNG'] },
                  { feature: 'eDPI Dönüştürücü & Pro Setup Kartı (PNG)', values: ['Dönüştürücü', 'Tam Erişim', 'Tam Erişim + HD Setup PNG'] },
                  { feature: 'Strat Roulette, IGL Ekonomi & Odak Ses Stüdyosu', values: ['Temel', 'Tam Erişim', 'Tam Erişim + Özel Taktikler'] },
                  { feature: '2. Ekran Canlı Zamanlayıcı (Spike + Ejder/Baron/Flash)', values: ['Görsel Sayaç', 'Türkçe Sesli Geri Sayım', '3 Kişilikli Gelişmiş Sesli IGL + Özel Sayaç'] },
                  { feature: 'Rank Hedef Hesaplayıcı & Duo / Takım İlanı Kartı (PNG)', values: ['Standart', 'Tam Erişim', 'Tam Erişim + Altın/Neon Temalar'] },
                  { feature: 'VOD & Klip Hata Defteri (Zaman Damgalı)', values: ['3 Kayıt', '10 Kayıt', 'Sınırsız + .txt Dışa Aktarma'] },
                  { feature: 'Maç Sonu Hata Sayacı (Kuru Peek / Tilt Teşhisi)', values: ['Temel', 'Tam Erişim', 'Sınırsız + Rank Reçetesi'] },
                  { feature: 'Ajan/Şampiyon Havuzu & Yayıncı Chat Komutları', values: ['Temel', '4 Chat Komutu', 'Tüm 8+ Komut + Havuz PNG'] },
                  { feature: 'FPS + Ping Optimizasyon & Pro Grafik Ayarları', values: ['Kontrol Listesi', 'Kontrol Listesi', 'Tam Liste + Pro Ayarları'] },
                  { feature: '5sn Counter Rehberi & Hall of Fame Kupa Dolabı', values: ['Temel', 'Tam Erişim', 'Altın Kupa Teması + Poster PNG'] },
                  { feature: '10 Kişilik Dengeli 5v5 Özel Lig Kurucu', values: [false, true, true] },
                  { feature: '1v1 Dünya / TR İstatistik Eşleşme Çarkı', values: [false, 'Sınırsız', 'Sınırsız'] },
                  { feature: 'Özel Profil Çerçeveleri & VIP Rozet Stüdyosu', values: ['2 Ücretsiz', '5 VIP Çerçeve', 'Tüm 8 Çerçeve + Altın Taç'] },
                  { feature: 'Arkadaşına +7 Gün VIP Hediye Bileti', values: [false, false, '1 Adet Hediye 🎁'] },
                  { feature: 'Özel VIP+ Discord Rolü & Yeni Oyun Erken Erişimi', values: [false, false, true] },
                  { feature: 'Öncelikli Geliştirici Desteği', values: [false, true, true] }
                ];

            const renderCell = (val, highlight) => {
              if (val === true) {
                return <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-black">✓</span>;
              }
              if (val === false) {
                return <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white/[0.04] text-slate-600 font-bold">✕</span>;
              }
              return (
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-black whitespace-nowrap ${
                  highlight ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30' : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                }`}>
                  {val}
                </span>
              );
            };

            return (
              <div className="rounded-lg bg-[#151921] border border-white/[0.08] overflow-hidden">
                <div className="px-4 py-3 bg-[#101318] border-b border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                      {isEn ? 'VIP Plans Comparison' : 'Üyelik Karşılaştırması'}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {isEn
                        ? 'See exact features included in each tier before purchasing.'
                        : 'Hangi pakette hangi özelliklerin açık olduğunu tek bakışta karşılaştırın.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowComparison(false)}
                    className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300"
                  >
                    {isEn ? 'Close ▲' : 'Kapat ▲'}
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-white/10 bg-black/40">
                        <th className="py-3 px-4 font-extrabold text-slate-300 min-w-[230px]">
                          {isEn ? 'Feature / Perk' : 'Özellik / Avantaj'}
                        </th>
                        {cols.map((c) => (
                          <th
                            key={c.id}
                            className={`py-3 px-3 text-center whitespace-nowrap ${
                              c.highlight ? 'bg-yellow-500/10 text-yellow-300 border-x border-yellow-500/20' : 'text-white'
                            }`}
                          >
                            <div className="font-black text-xs">{c.label}</div>
                            <div className="text-[10px] text-slate-400 font-semibold">{c.sub}</div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {rows.map((r, rIdx) => (
                        <tr key={rIdx} className="hover:bg-white/[0.03] transition">
                          <td className="py-3 px-4 font-semibold text-slate-200">{r.feature}</td>
                          {r.values.map((val, cIdx) => (
                            <td
                              key={cIdx}
                              className={`py-3 px-3 text-center ${
                                cols[cIdx].highlight ? 'bg-yellow-500/[0.04] border-x border-yellow-500/10' : ''
                              }`}
                            >
                              {renderCell(val, cols[cIdx].highlight)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Google Account Subscription Login & Switcher */}
        <div className="bg-[#151921] p-5 rounded-lg border border-white/[0.08] max-w-2xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-md bg-[#101318] border border-white/10 flex items-center justify-center text-slate-300">
                <ShieldCheck className="w-4 h-4 stroke-[1.5]" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white">
                  {isEn ? 'Google Account Sync' : 'Google Hesabı Üyelik & Senkronizasyon'}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {isEn
                    ? 'No license keys needed. Sign in with your Google email to sync Free, Monthly, or Annual access.'
                    : 'VIP kodu gerekmez. Ücretsiz veya Aylık/Yıllık aboneliğiniz doğrudan Google hesabınıza tanımlanır.'}
                </p>
              </div>
            </div>
            {googleEmail && (
              <button
                type="button"
                onClick={() => {
                  const freeLic = signOutGoogleAccount();
                  setGoogleEmail('');
                  setMyOrders([]);
                  onActivatePro(freeLic);
                }}
                className="text-[11px] px-2.5 py-1 rounded bg-[#101318] hover:bg-white/[0.06] text-slate-300 hover:text-white border border-white/10 transition cursor-pointer"
              >
                {isEn ? 'Switch Account' : 'Hesap Değiştir'}
              </button>
            )}
          </div>

          <form onSubmit={handleGoogleAccountLogin} className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              required
              value={googleEmail}
              onChange={(e) => setGoogleEmail(e.target.value)}
              placeholder={
                isEn
                  ? 'Enter your Google Account Email (e.g. name@gmail.com)...'
                  : 'Google Hesabınız (örn: adiniz@gmail.com)...'
              }
              className="flex-1 bg-[#090B0E] border border-white/10 rounded-md px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#E63946] transition"
            />
            <button
              type="submit"
              disabled={isProcessing}
              className="px-4 py-2 bg-[#E63946] hover:bg-[#CF2E3B] text-white font-bold text-xs rounded-md transition flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 stroke-[1.5]" />
              <span>{isEn ? 'Sign In / Sync' : 'Giriş Yap / Senkronize Et'}</span>
            </button>
          </form>

          {statusMsg && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold ${
                statusMsg.type === 'success'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : statusMsg.type === 'error'
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                  : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-2 border-t border-white/5">
            <span>
              {isEn
                ? 'Your Free, Monthly, or Annual plan stays tied to your Google Account — never locked to a single PC motherboard.'
                : 'Ücretsiz veya Aylık/Yıllık üyeliğin anakarta değil Google hesabına bağlanır; başka bilgisayara geçtiğinde aynı e-posta ile devam edersin.'}
            </span>
            <button
              type="button"
              onClick={() => {
                setShowCodeRedeem((v) => !v);
                setRedeemMsg(null);
              }}
              className="text-[11px] font-bold text-[#E5A93C] hover:text-amber-300 underline underline-offset-2 cursor-pointer flex-shrink-0"
            >
              {isEn ? 'Have an ItemSatis code?' : '🎟️ İtemSatış Aktivasyon Kodun mu Var?'}
            </button>
          </div>

          {showCodeRedeem && (
            <form
              onSubmit={handleRedeemItemSatisCode}
              className="p-3.5 rounded-md bg-[#090B0E] border border-[#E5A93C]/30 space-y-2.5"
            >
              <div className="text-[11px] text-slate-300 leading-snug">
                {isEn
                  ? 'Enter your single-use WGM-... code from ItemSatis. It permanently activates VIP on your Google account above.'
                  : 'İtemSatış üzerinden otomatik teslim edilen WGM-... kodunu gir; tek seferlik olarak yukarıdaki Google hesabına kalıcı VIP olarak tanımlanır.'}
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={redeemCodeInput}
                  onChange={(e) => setRedeemCodeInput(e.target.value.toUpperCase())}
                  placeholder="WGM-M...-....-...."
                  className="flex-1 bg-[#101318] border border-white/10 rounded-md px-3 py-2 text-xs font-mono text-[#E5A93C] placeholder-slate-500 focus:outline-none focus:border-[#E5A93C]"
                />
                <button
                  type="submit"
                  disabled={redeemBusy}
                  className="px-4 py-2 rounded-md bg-[#E5A93C] hover:bg-[#d4972a] text-black font-bold text-xs transition cursor-pointer disabled:opacity-50"
                >
                  {redeemBusy ? 'Doğrulanıyor...' : 'Google Hesabıma Bağla'}
                </button>
              </div>
              {redeemMsg && (
                <div
                  className={`p-2.5 rounded text-[11px] font-semibold ${
                    redeemMsg.type === 'success'
                      ? 'bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30'
                      : 'bg-[#EF4444]/15 text-red-300 border border-[#EF4444]/30'
                  }`}
                >
                  {redeemMsg.text}
                </div>
              )}
            </form>
          )}
        </div>

        {/* Siparişlerim & Otomatik VIP Kurtarma (Hesap.com.tr + Tracker.gg tarzı) */}
        <div className="max-w-2xl mx-auto p-6 rounded-2xl bg-[#0d121c] border border-blue-500/25 shadow-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <PackageCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <span>{isEn ? 'My VIP Orders & Auto-Recovery' : 'Siparişlerim & Otomatik VIP Kurtarma'}</span>
                  {awaitingPaymentSync && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse">
                      {isEn ? 'Waiting for payment...' : 'Ödeme bekleniyor...'}
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-400">
                  {isEn
                    ? 'Closed the tab or lost your key? Enter your email to sync & restore VIP instantly.'
                    : 'Ödemeden sonra sayfayı kapatsan veya kodunu unutsan bile siparişin burada güvenle saklanır.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isSyncingOrders}
              onClick={() => runOrderSync(googleEmail, false)}
              className="px-3.5 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/35 text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingOrders ? 'animate-spin' : ''}`} />
              <span>{isEn ? 'Sync My Orders' : 'Siparişlerimi Bul / Senkronize Et'}</span>
            </button>
          </div>

          {myOrders.length > 0 ? (
            <div className="space-y-2">
              {myOrders.map((ord) => {
                const isExpired = ord.expiresAt && Number(ord.expiresAt) < Date.now();
                return (
                  <div
                    key={ord.orderId || ord.key}
                    className="p-3.5 rounded-xl bg-black/50 border border-white/10 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-white">
                        <span>{ord.tierLabel}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            isExpired
                              ? 'bg-slate-700/40 text-slate-400'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          }`}
                        >
                          {isExpired ? (isEn ? 'Expired' : 'Süresi Doldu') : isEn ? 'Delivered ✓' : 'Teslim Edildi ✓'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        #{ord.orderId} • {new Date(ord.createdAt || Date.now()).toLocaleDateString(isEn ? 'en-US' : 'tr-TR')}
                        {ord.priceText ? ` • ${ord.priceText}` : ''}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-[11px] font-bold text-cyan-300">
                        {ord.email || googleEmail || 'Google Hesabı'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-black/40 border border-white/5 text-[11px] text-slate-400">
              {isEn
                ? 'Purchased VIP orders linked to your Google email or device appear here automatically.'
                : 'Google e-postanız veya bu cihazla yapılan tüm VIP alışverişleri burada listelenir. Başka bilgisayara geçtiğinizde yukarıya aynı e-postayı yazıp "Siparişlerimi Bul" demeniz yeterli.'}
            </div>
          )}
        </div>

        {/* Creator / Campaign Promo Code Redeem */}
        <form
          onSubmit={handleRedeemPromoCode}
          className="max-w-2xl mx-auto p-4 rounded-xl bg-[#151921] border border-cyan-500/30 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black text-cyan-300">🎟️ Yayıncı / Kampanya Promo Kodun mu Var?</span>
            <span className="text-[10px] text-slate-400">Ücretsiz VIP deneme günleri</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
              placeholder="Örn: WINGMAN3 veya YAYINCI7"
              className="flex-1 bg-[#090B0E] border border-white/10 rounded-md px-3 py-2 text-xs font-mono text-cyan-300 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={promoBusy}
              className="px-4 py-2 rounded-md bg-cyan-500 hover:bg-cyan-400 text-black font-black text-xs transition cursor-pointer disabled:opacity-50"
            >
              {promoBusy ? 'Kontrol...' : 'Promo Kodu Kullan'}
            </button>
          </div>
          {promoMsg && (
            <div className={`p-2 rounded text-[11px] font-bold ${promoMsg.type === 'success' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>
              {promoMsg.text}
            </div>
          )}
        </form>

        {/* Annual Pro Exclusive: +7 Days Friend Gift Ticket */}
        <div className="max-w-2xl mx-auto p-5 rounded-2xl bg-gradient-to-r from-[#E5A93C]/15 via-[#151921] to-[#E63946]/10 border border-[#E5A93C]/40 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E5A93C]/20 border border-[#E5A93C]/45 flex items-center justify-center text-xl">
              🎁
            </div>
            <div>
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <span>Yıllık Pro Özel: Arkadaşına +7 Gün VIP Hediye Bileti</span>
              </h3>
              <p className="text-xs text-slate-300">
                {isAnnualPro
                  ? 'Yıllık Pro üyesi olarak bu hediye kodunu istediğin 1 arkadaşına verebilirsin!'
                  : 'Yıllık Pro paketini aldığında istediğin 1 arkadaşına verebileceğin +7 Gün VIP Hediye Kodu anında açılır.'}
              </p>
            </div>
          </div>

          {isAnnualPro ? (
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(
                  `Sana WINGMAN.GG Yıllık Pro hediyem var! Bu kodla +7 Gün Ücretsiz VIP aç: ${annualGiftCode}`
                );
                setCopiedGift(true);
                setTimeout(() => setCopiedGift(false), 2200);
              }}
              className="px-4 py-2 rounded-lg bg-[#E5A93C] hover:bg-[#d4972a] text-black text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedGift ? 'Hediye Kodu Kopyalandı!' : `${annualGiftCode} • Kopyala`}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                const annualPlan = plans.find((p) => p.id === 'annual');
                if (annualPlan) handleOpenCheckoutModal(annualPlan);
              }}
              className="px-4 py-2 rounded-lg bg-[#E5A93C]/20 hover:bg-[#E5A93C] text-[#E5A93C] hover:text-black border border-[#E5A93C]/50 text-xs font-black transition cursor-pointer"
            >
              👑 Yıllık Pro ile Aç
            </button>
          )}
        </div>

        {/* Refer-a-Friend (+7 Days Free VIP) Card */}
        <div className="max-w-2xl mx-auto p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-[#0d121c] to-cyan-500/10 border border-emerald-500/25 shadow-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white">
                  {isEn ? 'Refer a Friend — Get +7 Days Free VIP!' : 'Arkadaşını Getir — +7 Gün Ücretsiz VIP Kazan!'}
                </h3>
                <p className="text-xs text-slate-400">
                  {isEn
                    ? 'Share your invite code or redeem a friend’s code to unlock +7 Days VIP instantly.'
                    : 'Kendi davet kodunu arkadaşınla paylaş veya arkadaşının kodunu gir, anında +7 Gün VIP aç!'}
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-black">
              {isEn ? '+7 DAYS VIP' : '+7 GÜN VIP'}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-black/50 border border-white/10 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-slate-300">
              {isEn ? 'Your Invite Code:' : 'Senin Davet Kodun:'}{' '}
              <span className="font-mono font-black text-emerald-400 tracking-wider ml-1">{referral.myCode}</span>
            </div>
            <button
              type="button"
              onClick={handleCopyReferral}
              className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition"
            >
              {copiedRef
                ? isEn ? 'Copied!' : 'Davet Mesajı Kopyalandı!'
                : isEn ? 'Copy / Share Code' : 'Davet Kodunu Paylaş / Kopyala'}
            </button>
          </div>

          <form onSubmit={handleRedeemReferral} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={friendCodeInput}
              onChange={(e) => setFriendCodeInput(e.target.value.toUpperCase())}
              placeholder={
                isEn
                  ? 'Enter Friend Invite Code (e.g. WGM-REF-A94K2P)...'
                  : 'Arkadaşının Davet Kodunu Gir (Örn: WGM-REF-A94K2P)...'
              }
              disabled={Boolean(referral.usedCode)}
              className="flex-1 bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs font-mono text-emerald-300 placeholder-slate-500 focus:outline-none focus:border-emerald-400 transition disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={Boolean(referral.usedCode)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-extrabold text-xs transition disabled:opacity-50 whitespace-nowrap"
            >
              {referral.usedCode ? (isEn ? 'Claimed ✓' : 'Ödül Alındı ✓') : isEn ? 'Claim +7 Days VIP' : '+7 Gün VIP Al'}
            </button>
          </form>

          {refMsg && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold ${
                refMsg.type === 'success'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-red-500/20 text-red-400 border border-red-500/30'
              }`}
            >
              {refMsg.text}
            </div>
          )}
        </div>

        {/* Accepted Payments Bar — Localized for TR vs Global USD */}
        <div className="text-center space-y-2 pt-4">
          <div className="flex items-center justify-center gap-2 text-slate-400 text-xs">
            <Building2 className="w-4 h-4 text-emerald-400" />
            <span className="font-bold uppercase tracking-wider text-slate-300">
              {isEn ? 'Accepted Global Payment Methods (USD)' : 'Kabul Edilen Güvenli Ödeme Yöntemleri (Türkiye)'}
            </span>
          </div>

          {isEn ? (
            <>
              <div className="inline-flex flex-wrap items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-black/60 border border-white/10 shadow-lg">
                <span className="px-3 py-1 rounded-lg bg-purple-600/20 text-purple-300 border border-purple-500/30 text-xs font-extrabold">
                  Shopier Global Checkout
                </span>
                <span className="px-3 py-1 rounded-lg bg-cyan-600/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold">
                  Visa / Mastercard / Amex
                </span>
                <span className="px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-bold">
                  Instant Google Account Activation
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                International cards supported worldwide in USD. Instant activation across PC &amp; Mobile.
              </p>
            </>
          ) : (
            <>
              <div className="inline-flex flex-wrap items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-black/60 border border-white/10 shadow-lg">
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-black shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Papara
                </span>
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 text-xs font-bold">
                  <Wallet className="w-3.5 h-3.5 text-amber-400" />
                  7/24 FAST &amp; Havale / EFT
                </span>
                <span className="px-3 py-1 rounded-lg bg-red-600/20 text-red-300 border border-red-600/30 text-xs font-black">
                  🇹🇷 TROY
                </span>
                <span className="px-3 py-1 rounded-lg bg-purple-600/20 text-purple-300 border border-purple-500/30 text-xs font-extrabold">
                  Shopier Güvenli Ödeme
                </span>
                {Boolean(APP_CONFIG.ITEMSATS_URL) && (
                  <span className="px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-extrabold">
                    İtemSatış Güvencesi
                  </span>
                )}
                {APP_CONFIG.PAYTR_ENABLED && (
                  <span className="px-3 py-1 rounded-lg bg-sky-500/15 text-sky-300 border border-sky-500/30 text-xs font-extrabold">
                    PayTR Güvenli Ödeme
                  </span>
                )}
                <span className="px-3 py-1 rounded-lg bg-blue-600/20 text-blue-300 border border-blue-500/30 text-xs font-bold">
                  İninal
                </span>
                <span className="px-3 py-1 rounded-lg bg-pink-600/20 text-pink-300 border border-pink-500/30 text-xs font-bold">
                  Tosla
                </span>
                <span className="px-3 py-1 rounded-lg bg-yellow-600/20 text-yellow-300 border border-yellow-500/30 text-xs font-bold">
                  Paycell
                </span>
                <span className="px-3 py-1 rounded-lg bg-cyan-600/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold">
                  Banka &amp; Kredi Kartı
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Tüm Türkiye bankaları (Ziraat, Garanti, İş Bankası, Yapı Kredi, Akbank vb.) ve oyuncu kartları desteklenmektedir.
              </p>
            </>
          )}
        </div>
        </>
        )}
      </div>

        {/* Direct Payment Step Modal (Matte Esports Checkout) */}
      {checkoutPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setCheckoutPlan(null)}
        >
          <div
            className="w-full max-w-md rounded-lg bg-[#151921] border border-white/10 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-3 border-b border-white/[0.07] bg-[#101318]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-md bg-[#E5A93C]/15 border border-[#E5A93C]/35 flex items-center justify-center text-[#E5A93C]">
                  <Crown className="w-4 h-4 stroke-[1.75]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white leading-tight">
                    {checkoutPlan.name}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {isEn ? 'Select a payment method to activate.' : 'Ödeme yöntemini seçip işlemi tamamlayın.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutPlan(null)}
                className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-[#1C212B] transition cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {paytrIframeUrl ? (
              <div className="p-5 space-y-3">
                <iframe
                  src={paytrIframeUrl}
                  title="PayTR Güvenli Ödeme"
                  className="w-full h-[460px] rounded-md border border-white/10 bg-white"
                />
                <button
                  type="button"
                  onClick={() => setPaytrIframeUrl('')}
                  className="w-full py-2 rounded-md bg-[#101318] hover:bg-[#1C212B] border border-white/[0.08] text-xs font-bold text-slate-300 cursor-pointer"
                >
                  {isEn ? '← Choose Another Method' : '← Başka Ödeme Yöntemi Seç'}
                </button>
              </div>
            ) : (
              <div className="p-5 space-y-4">
                {/* Auto Order Info Strip */}
                <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-md bg-[#101318] border border-white/[0.08] text-slate-300 text-xs">
                  <Info className="w-4 h-4 flex-shrink-0 text-[#22C55E]" />
                  <span>
                    {isEn
                      ? 'Once payment completes, VIP activates directly on your Google account (no keys required).'
                      : 'Ödeme tamamlandığında VIP üyelik doğrudan Google hesabınıza tanımlanır (kod gerekmez).'}
                  </span>
                </div>

                {/* Price Box */}
                <div className="flex items-center justify-between px-4 py-3 rounded-md bg-[#090B0E] border border-white/[0.08]">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-md bg-[#E63946]/15 border border-[#E63946]/30 flex items-center justify-center text-[#F04D59]">
                      <Wallet className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400 font-medium">
                        {isEn ? 'Amount Due:' : 'Ödenecek Tutar:'}
                      </div>
                      <div className="text-xl font-black text-white tabular-nums leading-tight">
                        {checkoutPlan.price}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] px-2.5 py-1 rounded-md bg-[#151921] text-slate-300 font-semibold border border-white/[0.08]">
                    {checkoutPlan.label}
                  </span>
                </div>

                {/* Google Account for Direct Subscription Binding (Required, Zero Codes) */}
                <div className="space-y-1.5">
                  <label className="text-[11px] text-slate-300 font-bold block">
                    {isEn
                      ? 'Google Account Email (Required — Subscription activates here):'
                      : 'Üyeliğin Tanımlanacağı Google Hesabı (Zorunlu — Kod Gerektirmez):'}
                  </label>
                  <input
                    type="email"
                    required
                    value={googleEmail}
                    onChange={(e) => setGoogleEmail(e.target.value)}
                    placeholder={isEn ? 'name@gmail.com' : 'adiniz@gmail.com'}
                    className="w-full bg-[#090B0E] border border-white/15 rounded-md px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#E63946] transition"
                  />
                  <p className="text-[10px] text-slate-400 leading-snug">
                    {isEn
                      ? 'Use this same Google email at Shopier checkout so VIP opens automatically.'
                      : 'Shopier ödeme ekranında da aynı e-postayı yaz ki ödeme bitince hesabın anında VIP açılsın.'}
                  </p>
                </div>

                {/* Method Selection */}
                <div className="space-y-2.5">
                  <div className="text-xs text-slate-300 font-semibold">
                    {isEn ? 'Choose your payment method to continue:' : 'Ödeme yönteminizi seçerek devam edebilirsiniz:'}
                  </div>

                  {/* Primary Card: Shopier Direct Card */}
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutMethod('shopier');
                      setCheckoutError('');
                    }}
                    className={`w-full text-left p-3.5 rounded-md border transition flex items-center justify-between gap-3 cursor-pointer ${
                      checkoutMethod === 'shopier'
                        ? 'bg-[#1C212B] border-[#E63946]'
                        : 'bg-[#090B0E] border-white/[0.08] hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="px-2.5 py-1.5 rounded bg-[#101318] border border-white/10 text-white font-black text-sm tracking-tight">
                        shopier
                      </div>
                      <div className="border-l border-white/10 pl-3 space-y-0.5">
                        <div className="text-xs font-extrabold text-white">
                          {isEn ? 'Credit & Debit Card' : 'Kredi ve Banka Kartı'}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                          <Building2 className="w-3 h-3 text-slate-300" />
                          <span>{isEn ? 'All Banks' : 'Tüm Bankalar'}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                          <Globe className="w-3 h-3 text-[#22C55E]" />
                          <span>{isEn ? 'Global & Local Cards' : 'Yurtiçi & Yurtdışı kartlar'}</span>
                        </div>
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                        checkoutMethod === 'shopier'
                          ? 'bg-[#E63946] text-white'
                          : 'border border-white/20 text-transparent'
                      }`}
                    >
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  </button>

                  {/* Other Methods Row (Only shown when PayTR or ItemSatis is enabled) */}
                  {(APP_CONFIG.PAYTR_ENABLED || Boolean(APP_CONFIG.ITEMSATS_URL)) && (
                    <div className="space-y-1.5 pt-1">
                      <div className="text-[11px] text-slate-400 font-medium">
                        {isEn ? 'Other payment methods' : 'Diğer ödeme yöntemleri'}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {APP_CONFIG.PAYTR_ENABLED && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setCheckoutMethod('paytr_card');
                                setCheckoutError('');
                              }}
                              className={`flex-1 min-w-[90px] px-2 py-2 rounded-md border text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                                checkoutMethod === 'paytr_card'
                                  ? 'bg-[#1C212B] border-[#E63946] text-white'
                                  : 'bg-[#090B0E] border-white/[0.08] text-slate-300 hover:border-white/20'
                              }`}
                            >
                              <span className="text-sky-400 font-black">PAYTR</span>
                              <span>{isEn ? 'Card' : 'Kart'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCheckoutMethod('paytr_eft');
                                setCheckoutError('');
                              }}
                              className={`flex-1 min-w-[90px] px-2 py-2 rounded-md border text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                                checkoutMethod === 'paytr_eft'
                                  ? 'bg-[#1C212B] border-[#E63946] text-white'
                                  : 'bg-[#090B0E] border-white/[0.08] text-slate-300 hover:border-white/20'
                              }`}
                            >
                              <span className="text-sky-400 font-black">PAYTR</span>
                              <span>{isEn ? 'Wire' : 'Havale'}</span>
                            </button>
                          </>
                        )}
                        {Boolean(APP_CONFIG.ITEMSATS_URL) && (
                          <button
                            type="button"
                            onClick={() => {
                              setCheckoutMethod('itemsatis');
                              setCheckoutError('');
                            }}
                            className={`flex-1 min-w-[90px] px-2 py-2 rounded-md border text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                              checkoutMethod === 'itemsatis'
                                ? 'bg-[#1C212B] border-[#E63946] text-white'
                                : 'bg-[#090B0E] border-white/[0.08] text-slate-300 hover:border-white/20'
                            }`}
                          >
                            <span className="text-[#22C55E] font-black">İtemSatış</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {checkoutError && (
                  <div className="p-2.5 rounded-md bg-[#EF4444]/15 border border-[#EF4444]/35 text-red-300 text-[11px] font-semibold">
                    {checkoutError}
                  </div>
                )}

                {/* Primary Crimson Action Button */}
                <button
                  type="button"
                  disabled={checkoutBusy}
                  onClick={handleCompleteCheckout}
                  className="w-full py-3 px-4 rounded-md bg-[#E63946] hover:bg-[#CF2E3B] text-white font-bold text-sm tabular-nums transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>
                    {checkoutBusy
                      ? isEn ? 'CONNECTING...' : 'BAĞLANIYOR...'
                      : isEn
                      ? `COMPLETE PAYMENT (${checkoutPlan.price})`
                      : `ÖDEMEYİ TAMAMLA (${checkoutPlan.price})`}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
