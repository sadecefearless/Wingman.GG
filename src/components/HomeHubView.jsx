import React, { useState } from 'react';
import {
  Search,
  Crown,
  MonitorDown,
  Swords,
  Crosshair,
  Flame,
  Bomb,
  Gamepad2,
  Gauge,
  ArrowRight,
  Clock,
  Map
} from 'lucide-react';

const ACTIVE_GAMES = [
  {
    id: 'valorant',
    name: 'VALORANT',
    subtitle: 'Canlı maç geçmişi, 2D ısı haritası ve 1v1 istatistik karşılaştırma',
    tag: 'CANLI API',
    icon: Crosshair,
    art: 'https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/fullportrait.png'
  },
  {
    id: 'lol',
    name: 'LEAGUE OF LEGENDS',
    subtitle: 'Canlı maç takibi, şampiyon dizilimi ve LCU rün aktarımı',
    tag: 'CANLI API',
    icon: Swords,
    art: 'https://ddragon.leagueoflegends.com/cdn/img/champion/loading/Quinn_0.jpg'
  }
];

const UPCOMING_GAMES = [
  { id: 'cs2', name: 'Counter-Strike 2', meta: 'Premier & Faceit • Yakında', icon: Bomb },
  { id: 'apex', name: 'Apex Legends', meta: 'Rank & Hasar • Yakında', icon: Flame },
  { id: 'fortnite', name: 'Fortnite', meta: 'Arena & K/D • Yakında', icon: Gamepad2 },
  { id: 'rocketleague', name: 'Rocket League', meta: 'MMR Takibi • Yakında', icon: Gauge }
];

export default function HomeHubView({
  onSelectGame,
  onSearchPlayer,
  onOpenDownload,
  onOpenPremium,
  onOpenMaps
}) {
  const [searchGame, setSearchGame] = useState('valorant');
  const [searchInput, setSearchInput] = useState('');

  const recentPlayers = (() => {
    try {
      return JSON.parse(localStorage.getItem('bozkurt_recent_players_v1') || '[]').slice(0, 6);
    } catch {
      return [];
    }
  })();

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (!q) {
      onSelectGame(searchGame);
      return;
    }
    onSearchPlayer(searchGame, q);
  };

  return (
    <div className="min-h-full bg-[#090B0E] text-white font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Compact Riot ID Quick Search Bar */}
        <section className="bg-[#151921] border border-white/[0.07] rounded-lg p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 pl-2.5 border-l-2 border-white/25">
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight leading-tight">
                  Oyuncu Profili &amp; Canlı Maç Arama
                </h1>
                <p className="text-xs text-slate-400">
                  Valorant veya League of Legends Riot ID girerek detaylı maç verilerini açın.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenMaps}
                className="px-3 py-1.5 rounded-md bg-[#101318] hover:bg-[#1C212B] border border-white/[0.08] text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition cursor-pointer"
              >
                <Map className="w-3.5 h-3.5 stroke-[1.5] text-slate-400" />
                <span>2D Taktik Haritalar</span>
              </button>
              <button
                type="button"
                onClick={onOpenDownload}
                className="px-3 py-1.5 rounded-md bg-[#101318] hover:bg-[#1C212B] border border-white/[0.08] text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition cursor-pointer"
              >
                <MonitorDown className="w-3.5 h-3.5 stroke-[1.5] text-slate-400" />
                <span>Masaüstü İndir</span>
              </button>
              <button
                type="button"
                onClick={onOpenPremium}
                className="px-3 py-1.5 rounded-md bg-[#E5A93C] hover:bg-[#d4972a] text-black text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5 stroke-[1.75]" />
                <span>VIP</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleQuickSubmit} className="flex flex-col sm:flex-row gap-2">
            <div className="flex items-center bg-[#090B0E] border border-white/[0.07] rounded-md p-1 flex-shrink-0">
              {[
                { id: 'valorant', label: 'Valorant' },
                { id: 'lol', label: 'LoL' }
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSearchGame(g.id)}
                  className={`px-3 py-1.5 rounded text-xs font-semibold transition cursor-pointer ${
                    searchGame === g.id
                      ? 'bg-[#1C212B] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 stroke-[1.5] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Riot ID girin (ör. OyuncuAdı#TR1)..."
                className="w-full h-10 bg-[#090B0E] border border-white/[0.08] rounded-md pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D13639] transition"
              />
            </div>

            <button
              type="submit"
              className="h-10 px-5 rounded-md bg-[#D13639] hover:bg-[#B4292D] text-white font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer flex-shrink-0"
            >
              <span>Ara</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" />
            </button>
          </form>
        </section>

        {/* Recent Players Strip */}
        {recentPlayers.length > 0 && (
          <section className="space-y-2.5">
            <div className="flex items-center gap-2 pl-2.5 border-l-2 border-white/25">
              <Clock className="w-3.5 h-3.5 text-slate-400 stroke-[1.5]" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Son Aratılan Oyuncular
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {recentPlayers.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSearchPlayer('valorant', `${p.name}#${p.tag}`)}
                  className="px-3 py-2.5 rounded-md bg-[#151921] hover:bg-[#1C212B] border border-white/[0.07] hover:border-white/15 flex items-center justify-between gap-3 text-left transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={p.avatar}
                      alt=""
                      className="w-8 h-8 rounded object-cover bg-[#090B0E] border border-white/[0.07] flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {p.name}
                        <span className="text-slate-500 font-mono"> #{p.tag}</span>
                      </div>
                      <div className="text-[11px] font-medium text-slate-400">{p.rank || 'Valorant'}</div>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Active 2 Core Games (Clean Official Artwork + Dark Mask Overlay) */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between pl-2.5 border-l-2 border-white/25">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Aktif Oyunlar
            </h2>
            <span className="text-[11px] text-slate-500">Canlı Riot API</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ACTIVE_GAMES.map((g) => {
              const Icon = g.icon;
              return (
                <div
                  key={g.id}
                  onClick={() => onSelectGame(g.id)}
                  className="group relative h-44 rounded-lg overflow-hidden border border-white/[0.08] hover:border-white/25 bg-[#151921] cursor-pointer transition"
                >
                  <img
                    src={g.art}
                    alt={g.name}
                    className="absolute right-0 top-0 h-full w-3/5 object-cover object-top opacity-45 group-hover:opacity-65 transition duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#101318] via-[#101318]/90 to-[#101318]/30" />

                  <div className="relative z-10 h-full p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#090B0E] border border-white/10 text-[#22C55E]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                        {g.tag}
                      </span>
                      <Icon className="w-4 h-4 text-slate-400 stroke-[1.5]" />
                    </div>

                    <div className="space-y-1 max-w-[75%]">
                      <h3 className="font-['Teko'] text-3xl font-bold tracking-wide text-white leading-none">
                        {g.name}
                      </h3>
                      <p className="text-xs text-slate-400 leading-snug">{g.subtitle}</p>
                      <div className="pt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-slate-300 group-hover:text-white transition">
                        <span>Aç</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Compact Upcoming Games Strip */}
        <section className="space-y-2.5">
          <div className="pl-2.5 border-l-2 border-slate-600">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Yakında Eklenecek Oyunlar
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {UPCOMING_GAMES.map((g) => {
              const Icon = g.icon;
              return (
                <div
                  key={g.id}
                  className="px-3 py-2.5 rounded-md bg-[#101318] border border-white/[0.06] flex items-center gap-2.5 opacity-75"
                >
                  <Icon className="w-4 h-4 text-slate-500 stroke-[1.5] flex-shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-300 truncate">{g.name}</div>
                    <div className="text-[10px] text-slate-500 truncate">{g.meta}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
