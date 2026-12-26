import React, { useState, useEffect } from 'react';
import AiCoachView from './AiCoachView';
import { APP_CONFIG } from '../config';
import {
  Search,
  Swords,
  Shield,
  Flame,
  Award,
  Zap,
  TrendingUp,
  Target,
  Trophy,
  History,
  Globe,
  Download,
  Share2,
  Check,
  CheckCircle2,
  AlertTriangle,
  Info,
  Radar,
  RefreshCw,
  ShieldAlert
} from 'lucide-react';

const DDRAGON = '15.1.1';

const TIER_LIST_DATA = [
  { tier: 'S+', role: 'Mid', roleLabel: 'Orta Koridor', name: 'Ahri', icon: `https://ddragon.leagueoflegends.com/cdn/${DDRAGON}/img/champion/Ahri.png`, winRate: 53.2, banRate: 14.5 },
  { tier: 'S+', role: 'Mid', roleLabel: 'Orta Koridor', name: 'Sylas', icon: `https://ddragon.leagueoflegends.com/cdn/${DDRAGON}/img/champion/Sylas.png`, winRate: 52.1, banRate: 17.8 },
  { tier: 'S+', role: 'ADC', roleLabel: 'Alt Koridor', name: 'Jinx', icon: `https://ddragon.leagueoflegends.com/cdn/${DDRAGON}/img/champion/Jinx.png`, winRate: 52.8, banRate: 11.2 },
  { tier: 'S', role: 'ADC', roleLabel: 'Alt Koridor', name: 'Kaisa', icon: `https://ddragon.leagueoflegends.com/cdn/${DDRAGON}/img/champion/Kaisa.png`, winRate: 51.6, banRate: 15.4 },
  { tier: 'S+', role: 'Top', roleLabel: 'Üst Koridor', name: 'Aatrox', icon: `https://ddragon.leagueoflegends.com/cdn/${DDRAGON}/img/champion/Aatrox.png`, winRate: 51.9, banRate: 18.0 },
  { tier: 'S', role: 'Top', roleLabel: 'Üst Koridor', name: 'Darius', icon: `https://ddragon.leagueoflegends.com/cdn/${DDRAGON}/img/champion/Darius.png`, winRate: 51.4, banRate: 21.1 },
  { tier: 'S+', role: 'Jungle', roleLabel: 'Orman', name: 'Viego', icon: `https://ddragon.leagueoflegends.com/cdn/${DDRAGON}/img/champion/Viego.png`, winRate: 52.3, banRate: 16.2 },
  { tier: 'S', role: 'Jungle', roleLabel: 'Orman', name: 'LeeSin', icon: `https://ddragon.leagueoflegends.com/cdn/${DDRAGON}/img/champion/LeeSin.png`, winRate: 50.9, banRate: 22.4 },
  { tier: 'S+', role: 'Support', roleLabel: 'Destek', name: 'Thresh', icon: `https://ddragon.leagueoflegends.com/cdn/${DDRAGON}/img/champion/Thresh.png`, winRate: 52.5, banRate: 13.7 },
  { tier: 'S', role: 'Support', roleLabel: 'Destek', name: 'Nautilus', icon: `https://ddragon.leagueoflegends.com/cdn/${DDRAGON}/img/champion/Nautilus.png`, winRate: 51.7, banRate: 19.3 }
];

