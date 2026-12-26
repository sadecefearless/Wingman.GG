import React, { useState } from 'react';
import {
  Search,
  Crosshair,
  Award,
  Calendar,
  Users,
  Trophy,
  Gamepad2,
  Star,
  RefreshCw,
  ArrowLeft,
  Eye,
  HelpCircle,
  MoreVertical,
  Flame,
  Shield
} from 'lucide-react';
import { MOCK_APEX_PLAYERS } from '../services/multiGameData';
import { fetchGameTrackerProfile } from '../services/api';

const APEX_PLATFORMS = [
  { id: 'ea', label: 'EA / Origin', placeholder: 'Enter Origin / EA ID (örn: ZIP_Exguze, ImperialHal)...' },
  { id: 'steam', label: 'Steam', placeholder: 'Steam Kullanıcı Adı veya SteamID64 gir...' },
  { id: 'xbox', label: 'Xbox', placeholder: 'Xbox Gamertag gir...' },
  { id: 'psn', label: 'PlayStation', placeholder: 'PlayStation (PSN) ID gir...' }
];

const LEGEND_COLORS = {
  Wraith: 'from-indigo-600 to-purple-900',
  Octane: 'from-emerald-600 to-teal-900',
  Lifeline: 'from-pink-600 to-rose-900',
  Horizon: 'from-sky-500 to-blue-900',
  Pathfinder: 'from-cyan-500 to-slate-900',
  Wattson: 'from-blue-500 to-indigo-900',
  Bloodhound: 'from-red-600 to-stone-900',
  Bangalore: 'from-amber-600 to-stone-900'
};

function enrichApexProfile(raw, platformLabel = 'EA') {
  const name = raw.name || 'ApexPlayer';
  const totalKills = Number(raw.stats?.kills || 4200);
  const totalDmg = Number(raw.stats?.damage || totalKills * 270);
  const totalWins = Number(raw.stats?.wins || Math.max(12, Math.round(totalKills / 30)));
  const level = Number(raw.level || 450);
  const rpNum = parseInt(String(raw.rp || '8961').replace(/[^0-9]/g, ''), 10) || 8961;
  const peakRp = raw.peakRp || Math.max(rpNum, rpNum + 2400);
  const peakRank = raw.peakRank || (peakRp >= 16000 ? 'Apex Predator' : peakRp >= 12000 ? 'Diamond 3' : 'Platinum 2');
  const mainLeg = raw.mainLegend || 'Wraith';

  const legends = raw.legends || [
    {
      name: mainLeg,
      isCurrent: true,
      kills: Math.round(totalKills * 0.63),
      killsTop: 'Top 3.9%',
      damage: Math.round(totalDmg * 0.78),
      damageTop: 'Top 6.0%',
      wins: Math.round(totalWins * 0.62),
      winsTop: 'Top 14.0%'
    },
    {
      name: mainLeg === 'Octane' ? 'Wraith' : 'Octane',
      isCurrent: false,
      kills: Math.round(totalKills * 0.14),
      killsTop: 'Top 25.0%',
      damage: Math.round(totalDmg * 0.08),
      damageTop: 'Bottom 27.0%',
      wins: Math.round(totalWins * 0.13),
      winsTop: 'Bottom 50.0%'
    },
    {
      name: mainLeg === 'Lifeline' ? 'Horizon' : 'Lifeline',
      isCurrent: false,
      kills: Math.round(totalKills * 0.11),
      killsTop: 'Top 12.0%',
      damage: Math.round(totalDmg * 0.11),
      damageTop: 'Top 24.0%',
      wins: Math.round(totalWins * 0.15),
      winsTop: 'Top 40.0%'
    }
  ];

  const sessions = Array.isArray(raw.sessions)
    ? raw.sessions
    : [
        { ago: '8 minutes ago', legend: mainLeg, mode: 'Battle Royale', rp: rpNum.toLocaleString(), level, kills: Math.max(4, Math.round(totalKills * 0.015)), damage: Math.max(1800, Math.round(totalDmg * 0.02)), wins: Math.max(1, Math.round(totalWins * 0.012)) },
        { ago: '2 weeks ago', legend: 'Wattson', mode: 'Battle Royale', rp: Math.max(1000, rpNum - 1336).toLocaleString(), level: Math.max(1, level - 2), kills: 14, damage: 4920, wins: 1 }
      ];

  const rpTrend = raw.rpTrend || [
    Math.max(1200, rpNum - 2400),
    Math.max(1200, rpNum - 2400),
    Math.max(1200, rpNum - 2100),
    Math.max(1200, rpNum - 1800),
    rpNum
  ];

  return {
    name,
    platform: raw.platform || platformLabel,
    views: raw.views || 4,
    level,
    rank: raw.rank || 'Platinum 4',
    rpNum,
    rpText: `${rpNum.toLocaleString()} RP`,
    rankTop: raw.rankTop || 'Top 32.0%',
    peakRank,
    peakRpText: `${peakRp.toLocaleString()} RP`,
    seasonName: 'Season 31 Ratings',
    stats: {
      kills: totalKills,
      damage: totalDmg,
      wins: totalWins,
      kd: raw.stats?.kd || 2.15
    },
    legends,
    sessions,
    rpTrend
  };
}

