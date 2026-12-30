import React, { useState, useEffect, lazy, Suspense } from 'react';
import HeaderNav from './components/HeaderNav';
import Sidebar from './components/Sidebar';
import MobileBottomNav from './components/MobileBottomNav';
import HomeHubView from './components/HomeHubView';
import ErrorBoundary from './components/ErrorBoundary';
import PwaInstallBanner from './components/PwaInstallBanner';
import LiveAnnouncementAndFeedback from './components/LiveAnnouncementAndFeedback';

const ValorantTracker = lazy(() => import('./components/ValorantTracker'));
const LolTracker = lazy(() => import('./components/LolTracker'));
const Cs2Tracker = lazy(() => import('./components/Cs2Tracker'));
const FortniteTracker = lazy(() => import('./components/FortniteTracker'));
const ApexTracker = lazy(() => import('./components/ApexTracker'));
const RocketLeagueTracker = lazy(() => import('./components/RocketLeagueTracker'));
const PremiumView = lazy(() => import('./components/PremiumView'));
const ValorantMapsView = lazy(() => import('./components/ValorantMapsView'));
const ProLabView = lazy(() => import('./components/ProLabView'));
const DownloadView = lazy(() => import('./components/DownloadView'));
const SettingsModal = lazy(() => import('./components/SettingsModal'));
const LicenseGate = lazy(() => import('./components/LicenseGate'));
const LegalModal = lazy(() => import('./components/LegalModal'));

function PageLoader() {
  return (
    <div className="space-y-4 p-4 animate-fade-in">
      <div className="h-44 rounded-2xl skeleton-shimmer" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="h-56 rounded-2xl skeleton-shimmer" />
        <div className="lg:col-span-2 h-56 rounded-2xl skeleton-shimmer" />
      </div>
    </div>
  );
}
import { getValorantPlayer, getLolPlayer, getLiveValorantLobby, buildLolCoaching } from './services/api';
import {
  getFreeTierInfo,
  getInitialLicenseState,
  markTrialExpiredPrompted,
  formatRemainingTrial,
  syncVipOrdersOnline
} from './services/licenseService';
import { detectDefaultLanguage } from './services/i18n';

