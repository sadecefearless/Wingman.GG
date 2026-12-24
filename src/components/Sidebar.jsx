import React from 'react';
import {
  Crosshair,
  Swords,
  User,
  History,
  Trophy,
  Layers,
  Settings,
  Radar,
  Flame,
  Lock,
  Sparkles,
  Crown,
  Bot,
  Compass,
  Bomb,
  Radio,
  Gamepad2,
  Gauge,
  KeyRound
} from 'lucide-react';

export default function Sidebar({
  activeGame,
  setActiveGame,
  activeTab,
  setActiveTab,
  onOpenSettings,
  license,
  onOpenUpgrade,
  onOpenKeyGenerator,
  isAdminUnlocked,
  onOpenMaps
}) {
  const isValorant = activeGame === 'valorant';
  const isLol = activeGame === 'lol';
  const isPro = license?.isPro;

  // Games supported in the Multi-Game Hub
  const gameList = [
    { id: 'valorant', name: 'VALORANT', icon: Crosshair, color: 'text-val-red', activeBg: 'bg-val-red text-white shadow-[0_0_12px_rgba(255,70,85,0.4)]' },
    { id: 'lol', name: 'LoL', icon: Swords, color: 'text-lol-gold', activeBg: 'bg-gradient-to-r from-lol-gold to-yellow-600 text-black font-extrabold shadow-[0_0_12px_rgba(200,170,110,0.4)]' },
    { id: 'cs2', name: 'CS2', icon: Bomb, color: 'text-amber-500', activeBg: 'bg-gradient-to-r from-amber-600 to-yellow-600 text-white font-extrabold shadow-[0_0_12px_rgba(245,158,11,0.4)]' },
    { id: 'fortnite', name: 'Fortnite', icon: Gamepad2, color: 'text-purple-400', activeBg: 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-extrabold shadow-[0_0_12px_rgba(168,85,247,0.4)]' },
    { id: 'apex', name: 'Apex', icon: Flame, color: 'text-rose-400', activeBg: 'bg-gradient-to-r from-rose-600 to-red-600 text-white font-extrabold shadow-[0_0_12px_rgba(244,63,94,0.4)]' },
    { id: 'rocketleague', name: 'Rocket L.', icon: Gauge, color: 'text-cyan-400', activeBg: 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-extrabold shadow-[0_0_12px_rgba(6,182,212,0.4)]' }
  ];

  // Free tools for all users in Valorant (100% Free)
  const valorantFreeItems = [
    { id: 'overview', label: 'Profil & İstatistik', icon: User },
    { id: 'live', label: 'Canlı Maç & Lobi Radarı', icon: Radar, badge: 'CANLI' },
    { id: 'history', label: 'Maç Geçmişi', icon: History },
    { id: 'squad', label: 'Squad Ligi & Aim Isınma', icon: Flame, badge: 'YENİ' },
    { id: 'crosshairs', label: 'Pro Crosshair Stüdyosu', icon: Crosshair },
    { id: 'maps2d', label: '2D Taktik Haritalar', icon: Compass },
    { id: 'arsenal', label: 'Silahlar & Ajanlar', icon: Layers },
    { id: 'leaderboard', label: 'Canlı Lider Tablosu', icon: Trophy },
  ];

  // VIP Exclusive Premium Features
  const valorantVipItems = [
    { id: 'aicoach', label: 'AI Espor Koçu', icon: Bot, badge: 'AI KOÇ', isVip: true },
    { id: 'lineups', label: 'VIP Lineup Rehberi', icon: Compass, badge: 'VIP', isVip: true },
  ];

  const lolMenuItems = [
    { id: 'overview', label: 'Sihirdar Profili', icon: User },
    { id: 'aicoach', label: 'AI Koçu & Draft Seçimi', icon: Bot, badge: 'AI KOÇ' },
    { id: 'live', label: 'Canlı Oyun Dedektifi', icon: Radar, badge: 'CANLI' },
    { id: 'history', label: 'Maç Geçmişi', icon: History },
    { id: 'tierlist', label: 'Şampiyon Tier List', icon: Flame },
    { id: 'leaderboard', label: 'Challenger Sıralama', icon: Trophy },
  ];

  const handleTabClick = (item) => {
    if (item.id === 'maps2d') {
      if (onOpenMaps) onOpenMaps();
      return;
    }
    // aicoach sekmesine ücretsiz kullanıcılar da 2 saatlik deneme hakkıyla girebilir
    if (item.isVip && !isPro && item.id !== 'aicoach') {
      onOpenUpgrade();
      return;
    }
    setActiveTab(item.id);
  };

  return (
    <aside className="hidden lg:flex w-64 bg-[#0a0e17] border-r border-white/5 flex-col justify-between p-3 select-none flex-shrink-0">
      <div className="overflow-y-auto space-y-4">
        {/* Game Switcher Tabs */}
        <div>
          <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2 px-1">
            Desteklenen Oyunlar
          </p>
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-black/40 rounded-xl border border-white/5">
            {gameList.map((g) => {
              const Icon = g.icon;
              const isSelected = activeGame === g.id;
              return (
                <button
                  key={g.id}
                  onClick={() => {
                    setActiveGame(g.id);
                    setActiveTab('overview');
                  }}
                  className={`flex items-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all relative ${
                    isSelected ? g.activeBg : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">{g.name}</span>
                  {g.badge && !isSelected && (
                    <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Game Menu */}
        {isValorant ? (
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2 px-1">
              Valorant Araçları
            </p>
            <nav className="space-y-1">
              {valorantFreeItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleTabClick(item)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-val-red/15 text-val-red border border-val-red/30 font-semibold'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-val-red' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* VIP / PRO Section (For Valorant) */}
            <div className="mt-4 pt-3 border-t border-white/5">
              <p className="text-[10px] uppercase font-bold text-yellow-400 tracking-wider mb-2 px-1 flex items-center gap-1.5">
                <Crown className="w-3 h-3 text-yellow-400" />
                <span>VIP Özel Özellikler</span>
              </p>
              <nav className="space-y-1">
                {valorantVipItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  const isLocked = !isPro;

                  return (
                    <button
                      key={item.id}
                      onClick={() => handleTabClick(item)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/30 font-bold'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className={`w-4 h-4 ${isActive ? 'text-yellow-400' : 'text-yellow-500/80'}`} />
                        <span>{item.label}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {isLocked && <Lock className="w-3 h-3 text-yellow-400/80" />}
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full font-black bg-gradient-to-r from-yellow-500/20 to-amber-500/20 text-yellow-400 border border-yellow-500/40">
                          VIP
                        </span>
                      </div>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        ) : isLol ? (
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2 px-1">
              League of Legends
            </p>
            <nav className="space-y-1">
              {lolMenuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleTabClick(item)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-lol-blue/15 text-lol-blue border border-lol-blue/30 font-semibold'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-lol-blue' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-xs text-slate-400 space-y-1">
            <p className="font-semibold text-white">Canlı Hub Aktif</p>
            <p className="text-[11px] leading-relaxed">
              Bu oyundaki tüm lider tabloları ve oyuncu arama motoru anlık olarak çalışmaktadır.
            </p>
          </div>
        )}
      </div>

      {/* Bottom Footer & Settings */}
      <div className="pt-3 border-t border-white/5 space-y-2">
        {!isPro && (
          <div
            onClick={onOpenUpgrade}
            className="p-3 rounded-xl bg-gradient-to-r from-yellow-500/10 to-amber-500/10 border border-yellow-500/30 text-[11px] cursor-pointer hover:border-yellow-500/50 transition group"
          >
            <div className="flex items-center gap-1.5 text-yellow-400 font-bold mb-1">
              <Crown className="w-3.5 h-3.5" />
              <span>VIP Kulübüne Katılın</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">
              AI Espor Koçu, Lineup Kütüphanesi ve Pro Crosshair stüdyosu için anahtarınızı girin.
            </p>
          </div>
        )}

        {/* Admin Lisans Masası - SADECE YETKİLİ ADMİNE GÖRÜNÜR, ARKADAŞIN ASLA GÖREMEZ */}
        {isAdminUnlocked && (
          <button
            onClick={onOpenKeyGenerator}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs bg-gradient-to-r from-yellow-500/10 to-amber-500/10 border border-yellow-500/20 text-yellow-400 hover:border-yellow-500/40 hover:bg-yellow-500/15 transition font-bold"
          >
            <div className="flex items-center gap-2">
              <KeyRound className="w-3.5 h-3.5 text-yellow-400" />
              <span>Lisans Masası (Admin)</span>
            </div>
            <span className="text-[9px] px-1.5 py-0.2 rounded bg-yellow-500/20 text-yellow-300 font-mono">
              YÖNET
            </span>
          </button>
        )}

        <button
          onClick={onOpenSettings}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-white/5 hover:text-white transition"
        >
          <Settings className="w-4 h-4 text-slate-400" />
          <span>Ayarlar & Güvenlik</span>
        </button>
      </div>
    </aside>
  );
}
