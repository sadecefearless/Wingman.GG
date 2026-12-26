import React, { useState, useEffect } from 'react';
import {
  X,
  KeyRound,
  Sparkles,
  Copy,
  Check,
  Shield,
  Clock,
  Ban,
  RotateCcw,
  UserCheck,
  AlertTriangle,
  Search,
  Filter,
  Lock,
  Unlock,
  Eye,
  EyeOff
} from 'lucide-react';
import {
  generateNewKey,
  getAdminVault,
  revokeKey,
  resetAndReassignKey
} from '../services/licenseService';

const ADMIN_PIN_STORAGE_KEY = '_wingman_admin_pin_v1';

function getActiveAdminPin() {
  try {
    const custom = localStorage.getItem(ADMIN_PIN_STORAGE_KEY);
    if (custom && custom.trim()) return custom.trim();
  } catch {}
  return (import.meta.env.VITE_ADMIN_PIN || '7788').trim();
}

export default function AdminKeyGeneratorModal({ isOpen, onClose }) {
  const [isPinVerified, setIsPinVerified] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [showPinChange, setShowPinChange] = useState(false);
  const [newPinInput, setNewPinInput] = useState('');

  const [tier, setTier] = useState('VIP');
  const [claimHours, setClaimHours] = useState(48);
  const [customerNote, setCustomerNote] = useState('');
  const [vaultList, setVaultList] = useState([]);
  const [copiedKey, setCopiedKey] = useState(null);
  const [actionMsg, setActionMsg] = useState(null);
  const [searchFilter, setSearchFilter] = useState('');

  useEffect(() => {
    if (isOpen) {
      const auth = sessionStorage.getItem('_vlr_admin_auth');
      if (auth === 'verified') {
        setIsPinVerified(true);
        loadVault();
      } else {
        setIsPinVerified(false);
        setEnteredPin('');
        setPinError('');
      }
    }
  }, [isOpen]);

  const loadVault = () => {
    setVaultList(getAdminVault());
  };

  if (!isOpen) return null;

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (enteredPin.trim() === getActiveAdminPin()) {
      sessionStorage.setItem('_vlr_admin_auth', 'verified');
      setIsPinVerified(true);
      setPinError('');
      loadVault();
    } else {
      setPinError('Hatalı Yönetici PIN Kodu! Bu alan yalnızca yazılım sahibine aittir.');
    }
  };

  const handleSaveNewPin = (e) => {
    e.preventDefault();
    const cleaned = newPinInput.trim();
    if (cleaned.length < 4) {
      setActionMsg({ type: 'error', text: 'Yeni yönetici PIN kodu en az 4 karakter olmalıdır.' });
      return;
    }
    try {
      localStorage.setItem(ADMIN_PIN_STORAGE_KEY, cleaned);
      setNewPinInput('');
      setShowPinChange(false);
      setActionMsg({ type: 'success', text: 'Yönetici PIN kodu başarıyla güncellendi!' });
      setTimeout(() => setActionMsg(null), 4000);
    } catch {
      setActionMsg({ type: 'error', text: 'PIN kaydedilemedi.' });
    }
  };

  const handleAdminLock = () => {
    sessionStorage.removeItem('_vlr_admin_auth');
    localStorage.removeItem('_vlr_admin_unlocked');
    setIsPinVerified(false);
    onClose();
  };

  const handleGenerate = () => {
    const entry = generateNewKey(tier, claimHours, customerNote);
    loadVault();
    setCustomerNote('');
    setActionMsg({ type: 'success', text: `Yeni lisans başarıyla üretildi: ${entry.key}` });
    setTimeout(() => setActionMsg(null), 4000);
  };

  const handleCopy = (keyText) => {
    navigator.clipboard.writeText(keyText);
    setCopiedKey(keyText);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleRevoke = (targetKey) => {
    if (window.confirm(`${targetKey} anahtarını iptal etmek (kara listeye almak) istediğinize emin misiniz?`)) {
      revokeKey(targetKey, 'Admin tarafından iptal edildi');
      loadVault();
      setActionMsg({ type: 'error', text: `${targetKey} başarıyla iptal edildi / bloke edildi.` });
      setTimeout(() => setActionMsg(null), 4000);
    }
  };

  const handleResetAndReassign = (targetKey) => {
    if (window.confirm(`${targetKey} anahtarının HWID kilidini sıfırlayıp 48 saatlik yeni aktivasyon süresiyle başka müşteriye devretmek istiyor musunuz?`)) {
      resetAndReassignKey(targetKey, 48);
      loadVault();
      setActionMsg({ type: 'success', text: `${targetKey} sıfırlandı ve havuza geri alındı! Artık başkasına verebilirsiniz.` });
      setTimeout(() => setActionMsg(null), 4000);
    }
  };

  const filteredVault = vaultList.filter((item) =>
    item.key.toLowerCase().includes(searchFilter.toLowerCase()) ||
    (item.note && item.note.toLowerCase().includes(searchFilter.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 font-sans select-none overflow-y-auto">
      {/* 1. GÜVENLİK KAPISI: Arkadaşın açamasın diye Admin PIN Ekranı */}
      {!isPinVerified ? (
        <div className="glass-card max-w-md w-full p-6 sm:p-8 rounded-3xl border border-yellow-500/30 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-yellow-500/15 border border-yellow-500/40 mx-auto flex items-center justify-center text-yellow-400 shadow-[0_0_25px_rgba(234,179,8,0.2)]">
              <Lock className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-white uppercase tracking-wider font-['Teko']">
              YÖNETİCİ GÜVENLİK GİRİŞİ
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
              Bu alan <strong>yalnızca yazılım sahibine (Admin)</strong> özeldir. Arkadaşlarınıza verdiğinizde yetkisiz key üretimini engellemek için PIN ile korunur.
            </p>
          </div>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-300 uppercase">
                Yönetici PIN Kodu:
              </label>
              <div className="relative">
                <input
                  type={showPin ? 'text' : 'password'}
                  value={enteredPin}
                  onChange={(e) => setEnteredPin(e.target.value)}
                  placeholder="Yönetici PIN kodunu girin..."
                  className="w-full bg-black/60 border border-white/15 rounded-xl pl-4 pr-10 py-3 text-sm text-yellow-400 placeholder-slate-600 focus:outline-none focus:border-yellow-500 font-mono tracking-widest transition"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {pinError && (
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{pinError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-black font-extrabold text-xs rounded-xl transition shadow-[0_0_20px_rgba(234,179,8,0.4)] flex items-center justify-center gap-2"
            >
              <Unlock className="w-4 h-4" />
              <span>Yönetici Paneline Giriş Yap</span>
            </button>
          </form>
        </div>
      ) : (
        /* 2. PIN DOĞRULANDIKTAN SONRA AÇILAN GELİŞMİŞ LİSANS MASASI */
        <div className="glass-card max-w-4xl w-full p-6 sm:p-7 rounded-3xl border border-white/10 shadow-2xl space-y-6 my-auto max-h-[90vh] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4 flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center text-yellow-400">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-black text-white">Lisans Masası & İptal / Takip Paneli</h3>
                  <span className="text-[9px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.2 rounded-full font-bold">
                    Yönetici Modu Açık
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Anahtar üretin, son aktivasyon süresi verin, kimin kullandığını görün veya iptal edip başkasına devredin.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPinChange((v) => !v)}
                className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/25 text-xs font-bold transition flex items-center gap-1.5"
                title="Yönetici PIN kodunu değiştir"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>PIN Değiştir</span>
              </button>
              <button
                onClick={handleAdminLock}
                className="px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-bold transition flex items-center gap-1.5"
                title="Paneli kilitle ve arkadaş moduna geç"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Paneli Kilitle</span>
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {showPinChange && (
            <form
              onSubmit={handleSaveNewPin}
              className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-center gap-2 flex-shrink-0"
            >
              <input
                type="password"
                value={newPinInput}
                onChange={(e) => setNewPinInput(e.target.value)}
                placeholder="Yeni Yönetici PIN Kodu (en az 4 karakter)..."
                className="flex-1 w-full bg-black/60 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-amber-300 placeholder-slate-500 focus:outline-none focus:border-amber-400 font-mono"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs transition whitespace-nowrap"
              >
                PIN&apos;i Kaydet
              </button>
            </form>
          )}

          {/* Action Message Alert */}
          {actionMsg && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 flex-shrink-0 ${
                actionMsg.type === 'success'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-red-500/20 text-red-400 border border-red-500/30'
              }`}
            >
              <span>{actionMsg.text}</span>
            </div>
          )}

          {/* Top: Key Creation Controls */}
          <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-4 flex-shrink-0">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* 1. Paket Seçimi */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Lisans Paketi:
                </label>
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-yellow-500"
                >
                  <option value="VIP">👑 VIP Sınırsız (Ömür Boyu)</option>
                  <option value="ANNUAL">💎 Yıllık Pro (365 Gün)</option>
                  <option value="MONTHLY">🔥 Aylık Standart (30 Gün)</option>
                  <option value="WEEKLY">⚡ Haftalık Deneme (7 Gün)</option>
                </select>
              </div>

              {/* 2. Aktivasyon Süre Sınırı (Grace Period) */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Kullanması İçin Süre:</span>
                </label>
                <select
                  value={claimHours}
                  onChange={(e) => setClaimHours(Number(e.target.value))}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-yellow-500"
                >
                  <option value={24}>24 Saat (1 Gün içinde aktif etmeli)</option>
                  <option value={48}>48 Saat (2 Gün içinde aktif etmeli - Önerilen)</option>
                  <option value={72}>72 Saat (3 Gün içinde aktif etmeli)</option>
                  <option value={168}>7 Gün içinde aktif etmeli</option>
                  <option value={0}>Süresiz (İstediği zaman girebilir)</option>
                </select>
              </div>

              {/* 3. Müşteri Notu */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Müşteri / Not (Opsiyonel):
                </label>
                <input
                  type="text"
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder="Örn: Ahmet - Papara 69 TL"
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-yellow-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-slate-400">
                * Belirlenen süre dolduğunda müşteri kodu girmemişse kod otomatik olarak yanar, parayı iade edip başkasına verebilirsiniz.
              </span>
              <button
                type="button"
                onClick={handleGenerate}
                className="px-5 py-2.5 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-black font-extrabold text-xs rounded-xl transition flex items-center gap-2 shadow-[0_0_15px_rgba(234,179,8,0.3)] flex-shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                <span>Yeni Lisans Üret & Kaydet</span>
              </button>
            </div>
          </div>

          {/* Bottom: Vault Keys Table with Status & Actions */}
          <div className="flex-1 flex flex-col min-h-0 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <div className="font-bold text-slate-200 flex items-center gap-2">
                <span>Kayıtlı Lisanslar ({filteredVault.length})</span>
              </div>
              <div className="relative w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Kod veya müşteri ara..."
                  className="w-full bg-black/50 border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-yellow-500"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto border border-white/5 rounded-2xl bg-black/30">
              {filteredVault.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs">
                  Henüz kayıtlı lisans anahtarı bulunmuyor. Yukarıdan yeni bir tane üretebilirsiniz.
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/5 text-[10px] uppercase text-slate-400 font-bold sticky top-0 backdrop-blur-md">
                    <tr>
                      <th className="p-3">Lisans Kodu</th>
                      <th className="p-3">Paket</th>
                      <th className="p-3">Durum & Aktivasyon</th>
                      <th className="p-3">Müşteri / HWID</th>
                      <th className="p-3 text-right">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredVault.map((item, idx) => {
                      const isCopied = copiedKey === item.key;
                      const isActivated = item.status === 'ACTIVATED';
                      const isRevoked = item.status === 'REVOKED';
                      const isExpired = item.status === 'EXPIRED';

                      return (
                        <tr key={idx} className="hover:bg-white/[0.02] transition">
                          <td className="p-3 font-mono font-bold text-yellow-400">
                            {item.key}
                          </td>
                          <td className="p-3 text-slate-300">
                            {item.tier}
                          </td>
                          <td className="p-3">
                            {isActivated ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                <UserCheck className="w-3 h-3" />
                                <span>Aktif Edildi</span>
                              </span>
                            ) : isRevoked ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-400 border border-red-500/30">
                                <Ban className="w-3 h-3" />
                                <span>İptal / İade</span>
                              </span>
                            ) : isExpired ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-500/20 text-slate-400 border border-slate-500/30">
                                <Clock className="w-3 h-3" />
                                <span>Süresi Doldu</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                <Clock className="w-3 h-3" />
                                <span>Beklemede ({item.claimHours ? `${item.claimHours}s` : 'Limitsiz'})</span>
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-slate-400">
                            <div>{item.note || 'Müşteri belirtilmedi'}</div>
                            {item.hwid && (
                              <div className="font-mono text-[9px] text-cyan-400">{item.hwid.substring(0, 14)}...</div>
                            )}
                          </td>
                          <td className="p-3 text-right">
                            <div className="inline-flex items-center gap-1">
                              {/* Kopyala */}
                              <button
                                onClick={() => handleCopy(item.key)}
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition"
                                title="Kodu Kopyala"
                              >
                                {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>

                              {/* İptal Et / Kara Listeye Al */}
                              {!isRevoked && (
                                <button
                                  onClick={() => handleRevoke(item.key)}
                                  className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition"
                                  title="Kodu İptal Et (İade)"
                                >
                                  <Ban className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {/* Sıfırla ve Başkasına Ata */}
                              {(isRevoked || isExpired || !isActivated) && (
                                <button
                                  onClick={() => handleResetAndReassign(item.key)}
                                  className="p-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 transition"
                                  title="Sıfırla ve Başkasına Devret"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
