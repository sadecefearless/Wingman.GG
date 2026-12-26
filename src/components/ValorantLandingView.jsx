import React, { useState, useEffect } from 'react';
import { getValorantLeaderboard } from '../services/api';
import {
  Search,
  Crosshair,
  Flame,
  Trophy,
  History,
  Star,
  Users,
  ArrowRight,
  Sparkles,
  Radar,
  Globe,
  X
} from 'lucide-react';

export default function ValorantLandingView({ onSelectPlayer, onStartLiveRadar }) {
  const [searchInput, setSearchInput] = useState('');
  const [activeTab, setActiveTab] = useState('recent');
  const [region, setRegion] = useState('tr');
  const [topLeaders, setTopLeaders] = useState([
    { region: 'eu', label: 'Top EU Rating', name: 'BBL ComeBack', tag: 'Aegon', rr: 1139, avatar: 'https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/displayicon.png' },
    { region: 'na', label: 'Top NA Rating', name: 'tonza', tag: 'yxa', rr: 867, avatar: 'https://media.valorant-api.com/agents/1dbf2edd-4729-0984-3115-daa5eed44993/displayicon.png' },
    { region: 'ap', label: 'Top APAC Rating', name: 'FANCY device', tag: 'ailee', rr: 1187, avatar: 'https://media.valorant-api.com/agents/f94c3b30-42be-e959-889c-5aa313dba261/displayicon.png' }
  ]);

  useEffect(() => {
    let mounted = true;
    const apiKey = localStorage.getItem('henrik_api_key');
    Promise.allSettled([
      getValorantLeaderboard('eu', apiKey),
      getValorantLeaderboard('na', apiKey),
      getValorantLeaderboard('ap', apiKey)
    ]).then(([euRes, naRes, apRes]) => {
      if (!mounted) return;
      const pickTop = (res, fallback, reg, label) => {
        const list = res.status === 'fulfilled' ? res.value : [];
        const first = list.find((p) => !p.isAnonymized) || list[0];
        if (!first) return fallback;
        return { region: reg, label, name: first.name, tag: first.tag, rr: first.rr, avatar: first.avatar };
      };
      setTopLeaders((prev) => [
        pickTop(euRes, prev[0], 'eu', 'Top EU Rating'),
        pickTop(naRes, prev[1], 'na', 'Top NA Rating'),
        pickTop(apRes, prev[2], 'ap', 'Top APAC Rating')
      ]);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Personal per-device recent & favorite searches stored in localStorage
  const [recentPlayers, setRecentPlayers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('wingman_recent_players_v1') || '[]');
    } catch {
      return [];
    }
  });

  const [favoritePlayers, setFavoritePlayers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('wingman_fav_players_v1') || '[]');
    } catch {
      return [];
    }
  });

  const displayedList = activeTab === 'favorites' ? favoritePlayers : recentPlayers;

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    onSelectPlayer(searchInput.trim(), region);
  };

  const handleRemoveRecent = (e, idx) => {
    e.stopPropagation();
    if (activeTab === 'favorites') {
      const updated = favoritePlayers.filter((_, i) => i !== idx);
      setFavoritePlayers(updated);
      try { localStorage.setItem('wingman_fav_players_v1', JSON.stringify(updated)); } catch (_) {}
    } else {
      const updated = recentPlayers.filter((_, i) => i !== idx);
      setRecentPlayers(updated);
      try { localStorage.setItem('wingman_recent_players_v1', JSON.stringify(updated)); } catch (_) {}
    }
  };

  return (
    <div className="space-y-8 select-none font-sans pt-2">
      {/* Tracker Banner Alert (New: The VALORANT Stats Series) */}
      <div className="p-3 rounded-2xl bg-black/40 border border-white/5 flex items-center justify-between text-xs text-slate-300">
        <div className="flex items-center gap-2.5">
          <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-[10px]">
            ✓
          </span>
          <span>
            <strong className="text-white">New: The VALORANT Stats Series</strong> — 14M+ rekabetçi maç incelendi; ranklar, silah tercihleri ve Abyss harita metası yayında.
          </span>
        </div>
        <button className="text-slate-400 hover:text-white text-xs px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 transition">
          Kapat
        </button>
      </div>

      {/* Main Hero Grid: Search Section + "Know your enemy" Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (Search & Recent Players) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Valorant Title Header */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-val-red flex items-center justify-center font-black text-white text-xl shadow-[0_0_20px_rgba(255,70,85,0.5)]">
              V
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-wider font-['Teko'] leading-none">
                VALORANT STATS
              </h1>
              <p className="text-xs text-slate-400">
                Check Detailed Valorant Stats and Leaderboards
              </p>
            </div>
          </div>

          {/* Search Box Card */}
          <div className="rounded-2xl bg-[#0d121c] border border-white/10 shadow-2xl p-4 space-y-3">
            <form onSubmit={handleFormSubmit} className="space-y-2">
              <div className="flex items-center gap-2">
                {/* Region Selector */}
                <div className="flex items-center gap-1.5 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300">
                  <Globe className="w-3.5 h-3.5 text-val-red" />
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="bg-transparent text-white font-bold focus:outline-none cursor-pointer text-xs"
                  >
                    <option value="tr" className="bg-slate-900">TR (Türkiye)</option>
                    <option value="eu" className="bg-slate-900">EU (Avrupa)</option>
                    <option value="na" className="bg-slate-900">NA</option>
                    <option value="ap" className="bg-slate-900">AP</option>
                    <option value="kr" className="bg-slate-900">KR</option>
                  </select>
                </div>

                {/* Input with Riot Fist Icon */}
                <div className="relative flex-1">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-val-red font-black text-xs">
                    👊
                  </div>
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Find an Agent or Guide, ie. player#NA1, or Sage..."
                    className="w-full bg-black/60 border border-white/15 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-val-red transition"
                  />
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-val-red hover:bg-red-600 text-white font-extrabold text-xs rounded-xl transition shadow-[0_0_15px_rgba(255,70,85,0.4)] flex items-center gap-1.5 flex-shrink-0"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Ara</span>
                </button>
              </div>
            </form>

            {/* Dropdown Tabs (Recent / Favorites / Results) */}
            <div className="flex items-center gap-4 border-b border-white/5 pt-2 pb-1 text-xs font-bold">
              <button
                onClick={() => setActiveTab('recent')}
                className={`flex items-center gap-1.5 pb-1 relative transition ${
                  activeTab === 'recent'
                    ? 'text-white border-b-2 border-val-red'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <History className="w-3.5 h-3.5 text-val-red" />
                <span>Recent</span>
              </button>
              <button
                onClick={() => setActiveTab('favorites')}
                className={`flex items-center gap-1.5 pb-1 relative transition ${
                  activeTab === 'favorites'
                    ? 'text-white border-b-2 border-val-red'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Star className="w-3.5 h-3.5 text-yellow-400" />
                <span>Favorites</span>
              </button>
              <button
                onClick={() => setActiveTab('results')}
                className={`flex items-center gap-1.5 pb-1 relative transition ${
                  activeTab === 'results'
                    ? 'text-white border-b-2 border-val-red'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5 text-slate-400" />
                <span>Results</span>
              </button>
            </div>

            {/* Personal Per-Device Recent Players List */}
            <div className="space-y-1 pt-1">
              <div className="flex items-center justify-between text-[10px] uppercase font-bold text-slate-400 px-2 py-1">
                <span>
                  {activeTab === 'favorites'
                    ? `Favori Oyuncular (${displayedList.length})`
                    : `Son Aratılan Oyuncular (${displayedList.length})`}
                </span>
                <span className="text-slate-400">Tek Tıkla İncele</span>
              </div>

              {displayedList.length === 0 ? (
                <div className="p-6 rounded-xl bg-black/30 border border-white/5 text-center space-y-1.5">
                  <p className="text-xs font-bold text-slate-300">
                    {activeTab === 'favorites' ? 'Henüz favori oyuncu eklemediniz' : 'Henüz bir oyuncu aramadınız'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {activeTab === 'favorites'
                      ? 'Herhangi bir oyuncu profilinde ⭐ Favorile butonuna basarak buraya ekleyebilirsiniz.'
                      : 'Yukarıya Riot ID (örn: Nick#TR1) yazıp arattığınızda oyuncular bu bilgisayara özel olarak burada listelenecektir.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {displayedList.map((p, idx) => (
                    <div
                      key={`${p.name}#${p.tag}-${idx}`}
                      onClick={() => onSelectPlayer(`${p.name}#${p.tag}`, region)}
                      className="flex items-center justify-between p-2 rounded-xl bg-black/40 hover:bg-white/5 border border-white/5 hover:border-val-red/30 transition cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={p.avatar}
                          alt={p.name}
                          className="w-7 h-7 rounded-lg bg-black/60 border border-white/10 object-cover"
                        />
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-sm font-bold text-white group-hover:text-val-red transition">
                            {p.name}
                          </span>
                          <span className="text-xs text-slate-400 font-mono">
                            #{p.tag}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-xs font-semibold text-val-red/90 hidden sm:inline">
                          {p.rank}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleRemoveRecent(e, idx)}
                          className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 transition"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column ("Know your enemy" Banner Card from Screenshot) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative rounded-3xl p-6 bg-gradient-to-br from-red-950/60 via-[#1a0e14] to-[#0d0910] border border-red-500/30 overflow-hidden shadow-2xl space-y-4">
            <div className="flex items-center gap-2">
              <img src="./icon.png" alt="WINGMAN.GG" className="w-8 h-8 rounded-lg object-cover border border-red-400/50 shadow-[0_0_12px_rgba(239,68,68,0.5)]" />
              <span className="font-black text-white text-sm tracking-wider font-['Teko'] uppercase">
                WINGMAN<span className="text-red-500">.GG</span>
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight font-['Teko'] leading-none">
                Rakibini Maç Başlamadan Tanı.
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Global e-spor istatistik ve analiz platformu <strong className="text-white">WINGMAN.GG</strong> ile rakiplerinin rankını, istatistiklerini ve zayıf yönlerini anlık analiz et.
              </p>
            </div>

            {/* In-Game Overlay Preview Graphics */}
            <div className="p-3 rounded-2xl bg-black/60 border border-white/10 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-white">
                <span className="flex items-center gap-1.5">
                  <Radar className="w-3.5 h-3.5 text-val-red animate-pulse" />
                  <span>Canlı Maç & Lobi Radarı</span>
                </span>
                <span className="text-emerald-400 text-[10px]">ÇEVRİMİÇİ</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Lobiye giren 10 oyuncunun ranklarını, smurf skorlarını ve kazanma oranlarını tek tıkla tara.
              </p>
            </div>

            <button
              onClick={onStartLiveRadar}
              className="w-full py-3 px-4 bg-val-red hover:bg-red-600 text-white font-extrabold text-xs rounded-xl transition shadow-[0_0_20px_rgba(255,70,85,0.4)] flex items-center justify-center gap-2"
            >
              <span>Canlı Lobi Radarını Başlat</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row: #1 Leaderboard Highlights (Exact Tracker.gg Screenshot bottom cards) */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-yellow-400" />
            <span>Dünya 1 Numaraları (Leaderboard Highlights)</span>
          </span>
          <span className="text-[11px] text-slate-400">Anlık Güncel</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {topLeaders.map((leader) => (
            <div
              key={leader.region}
              onClick={() => onSelectPlayer(`${leader.name}#${leader.tag}`, leader.region)}
              className="relative overflow-hidden p-4 rounded-2xl bg-[#161c29] border border-white/10 hover:border-yellow-500/40 transition cursor-pointer group"
            >
              <div className="absolute top-0 right-0 px-3.5 py-2 rounded-bl-2xl bg-white/[0.06] text-yellow-400 font-black text-xl leading-none">
                #1
              </div>
              <img
                src={leader.avatar}
                alt={leader.name}
                className="w-11 h-11 rounded-full border-2 border-white/20 bg-slate-900 object-cover mb-3"
              />
              <div className="flex items-center gap-1.5">
                <span className="text-base font-black text-white group-hover:text-val-red transition truncate">
                  {leader.name}
                </span>
                <span className="text-[11px] px-1.5 py-0.5 rounded bg-black/50 text-slate-400 font-mono">
                  #{leader.tag}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-1.5">{leader.label}</div>
              <div className="text-2xl font-black text-yellow-400 leading-tight">
                {Number(leader.rr).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