export default function LolTracker({
  playerData,
  activeTab,
  onSearch,
  searchQuery,
  setSearchQuery,
  isLoading,
  license,
  onOpenUpgrade,
  lcuStatus = null,
  lcuOptions = null,
  onSyncOwnLcuProfile = null
}) {
  const isPro = license?.isPro;
  const [region, setRegion] = useState('tr1');
  const [matchResultFilter, setMatchResultFilter] = useState('all');
  const [matchChampFilter, setMatchChampFilter] = useState('all');
  const [tierRoleFilter, setTierRoleFilter] = useState('ALL');
  const [pngDone, setPngDone] = useState(false);
  const [discordSent, setDiscordSent] = useState(false);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [manualApplyMsg, setManualApplyMsg] = useState('');
  const [chatSentMsg, setChatSentMsg] = useState('');
  const [scanning, setScanning] = useState(false);
  const [matchupAiTip, setMatchupAiTip] = useState('');
  const [isMatchupAiLoading, setIsMatchupAiLoading] = useState(false);

  const handleAnalyzeMatchup = async () => {
    const cs = lcuStatus?.champSelect;
    if (!cs?.championName || isMatchupAiLoading) return;
    setIsMatchupAiLoading(true);
    setMatchupAiTip('');
    try {
      const oppName = cs.enemyLaner?.championName || 'Bilinmeyen Rakip';
      const prompt = `League of Legends ${cs.roleTr} koridorunda ${cs.championName} vs ${oppName} eşleşmesi için 3 kısa Türkçe taktik madde yaz: 1) Koridor takas planı, 2) İlk eşya ve çizme tercihi, 3) Dikkat edilmesi gereken tehlike. En fazla 60 kelime.`;
      const apiKey = localStorage.getItem('gemini_api_key') || '';
      const base = APP_CONFIG.BACKEND_URL || '';
      const res = await fetch(`${base}/api/gemini`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, apiKey })
      });
      const json = res.ok ? await res.json() : null;
      setMatchupAiTip(json?.text || cs.matchupTip || 'Minion dalgasını yönetip güç patlamalarında takasa gir.');
    } catch {
      setMatchupAiTip(cs.matchupTip || 'Koridor kontrolünü koruyup güç patlamasında oyna.');
    } finally {
      setIsMatchupAiLoading(false);
    }
  };

  const autoRunes = lcuOptions?.autoRunes ?? true;
  const setAutoRunes = lcuOptions?.setAutoRunes || (() => {});
  const autoSpells = lcuOptions?.autoSpells ?? true;
  const setAutoSpells = lcuOptions?.setAutoSpells || (() => {});
  const autoSwitch = lcuOptions?.autoSwitch ?? true;
  const setAutoSwitch = lcuOptions?.setAutoSwitch || (() => {});

  const handleSendDamageToChat = async (side) => {
    const cs = lcuStatus?.champSelect;
    if (!cs) return;
    const dmg = side === 'ally' ? cs.myTeamDamage : cs.enemyTeamDamage;
    if (!dmg || dmg.count === 0) return;
    const text =
      side === 'ally'
        ? `[WINGMAN.GG] Bizim Takım Hasar Dağılımı: %${dmg.ad} AD | %${dmg.ap} AP | %${dmg.tr} Gerçek Hasar`
        : `[WINGMAN.GG] Karşı Takım Hasar Dağılımı: %${dmg.ad} AD | %${dmg.ap} AP | %${dmg.tr} Gerçek Hasar`;

    if (window.electronAPI?.lolLcuSendChat) {
      const res = await window.electronAPI.lolLcuSendChat(text);
      setChatSentMsg(res?.ok ? `✓ Sohbete yazıldı: ${text}` : (res?.message || 'Gönderilemedi'));
      setTimeout(() => setChatSentMsg(''), 3500);
    } else {
      navigator.clipboard?.writeText(text);
      setChatSentMsg('✓ Panoya kopyalandı (LoL sohbetine yapıştırabilirsin)');
      setTimeout(() => setChatSentMsg(''), 3000);
    }
  };

  // Sync lastImport banner when background LCU polling auto-applies runes
  useEffect(() => {
    if (lcuStatus?.lastImport?.ok) {
      setManualApplyMsg(lcuStatus.lastImport.message);
    }
  }, [lcuStatus?.lastImport?.ok, lcuStatus?.lastImport?.message]);

  const handleManualApplyRunes = async () => {
    if (!window.electronAPI?.lolLcuApplyRunes || !lcuStatus?.champSelect?.championId) return;
    setScanning(true);
    const res = await window.electronAPI.lolLcuApplyRunes({
      championId: lcuStatus.champSelect.championId,
      role: lcuStatus.champSelect.role,
      applySpells: autoSpells
    });
    setManualApplyMsg(res?.message || '');
    setScanning(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim(), region);
    }
  };

  const quickSearches = ['Faker#T1', 'Caps#G2', 'Chovy#GEN', 'Closer#BBL'];

  const currentRank = playerData?.currentRank || { tier: '—', lp: 0, wins: 0, losses: 0, winRate: 0 };
  const stats = playerData?.stats || { kda: '—', csPerMin: '—', killParticipation: 0, avgDamage: '—' };
  const topChamps = playerData?.topChampions || [];
  const allMatches = playerData?.recentMatches || [];
  const coaching = playerData?.wingmanCoaching || null;

  const uniqueChamps = [...new Set(allMatches.map((m) => m.champion).filter(Boolean))];
  const filteredMatches = allMatches.filter((m) => {
    if (matchResultFilter === 'win' && m.result !== 'VICTORY') return false;
    if (matchResultFilter === 'loss' && m.result === 'VICTORY') return false;
    if (matchChampFilter !== 'all' && m.champion !== matchChampFilter) return false;
    return true;
  });

  const handleDownloadLolPng = () => {
    const pName = playerData?.name || 'Faker';
    const pTag = playerData?.tag || 'T1';
    const score = coaching?.score || 780;
    const grade = coaching?.gradeInfo?.grade || 'S';

    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 1200, 630);
    grad.addColorStop(0, '#070a12');
    grad.addColorStop(0.55, '#0e1b2c');
    grad.addColorStop(1, '#221a0a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 630);

    ctx.fillStyle = '#c8aa6e';
    ctx.fillRect(0, 0, 1200, 8);
    ctx.fillRect(48, 48, 8, 92);

    ctx.fillStyle = '#c8aa6e';
    ctx.font = '900 26px Segoe UI';
    ctx.fillText('WINGMAN.GG  •  LEAGUE OF LEGENDS KARTI', 74, 82);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 58px Segoe UI';
    ctx.fillText(`${pName} #${pTag}`, 74, 144);

    // Rank Box
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(48, 185, 520, 155);
    ctx.strokeStyle = 'rgba(200,170,110,0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 185, 520, 155);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 20px Segoe UI';
    ctx.fillText('SOLO / DUO DERECE', 76, 226);
    ctx.fillStyle = '#c8aa6e';
    ctx.font = '900 44px Segoe UI';
    ctx.fillText(currentRank.tier || 'Unranked', 76, 278);
    ctx.fillStyle = '#0ac8b9';
    ctx.font = 'bold 24px Segoe UI';
    ctx.fillText(`${currentRank.lp || 0} LP  •  ${currentRank.wins}G ${currentRank.losses}M (%${currentRank.winRate})`, 76, 318);

    // WINGMAN Score Box
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(600, 185, 552, 155);
    ctx.strokeStyle = 'rgba(10,200,185,0.5)';
    ctx.strokeRect(600, 185, 552, 155);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 20px Segoe UI';
    ctx.fillText('WINGMAN LOL SKORU', 630, 226);
    ctx.fillStyle = '#facc15';
    ctx.font = '900 62px Segoe UI';
    ctx.fillText(`${score}`, 630, 298);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 24px Segoe UI';
    ctx.fillText('/ 1000', 760, 298);
    ctx.fillStyle = '#10b981';
    ctx.font = '900 66px Segoe UI';
    ctx.fillText(grade, 1020, 292);

    const tiles = [
      { label: 'KDA ORANI', value: String(stats.kda), color: '#0ac8b9' },
      { label: 'MİNYON / DK', value: String(stats.csPerMin), color: '#10b981' },
      { label: 'SKORA KATKI', value: `%${stats.killParticipation}`, color: '#facc15' },
      { label: 'ORT. HASAR', value: String(stats.avgDamage), color: '#ff4655' }
    ];
    tiles.forEach((s, idx) => {
      const bx = 48 + idx * 280;
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(bx, 372, 260, 130);
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.strokeRect(bx, 372, 260, 130);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 18px Segoe UI';
      ctx.fillText(s.label, bx + 22, 412);
      ctx.fillStyle = s.color;
      ctx.font = '900 38px Segoe UI';
      ctx.fillText(s.value, bx + 22, 474);
    });

    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 22px Segoe UI';
    ctx.fillText(`Sunucu: ${playerData?.region || region.toUpperCase()}  •  En İyi Şampiyon: ${topChamps[0]?.name || '—'}  •  Seviye ${playerData?.level || 1}`, 48, 572);
    ctx.fillStyle = '#c8aa6e';
    ctx.font = '900 22px Segoe UI';
    ctx.fillText('WINGMAN.GG', 1005, 572);

    const link = document.createElement('a');
    link.download = `WINGMAN-LOL-${pName}-${pTag}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setPngDone(true);
    setTimeout(() => setPngDone(false), 2000);
  };

  const handleSendLolDiscord = async () => {
    const webhookUrl = localStorage.getItem('wingman_discord_webhook') || '';
    if (!webhookUrl.startsWith('https://discord.com/api/webhooks/')) {
      alert('Önce Valorant profilindeki "Discord" butonundan Discord Webhook linkini kaydet kanka!');
      return;
    }
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'WINGMAN.GG • LoL',
          embeds: [
            {
              title: `⚔️ ${playerData?.name || 'Faker'}#${playerData?.tag || 'T1'} — League of Legends Profili`,
              color: 13150830,
              fields: [
                { name: 'Derece', value: `${currentRank.tier} (${currentRank.lp} LP)`, inline: true },
                { name: 'WINGMAN Skoru', value: `${coaching?.score || 750}/1000 (${coaching?.gradeInfo?.grade || 'A'})`, inline: true },
                { name: 'Kazanma %', value: `%${currentRank.winRate} (${currentRank.wins}G ${currentRank.losses}M)`, inline: true },
                { name: 'KDA', value: String(stats.kda), inline: true },
                { name: 'CS / Dk', value: String(stats.csPerMin), inline: true },
                { name: 'Skora Katkı', value: `%${stats.killParticipation}`, inline: true }
              ],
              footer: { text: 'WINGMAN.GG • Multi-Game Tracker' }
            }
          ]
        })
      });
      setDiscordSent(true);
      setTimeout(() => setDiscordSent(false), 2200);
    } catch (_) {}
  };

  const handleToggleLolOverlay = async () => {
    if (!window.electronAPI?.toggleOverlay) return;
    const res = await window.electronAPI.toggleOverlay({
      name: playerData?.name || 'Faker',
      tag: playerData?.tag || 'T1',
      rank: currentRank.tier || 'Unranked',
      rr: currentRank.lp || 0,
      wins: currentRank.wins || 0,
      losses: currentRank.losses || 0,
      kd: stats.kda || '3.0:1',
      rankIcon: playerData?.avatar || ''
    });
    setOverlayOpen(Boolean(res?.open));
  };

  const handleScanClient = async () => {
    if (!window.electronAPI?.lolLcuPoll) return;
    setScanning(true);
    await window.electronAPI.lolLcuPoll({ autoRunes, autoSpells });
    setScanning(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* BLITZ.GG STYLE LIVE LOL AUTO-COMPANION BAR (Always visible at top of LoL Hub!) */}
      <div className={`rounded-2xl border p-4 shadow-xl transition ${
        lcuStatus?.running
          ? 'bg-gradient-to-r from-[#0c1d1a] via-[#0e1726] to-[#1a150b] border-emerald-500/40'
          : 'bg-[#0d121c] border-lol-gold/25'
      }`}>
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center border flex-shrink-0 ${
              lcuStatus?.running
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                : 'bg-lol-gold/15 border-lol-gold/30 text-lol-gold'
            }`}>
              <Radar className={`w-5 h-5 ${lcuStatus?.running ? 'animate-pulse' : ''}`} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black text-white uppercase tracking-wider">
                  WINGMAN LOL OTO-ASİSTAN (BLITZ MODU)
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                  lcuStatus?.running
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-white/10 text-slate-400'
                }`}>
                  {lcuStatus?.running ? `● BAĞLI (${lcuStatus.summonerName})` : '○ LoL Bekleniyor'}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mt-0.5">
                {lcuStatus?.message || 'LoL istemcisini açtığınızda şampiyonunuzu ve rolünüzü otomatik algılayıp rün sayfasını (WINGMAN: Şampiyon Rol) oyuna aktarır.'}
              </p>
            </div>
          </div>

          {/* Toggles: Oto Rün | Oto Büyü | Oto Maç Geçişi */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setAutoRunes(!autoRunes)}
              className={`px-3 py-1.5 rounded-lg border transition cursor-pointer ${
                autoRunes ? 'bg-lol-gold/20 border-lol-gold text-lol-gold' : 'bg-black/40 border-white/10 text-slate-400'
              }`}
            >
              Oto Rün: {autoRunes ? 'AÇIK' : 'KAPALI'}
            </button>
            <button
              type="button"
              onClick={() => setAutoSpells(!autoSpells)}
              className={`px-3 py-1.5 rounded-lg border transition cursor-pointer ${
                autoSpells ? 'bg-lol-blue/20 border-lol-blue text-lol-blue' : 'bg-black/40 border-white/10 text-slate-400'
              }`}
            >
              Oto Büyü: {autoSpells ? 'AÇIK' : 'KAPALI'}
            </button>
            <button
              type="button"
              onClick={() => setAutoSwitch(!autoSwitch)}
              title="Maç/şampiyon seçimi algılandığında uygulamayı otomatik LoL ekranına geçirir"
              className={`px-3 py-1.5 rounded-lg border transition cursor-pointer ${
                autoSwitch ? 'bg-purple-500/20 border-purple-400 text-purple-300' : 'bg-black/40 border-white/10 text-slate-400'
              }`}
            >
              Oto Geçiş: {autoSwitch ? 'AÇIK' : 'KAPALI'}
            </button>
            {lcuStatus?.running && onSyncOwnLcuProfile && (
              <button
                type="button"
                onClick={onSyncOwnLcuProfile}
                className="px-3 py-1.5 rounded-lg border bg-white/10 hover:bg-white/20 border-white/20 text-white transition cursor-pointer"
              >
                ↻ Kendi Hesabımı Çek
              </button>
            )}
          </div>
        </div>

        {/* Live Champ Select Card + Clickable AD/AP/True Team Damage Bars (Sends directly to LoL Chat!) */}
        {lcuStatus?.champSelect && (
          <div className="mt-3 pt-3 border-t border-white/10 space-y-3">
            {/* Clickable Your Team Damage & Enemy Team Damage Bars (Exact Blitz.gg Screenshot Style!) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { key: 'ally', label: 'Senin Takımının Hasar Oranı (Sohbete Yazmak İçin Tıkla)', dmg: lcuStatus.champSelect.myTeamDamage },
                { key: 'enemy', label: 'Karşı Takımın Hasar Oranı (Sohbete Yazmak İçin Tıkla)', dmg: lcuStatus.champSelect.enemyTeamDamage }
              ].map((bar) => (
                <button
                  key={bar.key}
                  type="button"
                  onClick={() => handleSendDamageToChat(bar.key)}
                  title="Tıkladığında bu oranı doğrudan LoL şampiyon seçim sohbetine yazar!"
                  className="text-left p-2.5 rounded-xl bg-black/45 hover:bg-black/65 border border-white/10 hover:border-lol-gold/50 transition cursor-pointer group space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[10px] font-bold">
                    <span className="text-slate-300 group-hover:text-lol-gold transition">{bar.label}</span>
                    <span className="text-cyan-400">💬 Sohbete Gönder</span>
                  </div>
                  <div className="flex items-center gap-1 h-6 text-[11px] font-black">
                    {(bar.dmg?.ad || 0) > 0 && (
                      <div
                        style={{ width: `${Math.max(bar.dmg.ad, 14)}%` }}
                        className="h-full rounded bg-rose-600/35 border border-rose-500/60 text-rose-300 flex items-center px-2 truncate"
                      >
                        {bar.dmg.ad}% AD
                      </div>
                    )}
                    {(bar.dmg?.ap || 0) > 0 && (
                      <div
                        style={{ width: `${Math.max(bar.dmg.ap, 14)}%` }}
                        className="h-full rounded bg-blue-600/35 border border-blue-500/60 text-blue-300 flex items-center px-2 truncate"
                      >
                        {bar.dmg.ap}% AP
                      </div>
                    )}
                    {(bar.dmg?.tr || 0) > 0 && (
                      <div
                        style={{ width: `${Math.max(bar.dmg.tr, 10)}%` }}
                        className="h-full rounded bg-white/10 border border-white/30 text-white flex items-center justify-center px-1 truncate"
                      >
                        {bar.dmg.tr}%
                      </div>
                    )}
                    {(!bar.dmg || bar.dmg.count === 0) && (
                      <div className="w-full h-full rounded bg-white/5 text-slate-500 flex items-center justify-center text-[10px]">
                        Şampiyon seçimi bekleniyor...
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {chatSentMsg && (
              <div className="text-xs font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-lg">
                {chatSentMsg}
              </div>
            )}

            {/* 5v5 Champ Select Mini Cards */}
            {(lcuStatus.champSelect.myTeam?.length > 0 || lcuStatus.champSelect.enemyTeam?.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                {[
                  { title: 'Bizim Takım', list: lcuStatus.champSelect.myTeam || [], border: 'border-emerald-500/20' },
                  { title: 'Karşı Takım', list: lcuStatus.champSelect.enemyTeam || [], border: 'border-val-red/20' }
                ].map((side) => (
                  <div key={side.title} className={`grid grid-cols-5 gap-1.5 p-2 rounded-xl bg-black/35 border ${side.border}`}>
                    {side.list.map((m, idx) => (
                      <div key={idx} className={`p-1.5 rounded-lg text-center border ${m.isMe ? 'bg-lol-gold/15 border-lol-gold/50' : 'bg-white/[0.03] border-white/5'}`}>
                        {m.championIcon ? (
                          <img src={m.championIcon} alt={m.championName} className="w-8 h-8 rounded-full mx-auto border border-white/15" />
                        ) : (
                          <div className="w-8 h-8 rounded-full mx-auto bg-white/5 flex items-center justify-center text-[10px] text-slate-500">?</div>
                        )}
                        <div className="text-[10px] font-bold text-white truncate mt-1">{m.championName || '—'}</div>
                        {m.dmg && (
                          <div className="flex h-1.5 rounded-full overflow-hidden mt-1 bg-white/10">
                            <div className="bg-rose-500" style={{ width: `${m.dmg.ad}%` }} />
                            <div className="bg-blue-500" style={{ width: `${m.dmg.ap}%` }} />
                            <div className="bg-white" style={{ width: `${m.dmg.tr}%` }} />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {lcuStatus.champSelect.championName && (
              <div className="bg-black/40 border border-lol-gold/25 p-3.5 rounded-xl space-y-3">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    {lcuStatus.champSelect.championIcon && (
                      <img src={lcuStatus.champSelect.championIcon} alt={lcuStatus.champSelect.championName} className="w-10 h-10 rounded-full border-2 border-lol-gold" />
                    )}
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded bg-lol-gold text-black font-black text-xs">
                          {lcuStatus.champSelect.pageName}
                        </span>
                        <span className="text-xs font-bold text-emerald-400">
                          Yetenek: {lcuStatus.champSelect.skillOrder}
                        </span>
                      </div>
                      {lcuStatus.champSelect.enemyLaner?.championName && (
                        <div className="text-[11px] text-slate-300 mt-1 flex items-center gap-1.5">
                          <span className="text-val-red font-black">VS {lcuStatus.champSelect.enemyLaner.championName}</span>
                          {lcuStatus.champSelect.enemyLaner.roleTr && (
                            <span className="text-slate-500">({lcuStatus.champSelect.enemyLaner.roleTr})</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAnalyzeMatchup}
                      disabled={isMatchupAiLoading}
                      className="px-3 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 font-black text-xs transition cursor-pointer whitespace-nowrap disabled:opacity-50"
                    >
                      {isMatchupAiLoading ? 'Analiz...' : '🤖 Matchup Planı'}
                    </button>
                    <button
                      type="button"
                      onClick={handleManualApplyRunes}
                      disabled={scanning}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-lol-gold to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-black font-black text-xs transition cursor-pointer whitespace-nowrap"
                    >
                      Rün &amp; Build Aktar →
                    </button>
                  </div>
                </div>

                {/* Numbered Item Build Path */}
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-slate-400 font-bold mr-1">Build:</span>
                  {(lcuStatus.champSelect.items || []).map((item, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-lg bg-white/[0.06] border border-white/10 text-white font-semibold"
                    >
                      {i + 1}. {item}
                    </span>
                  ))}
                </div>

                {/* Matchup / Team Damage Tip & AI Output */}
                {(matchupAiTip || lcuStatus.champSelect.matchupTip) && (
                  <div className="text-[11px] text-slate-200 bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 leading-relaxed whitespace-pre-line">
                    <strong className="text-lol-gold">⚡ Taktik: </strong>
                    {matchupAiTip || lcuStatus.champSelect.matchupTip}
                  </div>
                )}

                {manualApplyMsg && <div className="text-[11px] font-bold text-emerald-400">✓ {manualApplyMsg}</div>}
              </div>
            )}
          </div>
        )}

        {/* LIVE IN-GAME 10-PLAYER LOL MATCH BOARD (When match is actively in progress!) */}
        {lcuStatus?.liveGame && (
          <div className="mt-3 pt-3 border-t border-white/10 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-black text-emerald-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>CANLI MAÇ ALGILANDI ({lcuStatus.liveGame.gameMode}) • Süre: {lcuStatus.liveGame.gameTime}</span>
              </span>
              <span className="text-[11px] text-slate-400">
                Bizim: %{lcuStatus.liveGame.myTeamDamage?.ad} AD / %{lcuStatus.liveGame.myTeamDamage?.ap} AP • Rakip: %{lcuStatus.liveGame.enemyTeamDamage?.ad} AD / %{lcuStatus.liveGame.enemyTeamDamage?.ap} AP
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {[
                { title: 'Bizim Takım (Canlı)', list: lcuStatus.liveGame.myTeam || [], accent: 'border-emerald-500/25', color: 'text-emerald-400' },
                { title: 'Karşı Takım (Canlı)', list: lcuStatus.liveGame.enemyTeam || [], accent: 'border-val-red/25', color: 'text-val-red' }
              ].map((side) => (
                <div key={side.title} className={`p-2.5 rounded-xl bg-black/40 border ${side.accent} space-y-1.5`}>
                  <div className={`text-[10px] font-black uppercase ${side.color}`}>{side.title}</div>
                  {side.list.map((p, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg ${
                        p.isMe ? 'bg-lol-gold/15 border border-lol-gold/40' : 'bg-white/[0.02]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {p.championIcon && <img src={p.championIcon} alt={p.championName} className="w-6 h-6 rounded-md" />}
                        <div className="min-w-0">
                          <div className="font-bold text-white truncate text-[11px]">{p.name}</div>
                          <div className="text-[9px] text-slate-400">{p.championName} • Lvl {p.level}</div>
                        </div>
                      </div>
                      <div className="text-right font-mono text-[11px]">
                        <span className="font-black text-white">{p.kills}/{p.deaths}/{p.assists}</span>
                        <span className="text-lol-gold ml-2">{p.cs} CS</span>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      {/* Search Header with Region Selector */}
      <div className="glass-card p-4 rounded-2xl border border-white/10 space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2">
          <div className="flex items-center gap-1.5 bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300">
            <Globe className="w-3.5 h-3.5 text-lol-gold" />
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="bg-transparent text-white font-bold focus:outline-none cursor-pointer"
            >
              <option value="tr1" className="bg-slate-900">TR1 (Türkiye)</option>
              <option value="euw1" className="bg-slate-900">EUW (Batı Avrupa)</option>
              <option value="na1" className="bg-slate-900">NA1 (Amerika)</option>
              <option value="kr" className="bg-slate-900">KR (Kore)</option>
            </select>
          </div>

          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Sihirdar ara (örn: Nick#TR1 veya Faker#T1)..."
              className="w-full bg-black/50 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-lol-gold transition"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-lol-gold to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-black font-extrabold text-sm rounded-xl transition shadow-[0_0_15px_rgba(200,170,110,0.4)] disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
            ) : (
              <Swords className="w-4 h-4" />
            )}
            <span>Sihirdarı İncele</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-slate-300">Örnek Sihirdarlar:</span>
            {quickSearches.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setSearchQuery(tag);
                  onSearch(tag, region);
                }}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/5 transition text-[11px] cursor-pointer"
              >
                {tag}
              </button>
            ))}
          </div>

          {playerData?.isRealLive ? (
            <span className="text-[11px] text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 rounded-full">
              {playerData.source === 'LCU_CLIENT' ? '● Canlı LoL İstemcisi (Anahtarsız)' : '● Canlı Riot LoL Verisi'}
            </span>
          ) : playerData ? (
            <span className="text-[11px] text-amber-300 font-bold bg-amber-500/10 border border-amber-500/25 px-2.5 py-0.5 rounded-full">
              {playerData.isShowcaseDemo ? '● Örnek Vitrin Profili (Demo)' : '● Canlı Riot API Bekleniyor'}
            </span>
          ) : (
            <span className="text-[11px] text-slate-400 bg-white/5 border border-white/10 px-2.5 py-0.5 rounded-full">
              Sihirdar Aramak İçin Riot ID Gir
            </span>
          )}
        </div>
      </div>

      {/* Honest Warning Banner when Riot LoL API key is missing/expired or player is showcase demo */}
      {!isLoading && playerData && !playerData.isRealLive && (
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-100">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-amber-300">
                {playerData.isShowcaseDemo ? 'Örnek Vitrin Verisi Gösteriliyor:' : 'Gerçek Riot LoL Verisi Alınamadı:'}
              </strong>{' '}
              <span>{playerData.errorMessage}</span>
            </div>
          </div>
          <a
            href="https://developer.riotgames.com/"
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-black font-black text-[11px] whitespace-nowrap text-center transition"
          >
            Riot API Key Al →
          </a>
        </div>
      )}

      {/* Empty Search Prompt before any summoner is searched */}
      {(!activeTab || activeTab === 'overview') && !isLoading && !playerData && (
        <div className="glass-card p-8 rounded-2xl border border-lol-gold/25 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-lol-gold/15 border border-lol-gold/30 flex items-center justify-center mx-auto text-lol-gold">
            <Swords className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-black text-white">League of Legends Sihirdar Sorgula</h2>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Yukarıdaki kutuya gerçek Riot ID&apos;ni (örn: <span className="font-mono text-lol-gold">Nick#TR1</span>) yazıp sunucu bölgesini seç, veya aşağıdaki örnek esporculardan birini incele.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {quickSearches.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setSearchQuery(tag);
                  onSearch(tag, region);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-lol-gold/15 hover:bg-lol-gold/25 border border-lol-gold/30 text-lol-gold font-bold text-xs transition cursor-pointer"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Shimmer Loading State */}
      {isLoading && (
        <div className="space-y-4 animate-fade-in">
          <div className="h-48 rounded-2xl skeleton-shimmer" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="h-64 rounded-2xl skeleton-shimmer" />
            <div className="lg:col-span-2 h-64 rounded-2xl skeleton-shimmer" />
          </div>
        </div>
      )}

      {/* OVERVIEW TAB */}
      {(!activeTab || activeTab === 'overview') && !isLoading && playerData && (
        <div className="space-y-6">
          {/* Summoner Hero Banner */}
          <div className="relative overflow-hidden rounded-2xl border border-lol-gold/25 bg-gradient-to-r from-[#0d1624] via-[#101e30] to-[#1a150b] p-6 shadow-2xl space-y-5">
            {/* Action Buttons Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadLolPng}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/50 hover:bg-lol-gold/20 border border-lol-gold/30 text-xs font-bold text-lol-gold transition cursor-pointer"
                >
                  {pngDone ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Download className="w-3.5 h-3.5" />}
                  <span>{pngDone ? 'PNG İndirildi!' : 'PNG Kart İndir'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSendLolDiscord}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5865F2]/25 hover:bg-[#5865F2] border border-[#5865F2]/50 text-xs font-bold text-white transition cursor-pointer"
                >
                  {discordSent ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{discordSent ? 'Discord\'a Atıldı!' : 'Discord\'a At'}</span>
                </button>
                {typeof window !== 'undefined' && window.electronAPI?.toggleOverlay && (
                  <button
                    type="button"
                    onClick={handleToggleLolOverlay}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition cursor-pointer ${
                      overlayOpen
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                        : 'bg-black/50 hover:bg-emerald-500/20 border-white/15 text-slate-200'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{overlayOpen ? 'Overlay Açık' : 'Mini Overlay'}</span>
                  </button>
                )}
              </div>
              <span className="text-[11px] font-bold text-slate-400">
                WINGMAN.GG • League of Legends
              </span>
            </div>

            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <img
                    src={playerData?.avatar || `https://ddragon.leagueoflegends.com/cdn/${DDRAGON}/img/profileicon/588.png`}
                    alt={playerData?.name || 'Sihirdar'}
                    className="w-20 h-20 rounded-2xl border-2 border-lol-gold shadow-[0_0_20px_rgba(200,170,110,0.35)] object-cover bg-slate-800"
                  />
                  <span className="absolute -bottom-2 -right-2 bg-slate-950 border border-lol-gold/40 text-[10px] font-black px-2 py-0.5 rounded-full text-lol-gold">
                    {playerData?.level || '—'}
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-2xl font-black text-white">{playerData?.name || 'Sihirdar'}</h2>
                    <span className="text-slate-400 text-sm font-semibold">#{playerData?.tag || 'TR1'}</span>
                    <span className="text-[10px] bg-lol-blue/20 text-lol-blue border border-lol-blue/30 px-2 py-0.5 rounded-md font-bold uppercase">
                      {playerData?.region || region.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Solo/Duo Sıralı • <strong className="text-emerald-400">{currentRank.wins}G</strong>{' '}
                    <strong className="text-val-red">{currentRank.losses}M</strong> (%{currentRank.winRate})
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-black/50 border border-lol-gold/35 px-5 py-3 rounded-2xl">
                <div className="w-12 h-12 rounded-xl bg-lol-gold/20 flex items-center justify-center text-lol-gold font-black text-xl border border-lol-gold/40">
                  {currentRank.tier ? currentRank.tier.charAt(0) : '?'}
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Lig Kademesi</div>
                  <div className="text-lg font-black text-lol-gold">{currentRank.tier || 'Unranked'}</div>
                  <div className="text-xs text-lol-blue font-bold">{currentRank.lp || 0} LP</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/10">
              <div className="bg-black/35 p-3 rounded-xl border border-white/5">
                <div className="text-slate-400 text-[11px] font-medium flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-lol-blue" />
                  <span>KDA Oranı</span>
                </div>
                <div className="text-xl font-black text-white mt-1">{stats.kda}</div>
              </div>
              <div className="bg-black/35 p-3 rounded-xl border border-white/5">
                <div className="text-slate-400 text-[11px] font-medium flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Minyon / Dk (CS)</span>
                </div>
                <div className="text-xl font-black text-emerald-400 mt-1">{stats.csPerMin}</div>
              </div>
              <div className="bg-black/35 p-3 rounded-xl border border-white/5">
                <div className="text-slate-400 text-[11px] font-medium flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-orange-400" />
                  <span>Skora Katkı (KP)</span>
                </div>
                <div className="text-xl font-black text-white mt-1">%{stats.killParticipation}</div>
              </div>
              <div className="bg-black/35 p-3 rounded-xl border border-white/5">
                <div className="text-slate-400 text-[11px] font-medium flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-yellow-400" />
                  <span>Ort. Hasar</span>
                </div>
                <div className="text-xl font-black text-white mt-1">{stats.avgDamage}</div>
              </div>
            </div>
          </div>

          {/* WINGMAN LOL SCORE (0-1000) & SMART COACHING CARD */}
          {coaching && (
            <div className="rounded-2xl bg-[#0d121c] border border-lol-gold/25 p-5 space-y-4 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-lol-gold" />
                  <h3 className="text-xl font-black text-white uppercase tracking-wider font-['Teko'] leading-none">
                    WINGMAN LOL SKORU & AKILLI PERFORMANS ANALİZİ
                  </h3>
                </div>
                <span className={`text-xs font-black px-2.5 py-0.5 rounded-lg border ${coaching.gradeInfo.bg} ${coaching.gradeInfo.color}`}>
                  {coaching.score}/1000 • Not: {coaching.gradeInfo.grade} ({coaching.gradeInfo.label})
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {coaching.tips.map((tip, i) => (
                  <div
                    key={i}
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
                      <div className="text-[11px] text-slate-300 mt-0.5">{tip.text}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Top Champions & Filterable Recent Matches */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="glass-card p-5 rounded-2xl border border-white/10">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <Flame className="w-4 h-4 text-lol-gold" />
                <span>En Çok Oynanan Şampiyonlar</span>
              </h3>
              <div className="space-y-2.5">
                {topChamps.map((champ) => (
                  <div
                    key={champ.name}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5 hover:border-lol-gold/30 transition"
                  >
                    <div className="flex items-center gap-3">
                      <img src={champ.icon} alt={champ.name} className="w-10 h-10 rounded-xl border border-white/10 object-cover" />
                      <div>
                        <div className="text-sm font-bold text-white">{champ.name}</div>
                        <div className="text-[10px] text-slate-400">{champ.games} Oyun</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-black text-lol-blue">%{champ.winRate} WR</div>
                      <div className="text-[10px] text-slate-400">{champ.kda} KDA</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2 glass-card p-5 rounded-2xl border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-lol-blue" />
                  <span>Son Dereceli Maçlar ({filteredMatches.length})</span>
                </h3>

                {/* Smart Match Filter Bar */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <div className="flex items-center bg-black/50 border border-white/10 rounded-lg p-0.5 font-bold">
                    {[
                      { id: 'all', label: 'Tümü' },
                      { id: 'win', label: 'Zafer' },
                      { id: 'loss', label: 'Bozgun' }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setMatchResultFilter(opt.id)}
                        className={`px-2 py-0.5 rounded text-[11px] transition cursor-pointer ${
                          matchResultFilter === opt.id ? 'bg-lol-gold text-black font-black' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <select
                    value={matchChampFilter}
                    onChange={(e) => setMatchChampFilter(e.target.value)}
                    className="bg-black/50 border border-white/10 rounded-lg px-2 py-1 text-[11px] text-white font-bold focus:outline-none cursor-pointer"
                  >
                    <option value="all" className="bg-slate-900">Tüm Şampiyonlar</option>
                    {uniqueChamps.map((c) => (
                      <option key={c} value={c} className="bg-slate-900">{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2.5">
                {filteredMatches.map((match) => {
                  const isWin = match.result === 'VICTORY';
                  return (
                    <div
                      key={match.id}
                      className={`p-3 rounded-xl border border-l-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition hover:bg-white/[0.04] ${
                        isWin
                          ? 'border-l-lol-blue bg-blue-500/[0.04] border-blue-500/20'
                          : 'border-l-val-red bg-red-500/[0.04] border-red-500/20'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <img src={match.championIcon} alt={match.champion} className="w-11 h-11 rounded-xl border border-white/10 object-cover" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-black ${isWin ? 'text-lol-blue' : 'text-red-400'}`}>
                              {isWin ? 'ZAFER' : 'BOZGUN'}
                            </span>
                            <span className="text-xs text-white font-bold">{match.champion}</span>
                            <span className="text-[10px] text-slate-400">• {match.time}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{match.date} • {match.mode || 'Ranked Solo'}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-5">
                        {Array.isArray(match.items) && typeof match.items[0] === 'number' && (
                          <div className="hidden md:flex items-center gap-1">
                            {match.items.slice(0, 6).map((itemId, idx) => (
                              <img
                                key={idx}
                                src={`https://ddragon.leagueoflegends.com/cdn/${DDRAGON}/img/item/${itemId}.png`}
                                alt=""
                                className="w-6 h-6 rounded border border-white/15 bg-black"
                              />
                            ))}
                          </div>
                        )}
                        <div className="text-right">
                          <div className="text-xs font-black text-white">{match.kda}</div>
                          <div className="text-[10px] text-slate-400">K/D/A</div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-bold text-lol-gold">{match.cs} CS</div>
                          <div className="text-[10px] text-slate-400">{match.csPerMin ? `${match.csPerMin}/dk` : 'Minyon'}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MATCH HISTORY TAB */}
      {activeTab === 'history' && !isLoading && (
        <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-4">
          <h3 className="text-base font-black text-white flex items-center gap-2">
            <History className="w-5 h-5 text-lol-blue" />
            <span>Detaylı LoL Maç Geçmişi</span>
          </h3>
          <div className="space-y-3">
            {allMatches.map((m) => (
              <div key={m.id} className="p-4 rounded-xl bg-white/[0.02] border border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img src={m.championIcon} alt={m.champion} className="w-12 h-12 rounded-xl border border-white/10" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-black ${m.result === 'VICTORY' ? 'text-lol-blue' : 'text-red-400'}`}>
                        {m.result === 'VICTORY' ? 'ZAFER' : 'BOZGUN'}
                      </span>
                      <span className="text-xs font-bold text-white">{m.champion}</span>
                      <span className="text-[10px] text-slate-400">({m.mode || 'Ranked Solo'})</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      {m.date} • {m.time}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-black text-white">{m.kda}</div>
                  <div className="text-xs text-lol-gold">{m.cs} CS {m.kp ? `• %${m.kp} KP` : ''}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LIVE LOL CLIENT RADAR (UNLOCKED FOR EVERYONE) */}
      {activeTab === 'live' && (
        <div className="glass-card p-6 rounded-2xl border border-lol-blue/30 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-lol-blue/15 border border-lol-blue/30 flex items-center justify-center">
                <Radar className={`w-5 h-5 text-lol-blue ${scanning ? 'animate-spin' : 'animate-pulse'}`} />
              </div>
              <div>
                <h3 className="text-lg font-black text-white">Canlı League of Legends İstemci Radarı</h3>
                <p className="text-xs text-slate-400">Riot Client bağlantısı üzerinden açık oyun durumunu kontrol eder</p>
              </div>
            </div>
            {typeof window !== 'undefined' && window.electronAPI?.scanRiotLive && (
              <button
                type="button"
                onClick={handleScanClient}
                disabled={scanning}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-lol-gold hover:bg-yellow-500 text-black font-black text-xs transition cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${scanning ? 'animate-spin' : ''}`} />
                <span>İstemciyi Tara</span>
              </button>
            )}
          </div>

          {lcuStatus ? (
            <div className="p-4 rounded-xl bg-black/40 border border-white/10 text-xs space-y-1.5">
              <div className="font-black text-white">
                Durum: {lcuStatus.running ? `Bağlı — ${lcuStatus.summonerName}#${lcuStatus.summonerTag} (${lcuStatus.phase})` : 'LoL İstemcisi Kapalı'}
              </div>
              <p className="text-slate-300">{lcuStatus.message}</p>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-black/40 border border-white/10 text-xs text-slate-300 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-lol-gold flex-shrink-0" />
              <span>Canlı yerel tarama için WINGMAN.GG Masaüstü (.exe) uygulamasını kullanın ve LoL istemcisini açın.</span>
            </div>
          )}
        </div>
      )}

      {/* ROLE-FILTERED CHAMPION TIER LIST */}
      {activeTab === 'tierlist' && (
        <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Flame className="w-5 h-5 text-lol-gold" />
              <span>Güncel Yama Şampiyon Tier List</span>
            </h3>
            <div className="flex flex-wrap items-center gap-1 bg-black/50 border border-white/10 rounded-lg p-0.5 text-xs font-bold">
              {['ALL', 'Top', 'Jungle', 'Mid', 'ADC', 'Support'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setTierRoleFilter(r)}
                  className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                    tierRoleFilter === r ? 'bg-lol-gold text-black font-black' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {r === 'ALL' ? 'Tümü' : r}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {TIER_LIST_DATA.filter((c) => tierRoleFilter === 'ALL' || c.role === tierRoleFilter).map((c, i) => (
              <div key={i} className="p-3 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between hover:border-lol-gold/40 transition">
                <div className="flex items-center gap-3">
                  <img src={c.icon} alt={c.name} className="w-10 h-10 rounded-xl border border-white/15 object-cover" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-lol-gold/20 text-lol-gold font-black">{c.tier}</span>
                      <span className="text-sm font-black text-white">{c.name}</span>
                    </div>
                    <div className="text-[10px] text-slate-400">{c.roleLabel}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-black text-emerald-400">%{c.winRate} WR</div>
                  <div className="text-[10px] text-slate-400">%{c.banRate} Ban</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CLICKABLE CHALLENGER LEADERBOARD */}
      {activeTab === 'leaderboard' && (
        <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-4">
          <h3 className="text-base font-black text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-lol-gold" />
            <span>Challenger Lider Tablosu (Tıklayıp Profili Aç)</span>
          </h3>
          <div className="space-y-2">
            {[
              { rank: 1, name: 'Caps', tag: 'G2', region: 'euw1', lp: 1420, winRate: 64 },
              { rank: 2, name: 'Faker', tag: 'T1', region: 'kr', lp: 1140, winRate: 61 },
              { rank: 3, name: 'Chovy', tag: 'GEN', region: 'kr', lp: 1090, winRate: 62 },
              { rank: 4, name: 'BrokenBlade', tag: 'G2', region: 'euw1', lp: 980, winRate: 58 },
              { rank: 5, name: 'Closer', tag: 'BBL', region: 'tr1', lp: 910, winRate: 57 }
            ].map((p) => (
              <div
                key={p.rank}
                onClick={() => {
                  setSearchQuery(`${p.name}#${p.tag}`);
                  onSearch(`${p.name}#${p.tag}`, p.region);
                }}
                className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 hover:border-lol-gold/40 flex items-center justify-between transition cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <span className={`w-7 text-center font-black text-sm ${p.rank === 1 ? 'text-lol-gold' : p.rank === 2 ? 'text-slate-300' : 'text-amber-600'}`}>
                    #{p.rank}
                  </span>
                  <div>
                    <span className="text-sm font-bold text-white group-hover:text-lol-gold transition">{p.name}</span>
                    <span className="text-xs text-slate-400 font-mono"> #{p.tag}</span>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <span className="text-xs font-black text-lol-blue">{p.lp} LP</span>
                  <span className="text-xs font-bold text-emerald-400">%{p.winRate} WR</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI COACH TAB */}
      {activeTab === 'aicoach' && (
        <AiCoachView
          activeGame="lol"
          playerData={playerData}
          isPro={isPro}
          onOpenUpgrade={onOpenUpgrade}
        />
      )}
    </div>
  );
}
