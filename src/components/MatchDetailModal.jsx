import React, { useState } from 'react';
import {
  X,
  Share2,
  Shield,
  Skull,
  Flame,
  Wrench,
  Clock,
  Swords,
  Coins,
  TrendingUp,
  Check,
  AlertTriangle,
  Sparkles
} from 'lucide-react';
import { APP_CONFIG } from '../config';

const AGENT_ICONS = {
  Omen: 'https://media.valorant-api.com/agents/8e253930-4c05-31dd-1b6c-968525494517/displayicon.png',
  Jett: 'https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/displayicon.png',
  Raze: 'https://media.valorant-api.com/agents/f94c3b30-42be-e959-889c-5aa313dba261/displayicon.png',
  Reyna: 'https://media.valorant-api.com/agents/a3bfb853-43b2-7238-a4f1-ad90e9e46bcc/displayicon.png',
  Chamber: 'https://media.valorant-api.com/agents/22697a3d-45bf-8dd7-4fec-84a9e28c69d7/displayicon.png',
  Sage: 'https://media.valorant-api.com/agents/569fdd95-4d10-43ab-ca70-79becc718b46/displayicon.png',
  Skye: 'https://media.valorant-api.com/agents/6f2a04ca-43e0-be17-7f36-b3908627744d/displayicon.png',
  Yoru: 'https://media.valorant-api.com/agents/7f94d92c-4234-0a36-9646-3a87eb8b5c89/displayicon.png',
  Neon: 'https://media.valorant-api.com/agents/bb2a4828-46eb-8cd1-e765-15848195d751/displayicon.png',
  Sova: 'https://media.valorant-api.com/agents/320b2a48-4d9b-a075-30f1-1f93a9b638fa/displayicon.png',
  Cypher: 'https://media.valorant-api.com/agents/117ed9e3-49f3-6512-3ccf-0cada7e3823b/displayicon.png',
  Iso: 'https://media.valorant-api.com/agents/0e38b510-41a8-5780-5e8f-568b2a4f2d6c/displayicon.png'
};

const MAP_SPLASHES = {
  Lotus: 'https://media.valorant-api.com/maps/2fe4ed3a-450a-948a-6d6b-e89a78e680a9/splash.png',
  Bind: 'https://media.valorant-api.com/maps/2c9d57ec-4431-9c5e-2939-8f9ef6dd5cba/splash.png',
  Ascent: 'https://media.valorant-api.com/maps/7eaecc1b-4337-bbf6-6ab9-04b8f06b3319/splash.png',
  Sunset: 'https://media.valorant-api.com/maps/92584fbe-486a-b1b2-9faa-39b0f486b498/splash.png',
  Abyss: 'https://media.valorant-api.com/maps/224b0a95-48b9-f703-1bd8-67aca101a61f/splash.png',
  Haven: 'https://media.valorant-api.com/maps/2bee0dc9-4ffe-519b-1cbd-7fbe763a6047/splash.png'
};

