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
  Bot,
  Compass,
  Bomb,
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
    { id: 'valorant', name: 'VALORANT', icon: Crosshair, live: true, accent: 'text-[#FF4655]', activeBorder: 'border-[#FF4655]/45' },
    { id: 'lol', name: 'LoL', icon: Swords, live: true, accent: 'text-[#E5A93C]', activeBorder: 'border-[#E5A93C]/45' },
    { id: 'cs2', name: 'CS2', icon: Bomb, disabled: true, beta: true },
    { id: 'fortnite', name: 'Fortnite', icon: Gamepad2, disabled: true, beta: true },
    { id: 'apex', name: 'Apex', icon: Flame, disabled: true, beta: true },
    { id: 'rocketleague', name: 'Rocket L.', icon: Gauge, disabled: true, beta: true }
  ];

  // Free tools for all users in Valorant
  const valorantFreeItems = [
    { id: 'overview', label: 'Profil & İstatistik', icon: User },
    { id: 'live', label: 'Canlı Maç & Lobi Radarı', icon: Radar, badge: 'CANLI', pulse: true },
    { id: 'history', label: 'Maç Geçmişi', icon: History },
    { id: 'squad', label: 'Squad Ligi & Aim Isınma', icon: Flame, badge: '🔥 YENİ', badgeTone: 'hot' },
    { id: 'crosshairs', label: 'Pro Crosshair Stüdyosu', icon: Crosshair },
    { id: 'maps2d', label: '2D Taktik Haritalar', icon: Compass, emoji: '🗺️' },
    { id: 'arsenal', label: 'Silahlar & Ajanlar', icon: Layers },
    { id: 'leaderboard', label: 'Canlı Lider Tablosu', icon: Trophy, emoji: '🏆' },
  ];

  // VIP Exclusive Premium Features
  const valorantVipItems = [
    { id: 'aicoach', label: 'AI Espor Koçu', icon: Bot, badge: '🤖 AI KOÇ', isVip: true },
    { id: 'lineups', label: 'VIP Lineup Rehberi', icon: Compass, badge: '👑 VIP', isVip: true },
  ];

  const lolMenuItems = [
    { id: 'overview', label: 'Sihirdar Profili', icon: User },
    { id: 'aicoach', label: 'AI Koçu & Draft Seçimi', icon: Bot, badge: '🤖 AI KOÇ' },
    { id: 'live', label: 'Canlı Oyun Dedektifi', icon: Radar, badge: 'CANLI', pulse: true },
    { id: 'history', label: 'Maç Geçmişi', icon: History },
    { id: 'tierlist', label: 'Şampiyon Tier List', icon: Flame, badge: '🔥 META' },
    { id: 'leaderboard', label: 'Challenger Sıralama', icon: Trophy, emoji: '🏆' },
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
    <aside className="hidden lg:flex w-64 bg-[#101318] border-r border-white/[0.07] flex-col justify-between p-3 select-none flex-shrink-0">
      <div className="overflow-y-auto space-y-4">
        {/* Game Switcher Tabs */}
        <div>
          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2 px-1">
            🎮 Oyun Seçimi
          </p>
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#090B0E] rounded-md border border-white/[0.07]">
            {gameList.map((g) => {
              const Icon = g.icon;
              const isSelected = activeGame === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  disabled={Boolean(g.disabled)}
                  title={g.disabled ? `${g.name} — Yakında` : g.name}
                  onClick={() => {
                    if (g.disabled) return;
                    setActiveGame(g.id);
                    setActiveTab('overview');
                  }}
                  className={`flex items-center justify-between gap-1 py-2 px-2 rounded text-xs font-bold transition relative ${
                    g.disabled
                      ? 'text-slate-600 opacity-45 cursor-not-allowed'
                      : isSelected
                      ? `bg-[#1C212B] text-white border ${g.activeBorder || 'border-white/15'} cursor-pointer`
                      : 'text-slate-400 hover:text-white hover:bg-[#151921] cursor-pointer'
                  }`}
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${isSelected ? (g.accent || 'text-[#FF4655]') : ''}`} />
                    <span className="truncate">{g.name}</span>
                  </span>
                  {g.live && (
                    <span className="relative flex h-1.5 w-1.5 flex-shrink-0">
                      {isSelected && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22C55E] opacity-75" />}
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#22C55E]" />
                    </span>
                  )}
                  {g.beta && (
                    <span className="text-[8px] px-1 rounded bg-white/[0.04] text-slate-500 font-bold">
                      BETA
                    </span>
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
              ⚡ Valorant Araçları
            </p>
            <nav className="space-y-1">
              {valorantFreeItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTabClick(item)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition cursor-pointer ${
                      isActive
                        ? 'bg-[#1C212B] text-white border-l-2 border-l-[#FF4655] font-semibold'
                        : 'text-slate-300 hover:bg-[#151921] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-4 h-4 stroke-[1.5] flex-shrink-0 ${isActive ? 'text-[#FF4655]' : 'text-slate-400'}`} />
                      <span className="truncate">{item.label}</span>
                    </div>
                    {item.badge ? (
                      <span
                        className={`flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded font-bold flex-shrink-0 ${
                          item.badgeTone === 'hot'
                            ? 'bg-[#FF4655]/15 text-[#FF4655] border border-[#FF4655]/30'
                            : 'bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30'
                        }`}
                      >
                        {item.pulse && (
                          <span className="relative flex h-1.5 w-1.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22C55E] opacity-75" />
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#22C55E]" />
                          </span>
                        )}
                        <span>{item.badge}</span>
                      </span>
                    ) : item.emoji ? (
                      <span className="text-xs opacity-80">{item.emoji}</span>
                    ) : null}
                  </button>
                );
              })}
            </nav>

            {/* VIP / PRO Section (For Valorant) */}
            <div className="mt-4 pt-3 border-t border-white/[0.06]">
              <p className="text-[10px] uppercase font-bold text-[#E5A93C] tracking-wider mb-2 px-1 flex items-center gap-1.5">
                <span>👑</span>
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
                      type="button"
                      onClick={() => handleTabClick(item)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition cursor-pointer ${
                        isActive
                          ? 'bg-[#1C212B] text-[#E5A93C] border-l-2 border-l-[#E5A93C] font-bold'
                          : 'text-slate-300 hover:bg-[#151921] hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className={`w-4 h-4 stroke-[1.5] flex-shrink-0 ${isActive ? 'text-[#E5A93C]' : 'text-[#E5A93C]/80'}`} />
                        <span className="truncate">{item.label}</span>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {isLocked && <Lock className="w-3 h-3 text-[#E5A93C]/80" />}
                        <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-[#E5A93C]/15 text-[#E5A93C] border border-[#E5A93C]/30">
                          {item.badge || 'VIP'}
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
            <p className="text-[10px] uppercase font-bold text-[#E5A93C] tracking-wider mb-2 px-1">
              ⚔️ League of Legends
            </p>
            <nav className="space-y-1">
              {lolMenuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTabClick(item)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition cursor-pointer ${
                      isActive
                        ? 'bg-[#1C212B] text-white border-l-2 border-l-[#E5A93C] font-semibold'
                        : 'text-slate-300 hover:bg-[#151921] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-4 h-4 stroke-[1.5] flex-shrink-0 ${isActive ? 'text-[#E5A93C]' : 'text-slate-400'}`} />
                      <span className="truncate">{item.label}</span>
                    </div>
                    {item.badge ? (
                      <span
                        className={`flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded font-bold flex-shrink-0 ${
                          item.pulse
                            ? 'bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30'
                            : 'bg-[#E5A93C]/15 text-[#E5A93C] border border-[#E5A93C]/30'
                        }`}
                      >
                        {item.pulse && (
                          <span className="relative flex h-1.5 w-1.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22C55E] opacity-75" />
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#22C55E]" />
                          </span>
                        )}
                        <span>{item.badge}</span>
                      </span>
                    ) : item.emoji ? (
                      <span className="text-xs opacity-80">{item.emoji}</span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </div>
        ) : (
          <div className="p-3 rounded-lg bg-[#151921] border border-white/[0.07] text-xs text-slate-400 space-y-1">
            <p className="font-semibold text-white">⚡ Canlı Hub Aktif</p>
            <p className="text-[11px] leading-relaxed">
              Bu oyundaki tüm lider tabloları ve oyuncu arama motoru anlık olarak çalışmaktadır.
            </p>
          </div>
        )}
      </div>

      {/* Bottom Footer & Settings */}
      <div className="pt-3 border-t border-white/[0.06] space-y-2">
        {!isPro && (
          <div
            onClick={onOpenUpgrade}
            className="p-3 rounded-lg bg-[#151921] border border-[#E5A93C]/30 text-[11px] cursor-pointer hover:bg-[#1C212B] hover:border-[#E5A93C]/60 transition"
          >
            <div className="flex items-center gap-1.5 text-[#E5A93C] font-bold mb-1">
              <span>👑</span>
              <span>VIP Kulübüne Katıl</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Sesli AI Espor Koçu, tüm VIP Lineup&apos;lar ve sınırsız 1v1 Çarkı Google hesabına anında açılır.
            </p>
          </div>
        )}

        {/* Admin Lisans Masası */}
        {isAdminUnlocked && (
          <button
            type="button"
            onClick={onOpenKeyGenerator}
            className="w-full flex items-center justify-between px-3 py-2 rounded-md text-xs bg-[#151921] border border-[#E5A93C]/30 text-[#E5A93C] hover:bg-[#1C212B] transition font-bold cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <KeyRound className="w-3.5 h-3.5 text-[#E5A93C]" />
              <span>Lisans Masası (Admin)</span>
            </div>
            <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#E5A93C]/20 text-[#E5A93C] font-mono">
              YÖNET
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenSettings}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs text-slate-300 hover:bg-[#151921] hover:text-white transition cursor-pointer"
        >
          <Settings className="w-4 h-4 text-slate-400 stroke-[1.5]" />
          <span>⚙️ Ayarlar & Güvenlik</span>
        </button>
      </div>
    </aside>
  );
}
