import React, { useState } from 'react';
import CommunityPollCard from './CommunityPollCard';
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
  Map,
  Bot,
  Radar
} from 'lucide-react';

const ACTIVE_GAMES = [
  {
    id: 'valorant',
    name: 'VALORANT',
    subtitle: 'Canlı maç geçmişi, 2D ısı haritası ve 1v1 istatistik karşılaştırma',
    tag: 'CANLI API',
    icon: Crosshair,
    topBorder: 'border-t-[#E63946]',
    badgeColor: 'text-[#22C55E]',
    features: ['Maç Geçmişi', '1v1 Çarkı', 'Lineup & Nişangah'],
    art: 'https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/fullportrait.png'
  },
  {
    id: 'lol',
    name: 'LEAGUE OF LEGENDS',
    subtitle: 'Canlı maç takibi, şampiyon dizilimi ve LCU rün aktarımı',
    tag: 'CANLI API',
    icon: Swords,
    topBorder: 'border-t-[#E5A93C]',
    badgeColor: 'text-[#E5A93C]',
    features: ['Canlı Dedektif', 'Şampiyon Tier List', 'Oto Rün'],
    art: 'https://ddragon.leagueoflegends.com/cdn/img/champion/loading/Quinn_0.jpg'
  }
];

const UPCOMING_GAMES = [
  { id: 'cs2', name: 'Counter-Strike 2', meta: 'Premier & Faceit • Yakında', icon: Bomb, color: 'text-amber-400' },
  { id: 'apex', name: 'Apex Legends', meta: 'Rank & Hasar • Yakında', icon: Flame, color: 'text-rose-400' },
  { id: 'fortnite', name: 'Fortnite', meta: 'Arena & K/D • Yakında', icon: Gamepad2, color: 'text-purple-400' },
  { id: 'rocketleague', name: 'Rocket League', meta: 'MMR Takibi • Yakında', icon: Gauge, color: 'text-cyan-400' }
];

const QUICK_HIGHLIGHTS = [
  {
    id: 'roulette',
    game: 'valorant',
    tab: 'overview',
    icon: Swords,
    emoji: '🎯',
    title: '1v1 İstatistik Çarkı',
    desc: 'K/D, ACS ve Win% oranlarını dünyadaki veya Türkiye’deki denk oyuncularla çarpıştır.',
    accent: 'text-[#F04D59]'
  },
  {
    id: 'maps',
    action: 'maps',
    icon: Map,
    emoji: '🗺️',
    title: '2D Taktik & Smoke Rehberi',
    desc: 'Tüm haritalarda ajan smoke, flash ve molly lineup noktalarını canlı planla.',
    accent: 'text-cyan-400'
  },
  {
    id: 'ai',
    game: 'valorant',
    tab: 'aicoach',
    icon: Bot,
    emoji: '🤖',
    title: 'AI Espor Maç Raporu',
    desc: 'Round kırılımları, ekonomin ve düello verilerinle kişisel oyun koçluğu al.',
    accent: 'text-[#E5A93C]'
  }
];