export default function MatchDetailModal({ isOpen, onClose, match, onSelectPlayer, isLoading = false }) {
  const [activeSubTab, setActiveSubTab] = useState('scoreboard');
  const [heatmapFilter, setHeatmapFilter] = useState('all');
  const [copied, setCopied] = useState(false);
  const [discordSent, setDiscordSent] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  React.useEffect(() => {
    setAiAnalysis('');
    setIsAiLoading(false);
  }, [match?.id]);

  if (!isOpen) return null;

  if (isLoading) {
    return (
      <div
        className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div
          className="max-w-sm w-full rounded-2xl border border-white/15 bg-[#0d121c] p-8 text-center space-y-3 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="w-8 h-8 border-2 border-val-red border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-bold text-white">10 Oyunculu Maç Detayı Yükleniyor...</p>
          <p className="text-xs text-slate-400">Riot sunucularından skor tablosu ve tur verileri çekiliyor.</p>
        </div>
      </div>
    );
  }

  // STRICT REAL DATA ONLY: Never fabricate fake teammates or fake opponents!
  const details = match?.rawLobby;

  if (!details || (!details.teamA?.length && !details.teamB?.length)) {
    return (
      <div
        className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div
          className="max-w-md w-full rounded-2xl border border-amber-500/30 bg-[#0d121c] p-6 text-center space-y-4 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto" />
          <h3 className="text-base font-black text-white">Gerçek 10 Oyunculu Maç Verisi Bulunamadı</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Bu maçın gerçek 10 oyuncusunu ve tur detaylarını Riot sunucularından çekmek için sağ üstteki{' '}
            <strong className="text-white">Ayarlar</strong> menüsünden{' '}
            <span className="font-mono text-amber-300">HenrikDev API Anahtarı (HDEV-...)</span> girip profili yenileyin.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-val-red hover:bg-red-600 text-white text-xs font-extrabold transition"
          >
            Kapat
          </button>
        </div>
      </div>
    );
  }

  const mapBg = MAP_SPLASHES[details.map] || MAP_SPLASHES.Lotus;

  const handleShare = () => {
    navigator.clipboard?.writeText(`WINGMAN.GG | ${details.map} (${details.teamAScore}:${details.teamBScore})`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleAnalyzeMatch = async () => {
    if (isAiLoading) return;
    setIsAiLoading(true);
    setAiAnalysis('');
    const allPlayers = [...(details.teamA || []), ...(details.teamB || [])];
    const me = allPlayers.find((p) => p.isMe) || {};
    const myTeam = (details.teamA || []).some((p) => p.isMe) ? details.teamA || [] : details.teamB || [];
    const sortedByAcs = [...myTeam].sort((a, b) => (b.acs || 0) - (a.acs || 0));
    const teamRankIdx = sortedByAcs.findIndex((p) => p.isMe) + 1;

    const k = me.k ?? match?.kills ?? 0;
    const d = me.d ?? match?.deaths ?? 0;
    const a = me.a ?? match?.assists ?? 0;
    const acs = me.acs ?? match?.acs ?? 0;
    const adr = me.adr ?? match?.adr ?? 0;
    const hs = me.hs ?? match?.hs ?? 0;
    const kast = me.kast ?? match?.kast ?? 70;
    const fk = me.fk ?? 0;
    const fd = me.fd ?? 0;
    const dd = me.dd ?? match?.ddDelta ?? 0;
    const mk = me.mk ?? 0;

    const topWeapon = (details.weapons || []).slice().sort((x, y) => (y.kills || 0) - (x.kills || 0))[0];
    const atkRounds = (details.rounds || []).filter((r) => r.num <= 12);
    const defRounds = (details.rounds || []).filter((r) => r.num > 12);
    const myTeamTag = (details.teamA || []).some((p) => p.isMe) ? 'A' : 'B';
    const firstHalfWins = atkRounds.filter((r) => r.winner === myTeamTag).length;
    const secondHalfWins = defRounds.filter((r) => r.winner === myTeamTag).length;

    const prompt = `Sen WINGMAN.GG'nin profesyonel Valorant & E-spor Baş Analistisin ("kanka" diye samimi hitap et). Aşağıdaki GERÇEK maç istatistiklerini 4 net başlıkta derinlemesine analiz et (maksimum 180 kelime):
- Harita & Mod: ${details.map} (${details.mode}, Skor ${details.teamAScore}:${details.teamBScore}, Lobi Avg Rank: ${details.avgRank})
- Ajan & Skor: ${me.agent || match?.agent || 'Ajan'} • ${k}/${d}/${a} • Takım İçi ACS Sırası: ${teamRankIdx || 1}/${myTeam.length || 5}
- Temel Metrikler: ACS ${acs}, ADR ${adr}, HS %${hs}, KAST %${kast}, Çoklu Kill (MK) ${mk}
- Açılış Düelloları & Hasar Farkı: İlk Skor (FK) ${fk}, İlk Ölüm (FD) ${fd}, Tur Başı Hasar Farkı (DDΔ) ${dd > 0 ? `+${dd}` : dd}
- Devre Performansı: İlk Yarı ${firstHalfWins}/${atkRounds.length || 12} tur, İkinci Yarı ${secondHalfWins}/${defRounds.length || 0} tur${topWeapon ? ` • En Çok Kill Alınan Silah: ${topWeapon.name} (${topWeapon.kills} kill, %${topWeapon.hs || hs} HS)` : ''}

İstenen 4 başlık:
1️⃣ **Genel Tempo & Skor Etkisi** (ACS/KAST/DDΔ ve devre farkı)
2️⃣ **Açılış Düellosu (FK/FD) & Hayatta Kalma** (İlk ölüm hatası varsa neyi değiştirmeli)
3️⃣ **Aim, HS% & Silah Tercihi** (${topWeapon ? topWeapon.name : 'Tüfek'} verimliliği ve çapraz ateş önerisi)
4️⃣ **Bir Sonraki Maç Net Aksiyon Planı** (${details.map} özelinde 2 somut görev)`;

    const buildStructuredFallback = () => {
      const fkDiff = fk - fd;
      const kdRatio = d > 0 ? (k / d).toFixed(2) : String(k);
      return (
        `1️⃣ **Genel Tempo & Skor Etkisi**\n` +
        `${details.map} haritasında ${me.agent || match?.agent || 'ajanınla'} **${k}/${d}/${a} (${kdRatio} K/D)**, **${acs} ACS**, **%${kast} KAST** ve takım içinde **#${teamRankIdx || 1}** sırada tamamladın. Tur başı hasar farkın **${dd >= 0 ? `+${dd}` : dd} DDΔ** (${adr} ADR).\n\n` +
        `2️⃣ **Açılış Düellosu (FK/FD) & Devre Kırılımı**\n` +
        `• İlk Skor: **${fk}** | İlk Ölüm: **${fd}** (${fkDiff >= 0 ? `+${fkDiff} açılış avantajı` : `${fkDiff} açılış dezavantajı`}).\n` +
        `• ${fd > fk ? 'Round başı kuru peek yerine takım flash/drone utility’si beklemek ücretsiz ölümleri azaltır.' : 'İlk temaslarda takımına düzenli alan açtın; trade pozisyonunu koru.'}\n` +
        `• Devre Dengesi: İlk yarı **${firstHalfWins}**, ikinci yarı **${secondHalfWins}** tur alındı.\n\n` +
        `3️⃣ **Aim & Silah Verimliliği**\n` +
        `• Kafa Vuruşu **%${hs}**${topWeapon ? ` • En etkili silah: **${topWeapon.name}** (${topWeapon.kills} kill)` : ''}. ${hs < 18 ? 'Crosshair yüksekliğini kafa hizasında tutup ilk mermi sabrını artırmalısın.' : 'İlk vuruş keskinliğin lobi ortalamasının üzerinde.'}\n\n` +
        `4️⃣ **Sonraki ${details.map} Maçı İçin Aksiyon Planı**\n` +
        `• Eko/half-buy turlarında yan yana crossfire kurarak bedava kill verme.\n` +
        `• ${mk > 0 ? `${mk} çoklu-kill turundaki karar hızını her spike savunmasına yay.` : 'Her round en az 1 utility ile ilk temasa destek çık.'}`
      );
    };

    try {
      const apiKey = localStorage.getItem('gemini_api_key') || '';
      const base = APP_CONFIG.BACKEND_URL || '';
      const res = await fetch(`${base}/api/gemini`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'match_analysis', text: prompt, apiKey })
      });
      const json = res.ok ? await res.json() : null;
      const aiTxt = json?.text || json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      setAiAnalysis(aiTxt || buildStructuredFallback());
    } catch {
      setAiAnalysis(buildStructuredFallback());
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSendMatchToDiscord = async () => {
    const webhookUrl = localStorage.getItem('bozkurt_discord_webhook') || '';
    if (!webhookUrl.startsWith('https://discord.com/api/webhooks/')) {
      alert('Önce profildeki "Discord Webhook" butonundan sunucu webhook linkini kaydet kanka!');
      return;
    }
    const me = [...(details.teamA || []), ...(details.teamB || [])].find((p) => p.isMe);
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'WINGMAN.GG',
          embeds: [
            {
              title: `🦅 ${details.map} — ${details.teamAScore} : ${details.teamBScore} (${details.mode})`,
              color: match?.won ? 1096065 : 16729685,
              fields: [
                { name: 'Oyuncu', value: me ? `${me.name}#${me.tag} (${me.agent})` : 'WINGMAN.GG', inline: true },
                { name: 'K / D / A', value: me ? `${me.k} / ${me.d} / ${me.a}` : '—', inline: true },
                { name: 'ACS / HS%', value: me ? `${me.acs} ACS • %${me.hs} HS` : '—', inline: true },
                { name: 'WINGMAN Skoru', value: me ? `${me.trs} / 1000` : '—', inline: true },
                { name: 'Ortalama Rank', value: details.avgRank || '—', inline: true },
                { name: 'Süre', value: details.duration || '—', inline: true }
              ],
              footer: { text: 'WINGMAN.GG • Canlı Riot Verisi' }
            }
          ]
        })
      });
      setDiscordSent(true);
      setTimeout(() => setDiscordSent(false), 2500);
    } catch (_) {}
  };

  const renderRoundIcon = (type, colorClass) => {
    if (type === 'defuse') return <Wrench className={`w-3.5 h-3.5 ${colorClass}`} />;
    if (type === 'detonate') return <Flame className={`w-3.5 h-3.5 ${colorClass}`} />;
    return <Skull className={`w-3.5 h-3.5 ${colorClass}`} />;
  };

  const getTrsColor = (trs) => {
    if (trs >= 900) return 'text-cyan-400';
    if (trs >= 650) return 'text-emerald-400';
    if (trs >= 500) return 'text-yellow-400';
    return 'text-slate-400';
  };

  const renderTeamTable = (teamName, players, isTeamA) => (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr
            className={`text-[10px] font-bold uppercase tracking-wider border-b border-white/10 ${
              isTeamA ? 'bg-emerald-950/60 text-emerald-300' : 'bg-red-950/60 text-red-300'
            }`}
          >
            <th className="py-2 px-3 min-w-[200px]">
              <div className="flex items-center gap-2">
                <span className="font-black">{teamName}</span>
                <span className="text-slate-400 font-normal">• Avg. Rank:</span>
                {details.avgRankIcon && <img src={details.avgRankIcon} alt="" className="w-4 h-4 inline" />}
                <span className="text-white font-bold">{details.avgRank}</span>
              </div>
            </th>
            <th className="py-2 px-2 text-center">Match Rank</th>
            <th className="py-2 px-2 text-center">TRS</th>
            <th className="py-2 px-2 text-center">▾ ACS</th>
            <th className="py-2 px-2 text-center">K</th>
            <th className="py-2 px-2 text-center">D</th>
            <th className="py-2 px-2 text-center">A</th>
            <th className="py-2 px-2 text-center">+/-</th>
            <th className="py-2 px-2 text-center">K/D</th>
            <th className="py-2 px-2 text-center">DDΔ</th>
            <th className="py-2 px-2 text-center">ADR</th>
            <th className="py-2 px-2 text-center">HS%</th>
            <th className="py-2 px-2 text-center">KAST</th>
            <th className="py-2 px-2 text-center">FK</th>
            <th className="py-2 px-2 text-center">FD</th>
            <th className="py-2 px-2 text-center">MK</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.04]">
          {players.map((p, idx) => (
            <tr
              key={`${p.name}-${p.tag}-${idx}`}
              className={`transition hover:bg-white/[0.05] ${
                p.isMe
                  ? 'bg-cyan-500/10 ring-1 ring-inset ring-cyan-500/30'
                  : idx % 2 === 0
                  ? 'bg-[#0e1420]'
                  : 'bg-[#0b101a]'
              }`}
            >
              <td className="py-2.5 px-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-1 h-9 rounded-full flex-shrink-0 ${
                      isTeamA ? 'bg-emerald-500' : 'bg-val-red'
                    }`}
                  />
                  <div className="relative flex-shrink-0">
                    <img
                      src={p.agentIcon || AGENT_ICONS[p.agent] || AGENT_ICONS.Jett}
                      alt={p.agent}
                      className="w-9 h-9 rounded-lg bg-slate-900 border border-white/10 object-cover"
                    />
                    <span className="absolute -bottom-1 -left-1 bg-black/90 text-[8px] font-bold text-slate-300 px-1 rounded border border-white/10">
                      {p.level}
                    </span>
                  </div>
                  <div
                    onClick={() => {
                      if (onSelectPlayer && p.name && p.tag) {
                        onClose();
                        onSelectPlayer(`${p.name}#${p.tag}`);
                      }
                    }}
                    title="Bu oyuncunun canlı profiline git"
                    className="cursor-pointer group"
                  >
                    <div className="flex items-center gap-1">
                      <span className={`font-bold group-hover:text-val-red group-hover:underline transition ${p.isMe ? 'text-cyan-300' : 'text-white'}`}>
                        {p.name}
                      </span>
                      <span className="text-[10px] text-slate-500">#{p.tag}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                      {p.rankIcon && <img src={p.rankIcon} alt="" className="w-3.5 h-3.5 object-contain" />}
                      <span>{p.rank}</span>
                    </div>
                  </div>
                </div>
              </td>
              <td className="py-2.5 px-2 text-center">
                {p.matchRankIcon && <img src={p.matchRankIcon} alt="" className="w-6 h-6 mx-auto object-contain" />}
              </td>
              <td className="py-2.5 px-2 text-center">
                <div className={`inline-flex items-center gap-1 font-black ${getTrsColor(p.trs)}`}>
                  <Shield className="w-3.5 h-3.5" />
                  <span className="text-white">{p.trs}</span>
                </div>
              </td>
              <td className="py-2.5 px-2 text-center font-black text-white">{p.acs}</td>
              <td className="py-2.5 px-2 text-center font-bold text-white">{p.k}</td>
              <td className="py-2.5 px-2 text-center font-semibold text-slate-300">{p.d}</td>
              <td className="py-2.5 px-2 text-center font-semibold text-slate-300">{p.a}</td>
              <td
                className={`py-2.5 px-2 text-center font-bold ${
                  String(p.diff).startsWith('+')
                    ? 'text-emerald-400'
                    : String(p.diff).startsWith('-')
                    ? 'text-val-red'
                    : 'text-slate-400'
                }`}
              >
                {p.diff}
              </td>
              <td
                className={`py-2.5 px-2 text-center font-black ${
                  p.kd >= 1.0 ? 'text-emerald-400' : 'text-val-red'
                }`}
              >
                {Number(p.kd).toFixed(1)}
              </td>
              <td
                className={`py-2.5 px-2 text-center font-bold ${
                  String(p.dd).startsWith('+') ? 'text-emerald-400' : 'text-val-red'
                }`}
              >
                {p.dd}
              </td>
              <td className="py-2.5 px-2 text-center font-semibold text-white">{Number(p.adr).toFixed(1)}</td>
              <td className="py-2.5 px-2 text-center font-semibold text-white">{p.hs}%</td>
              <td className="py-2.5 px-2 text-center font-semibold text-white">{p.kast}%</td>
              <td className="py-2.5 px-2 text-center font-semibold text-slate-200">{p.fk}</td>
              <td className="py-2.5 px-2 text-center font-semibold text-slate-400">{p.fd}</td>
              <td className="py-2.5 px-2 text-center font-bold text-white">{p.mk}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-6xl rounded-2xl border border-white/15 bg-[#0b101a] shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="relative bg-cover bg-center border-b border-white/10"
          style={{ backgroundImage: `url(${mapBg})` }}
        >
          <div className="absolute inset-0 bg-[#0d1421]/90 backdrop-blur-[2px]" />

          <div className="relative z-10 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-[11px] text-slate-400 font-semibold">{details.mode}</div>
                  <div className="text-lg font-black text-white leading-tight">{details.map}</div>
                </div>
              </div>

              <div className="flex items-center gap-3 px-4 py-1.5 rounded-xl bg-black/40 border border-white/10">
                <div className="text-center">
                  <div className="text-[10px] font-bold text-emerald-400">Team A</div>
                  <div className="text-xl font-black text-emerald-400 leading-none">
                    {details.teamAScore}
                  </div>
                </div>
                <span className="text-slate-500 font-black text-lg">:</span>
                <div className="text-center">
                  <div className="text-[10px] font-bold text-val-red">Team B</div>
                  <div className="text-xl font-black text-val-red leading-none">
                    {details.teamBScore}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[11px] text-slate-400 font-medium">{details.date}</div>
                <div className="text-sm font-black text-white flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{details.duration}</span>
                </div>
              </div>

              <div>
                <div className="text-[11px] text-slate-400 font-medium">Average Rank</div>
                <div className="flex items-center gap-1.5 text-sm font-black text-white">
                  {details.avgRankIcon && <img src={details.avgRankIcon} alt="" className="w-5 h-5 object-contain" />}
                  <span>{details.avgRank}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleAnalyzeMatch}
                disabled={isAiLoading}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500/20 to-purple-500/20 hover:from-cyan-500/30 hover:to-purple-500/30 border border-cyan-400/40 text-xs font-black text-cyan-200 transition cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                <span>{isAiLoading ? 'Analiz Ediliyor...' : 'AI Maç Analizi'}</span>
              </button>
              <button
                type="button"
                onClick={handleSendMatchToDiscord}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5865F2]/80 hover:bg-[#5865F2] text-xs font-bold text-white transition cursor-pointer"
              >
                {discordSent ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{discordSent ? 'Discord\'a Atıldı!' : 'Discord\'a At'}</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-white transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? 'Kopyalandı' : 'Paylaş'}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-val-red text-slate-300 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="relative z-10 px-5 flex items-center justify-around sm:justify-start sm:gap-10 border-t border-white/10 bg-[#0b111d]/80 overflow-x-auto">
            {[
              { id: 'scoreboard', label: 'Skor Tablosu' },
              { id: 'heatmap', label: '2D Isı Haritası' },
              { id: 'duels', label: '1v1 Düellolar' },
              { id: 'weapons', label: 'Silahlar' },
              { id: 'performance', label: 'Performans' },
              { id: 'rounds', label: 'Turlar' }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveSubTab(t.id)}
                className={`relative py-3 px-2 text-xs font-bold transition ${
                  activeSubTab === t.id ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.label}
                {activeSubTab === t.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-val-red rounded-full" />
                )}
              </button>
            ))}
          </div>

          {aiAnalysis && (() => {
            const meStat = [...(details.teamA || []), ...(details.teamB || [])].find((p) => p.isMe) || {};
            const fkVal = meStat.fk ?? 0;
            const fdVal = meStat.fd ?? 0;
            const ddVal = meStat.dd ?? match?.ddDelta ?? 0;
            return (
              <div className="relative z-10 mx-5 mb-3 p-4 rounded-2xl bg-gradient-to-br from-cyan-500/10 via-[#0d1424] to-purple-500/10 border border-cyan-400/35 text-xs text-slate-200 leading-relaxed space-y-3 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-black text-cyan-300 flex items-center gap-1.5 text-sm">
                    <Sparkles className="w-4 h-4" /> WINGMAN.GG Detaylı AI Maç Raporu ({details.map})
                  </span>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold">
                    <span className={`px-2 py-0.5 rounded-md border ${fkVal >= fdVal ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300' : 'bg-rose-500/15 border-rose-500/30 text-rose-300'}`}>
                      FK/FD: {fkVal}/{fdVal}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md border ${ddVal >= 0 ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300' : 'bg-amber-500/15 border-amber-500/30 text-amber-300'}`}>
                      DDΔ: {ddVal >= 0 ? `+${ddVal}` : ddVal}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
                      KAST: %{meStat.kast ?? match?.kast ?? 70}
                    </span>
                    <button
                      type="button"
                      onClick={() => setAiAnalysis('')}
                      className="ml-2 px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
                    >
                      Gizle
                    </button>
                  </div>
                </div>
                <div className="whitespace-pre-line text-slate-200/95">{aiAnalysis}</div>
              </div>
            );
          })()}
        </div>

        {/* Real Rounds Timeline Bar */}
        {details.rounds?.length > 0 && (
          <div className="px-4 py-3 bg-[#090d16] border-b border-white/10 overflow-x-auto">
            <div className="min-w-[720px] space-y-1.5">
              <div className="flex items-center gap-1">
                <div className="w-20 flex items-center justify-between pr-3 text-xs font-black">
                  <span className="text-slate-400 text-[10px]">Team A</span>
                  <span className="text-emerald-400">{details.teamAScore}</span>
                </div>
                <div className="flex-1 grid" style={{ gridTemplateColumns: `repeat(${details.rounds.length}, minmax(0, 1fr))` }}>
                  {details.rounds.map((r) => (
                    <div key={`a-${r.num}`} className="flex items-center justify-center h-5">
                      {r.winner === 'A' ? renderRoundIcon(r.type, 'text-emerald-400') : <span className="w-1 h-1 rounded-full bg-white/15" />}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1">
                <div className="w-20 flex items-center justify-between pr-3 text-xs font-black">
                  <span className="text-slate-400 text-[10px]">Team B</span>
                  <span className="text-val-red">{details.teamBScore}</span>
                </div>
                <div className="flex-1 grid" style={{ gridTemplateColumns: `repeat(${details.rounds.length}, minmax(0, 1fr))` }}>
                  {details.rounds.map((r) => (
                    <div key={`b-${r.num}`} className="flex items-center justify-center h-5">
                      {r.winner === 'B' ? renderRoundIcon(r.type, 'text-val-red') : <span className="w-1 h-1 rounded-full bg-white/15" />}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1 pt-0.5">
                <div className="w-20" />
                <div className="flex-1 grid text-center text-[9px] text-slate-500 font-mono" style={{ gridTemplateColumns: `repeat(${details.rounds.length}, minmax(0, 1fr))` }}>
                  {details.rounds.map((r) => (
                    <span key={`n-${r.num}`}>{r.num}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="max-h-[62vh] overflow-y-auto">
          {activeSubTab === 'scoreboard' && (
            <div>
              {renderTeamTable('Team A', details.teamA || [], true)}
              {renderTeamTable('Team B', details.teamB || [], false)}
            </div>
          )}

          {activeSubTab === 'heatmap' && (
            <div className="p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-black text-white">
                    {details.map} — Gerçek 2D Kill / Ölüm Isı Haritası
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Yeşil noktalar kill aldığın yerler, kırmızı noktalar öldüğün pozisyonlar (Riot koordinat verisi)
                  </p>
                </div>
                <div className="flex items-center gap-1 bg-black/50 border border-white/10 rounded-lg p-0.5 text-xs font-bold">
                  {[
                    { id: 'all', label: 'Tümü' },
                    { id: 'kill', label: 'Sadece Kill' },
                    { id: 'death', label: 'Sadece Ölüm' }
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setHeatmapFilter(f.id)}
                      className={`px-3 py-1 rounded-md transition cursor-pointer ${
                        heatmapFilter === f.id ? 'bg-val-red text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {!details.mapIcon2D || !details.heatmapPoints?.length ? (
                <div className="p-10 rounded-xl bg-black/30 border border-white/5 text-center text-xs text-slate-400">
                  Bu harita veya maç için 2D koordinat verisi bulunamadı.
                </div>
              ) : (
                <div className="flex flex-col md:flex-row items-center justify-center gap-6">
                  <div className="relative w-full max-w-[440px] aspect-square rounded-2xl bg-[#070b14] border border-white/15 overflow-hidden shadow-2xl">
                    <img
                      src={details.mapIcon2D}
                      alt={details.map}
                      className="w-full h-full object-contain opacity-90 select-none pointer-events-none"
                    />
                    {details.heatmapPoints
                      .filter((pt) => heatmapFilter === 'all' || pt.type === heatmapFilter)
                      .map((pt, idx) => (
                        <div
                          key={idx}
                          title={`Round ${pt.round} • ${pt.type === 'kill' ? 'Kill' : 'Ölüm'} (${pt.weapon} vs ${pt.target})`}
                          style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition hover:scale-150 cursor-pointer ${
                            pt.type === 'kill'
                              ? 'w-3.5 h-3.5 bg-emerald-400/90 border border-white shadow-[0_0_12px_rgba(16,185,129,0.95)]'
                              : 'w-3.5 h-3.5 bg-val-red/90 border border-white shadow-[0_0_12px_rgba(255,70,85,0.95)]'
                          }`}
                        />
                      ))}
                  </div>

                  <div className="w-full md:w-64 space-y-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between">
                      <span className="text-emerald-300 font-bold">● Kill Noktaları</span>
                      <span className="text-lg font-black text-white">
                        {details.heatmapPoints.filter((p) => p.type === 'kill').length}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-val-red/10 border border-val-red/25 flex items-center justify-between">
                      <span className="text-red-300 font-bold">● Ölüm Noktaları</span>
                      <span className="text-lg font-black text-white">
                        {details.heatmapPoints.filter((p) => p.type === 'death').length}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Noktaların üzerine fareyle gelerek hangi turda, hangi silahla ve kime karşı çatıştığını görebilirsin.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeSubTab === 'duels' && (
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  <Swords className="w-4 h-4 text-val-red" />
                  <span>1v1 Düello Matrisi (Bu Maçta Kimi Kaç Kere Vurdun?)</span>
                </h4>
                <span className="text-[11px] text-slate-400">Canlı Riot Kill Verisi</span>
              </div>
              {(!details.duelMatrix || details.duelMatrix.length === 0) ? (
                <div className="p-8 rounded-xl bg-black/30 border border-white/5 text-center text-xs text-slate-400">
                  Bu maç için 1v1 düello verisi bulunamadı.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {details.duelMatrix.map((d, i) => {
                    const winning = d.killsOn > d.deathsTo;
                    const losing = d.deathsTo > d.killsOn;
                    const total = Math.max(d.killsOn + d.deathsTo, 1);
                    const winPct = Math.round((d.killsOn / total) * 100);
                    return (
                      <div
                        key={d.puuid || i}
                        onClick={() => {
                          if (onSelectPlayer && d.name && d.tag) {
                            onClose();
                            onSelectPlayer(`${d.name}#${d.tag}`);
                          }
                        }}
                        className="p-3.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 transition cursor-pointer flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={d.agentIcon || AGENT_ICONS[d.agent] || AGENT_ICONS.Jett}
                            alt={d.agent}
                            className="w-10 h-10 rounded-lg bg-slate-900 border border-white/10 object-cover flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-black text-white truncate">
                              {d.name} <span className="text-slate-500 font-mono">#{d.tag}</span>
                            </div>
                            <div className="text-[10px] text-slate-400">{d.agent} • {d.rank}</div>
                            <div className="w-32 h-1.5 rounded-full bg-val-red/40 mt-1.5 overflow-hidden">
                              <div className="h-full bg-emerald-400" style={{ width: `${winPct}%` }} />
                            </div>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="text-lg font-black font-mono">
                            <span className="text-emerald-400">{d.killsOn}</span>
                            <span className="text-slate-500 mx-1">:</span>
                            <span className="text-val-red">{d.deathsTo}</span>
                          </div>
                          <div className={`text-[10px] font-bold ${winning ? 'text-emerald-400' : losing ? 'text-val-red' : 'text-slate-400'}`}>
                            {winning ? 'Üstünsün' : losing ? 'Geridesin' : 'Berabere'}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeSubTab === 'weapons' && (
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  <Flame className="w-4 h-4 text-orange-400" />
                  <span>Bu Maçtaki Gerçek Silah Kill Dağılımın</span>
                </h4>
                <span className="text-[11px] text-slate-400">Canlı Riot Kill Verisi</span>
              </div>
              {(!details.matchWeapons || details.matchWeapons.length === 0) ? (
                <div className="p-8 rounded-xl bg-black/30 border border-white/5 text-center text-xs text-slate-400">
                  Bu maçta silah kill verisi bulunamadı.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {details.matchWeapons.map((w) => (
                    <div key={w.name} className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3">
                      <div>
                        {w.icon && <img src={w.icon} alt={w.name} className="h-7 w-auto object-contain brightness-125 mb-1.5" />}
                        <div className="text-sm font-black text-white">{w.name}</div>
                        <div className="text-[10px] text-slate-400">{w.type}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-black text-emerald-400">{w.kills}</div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase">Kill</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeSubTab === 'performance' && (
            <div className="p-6 space-y-4">
              <h4 className="text-sm font-black text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span>Maç MVP & En İyi 3 Oyuncu (Canlı Riot Verisi)</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[...(details.teamA || []), ...(details.teamB || [])]
                  .sort((a, b) => b.acs - a.acs)
                  .slice(0, 3)
                  .map((p, i) => (
                    <div
                      key={`${p.name}-${i}`}
                      className={`p-4 rounded-xl border ${
                        i === 0 ? 'bg-yellow-500/10 border-yellow-500/30' : 'bg-white/[0.03] border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2.5">
                          <img src={p.agentIcon || AGENT_ICONS[p.agent] || AGENT_ICONS.Jett} alt="" className="w-10 h-10 rounded-lg" />
                          <div>
                            <div className="text-sm font-black text-white">{p.name}</div>
                            <div className="text-[10px] text-slate-400">{p.agent} • {p.rank}</div>
                          </div>
                        </div>
                        {i === 0 && (
                          <span className="px-2 py-0.5 rounded bg-yellow-500 text-black text-[10px] font-black">
                            MVP
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center text-xs bg-black/40 p-2.5 rounded-lg">
                        <div>
                          <div className="text-slate-400 text-[10px]">ACS</div>
                          <div className="font-black text-white">{p.acs}</div>
                        </div>
                        <div>
                          <div className="text-slate-400 text-[10px]">K/D/A</div>
                          <div className="font-black text-emerald-400">{p.k}/{p.d}/{p.a}</div>
                        </div>
                        <div>
                          <div className="text-slate-400 text-[10px]">TRS</div>
                          <div className="font-black text-cyan-400">{p.trs}</div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {activeSubTab === 'rounds' && (
            <div className="p-6 space-y-3">
              <h4 className="text-sm font-black text-white">Tur Bazlı Detaylı Akış ({details.rounds?.length || 0} Tur)</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
                {(details.rounds || []).map((r) => (
                  <div
                    key={r.num}
                    className={`p-2.5 rounded-xl border text-center text-xs ${
                      r.winner === 'A'
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        : 'bg-val-red/10 border-val-red/30 text-red-300'
                    }`}
                  >
                    <div className="text-[10px] text-slate-400 font-bold flex items-center justify-center gap-1">
                      <span>Round {r.num}</span>
                      {r.multiBadge && (
                        <span className="px-1 py-0.2 rounded bg-yellow-500 text-black text-[9px] font-black">
                          {r.multiBadge}
                        </span>
                      )}
                    </div>
                    <div className="my-1 flex justify-center">
                      {renderRoundIcon(r.type, r.winner === 'A' ? 'text-emerald-400' : 'text-val-red')}
                    </div>
                    <div className="font-black">Team {r.winner}</div>
                    <div className="text-[9px] text-slate-400">
                      {r.type === 'defuse' ? 'Spike Çözüldü' : r.type === 'detonate' ? 'Spike Patladı' : 'Eliminasyon'}
                      {r.myKills > 0 ? ` • ${r.myKills}K` : ''}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
