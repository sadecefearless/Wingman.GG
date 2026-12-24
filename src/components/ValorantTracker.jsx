import React, { useState } from 'react';
import {
  Search,
  Crosshair,
  ShieldAlert,
  Flame,
  Award,
  TrendingUp,
  Target,
  Users,
  ChevronRight,
  Sparkles,
  Zap,
  Lock,
  Crown,
  History,
  Globe,
  ArrowLeft,
  Share2,
  Eye,
  MoreVertical,
  CheckCircle2,
  Shield,
  RefreshCw,
  HelpCircle,
  Star,
  Swords,
  Tv
} from 'lucide-react';
import { VALORANT_ARSENAL } from '../services/mockData';
import { getValorantMatchesByMode, getValorantMatchDetail } from '../services/api';
import { getT } from '../services/i18n';
import AiCoachView from './AiCoachView';
import LineupVaultView from './LineupVaultView';
import CrosshairStudioView from './CrosshairStudioView';
import SquadAndAimView from './SquadAndAimView';
import ValorantLandingView from './ValorantLandingView';
import MatchDetailModal from './MatchDetailModal';
import {
  MmrHistoryChartCard,
  EncountersView,
  ComparePlayersModal,
  ObsOverlayModal,
  BozkurtScoreCoachingCard,
  LiveRadiantLeaderboardView,
  LiveRiotRadarView,
  DailySessionCard,
  SharePlayerCardModal,
  DiscordWebhookModal,
  SeasonHistoryCard
} from './BozkurtProWidgets';
import {
  TrackerAccuracyCard,
  TrackerRolesCard,
  TrackerTopWeaponsCard,
  TrackerTopMapsCard,
  TrackerPremierRosterCard,
  TrackerRecentStripCard,
  TrackerBestMatchesCard
} from './TrackerProfileWidgets';