export default function HomeHubView({
  onSelectGame,
  onSearchPlayer,
  onOpenDownload,
  onOpenPremium,
  onOpenMaps,
  onOpenProLab
}) {
  const [searchGame, setSearchGame] = useState('valorant');
  const [searchInput, setSearchInput] = useState('');

  const recentPlayers = (() => {
    try {
      return JSON.parse(localStorage.getItem('wingman_recent_players_v1') || '[]').slice(0, 6);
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
    <div className="min-h-full text-white font-sans relative overflow-hidden">
      {/* Full-Bleed Atmospheric Esports Veil + Balanced Light Pools */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        <img
          src="https://media.valorant-api.com/maps/7eaecc1b-4337-bbf6-6ab9-04b8f06b3319/splash.png"
          alt=""
          className="w-full h-[520px] object-cover object-center opacity-[0.16] scale-105 blur-[1px]"
        />
        <div className="absolute inset-x-0 top-0 h-[540px] bg-gradient-to-b from-[#0D121D]/45 via-[#0D121D]/85 to-[#0D121D]" />
        <div className="absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full bg-[#E63946]/[0.16] blur-[125px]" />
        <div className="absolute top-16 -right-24 w-[480px] h-[480px] rounded-full bg-cyan-500/[0.12] blur-[125px]" />
        <div className="absolute bottom-0 left-1/3 w-[520px] h-[360px] rounded-full bg-[#E5A93C]/[0.09] blur-[130px]" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-7 relative z-10">
        {/* Atmospheric Hero Search Panel */}
        <section className="relative overflow-hidden rounded-xl border border-white/[0.14] bg-[#121826]/85 backdrop-blur-md shadow-2xl">
          {/* Subtle Valorant Map Splash Artwork Backdrop */}
          <img
            src="https://media.valorant-api.com/maps/7eaecc1b-4337-bbf6-6ab9-04b8f06b3319/splash.png"
            alt=""
            className="absolute inset-0 w-full h-full object-cover object-center opacity-40 pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F18]/92 via-[#0E1420]/78 to-[#0B0F18]/62 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F18]/90 via-transparent to-transparent pointer-events-none" />

          <div className="relative z-10 p-5 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-black/45 border border-white/10 text-[11px] font-bold text-slate-200">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22C55E] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#22C55E]" />
                  </span>
                  <span>TR &amp; EU Canlı Riot Verisi</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-tight">
                  Oyuncu Profili &amp; Canlı Maç Arama
                </h1>
                <p className="text-xs sm:text-sm text-slate-300/90 max-w-xl">
                  Valorant veya League of Legends Riot ID girerek anlık maç verilerini, 1v1 karşılaştırmaları ve AI koç raporunu aç.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenMaps}
                  className="px-3 py-1.5 rounded-md bg-[#131823]/90 hover:bg-[#1C2230] border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Map className="w-3.5 h-3.5 stroke-[1.5] text-cyan-400" />
                  <span>2D Taktik Haritalar</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenDownload}
                  className="px-3 py-1.5 rounded-md bg-[#131823]/90 hover:bg-[#1C2230] border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition cursor-pointer"
                >
                  <MonitorDown className="w-3.5 h-3.5 stroke-[1.5] text-slate-300" />
                  <span>Masaüstü İndir</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenPremium}
                  className="px-3.5 py-1.5 rounded-md bg-[#E5A93C] hover:bg-[#d4972a] text-black text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Crown className="w-3.5 h-3.5 stroke-[1.75]" />
                  <span>VIP</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleQuickSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <div className="flex items-center bg-[#090C11]/90 border border-white/10 rounded-md p-1 flex-shrink-0">
                {[
                  { id: 'valorant', label: 'Valorant' },
                  { id: 'lol', label: 'LoL' }
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSearchGame(g.id)}
                    className={`px-3.5 py-1.5 rounded text-xs font-bold transition cursor-pointer ${
                      searchGame === g.id
                        ? 'bg-[#1F2634] text-white border border-white/10'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 stroke-[1.5] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Riot ID girin (ör. OyuncuAdı#TR1)..."
                  className="w-full h-11 bg-[#090C11]/90 border border-white/15 rounded-md pl-10 pr-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#E63946] transition"
                />
              </div>

              <button
                type="submit"
                className="h-11 px-6 rounded-md bg-[#E63946] hover:bg-[#CF2E3B] text-white font-bold text-xs sm:text-sm transition flex items-center justify-center gap-1.5 cursor-pointer flex-shrink-0"
              >
                <span>Ara</span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" />
              </button>
            </form>
          </div>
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
                  className="px-3 py-2.5 rounded-lg bg-[#131926]/80 backdrop-blur-sm hover:bg-[#1B2334] border border-white/[0.08] hover:border-white/20 flex items-center justify-between gap-3 text-left transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={p.avatar}
                      alt=""
                      className="w-8 h-8 rounded object-cover bg-[#090B0E] border border-white/[0.08] flex-shrink-0"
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

        {/* Active 2 Core Games (Vibrant Official Artwork + Crisp Vignette) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between pl-2.5 border-l-2 border-white/25">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Aktif Oyunlar
            </h2>
            <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Radar className="w-3.5 h-3.5 text-[#22C55E]" />
              Canlı Riot API
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ACTIVE_GAMES.map((g) => {
              const Icon = g.icon;
              return (
                <div
                  key={g.id}
                  onClick={() => onSelectGame(g.id)}
                  className={`group relative h-52 rounded-xl overflow-hidden border border-white/[0.09] border-t-2 ${g.topBorder} hover:border-white/25 bg-[#131823] cursor-pointer transition`}
                >
                  <img
                    src={g.art}
                    alt={g.name}
                    className="absolute right-0 top-0 h-full w-3/5 object-cover object-top opacity-75 group-hover:opacity-95 group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0E121B] via-[#0E121B]/90 to-[#0E121B]/25" />

                  <div className="relative z-10 h-full p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-black/50 border border-white/10 ${g.badgeColor}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                        {g.tag}
                      </span>
                      <Icon className="w-4 h-4 text-slate-300 stroke-[1.5]" />
                    </div>

                    <div className="space-y-2 max-w-[74%]">
                      <div>
                        <h3 className="font-['Teko'] text-4xl font-bold tracking-wide text-white leading-none">
                          {g.name}
                        </h3>
                        <p className="text-xs text-slate-300 leading-snug mt-1">{g.subtitle}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {g.features.map((feat) => (
                          <span
                            key={feat}
                            className="text-[10px] px-2 py-0.5 rounded bg-white/[0.07] border border-white/10 text-slate-200 font-medium"
                          >
                            {feat}
                          </span>
                        ))}
                      </div>

                      <div className="pt-1 inline-flex items-center gap-1 text-xs font-bold text-white group-hover:translate-x-0.5 transition">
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

        {/* Platform Highlights */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {QUICK_HIGHLIGHTS.map((item) => {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.action === 'maps' && onOpenMaps) onOpenMaps();
                  else if (item.game) onSelectGame(item.game, item.tab);
                }}
                className="text-left p-4 rounded-xl bg-[#131824]/80 backdrop-blur-sm hover:bg-[#1A2131] border border-white/[0.08] hover:border-white/20 transition cursor-pointer space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold ${item.accent} flex items-center gap-1.5`}>
                    <span>{item.emoji}</span>
                    <span>{item.title}</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">{item.desc}</p>
              </button>
            );
          })}
        </section>

        {/* Wingman Pro Lab 6-Feature Showcase */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="pl-2.5 border-l-2 border-cyan-400">
              <h2 className="text-xs font-black uppercase tracking-wider text-cyan-300">
                ⚡ Wingman Pro Lab — Yeni Espor Araçları
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenProLab && onOpenProLab('caster')}
              className="text-[11px] font-bold text-cyan-300 hover:text-white transition cursor-pointer"
            >
              Tümünü Aç →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {[
              { id: 'caster', emoji: '🎙️', title: 'AI Espor Spikeri & Roast', desc: 'Sesli Türkçe spiker, Roast modu ve paylaşılabilir maç yorumu.' },
              { id: 'dna', emoji: '🧬', title: 'Hangi Pro Gibi Oynuyorsun?', desc: 'cNed, Alfajer, TenZ veya Faker ile yüzdelik DNA eşleşmesi.' },
              { id: 'draft', emoji: '🤖', title: 'Canlı Pick / Draft Sihirbazı', desc: 'Harita ve takım kompozisyonuna göre en iyi 3 ajan/şampiyon.' },
              { id: 'custom5v5', emoji: '⚔️', title: '10 Kişilik Dengeli 5v5 & Lig', desc: 'Arkadaş grubun için Elo dengeli 5v5 kur ve özel lider tablosu tut.' },
              { id: 'tilt', emoji: '🚨', title: 'Tilt Dedektörü & Mental Kalkan', desc: 'Kayıp serisini ölç, tilt alarmı al ve 5/10 dk mola sayacı başlat.' },
              { id: 'achievements', emoji: '🏅', title: 'Başarımlar & Seviye Sistemi', desc: 'Rozetleri aç, Wingman XP topla ve seviye atla.' }
            ].map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => onOpenProLab && onOpenProLab(tool.id)}
                className="text-left p-3.5 rounded-xl bg-[#131824]/85 hover:bg-[#1A2131] border border-white/[0.08] hover:border-cyan-400/40 transition cursor-pointer space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>{tool.emoji}</span>
                    <span>{tool.title}</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">{tool.desc}</p>
              </button>
            ))}
          </div>
        </section>

        {/* Weekly Live Community Poll */}
        <CommunityPollCard />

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
                  className="px-3.5 py-2.5 rounded-lg bg-[#11151E]/85 border border-white/[0.07] flex items-center gap-2.5"
                >
                  <Icon className={`w-4 h-4 ${g.color} stroke-[1.5] flex-shrink-0`} />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-200 truncate">{g.name}</div>
                    <div className="text-[10px] text-slate-400 truncate">{g.meta}</div>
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