const APEX_PRESETS = {
  eclipseslayeryt: {
    name: 'EclipseSlayeryt',
    platform: 'EA',
    views: 4,
    level: 971,
    rank: 'Platinum 4',
    rp: '8,961 RP',
    rankTop: 'Top 32.0%',
    peakRank: 'Diamond 3',
    peakRp: 13177,
    mainLegend: 'Wraith',
    stats: { kills: 10309, damage: 2760597, wins: 340, kd: 2.38 },
    legends: [
      { name: 'Wraith', isCurrent: true, kills: 6536, killsTop: 'Top 3.9%', damage: 2454758, damageTop: '#32,259 • Top 6.0%', wins: 212, winsTop: 'Top 14.0%' },
      { name: 'Octane', isCurrent: false, kills: 995, killsTop: 'Top 25.0%', damage: 3280, damageTop: 'Bottom 27.0%', wins: 38, winsTop: 'Bottom 50.0%' },
      { name: 'Lifeline', isCurrent: false, kills: 848, killsTop: 'Top 12.0%', damage: 297458, damageTop: 'Top 24.0%', wins: 44, winsTop: 'Top 40.0%' }
    ],
    sessions: [
      { ago: '8 minutes ago', legend: 'Wraith', mode: 'Battle Royale', rp: '8,961', level: 971, kills: 179, damage: 67377, wins: 4 },
      { ago: '2 weeks ago', legend: 'Wattson', mode: 'Battle Royale', rp: '7,625', level: 969, kills: 0, damage: 0, wins: 0 },
      { ago: '3 weeks ago', legend: 'Wraith', mode: 'Battle Royale', rp: '13,177', level: 963, kills: 4, damage: 938, wins: 0 }
    ]
  }
};

const APEX_TOP_LEADERS = [
  {
    name: 'ZIP_Exguze',
    metricLabel: 'Rank Score',
    metricValue: '89,588',
    avatarType: 'smiley-gold',
    profile: {
      name: 'ZIP_Exguze',
      platform: 'PC (EA)',
      mainLegend: 'Horizon',
      level: 2480,
      rank: 'Apex Predator #1',
      rp: '89,588 RP',
      peakRank: 'Apex Predator #1',
      peakRp: 89588,
      rankTop: 'Top 0.1%',
      stats: { kills: 64210, damage: 24800000, kd: 5.42, wins: 3120 }
    }
  },
  {
    name: 'vBuriedTV',
    metricLabel: 'Kills',
    metricValue: '432,276',
    avatarType: 'smiley-slate',
    profile: {
      name: 'vBuriedTV',
      platform: 'PC (Steam)',
      mainLegend: 'Wraith',
      level: 4120,
      rank: 'Apex Predator',
      rp: '42,150 RP',
      peakRank: 'Apex Predator',
      peakRp: 54200,
      rankTop: 'Top 0.2%',
      stats: { kills: 432276, damage: 138400000, kd: 6.18, wins: 9840 }
    }
  },
  {
    name: 'CatchMyWh1stler',
    metricLabel: 'Level',
    metricValue: '10,447',
    avatarType: 'trn-red',
    profile: {
      name: 'CatchMyWh1stler',
      platform: 'PC (EA)',
      mainLegend: 'Pathfinder',
      level: 10447,
      rank: 'Master',
      rp: '24,900 RP',
      peakRank: 'Master',
      peakRp: 29400,
      rankTop: 'Top 1.2%',
      stats: { kills: 198420, damage: 64200000, kd: 3.94, wins: 6120 }
    }
  }
];

