import React, { useState, useEffect } from 'react';
import {
  Crosshair,
  Swords,
  Bomb,
  Gamepad2,
  Flame,
  Gauge,
  Crown,
  Bell,
  User,
  Settings,
  Minus,
  Square,
  X,
  Map,
  Search,
  MonitorDown,
  Globe,
  Palette,
  CheckCheck,
  LogOut,
  Link2,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { getT } from '../services/i18n';
import {
  getPersonalizedNotifications,
  markAllUserNotificationsRead
} from '../services/notificationService';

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
    window.addEventListener('bozkurt:notif', refresh);
    return () => window.removeEventListener('bozkurt:notif', refresh);
  }, [license]);

  const [linkedAccount, setLinkedAccount] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bozkurt_user_account_v1') || '{"riotId":"","steamId":"","eaId":""}');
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
    try { localStorage.setItem('bozkurt_user_account_v1', JSON.stringify(linkedAccount)); } catch (_) {}
    setAccSavedMsg('Hesap bağlantıları kaydedildi!');
    setTimeout(() => setAccSavedMsg(''), 2000);
  };

  const handleSignOutAccount = () => {
    const empty = { riotId: '', steamId: '', eaId: '' };
    setLinkedAccount(empty);
    try { localStorage.removeItem('bozkurt_user_account_v1'); } catch (_) {}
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

  const games = [
    { id: 'valorant', name: 'Valorant', icon: Crosshair, color: 'text-red-500' },
    { id: 'lol', name: 'League of Legends', icon: Swords, color: 'text-yellow-400' },
    { id: 'cs2', name: 'CS2', icon: Bomb, color: 'text-amber-500', beta: true, disabled: true },
    { id: 'fortnite', name: 'Fortnite', icon: Gamepad2, color: 'text-purple-400', beta: true, disabled: true },
    { id: 'apex', name: 'Apex Legends', icon: Flame, color: 'text-rose-400', beta: true, disabled: true },
    { id: 'rocketleague', name: 'Rocket League', icon: Gauge, color: 'text-cyan-400', beta: true, disabled: true }
  ];

  return (
    <header className="bg-[#0b0e14] border-b border-white/10 select-none z-50">
      {/* ROW 1: WINGMAN.GG Logo + Game Selector + Language Switcher + Get Premium + Red Sign In */}
      <div className="h-11 flex items-center justify-between px-3 sm:px-4 text-xs border-b border-white/5 titlebar-drag-region">
        {/* Left: WINGMAN.GG Logo & Games List */}
        <div className="flex items-center gap-4 titlebar-no-drag overflow-x-auto no-scrollbar">
          <div
            onClick={handleLogoClick}
            className="flex items-center gap-2 cursor-pointer flex-shrink-0 group"
            title="WINGMAN.GG — Esports Analytics & Live Companion"
          >
            <img
              src="./icon.png"
              alt="WINGMAN.GG"
              className="w-7 h-7 rounded-lg shadow-[0_0_14px_rgba(239,68,68,0.65)] group-hover:scale-105 transition object-cover"
            />
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-white text-base tracking-wider font-['Teko'] uppercase leading-none">
                WINGMAN<span className="text-red-500">.GG</span>
              </span>
            </div>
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
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition whitespace-nowrap ${
                    g.disabled
                      ? 'text-slate-500 opacity-55 cursor-not-allowed'
                      : isSelected
                      ? 'bg-white/10 text-white font-bold border-b-2 border-red-500 cursor-pointer'
                      : 'text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${g.color}`} />
                  <span className="hidden sm:inline">{g.name}</span>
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
          {/* 1-Click Accent Theme Switcher (BOZKURT Kırmızı / Siber Mavi / Altın) */}
          <div
            className="hidden sm:flex items-center gap-1 bg-black/50 border border-white/10 rounded-lg px-1.5 py-1"
            title="Tema Rengini Değiştir"
          >
            {[
              { id: 'crimson', color: '#ff4655', label: 'WINGMAN Kırmızı' },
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

          {/* Auto/Manual Language Switcher (TR for Turkey, EN for Abroad) */}
          <div
            className="flex items-center bg-black/50 border border-white/10 rounded-lg p-0.5 text-[10px] font-black"
            title={lang === 'tr' ? 'Dil: Türkçe (Yurt dışı kullanıcılar için otomatik EN)' : 'Language: English'}
          >
            <button
              type="button"
              onClick={() => onChangeLang && onChangeLang('tr')}
              className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
                lang === 'tr' ? 'bg-val-red text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              TR
            </button>
            <button
              type="button"
              onClick={() => onChangeLang && onChangeLang('en')}
              className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
                lang === 'en' ? 'bg-val-red text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

          {/* Gold Get Premium Button */}
          <button
            type="button"
            onClick={() => setActiveView('premium')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black transition shadow-lg cursor-pointer ${
              isPro
                ? 'bg-gradient-to-r from-yellow-500/20 to-amber-500/20 text-yellow-400 border border-yellow-500/40 hover:bg-yellow-500/30'
                : 'bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-black shadow-[0_0_15px_rgba(234,179,8,0.4)]'
            }`}
          >
            <Crown className="w-3 h-3 text-yellow-300" />
            <span>{isPro ? `${license.tier || 'VIP'} ${t.vipActive}` : t.getPremium}</span>
          </button>

          {/* Interactive Notification Bell + Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsNotifOpen((v) => !v);
                setIsAccountOpen(false);
              }}
              className="relative p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer transition"
              title="Bildirim Merkezi"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-val-red text-[9px] text-white font-black flex items-center justify-center shadow">
                  {unreadCount}
                </span>
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-[#0d121c] border border-white/15 shadow-2xl z-[80] overflow-hidden animate-fade-in">
                <div className="px-4 py-3 bg-[#090d16] border-b border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-val-red" />
                    <span className="text-xs font-black text-white uppercase tracking-wider">Bildirim Merkezi</span>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotifsRead}
                      className="flex items-center gap-1 text-[10px] font-bold text-cyan-400 hover:text-cyan-300 cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Tümünü Okundu Yap</span>
                    </button>
                  )}
                </div>
                <div className="divide-y divide-white/5 max-h-80 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        const next = notifications.map((item) => (item.id === n.id ? { ...item, unread: false } : item));
                        setNotifications(next);
                        try { localStorage.setItem('bozkurt_notifs_v2', JSON.stringify(next)); } catch (_) {}
                      }}
                      className={`p-3.5 hover:bg-white/[0.04] transition cursor-pointer ${n.unread ? 'bg-val-red/[0.05]' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {n.unread && <span className="w-2 h-2 rounded-full bg-val-red flex-shrink-0" />}
                          <span className="text-xs font-black text-white">{n.title}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 whitespace-nowrap">{n.time}</span>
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
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ff4655] hover:bg-red-600 text-white text-xs font-extrabold transition shadow-[0_0_12px_rgba(255,70,85,0.45)] cursor-pointer"
            >
              <User className="w-3.5 h-3.5 text-white" />
              <span className="hidden md:inline">
                {linkedAccount.riotId ? linkedAccount.riotId.split('#')[0] : isPro ? t.vipMember : t.signIn}
              </span>
            </button>

            {isAccountOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-[#0d121c] border border-white/15 shadow-2xl z-[80] overflow-hidden animate-fade-in">
                <div className="p-4 bg-gradient-to-r from-[#170c12] via-[#0d121c] to-[#0a101d] border-b border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img src="./icon.png" alt="WINGMAN.GG" className="w-10 h-10 rounded-xl border border-val-red/40 object-cover" />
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
                      className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-extrabold text-white flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <span className="text-cyan-400 font-black">G</span>
                      <span>
                        {license?.googleEmail ? 'Google Hesabını Değiştir' : 'Google ile Giriş Yap'}
                      </span>
                    </button>
                  </div>
                )}

                <form onSubmit={handleSaveAccount} className="p-4 space-y-2.5 text-xs">
                  <div className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                    <Link2 className="w-3 h-3 text-val-red" />
                    <span>Bağlı Oyun Hesapları</span>
                  </div>
                  <input
                    type="text"
                    value={linkedAccount.riotId}
                    onChange={(e) => setLinkedAccount((p) => ({ ...p, riotId: e.target.value }))}
                    placeholder="Riot ID (örn: Lovesick#1999)"
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-val-red"
                  />
                  <input
                    type="text"
                    value={linkedAccount.steamId}
                    onChange={(e) => setLinkedAccount((p) => ({ ...p, steamId: e.target.value }))}
                    placeholder="Steam Adı / SteamID64"
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                  <input
                    type="text"
                    value={linkedAccount.eaId}
                    onChange={(e) => setLinkedAccount((p) => ({ ...p, eaId: e.target.value }))}
                    placeholder="EA / Origin ID (Apex)"
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-red-400"
                  />
                  {accSavedMsg && <div className="text-[11px] font-bold text-emerald-400">{accSavedMsg}</div>}
                  <button
                    type="submit"
                    className="w-full py-2 rounded-lg bg-val-red hover:bg-red-600 text-white font-black text-xs transition cursor-pointer"
                  >
                    Hesapları Kaydet
                  </button>
                </form>

                <div className="px-4 pb-3 pt-1 border-t border-white/5 flex flex-col gap-1.5 text-xs">
                  {linkedAccount.riotId && (
                    <button
                      type="button"
                      onClick={() => {
                        if (onQuickSearch) onQuickSearch(linkedAccount.riotId);
                        setIsAccountOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white font-bold transition cursor-pointer"
                    >
                      🎯 Valorant Profilime Git ({linkedAccount.riotId})
                    </button>
                  )}
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAccountOpen(false);
                        onOpenSettings();
                      }}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 font-bold transition cursor-pointer"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      <span>Ayarlar</span>
                    </button>
                    {(linkedAccount.riotId || linkedAccount.steamId || linkedAccount.eaId) && (
                      <button
                        type="button"
                        onClick={handleSignOutAccount}
                        className="px-3 py-2 rounded-lg bg-val-red/15 hover:bg-val-red text-val-red hover:text-white font-bold transition cursor-pointer"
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

      {/* ROW 2: Tracker.gg Valorant Sub-Header (Search + Home + Leaderboards + Lineups + Premier + Rank Me + LFG + Insights + Crosshairs + Premium + OBS + Get Apps) */}
      <div className="h-10 px-3 sm:px-4 flex items-center justify-between gap-3 text-xs bg-[#0d121c] overflow-x-auto no-scrollbar titlebar-no-drag">
        <div className="flex items-center gap-4 titlebar-no-drag">
          {/* Compact Inline Search Box + Ctrl+K Hint */}
          <form onSubmit={handleNavSearchSubmit} className="relative hidden md:flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
            <input
              type="text"
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder={lang === 'tr' ? 'Ara (Nick#TR1)...' : 'Search...'}
              className="w-40 focus:w-52 transition-all bg-black/50 border border-white/10 rounded-lg pl-8 pr-12 py-1 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-val-red"
            />
            <button
              type="button"
              onClick={() => onOpenCommandSearch && onOpenCommandSearch()}
              title="Hızlı Arama Penceresi (Ctrl + K)"
              className="absolute right-1.5 px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[9px] font-mono font-bold text-slate-300 cursor-pointer transition"
            >
              Ctrl+K
            </button>
          </form>

          <button
            type="button"
            onClick={() => setActiveView('home')}
            className={`font-semibold transition pb-1 relative whitespace-nowrap cursor-pointer ${
              activeView === 'home'
                ? 'text-white border-b-2 border-val-red font-bold'
                : 'text-slate-400 hover:text-white'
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
            className={`font-semibold transition pb-1 relative whitespace-nowrap cursor-pointer ${
              activeTab === 'leaderboard'
                ? 'text-white border-b-2 border-val-red font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {t.leaderboards}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveView('game');
              setActiveGame('valorant');
              if (setActiveTab) setActiveTab('lineups');
            }}
            className={`font-semibold transition pb-1 relative whitespace-nowrap cursor-pointer ${
              activeTab === 'lineups'
                ? 'text-white border-b-2 border-val-red font-bold'
                : 'text-slate-400 hover:text-white'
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
            className={`font-semibold transition pb-1 relative whitespace-nowrap cursor-pointer flex items-center gap-1 ${
              activeTab === 'live'
                ? 'text-white border-b-2 border-val-red font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>{t.rankMe}</span>
            <span className="text-[9px] px-1 py-0.2 rounded bg-val-red text-white font-black uppercase">
              {t.newBadge}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveView('game');
              setActiveGame('valorant');
              if (setActiveTab) setActiveTab('aicoach');
            }}
            className={`font-semibold transition pb-1 relative whitespace-nowrap cursor-pointer flex items-center gap-1 ${
              activeTab === 'aicoach'
                ? 'text-white border-b-2 border-val-red font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>{t.insights}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveView('game');
              setActiveGame('valorant');
              if (setActiveTab) setActiveTab('crosshairs');
            }}
            className={`font-semibold transition pb-1 relative whitespace-nowrap cursor-pointer ${
              activeTab === 'crosshairs'
                ? 'text-white border-b-2 border-val-red font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {t.crosshairs}
          </button>

          <button
            type="button"
            onClick={() => setActiveView('maps')}
            className={`font-bold transition pb-1 relative flex items-center gap-1 whitespace-nowrap cursor-pointer ${
              activeView === 'maps'
                ? 'text-cyan-400 border-b-2 border-cyan-500'
                : 'text-cyan-400/80 hover:text-cyan-300'
            }`}
          >
            <Map className="w-3 h-3 text-cyan-400" />
            <span>{t.maps2d}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('premium')}
            className={`font-bold transition pb-1 relative flex items-center gap-1 whitespace-nowrap cursor-pointer ${
              activeView === 'premium'
                ? 'text-yellow-400 border-b-2 border-yellow-500'
                : 'text-yellow-500/80 hover:text-yellow-400'
            }`}
          >
            <Crown className="w-3 h-3 text-yellow-400" />
            <span>{t.premium}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('download')}
            className={`hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-bold text-[11px] whitespace-nowrap transition cursor-pointer ${
              activeView === 'download'
                ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-300'
                : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
            }`}
          >
            <MonitorDown className="w-3.5 h-3.5 text-cyan-300" />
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