export default function ValorantTracker({
  playerData,
  liveLobby,
  valClientLive,
  activeTab,
  onSearch,
  searchQuery,
  setSearchQuery,
  isLoading,
  license,
  onOpenUpgrade,
  onUpdatePlayerRank,
  onChangeTab,
  lang = 'tr'
}) {
  const t = getT(lang);
  const [selectedWeapon, setSelectedWeapon] = useState(VALORANT_ARSENAL[0]);
  const [region, setRegion] = useState('tr');
  const [profileSubTab, setProfileSubTab] = useState('overview');
  const [lineupTargetMap, setLineupTargetMap] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('pc');
  const [selectedSeason, setSelectedSeason] = useState('V26: A6');
  const [selectedMode, setSelectedMode] = useState('competitive');
  const [modeExtraMatches, setModeExtraMatches] = useState({});
  const [isModeLoading, setIsModeLoading] = useState(false);
  const [showAllMatches, setShowAllMatches] = useState(false);
  const [matchFilterResult, setMatchFilterResult] = useState('all'); // all | win | loss
  const [matchFilterAgent, setMatchFilterAgent] = useState('all');
  const [matchFilterMap, setMatchFilterMap] = useState('all');

  // Reset cached per-mode matches when switching to a different player
  const playerKey = playerData ? `${playerData.name}#${playerData.tag}` : '';
  React.useEffect(() => {
    setModeExtraMatches({});
    const hasComp = playerData?.groupedMatches?.length > 0;
    const hasAll = playerData?.allMatchesGrouped?.length > 0;
    setSelectedMode(!hasComp && hasAll ? 'all' : 'competitive');
    setShowAllMatches(false);
    setMatchFilterResult('all');
    setMatchFilterAgent('all');
    setMatchFilterMap('all');
  }, [playerKey]);

  const handleSelectMode = async (modeId) => {
    setSelectedMode(modeId);
    setShowAllMatches(false);
    if (!playerData || modeId === 'competitive') return;
    // Skip only if we already fetched dedicated full history for this mode
    if (Array.isArray(modeExtraMatches[modeId])) return;

    setIsModeLoading(true);
    const apiKey = localStorage.getItem('henrik_api_key');
    const fetchedGroups = await getValorantMatchesByMode(
      playerData.name,
      playerData.tag,
      modeId,
      apiKey,
      region
    );
    setModeExtraMatches((prev) => ({ ...prev, [modeId]: fetchedGroups }));
    setIsModeLoading(false);
  };
  const [showMoreStats, setShowMoreStats] = useState(true);
  const [selectedMatchDetail, setSelectedMatchDetail] = useState(null);
  const [isMatchDetailLoading, setIsMatchDetailLoading] = useState(false);

  const handleOpenMatchDetail = async (matchObj) => {
    if (!matchObj) return;
    if (matchObj.rawLobby || !matchObj.id || String(matchObj.id).startsWith('stored-')) {
      setSelectedMatchDetail(matchObj);
      return;
    }
    setSelectedMatchDetail(matchObj);
    setIsMatchDetailLoading(true);
    const apiKey = localStorage.getItem('henrik_api_key');
    const fullMatch = await getValorantMatchDetail(
      matchObj.id,
      playerData?.name,
      playerData?.tag,
      apiKey
    );
    if (fullMatch) {
      setSelectedMatchDetail(fullMatch);
    }
    setIsMatchDetailLoading(false);
  };
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isObsOpen, setIsObsOpen] = useState(false);
  const [isShareCardOpen, setIsShareCardOpen] = useState(false);
  const [isDiscordOpen, setIsDiscordOpen] = useState(false);
  const [isMiniOverlayOpen, setIsMiniOverlayOpen] = useState(false);
  const [favTick, setFavTick] = useState(0);

  const handleToggleMiniOverlay = async () => {
    if (!playerData) return;
    if (window.electronAPI?.toggleOverlay) {
      const payload = {
        name: playerData.name,
        tag: playerData.tag,
        rank: playerData.currentRank?.ratingText || playerData.currentRank?.tier || 'Derecesiz',
        rr: playerData.currentRank?.rr ?? 0,
        wins: playerData.stats?.wins ?? 0,
        losses: playerData.stats?.losses ?? 0,
        kd: playerData.stats?.kd ?? '0.00',
        lastDelta: playerData.mmrHistory?.[0]?.change,
        rankIcon: playerData.currentRank?.icon || ''
      };
      const res = await window.electronAPI.toggleOverlay(payload);
      setIsMiniOverlayOpen(Boolean(res?.open));
    } else {
      setIsObsOpen(true);
    }
  };

  const isPlayerFavorited = (() => {
    if (!playerData) return false;
    try {
      const favs = JSON.parse(localStorage.getItem('bozkurt_fav_players_v1') || '[]');
      return favs.some(
        (p) => `${p.name}#${p.tag}`.toLowerCase() === `${playerData.name}#${playerData.tag}`.toLowerCase()
      );
    } catch {
      return false;
    }
  })();

  const handleToggleFavorite = () => {
    if (!playerData) return;
    try {
      const key = 'bozkurt_fav_players_v1';
      const favs = JSON.parse(localStorage.getItem(key) || '[]');
      const id = `${playerData.name}#${playerData.tag}`.toLowerCase();
      const exists = favs.some((p) => `${p.name}#${p.tag}`.toLowerCase() === id);
      const updated = exists
        ? favs.filter((p) => `${p.name}#${p.tag}`.toLowerCase() !== id)
        : [
            {
              name: playerData.name,
              tag: playerData.tag,
              rank: playerData.currentRank?.ratingText || playerData.currentRank?.tier || 'Derecesiz',
              avatar: playerData.avatar
            },
            ...favs
          ];
      localStorage.setItem(key, JSON.stringify(updated));
      setFavTick((v) => v + 1);
    } catch (_) {}
  };

  const isPro = license?.isPro;

  const gameModes = [
    { id: 'competitive', label: t.modeCompetitive },
    { id: 'unrated', label: t.modeUnrated },
    { id: 'swiftplay', label: t.modeSwiftplay },
    { id: 'deathmatch', label: t.modeDeathmatch },
    { id: 'spikerush', label: t.modeSpikeRush },
    { id: 'premier', label: t.modePremier },
    { id: 'all', label: t.modeAll }
  ];

  const seasons = ['V26: A6', 'V26: A5', 'V26: A4', 'Tüm Sezonlar'];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery, region);
    }
  };

  const quickSearches = ['Lovesick#1999', 'TenZ#SEN', 'cNed#FUT', 'Asuna#1111', 'Derke#FNC'];

  return (
    <div className="space-y-6">
      {/* Live Valorant Client Detection Banner (PREGAME / INGAME Map & Lineup Quick-Launch) */}
      {valClientLive?.running && (valClientLive.state === 'PREGAME' || valClientLive.state === 'INGAME') && (() => {
        const detectedMap = valClientLive.map || '';
        const flatMatches = (playerData?.allMatchesGrouped || playerData?.groupedMatches || []).flatMap((g) => g.matches || []);
        const mapAgentStats = {};
        if (detectedMap && flatMatches.length > 0) {
          for (const m of flatMatches) {
            if (String(m.map || '').toLowerCase() !== detectedMap.toLowerCase()) continue;
            if (!mapAgentStats[m.agent]) mapAgentStats[m.agent] = { agent: m.agent, icon: m.agentIcon, games: 0, wins: 0 };
            mapAgentStats[m.agent].games += 1;
            if (m.won) mapAgentStats[m.agent].wins += 1;
          }
        }
        const bestMapAgents = Object.values(mapAgentStats)
          .sort((a, b) => (b.wins / b.games) - (a.wins / a.games) || b.games - a.games)
          .slice(0, 3);

        return (
          <div className="rounded-2xl bg-gradient-to-r from-[#ff4655]/15 via-[#0f172a] to-[#0b1322] border border-[#ff4655]/40 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-lg">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#ff4655]/20 border border-[#ff4655]/40 flex items-center justify-center flex-shrink-0">
                <Target className="w-5 h-5 text-[#ff4655] animate-pulse" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#ff4655] text-white">
                    {valClientLive.state === 'PREGAME' ? 'AJAN SEÇİMİ ALGILANDI' : 'CANLI MAÇ'}
                  </span>
                  <span className="text-sm font-black text-white">
                    {detectedMap || 'Valorant'} {valClientLive.queue ? `• ${valClientLive.queue}` : ''}
                  </span>
                  {valClientLive.score && (
                    <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded">
                      Skor: {valClientLive.score}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  {bestMapAgents.length > 0
                    ? `${detectedMap} en iyi ajanların: ${bestMapAgents.map((a) => `${a.agent} (%${Math.round((a.wins / a.games) * 100)} WR)`).join(' • ')}`
                    : valClientLive.message}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {detectedMap && (
                <button
                  type="button"
                  onClick={() => {
                    setLineupTargetMap(detectedMap);
                    if (playerData) {
                      setProfileSubTab('lineups');
                    } else if (onChangeTab) {
                      onChangeTab('lineups');
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#ff4655] hover:bg-red-600 text-white text-xs font-black transition cursor-pointer"
                >
                  🎯 {detectedMap} Lineup&apos;larını Aç
                </button>
              )}
              {!playerData && valClientLive.playerName && valClientLive.playerTag && (
                <button
                  type="button"
                  onClick={() => {
                    const q = `${valClientLive.playerName}#${valClientLive.playerTag}`;
                    setSearchQuery(q);
                    onSearch(q, region);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition cursor-pointer"
                >
                  Kendi Profilimi Aç
                </button>
              )}
            </div>
          </div>
        );
      })()}

      {/* If No Player Loaded & on Overview Tab: Render the Exact Tracker.gg Landing Page from Screenshot! */}
      {(!activeTab || activeTab === 'overview') && !playerData && !isLoading && (
        <ValorantLandingView
          onSelectPlayer={(q, r) => {
            setSearchQuery(q);
            onSearch(q, r);
          }}
          onStartLiveRadar={() => (onChangeTab ? onChangeTab('live') : onSearch('Lovesick#1999', 'tr'))}
        />
      )}

      {/* Top Search Bar & Pro Quick-Picks (Visible when player is loaded or on other tabs) */}
      {(playerData || (activeTab && activeTab !== 'overview')) && (
        <div className="glass-card p-4 rounded-2xl border border-white/5 space-y-3">
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2">
            {/* Region Selector */}
            <div className="flex items-center gap-1.5 bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300">
              <Globe className="w-3.5 h-3.5 text-val-red" />
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="bg-transparent text-white font-bold focus:outline-none cursor-pointer"
              >
                <option value="tr" className="bg-slate-900">TR (Türkiye)</option>
                <option value="eu" className="bg-slate-900">EU (Avrupa)</option>
                <option value="na" className="bg-slate-900">NA</option>
                <option value="ap" className="bg-slate-900">AP / Asya</option>
                <option value="kr" className="bg-slate-900">KR (Kore)</option>
              </select>
            </div>

            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Riot ID ara (örn: Nick#TAG)..."
                className="w-full bg-black/50 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-val-red transition"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center justify-center gap-2 px-6 py-2.5 bg-val-red hover:bg-red-600 text-white font-bold text-sm rounded-xl transition shadow-[0_0_15px_rgba(255,70,85,0.4)] disabled:opacity-50"
            >
              {isLoading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Crosshair className="w-4 h-4" />
              )}
              <span>İstatistikleri Çek</span>
            </button>
          </form>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-400 pt-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-300">Örnek Oyuncular:</span>
              <div className="flex flex-wrap gap-1.5">
                {quickSearches.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => {
                      setSearchQuery(tag);
                      onSearch(tag, region);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/5 transition text-[11px]"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Status Badge */}
            <div className="flex items-center gap-1.5 text-[11px]">
              {playerData?.isRealLive ? (
                <span className="text-emerald-400 font-bold flex items-center gap-1 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Canlı Riot Verisi</span>
                </span>
              ) : (
                <span className="text-slate-400 font-medium flex items-center gap-1 bg-white/5 px-2.5 py-0.5 rounded-full border border-white/5">
                  <span>WINGMAN.GG Motoru Aktif</span>
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="space-y-5 animate-fade-in">
          {/* Shimmer Banner Skeleton */}
          <div className="rounded-2xl border border-white/10 bg-[#0d121c] overflow-hidden p-6 space-y-5">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full skeleton-shimmer" />
              <div className="space-y-2.5 flex-1">
                <div className="h-6 w-52 rounded-lg skeleton-shimmer" />
                <div className="h-3.5 w-36 rounded-lg skeleton-shimmer" />
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-16 rounded-xl skeleton-shimmer" />
              ))}
            </div>
          </div>
          {/* Shimmer 2-Column Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 space-y-4">
              <div className="h-44 rounded-2xl skeleton-shimmer" />
              <div className="h-40 rounded-2xl skeleton-shimmer" />
            </div>
            <div className="lg:col-span-8 space-y-4">
              <div className="h-48 rounded-2xl skeleton-shimmer" />
              <div className="h-64 rounded-2xl skeleton-shimmer" />
            </div>
          </div>
          <p className="text-center text-xs text-slate-400 font-semibold">
            Riot sunucularından canlı istatistikler, sezon geçmişi ve maç verileri çekiliyor...
          </p>
        </div>
      )}

      {/* VIEW: OVERVIEW */}
      {(!activeTab || activeTab === 'overview') && !isLoading && playerData && (
        <div className="space-y-6 animate-fade-in">
          {/* Back to Search Button */}
          <button
            onClick={() => onUpdatePlayerRank(null)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-xs font-bold transition w-max border border-white/5 group"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-val-red group-hover:-translate-x-0.5 transition" />
            <span>← Arama Ana Sayfasına Dön</span>
          </button>

          {/* Honest Live API Status Banner when searching without HenrikDev API Key */}
          {playerData.needsApiKey && (
            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <div className="text-amber-100/90 leading-relaxed">
                  <strong className="text-amber-300">Tahmini (Demo) Veri Gösteriliyor:</strong>{' '}
                  Bu hesabın gerçek Riot rankını (örn. Silver 3) ve gerçek maç geçmişini canlı çekmek için{' '}
                  <strong className="text-white">Ayarlar</strong> menüsünden ücretsiz{' '}
                  <span className="font-mono text-amber-300">HenrikDev API Anahtarı (HDEV-...)</span> girin.
                </div>
              </div>
              <a
                href="https://api.henrikdev.xyz/dashboard/"
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-black text-[11px] whitespace-nowrap transition"
              >
                Ücretsiz API Anahtarı Al →
              </a>
            </div>
          )}

          {/* VLR/FACEIT Profile Header */}
          <div className="relative rounded-lg border border-white/[0.08] bg-[#151921] overflow-hidden">
            {/* Banner Artwork with flat dark mask */}
            <div
              className="relative h-44 sm:h-52 w-full bg-cover bg-center overflow-hidden"
              style={{
                backgroundImage: `url(${playerData.cardImage || 'https://media.valorant-api.com/playercards/33290610-449e-ec43-8517-578964d4b2ee/wideart.png'})`
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-[#151921] via-[#151921]/75 to-[#101318]/40" />

              {/* Banner Top Bar */}
              <div className="relative z-10 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    className="px-3 py-1.5 rounded-md bg-[#FF4655] hover:bg-[#e03846] text-white font-bold text-xs transition cursor-pointer"
                  >
                    {t.claimProfile}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSearch(`${playerData.name}#${playerData.tag}`, region, true)}
                    disabled={isLoading}
                    title="Canlı Riot verilerini önbelleksiz yeniden çek"
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#101318] hover:bg-[#1C212B] border border-white/10 text-xs font-semibold text-slate-200 transition cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 stroke-[1.5] text-[#22C55E] ${isLoading ? 'animate-spin' : ''}`} />
                    <span>{lang === 'tr' ? 'Yenile' : 'Refresh'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleFavorite}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-semibold transition cursor-pointer ${
                      isPlayerFavorited
                        ? 'bg-[#E5A93C]/15 border-[#E5A93C]/40 text-[#E5A93C]'
                        : 'bg-[#101318] hover:bg-[#1C212B] border-white/10 text-slate-200'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 stroke-[1.5] ${isPlayerFavorited ? 'fill-[#E5A93C] text-[#E5A93C]' : ''}`} />
                    <span>{isPlayerFavorited ? (lang === 'tr' ? 'Favoride' : 'Favorited') : (lang === 'tr' ? 'Favorile' : 'Favorite')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCompareOpen(true)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#101318] hover:bg-[#1C212B] border border-white/10 hover:border-[#FF4655]/50 text-xs font-semibold text-white transition cursor-pointer"
                  >
                    <Swords className="w-3.5 h-3.5 stroke-[1.5] text-[#FF4655]" />
                    <span>{lang === 'tr' ? '1v1 Karşılaştır' : 'Compare (VS)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsObsOpen(true)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#101318] hover:bg-[#1C212B] border border-white/10 text-xs font-semibold text-slate-200 transition cursor-pointer"
                  >
                    <Tv className="w-3.5 h-3.5 stroke-[1.5] text-slate-400" />
                    <span>OBS Overlay</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleMiniOverlay}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-semibold transition cursor-pointer ${
                      isMiniOverlayOpen
                        ? 'bg-[#22C55E]/15 border-[#22C55E]/40 text-[#22C55E]'
                        : 'bg-[#101318] hover:bg-[#1C212B] border-white/10 text-slate-200'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5 stroke-[1.5] text-[#22C55E]" />
                    <span>{isMiniOverlayOpen ? 'Overlay Açık' : 'Mini Overlay'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsShareCardOpen(true)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#101318] hover:bg-[#1C212B] border border-white/10 text-xs font-semibold text-slate-200 transition cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5 stroke-[1.5] text-[#E5A93C]" />
                    <span>PNG Kart</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsDiscordOpen(true)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#101318] hover:bg-[#1C212B] border border-white/10 text-xs font-semibold text-slate-200 transition cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5 stroke-[1.5] text-slate-400" />
                    <span>Discord</span>
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center rounded-md bg-[#101318] border border-white/10 overflow-hidden">
                    <span className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                      <span>{t.liveUpdateOn}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onSearch(`${playerData.name}#${playerData.tag}`, region)}
                      title={lang === 'tr' ? 'Verileri Şimdi Yenile' : 'Refresh Live Data'}
                      className="px-2 py-1.5 bg-[#151921] hover:bg-[#FF4655] text-slate-300 hover:text-white border-l border-white/10 transition cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Banner Bottom Identity */}
              <div className="absolute bottom-4 left-4 sm:left-6 right-6 z-10 flex items-end gap-4 sm:gap-5">
                <div className="relative">
                  <img
                    src={playerData.avatar}
                    alt={playerData.name}
                    className="w-18 h-18 sm:w-20 sm:h-20 rounded-lg border border-white/20 object-cover bg-[#090B0E]"
                  />
                  <span className="absolute -bottom-1 -right-1 bg-[#101318] border border-white/15 text-[10px] font-bold px-1.5 py-0.5 rounded text-slate-200 tabular-nums">
                    {playerData.level}
                  </span>
                </div>
                <div className="pb-1">
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                    <Eye className="w-3.5 h-3.5 text-slate-400" />
                    <span>{playerData.views || 42} {t.views}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded bg-val-red flex items-center justify-center text-[10px] font-black text-white">
                      ✊
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                      {playerData.name}
                    </h1>
                    <span className="text-slate-400 text-sm sm:text-base font-semibold">
                      #{playerData.tag}
                    </span>
                    <span className="text-[10px] bg-val-red/20 text-val-red border border-val-red/30 px-2 py-0.5 rounded font-bold uppercase">
                      {playerData.region}
                    </span>
                    {isPro && (
                      <span className="text-[10px] bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 px-2 py-0.5 rounded font-black flex items-center gap-1">
                        <Crown className="w-3 h-3 text-yellow-400" />
                        <span>VIP</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Localized Subnavigation Tabs Bar (Red Box 4: TR for Turkey, EN for Abroad) */}
            <div className="bg-[#090e17] border-t border-white/5 px-4 sm:px-6 flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-none">
              {[
                { id: 'overview', label: t.tabOverview },
                { id: 'matches', label: t.tabMatches },
                { id: 'performance', label: t.tabPerformance },
                { id: 'agents', label: t.tabAgents },
                { id: 'maps', label: t.tabMaps },
                { id: 'weapons', label: t.tabWeapons },
                { id: 'encounters', label: t.tabEncounters, badge: t.newBadge },
                { id: 'customs', label: t.tabCustoms },
                { id: 'crosshairs', label: t.tabCrosshairs },
                { id: 'lineups', label: t.tabLineups }
              ].map((tab) => {
                const isActive = profileSubTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setProfileSubTab(tab.id)}
                    className={`relative py-3.5 px-3.5 text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
                      isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.badge && (
                      <span className="text-[9px] px-1 py-0.2 rounded font-black bg-val-red text-white uppercase">
                        {tab.badge}
                      </span>
                    )}
                    {isActive && (
                      <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-val-red rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Red Box 5: Unified Platform (PC / Console) + Game Mode + Act (All Acts / V26: A6) Filter Bar */}
          <div className="rounded-xl bg-[#0d121c] border border-white/10 p-2 flex flex-wrap items-center justify-between gap-2">
            {/* Left: PC | Console Switch */}
            <div className="flex items-center bg-black/40 border border-white/10 rounded-lg p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setSelectedPlatform('pc')}
                className={`px-3.5 py-1.5 rounded-md transition cursor-pointer ${
                  selectedPlatform === 'pc'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {t.pc}
              </button>
              <button
                type="button"
                onClick={() => setSelectedPlatform('console')}
                className={`px-3.5 py-1.5 rounded-md transition cursor-pointer ${
                  selectedPlatform === 'console'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {t.console}
              </button>
            </div>

            {/* Middle: Game Mode Pills */}
            <div className="flex flex-wrap items-center bg-black/40 border border-white/10 rounded-lg p-0.5 gap-0.5">
              {gameModes.map((mode) => {
                const isSelected = selectedMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => handleSelectMode(mode.id)}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#ff4655] text-white shadow-[0_0_12px_rgba(255,70,85,0.4)]'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>

            {/* Right: All Acts | V26: A6 Segmented Pill */}
            <div className="flex items-center bg-black/40 border border-white/10 rounded-lg p-0.5 gap-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setSelectedSeason('Tüm Sezonlar')}
                className={`px-3 py-1.5 rounded-md transition cursor-pointer ${
                  selectedSeason === 'Tüm Sezonlar'
                    ? 'bg-[#ff4655] text-white shadow-[0_0_10px_rgba(255,70,85,0.4)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {t.allActs}
              </button>
              <button
                type="button"
                onClick={() => setSelectedSeason('V26: A6')}
                className={`px-3 py-1.5 rounded-md transition cursor-pointer ${
                  selectedSeason !== 'Tüm Sezonlar'
                    ? 'bg-[#ff4655] text-white shadow-[0_0_10px_rgba(255,70,85,0.4)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                V26: A6
              </button>
            </div>
          </div>

          {/* Subtab Views: Crosshairs / Lineups / Encounters inline shortcut */}
          {profileSubTab === 'crosshairs' ? (
            <CrosshairStudioView isPro={isPro} onOpenUpgrade={onOpenUpgrade} />
          ) : profileSubTab === 'lineups' ? (
            <LineupVaultView
              isPro={isPro}
              onOpenUpgrade={onOpenUpgrade}
              initialMap={lineupTargetMap || valClientLive?.map || ''}
            />
          ) : profileSubTab === 'encounters' ? (
            <EncountersView
              encounters={playerData.encounters}
              onSelectPlayer={(q) => {
                setProfileSubTab('overview');
                setSearchQuery(q);
                onSearch(q, region);
              }}
            />
          ) : (
            /* 1:1 TRACKER.GG 2-COLUMN OVERVIEW LAYOUT */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT SIDEBAR COLUMN (Red Box 6 & 7: CURRENT RATING Header + Rating/Peak Card) */}
              <div className="lg:col-span-4 space-y-5">
                <div className="space-y-2">
                  {/* Red Box 6 Left Header: MEVCUT DERECE / CURRENT RATING */}
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-lg font-black text-white uppercase tracking-wider font-['Teko'] leading-none">
                      {t.currentRatingHeader}
                    </h3>
                    <HelpCircle className="w-4 h-4 text-slate-500" />
                  </div>

                  {/* 1. Current Ranking / Rating / Peak Rating / Level Card */}
                  <div className="rounded-2xl border border-white/10 bg-[#0d121c] p-5 space-y-4 shadow-xl">
                    {/* Rating */}
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[11px] font-bold text-slate-400">{t.rating}</div>
                        <div className="text-xl font-black text-white">
                          {playerData.currentRank?.ratingText || playerData.currentRank?.tier}
                        </div>
                        <div className="text-xs text-val-red font-bold mt-0.5">
                          {playerData.currentRank?.rr ?? 0} RR
                        </div>
                      </div>
                      <img
                        src={playerData.currentRank?.icon}
                        alt="Current Rank"
                        className="w-16 h-16 object-contain drop-shadow-[0_0_12px_rgba(6,182,212,0.3)]"
                      />
                    </div>

                    {/* Peak Rating */}
                    <div className="border-t border-white/10 pt-4 flex items-center justify-between">
                      <div>
                        <div className="text-[11px] font-bold text-slate-400">{t.peakRating}</div>
                        <div className="text-lg font-black text-white">
                          {playerData.peakRank?.ratingText || playerData.peakRank?.tier}
                        </div>
                        <div className="text-[11px] text-slate-400 font-semibold">
                          {playerData.peakRank?.act || 'V26: ACT VI'}
                        </div>
                      </div>
                      <img
                        src={playerData.peakRank?.icon || playerData.currentRank?.icon}
                        alt="Peak Rank"
                        className="w-14 h-14 object-contain drop-shadow"
                      />
                    </div>

                    {/* Level Row */}
                    <div className="border-t border-white/10 pt-3 flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-bold">{t.accountLevel}</span>
                      <span className="px-2.5 py-0.5 rounded-lg bg-white/10 text-white font-black">
                        LVL {playerData.level}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. PREMIER ROSTER */}
                <TrackerPremierRosterCard premierTeam={playerData.premierTeam} />

                {/* 3. ACCURACY (Last 20 Matches + AVG HS% Sparkline) */}
                <TrackerAccuracyCard accuracy={playerData.accuracy} />

                {/* 4. ROLES (Duelist, Initiator, Sentinel, Controller) */}
                <TrackerRolesCard roles={playerData.roles} />

                {/* 5. TOP WEAPONS */}
                <TrackerTopWeaponsCard
                  weapons={playerData.topWeapons}
                  onViewAll={() => setProfileSubTab('weapons')}
                />

                {/* 6. TOP MAPS */}
                <TrackerTopMapsCard
                  maps={playerData.topMaps}
                  onViewAll={() => setProfileSubTab('maps')}
                />

                {/* 7. BEST MATCHES */}
                <TrackerBestMatchesCard
                  bestMatches={playerData.bestMatches}
                  onSelectMatch={(m) => setSelectedMatchDetail(m)}
                />
              </div>

              {/* RIGHT MAIN COLUMN (Red Box 6 & 7: COMPETITIVE OVERVIEW Header + Show More + Hero Rating/Donut Card) */}
              <div className="lg:col-span-8 space-y-5">
                <div className="space-y-2">
                  {/* Red Box 6 Right Header: DERECELİ GENEL BAKIŞ / COMPETITIVE OVERVIEW + Show More */}
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-black text-white uppercase tracking-wider font-['Teko'] leading-none">
                        {selectedSeason === 'Tüm Sezonlar' ? t.competitiveOverview : `${selectedSeason} ${t.competitiveOverview}`}
                      </h3>
                      <span className="text-[11px] text-slate-400 font-semibold hidden sm:inline">
                        {selectedSeason === 'Tüm Sezonlar' && playerData.allActsRecord?.matchesPlayed
                          ? `${playerData.allActsRecord.matchesPlayed} ${t.matches}`
                          : `${(playerData.stats?.wins ?? 0) + (playerData.stats?.losses ?? 0)} ${t.matches}`}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowMoreStats(!showMoreStats)}
                      className="text-xs font-bold text-val-red hover:text-red-400 transition cursor-pointer"
                    >
                      {showMoreStats ? t.showLess : t.showMore}
                    </button>
                  </div>

                  {/* Main Big Card: Live Rating, Level, Win/Loss Donut, Damage/Round (100% synced between V26: A6 & Tüm Sezonlar!) */}
                  {(() => {
                    const useAllActs = selectedSeason === 'Tüm Sezonlar' && playerData.allActsRecord?.matchesPlayed > 0;
                    const dWins = useAllActs ? playerData.allActsRecord.wins : (playerData.stats?.wins ?? 0);
                    const dLosses = useAllActs ? playerData.allActsRecord.losses : (playerData.stats?.losses ?? 0);
                    const dTotal = dWins + dLosses;
                    const dWr = useAllActs
                      ? playerData.allActsRecord.winRate
                      : (playerData.stats?.winRate ?? (dTotal > 0 ? parseFloat(((dWins / dTotal) * 100).toFixed(1)) : 0));
                    const dAdr = useAllActs && playerData.allActsRecord?.adr !== undefined ? playerData.allActsRecord.adr : (playerData.stats?.adr ?? 0);
                    const dKd = useAllActs && playerData.allActsRecord?.kd !== undefined ? playerData.allActsRecord.kd : (playerData.stats?.kd ?? 0);
                    const dHs = useAllActs && playerData.allActsRecord?.headshotPct !== undefined ? playerData.allActsRecord.headshotPct : (playerData.stats?.headshotPct ?? 0);
                    const dAcs = useAllActs && playerData.allActsRecord?.acs !== undefined ? playerData.allActsRecord.acs : (playerData.stats?.acs ?? 0);
                    const dDd = useAllActs && playerData.allActsRecord?.ddDelta !== undefined ? playerData.allActsRecord.ddDelta : (playerData.stats?.ddDelta ?? 0);
                    const dKad = useAllActs && playerData.allActsRecord?.kadRatio !== undefined ? playerData.allActsRecord.kadRatio : (playerData.stats?.kadRatio ?? 0);

                    return (
                  <div className="relative overflow-hidden bg-gradient-to-r from-[#0d131f] via-[#101726] to-[#0a0f18] border border-white/10 rounded-2xl p-6 shadow-xl">
                  <div className="absolute right-6 top-1/2 -translate-y-1/2 text-8xl font-black text-white/[0.03] select-none pointer-events-none uppercase tracking-widest font-mono">
                    {(playerData.currentRank?.tier || 'PLATINUM').split(' ')[0]}
                  </div>

                  <div className="relative z-10 grid grid-cols-1 sm:grid-cols-4 items-center gap-6">
                    <div className="flex items-center gap-4 sm:col-span-2">
                      <img
                        src={playerData.currentRank?.icon}
                        alt="Current Rank"
                        className="w-20 h-20 object-contain drop-shadow-[0_0_20px_rgba(6,182,212,0.3)]"
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-400">
                          Rating • {selectedSeason}
                        </div>
                        <div className="text-2xl font-black text-white tracking-wide">
                          {playerData.currentRank?.ratingText || playerData.currentRank?.tier}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-slate-400 font-semibold">Level</span>
                          <span className="text-sm font-black text-white">{playerData.level}</span>
                        </div>
                      </div>
                    </div>

                    {/* Win / Loss Circular Donut */}
                    <div className="flex items-center justify-center sm:justify-start gap-3">
                      <div className="relative w-16 h-16 flex items-center justify-center flex-shrink-0">
                        <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                          <path
                            className="text-red-500/80"
                            strokeWidth="3.5"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                          <path
                            className="text-emerald-400"
                            strokeDasharray={`${dTotal > 0 ? Math.round((dWins / dTotal) * 100) : 0}, 100`}
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                          <span className="text-[11px] font-black text-white leading-none">
                            {dWins} W
                          </span>
                          <span className="text-[10px] font-black text-red-400 leading-none mt-0.5">
                            {dLosses} L
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-200">
                          %{dWr} WR
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {dTotal} Maç
                        </div>
                      </div>
                    </div>

                    {/* Damage / Round */}
                    <div className="text-left sm:text-right">
                      <div className="text-xs font-bold text-slate-400">Damage/Round</div>
                      <div className="text-3xl font-black text-white tracking-tight">
                        {dAdr}
                      </div>
                      <div className="inline-block mt-1 text-xs font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-full">
                        {playerData.stats?.topPercent || 'Canlı Veri'}
                      </div>
                    </div>
                  </div>

                  {/* Tracker.gg 4-Box Core Metrics Strip (100% synced with selected season!) */}
                  {showMoreStats && (
                    <>
                      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-white/10">
                        <div className="bg-black/35 border border-white/5 rounded-xl p-3">
                          <div className="text-[11px] text-slate-400 font-semibold">{t.damagePerRound}</div>
                          <div className="text-lg font-black text-white mt-0.5">{dAdr}</div>
                        </div>
                        <div className="bg-black/35 border border-white/5 rounded-xl p-3">
                          <div className="text-[11px] text-slate-400 font-semibold">{t.kdRatio}</div>
                          <div className={`text-lg font-black mt-0.5 ${dKd >= 1 ? 'text-emerald-400' : 'text-white'}`}>
                            {dKd}
                          </div>
                        </div>
                        <div className="bg-black/35 border border-white/5 rounded-xl p-3">
                          <div className="text-[11px] text-slate-400 font-semibold">{t.headshotPct}</div>
                          <div className="text-lg font-black text-white mt-0.5">{dHs}%</div>
                        </div>
                        <div className="bg-black/35 border border-white/5 rounded-xl p-3">
                          <div className="text-[11px] text-slate-400 font-semibold">{t.winPct}</div>
                          <div className={`text-lg font-black mt-0.5 ${dWr >= 50 ? 'text-emerald-400' : 'text-val-red'}`}>
                            {dWr}%
                          </div>
                        </div>
                      </div>

                      {/* Secondary Detailed Metrics Row */}
                      <div className="relative z-10 grid grid-cols-3 sm:grid-cols-6 gap-3 mt-3 pt-3 border-t border-white/5 text-xs">
                        <div>
                          <div className="text-[10px] text-slate-400">{t.wins}</div>
                          <div className="font-black text-white">{dWins}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400">{t.losses}</div>
                          <div className="font-black text-red-400">{dLosses}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400">KAST</div>
                          <div className="font-black text-white">{playerData.stats?.kast || 72}%</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400">DDΔ/Round</div>
                          <div className={`font-black ${dDd >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {dDd >= 0 ? `+${dDd}` : dDd}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400">ACS</div>
                          <div className="font-black text-white">{dAcs}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400">KAD Ratio</div>
                          <div className="font-black text-white">{dKad}</div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
                    );
                  })()}
                </div>

                {/* Daily Session Summary + Desktop Match Notification */}
                <DailySessionCard playerData={playerData} />

                {/* Live MMR / RR (KP) History Chart */}
                <MmrHistoryChartCard mmrHistory={playerData.mmrHistory} />

                {/* BOZKURT Score (0-1000) & Smart Match Coaching */}
                <BozkurtScoreCoachingCard coaching={playerData.bozkurtCoaching} />

                {/* Last 20 Matches Summary + 8-Match Score Strip (Screenshot 5 Top) */}
                <TrackerRecentStripCard
                  last20Summary={playerData.last20Summary}
                  recentStrip={playerData.recentStrip}
                />

                {/* Mode-Filtered Day-Grouped Matches Section (On-Demand Live Fetch per Mode!) */}
                {(() => {
                  const rawModeGroups =
                    selectedMode === 'competitive'
                      ? playerData.groupedMatches || []
                      : selectedMode === 'all'
                      ? (Array.isArray(modeExtraMatches.all)
                          ? modeExtraMatches.all
                          : playerData.allMatchesGrouped) || []
                      : (Array.isArray(modeExtraMatches[selectedMode])
                          ? modeExtraMatches[selectedMode]
                          : playerData.modeMatches?.[selectedMode]) || [];

                  // Collect unique agents & maps for instant filter dropdowns
                  const allModeMatchesFlat = rawModeGroups.flatMap((g) => g.matches || []);
                  const uniqueAgents = [...new Set(allModeMatchesFlat.map((m) => m.agent).filter(Boolean))];
                  const uniqueMaps = [...new Set(allModeMatchesFlat.map((m) => m.map).filter(Boolean))];

                  const activeModeGroups = rawModeGroups
                    .map((g) => {
                      const filtered = (g.matches || []).filter((m) => {
                        if (matchFilterResult === 'win' && !m.won) return false;
                        if (matchFilterResult === 'loss' && m.won) return false;
                        if (matchFilterAgent !== 'all' && m.agent !== matchFilterAgent) return false;
                        if (matchFilterMap !== 'all' && m.map !== matchFilterMap) return false;
                        return true;
                      });
                      return { ...g, matches: filtered, matchCount: filtered.length };
                    })
                    .filter((g) => g.matches.length > 0);

                  // Show at least 35 matches upfront by default (10-15+ more than Tracker.gg!), expandable up to 100+
                  let defaultGroupCount = 0;
                  let accDefaultMatches = 0;
                  for (const grp of activeModeGroups) {
                    defaultGroupCount += 1;
                    accDefaultMatches += grp.matches.length;
                    if (accDefaultMatches >= 35) break;
                  }
                  const totalFilteredMatches = activeModeGroups.reduce((acc, g) => acc + g.matches.length, 0);
                  const visibleGroups = showAllMatches ? activeModeGroups : activeModeGroups.slice(0, defaultGroupCount);
                  const visibleMatchCount = visibleGroups.reduce((acc, g) => acc + g.matches.length, 0);
                  const hiddenMatchCount = Math.max(0, totalFilteredMatches - visibleMatchCount);

                  return (
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
                        <h3 className="text-base font-black text-white uppercase tracking-wider font-['Teko'] text-xl leading-none">
                          {gameModes.find((m) => m.id === selectedMode)?.label} Maçları ({selectedSeason})
                        </h3>
                        <span className="text-[11px] text-slate-400 font-semibold">
                          {visibleMatchCount === totalFilteredMatches
                            ? `Toplam ${totalFilteredMatches} karşılaşma gösteriliyor`
                            : `${visibleMatchCount} / ${totalFilteredMatches} karşılaşma gösteriliyor`}
                        </span>
                      </div>

                      {/* Smart Match Filter Bar (Result + Agent + Map) */}
                      {allModeMatchesFlat.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-[#0d121c] border border-white/10 text-xs">
                          <div className="flex items-center bg-black/50 border border-white/10 rounded-lg p-0.5 font-bold">
                            {[
                              { id: 'all', label: 'Tümü' },
                              { id: 'win', label: 'Zafer' },
                              { id: 'loss', label: 'Bozgun' }
                            ].map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setMatchFilterResult(opt.id)}
                                className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                                  matchFilterResult === opt.id
                                    ? opt.id === 'win'
                                      ? 'bg-emerald-500/25 text-emerald-300'
                                      : opt.id === 'loss'
                                      ? 'bg-val-red/25 text-val-red'
                                      : 'bg-white/15 text-white'
                                    : 'text-slate-400 hover:text-white'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>

                          <select
                            value={matchFilterAgent}
                            onChange={(e) => setMatchFilterAgent(e.target.value)}
                            className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-white font-bold focus:outline-none focus:border-val-red cursor-pointer"
                          >
                            <option value="all" className="bg-slate-900">Tüm Ajanlar</option>
                            {uniqueAgents.map((a) => (
                              <option key={a} value={a} className="bg-slate-900">{a}</option>
                            ))}
                          </select>

                          <select
                            value={matchFilterMap}
                            onChange={(e) => setMatchFilterMap(e.target.value)}
                            className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-white font-bold focus:outline-none focus:border-val-red cursor-pointer"
                          >
                            <option value="all" className="bg-slate-900">Tüm Haritalar</option>
                            {uniqueMaps.map((mp) => (
                              <option key={mp} value={mp} className="bg-slate-900">{mp}</option>
                            ))}
                          </select>

                          {(matchFilterResult !== 'all' || matchFilterAgent !== 'all' || matchFilterMap !== 'all') && (
                            <button
                              type="button"
                              onClick={() => {
                                setMatchFilterResult('all');
                                setMatchFilterAgent('all');
                                setMatchFilterMap('all');
                              }}
                              className="ml-auto px-2.5 py-1 rounded-lg bg-white/5 hover:bg-val-red/20 text-slate-300 hover:text-val-red font-bold transition cursor-pointer"
                            >
                              Filtreyi Sıfırla
                            </button>
                          )}
                        </div>
                      )}

                      {isModeLoading ? (
                        <div className="rounded-2xl bg-[#0d121c] border border-white/10 p-8 text-center space-y-2.5">
                          <div className="w-6 h-6 border-2 border-val-red border-t-transparent rounded-full animate-spin mx-auto" />
                          <p className="text-xs text-slate-300 font-semibold">
                            {gameModes.find((m) => m.id === selectedMode)?.label} maçları Riot sunucularından canlı çekiliyor...
                          </p>
                        </div>
                      ) : visibleGroups.length === 0 ? (
                        <div className="rounded-2xl bg-[#0d121c] border border-white/10 p-8 text-center text-xs text-slate-400">
                          Bu modda ({gameModes.find((m) => m.id === selectedMode)?.label}) henüz kayıtlı maç bulunamadı.
                        </div>
                      ) : (
                        visibleGroups.map((group, gIdx) => (
                          <div
                            key={gIdx}
                            className="bg-[#151921] rounded-lg border border-white/[0.07] overflow-hidden"
                          >
                            {/* Date Header Strip */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 px-3.5 py-2 bg-[#101318] border-b border-white/[0.07] text-xs">
                              <div className="flex items-center gap-2.5">
                                <span className="text-xs font-bold text-white tracking-wide">
                                  {group.date}
                                </span>
                                <span className="bg-[#1C212B] text-slate-300 font-semibold px-1.5 py-0.5 rounded text-[11px] tabular-nums">
                                  {group.matchCount}
                                </span>
                                <span className="font-bold text-[#22C55E] tabular-nums">
                                  {group.summary.record}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-3 text-slate-400 text-[11px] tabular-nums">
                                <span>
                                  K/D <strong className="text-white">{group.summary.kd}</strong>
                                </span>
                                <span className="hidden xl:inline">{group.summary.kdaStats}</span>
                                <span className="text-slate-300 font-semibold">
                                  {group.summary.kdaRatio}
                                </span>
                                <span>
                                  DDΔ{' '}
                                  <strong
                                    className={
                                      String(group.summary.ddDelta).startsWith('+')
                                        ? 'text-[#22C55E]'
                                        : 'text-[#EF4444]'
                                    }
                                  >
                                    {group.summary.ddDelta}
                                  </strong>
                                </span>
                                <span>
                                  HS% <strong className="text-white">{group.summary.hsPct}</strong>
                                </span>
                                <span>
                                  ACS <strong className="text-white">{group.summary.acs}</strong>
                                </span>
                              </div>
                            </div>

                            {/* Match Rows */}
                            <div className="divide-y divide-white/[0.05]">
                              {group.matches.map((m) => {
                                const isWin = m.won;
                                return (
                                  <div
                                    key={m.id}
                                    onClick={() => handleOpenMatchDetail(m)}
                                    className={`px-3 py-2.5 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-3 transition hover:bg-[#1C212B] cursor-pointer border-l-[3px] tabular-nums ${
                                      isWin
                                        ? 'border-l-[#22C55E] bg-[#151921]'
                                        : 'border-l-[#EF4444] bg-[#151921]'
                                    }`}
                                  >
                                    {/* Agent & Map & Placement */}
                                    <div className="flex items-center gap-3 min-w-[180px]">
                                      <img
                                        src={m.agentIcon}
                                        alt={m.agent}
                                        className="w-10 h-10 rounded-md bg-[#090B0E] border border-white/10 object-cover flex-shrink-0"
                                      />
                                      <div>
                                        <div className="text-[10px] text-slate-400 font-medium">
                                          {m.timeAgo}
                                        </div>
                                        <div className="flex items-center gap-2 mt-0.5">
                                          <span className="text-xs font-bold text-white">{m.map}</span>
                                          {m.placement === 'MVP' ? (
                                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#E5A93C] text-black">
                                              MVP
                                            </span>
                                          ) : (
                                            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#101318] text-slate-300 border border-white/[0.07]">
                                              {m.placement}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    {/* Rank Icon & Score */}
                                    <div className="flex items-center gap-2.5 min-w-[100px]">
                                      <img
                                        src={m.rankIcon || playerData.currentRank.icon}
                                        alt="Tier"
                                        className="w-6 h-6 object-contain"
                                      />
                                      <div className="text-sm font-black whitespace-nowrap">
                                        <span className="text-emerald-400">{m.score.split(':')[0]}</span>
                                        <span className="text-slate-400 mx-0.5">:</span>
                                        <span className={isWin ? 'text-white' : 'text-red-400'}>
                                          {m.score.split(':')[1]}
                                        </span>
                                      </div>
                                    </div>

                                    {/* TRS & Badges */}
                                    <div className="flex flex-wrap items-center gap-1.5 flex-1">
                                      {m.trs && (
                                        <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-black text-[11px]">
                                          <Shield className="w-3 h-3 text-emerald-400" />
                                          <span>TRS {m.trs}</span>
                                        </div>
                                      )}
                                      {m.badges?.map((badge, bIdx) => (
                                        <span
                                          key={bIdx}
                                          className="px-1.5 py-0.5 rounded bg-black/40 border border-white/10 text-[10px] font-semibold text-slate-300"
                                        >
                                          {badge}
                                        </span>
                                      ))}
                                    </div>

                                    {/* Stats Columns */}
                                    <div className="flex items-center gap-4 text-xs text-right">
                                      <div>
                                        <div
                                          className={`font-black ${
                                            parseFloat(m.kd) >= 1 ? 'text-emerald-400' : 'text-red-400'
                                          }`}
                                        >
                                          {m.kd}
                                        </div>
                                        <div className="text-[9px] text-slate-500 font-medium">K/D</div>
                                      </div>
                                      <div>
                                        <div className="font-bold text-white whitespace-nowrap">{m.kda}</div>
                                        <div className="text-[9px] text-slate-500 font-medium">K/D/A</div>
                                      </div>
                                      <div>
                                        <div
                                          className={`font-bold ${
                                            String(m.ddDelta).startsWith('+')
                                              ? 'text-emerald-400'
                                              : 'text-red-400'
                                          }`}
                                        >
                                          {m.ddDelta}
                                        </div>
                                        <div className="text-[9px] text-slate-500 font-medium">DDΔ</div>
                                      </div>
                                      <div>
                                        <div className="font-bold text-orange-400">%{m.hs}</div>
                                        <div className="text-[9px] text-slate-500 font-medium">HS%</div>
                                      </div>
                                      <div>
                                        <div className="font-black text-val-red">{m.acs}</div>
                                        <div className="text-[9px] text-slate-500 font-medium">ACS</div>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))
                      )}

                      {/* View All Matches Button */}
                      {activeModeGroups.length > defaultGroupCount && (
                        <button
                          type="button"
                          onClick={() => setShowAllMatches(!showAllMatches)}
                          className="w-full py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 text-xs font-black text-white transition"
                        >
                          {showAllMatches
                            ? 'Daha Az Maç Göster ▲'
                            : `Tüm Attığın Maçları Gör (+${hiddenMatchCount} Maç • +${activeModeGroups.length - defaultGroupCount} Gün Daha) ▼`}
                        </button>
                      )}
                    </div>
                  );
                })()}

                {/* Season History Table (E1:A3 -> V26:A6) */}
                <SeasonHistoryCard seasonHistory={playerData.seasonHistory} />

                {/* TRACKER.GG TOP AGENTS DETAILED TABLE */}
                <div className="rounded-2xl bg-[#0d121c] border border-white/10 overflow-hidden shadow-lg">
                  <div className="px-5 py-3.5 bg-[#0a0f18] border-b border-white/5 flex items-center justify-between">
                    <h3 className="text-sm font-black text-white uppercase tracking-wider font-['Teko'] text-xl leading-none flex items-center gap-2">
                      <Users className="w-4 h-4 text-val-red" />
                      <span>TOP AGENTS • {selectedSeason}</span>
                    </h3>
                    <span className="text-[11px] text-slate-400">Tüm Ajan Performansı</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-white/[0.02] text-[10px] uppercase text-slate-400 border-b border-white/5">
                        <tr>
                          <th className="py-2.5 px-4">Agent</th>
                          <th className="py-2.5 px-3 text-right">Maç</th>
                          <th className="py-2.5 px-3 text-right">Win %</th>
                          <th className="py-2.5 px-3 text-right">K/D</th>
                          <th className="py-2.5 px-3 text-right">ADR</th>
                          <th className="py-2.5 px-3 text-right">ACS</th>
                          <th className="py-2.5 px-3 text-right">DDΔ</th>
                          <th className="py-2.5 px-4 text-right">HS%</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {playerData.topAgents.map((agent) => (
                          <tr key={agent.name} className="hover:bg-white/[0.03] transition">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={agent.icon}
                                  alt={agent.name}
                                  className="w-9 h-9 rounded-lg bg-slate-900 border border-white/10 object-cover"
                                />
                                <div>
                                  <div className="font-bold text-white">{agent.name}</div>
                                  <div className="text-[10px] text-slate-400">
                                    {agent.role} {agent.time ? `• ${agent.time}` : ''}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right font-bold text-slate-300">
                              {agent.matches}
                            </td>
                            <td className="py-3 px-3 text-right font-black text-emerald-400">
                              %{agent.winRate}
                            </td>
                            <td className="py-3 px-3 text-right font-black text-white">
                              {agent.kd}
                            </td>
                            <td className="py-3 px-3 text-right font-semibold text-slate-300">
                              {agent.adr || 175.4}
                            </td>
                            <td className="py-3 px-3 text-right font-bold text-val-red">
                              {agent.acs || 252}
                            </td>
                            <td className="py-3 px-3 text-right font-bold text-emerald-400">
                              {agent.ddDelta || '+28'}
                            </td>
                            <td className="py-3 px-4 text-right font-bold text-orange-400">
                              %{agent.hs || 22}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW: FULL MATCH HISTORY */}
      {activeTab === 'history' && !isLoading && playerData && (
        <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
          <h3 className="text-base font-black text-white flex items-center gap-2">
            <History className="w-5 h-5 text-val-red" />
            <span>Valorant Karşılaşma Geçmişi</span>
          </h3>
          <div className="space-y-3">
            {playerData.recentMatches.map((match) => {
              const isWin = match.result === 'VICTORY';
              return (
                <div
                  key={match.id}
                  className={`p-4 rounded-xl border flex items-center justify-between ${
                    isWin ? 'bg-emerald-500/[0.04] border-emerald-500/20' : 'bg-red-500/[0.04] border-red-500/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img src={match.agentIcon} alt={match.agent} className="w-12 h-12 rounded-xl bg-slate-800 border border-white/10" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-black ${isWin ? 'text-emerald-400' : 'text-red-400'}`}>
                          {isWin ? 'ZAFER' : 'BOZGUN'}
                        </span>
                        <span className="text-sm font-bold text-white">{match.score}</span>
                        <span className="text-xs text-slate-400">• {match.map}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{match.agent} • {match.date}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="text-xs font-bold text-white">{match.kills} / {match.deaths} / {match.assists}</div>
                      <div className="text-[10px] text-slate-400">K/D/A</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-val-red">{match.acs}</div>
                      <div className="text-[10px] text-slate-400">ACS</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-orange-400">%{match.hs}</div>
                      <div className="text-[10px] text-slate-400">HS</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW: LIVE MATCH / LOBBY RADAR (REAL RIOT CLIENT LOCKFILE + LAST MATCH 10-PLAYER ANALYSIS) */}
      {activeTab === 'live' && (
        <LiveRiotRadarView
          playerData={playerData}
          onSelectPlayer={(q, r) => {
            if (onChangeTab) onChangeTab('overview');
            setSearchQuery(q);
            onSearch(q, r || region);
          }}
        />
      )}

      {/* VIP FEATURE: AI COACH */}
      {activeTab === 'aicoach' && (
        <AiCoachView
          activeGame="valorant"
          playerData={playerData}
          isPro={isPro}
          onOpenUpgrade={onOpenUpgrade}
        />
      )}

      {/* VIP FEATURE: LINEUP VAULT */}
      {activeTab === 'lineups' && (
        <LineupVaultView
          isPro={isPro}
          onOpenUpgrade={onOpenUpgrade}
          initialMap={lineupTargetMap || valClientLive?.map || ''}
        />
      )}

      {/* FEATURE: SQUAD LEADERBOARD & MINI AIM TRAINER */}
      {activeTab === 'squad' && (
        <SquadAndAimView
          onSelectPlayer={(q) => {
            if (onChangeTab) onChangeTab('overview');
            setSearchQuery(q);
            onSearch(q, region);
          }}
        />
      )}

      {/* VIP FEATURE: CROSSHAIR STUDIO */}
      {activeTab === 'crosshairs' && (
        <CrosshairStudioView
          isPro={isPro}
          onOpenUpgrade={onOpenUpgrade}
        />
      )}

      {/* VIEW: ARSENAL & WEAPON STATS */}
      {activeTab === 'arsenal' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-4 rounded-2xl border border-white/5 space-y-2">
              <h3 className="text-sm font-bold text-white mb-3">Silah Seçimi</h3>
              {VALORANT_ARSENAL.map((w) => (
                <button
                  key={w.name}
                  onClick={() => setSelectedWeapon(w)}
                  className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between ${
                    selectedWeapon.name === w.name
                      ? 'bg-val-red/15 border-val-red/40 text-white font-bold'
                      : 'bg-white/[0.02] border-white/5 text-slate-400 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-white">{w.name}</div>
                    <div className="text-[10px] text-slate-400">{w.type}</div>
                  </div>
                  <span className="text-xs text-val-red font-bold">{w.cost} ¤</span>
                </button>
              ))}
            </div>

            <div className="md:col-span-2 glass-card p-6 rounded-2xl border border-white/5 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <h3 className="text-2xl font-black text-white">{selectedWeapon.name}</h3>
                  <p className="text-xs text-slate-400">{selectedWeapon.type} • {selectedWeapon.tier}</p>
                </div>
                <div className="text-xl font-black text-val-red">{selectedWeapon.cost} Kredi</div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{selectedWeapon.desc}</p>

              <div className="grid grid-cols-3 gap-3 pt-3">
                <div className="bg-black/30 p-4 rounded-xl border border-white/5 text-center">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Kafa Hasarı (Head)</div>
                  <div className="text-2xl font-black text-val-red mt-1">{selectedWeapon.head} HP</div>
                </div>
                <div className="bg-black/30 p-4 rounded-xl border border-white/5 text-center">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Gövde Hasarı (Body)</div>
                  <div className="text-2xl font-black text-white mt-1">{selectedWeapon.body} HP</div>
                </div>
                <div className="bg-black/30 p-4 rounded-xl border border-white/5 text-center">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Bacak Hasarı (Legs)</div>
                  <div className="text-2xl font-black text-slate-400 mt-1">{selectedWeapon.legs} HP</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: LIVE RADIANT LEADERBOARD (TOP 100) */}
      {activeTab === 'leaderboard' && (
        <LiveRadiantLeaderboardView
          onSelectPlayer={(q, r) => {
            if (onChangeTab) onChangeTab('overview');
            setSearchQuery(q);
            onSearch(q, r || 'eu');
          }}
        />
      )}
      {/* FULL TRACKER.GG MATCH SCOREBOARD MODAL (Click any of the 10 players to open their profile!) */}
      <MatchDetailModal
        isOpen={!!selectedMatchDetail}
        onClose={() => {
          setSelectedMatchDetail(null);
          setIsMatchDetailLoading(false);
        }}
        match={selectedMatchDetail}
        isLoading={isMatchDetailLoading}
        onSelectPlayer={(q) => {
          setProfileSubTab('overview');
          setSearchQuery(q);
          onSearch(q, region);
        }}
      />

      {/* 1v1 LIVE FRIEND COMPARISON MODAL */}
      <ComparePlayersModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        playerA={playerData}
      />

      {/* STREAMER OBS OVERLAY MODAL */}
      <ObsOverlayModal
        isOpen={isObsOpen}
        onClose={() => setIsObsOpen(false)}
        playerData={playerData}
      />

      {/* SHAREABLE HD PNG PLAYER CARD MODAL */}
      <SharePlayerCardModal
        isOpen={isShareCardOpen}
        onClose={() => setIsShareCardOpen(false)}
        playerData={playerData}
      />

      {/* DISCORD WEBHOOK SHARE MODAL */}
      <DiscordWebhookModal
        isOpen={isDiscordOpen}
        onClose={() => setIsDiscordOpen(false)}
        playerData={playerData}
      />
    </div>
  );
}