export default function App() {
  const [lang, setLang] = useState(detectDefaultLanguage());
  const [theme, setTheme] = useState(() => localStorage.getItem('wingman_theme') || 'crimson');
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [commandInput, setCommandInput] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [legalModal, setLegalModal] = useState({ open: false, tab: 'privacy' });
  const [proLabTab, setProLabTab] = useState('caster');
  const [license, setLicense] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('wingman_theme', theme);
  }, [theme]);

  const handleToggleLang = (newLang) => {
    setLang(newLang);
    localStorage.setItem('wingman_lang', newLang);
  };
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [trialExpiredNotice, setTrialExpiredNotice] = useState(false);
  const [trialTick, setTrialTick] = useState(0);

  // 'home', 'download', 'game', 'premium' or 'maps' (also supports ?view=premium or ?view=download)
  const [activeView, setActiveView] = useState(() => {
    try {
      const v = new URLSearchParams(window.location.search).get('view');
      if (['home', 'download', 'game', 'premium', 'maps'].includes(v)) return v;
    } catch {}
    return 'home';
  });
  const [activeGame, setActiveGame] = useState('valorant');
  const [activeTab, setActiveTab] = useState('overview');

  // Search state for Valorant (Clean start on landing page)
  const [valQuery, setValQuery] = useState('');
  const [valPlayer, setValPlayer] = useState(null);
  const [liveLobby, setLiveLobby] = useState(null);
  const [valClientLive, setValClientLive] = useState(null);
  const [isValLoading, setIsValLoading] = useState(false);

  // Search state for LoL
  const [lolQuery, setLolQuery] = useState('');
  const [lolPlayer, setLolPlayer] = useState(null);
  const [isLolLoading, setIsLolLoading] = useState(false);

  // Global Blitz.gg-style LoL LCU Background Companion State
  const [lolLcuStatus, setLolLcuStatus] = useState(null);
  const [lolAutoRunes, setLolAutoRunes] = useState(() => localStorage.getItem('wingman_lol_auto_runes') !== '0');
  const [lolAutoSpells, setLolAutoSpells] = useState(() => localStorage.getItem('wingman_lol_auto_spells') !== '0');
  const [lolAutoSwitch, setLolAutoSwitch] = useState(() => localStorage.getItem('wingman_lol_auto_switch') !== '0');

  useEffect(() => {
    try {
      localStorage.setItem('wingman_lol_auto_runes', lolAutoRunes ? '1' : '0');
      localStorage.setItem('wingman_lol_auto_spells', lolAutoSpells ? '1' : '0');
      localStorage.setItem('wingman_lol_auto_switch', lolAutoSwitch ? '1' : '0');
    } catch (_) {}
  }, [lolAutoRunes, lolAutoSpells, lolAutoSwitch]);

  const syncOwnLolProfileFromLcu = async () => {
    if (!window.electronAPI?.lolLcuGetProfile) return null;
    try {
      const res = await window.electronAPI.lolLcuGetProfile();
      if (res?.ok && res?.profile) {
        const p = res.profile;
        const enriched = {
          ...p,
          wingmanCoaching: buildLolCoaching({
            kdaVal: p.stats?.kdaNum || 0,
            csPerMin: p.stats?.csPerMin || 0,
            kp: p.stats?.killParticipation || 0,
            winRate: p.currentRank?.winRate || 0,
            topChamp: p.topChampions?.[0]
          })
        };
        setLolPlayer(enriched);
        setLolQuery(`${p.name}#${p.tag}`);
        return enriched;
      }
    } catch (_) {}
    return null;
  };

  const prevLolPhaseRef = React.useRef('OFFLINE');
  const lcuProfileSyncedRef = React.useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.electronAPI?.lolLcuPoll) return;
    let active = true;

    const poll = async () => {
      try {
        const res = await window.electronAPI.lolLcuPoll({
          autoRunes: lolAutoRunes,
          autoSpells: lolAutoSpells
        });
        if (!active || !res) return;
        setLolLcuStatus(res);

        const prevPhase = prevLolPhaseRef.current;
        const nextPhase = res.phase || 'OFFLINE';
        prevLolPhaseRef.current = nextPhase;

        if (!res.running) {
          lcuProfileSyncedRef.current = false;
          return;
        }

        // Auto-fetch logged-in player's OWN real rank, champions & matches directly from LoL client (ZERO API key!)
        if (!lcuProfileSyncedRef.current) {
          lcuProfileSyncedRef.current = true;
          syncOwnLolProfileFromLcu();
        }

        // Match Found (ReadyCheck)
        if (nextPhase === 'ReadyCheck' && prevPhase !== 'ReadyCheck') {
          window.electronAPI.notifyDesktop?.({
            title: '🦅 WINGMAN.GG • Maç Bulundu!',
            body: 'LoL eşleşmen hazır — kabul ettikten sonra şampiyon seçimine geçilecek.'
          });
        }

        // Champ Select Detected -> Auto-Switch straight to LoL Blitz Mode!
        if (nextPhase === 'ChampSelect' && prevPhase !== 'ChampSelect') {
          if (lolAutoSwitch) {
            setActiveView('game');
            setActiveGame('lol');
            setActiveTab('overview');
          }
          window.electronAPI.notifyDesktop?.({
            title: '⚔️ Şampiyon Seçimi Algılandı!',
            body: 'Şampiyonunu seçtiğinde rün, sihirdar büyüsü ve eşya dizilimi otomatik aktarılacak.'
          });
        }

        // Live In-Game Detected -> Auto-Switch & Sync Alt+B Overlay
        if (nextPhase === 'InProgress') {
          if (prevPhase !== 'InProgress' && lolAutoSwitch) {
            setActiveView('game');
            setActiveGame('lol');
            setActiveTab('overview');
          }
          if (res.liveGame) {
            const me = (res.liveGame.myTeam || []).find((p) => p.isMe);
            if (me) {
              window.electronAPI.updateOverlay?.({
                name: res.summonerName || 'WINGMAN.GG',
                tag: res.summonerTag || 'TR1',
                rank: `${me.championName} • ${res.liveGame.gameTime}`,
                rr: me.cs || 0,
                wins: me.kills || 0,
                losses: me.deaths || 0,
                kd: `${me.kills}/${me.deaths}/${me.assists}`,
                rankIcon: me.championIcon || ''
              });
            }
          }
        }

        // Post-Game -> refresh own LCU match history automatically
        if ((nextPhase === 'EndOfGame' || nextPhase === 'None') && prevPhase === 'InProgress') {
          setTimeout(() => {
            if (active) syncOwnLolProfileFromLcu();
          }, 2500);
        }
      } catch (_) {}
    };

    poll();
    const id = setInterval(poll, 2500);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [lolAutoRunes, lolAutoSpells, lolAutoSwitch]);

  // Global Valorant Riot Client Live Companion Polling (Agent Select & In-Game Map Auto-Detection)
  const prevValStateRef = React.useRef('OFFLINE');
  const valProfileSyncedRef = React.useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.electronAPI?.scanRiotLive) return;
    let active = true;

    const scanVal = async () => {
      try {
        const res = await window.electronAPI.scanRiotLive();
        if (!active || !res) return;
        setValClientLive(res);

        const prevState = prevValStateRef.current;
        const nextState = res.state || 'OFFLINE';
        prevValStateRef.current = nextState;

        if (!res.running) {
          valProfileSyncedRef.current = false;
          return;
        }

        // Auto-load user's own Valorant profile when client opens (if none loaded yet)
        if (!valProfileSyncedRef.current && res.playerName && res.playerTag) {
          valProfileSyncedRef.current = true;
          setValQuery((prev) => prev || `${res.playerName}#${res.playerTag}`);
        }

        if ((nextState === 'PREGAME' || nextState === 'INGAME') && prevState !== nextState) {
          const mapLabel = res.map || 'Valorant';
          const stateText = nextState === 'PREGAME' ? 'Ajan Seçimi Başladı' : 'Canlı Maç Başladı';
          window.electronAPI.notifyDesktop?.({
            title: `🎯 ${stateText} • ${mapLabel}`,
            body: `${res.queue ? `${res.queue} • ` : ''}${mapLabel} haritası için ajan önerileri ve lineup'lar hazır.`
          });
          window.electronAPI.updateOverlay?.({
            name: res.playerName || 'WINGMAN.GG',
            tag: res.playerTag || 'TR1',
            rank: `${mapLabel} • ${nextState === 'PREGAME' ? 'Ajan Seçimi' : 'Maçta'}`,
            rr: 0,
            wins: 0,
            losses: 0,
            kd: res.score || 'Canlı'
          });
        } else if (nextState === 'INGAME' && res.score) {
          window.electronAPI.updateOverlay?.({
            name: res.playerName || 'WINGMAN.GG',
            tag: res.playerTag || 'TR1',
            rank: `${res.map || 'Canlı Maç'} • ${res.queue || 'Valorant'}`,
            kd: res.score
          });
        }
      } catch (_) {}
    };

    scanVal();
    const id = setInterval(scanVal, 5000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [desktopUpdate, setDesktopUpdate] = useState(null);
  const [isInstallingUpdate, setIsInstallingUpdate] = useState(false);

  // Auto-check native desktop installer updates silently on Electron startup
  useEffect(() => {
    if (typeof window === 'undefined' || !window.electronAPI?.checkForUpdates) return;
    let active = true;
    window.electronAPI
      .checkForUpdates()
      .then((res) => {
        if (active && res?.hasUpdate && res?.downloadUrl) {
          setDesktopUpdate(res);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleInstallDesktopUpdate = async () => {
    if (!desktopUpdate?.downloadUrl || isInstallingUpdate) return;
    setIsInstallingUpdate(true);
    try {
      if (window.electronAPI?.installUpdate) {
        const res = await window.electronAPI.installUpdate(desktopUpdate.downloadUrl);
        if (res?.ok) {
          setDesktopUpdate(null);
          return;
        }
      }
      window.open(desktopUpdate.downloadUrl, '_blank', 'noopener,noreferrer');
    } finally {
      setIsInstallingUpdate(false);
    }
  };

  // Hotkey: Ctrl + K opens Quick Search Palette (Admin panel completely removed from public app)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsCommandOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Dynamic Tracker.gg-style browser tab title (updates per game, page, and searched player!)
  useEffect(() => {
    if (activeView === 'premium') {
      document.title = 'VIP & Premium Üyelik - WINGMAN.GG';
    } else if (activeView === 'maps') {
      document.title = 'Valorant 2D Taktik Haritaları & Calloutlar - WINGMAN.GG';
    } else if (activeGame === 'valorant') {
      document.title = valPlayer
        ? `${valPlayer.name}#${valPlayer.tag} Valorant İstatistikleri - WINGMAN.GG`
        : 'Valorant İstatistikler, Lider Tablosu & Daha Fazlası! - WINGMAN.GG';
    } else if (activeGame === 'lol') {
      document.title = lolPlayer
        ? `${lolPlayer.name}#${lolPlayer.tag} LoL İstatistikleri - WINGMAN.GG`
        : 'League of Legends İstatistikler, Tier List & AI Koç - WINGMAN.GG';
    } else if (activeGame === 'cs2') {
      document.title = 'CS2 İstatistikler, Premier & Lider Tablosu - WINGMAN.GG';
    } else if (activeGame === 'fortnite') {
      document.title = 'Fortnite İstatistikler & Lider Tablosu - WINGMAN.GG';
    } else if (activeGame === 'apex') {
      document.title = 'Apex Legends İstatistikler & Rank - WINGMAN.GG';
    } else if (activeGame === 'rocketleague') {
      document.title = 'Rocket League İstatistikler & MMR - WINGMAN.GG';
    } else {
      document.title = 'WINGMAN.GG — Esports Analytics & Live Companion';
    }
  }, [activeView, activeGame, valPlayer, lolPlayer]);

  // Initialize Google Account membership (never blocks site entry; syncs VIP if Google email saved)
  useEffect(() => {
    const { license: initLic, needsEmailLogin } = getInitialLicenseState();
    setLicense(initLic);
    if (!needsEmailLogin) {
      syncVipOrdersOnline().then((res) => {
        if (res?.activeLicense?.valid) {
          setLicense(res.activeLicense);
        }
      });
    }
    getLiveValorantLobby().then(setLiveLobby);
  }, []);

  const profileCacheRef = React.useRef({ val: {}, lol: {} });

  const loadValorantPlayer = async (query, region = 'tr', forceRefresh = false) => {
    const parts = query.split('#');
    const name = (parts[0] || 'Player').trim();
    const tag = (parts[1] || 'TR1').trim();
    const cacheKey = `${name.toLowerCase()}#${tag.toLowerCase()}:${region}`;
    const cached = profileCacheRef.current.val[cacheKey];
    if (!forceRefresh && cached && Date.now() - cached.ts < 120000) {
      setValPlayer(cached.data);
      return;
    }

    setIsValLoading(true);
    const apiKey = localStorage.getItem('henrik_api_key');
    const data = await getValorantPlayer(name, tag, apiKey, region);
    if (data?.isRealLive) {
      profileCacheRef.current.val[cacheKey] = { ts: Date.now(), data };
    }
    setValPlayer(data);
    setIsValLoading(false);

    // Save to THIS device's personal recent searches in localStorage!
    if (data && data.name) {
      try {
        const key = 'wingman_recent_players_v1';
        const existing = JSON.parse(localStorage.getItem(key) || '[]');
        const entry = {
          name: data.name,
          tag: data.tag,
          rank: data.currentRank?.ratingText || data.currentRank?.tier || 'Derecesiz',
          avatar: data.avatar || 'https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/displayicon.png',
          region: data.region || 'TR'
        };
        const filtered = existing.filter(
          (p) => `${p.name}#${p.tag}`.toLowerCase() !== `${entry.name}#${entry.tag}`.toLowerCase()
        );
        const updated = [entry, ...filtered].slice(0, 8);
        localStorage.setItem(key, JSON.stringify(updated));
      } catch (_) {}
    }
  };

  const loadLolPlayer = async (query, region = 'tr1', forceRefresh = false) => {
    const raw = String(query || '').trim();
    if (!raw) return;
    const parts = raw.split('#');
    const name = parts[0].trim();
    const tag = (parts[1] || 'TR1').trim();
    const cacheKey = `${name.toLowerCase()}#${tag.toLowerCase()}:${region}`;
    const cached = profileCacheRef.current.lol[cacheKey];
    if (!forceRefresh && cached && Date.now() - cached.ts < 120000) {
      setLolPlayer(cached.data);
      return;
    }

    setIsLolLoading(true);
    const apiKey = localStorage.getItem('riot_api_key');
    const data = await getLolPlayer(name, tag, apiKey, region);
    if (data?.isRealLive) {
      profileCacheRef.current.lol[cacheKey] = { ts: Date.now(), data };
    }
    setLolPlayer(data);
    setIsLolLoading(false);

    if (data && data.name && data.isRealLive) {
      try {
        const key = 'wingman_lol_recent_v1';
        const existing = JSON.parse(localStorage.getItem(key) || '[]');
        const entry = { name: data.name, tag: data.tag, rank: data.currentRank?.tier || 'Unranked', avatar: data.avatar, region };
        const filtered = existing.filter((p) => `${p.name}#${p.tag}`.toLowerCase() !== `${entry.name}#${entry.tag}`.toLowerCase());
        localStorage.setItem(key, JSON.stringify([entry, ...filtered].slice(0, 6)));
      } catch (_) {}
    }
  };

  const handleActivatePro = (validLicense) => {
    setLicense(validLicense);
    setIsUpgradeModalOpen(false);
  };

  const handleDeactivate = () => {
    const { license: nextLic } = getInitialLicenseState();
    setLicense(nextLic);
  };

  const handleGameSwitch = (game) => {
    if (game !== 'valorant' && game !== 'lol') return;
    setActiveGame(game);
    setActiveView('game');
    setActiveTab('overview');
  };

  const renderActiveGameContent = () => {
    switch (activeGame) {
      case 'valorant':
        return (
          <ValorantTracker
            playerData={valPlayer}
            liveLobby={liveLobby}
            valClientLive={valClientLive}
            activeTab={activeTab}
            onSearch={loadValorantPlayer}
            searchQuery={valQuery}
            setSearchQuery={setValQuery}
            isLoading={isValLoading}
            license={license}
            onOpenUpgrade={() => setActiveView('premium')}
            onUpdatePlayerRank={(updated) => setValPlayer(updated)}
            onChangeTab={setActiveTab}
            lang={lang}
          />
        );
      case 'lol':
        return (
          <LolTracker
            playerData={lolPlayer}
            activeTab={activeTab}
            onSearch={loadLolPlayer}
            searchQuery={lolQuery}
            setSearchQuery={setLolQuery}
            isLoading={isLolLoading}
            license={license}
            onOpenUpgrade={() => setActiveView('premium')}
            lcuStatus={lolLcuStatus}
            lcuOptions={{
              autoRunes: lolAutoRunes,
              setAutoRunes: setLolAutoRunes,
              autoSpells: lolAutoSpells,
              setAutoSpells: setLolAutoSpells,
              autoSwitch: lolAutoSwitch,
              setAutoSwitch: setLolAutoSwitch
            }}
            onSyncOwnLcuProfile={syncOwnLolProfileFromLcu}
          />
        );
      case 'cs2':
        return <Cs2Tracker />;
      case 'fortnite':
        return <FortniteTracker />;
      case 'apex':
        return <ApexTracker />;
      case 'rocketleague':
        return <RocketLeagueTracker />;
      default:
        return (
          <ValorantTracker
            playerData={valPlayer}
            liveLobby={liveLobby}
            valClientLive={valClientLive}
            activeTab={activeTab}
            onSearch={loadValorantPlayer}
            searchQuery={valQuery}
            setSearchQuery={setValQuery}
            isLoading={isValLoading}
            license={license}
            onOpenUpgrade={() => setActiveView('premium')}
            onUpdatePlayerRank={(updated) => setValPlayer(updated)}
            onChangeTab={setActiveTab}
            lang={lang}
          />
        );
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-transparent text-slate-100 font-sans">
      {/* Top WINGMAN.GG Navigation Bar */}
      <HeaderNav
        activeGame={activeGame}
        setActiveGame={handleGameSwitch}
        activeView={activeView}
        setActiveView={setActiveView}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        license={license}
        onOpenUpgrade={() => setActiveView('premium')}
        onOpenLogin={() => setIsUpgradeModalOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        lang={lang}
        onChangeLang={handleToggleLang}
        theme={theme}
        onChangeTheme={setTheme}
        onOpenCommandSearch={() => setIsCommandOpen(true)}
        onQuickSearch={(q) => {
          setActiveView('game');
          setActiveTab('overview');
          if (activeGame === 'lol') {
            setLolQuery(q);
            loadLolPlayer(q, 'tr1');
          } else {
            setActiveGame('valorant');
            setValQuery(q);
            loadValorantPlayer(q, 'tr');
          }
        }}
      />

      {/* Google Account Prompt Strip if not signed in yet */}
      {!license?.googleEmail && (
        <div className="px-4 py-1.5 bg-[#101318] border-b border-white/[0.07] flex flex-wrap items-center justify-center gap-3 text-[11px] text-slate-300">
          <span>
            <strong className="text-white">Google Hesabı:</strong> Ücretsiz senkronizasyon ve Aylık/Yıllık abonelik için hesabını bağlayabilirsin.
          </span>
          <button
            type="button"
            onClick={() => setIsUpgradeModalOpen(true)}
            className="px-2.5 py-0.5 rounded bg-[#1C212B] hover:bg-[#262C3A] border border-white/10 text-white font-semibold text-[11px] transition cursor-pointer"
          >
            Google ile Giriş Yap
          </button>
        </div>
      )}

      {/* Automatic Desktop Update Banner (when a newer .exe engine version is published) */}
      {desktopUpdate?.hasUpdate && (
        <div className="bg-[#151921] border-b border-[#22C55E]/30 px-4 py-1.5 flex items-center justify-center gap-3 text-xs text-slate-200">
          <span>
            <strong>WINGMAN.GG v{desktopUpdate.latestVersion}</strong> masaüstü güncellemesi hazır.
          </span>
          <button
            type="button"
            disabled={isInstallingUpdate}
            onClick={handleInstallDesktopUpdate}
            className="px-2.5 py-0.5 rounded bg-[#22C55E] hover:bg-[#16A34A] text-black font-bold text-[11px] transition disabled:opacity-50"
          >
            {isInstallingUpdate ? 'İndiriliyor...' : 'Güncelle ve Kur'}
          </button>
          <button
            type="button"
            onClick={() => setDesktopUpdate(null)}
            className="text-[11px] text-slate-400 hover:text-white"
          >
            Sonra
          </button>
        </div>
      )}

      {/* Main Content Area */}
      {activeView === 'home' ? (
        <main className="flex-1 overflow-y-auto pb-24 lg:pb-0 bg-transparent">
          <ErrorBoundary>
            <HomeHubView
              onSelectGame={(gameId, tabId = 'overview') => {
                handleGameSwitch(gameId);
                if (tabId) setActiveTab(tabId);
              }}
              onSearchPlayer={(gameId, query) => {
                setActiveView('game');
                setActiveGame(gameId);
                setActiveTab('overview');
                if (gameId === 'valorant') {
                  setValQuery(query);
                  loadValorantPlayer(query, 'tr');
                } else if (gameId === 'lol') {
                  setLolQuery(query);
                  loadLolPlayer(query, 'tr1');
                }
              }}
              onOpenDownload={() => setActiveView('download')}
              onOpenPremium={() => setActiveView('premium')}
              onOpenMaps={() => setActiveView('maps')}
              onOpenProLab={(tabId = 'caster') => {
                setProLabTab(tabId);
                setActiveView('prolab');
              }}
            />
          </ErrorBoundary>
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-8">
            <footer className="mt-8 pt-5 pb-4 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
              <p className="text-center sm:text-left leading-relaxed">
                WINGMAN.GG isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
              </p>
              <div className="flex items-center gap-3 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setLegalModal({ open: true, tab: 'privacy' })}
                  className="hover:text-white transition"
                >
                  Gizlilik Politikası
                </button>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => setLegalModal({ open: true, tab: 'terms' })}
                  className="hover:text-white transition"
                >
                  Kullanım Koşulları
                </button>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => setLegalModal({ open: true, tab: 'riot' })}
                  className="hover:text-white transition"
                >
                  Yasal Uyarı
                </button>
              </div>
            </footer>
          </div>
        </main>
      ) : activeView === 'download' ? (
        <main className="flex-1 overflow-y-auto p-6 sm:p-10 pb-24 lg:pb-10 bg-transparent">
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <DownloadView
                onBackHome={() => setActiveView('home')}
                onOpenPremium={() => setActiveView('premium')}
              />
            </Suspense>
          </ErrorBoundary>
        </main>
      ) : activeView === 'premium' ? (
        <main className="flex-1 overflow-y-auto p-6 sm:p-10 bg-transparent">
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <PremiumView
                license={license}
                onActivatePro={handleActivatePro}
                lang={lang}
              />
            </Suspense>
          </ErrorBoundary>
        </main>
      ) : activeView === 'prolab' ? (
        <main className="flex-1 overflow-y-auto p-4 sm:p-8 pb-24 lg:pb-10 bg-transparent">
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <ProLabView
                initialTab={proLabTab}
                license={license}
                valProfile={valPlayer}
                lolProfile={lolPlayer}
                lolLcuStatus={lolLcuStatus}
                valClientLive={valClientLive}
                theme={theme}
                onChangeTheme={setTheme}
                lang={lang}
                onOpenPremium={() => setActiveView('premium')}
              />
            </Suspense>
          </ErrorBoundary>
        </main>
      ) : activeView === 'maps' ? (
        <main className="flex-1 overflow-y-auto p-6 sm:p-10 bg-transparent">
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <ValorantMapsView
                onOpenLineups={() => {
                  setActiveView('game');
                  setActiveGame('valorant');
                  setActiveTab('lineups');
                }}
              />
            </Suspense>
          </ErrorBoundary>
        </main>
      ) : (
        <div className="flex flex-1 overflow-hidden bg-transparent">
          {/* Sidebar */}
          <Sidebar
            activeGame={activeGame}
            setActiveGame={handleGameSwitch}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onOpenSettings={() => setIsSettingsOpen(true)}
            isAdminUnlocked={false}
            license={license}
            onOpenUpgrade={() => setActiveView('premium')}
            onOpenMaps={() => setActiveView('maps')}
          />

          {/* Dynamic Content View */}
          <main className="flex-1 overflow-y-auto p-3 sm:p-5 pb-24 lg:pb-6 bg-transparent">
            <div className="max-w-6xl mx-auto">
              <ErrorBoundary>
                <Suspense fallback={<PageLoader />}>
                  {renderActiveGameContent()}
                </Suspense>
              </ErrorBoundary>

              {/* Legal Footer & Official Riot Games Disclaimer */}
              <footer className="mt-10 pt-5 pb-4 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
                <p className="text-center sm:text-left leading-relaxed">
                  WINGMAN.GG isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
                </p>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setLegalModal({ open: true, tab: 'privacy' })}
                    className="hover:text-white transition"
                  >
                    Gizlilik Politikası
                  </button>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={() => setLegalModal({ open: true, tab: 'terms' })}
                    className="hover:text-white transition"
                  >
                    Kullanım Koşulları
                  </button>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={() => setLegalModal({ open: true, tab: 'riot' })}
                    className="hover:text-white transition"
                  >
                    Yasal Uyarı
                  </button>
                </div>
              </footer>
            </div>
          </main>
        </div>
      )}

      {/* Tracker.gg-Style Mobile Bottom Tab Bar (iOS & Android) */}
      <MobileBottomNav
        activeView={activeView}
        setActiveView={setActiveView}
        activeGame={activeGame}
        setActiveGame={handleGameSwitch}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
      />

      {/* Mobile Game & Tools Slide-Up Drawer */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-[75] bg-black/80 backdrop-blur-sm flex items-end"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-[#0d121c] border-t border-white/15 p-5 space-y-4 animate-fade-in"
            style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-white/20 mx-auto" />
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white uppercase tracking-wider font-['Teko'] text-xl">
                OYUNLAR & ARAÇLAR
              </h3>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-xs font-bold text-slate-400 px-2.5 py-1 rounded-lg bg-white/5"
              >
                Kapat
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-black">
              {[
                { id: 'valorant', label: '🎯 Valorant (Canlı)', disabled: false },
                { id: 'lol', label: '⚔️ League of Legends', disabled: false },
                { id: 'apex', label: '🔥 Apex (Beta • Yakında)', disabled: true },
                { id: 'cs2', label: '💣 CS2 (Beta • Yakında)', disabled: true },
                { id: 'fortnite', label: '🎮 Fortnite (Beta • Yakında)', disabled: true },
                { id: 'rocketleague', label: '🚗 Rocket League (Beta)', disabled: true }
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  disabled={g.disabled}
                  onClick={() => {
                    if (g.disabled) return;
                    handleGameSwitch(g.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`p-3 rounded-xl border text-left transition ${
                    g.disabled
                      ? 'bg-black/25 border-white/5 text-slate-500 opacity-60 cursor-not-allowed'
                      : activeGame === g.id && activeView === 'game'
                      ? 'bg-val-red/20 border-val-red text-white'
                      : 'bg-black/40 border-white/10 text-slate-300'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setActiveView('game');
                  setActiveGame('valorant');
                  setActiveTab('crosshairs');
                  setIsMobileMenuOpen(false);
                }}
                className="p-2.5 rounded-xl bg-white/5 text-slate-200"
              >
                🎯 Pro Crosshair
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsSettingsOpen(true);
                }}
                className="p-2.5 rounded-xl bg-white/5 text-slate-200"
              >
                ⚙️ Ayarlar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {isSettingsOpen && (
        <Suspense fallback={null}>
          <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            license={license}
            isAdminUnlocked={false}
            onDeactivateLicense={handleDeactivate}
          />
        </Suspense>
      )}

      {/* Mobile & Desktop PWA 1-Tap Install Banner */}
      <PwaInstallBanner lang={lang} />

      {/* Live Admin Announcement Banner & User Feedback / Bug Report Button */}
      <LiveAnnouncementAndFeedback license={license} lang={lang} />

      {/* Legal & Privacy Policy Modal (Play Store & App Store Ready) */}
      {legalModal.open && (
        <Suspense fallback={null}>
          <LegalModal
            isOpen={legalModal.open}
            initialTab={legalModal.tab}
            onClose={() => setLegalModal((prev) => ({ ...prev, open: false }))}
          />
        </Suspense>
      )}

      {/* Upgrade / License Modal (Freemium Gate & 3-Day Trial Expiry Prompt) */}
      {isUpgradeModalOpen && (
        <Suspense fallback={null}>
          <LicenseGate
            isModal={true}
            lang={lang}
            requireEmail={false}
            onActivate={(lic) => {
              setTrialExpiredNotice(false);
              handleActivatePro(lic);
            }}
            onSkipToFree={(freeLic) => {
              if (freeLic) setLicense(freeLic);
              setTrialExpiredNotice(false);
              setIsUpgradeModalOpen(false);
            }}
            onClose={() => {
              setTrialExpiredNotice(false);
              setIsUpgradeModalOpen(false);
            }}
          />
        </Suspense>
      )}

      {/* Ctrl + K Quick Spotlight Player Search Modal */}
      {isCommandOpen && (
        <div
          className="fixed inset-0 z-[70] bg-black/80 flex items-start justify-center pt-20 p-4"
          onClick={() => setIsCommandOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-lg bg-[#151921] border border-white/10 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!commandInput.trim()) return;
                const q = commandInput.trim();
                setActiveView('game');
                setActiveTab('overview');
                if (activeGame === 'lol') {
                  setLolQuery(q);
                  loadLolPlayer(q, 'tr1');
                } else {
                  setActiveGame('valorant');
                  setValQuery(q);
                  loadValorantPlayer(q, 'tr');
                }
                setCommandInput('');
                setIsCommandOpen(false);
              }}
              className="p-4 border-b border-white/10 flex items-center gap-3"
            >
              <img src="./icon.png" alt="WINGMAN.GG" className="w-5 h-5 rounded object-cover" />
              <input
                type="text"
                autoFocus
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                placeholder="Hızlı Oyuncu Ara (örn: Lovesick#1999) — Enter'a bas..."
                className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
              />
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-slate-400">ESC</span>
            </form>

            <div className="p-3 space-y-2 max-h-72 overflow-y-auto">
              <div className="text-[10px] font-bold uppercase text-slate-500 px-2">Son Aratılanlar</div>
              {(() => {
                let recents = [];
                try {
                  recents = JSON.parse(localStorage.getItem('wingman_recent_players_v1') || '[]');
                } catch (_) {}
                if (recents.length === 0) {
                  return <div className="text-xs text-slate-500 px-2 py-3">Henüz son aratılan oyuncu yok.</div>;
                }
                return recents.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      const q = `${p.name}#${p.tag}`;
                      setActiveView('game');
                      setActiveGame('valorant');
                      setActiveTab('overview');
                      setValQuery(q);
                      loadValorantPlayer(q, 'tr');
                      setIsCommandOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/5 transition text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <img src={p.avatar} alt="" className="w-7 h-7 rounded-lg object-cover bg-slate-900" />
                      <div>
                        <span className="text-xs font-bold text-white">{p.name}</span>
                        <span className="text-xs text-slate-500 font-mono"> #{p.tag}</span>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-val-red">{p.rank}</span>
                  </button>
                ));
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