export default function ApexTracker() {
  const [platform, setPlatform] = useState('ea');
  const [query, setQuery] = useState('');
  const [player, setPlayer] = useState(null);
  const [apiNotice, setApiNotice] = useState('');
  const [subTab, setSubTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [isFav, setIsFav] = useState(false);

  const runSearch = async (rawQuery, selectedPlat = platform) => {
    const clean = (rawQuery || '').trim();
    if (!clean) return;
    setIsLoading(true);
    setApiNotice('');
    setSubTab('overview');
    const platLabel = selectedPlat === 'steam' ? 'STEAM' : selectedPlat === 'ea' ? 'EA' : selectedPlat.toUpperCase();

    const live = await fetchGameTrackerProfile('apex', clean, platLabel);
    if (live?.isRealLive) {
      setPlayer({ ...enrichApexProfile(live, platLabel), isRealLive: true });
      setIsLoading(false);
      return;
    }

    const q = clean.toLowerCase();
    const preset = APEX_PRESETS[q];
    const leaderMatch = APEX_TOP_LEADERS.find((l) => l.name.toLowerCase() === q);
    if (preset) {
      setPlayer({ ...enrichApexProfile(preset, platLabel), isRealLive: false });
      setApiNotice(live?.error || 'Canlı Apex API için Vercel sunucusunda APEX_API_KEY tanımlı olmalıdır (örnek pro vitrini gösteriliyor).');
    } else if (leaderMatch) {
      setPlayer({ ...enrichApexProfile(leaderMatch.profile, platLabel), isRealLive: false });
      setApiNotice(live?.error || 'Canlı Apex API için Vercel sunucusunda APEX_API_KEY tanımlı olmalıdır (örnek pro vitrini gösteriliyor).');
    } else if (MOCK_APEX_PLAYERS[q]) {
      setPlayer({ ...enrichApexProfile(MOCK_APEX_PLAYERS[q], platLabel), isRealLive: false });
      setApiNotice(live?.error || 'Canlı Apex API için Vercel sunucusunda APEX_API_KEY tanımlı olmalıdır (örnek pro vitrini gösteriliyor).');
    } else {
      setPlayer(null);
      setApiNotice(live?.error || `${clean} için canlı Apex verisi alınamadı. Gerçek veri için Vercel sunucusunda APEX_API_KEY gereklidir.`);
    }
    setIsLoading(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    runSearch(query, platform);
  };

  const handleSteamQuickSignIn = () => {
    setPlatform('steam');
    try {
      const acc = JSON.parse(localStorage.getItem('wingman_user_account_v1') || '{}');
      if (acc.steamId) {
        setQuery(acc.steamId);
        runSearch(acc.steamId, 'steam');
        return;
      }
    } catch (_) {}
    const target = query.trim() || 'vBuriedTV';
    setQuery(target);
    runSearch(target, 'steam');
  };

  const activePlatformObj = APEX_PLATFORMS.find((p) => p.id === platform) || APEX_PLATFORMS[0];
  const quickPicks = ['ZIP_Exguze', 'vBuriedTV', 'imperialhal', 'iitztimmy', 'sweetdreams'];

  const renderLegendAvatar = (name) => {
    const grad = LEGEND_COLORS[name] || 'from-red-600 to-slate-900';
    return (
      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${grad} border border-white/15 flex items-center justify-center font-black text-white text-sm shadow flex-shrink-0`}>
        {name.slice(0, 2).toUpperCase()}
      </div>
    );
  };

  return (
    <div className="space-y-6 select-none font-sans animate-fade-in">
      {apiNotice && (
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
          <strong className="text-amber-300">Bilgi:</strong> {apiNotice}
        </div>
      )}
      {/* LANDING VIEW when no player loaded */}
      {!player && !isLoading && (
        <>
          <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-gradient-to-b from-[#1a0d10] via-[#0e121b] to-[#0a0d14] p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-center gap-4 text-center sm:text-left">
              <div className="w-14 h-14 rounded-2xl bg-red-600/20 border border-red-500/40 flex items-center justify-center shadow-[0_0_25px_rgba(239,68,68,0.4)]">
                <span className="text-3xl font-black text-val-red">A</span>
              </div>
              <div>
                <h1 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-wider font-['Teko'] leading-none">
                  APEX LEGENDS <span className="text-val-red">STATS</span>
                </h1>
                <p className="text-xs text-slate-400">
                  Detaylı Apex Legends İstatistikleri, Steam & EA Profil Arama ve Sıralama
                </p>
              </div>
            </div>

            <div className="max-w-2xl mx-auto space-y-3">
              <form
                onSubmit={handleSearch}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-1.5 rounded-2xl bg-black/70 border border-val-red/50 shadow-[0_0_20px_rgba(255,70,85,0.18)]"
              >
                <div className="flex items-center gap-1 px-2 border-b sm:border-b-0 sm:border-r border-white/10 pb-2 sm:pb-0">
                  {APEX_PLATFORMS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPlatform(p.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-black transition cursor-pointer ${
                        platform === p.id ? 'bg-white text-black shadow' : 'text-slate-400 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {p.id === 'ea' ? 'EA' : p.id === 'steam' ? 'Steam' : p.id === 'xbox' ? 'Xbox' : 'PS'}
                    </button>
                  ))}
                </div>
                <div className="relative flex-1 flex items-center">
                  <Search className="w-4 h-4 text-slate-400 ml-2 flex-shrink-0" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={activePlatformObj.placeholder}
                    className="w-full bg-transparent px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-val-red hover:bg-red-600 text-white font-black text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>Ara</span>
                </button>
              </form>

              <div className="flex items-center gap-3 text-[11px] text-slate-400">
                <div className="flex-1 h-px bg-white/10" />
                <span>veya Steam ile hızlı ara</span>
                <div className="flex-1 h-px bg-white/10" />
              </div>

              <button
                type="button"
                onClick={handleSteamQuickSignIn}
                className="w-full py-2.5 px-4 rounded-xl bg-[#171c26] hover:bg-[#1f2735] border border-white/15 hover:border-cyan-400/50 text-white font-black text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-lg"
              >
                <Gamepad2 className="w-4 h-4 text-cyan-400" />
                <span>Steam ile Ara / Bağlan</span>
              </button>

              <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1 text-[11px]">
                <span className="text-slate-500 font-semibold">Popüler:</span>
                {quickPicks.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setQuery(p);
                      runSearch(p, platform);
                    }}
                    className="px-2.5 py-0.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/5 transition cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-w-2xl mx-auto grid grid-cols-3 gap-3 p-3.5 rounded-2xl bg-black/55 border border-white/10 text-center">
              <div className="flex flex-col items-center">
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>Season Ends</span>
                </span>
                <span className="text-sm font-black text-white mt-0.5">16d 19h</span>
              </div>
              <div className="flex flex-col items-center border-x border-white/10">
                <span className="text-[10px] text-slate-400">Tracked Players</span>
                <span className="text-sm font-black text-white mt-0.5">33,499,166</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Users className="w-3 h-3 text-emerald-400" />
                  <span>Steam Online</span>
                </span>
                <span className="text-sm font-black text-emerald-400 mt-0.5">66,103</span>
              </div>
            </div>
          </div>

          {/* Exact #1 Apex Leaderboard Cards */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xl font-black text-white uppercase tracking-wider font-['Teko'] flex items-center gap-2 leading-none">
                <Trophy className="w-4 h-4 text-yellow-400" />
                <span>Apex Legends Dünya #1 Liderleri</span>
              </h3>
              <span className="text-[11px] text-slate-400">Profilini açmak için tıkla</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {APEX_TOP_LEADERS.map((l) => (
                <div
                  key={l.name}
                  onClick={() => {
                    setQuery(l.name);
                    setPlayer(enrichApexProfile(l.profile, l.profile.platform));
                  }}
                  className="relative overflow-hidden p-5 rounded-2xl bg-[#18181b] hover:bg-[#1f1f24] border border-white/10 hover:border-yellow-500/45 transition cursor-pointer group shadow-xl"
                >
                  <div className="absolute top-0 right-0 px-4 py-2 rounded-bl-2xl bg-yellow-500/15 text-yellow-400 font-black text-2xl leading-none">
                    #1
                  </div>
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-black text-sm mb-3 shadow-lg ${
                      l.avatarType === 'smiley-gold'
                        ? 'bg-amber-400 text-amber-950'
                        : l.avatarType === 'smiley-slate'
                        ? 'bg-slate-600 text-white'
                        : 'bg-val-red text-white'
                    }`}
                  >
                    {l.avatarType === 'trn-red' ? 'TRN' : ':)'}
                  </div>
                  <div className="text-lg font-black text-white group-hover:text-val-red transition truncate">
                    {l.name}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">{l.metricLabel}</div>
                  <div className="text-3xl font-black text-yellow-400 leading-tight mt-0.5">
                    {l.metricValue}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {isLoading && (
        <div className="space-y-4">
          <div className="h-44 rounded-2xl skeleton-shimmer" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 h-56 rounded-2xl skeleton-shimmer" />
            <div className="lg:col-span-8 h-56 rounded-2xl skeleton-shimmer" />
          </div>
        </div>
      )}

      {/* EXACT TRACKER.GG APEX PROFILE VIEW (Screenshots 1, 2, 3!) */}
      {player && !isLoading && (
        <div className="space-y-5 animate-fade-in">
          <button
            type="button"
            onClick={() => setPlayer(null)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-xs font-bold transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-val-red" />
            <span>Apex Arama & #1 Liderlere Dön</span>
          </button>

          {/* Profile Banner Header (Screenshot 1 Top) */}
          <div className="rounded-2xl border border-white/10 bg-[#14161a] overflow-hidden shadow-2xl">
            <div className="relative p-5 sm:p-6 bg-gradient-to-r from-[#1a1d24] via-[#1c1317] to-[#111318] flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-slate-700 border-2 border-white/25 flex items-center justify-center text-2xl font-black text-white shadow-xl">
                  :)
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Eye className="w-3.5 h-3.5" />
                    <span>{player.views} views</span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="px-1.5 py-0.5 rounded bg-white/15 text-[10px] font-black text-white uppercase">
                      {player.platform}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">{player.name}</h2>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsFav(!isFav)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-bold transition cursor-pointer ${
                    isFav ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400' : 'bg-white/5 hover:bg-white/10 border-white/10 text-white'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-yellow-400' : ''}`} />
                  <span>{isFav ? 'Favoride' : 'Favorite'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => runSearch(player.name, platform)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-xs font-black transition cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {/* Sub-Navigation Bar: Overview | Legends | Matches | Performance NEW */}
            <div className="px-5 bg-[#111317] border-t border-white/10 flex items-center gap-6 text-xs font-bold overflow-x-auto">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'legends', label: 'Legends' },
                { id: 'matches', label: 'Matches' },
                { id: 'performance', label: 'Performance', badge: 'New!' }
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSubTab(t.id)}
                  className={`relative py-3.5 whitespace-nowrap transition flex items-center gap-1.5 cursor-pointer ${
                    subTab === t.id ? 'text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span>{t.label}</span>
                  {t.badge && (
                    <span className="px-1.5 py-0.5 rounded bg-val-red/20 text-val-red text-[9px] font-black">
                      {t.badge}
                    </span>
                  )}
                  {subTab === t.id && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-val-red" />}
                </button>
              ))}
              <span className={`ml-auto text-[10px] px-2.5 py-0.5 rounded-full font-bold border whitespace-nowrap ${
                player.isRealLive
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-300 border-amber-500/25'
              }`}>
                {player.isRealLive ? '● Canlı Apex API' : '● Beta / Örnek Vitrin Verisi'}
              </span>
            </div>
          </div>

          {/* 2-COLUMN TRACKER.GG OVERVIEW GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT COLUMN: Peak Rating + Season 31 Ratings */}
            <div className="lg:col-span-4 space-y-4">
              <div className="rounded-2xl bg-[#16181d] border border-white/10 p-5 space-y-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-black text-white flex items-center gap-2">
                    <Shield className="w-4 h-4 text-slate-300" />
                    <span>Peak Rating</span>
                  </h3>
                  <HelpCircle className="w-4 h-4 text-slate-500" />
                </div>

                <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                  <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300 font-black text-sm">
                    💎
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 font-semibold">{player.peakRank}</div>
                    <div className="text-xl font-black text-white">
                      {player.peakRpText.replace(' RP', '')} <span className="text-xs text-slate-400 font-bold">RP</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="text-xs font-bold text-slate-300">{player.seasonName}</div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                      <div className="text-[10px] text-slate-400">Current</div>
                      <div className="font-black text-white mt-0.5">{player.rank}</div>
                      <div className="text-cyan-300 font-bold">{player.rpText}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{player.rankTop}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                      <div className="text-[10px] text-slate-400">Peak</div>
                      <div className="font-black text-white mt-0.5">{player.rank}</div>
                      <div className="text-cyan-300 font-bold">{player.rpText}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Lifetime Overview + Legend Cards + Recent Matches (Sessions) */}
            <div className="lg:col-span-8 space-y-5">
              {/* Lifetime Overview Card (Screenshot 1 Right) */}
              {(subTab === 'overview' || subTab === 'performance') && (
                <div className="rounded-2xl bg-[#16181d] border border-white/10 overflow-hidden shadow-xl">
                  <div className="px-5 py-3.5 bg-[#121418] border-b border-white/5 flex items-center gap-2">
                    <Flame className="w-4 h-4 text-val-red" />
                    <h3 className="text-sm font-black text-white">Lifetime Overview</h3>
                  </div>

                  <div className="p-5 space-y-5">
                    {/* Current RP + Sparkline Trend */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300 font-black">
                          IV
                        </div>
                        <div>
                          <div className="text-xs text-slate-400 font-bold">{player.rank}</div>
                          <div className="text-2xl font-black text-white">
                            {player.rpNum.toLocaleString()} <span className="text-xs text-slate-400">RP</span>
                          </div>
                        </div>
                      </div>

                      {/* RP Progression Line Chart */}
                      <svg viewBox="0 0 260 44" className="w-full sm:w-64 h-11 overflow-visible">
                        <polyline
                          points="8,36 75,36 145,36 215,36 250,12"
                          fill="none"
                          stroke="#eab308"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <circle cx="8" cy="36" r="4" fill="#eab308" stroke="#16181d" strokeWidth="2" />
                        <circle cx="250" cy="12" r="4.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="2" />
                      </svg>
                    </div>

                    {/* 4 Core Metric Boxes (Level | Kills | Damage | Wins) */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { label: 'Level', val: player.level.toLocaleString(), top: 'Top 5.0%', bar: 'bg-slate-400' },
                        { label: 'Kills', val: player.stats.kills.toLocaleString(), top: 'Top 3.5%', bar: 'bg-cyan-400' },
                        { label: 'Damage', val: player.stats.damage.toLocaleString(), top: 'Top 4.5%', bar: 'bg-yellow-400' },
                        { label: 'Wins', val: player.stats.wins.toLocaleString(), top: 'Top 3.0%', bar: 'bg-emerald-400' }
                      ].map((m) => (
                        <div key={m.label} className="p-3.5 rounded-xl bg-black/40 border border-white/5 flex items-start justify-between">
                          <div className="flex items-start gap-2.5">
                            <div className={`w-1 h-10 rounded-full ${m.bar} mt-0.5`} />
                            <div>
                              <div className="text-[11px] text-slate-400 font-semibold">{m.label}</div>
                              <div className="text-lg font-black text-white leading-tight mt-0.5">{m.val}</div>
                              <div className="text-[10px] text-yellow-400 font-bold mt-0.5">{m.top}</div>
                            </div>
                          </div>
                          <MoreVertical className="w-3.5 h-3.5 text-val-red flex-shrink-0" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Legend Breakdown Cards (Screenshot 2: Wraith Current, Octane, Lifeline) */}
              {(subTab === 'overview' || subTab === 'legends') && (
                <div className="space-y-3">
                  {player.legends.map((leg) => (
                    <div
                      key={leg.name}
                      className="rounded-2xl bg-[#16181d] border border-white/10 p-4 space-y-3 shadow-lg hover:border-white/20 transition"
                    >
                      <div className="flex items-center justify-between border-b border-white/5 pb-3">
                        <div className="flex items-center gap-3">
                          {renderLegendAvatar(leg.name)}
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-black text-white">{leg.name}</span>
                            {leg.isCurrent && (
                              <span className="px-2 py-0.5 rounded bg-val-red text-white text-[10px] font-black">
                                ★ Current
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4 text-xs">
                        <div className="border-l-2 border-white/20 pl-3">
                          <div className="text-[11px] text-slate-400">Kills</div>
                          <div className="text-base font-black text-white">{leg.kills.toLocaleString()}</div>
                          <div className="text-[10px] text-yellow-400 font-bold">{leg.killsTop}</div>
                        </div>
                        <div className="border-l-2 border-white/20 pl-3">
                          <div className="text-[11px] text-slate-400">Damage</div>
                          <div className="text-base font-black text-white">{leg.damage.toLocaleString()}</div>
                          <div className="text-[10px] text-slate-400 font-bold">{leg.damageTop}</div>
                        </div>
                        <div className="border-l-2 border-white/20 pl-3">
                          <div className="text-[11px] text-slate-400">Wins</div>
                          <div className="text-base font-black text-white">{leg.wins.toLocaleString()}</div>
                          <div className="text-[10px] text-slate-400 font-bold">{leg.winsTop}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Recent Matches / Session Overview (Screenshot 3!) */}
              {(subTab === 'overview' || subTab === 'matches') && player.sessions?.length > 0 && (
                <div className="rounded-2xl bg-[#16181d] border border-white/10 overflow-hidden shadow-xl">
                  <div className="px-5 py-3.5 bg-[#121418] border-b border-white/5 flex items-center justify-between">
                    <h3 className="text-base font-black text-white">Recent Matches</h3>
                    <span className="text-[11px] text-slate-400">Session Overview</span>
                  </div>

                  <div className="divide-y divide-white/5">
                    {player.sessions.map((s, idx) => (
                      <div key={idx} className="p-4 space-y-2.5 hover:bg-white/[0.02] transition">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-bold text-slate-300">Session Overview</span>
                          <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] text-slate-400 font-semibold">
                            {s.ago}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div className="flex items-center gap-3 min-w-[140px]">
                            {renderLegendAvatar(s.legend)}
                            <div>
                              <div className="text-[10px] text-slate-400">{s.ago}</div>
                              <div className="text-sm font-black text-white">{s.legend}</div>
                            </div>
                          </div>

                          <div className="min-w-[110px]">
                            <div className="text-[10px] text-slate-400">{s.mode}</div>
                            <div className="text-sm font-black text-cyan-300">{s.rp} RP</div>
                          </div>

                          <div className="flex items-center gap-5 text-right text-xs">
                            <div>
                              <div className="text-[10px] text-slate-400">Level</div>
                              <div className="font-black text-white">{s.level}</div>
                            </div>
                            <div>
                              <div className="text-[10px] text-slate-400">Kills</div>
                              <div className="font-black text-white">{s.kills}</div>
                            </div>
                            <div>
                              <div className="text-[10px] text-slate-400">Damage</div>
                              <div className="font-black text-white">{s.damage.toLocaleString()}</div>
                            </div>
                            <div>
                              <div className="text-[10px] text-slate-400">Wins</div>
                              <div className="font-black text-emerald-400">{s.wins}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
