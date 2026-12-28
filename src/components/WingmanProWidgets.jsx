import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Users,
  Swords,
  Tv,
  X,
  Search,
  Copy,
  Check,
  Crown,
  ArrowUpRight,
  ArrowDownRight,
  Shield,
  Flame,
  AlertTriangle,
  CheckCircle2,
  Info,
  Trophy,
  Radar,
  RefreshCw,
  Globe,
  Download,
  Bell,
  Send,
  Image as ImageIcon,
  Sparkles,
  UserPlus
} from 'lucide-react';
import { getValorantPlayer, getValorantLeaderboard } from '../services/api';

// 1. REAL LIVE MMR / RR (KP) HISTORY CHART
export function MmrHistoryChartCard({ mmrHistory }) {
  if (!Array.isArray(mmrHistory) || mmrHistory.length === 0) return null;

  const chrono = [...mmrHistory].reverse(); // oldest -> newest
  const elos = chrono.map((h) => h.elo || 0);
  const minElo = Math.min(...elos) - 15;
  const maxElo = Math.max(...elos) + 15;
  const range = Math.max(maxElo - minElo, 30);

  const width = 560;
  const height = 110;
  const pts = chrono.map((h, i) => {
    const x = chrono.length === 1 ? width / 2 : (i / (chrono.length - 1)) * width;
    const y = height - (((h.elo || minElo) - minElo) / range) * (height - 20) - 10;
    return { x, y, ...h };
  });

  const linePath = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `0,${height} ${linePath} ${width},${height}`;
  const netChange = mmrHistory.reduce((acc, h) => acc + (h.change || 0), 0);

  return (
    <div className="rounded-2xl bg-[#0d121c] border border-white/10 p-5 space-y-4 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <h3 className="text-lg font-black text-white uppercase tracking-wider font-['Teko'] leading-none">
            CANLI KP (RR) & ELO GEÇMİŞİ
          </h3>
          <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 font-bold">
            Son {chrono.length} Dereceli Maç
          </span>
        </div>
        <div
          className={`text-xs font-black px-2.5 py-1 rounded-lg border ${
            netChange >= 0
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              : 'bg-val-red/10 text-val-red border-val-red/30'
          }`}
        >
          Net Değişim: {netChange >= 0 ? `+${netChange}` : netChange} KP
        </div>
      </div>

      {/* SVG Line & Area Chart */}
      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-28 overflow-visible">
          <defs>
            <linearGradient id="eloGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <polygon points={areaPath} fill="url(#eloGrad)" />
          <polyline
            points={linePath}
            fill="none"
            stroke="#10b981"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {pts.map((p, i) => (
            <g key={i}>
              <circle
                cx={p.x}
                cy={p.y}
                r="4"
                fill={p.change >= 0 ? '#10b981' : '#e63946'}
                stroke="#0d121c"
                strokeWidth="2"
              />
            </g>
          ))}
        </svg>
      </div>

      {/* Recent Match KP Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {mmrHistory.slice(0, 5).map((h, idx) => (
          <div
            key={idx}
            className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <div className="text-[10px] text-slate-400 truncate">{h.map}</div>
              <div className="text-xs font-black text-white truncate">{h.tier}</div>
              <div className="text-[10px] text-slate-500">{h.rr} KP</div>
            </div>
            <div
              className={`flex items-center text-xs font-black px-1.5 py-0.5 rounded ${
                h.change >= 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-val-red/15 text-val-red'
              }`}
            >
              {h.change >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              <span>{h.change >= 0 ? `+${h.change}` : h.change}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 2. REAL LIVE ENCOUNTERS VIEW (Teammates / Duos & Opponents from real matches)
export function EncountersView({ encounters, onSelectPlayer }) {
  const teammates = encounters?.teammates || [];
  const opponents = encounters?.opponents || [];

  if (teammates.length === 0 && opponents.length === 0) {
    return (
      <div className="rounded-2xl bg-[#0d121c] border border-white/10 p-10 text-center space-y-2">
        <Users className="w-8 h-8 text-slate-500 mx-auto" />
        <p className="text-sm font-bold text-white">Karşılaşma Verisi Henüz Yok</p>
        <p className="text-xs text-slate-400">
          Canlı Riot maç geçmişi yüklendiğinde beraber oynadığınız takım arkadaşlarınız ve rakipleriniz burada otomatik listelenir.
        </p>
      </div>
    );
  }

  const renderList = (title, items, badgeColor) => (
    <div className="rounded-2xl bg-[#0d121c] border border-white/10 overflow-hidden">
      <div className="px-4 py-3 bg-[#0a0f18] border-b border-white/5 flex items-center justify-between">
        <h4 className="text-sm font-black text-white uppercase tracking-wider">{title}</h4>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${badgeColor}`}>
          {items.length} Oyuncu
        </span>
      </div>
      <div className="divide-y divide-white/5">
        {items.map((p) => (
          <div
            key={`${p.name}#${p.tag}`}
            onClick={() => onSelectPlayer && onSelectPlayer(`${p.name}#${p.tag}`)}
            className="px-4 py-3 flex items-center justify-between hover:bg-white/[0.04] transition cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <img
                src={p.avatar || 'https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/displayicon.png'}
                alt={p.name}
                className="w-9 h-9 rounded-lg bg-slate-900 border border-white/10 object-cover"
              />
              <div>
                <div className="text-xs font-bold text-white group-hover:text-val-red transition">
                  {p.name} <span className="text-slate-500 font-mono">#{p.tag}</span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-slate-400">
                  {p.rankIcon && <img src={p.rankIcon} alt="" className="w-3.5 h-3.5" />}
                  <span>{p.rank}</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-black text-white">{p.matches} Maç</div>
              <div className={`text-[10px] font-bold ${p.winRate >= 50 ? 'text-emerald-400' : 'text-val-red'}`}>
                {p.wins}W - {p.losses}L (%{p.winRate})
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const bestDuo =
    [...teammates]
      .filter((t) => t.matches >= 2)
      .sort((a, b) => b.winRate - a.winRate || b.matches - a.matches)[0] ||
    teammates[0] ||
    null;

  return (
    <div className="space-y-5">
      {bestDuo && (
        <div
          onClick={() => onSelectPlayer && onSelectPlayer(`${bestDuo.name}#${bestDuo.tag}`)}
          className="rounded-2xl bg-gradient-to-r from-emerald-500/15 via-[#0d121c] to-cyan-500/10 border border-emerald-500/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:border-emerald-400 transition"
        >
          <div className="flex items-center gap-3">
            <img
              src={bestDuo.avatar || 'https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/displayicon.png'}
              alt={bestDuo.name}
              className="w-11 h-11 rounded-xl border border-emerald-400/50 object-cover"
            />
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
                🤝 EN YÜKSEK DUO SİNERJİSİ
              </div>
              <div className="text-sm font-black text-white">
                {bestDuo.name} <span className="text-slate-400 font-mono">#{bestDuo.tag}</span>
              </div>
              <div className="text-[11px] text-slate-300">
                Birlikte <strong>{bestDuo.matches} maç</strong> • {bestDuo.wins}W - {bestDuo.losses}L
              </div>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <div className="text-2xl font-black text-emerald-400 leading-none">%{bestDuo.winRate}</div>
            <div className="text-[10px] text-slate-400 font-bold uppercase mt-1">Duo Win Rate</div>
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {renderList('Beraber Oynadıkların (Takım / Duo)', teammates, 'bg-emerald-500/15 text-emerald-400')}
        {renderList('Karşına Gelen Rakipler', opponents, 'bg-val-red/15 text-val-red')}
      </div>
    </div>
  );
}

// 3. 1v1 LIVE FRIEND & WORLD/TR STAT ROULETTE COMPARISON MODAL (VS MODE)
export function ComparePlayersModal({ isOpen, onClose, playerA }) {
  const [queryB, setQueryB] = useState('');
  const [playerB, setPlayerB] = useState(null);
  const [loading, setLoading] = useState(false);
  const [wheelScope, setWheelScope] = useState('tr'); // 'tr' | 'world'
  const [isSpinning, setIsSpinning] = useState(false);
  const [wheelDeg, setWheelDeg] = useState(0);
  const [wheelStatus, setWheelStatus] = useState('');
  const [similarityPct, setSimilarityPct] = useState(null);
  const [copiedRiotId, setCopiedRiotId] = useState(false);
  const [copiedChallenge, setCopiedChallenge] = useState(false);
  const [discordChallengeSent, setDiscordChallengeSent] = useState(false);
  const [vsNote, setVsNote] = useState('');

  if (!isOpen || !playerA) return null;

  const computeSimilarity = (pA, pB) => {
    const kdA = Number(pA?.stats?.kd || 1);
    const kdB = Number(pB?.stats?.kd || 1);
    const adrA = Number(pA?.stats?.adr || 130);
    const adrB = Number(pB?.stats?.adr || 130);
    const hsA = Number(pA?.stats?.headshotPct || 18);
    const hsB = Number(pB?.stats?.headshotPct || 18);
    const acsA = Number(pA?.stats?.acs || 200);
    const acsB = Number(pB?.stats?.acs || 200);

    const diffKd = Math.min(1, Math.abs(kdA - kdB) / 0.8) * 35;
    const diffAdr = Math.min(1, Math.abs(adrA - adrB) / 70) * 25;
    const diffHs = Math.min(1, Math.abs(hsA - hsB) / 18) * 20;
    const diffAcs = Math.min(1, Math.abs(acsA - acsB) / 90) * 20;
    return Math.max(68, Math.min(99, Math.round(100 - (diffKd + diffAdr + diffHs + diffAcs))));
  };

  const handleCompare = async (e) => {
    e.preventDefault();
    if (!queryB.trim()) return;
    setLoading(true);
    setWheelStatus('');
    const parts = queryB.trim().split('#');
    const apiKey = localStorage.getItem('henrik_api_key');
    const data = await getValorantPlayer(parts[0] || '', parts[1] || 'TR1', apiKey, wheelScope === 'world' ? 'eu' : 'tr');
    setPlayerB(data);
    if (data) setSimilarityPct(computeSimilarity(playerA, data));
    setLoading(false);
  };

  const handleSpinWheel = async () => {
    if (isSpinning || loading) return;
    setIsSpinning(true);
    setWheelStatus(
      wheelScope === 'tr'
        ? 'İstatistikler analiz ediliyor: Türkiye / EU havuzundan denk rakip aranıyor...'
        : 'İstatistikler analiz ediliyor: Dünya (EU/NA/AP/KR) havuzundan denk rakip aranıyor...'
    );
    const extraTurns = 1080 + Math.floor(Math.random() * 720);
    setWheelDeg((prev) => prev + extraTurns);

    const apiKey = localStorage.getItem('henrik_api_key');
    const myFullId = `${playerA.name || ''}#${playerA.tag || ''}`.toLowerCase();
    const myAcs = Number(playerA.stats?.acs || 200);
    const myKd = Number(playerA.stats?.kd || 1.0);

    try {
      // 1) Collect REAL rank-matched candidates from playerA's real match lobbies
      const lobbyPeers = [];
      (playerA.recentMatches || []).forEach((m) => {
        const players = [...(m?.rawLobby?.teamA || []), ...(m?.rawLobby?.teamB || [])];
        players.forEach((p) => {
          if (!p?.name || !p?.tag || p.isMe) return;
          const id = `${p.name}#${p.tag}`.toLowerCase();
          if (id === myFullId) return;
          if (!lobbyPeers.some((x) => `${x.name}#${x.tag}`.toLowerCase() === id)) {
            const pKd = p.d > 0 ? p.k / p.d : p.k || 1;
            const scoreDist = Math.abs((p.acs || 200) - myAcs) + Math.abs(pKd - myKd) * 85;
            lobbyPeers.push({ name: p.name, tag: p.tag, region: wheelScope === 'world' ? 'eu' : 'tr', scoreDist });
          }
        });
      });
      lobbyPeers.sort((a, b) => a.scoreDist - b.scoreDist);

      let chosen = null;
      if (wheelScope === 'tr' && lobbyPeers.length > 0) {
        const topSlice = lobbyPeers.slice(0, Math.min(8, lobbyPeers.length));
        chosen = topSlice[Math.floor(Math.random() * topSlice.length)];
      } else {
        // Fetch live global leaderboard players + combine with lobby peers
        const regionsToTry = wheelScope === 'world' ? ['na', 'eu', 'ap', 'kr'] : ['eu'];
        const pickedShard = regionsToTry[Math.floor(Math.random() * regionsToTry.length)];
        const lb = await getValorantLeaderboard(pickedShard, apiKey).catch(() => []);
        const lbCandidates = (lb || [])
          .filter((entry) => entry?.name && entry?.tag && `${entry.name}#${entry.tag}`.toLowerCase() !== myFullId)
          .slice(0, 40)
          .map((entry) => ({ name: entry.name, tag: entry.tag, region: pickedShard }));

        const combinedPool = wheelScope === 'world' && lobbyPeers.length > 0
          ? [...lobbyPeers.slice(0, 5), ...lbCandidates]
          : lbCandidates.length > 0
            ? lbCandidates
            : lobbyPeers;

        if (combinedPool.length > 0) {
          chosen = combinedPool[Math.floor(Math.random() * combinedPool.length)];
        }
      }

      // Spin animation hold (1.5s) then fetch full live stats of the matched opponent
      await new Promise((r) => setTimeout(r, 1500));

      if (!chosen) {
        setWheelStatus('Havuzda eşleşen oyuncu bulunamadı. Önce birkaç maç geçmişi yükleyin veya Riot ID ile manuel arayın.');
        setIsSpinning(false);
        return;
      }

      const fullId = `${chosen.name}#${chosen.tag}`;
      setQueryB(fullId);
      const data = await getValorantPlayer(chosen.name, chosen.tag, apiKey, chosen.region || 'eu');
      if (data) {
        setPlayerB(data);
        const sim = computeSimilarity(playerA, data);
        setSimilarityPct(sim);
        setWheelStatus(`Eşleşme bulundu: ${fullId} (%${sim} istatistik benzerliği). Riot ID kopyalayıp oyundan ekleyebilirsiniz.`);
      } else {
        setWheelStatus(`${fullId} profili şu an gizli veya çekilemedi, çarkı tekrar çevirebilirsiniz.`);
      }
    } catch {
      setWheelStatus('Çark eşleştirmesi sırasında bağlantı hatası oluştu, tekrar deneyin.');
    } finally {
      setIsSpinning(false);
    }
  };

  const handleCopyOpponentId = () => {
    if (!playerB) return;
    navigator.clipboard?.writeText(`${playerB.name}#${playerB.tag}`);
    setCopiedRiotId(true);
    setTimeout(() => setCopiedRiotId(false), 2000);
  };

  const handleCopyVsInvite = () => {
    if (!playerB) return;
    const msg =
      `⚔️ WINGMAN.GG 1v1 MEYDAN OKUMA!\n` +
      `Selam ${playerB.name}#${playerB.tag}! İstatistik eşleştirme çarkında senle %${similarityPct || 90} denk çıktık:\n` +
      `• ${playerA.name}#${playerA.tag} (${playerA.currentRank?.ratingText || '—'} • ${playerA.stats?.kd || 0} K/D • %${playerA.stats?.headshotPct || 0} HS)\n` +
      `• ${playerB.name}#${playerB.tag} (${playerB.currentRank?.ratingText || '—'} • ${playerB.stats?.kd || 0} K/D • %${playerB.stats?.headshotPct || 0} HS)\n` +
      `${vsNote ? `Not: ${vsNote}\n` : ''}` +
      `Valorant'ta arkadaş ekle -> Özel Oyun (Skirmish / 1v1) atalım mı?`;
    navigator.clipboard?.writeText(msg);
    setCopiedChallenge(true);
    setTimeout(() => setCopiedChallenge(false), 2500);
  };

  const handleSendVsDiscord = async () => {
    if (!playerB) return;
    const webhookUrl = localStorage.getItem('wingman_discord_webhook') || '';
    if (!webhookUrl.startsWith('https://discord.com/api/webhooks/')) {
      setWheelStatus('ℹ️ Önce Ayarlar/Profil kısmından Discord Webhook eklersen meydan okumayı direkt sunucuna da atabilirsin.');
      return;
    }
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'WINGMAN.GG 1v1 Çarkı',
          embeds: [
            {
              title: `⚔️ 1v1 Çark Eşleşmesi: ${playerA.name}#${playerA.tag} VS ${playerB.name}#${playerB.tag}`,
              color: 16729685,
              description: `İstatistik Benzerliği: **%${similarityPct || 90}**\nOyundan eklemek için ID: \`${playerB.name}#${playerB.tag}\`${vsNote ? `\nMesaj: ${vsNote}` : ''}`,
              fields: [
                { name: playerA.name, value: `${playerA.currentRank?.ratingText || '—'} • ${playerA.stats?.kd || 0} K/D`, inline: true },
                { name: playerB.name, value: `${playerB.currentRank?.ratingText || '—'} • ${playerB.stats?.kd || 0} K/D`, inline: true }
              ],
              footer: { text: 'WINGMAN.GG • 1v1 Stat Roulette' }
            }
          ]
        })
      });
      setDiscordChallengeSent(true);
      setTimeout(() => setDiscordChallengeSent(false), 2500);
    } catch (_) {}
  };

  const rows = playerB
    ? [
        { label: 'Mevcut Derece', a: playerA.currentRank?.ratingText || '—', b: playerB.currentRank?.ratingText || '—', numeric: false },
        { label: 'Hesap Seviyesi', a: playerA.level || 0, b: playerB.level || 0, numeric: true },
        { label: 'Kazanma %', a: playerA.stats?.winRate || 0, b: playerB.stats?.winRate || 0, suffix: '%', numeric: true },
        { label: 'K/D Oranı', a: playerA.stats?.kd || 0, b: playerB.stats?.kd || 0, numeric: true },
        { label: 'Hasar / Tur (ADR)', a: playerA.stats?.adr || 0, b: playerB.stats?.adr || 0, numeric: true },
        { label: 'Kafa Vuruşu (HS%)', a: playerA.stats?.headshotPct || 0, b: playerB.stats?.headshotPct || 0, suffix: '%', numeric: true },
        { label: 'Ortalama ACS', a: playerA.stats?.acs || 0, b: playerB.stats?.acs || 0, numeric: true }
      ]
    : [];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-lg bg-[#151921] border border-white/10 p-5 space-y-4 shadow-2xl my-auto max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
          <div className="flex items-center gap-2">
            <Swords className="w-4 h-4 stroke-[1.75] text-[#F04D59]" />
            <h3 className="text-sm font-bold text-white">1v1 Canlı Oyuncu Karşılaştırma &amp; Eşleşme Çarkı</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-md bg-[#101318] hover:bg-[#E63946] text-slate-300 hover:text-white transition cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stat-Match Roulette Wheel Section */}
        <div className="p-3.5 rounded-lg bg-[#101318] border border-white/[0.07] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {/* SVG Roulette Wheel */}
              <div className="relative w-11 h-11 flex-shrink-0">
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-r-[4px] border-t-[6px] border-l-transparent border-r-transparent border-t-[#E5A93C] z-10" />
                <svg
                  viewBox="0 0 100 100"
                  className="w-11 h-11 rounded-full border border-white/20"
                  style={{ transform: `rotate(${wheelDeg}deg)`, transition: 'transform 1.5s cubic-bezier(0.17, 0.89, 0.32, 1.05)' }}
                >
                  <path d="M50,50 L50,0 A50,50 0 0,1 85,15 Z" fill="#E63946" />
                  <path d="M50,50 L85,15 A50,50 0 0,1 100,50 Z" fill="#262C3A" />
                  <path d="M50,50 L100,50 A50,50 0 0,1 85,85 Z" fill="#E5A93C" />
                  <path d="M50,50 L85,85 A50,50 0 0,1 50,100 Z" fill="#1C212B" />
                  <path d="M50,50 L50,100 A50,50 0 0,1 15,85 Z" fill="#E63946" />
                  <path d="M50,50 L15,85 A50,50 0 0,1 0,50 Z" fill="#262C3A" />
                  <path d="M50,50 L0,50 A50,50 0 0,1 15,15 Z" fill="#22C55E" />
                  <path d="M50,50 L15,15 A50,50 0 0,1 50,0 Z" fill="#1C212B" />
                  <circle cx="50" cy="50" r="14" fill="#101318" stroke="#E5A93C" strokeWidth="3" />
                </svg>
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <RefreshCw className="w-3.5 h-3.5 stroke-[1.75] text-[#F04D59]" />
                  <span>1v1 İstatistik Eşleşme Çarkı</span>
                </div>
                <p className="text-[11px] text-slate-400 tabular-nums">
                  K/D ({playerA.stats?.kd || 0}), ADR ({playerA.stats?.adr || 0}) ve Rankına göre gerçek rakip bulur.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <div className="inline-flex rounded-md bg-[#090B0E] border border-white/[0.08] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setWheelScope('tr')}
                  className={`px-2.5 py-1 rounded transition cursor-pointer ${
                    wheelScope === 'tr' ? 'bg-[#1C212B] text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Türkiye / EU
                </button>
                <button
                  type="button"
                  onClick={() => setWheelScope('world')}
                  className={`px-2.5 py-1 rounded transition cursor-pointer ${
                    wheelScope === 'world' ? 'bg-[#1C212B] text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Dünya
                </button>
              </div>

              <button
                type="button"
                onClick={handleSpinWheel}
                disabled={isSpinning || loading}
                className="px-3.5 py-1.5 rounded-md bg-[#E5A93C] hover:bg-[#d4972a] text-black font-bold text-xs transition cursor-pointer disabled:opacity-50"
              >
                {isSpinning ? 'Dönüyor...' : 'Çarkı Çevir'}
              </button>
            </div>
          </div>

          {wheelStatus && (
            <div className="px-3 py-2 rounded-md bg-[#151921] border border-white/[0.07] text-[11px] text-slate-200 font-medium">
              {wheelStatus}
            </div>
          )}
        </div>

        <form onSubmit={handleCompare} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryB}
              onChange={(e) => setQueryB(e.target.value)}
              placeholder="Karşılaştırılacak Riot ID (örn: Diamond#KUB) veya yukarıdan Çarkı Çevir..."
              className="w-full bg-black/60 border border-white/15 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-val-red"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 rounded-xl bg-val-red hover:bg-red-600 text-white font-black text-xs transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Çekiliyor...' : 'Karşılaştır'}
          </button>
        </form>

        {playerB && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 items-center text-center bg-black/40 p-4 rounded-xl border border-white/5">
              <div className="flex flex-col items-center gap-1.5">
                <img src={playerA.avatar} alt="" className="w-12 h-12 rounded-full border-2 border-cyan-400 object-cover" />
                <div className="text-sm font-black text-white">{playerA.name}</div>
                <div className="text-[10px] text-slate-400">#{playerA.tag}</div>
              </div>
              <div className="space-y-1">
                <div className="text-2xl font-black text-val-red font-['Teko'] tracking-widest">VS</div>
                {similarityPct !== null && (
                  <span className="inline-block text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/35 font-extrabold">
                    %{similarityPct} Denk
                  </span>
                )}
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <img src={playerB.avatar} alt="" className="w-12 h-12 rounded-full border-2 border-val-red object-cover" />
                <div className="text-sm font-black text-white">{playerB.name}</div>
                <div className="text-[10px] text-slate-400">#{playerB.tag}</div>
              </div>
            </div>

            <div className="divide-y divide-white/5 rounded-xl border border-white/10 overflow-hidden text-xs">
              {rows.map((r) => {
                const aWins = r.numeric && Number(r.a) > Number(r.b);
                const bWins = r.numeric && Number(r.b) > Number(r.a);
                return (
                  <div key={r.label} className="grid grid-cols-3 items-center px-4 py-2.5 bg-[#0a0f18]">
                    <div className={`font-black ${aWins ? 'text-emerald-400' : 'text-white'}`}>
                      {r.a}{r.suffix || ''} {aWins && '★'}
                    </div>
                    <div className="text-center text-[11px] text-slate-400 font-semibold">{r.label}</div>
                    <div className={`text-right font-black ${bWins ? 'text-emerald-400' : 'text-white'}`}>
                      {bWins && '★ '} {r.b}{r.suffix || ''}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Oyundan Ekle & 1v1 VS Teklifi Gönder Kartı */}
            <div className="p-4 rounded-xl bg-black/50 border border-white/10 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-black text-white flex items-center gap-1.5">
                  <UserPlus className="w-4 h-4 text-emerald-400" />
                  <span>Oyundan Ekle &amp; 1v1 VS Teklifi Et</span>
                </div>
                <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-amber-300 font-bold">
                  {playerB.name}#{playerB.tag}
                </span>
              </div>

              <input
                type="text"
                value={vsNote}
                onChange={(e) => setVsNote(e.target.value)}
                placeholder="İsteğe bağlı VS notu (örn: Akşam 21:00 Özel Oyun Skirmish 1v1?)"
                className="w-full bg-[#090d16] border border-white/10 rounded-lg px-3 py-1.5 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyOpponentId}
                  className="flex-1 py-2 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/35 text-emerald-300 text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  {copiedRiotId ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedRiotId ? 'Riot ID Kopyalandı!' : 'Riot ID Kopyala (Oyundan Ekle)'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyVsInvite}
                  className="flex-1 py-2 px-3 rounded-md bg-[#E63946] hover:bg-[#CF2E3B] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  {copiedChallenge ? <Check className="w-3.5 h-3.5" /> : <Swords className="w-3.5 h-3.5 stroke-[1.5]" />}
                  <span>{copiedChallenge ? 'VS Teklifi Kopyalandı' : '1v1 VS Teklifi Kopyala'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSendVsDiscord}
                  className="py-2 px-3 rounded-xl bg-[#5865F2]/80 hover:bg-[#5865F2] text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                >
                  {discordChallengeSent ? <Check className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5" />}
                  <span>{discordChallengeSent ? 'Atıldı!' : 'Discord'}</span>
                </button>
              </div>
              <p className="text-[10px] text-slate-400">
                Riot ID’yi kopyalayıp Valorant → Arkadaş Ekle kısmından ekledikten sonra 1v1 VS mesajını yapıştırarak düello başlatabilirsin.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// 4. STREAMER OBS / KICK / TWITCH OVERLAY STUDIO MODAL (CAFCAFLI PRO VERSİYON)
const OBS_THEMES = [
  {
    id: 'crimson',
    label: '🔥 Wingman Kızıl',
    border: 'border-[#E63946]/70',
    glow: 'shadow-[0_0_32px_rgba(230,57,70,0.45)]',
    bg: 'bg-gradient-to-r from-[#17090d]/95 via-black/90 to-[#110a0f]/95',
    brandColor: 'text-[#F04D59]',
    barColor: 'from-[#E63946] to-[#F04D59]',
    dotColor: 'bg-[#E63946]'
  },
  {
    id: 'kick',
    label: '💚 Kick Yeşil',
    border: 'border-[#53FC18]/75',
    glow: 'shadow-[0_0_32px_rgba(83,252,24,0.4)]',
    bg: 'bg-gradient-to-r from-[#071507]/95 via-black/90 to-[#0a140c]/95',
    brandColor: 'text-[#53FC18]',
    barColor: 'from-[#53FC18] to-emerald-400',
    dotColor: 'bg-[#53FC18]'
  },
  {
    id: 'twitch',
    label: '💜 Twitch Mor',
    border: 'border-[#9146FF]/80',
    glow: 'shadow-[0_0_32px_rgba(145,70,255,0.45)]',
    bg: 'bg-gradient-to-r from-[#150a26]/95 via-black/90 to-[#110a1c]/95',
    brandColor: 'text-[#A970FF]',
    barColor: 'from-[#9146FF] to-fuchsia-400',
    dotColor: 'bg-[#9146FF]'
  },
  {
    id: 'radiant',
    label: '👑 Radiant Altın',
    border: 'border-[#E5A93C]/80',
    glow: 'shadow-[0_0_34px_rgba(229,169,60,0.5)]',
    bg: 'bg-gradient-to-r from-[#1c1406]/95 via-black/90 to-[#140e06]/95',
    brandColor: 'text-[#E5A93C]',
    barColor: 'from-[#E5A93C] to-yellow-300',
    dotColor: 'bg-[#E5A93C]'
  },
  {
    id: 'cyber',
    label: '⚡ Cyber Neon',
    border: 'border-cyan-400/80',
    glow: 'shadow-[0_0_34px_rgba(34,211,238,0.45)]',
    bg: 'bg-gradient-to-r from-[#061821]/95 via-black/90 to-[#19091c]/95',
    brandColor: 'text-cyan-300',
    barColor: 'from-cyan-400 to-rose-400',
    dotColor: 'bg-cyan-400'
  }
];

export function ObsOverlayModal({ isOpen, onClose, playerData }) {
  const [copied, setCopied] = useState(false);
  const [obsThemeId, setObsThemeId] = useState('kick');
  const [showStreakDots, setShowStreakDots] = useState(true);

  if (!isOpen || !playerData) return null;

  const activeTheme = OBS_THEMES.find((t) => t.id === obsThemeId) || OBS_THEMES[0];
  const lastChange = playerData.mmrHistory?.[0]?.change;
  const rrVal = Math.max(0, Math.min(100, Number(playerData.currentRank?.rr ?? 54)));
  const recentDots = (playerData.recentMatches || []).slice(0, 5).map((m) => m.result === 'VICTORY');
  const displayDots = recentDots.length > 0 ? recentDots : [true, true, false, true, true];
  const overlayText = `WINGMAN.GG | ${playerData.name}#${playerData.tag} • ${playerData.currentRank?.ratingText || '—'} (${rrVal} KP) | ${playerData.stats?.wins ?? 0}W - ${playerData.stats?.losses ?? 0}L (%${playerData.stats?.winRate ?? 0}) | K/D ${playerData.stats?.kd ?? 0}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(overlayText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-[#0d121c] border border-white/15 p-6 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Tv className="w-5 h-5 text-val-red" />
            <div>
              <h3 className="text-base font-black text-white">Yayıncı OBS / Kick / Twitch Overlay Stüdyosu</h3>
              <p className="text-[11px] text-slate-400">Canlı yayın teması seç, OBS ekranında şık rank kutunu göster!</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-white/5 hover:bg-val-red text-slate-300 hover:text-white transition cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Theme Picker */}
        <div className="flex flex-wrap gap-1.5">
          {OBS_THEMES.map((th) => (
            <button
              key={th.id}
              type="button"
              onClick={() => setObsThemeId(th.id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                obsThemeId === th.id
                  ? 'bg-white/15 border-white/40 text-white'
                  : 'bg-black/40 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {th.label}
            </button>
          ))}
        </div>

        {/* Cafcaflı Live OBS Card Preview */}
        <div className="p-6 rounded-2xl bg-[radial-gradient(circle_at_top_left,_#1e293b,_#020617)] border border-dashed border-white/20 flex items-center justify-center">
          <div className={`w-full max-w-md flex items-center gap-4 px-5 py-4 rounded-2xl border-2 transition-all ${activeTheme.bg} ${activeTheme.border} ${activeTheme.glow}`}>
            <div className="relative flex-shrink-0">
              <img src={playerData.currentRank?.icon} alt="" className="w-14 h-14 object-contain drop-shadow-[0_0_12px_rgba(255,255,255,0.25)]" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${activeTheme.dotColor}`} />
                <span className={`relative inline-flex rounded-full h-3 w-3 ${activeTheme.dotColor}`} />
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className={`text-xs font-black tracking-wider font-['Teko'] uppercase ${activeTheme.brandColor}`}>
                    WINGMAN.GG
                  </span>
                  <span className="text-xs font-bold text-white truncate">
                    {playerData.name}#{playerData.tag}
                  </span>
                </div>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-white font-black tracking-widest">
                  CANLI
                </span>
              </div>

              <div className="flex items-center gap-2 mt-1">
                <span className="text-lg font-black text-white leading-none">
                  {playerData.currentRank?.ratingText || 'Elmas 2'}
                </span>
                <span className={`text-xs font-black ${activeTheme.brandColor}`}>
                  {rrVal} KP
                </span>
                {lastChange !== undefined && (
                  <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${lastChange >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-val-red/20 text-val-red'}`}>
                    {lastChange >= 0 ? `+${lastChange}` : lastChange}
                  </span>
                )}
              </div>

              {/* Animated RR Bar */}
              <div className="w-full h-1.5 rounded-full bg-white/10 mt-2 overflow-hidden">
                <div className={`h-full bg-gradient-to-r ${activeTheme.barColor}`} style={{ width: `${rrVal}%` }} />
              </div>

              <div className="flex items-center justify-between gap-2 mt-2">
                <div className="text-[10px] text-slate-300">
                  <strong className="text-emerald-400">{playerData.stats?.wins ?? 0}W</strong> -{' '}
                  <strong className="text-val-red">{playerData.stats?.losses ?? 0}L</strong> (%{playerData.stats?.winRate ?? 0}) •{' '}
                  K/D <strong className="text-white">{playerData.stats?.kd ?? 0}</strong>
                </div>
                {showStreakDots && (
                  <div className="flex items-center gap-1">
                    {displayDots.map((win, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-2 rounded-full ${win ? 'bg-emerald-400' : 'bg-rose-500'}`}
                        title={win ? 'Zafer' : 'Bozgun'}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-300">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={showStreakDots} onChange={(e) => setShowStreakDots(e.target.checked)} className="accent-val-red" />
            <span>Son 5 Maç W/L Noktalarını Göster</span>
          </label>
          <span className="text-[11px] text-slate-400">OBS / Kick / Twitch Uyumlu</span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="w-full py-2.5 rounded-xl bg-val-red hover:bg-red-600 text-white font-black text-xs flex items-center justify-center gap-2 transition cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Yayın Metni Kopyalandı!' : 'Canlı Yayın / OBS Durum Metnini Kopyala'}</span>
        </button>
      </div>
    </div>
  );
}

// =========================================================================
// 5. WINGMAN SKORU (0-1000) + HARF NOTU + AKILLI KOÇLUK ANALİZİ (FEATURE 3)
// =========================================================================
export function WingmanScoreCoachingCard({ coaching }) {
  if (!coaching) return null;
  const { score, gradeInfo, attackWr, defenseWr, attackRecord, defenseRecord, fk, fd, aces, quads, tips } = coaching;
  const pct = Math.min(100, Math.max(0, Math.round((score / 1000) * 100)));

  return (
    <div className="rounded-2xl bg-[#0d121c] border border-white/10 p-5 space-y-4 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-val-red" />
          <h3 className="text-lg font-black text-white uppercase tracking-wider font-['Teko'] leading-none">
            WINGMAN SKORU & AKILLI MAÇ KARNESİ
          </h3>
        </div>
        <span className={`text-xs font-black px-2.5 py-0.5 rounded-lg border ${gradeInfo.bg} ${gradeInfo.color}`}>
          Not: {gradeInfo.grade} • {gradeInfo.label}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Circular 0-1000 Gauge */}
        <div className="md:col-span-4 flex items-center gap-4 p-3.5 rounded-xl bg-black/40 border border-white/5">
          <div className="relative w-16 h-16 flex items-center justify-center flex-shrink-0">
            <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-white/10"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className={gradeInfo.color}
                strokeDasharray={`${pct}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-sm font-black text-white leading-none">{score}</span>
              <span className="text-[9px] text-slate-400 font-bold">/1000</span>
            </div>
          </div>
          <div className="space-y-1 text-xs">
            <div className={`text-xl font-black leading-none ${gradeInfo.color}`}>{gradeInfo.grade}</div>
            <div className="text-[11px] text-slate-300 font-bold">{fk} FK / {fd} FD</div>
            <div className="flex items-center gap-1.5 text-[10px]">
              {aces > 0 && <span className="px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-400 font-black">{aces} ACE</span>}
              {quads > 0 && <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 font-black">{quads} 4K</span>}
              {aces === 0 && quads === 0 && <span className="text-slate-500">Canlı Performans</span>}
            </div>
          </div>
        </div>

        {/* Attack vs Defense Side Split */}
        <div className="md:col-span-8 p-3.5 rounded-xl bg-black/40 border border-white/5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-400 font-bold">Saldırı (Attack) Tur WR</span>
                <span className="font-black text-val-red">{attackWr !== null ? `%${attackWr}` : '—'}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-val-red rounded-full" style={{ width: `${attackWr ?? 0}%` }} />
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">{attackRecord}</div>
            </div>
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-400 font-bold">Savunma (Defense) Tur WR</span>
                <span className="font-black text-cyan-400">{defenseWr !== null ? `%${defenseWr}` : '—'}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-cyan-400 rounded-full" style={{ width: `${defenseWr ?? 0}%` }} />
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">{defenseRecord}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Actionable Real-Data Coaching Tips */}
      {tips?.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {tips.map((tip, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                tip.type === 'positive'
                  ? 'bg-emerald-500/[0.06] border-emerald-500/20'
                  : tip.type === 'warning'
                  ? 'bg-amber-500/[0.06] border-amber-500/20'
                  : 'bg-cyan-500/[0.06] border-cyan-500/20'
              }`}
            >
              {tip.type === 'positive' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              ) : tip.type === 'warning' ? (
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              ) : (
                <Info className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-black text-white">{tip.title}</div>
                <div className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{tip.text}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 6. CANLI RADYANT LİDER TABLOSU (TOP 100 — EU / NA / AP / KR) (FEATURE 4)
// =========================================================================
export function LiveRadiantLeaderboardView({ onSelectPlayer }) {
  const [region, setRegion] = useState('eu');
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    const apiKey = localStorage.getItem('henrik_api_key');
    getValorantLeaderboard(region, apiKey).then((list) => {
      if (active) {
        setPlayers(list);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [region]);

  const filtered = players.filter((p) =>
    `${p.name}#${p.tag}`.toLowerCase().includes(filter.trim().toLowerCase())
  );

  return (
    <div className="rounded-2xl bg-[#0d121c] border border-white/10 overflow-hidden shadow-xl">
      <div className="p-5 bg-[#0a0f18] border-b border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-yellow-500/15 border border-yellow-500/30 flex items-center justify-center">
            <Trophy className="w-5 h-5 text-yellow-400" />
          </div>
          <div>
            <h3 className="text-xl font-black text-white uppercase tracking-wider font-['Teko'] leading-none">
              CANLI RADYANT LİDER TABLOSU (TOP 100)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Riot sunucularından anlık çekilen en yüksek RR sıralaması — oyuncuya tıklayıp profiline git
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="flex items-center bg-black/50 border border-white/10 rounded-lg p-0.5 text-xs font-bold">
            {[
              { id: 'eu', label: 'EU / TR' },
              { id: 'na', label: 'NA' },
              { id: 'ap', label: 'APAC' },
              { id: 'kr', label: 'KR' }
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRegion(r.id)}
                className={`px-3 py-1.5 rounded-md transition cursor-pointer ${
                  region === r.id ? 'bg-val-red text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 md:w-52">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Pro oyuncu ara..."
              className="w-full bg-black/50 border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-val-red"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center space-y-2.5">
          <div className="w-7 h-7 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400">Canlı {region.toUpperCase()} Radyant sıralaması çekiliyor...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-10 text-center text-xs text-slate-400">
          Oyuncu bulunamadı veya canlı sıralama verisine ulaşılamadı.
        </div>
      ) : (
        <div className="divide-y divide-white/5 max-h-[65vh] overflow-y-auto">
          {filtered.map((p) => (
            <div
              key={`${p.rank}-${p.name}-${p.tag}`}
              onClick={() => !p.isAnonymized && onSelectPlayer && onSelectPlayer(`${p.name}#${p.tag}`, region)}
              className={`px-5 py-3 flex items-center justify-between transition ${
                p.isAnonymized ? 'opacity-60 cursor-default' : 'hover:bg-white/[0.04] cursor-pointer group'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <span
                  className={`w-9 text-center font-black text-sm font-mono ${
                    p.rank === 1
                      ? 'text-yellow-400'
                      : p.rank === 2
                      ? 'text-slate-200'
                      : p.rank === 3
                      ? 'text-amber-500'
                      : 'text-slate-400'
                  }`}
                >
                  #{p.rank}
                </span>
                <img
                  src={p.avatar}
                  alt={p.name}
                  className="w-9 h-9 rounded-lg bg-slate-900 border border-white/10 object-cover"
                />
                <div>
                  <div className="text-sm font-bold text-white group-hover:text-val-red transition">
                    {p.name} <span className="text-xs text-slate-500 font-mono">#{p.tag}</span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {p.isAnonymized ? 'Gizli Profil' : 'Radiant • Tıklayıp canlı profili aç'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6 text-right">
                <div>
                  <div className="text-sm font-black text-yellow-400">{p.rr.toLocaleString()} RR</div>
                  <div className="text-[10px] text-slate-500 font-bold">RADIANT</div>
                </div>
                <div className="w-16">
                  <div className="text-xs font-black text-emerald-400">{p.wins} W</div>
                  <div className="text-[10px] text-slate-500">Galibiyet</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 7. GERÇEK CANLI MAÇ & LOBİ RADARI (RIOT CLIENT LOCKFILE) (FEATURE 2)
// =========================================================================
export function LiveRiotRadarView({ playerData, onSelectPlayer }) {
  const isDesktop = typeof window !== 'undefined' && Boolean(window.electronAPI?.scanRiotLive);
  const [scanResult, setScanResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [autoScan, setAutoScan] = useState(true);

  const runScan = async () => {
    if (!isDesktop) return;
    setScanning(true);
    try {
      const res = await window.electronAPI.scanRiotLive();
      setScanResult(res);
    } catch {
      setScanResult({ running: false, state: 'OFFLINE', message: 'Tarama sırasında hata oluştu.' });
    }
    setScanning(false);
  };

  useEffect(() => {
    if (!isDesktop) return;
    runScan();
    if (!autoScan) return;
    const id = setInterval(runScan, 15000);
    return () => clearInterval(id);
  }, [isDesktop, autoScan]);

  const lastMatchLobby = playerData?.groupedMatches?.[0]?.matches?.[0]?.rawLobby;

  return (
    <div className="space-y-6">
      {/* Live Riot Client Status Card */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0d1422] via-[#101829] to-[#1a0d14] border border-white/10 p-6 shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-val-red/20 border border-val-red/40 flex items-center justify-center">
              <Radar className={`w-6 h-6 text-val-red ${scanning ? 'animate-spin' : 'animate-pulse'}`} />
            </div>
            <div>
              <h3 className="text-xl font-black text-white uppercase tracking-wider font-['Teko'] leading-none">
                CANLI MAÇ & LOBİ RADARI (RIOT CLIENT)
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {isDesktop
                  ? 'Bilgisayarındaki açık Valorant istemcisini otomatik algılar — sıfır sahte veri'
                  : 'Otomatik yerel Riot Client algılaması için WINGMAN.GG Masaüstü (.exe) uygulamasını kullanın'}
              </p>
            </div>
          </div>

          {isDesktop && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAutoScan(!autoScan)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                  autoScan
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                    : 'bg-white/5 border-white/10 text-slate-400'
                }`}
              >
                Oto-Tara: {autoScan ? 'AÇIK' : 'KAPALI'}
              </button>
              <button
                type="button"
                onClick={runScan}
                disabled={scanning}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-val-red hover:bg-red-600 text-white text-xs font-black transition cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${scanning ? 'animate-spin' : ''}`} />
                <span>Şimdi Tara</span>
              </button>
            </div>
          )}
        </div>

        {/* Live Detection Output */}
        {isDesktop && scanResult && (
          <div
            className={`p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
              scanResult.state === 'INGAME' || scanResult.state === 'PREGAME'
                ? 'bg-emerald-500/10 border-emerald-500/30'
                : scanResult.running
                ? 'bg-cyan-500/10 border-cyan-500/30'
                : 'bg-black/40 border-white/10'
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    scanResult.state === 'INGAME' || scanResult.state === 'PREGAME'
                      ? 'bg-emerald-400 animate-ping'
                      : scanResult.running
                      ? 'bg-cyan-400'
                      : 'bg-slate-500'
                  }`}
                />
                <span className="text-sm font-black text-white">
                  {scanResult.state === 'INGAME'
                    ? `MAÇTA • ${scanResult.map || 'Valorant'} (${scanResult.score || 'Canlı'})`
                    : scanResult.state === 'PREGAME'
                    ? `AJAN SEÇİMİNDE • ${scanResult.map || 'Harita Yükleniyor'}`
                    : scanResult.running
                    ? 'VALORANT AÇIK (MENÜDE)'
                    : 'VALORANT KAPALI'}
                </span>
              </div>
              <p className="text-xs text-slate-300">{scanResult.message}</p>
            </div>

            {scanResult.playerName && scanResult.playerTag && (
              <button
                type="button"
                onClick={() => onSelectPlayer && onSelectPlayer(`${scanResult.playerName}#${scanResult.playerTag}`, 'tr')}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-val-red text-white text-xs font-black transition cursor-pointer whitespace-nowrap"
              >
                Profilini Aç: {scanResult.playerName}#{scanResult.playerTag} →
              </button>
            )}
          </div>
        )}
      </div>

      {/* Real 10-Player Last Match Lobby Breakdown (Zero fake players!) */}
      {lastMatchLobby ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h4 className="text-base font-black text-white uppercase tracking-wider font-['Teko'] text-xl">
              SON MAÇIN GERÇEK 10 OYUNCULU LOBİ ANALİZİ ({lastMatchLobby.map} • {lastMatchLobby.teamAScore}:{lastMatchLobby.teamBScore})
            </h4>
            <span className="text-xs text-emerald-400 font-bold">Oyuncuya tıklayıp profilini aç</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              { title: 'Kırmızı Takım (Team A)', players: lastMatchLobby.teamA || [], accent: 'border-emerald-500/25', badge: 'text-emerald-400' },
              { title: 'Mavi Takım (Team B)', players: lastMatchLobby.teamB || [], accent: 'border-val-red/25', badge: 'text-val-red' }
            ].map((team) => (
              <div key={team.title} className={`rounded-2xl bg-[#0d121c] border ${team.accent} p-4 space-y-2.5`}>
                <div className={`text-xs font-black uppercase tracking-wider ${team.badge}`}>{team.title}</div>
                {team.players.map((p, i) => {
                  const isSmurf = p.level <= 35 && p.kd >= 1.5;
                  return (
                    <div
                      key={`${p.name}-${i}`}
                      onClick={() => onSelectPlayer && onSelectPlayer(`${p.name}#${p.tag}`, 'tr')}
                      className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2 ${
                        p.isMe
                          ? 'bg-cyan-500/10 border-cyan-500/40'
                          : 'bg-black/40 hover:bg-white/[0.05] border-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img src={p.agentIcon} alt={p.agent} className="w-9 h-9 rounded-lg bg-slate-900 border border-white/10" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                            <span>{p.name}</span>
                            <span className="text-slate-500 font-mono">#{p.tag}</span>
                            {isSmurf && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-black">
                                SMURF?
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {p.agent} • LVL {p.level} • {p.k}/{p.d}/{p.a}
                          </div>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="flex items-center justify-end gap-1 text-xs font-black text-white">
                          {p.rankIcon && <img src={p.rankIcon} alt="" className="w-4 h-4" />}
                          <span>{p.rank}</span>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {p.kd} KD • %{p.hs} HS
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#0d121c] border border-white/10 p-10 text-center space-y-2">
          <Globe className="w-8 h-8 text-slate-500 mx-auto" />
          <p className="text-sm font-bold text-white">Henüz Oyuncu Profili Seçilmedi</p>
          <p className="text-xs text-slate-400">
            Valorant'ı açıp "Şimdi Tara"ya basın ya da arama çubuğundan kendi Riot ID'nizi aratıp son maçınızdaki 10 gerçek oyuncuyu analiz edin.
          </p>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 8. GÜNLÜK OTURUM TAKİBİ + WINDOWS BİLDİRİMİ (FEATURE 3)
// =========================================================================
export function DailySessionCard({ playerData }) {
  const [notified, setNotified] = useState(false);
  if (!playerData?.groupedMatches?.length) return null;

  const latestDay = playerData.groupedMatches[0];
  const dayMatches = latestDay.matches || [];
  const w = dayMatches.filter((m) => m.won).length;
  const l = dayMatches.length - w;
  const sessionKp = (playerData.mmrHistory || [])
    .slice(0, Math.min(dayMatches.length, 5))
    .reduce((sum, h) => sum + (h.change || 0), 0);

  const isDesktop = typeof window !== 'undefined' && Boolean(window.electronAPI?.notifyDesktop);

  const handleTestNotify = async () => {
    const latest = dayMatches[0];
    const title = `🦅 WINGMAN.GG • ${playerData.name}#${playerData.tag}`;
    const body = `${latestDay.date} Oturumu: ${w}W - ${l}L (${sessionKp >= 0 ? `+${sessionKp}` : sessionKp} KP) • Son Maç: ${latest?.map || ''} (${latest?.score || ''})`;
    if (isDesktop) {
      await window.electronAPI.notifyDesktop({ title, body });
    } else if ('Notification' in window) {
      if (Notification.permission === 'granted') new Notification(title, { body });
      else if (Notification.permission !== 'denied') {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') new Notification(title, { body });
      }
    }
    setNotified(true);
    setTimeout(() => setNotified(false), 2000);
  };

  return (
    <div className="rounded-2xl bg-gradient-to-r from-[#0e1524] via-[#0d121c] to-[#170e14] border border-white/10 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-val-red/15 border border-val-red/30 flex items-center justify-center flex-shrink-0">
          <Flame className="w-5 h-5 text-val-red" />
        </div>
        <div>
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Son Oturum Özeti ({latestDay.date})
          </div>
          <div className="flex flex-wrap items-center gap-2.5 mt-0.5 text-xs font-black">
            <span className="text-emerald-400">{w}W</span>
            <span className="text-slate-500">-</span>
            <span className="text-val-red">{l}L</span>
            <span className="text-slate-600">•</span>
            <span className={sessionKp >= 0 ? 'text-emerald-400' : 'text-val-red'}>
              {sessionKp >= 0 ? `+${sessionKp}` : sessionKp} KP
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-white">{latestDay.summary?.kd} K/D</span>
            <span className="text-slate-600">•</span>
            <span className="text-cyan-400">{latestDay.summary?.acs} ACS</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleTestNotify}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-val-red/20 border border-white/10 hover:border-val-red/40 text-[11px] font-bold text-slate-200 transition cursor-pointer whitespace-nowrap"
      >
        <Bell className="w-3.5 h-3.5 text-val-red" />
        <span>{notified ? 'Bildirim Gönderildi!' : 'Masaüstü Bildirimi'}</span>
      </button>
    </div>
  );
}

// =========================================================================
// 9. PAYLAŞILABİLİR HD WINGMAN.GG OYUNCU KARTI (.PNG İNDİR) (FEATURE 2)
// =========================================================================
export function SharePlayerCardModal({ isOpen, onClose, playerData }) {
  const [downloaded, setDownloaded] = useState(false);
  if (!isOpen || !playerData) return null;

  const score = playerData.wingmanCoaching?.score || playerData.stats?.trackerScore || 650;
  const grade = playerData.wingmanCoaching?.gradeInfo?.grade || 'A';
  const topAgent = playerData.topAgents?.[0]?.name || 'Jett';

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext('2d');

    // Dark Esports Gradient Background
    const grad = ctx.createLinearGradient(0, 0, 1200, 630);
    grad.addColorStop(0, '#07090e');
    grad.addColorStop(0.55, '#111625');
    grad.addColorStop(1, '#260a10');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 630);

    // Red accent top & left bars
    ctx.fillStyle = '#e63946';
    ctx.fillRect(0, 0, 1200, 8);
    ctx.fillRect(48, 48, 8, 92);

    // Brand Header
    ctx.fillStyle = '#e63946';
    ctx.font = '900 28px Segoe UI, sans-serif';
    ctx.fillText('WINGMAN.GG  •  CANLI VALORANT KARTI', 74, 82);

    // Player Name & Tag
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 58px Segoe UI, sans-serif';
    ctx.fillText(`${playerData.name} #${playerData.tag}`, 74, 144);

    // Rank & Peak Box
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(48, 185, 520, 155);
    ctx.strokeStyle = 'rgba(255,70,85,0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 185, 520, 155);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 20px Segoe UI';
    ctx.fillText('MEVCUT DERECE', 76, 226);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 44px Segoe UI';
    ctx.fillText(playerData.currentRank?.ratingText || 'Derecesiz', 76, 278);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 24px Segoe UI';
    ctx.fillText(`${playerData.currentRank?.rr ?? 0} KP  •  Zirve: ${playerData.peakRank?.ratingText || '—'}`, 76, 318);

    // WINGMAN Score Box
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(600, 185, 552, 155);
    ctx.strokeStyle = 'rgba(56,189,248,0.45)';
    ctx.strokeRect(600, 185, 552, 155);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 20px Segoe UI';
    ctx.fillText('WINGMAN SKORU', 630, 226);
    ctx.fillStyle = '#facc15';
    ctx.font = '900 62px Segoe UI';
    ctx.fillText(`${score}`, 630, 298);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 24px Segoe UI';
    ctx.fillText('/ 1000', 760, 298);

    ctx.fillStyle = '#10b981';
    ctx.font = '900 66px Segoe UI';
    ctx.fillText(grade, 1020, 292);

    // 4 Core Stat Tiles
    const stats = [
      { label: 'K/D ORANI', value: `${playerData.stats?.kd ?? 0}`, color: '#10b981' },
      { label: 'KAZANMA %', value: `%${playerData.stats?.winRate ?? 0}`, color: '#38bdf8' },
      { label: 'KAFA VURUŞU', value: `%${playerData.stats?.headshotPct ?? 0}`, color: '#facc15' },
      { label: 'HASAR / TUR', value: `${playerData.stats?.adr ?? 0}`, color: '#e63946' }
    ];
    stats.forEach((s, idx) => {
      const bx = 48 + idx * 280;
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(bx, 372, 260, 130);
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.strokeRect(bx, 372, 260, 130);

      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 18px Segoe UI';
      ctx.fillText(s.label, bx + 22, 412);
      ctx.fillStyle = s.color;
      ctx.font = '900 44px Segoe UI';
      ctx.fillText(s.value, bx + 22, 474);
    });

    // Footer
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 22px Segoe UI';
    ctx.fillText(
      `Sezon: ${playerData.stats?.wins ?? 0}W - ${playerData.stats?.losses ?? 0}L  •  En İyi Ajan: ${topAgent}  •  LVL ${playerData.level || 1}`,
      48,
      572
    );
    ctx.fillStyle = '#e63946';
    ctx.font = '900 22px Segoe UI';
    ctx.fillText('WINGMAN.GG', 1005, 572);

    const link = document.createElement('a');
    link.download = `WINGMAN-${playerData.name}-${playerData.tag}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-xl rounded-2xl bg-[#0d121c] border border-white/15 p-6 space-y-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-val-red" />
            <h3 className="text-base font-black text-white">Paylaşılabilir WINGMAN.GG Oyuncu Kartı (.PNG)</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-white/5 hover:bg-val-red text-slate-300 hover:text-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Visual Card Preview */}
        <div className="rounded-2xl p-5 bg-gradient-to-br from-[#07090e] via-[#111625] to-[#260a10] border border-val-red/40 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] font-black text-val-red tracking-widest uppercase">WINGMAN.GG • CANLI KART</div>
              <div className="text-xl font-black text-white">
                {playerData.name} <span className="text-slate-400 text-sm">#{playerData.tag}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-bold text-slate-400">WINGMAN SKORU</div>
              <div className="text-2xl font-black text-yellow-400">{score} <span className="text-emerald-400">({grade})</span></div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center text-xs">
            <div className="p-2.5 rounded-xl bg-black/40 border border-white/10">
              <div className="text-[10px] text-slate-400">K/D</div>
              <div className="text-base font-black text-emerald-400">{playerData.stats?.kd ?? 0}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-black/40 border border-white/10">
              <div className="text-[10px] text-slate-400">WIN %</div>
              <div className="text-base font-black text-cyan-400">%{playerData.stats?.winRate ?? 0}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-black/40 border border-white/10">
              <div className="text-[10px] text-slate-400">HS %</div>
              <div className="text-base font-black text-yellow-400">%{playerData.stats?.headshotPct ?? 0}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-black/40 border border-white/10">
              <div className="text-[10px] text-slate-400">ADR</div>
              <div className="text-base font-black text-val-red">{playerData.stats?.adr ?? 0}</div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-300 pt-1 border-t border-white/10">
            <span>{playerData.currentRank?.ratingText} ({playerData.currentRank?.rr ?? 0} KP)</span>
            <span>En İyi Ajan: <strong className="text-white">{topAgent}</strong></span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadPng}
          className="w-full py-3 rounded-xl bg-val-red hover:bg-red-600 text-white font-black text-xs flex items-center justify-center gap-2 transition shadow-[0_0_15px_rgba(255,70,85,0.4)] cursor-pointer"
        >
          {downloaded ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
          <span>{downloaded ? 'HD PNG Kart İndirildi!' : 'HD Oyuncu Kartını İndir (1200x630 PNG)'}</span>
        </button>
      </div>
    </div>
  );
}

// =========================================================================
// 10. DISCORD WEBHOOK ENTEGRASYONU (TEK TIKLA SUNUCUYA PAYLAŞ) (FEATURE 5)
// =========================================================================
export function DiscordWebhookModal({ isOpen, onClose, playerData }) {
  const [webhookUrl, setWebhookUrl] = useState(() => localStorage.getItem('wingman_discord_webhook') || '');
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);

  if (!isOpen || !playerData) return null;

  const handleSaveAndSend = async (e) => {
    e.preventDefault();
    const clean = webhookUrl.trim();
    localStorage.setItem('wingman_discord_webhook', clean);
    if (!clean.startsWith('https://discord.com/api/webhooks/')) {
      setStatus('Geçerli bir Discord Webhook URL girin (https://discord.com/api/webhooks/...).');
      return;
    }

    setSending(true);
    setStatus('');
    try {
      const score = playerData.wingmanCoaching?.score || playerData.stats?.trackerScore || 0;
      const grade = playerData.wingmanCoaching?.gradeInfo?.grade || 'A';
      const res = await fetch(clean, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'WINGMAN.GG',
          embeds: [
            {
              title: `🦅 ${playerData.name}#${playerData.tag} — Canlı Valorant Profili`,
              color: 16729685,
              fields: [
                { name: 'Mevcut Derece', value: `${playerData.currentRank?.ratingText || '—'} (${playerData.currentRank?.rr ?? 0} KP)`, inline: true },
                { name: 'WINGMAN Skoru', value: `${score} / 1000 (${grade})`, inline: true },
                { name: 'Kazanma %', value: `%${playerData.stats?.winRate ?? 0} (${playerData.stats?.wins ?? 0}W - ${playerData.stats?.losses ?? 0}L)`, inline: true },
                { name: 'K/D Oranı', value: `${playerData.stats?.kd ?? 0}`, inline: true },
                { name: 'HS%', value: `%${playerData.stats?.headshotPct ?? 0}`, inline: true },
                { name: 'Hasar/Tur (ADR)', value: `${playerData.stats?.adr ?? 0}`, inline: true }
              ],
              footer: { text: 'WINGMAN.GG • Canlı Riot Verisi' }
            }
          ]
        })
      });
      setStatus(res.ok ? 'Discord sunucuna başarıyla gönderildi!' : 'Discord gönderimi başarısız oldu, linki kontrol et.');
    } catch {
      setStatus('Bağlantı hatası oluştu.');
    }
    setSending(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl bg-[#0d121c] border border-white/15 p-6 space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Send className="w-5 h-5 text-[#5865F2]" />
            <h3 className="text-base font-black text-white">Discord Webhook — Otomatik Paylaşım</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-white/5 hover:bg-val-red text-slate-300 hover:text-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          Discord kanal ayarlarından <strong className="text-white">Entegrasyonlar → Webhook Oluştur → URL Kopyala</strong> yapıp buraya yapıştır. Artık hem profilini hem de maç detaylarını tek tıkla Discord'a atabilirsin!
        </p>

        <form onSubmit={handleSaveAndSend} className="space-y-3">
          <input
            type="url"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            placeholder="https://discord.com/api/webhooks/..."
            className="w-full bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#5865F2]"
          />
          {status && <div className="text-xs font-bold text-emerald-400">{status}</div>}
          <button
            type="submit"
            disabled={sending}
            className="w-full py-2.5 rounded-xl bg-[#5865F2] hover:bg-[#4752C4] text-white font-black text-xs flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{sending ? 'Gönderiliyor...' : 'Kaydet ve Profili Discord\'a Gönder'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

// =========================================================================
// 11. SEZON GEÇMİŞİ TABLOSU (E1:A3 -> V26:A6 RESMİ RIOT ARŞİVİ)
// =========================================================================
export function SeasonHistoryCard({ seasonHistory }) {
  const [expanded, setExpanded] = useState(false);
  if (!Array.isArray(seasonHistory) || seasonHistory.length === 0) return null;

  const totalGames = seasonHistory.reduce((s, x) => s + (x.games || 0), 0);
  const totalWins = seasonHistory.reduce((s, x) => s + (x.wins || 0), 0);
  const visible = expanded ? seasonHistory : seasonHistory.slice(0, 6);

  return (
    <div className="rounded-2xl bg-[#0d121c] border border-white/10 overflow-hidden shadow-lg">
      <div className="px-5 py-3.5 bg-[#0a0f18] border-b border-white/5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-yellow-400" />
          <h3 className="text-xl font-black text-white uppercase tracking-wider font-['Teko'] leading-none">
            SEZON GEÇMİŞİ (TÜM SEZONLAR • {seasonHistory.length} SEZON)
          </h3>
        </div>
        <div className="text-[11px] text-slate-400 font-bold">
          Riot Toplam: <strong className="text-white">{totalGames} Maç</strong> ({totalWins}W - {Math.max(0, totalGames - totalWins)}L)
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-white/[0.02] text-[10px] uppercase text-slate-400 border-b border-white/5">
            <tr>
              <th className="py-2.5 px-4">Sezon</th>
              <th className="py-2.5 px-3">Bitiş Derecesi</th>
              <th className="py-2.5 px-3 text-right">Maç</th>
              <th className="py-2.5 px-3 text-right">G / M</th>
              <th className="py-2.5 px-4 text-right">Kazanma %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {visible.map((s) => (
              <tr key={s.key} className="hover:bg-white/[0.03] transition">
                <td className="py-2.5 px-4 font-black text-white">{s.label}</td>
                <td className="py-2.5 px-3">
                  <div className="flex items-center gap-2">
                    {s.rankIcon && <img src={s.rankIcon} alt={s.rank} className="w-5 h-5 object-contain" />}
                    <span className="font-bold text-slate-200">{s.rank}</span>
                  </div>
                </td>
                <td className="py-2.5 px-3 text-right font-bold text-white">{s.games}</td>
                <td className="py-2.5 px-3 text-right font-mono">
                  <span className="text-emerald-400 font-bold">{s.wins}W</span>
                  <span className="text-slate-500 mx-1">-</span>
                  <span className="text-val-red font-bold">{s.losses}L</span>
                </td>
                <td className="py-2.5 px-4 text-right">
                  <span className={`font-black ${s.winRate >= 50 ? 'text-emerald-400' : 'text-slate-300'}`}>
                    %{s.winRate}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {seasonHistory.length > 6 && (
        <div className="p-2.5 bg-white/[0.02] border-t border-white/5">
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-black text-white transition cursor-pointer"
          >
            {expanded
              ? 'Daha Az Sezon Göster ▲'
              : `Tüm ${seasonHistory.length} Sezonu Göster (+${seasonHistory.length - 6} Eski Sezon) ▼`}
          </button>
        </div>
      )}
    </div>
  );
}
