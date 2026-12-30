import React, { useState, useEffect } from 'react';
import { Smartphone, Download, X } from 'lucide-react';

const DISMISS_KEY = 'wingman_pwa_dismissed_v1';

export default function PwaInstallBanner({ lang = 'tr' }) {
  const isEn = lang === 'en';
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isIosTip, setIsIosTip] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    // Skip if already running as installed PWA or Electron
    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.navigator?.standalone === true ||
      Boolean(window.electronAPI);
    if (isStandalone) return;

    const ua = navigator.userAgent || '';
    const isIos = /iPhone|iPad|iPod/i.test(ua) && /Safari/i.test(ua) && !/CriOS|FxiOS/i.test(ua);
    if (isIos) setIsIosTip(true);

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  if (dismissed || (!deferredPrompt && !isIosTip)) return null;

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice.catch(() => ({ outcome: 'dismissed' }));
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch (_) {}
  };

  return (
    <div className="fixed bottom-16 lg:bottom-5 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-[75] p-3.5 rounded-xl bg-[#151921]/95 backdrop-blur-md border border-cyan-400/40 shadow-2xl flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-9 h-9 rounded-lg bg-cyan-500/15 border border-cyan-400/35 flex items-center justify-center text-cyan-300 flex-shrink-0">
          <Smartphone className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-black text-white truncate">
            {isEn ? 'Install WINGMAN.GG App' : 'WINGMAN.GG Mobil Uygulamasını Kur'}
          </div>
          <div className="text-[10px] text-slate-300 leading-snug">
            {isIosTip
              ? isEn
                ? 'Tap Share → "Add to Home Screen" for full-screen app mode.'
                : 'Safari’de Paylaş → "Ana Ekrana Ekle" ile tam ekran kur!'
              : isEn
              ? '1-tap install for 2nd-screen live timers & stats.'
              : 'Play Store beklemeden tek tıkla telefonuna uygulama gibi kur!'}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 flex-shrink-0">
        {deferredPrompt && (
          <button
            type="button"
            onClick={handleInstall}
            className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-[11px] font-black flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isEn ? 'Install' : 'Kur'}</span>
          </button>
        )}
        <button
          type="button"
          onClick={handleDismiss}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          aria-label="Kapat"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
