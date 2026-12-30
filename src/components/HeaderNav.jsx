import React, { useState, useEffect } from 'react';
import {
  Crosshair,
  Swords,
  Bomb,
  Gamepad2,
  Flame,
  Gauge,
  Bell,
  User,
  Settings,
  Minus,
  Square,
  X,
  Search,
  MonitorDown,
  CheckCheck,
  LogOut,
  Link2,
  ShieldCheck
} from 'lucide-react';
import { getT } from '../services/i18n';
import {
  getPersonalizedNotifications,
  markAllUserNotificationsRead
} from '../services/notificationService';
import { getActiveProfileFrame } from '../services/frameService';

export default function HeaderNav({
  activeGame,
  setActiveGame,
  activeView,
  setActiveView,
  activeTab,
  setActiveTab,
  license,
  onOpenUpgrade,
  onOpenLogin,
  onOpenSettings,
  onSecretAdminUnlock,
  lang = 'tr',
  onChangeLang,
  onQuickSearch,
  theme = 'crimson',
  onChangeTheme,
  onOpenCommandSearch
}) {
  const [isDesktop, setIsDesktop] = useState(false);
  const [secretClicks, setSecretClicks] = useState(0);
  const [navSearch, setNavSearch] = useState('');
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);

  const [notifications, setNotifications] = useState(() => getPersonalizedNotifications(license));

  useEffect(() => {
    const refresh = () => setNotifications(getPersonalizedNotifications(license));
    refresh();
    window.addEventListener('wingman:notif', refresh);
    return () => window.removeEventListener('wingman:notif', refresh);
  }, [license]);

  const [linkedAccount, setLinkedAccount] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('wingman_user_account_v1') || '{"riotId":"","steamId":"","eaId":""}');
    } catch {
      return { riotId: '', steamId: '', eaId: '' };
    }
  });
  const [accSavedMsg, setAccSavedMsg] = useState('');

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllNotifsRead = () => {
    markAllUserNotificationsRead();
    setNotifications(getPersonalizedNotifications(license));
  };

  const handleSaveAccount = (e) => {
    e.preventDefault();
    try { localStorage.setItem('wingman_user_account_v1', JSON.stringify(linkedAccount)); } catch (_) {}
    setAccSavedMsg('Hesap bağlantıları kaydedildi!');
    setTimeout(() => setAccSavedMsg(''), 2000);
  };

  const handleSignOutAccount = () => {
    const empty = { riotId: '', steamId: '', eaId: '' };
    setLinkedAccount(empty);
    try { localStorage.removeItem('wingman_user_account_v1'); } catch (_) {}
    setIsAccountOpen(false);
  };

  const t = getT(lang);

  useEffect(() => {
    if (window.electronAPI && window.electronAPI.isDesktop) {
      setIsDesktop(true);
    }
  }, []);

  const handleLogoClick = () => {
    setActiveView('home');
    const next = secretClicks + 1;
    setSecretClicks(next);
    if (next >= 5) {
      setSecretClicks(0);
      if (onSecretAdminUnlock) onSecretAdminUnlock();
    }
  };

  const handleNavSearchSubmit = (e) => {
    e.preventDefault();
    if (navSearch.trim() && onQuickSearch) {
      onQuickSearch(navSearch.trim());
      setNavSearch('');
    }
  };

  const handleMinimize = () => {
    if (window.electronAPI) window.electronAPI.minimize();
  };
  const handleMaximize = () => {
    if (window.electronAPI) window.electronAPI.maximize();
  };
  const handleClose = () => {
    if (window.electronAPI) window.electronAPI.close();
  };

  const isPro = license?.isPro;
  const [activeFrame, setActiveFrame] = useState(() => getActiveProfileFrame(license));

  useEffect(() => {
    setActiveFrame(getActiveProfileFrame(license));
  }, [license]);

  useEffect(() => {
    const onFrameChanged = () => setActiveFrame(getActiveProfileFrame(license));
    window.addEventListener('wingman-frame-changed', onFrameChanged);
    return () => window.removeEventListener('wingman-frame-changed', onFrameChanged);
  }, [license]);

  const games = [
    { id: 'valorant', name: 'Valorant', icon: Crosshair, color: 'text-[#F04D59]', live: true },
    { id: 'lol', name: 'League of Legends', icon: Swords, color: 'text-[#E5A93C]', live: true },
    { id: 'cs2', name: 'CS2', icon: Bomb, color: 'text-amber-500', beta: true, disabled: true },
    { id: 'fortnite', name: 'Fortnite', icon: Gamepad2, color: 'text-purple-400', beta: true, disabled: true },
    { id: 'apex', name: 'Apex Legends', icon: Flame, color: 'text-rose-400', beta: true, disabled: true },
    { id: 'rocketleague', name: 'Rocket League', icon: Gauge, color: 'text-cyan-400', beta: true, disabled: true }
  ];

  return (
    <header className="bg-[#101318] border-b border-white/[0.07] select-none z-50">
      {/* ROW 1: Single crisp 52px Esports Header */}
      <div className="h-[52px] flex items-center justify-between gap-2 px-3 sm:px-4 text-xs border-b border-white/[0.05] titlebar-drag-region">
        {/* Left: WINGMAN.GG Logo & Games List */}
        <div className="flex items-center gap-3 min-w-0 flex-1 titlebar-no-drag overflow-x-auto no-scrollbar">
          <div
            onClick={handleLogoClick}
            className="flex items-center gap-2 cursor-pointer flex-shrink-0 group"
            title="WINGMAN.GG — Esports Analytics"
          >
            <img
              src="./icon.png"
              alt="WINGMAN.GG"
              className="w-6 h-6 rounded-md object-cover border border-white/10"
            />
            <span className="font-black text-white text-lg tracking-wider font-['Teko'] uppercase leading-none">
              WINGMAN<span className="text-[#E63946]">.GG</span>
            </span>
          </div>

          <div className="flex items-center gap-1">
            {games.map((g) => {
              const Icon = g.icon;
              const isSelected = activeView === 'game' && activeGame === g.id;

              return (
                <button
                  key={g.id}
                  type="button"
                  disabled={Boolean(g.disabled)}
                  title={g.disabled ? `${g.name} — Beta (Yakında)` : g.name}
                  onClick={() => {
                    if (g.disabled) return;
                    setActiveGame(g.id);
                    setActiveView('game');
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition whitespace-nowrap ${
                    g.disabled
                      ? 'text-slate-600 opacity-50 cursor-not-allowed'
                      : isSelected
                      ? 'bg-[#1C212B] text-white font-bold border-b-2 border-[#E63946] rounded-b-none cursor-pointer'
                      : 'text-slate-400 hover:text-white hover:bg-[#151921] cursor-pointer'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${g.color}`} />
                  <span className="hidden sm:inline">{g.name}</span>
                  {g.live && (
                    <span className="relative flex h-1.5 w-1.5 ml-0.5" title="Canlı API Aktif">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
                    </span>
                  )}
                  {g.beta && (
                    <span className="hidden xl:inline text-[8px] px-1 py-0.2 rounded bg-amber-500/15 text-amber-300 border border-amber-500/25 font-black uppercase">
                      BETA
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Theme Switcher + TR/EN Language Toggle + Get Premium + Red Sign In + Window Controls */}
        <div className="flex items-center gap-2 titlebar-no-drag flex-shrink-0">
          {/* 1-Click Accent Theme Switcher */}
          <div
            className="hidden sm:flex items-center gap-1 bg-[#090B0E] border border-white/[0.08] rounded-md px-1.5 py-1"
            title="Tema Rengini Değiştir"
          >
            {[
              { id: 'crimson', color: '#e63946', label: 'WINGMAN Kırmızı' },
              { id: 'cyber', color: '#06b6d4', label: 'Siber Mavi' },
              { id: 'gold', color: '#eab308', label: 'Altın Şampiyon' }
            ].map((th) => (
              <button
                key={th.id}
                type="button"
                onClick={() => onChangeTheme && onChangeTheme(th.id)}
                title={th.label}
                className={`w-3.5 h-3.5 rounded-full transition cursor-pointer ${
                  theme === th.id ? 'ring-2 ring-white scale-110' : 'opacity-50 hover:opacity-100'
                }`}
                style={{ backgroundColor: th.color }}
              />
            ))}
          </div>

          {/* Auto/Manual Language Switcher */}
          <div
            className="flex items-center bg-[#090B0E] border border-white/[0.08] rounded-md p-0.5 text-[10px] font-black"
            title={lang === 'tr' ? 'Dil: Türkçe (Yurt dışı kullanıcılar için otomatik EN)' : 'Language: English'}
          >
            <button
              type="button"
              onClick={() => onChangeLang && onChangeLang('tr')}
              className={`px-2 py-0.5 rounded transition cursor-pointer ${
                lang === 'tr' ? 'bg-[#252B37] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              TR
            </button>
            <button
              type="button"
              onClick={() => onChangeLang && onChangeLang('en')}
              className={`px-2 py-0.5 rounded transition cursor-pointer ${
                lang === 'en' ? 'bg-[#252B37] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

          {/* VIP Membership Button */}
          <button
            type="button"
            onClick={() => setActiveView('premium')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-extrabold transition cursor-pointer ${
              isPro
                ? 'bg-[#151921] text-[#E5A93C] border border-[#E5A93C]/40 hover:bg-[#1C212B]'
                : 'bg-[#E5A93C] hover:bg-[#d4972a] text-black'
            }`}
          >
            <span>👑</span>
            <span>{isPro ? `${license.tier || 'VIP'}` : 'VIP Al'}</span>
            {isPro && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-pulse" />
            )}
          </button>

          {/* Interactive Notification Bell + Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsNotifOpen((v) => !v);
                setIsAccountOpen(false);
              }}
              className="relative p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-[#1C212B] cursor-pointer transition"
              title="Bildirim Merkezi"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#E63946] text-[9px] text-white font-black flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-lg bg-[#151921] border border-white/[0.08] shadow-2xl z-[80] overflow-hidden animate-fade-in">
                <div className="px-4 py-3 bg-[#101318] border-b border-white/[0.07] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-slate-300" />
                    <span className="text-xs font-black text-white uppercase tracking-wider">🔔 Bildirim Merkezi</span>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotifsRead}
                      className="flex items-center gap-1 text-[10px] font-bold text-[#E5A93C] hover:text-amber-300 cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Tümünü Okundu Yap</span>
                    </button>
                  )}
                </div>
                <div className="divide-y divide-white/[0.06] max-h-80 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        const next = notifications.map((item) => (item.id === n.id ? { ...item, unread: false } : item));
                        setNotifications(next);
                        try { localStorage.setItem('wingman_notifs_v2', JSON.stringify(next)); } catch (_) {}
                      }}
                      className={`p-3.5 hover:bg-[#1C212B] transition cursor-pointer ${n.unread ? 'bg-white/[0.03]' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {n.unread && <span className="w-1.5 h-1.5 rounded-full bg-[#E63946] flex-shrink-0" />}
                          <span className="text-xs font-bold text-white">{n.title}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 whitespace-nowrap tabular-nums">{n.time}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{n.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Interactive Account / VIP Member / Sign In Panel */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsAccountOpen((v) => !v);
                setIsNotifOpen(false);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-[#252B37] border text-slate-100 text-xs font-semibold transition cursor-pointer ${activeFrame.pillClass}`}
              style={{ boxShadow: activeFrame.id !== 'default' ? activeFrame.glowStyle : undefined }}
            >
              <User className="w-3.5 h-3.5 stroke-[1.75] flex-shrink-0" style={{ color: activeFrame.accentColor }} />
              {activeFrame.badge && (
                <span className="text-[10px] font-black leading-none" style={{ color: activeFrame.accentColor }}>
                  {activeFrame.badge}
                </span>
              )}
              <span className="hidden md:inline max-w-[115px] truncate">
                {linkedAccount.riotId
                  ? linkedAccount.riotId.split('#')[0]
                  : license?.googleEmail
                    ? license.googleEmail.split('@')[0]
                    : t.signIn}
              </span>
            </button>

            {isAccountOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-lg bg-[#151921] border border-white/10 shadow-2xl z-[80] overflow-hidden">
                <div className="p-3.5 bg-[#101318] border-b border-white/[0.07] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img
                      src="./icon.png"
                      alt="WINGMAN.GG"
                      className={`w-9 h-9 rounded-md object-cover ${activeFrame.ringClass}`}
                      style={{ boxShadow: activeFrame.glowStyle }}
                    />
                    <div>
                      <div className="text-xs font-black text-white">
                        {linkedAccount.riotId || 'WINGMAN.GG Hesabı'}
                      </div>
                      <div className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" />
                        <span>
                          {isPro
                            ? `${license.tier || 'VIP'} Üyelik Aktif`
                            : license?.googleEmail
                              ? license.googleEmail
                              : 'Ücretsiz Ziyaretçi'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAccountOpen(false)}
                    className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {onOpenLogin && (
                  <div className="px-4 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAccountOpen(false);
                        onOpenLogin();
                      }}
                      className="w-full py-2 px-3 rounded-md bg-[#101318] hover:bg-[#1C212B] border border-white/[0.08] text-xs font-bold text-white flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <span className="w-4 h-4 rounded-full bg-white text-[#090B0E] font-black text-[10px] flex items-center justify-center">G</span>
                      <span>
                        {license?.googleEmail ? 'Google Hesabını Değiştir' : 'Google ile Giriş Yap'}
                      </span>
                    </button>
                    <a
                      href="/api/rso?action=login"
                      className="mt-2 w-full py-2 px-3 rounded-md bg-[#E63946]/15 hover:bg-[#E63946]/25 border border-[#E63946]/40 text-xs font-bold text-[#F04D59] hover:text-white flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <span>🎮</span>
                      <span>{lang === 'en' ? 'Sign in with Riot (RSO)' : 'Riot Hesabıyla Giriş Yap (RSO)'}</span>
                    </a>
                  </div>
                )}

                <form onSubmit={handleSaveAccount} className="p-4 space-y-2.5 text-xs">
                  <div className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                    <Link2 className="w-3 h-3 text-slate-400" />
                    <span>Bağlı Oyun Hesapları</span>
                  </div>
                  <input
                    type="text"
                    value={linkedAccount.riotId}
                    onChange={(e) => setLinkedAccount((p) => ({ ...p, riotId: e.target.value }))}
                    placeholder="Riot ID (örn: Lovesick#1999)"
                    className="w-full bg-[#090B0E] border border-white/[0.08] rounded-md px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#E63946]"
                  />
                  <input
                    type="text"
                    value={linkedAccount.steamId}
                    onChange={(e) => setLinkedAccount((p) => ({ ...p, steamId: e.target.value }))}
                    placeholder="Steam Adı / SteamID64"
                    className="w-full bg-[#090B0E] border border-white/[0.08] rounded-md px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#E5A93C]"
                  />
                  <input
                    type="text"
                    value={linkedAccount.eaId}
                    onChange={(e) => setLinkedAccount((p) => ({ ...p, eaId: e.target.value }))}
                    placeholder="EA / Origin ID (Apex)"
                    className="w-full bg-[#090B0E] border border-white/[0.08] rounded-md px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#E63946]"
                  />
                  {accSavedMsg && <div className="text-[11px] font-bold text-[#22C55E]">{accSavedMsg}</div>}
                  <button
                    type="submit"
                    className="w-full py-2 rounded-md bg-[#E63946] hover:bg-[#CF2E3B] text-white font-bold text-xs transition cursor-pointer"
                  >
                    ⚡ Hesapları Kaydet
                  </button>
                </form>

                <div className="px-4 pb-3 pt-1 border-t border-white/[0.06] flex flex-col gap-1.5 text-xs">
                  {linkedAccount.riotId && (
                    <button
                      type="button"
                      onClick={() => {
                        if (onQuickSearch) onQuickSearch(linkedAccount.riotId);
                        setIsAccountOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-md bg-[#1C212B] hover:bg-[#262C3A] text-white font-semibold transition cursor-pointer"
                    >
                      🎮 Valorant Profilime Git ({linkedAccount.riotId})
                    </button>
                  )}
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAccountOpen(false);
                        onOpenSettings();
                      }}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md bg-[#101318] hover:bg-[#1C212B] border border-white/[0.07] text-slate-200 font-bold transition cursor-pointer"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      <span>Ayarlar</span>
                    </button>
                    {(linkedAccount.riotId || linkedAccount.steamId || linkedAccount.eaId) && (
                      <button
                        type="button"
                        onClick={handleSignOutAccount}
                        className="px-3 py-2 rounded-md bg-white/[0.06] hover:bg-[#E63946] text-slate-300 hover:text-white font-bold transition cursor-pointer"
                        title="Bağlı hesapları temizle"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Desktop Window Controls */}
          {isDesktop && (
            <div className="flex items-center gap-1 pl-2 border-l border-white/10">
              <button
                type="button"
                onClick={handleMinimize}
                className="p-1 text-slate-400 hover:text-white hover:bg-white/10 rounded transition"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleMaximize}
                className="p-1 text-slate-400 hover:text-white hover:bg-white/10 rounded transition"
              >
                <Square className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="p-1 text-slate-400 hover:text-white hover:bg-red-600 rounded transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ROW 2: Sub-Header Navigation */}
      <div className="h-10 px-3 sm:px-4 flex items-center justify-between gap-3 text-xs bg-[#0B0E14] border-b border-white/[0.06] titlebar-no-drag">
        <div className="flex items-center gap-3.5 h-full min-w-0 flex-1 overflow-x-auto no-scrollbar titlebar-no-drag">
          {/* Compact Inline Search Box + Ctrl+K Hint */}
          <form onSubmit={handleNavSearchSubmit} className="relative hidden md:flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
            <input
              type="text"
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder={lang === 'tr' ? 'Ara (Nick#TR1)...' : 'Search...'}
              className="w-40 focus:w-52 transition-all bg-[#151921] border border-white/[0.08] rounded-md pl-8 pr-12 py-1 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-[#E63946]"
            />
            <button
              type="button"
              onClick={() => onOpenCommandSearch && onOpenCommandSearch()}
              title="Hızlı Arama Penceresi (Ctrl + K)"
              className="absolute right-1.5 px-1.5 py-0.5 rounded bg-[#1C212B] hover:bg-[#262C3A] border border-white/10 text-[9px] font-mono font-bold text-slate-300 cursor-pointer transition"
            >
              Ctrl+K
            </button>
          </form>

          <button
            type="button"
            onClick={() => setActiveView('home')}
            className={`h-full flex items-center font-semibold transition border-b-2 whitespace-nowrap cursor-pointer ${
              activeView === 'home'
                ? 'text-white border-[#E63946] font-bold'
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            {t.home}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveView('game');
              setActiveGame('valorant');
              if (setActiveTab) setActiveTab('leaderboard');
            }}
            className={`h-full flex items-center gap-1 font-semibold transition border-b-2 whitespace-nowrap cursor-pointer ${
              activeView === 'game' && activeTab === 'leaderboard'
                ? 'text-white border-[#E63946] font-bold'
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            <span>🏆</span>
            <span>{t.leaderboards}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveView('game');
              setActiveGame('valorant');
              if (setActiveTab) setActiveTab('lineups');
            }}
            className={`h-full flex items-center font-semibold transition border-b-2 whitespace-nowrap cursor-pointer ${
              activeView === 'game' && activeTab === 'lineups'
                ? 'text-white border-[#E63946] font-bold'
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            {t.lineups}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveView('game');
              setActiveGame('valorant');
              if (setActiveTab) setActiveTab('live');
            }}
            className={`h-full flex items-center gap-1.5 font-semibold transition border-b-2 whitespace-nowrap cursor-pointer ${
              activeView === 'game' && activeTab === 'live'
                ? 'text-white border-[#E63946] font-bold'
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
            </span>
            <span>{t.rankMe}</span>
            <span className="text-[9px] px-1.5 py-0.2 rounded bg-white/[0.06] text-amber-300 border border-white/10 font-bold uppercase">
              🔥 {t.newBadge}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveView('game');
              setActiveGame('valorant');
              if (setActiveTab) setActiveTab('aicoach');
            }}
            className={`h-full flex items-center gap-1 font-semibold transition border-b-2 whitespace-nowrap cursor-pointer ${
              activeView === 'game' && activeTab === 'aicoach'
                ? 'text-white border-[#E63946] font-bold'
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            <span>🤖</span>
            <span>{t.insights}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveView('game');
              setActiveGame('valorant');
              if (setActiveTab) setActiveTab('crosshairs');
            }}
            className={`h-full flex items-center font-semibold transition border-b-2 whitespace-nowrap cursor-pointer ${
              activeView === 'game' && activeTab === 'crosshairs'
                ? 'text-white border-[#E63946] font-bold'
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            {t.crosshairs}
          </button>

          <button
            type="button"
            onClick={() => setActiveView('maps')}
            className={`h-full flex items-center gap-1 font-bold transition border-b-2 whitespace-nowrap cursor-pointer ${
              activeView === 'maps'
                ? 'text-white border-[#E63946]'
                : 'text-slate-300 border-transparent hover:text-white'
            }`}
          >
            <span>🗺️</span>
            <span>{t.maps2d}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('prolab')}
            className={`h-full flex items-center gap-1 font-bold transition border-b-2 whitespace-nowrap cursor-pointer ${
              activeView === 'prolab'
                ? 'text-cyan-300 border-cyan-400'
                : 'text-cyan-300/85 border-transparent hover:text-cyan-200'
            }`}
          >
            <span>⚡</span>
            <span>Pro Lab</span>
            <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-black uppercase">
              YENİ
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('premium')}
            className={`h-full flex items-center gap-1 font-bold transition border-b-2 whitespace-nowrap cursor-pointer ${
              activeView === 'premium'
                ? 'text-[#E5A93C] border-[#E5A93C]'
                : 'text-[#E5A93C]/85 border-transparent hover:text-[#E5A93C]'
            }`}
          >
            <span>👑</span>
            <span>{t.premium}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('download')}
            className={`hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-bold text-[11px] whitespace-nowrap transition cursor-pointer ${
              activeView === 'download'
                ? 'bg-[#1C212B] border-white/25 text-white'
                : 'bg-[#151921] hover:bg-[#1C212B] border-white/[0.08] text-slate-200'
            }`}
          >
            <MonitorDown className="w-3.5 h-3.5 text-slate-300" />
            <span>{t.getApps}</span>
          </button>
        </div>

        {/* Right: Settings */}
        <div className="flex items-center gap-3 text-slate-400 text-[11px] flex-shrink-0 titlebar-no-drag">
          <button
            type="button"
            onClick={onOpenSettings}
            className="hover:text-white flex items-center gap-1 transition cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>{t.settings}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
