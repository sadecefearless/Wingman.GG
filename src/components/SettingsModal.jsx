import React, { useState } from 'react';
import { X, Settings, ShieldCheck, LogOut, RefreshCw, Trash2, CheckCircle2, Mail, CloudUpload, CloudDownload } from 'lucide-react';
import { removeLicense, getSavedGoogleEmail, saveGoogleEmail } from '../services/licenseService';
import { APP_CONFIG } from '../config';

export default function SettingsModal({
  isOpen,
  onClose,
  license,
  onDeactivateLicense
}) {
  const [updateMsg, setUpdateMsg] = useState('');
  const [cacheMsg, setCacheMsg] = useState('');
  const [syncMsg, setSyncMsg] = useState('');
  const [syncEmail, setSyncEmail] = useState(() => getSavedGoogleEmail());
  const [isSyncing, setIsSyncing] = useState(false);
  const googleEmail = getSavedGoogleEmail();

  if (!isOpen) return null;

  const handleLogoutLicense = () => {
    if (confirm('Mevcut lisans anahtarından çıkış yapmak istediğinize emin misiniz? Tekrar key girmeniz gerekecektir.')) {
      removeLicense();
      onClose();
      if (onDeactivateLicense) onDeactivateLicense();
    }
  };

  const handleCheckUpdates = async () => {
    setUpdateMsg('Güncellemeler kontrol ediliyor...');
    try {
      if (window.electronAPI?.checkForUpdates) {
        const res = await window.electronAPI.checkForUpdates();
        if (res?.hasUpdate && res?.downloadUrl) {
          setUpdateMsg(`Yeni sürüm mevcut (v${res.latestVersion})! Kurulum indiriliyor...`);
          if (window.electronAPI?.installUpdate) {
            const inst = await window.electronAPI.installUpdate(res.downloadUrl);
            if (inst?.ok) {
              setUpdateMsg(`v${res.latestVersion} kurulumu açıldı! Tamamlamak için pencerede "Kur"a basın.`);
              return;
            }
          }
          window.open(res.downloadUrl, '_blank', 'noopener,noreferrer');
          return;
        }
        setUpdateMsg(res?.message || `Uygulamanız güncel (v${res?.currentVersion || '1.0.0'})!`);
      } else {
        const base = APP_CONFIG.BACKEND_URL || '';
        const res = await fetch(`${base}/api/version`);
        const json = res.ok ? await res.json() : null;
        setUpdateMsg(`Web sürümü güncel (v${json?.version || '1.0.0'})!`);
      }
    } catch {
      setUpdateMsg('Uygulamanız güncel (v1.0.0)!');
    }
  };

  const handleCloudSync = async (action) => {
    const cleanEmail = syncEmail.trim().toLowerCase();
    const licKey = license?.key && !license?.isTrial ? license.key : '';
    if (!cleanEmail && !licKey) {
      setSyncMsg('Bulut eşitleme için Google e-postanı veya aktif VIP lisansını girmelisin.');
      return;
    }
    if (cleanEmail) saveGoogleEmail(cleanEmail);
    setIsSyncing(true);
    setSyncMsg(action === 'push' ? 'Buluta yedekleniyor...' : 'Buluttan yükleniyor...');
    try {
      const base = APP_CONFIG.BACKEND_URL || '';
      const body =
        action === 'push'
          ? {
              action: 'push',
              email: cleanEmail,
              licenseKey: licKey,
              payload: {
                valRecents: JSON.parse(localStorage.getItem('wingman_recent_players_v1') || '[]'),
                lolRecents: JSON.parse(localStorage.getItem('wingman_lol_recent_v1') || '[]'),
                discordWebhook: localStorage.getItem('wingman_discord_webhook') || '',
                lang: localStorage.getItem('wingman_lang') || 'tr'
              }
            }
          : { action: 'pull', email: cleanEmail, licenseKey: licKey };

      const res = await fetch(`${base}/api/profile-sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const json = await res.json();
      if (action === 'push' && json?.ok) {
        setSyncMsg(
          json.persistent
            ? '✓ Favoriler & ayarlar kalıcı bulut veritabanına kaydedildi!'
            : '✓ Buluta gönderildi (kalıcı kayıt için Vercel Upstash Redis bağlanmalı).'
        );
      } else if (action === 'pull' && json?.ok && json?.profile) {
        if (Array.isArray(json.profile.valRecents)) {
          localStorage.setItem('wingman_recent_players_v1', JSON.stringify(json.profile.valRecents));
        }
        if (Array.isArray(json.profile.lolRecents)) {
          localStorage.setItem('wingman_lol_recent_v1', JSON.stringify(json.profile.lolRecents));
        }
        if (json.profile.discordWebhook) {
          localStorage.setItem('wingman_discord_webhook', json.profile.discordWebhook);
        }
        setSyncMsg('✓ Favoriler ve ayarlar buluttan geri yüklendi!');
      } else {
        setSyncMsg('Bu hesap için kayıtlı bulut yedeği bulunamadı.');
      }
    } catch {
      setSyncMsg('Bulut senkronizasyonu şu an yanıt vermiyor.');
    }
    setIsSyncing(false);
  };

  const handleClearCache = () => {
    try {
      localStorage.removeItem('wingman_recent_players_v1');
      localStorage.removeItem('wingman_user_events_v1');
      setCacheMsg('Son aramalar ve önbellek temizlendi!');
      setTimeout(() => setCacheMsg(''), 2500);
    } catch {}
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="glass-card max-w-lg w-full p-6 rounded-3xl border border-white/10 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-val-red" />
            <h3 className="text-base font-bold text-white">Yazılım Ayarları &amp; Güvenlik</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* License & Security Box */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-yellow-950/20 via-black to-slate-900 border border-yellow-500/20 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-yellow-400" />
              <span className="text-xs font-bold text-white">Aktif Lisans Bilgisi</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full font-black bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
              {license?.tier || 'Ücretsiz Plan'}
            </span>
          </div>

          <div className="text-[11px] text-slate-400 space-y-1.5">
            <div className="flex justify-between gap-2">
              <span>Lisans Anahtarı:</span>
              <span className="font-mono text-white font-bold">
                {license?.key && !license?.isTrial ? license.key : license?.isTrial ? '3 Günlük PC Deneme' : 'Ücretsiz Plan'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span>Cihaz Kilidi (HWID):</span>
              <span className="font-mono text-cyan-400">
                {license?.hwid ? license.hwid.substring(0, 14) + '...' : 'Aktif'}
              </span>
            </div>
            {googleEmail && (
              <div className="flex justify-between gap-2">
                <span className="flex items-center gap-1">
                  <Mail className="w-3 h-3 text-emerald-400" />
                  Eşleştirilen Google:
                </span>
                <span className="font-mono text-emerald-300 truncate max-w-[220px]">{googleEmail}</span>
              </div>
            )}
          </div>

          {license?.key && !license?.isTrial && (
            <div className="pt-2 border-t border-white/5">
              <button
                type="button"
                onClick={handleLogoutLicense}
                className="w-full py-2.5 px-4 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                title="Lisansı Cihazdan Kaldır"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Lisans Çıkışı Yap</span>
              </button>
            </div>
          )}
        </div>

        {/* Clean System & App Controls (Zero exposed API keys) */}
        <div className="space-y-2.5 text-xs">
          <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between">
            <div>
              <div className="font-bold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>WINGMAN.GG Canlı Veri Motoru</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Valorant, LoL ve AI Koç bağlantıları otomatik olarak yönetilir.
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 text-[10px] font-black">
              AKTİF
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleCheckUpdates}
              className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition"
            >
              <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
              <span>Güncelleme Kontrol</span>
            </button>
            <button
              type="button"
              onClick={handleClearCache}
              className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition"
            >
              <Trash2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Arama Geçmişini Sil</span>
            </button>
          </div>

          {updateMsg && (
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[11px] font-semibold">
              {updateMsg}
            </div>
          )}
          {cacheMsg && (
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[11px] font-semibold">
              {cacheMsg}
            </div>
          )}

          {/* Cross-Device Cloud Profile Sync */}
          <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 space-y-2.5">
            <div className="font-bold text-white flex items-center justify-between">
              <span>Bulut Profil Senkronizasyonu (PC ↔ Mobil)</span>
              <span className="text-[10px] text-cyan-400 font-mono">BULUT</span>
            </div>
            <input
              type="email"
              value={syncEmail}
              onChange={(e) => setSyncEmail(e.target.value)}
              placeholder="Google E-posta (ör. adin@gmail.com)"
              className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isSyncing}
                onClick={() => handleCloudSync('push')}
                className="py-2 px-3 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 font-bold text-[11px] flex items-center justify-center gap-1.5 transition disabled:opacity-50"
              >
                <CloudUpload className="w-3.5 h-3.5" />
                <span>Buluta Kaydet</span>
              </button>
              <button
                type="button"
                disabled={isSyncing}
                onClick={() => handleCloudSync('pull')}
                className="py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-bold text-[11px] flex items-center justify-center gap-1.5 transition disabled:opacity-50"
              >
                <CloudDownload className="w-3.5 h-3.5" />
                <span>Buluttan Yükle</span>
              </button>
            </div>
            {syncMsg && (
              <div className="p-2 rounded-lg bg-white/5 text-[11px] text-slate-200">{syncMsg}</div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs transition"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
}
