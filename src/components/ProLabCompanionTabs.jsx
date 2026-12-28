import React, { useState, useEffect, useMemo } from 'react';
import {
  Timer,
  Volume2,
  VolumeX,
  Plus,
  RotateCcw,
  Target,
  Download,
  Users,
  Film,
  Trash2,
  Crown,
  Lock,
  ExternalLink
} from 'lucide-react';
import {
  VOICE_IGL_MODES,
  speakTimerAlert,
  buildVoiceAlertText,
  RANK_LADDER,
  calculateRankGoal,
  downloadRankGoalPng,
  downloadLfgCardPng,
  loadVodNotes,
  saveVodNotes
} from '../services/companionToolsService';

const DEFAULT_TIMERS = [
  { id: 'spike', game: 'VAL', label: 'Valorant Spike', duration: 45, color: '#E63946', emoji: '💣' },
  { id: 'dragon', game: 'LoL', label: 'Ejder (Dragon)', duration: 300, color: '#F59E0B', emoji: '🐉' },
  { id: 'baron', game: 'LoL', label: 'Baron Nashor', duration: 360, color: '#A855F7', emoji: '👾' },
  { id: 'flash_mid', game: 'LoL', label: 'Rakip Mid Flash', duration: 300, color: '#FACC15', emoji: '⚡' },
  { id: 'flash_adc', game: 'LoL', label: 'Rakip ADC Flash', duration: 300, color: '#38BDF8', emoji: '⚡' }
];

export default function ProLabCompanionTabs({ activeTool, isPro, isAnnualPro, onOpenPremium }) {
  // ---- 1. LIVE 2ND-SCREEN TIMERS STATE ----
  const [timers, setTimers] = useState(() =>
    DEFAULT_TIMERS.map((t) => ({ ...t, remaining: t.duration, running: false }))
  );
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voiceMode, setVoiceMode] = useState('standard');
  const [customTimerName, setCustomTimerName] = useState('');
  const [customTimerSec, setCustomTimerSec] = useState(180);

  // ---- 2. RANK GOAL CALCULATOR STATE ----
  const [goalGame, setGoalGame] = useState('VALORANT');
  const [goalPlayer, setGoalPlayer] = useState('Wingman#TR1');
  const [curRankIdx, setCurRankIdx] = useState(13); // Platin 2
  const [tgtRankIdx, setTgtRankIdx] = useState(16); // Elmas 2
  const [curPts, setCurPts] = useState(45);
  const [winGain, setWinGain] = useState(22);
  const [lossPen, setLossPen] = useState(17);
  const [winRate, setWinRate] = useState(56);
  const [gamesDay, setGamesDay] = useState(3);
  const goalCalc = useMemo(
    () =>
      calculateRankGoal({
        currentRankIdx: curRankIdx,
        targetRankIdx: tgtRankIdx,
        currentPoints: curPts,
        winGain,
        lossPenalty: lossPen,
        winRatePct: winRate,
        gamesPerDay: gamesDay
      }),
    [curRankIdx, tgtRankIdx, curPts, winGain, lossPen, winRate, gamesDay]
  );

  // ---- 3. DUO / LFG CARD STATE ----
  const [lfg, setLfg] = useState({
    riotId: 'Wingman#TR1',
    discord: 'wingman_gg',
    game: 'VALORANT',
    mode: 'duo',
    rank: 'Elmas 2',
    role: 'Controller / Initiator',
    mains: 'Omen, Clove, Sova',
    hours: '20:00 – 01:00 (Her Gün)',
    mic: 'Mikrofon Var (Discord)',
    note: 'Tiltsiz, iletişimli, rank kasmak isteyen duo arıyorum.',
    proTheme: 'standard'
  });

  // ---- 4. VOD & CLIP NOTES STATE ----
  const [vodNotes, setVodNotes] = useState(() => loadVodNotes());
  const [vodTitle, setVodTitle] = useState('');
  const [vodTime, setVodTime] = useState('03:15');
  const [vodCat, setVodCat] = useState('Hata');
  const [vodText, setVodText] = useState('');
  const [vodUrl, setVodUrl] = useState('');
  const [vodFilter, setVodFilter] = useState('Hepsi');
  const [vodErr, setVodErr] = useState('');

  // Timer tick engine with Standard (Monthly VIP+) & Advanced (Annual Pro) Voice IGL Alerts
  useEffect(() => {
    const interval = setInterval(() => {
      setTimers((prev) =>
        prev.map((t) => {
          if (!t.running) return t;
          const nextRem = Math.max(0, t.remaining - 1);
          if (voiceEnabled) {
            const isAdv = isAnnualPro && voiceMode !== 'standard';
            const shouldSpeak = isAdv
              ? nextRem === 60 || nextRem === 30 || nextRem === 10 || nextRem === 3 || nextRem === 2 || nextRem === 1 || nextRem === 0
              : nextRem === 30 || nextRem === 10 || nextRem === 0;
            if (shouldSpeak) {
              speakTimerAlert(buildVoiceAlertText(t.label, nextRem, isAdv ? voiceMode : 'standard'), isAdv ? voiceMode : 'standard');
            }
          }
          return { ...t, remaining: nextRem, running: nextRem > 0 };
        })
      );
    }, 1000);
    return () => clearInterval(interval);
  }, [voiceEnabled, voiceMode, isAnnualPro]);

  const fmtTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // =========================================================================
  // 1. 2. EKRAN / MOBİL CANLI ZAMANLAYICI PANOSU
  // =========================================================================
  if (activeTool === 'timers') {
    const handleAddCustomTimer = (e) => {
      e.preventDefault();
      if (!isAnnualPro) {
        if (onOpenPremium) onOpenPremium();
        return;
      }
      if (!customTimerName.trim()) return;
      const dur = Math.max(10, Math.min(1800, Number(customTimerSec) || 180));
      setTimers((prev) => [
        ...prev,
        {
          id: `custom-${Date.now()}`,
          game: 'ÖZEL',
          label: customTimerName.trim(),
          duration: dur,
          remaining: dur,
          running: false,
          color: '#22D3EE',
          emoji: '⏱️'
        }
      ]);
      setCustomTimerName('');
    };

    return (
      <div className="space-y-5">
        {/* Voice IGL Control Header */}
        <div className="p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
                <Timer className="w-4 h-4 text-[#F04D59]" />
                <span>2. Ekran / Mobil Canlı Zamanlayıcı Panosu (Spike + LoL Objektif)</span>
              </h2>
              <p className="text-xs text-slate-400">
                Aylık VIP’te standart Türkçe sesli geri sayım (30sn / 10sn); Yıllık Pro’da 3 farklı sesli IGL kişiliği, 60sn/3-2-1 çoklu uyarılar ve özel sayaç ekleme!
              </p>
            </div>

            <button
              type="button"
              onClick={() => setVoiceEnabled((v) => !v)}
              className={`px-3.5 py-2 rounded-lg text-xs font-black flex items-center gap-1.5 border cursor-pointer ${
                voiceEnabled
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-[#090B0E] border-white/10 text-slate-400'
              }`}
            >
              {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{voiceEnabled ? 'Sesli Uyarı: AÇIK' : 'Sesli Uyarı: KAPALI'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {Object.entries(VOICE_IGL_MODES).map(([id, cfg]) => {
              const locked = id !== 'standard' && !isAnnualPro;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    if (locked) {
                      if (onOpenPremium) onOpenPremium();
                      return;
                    }
                    setVoiceMode(id);
                    speakTimerAlert(buildVoiceAlertText('Ejder', 30, id), id);
                  }}
                  className={`px-3 py-2 rounded-lg text-[11px] font-bold border text-left flex items-center justify-between gap-1 cursor-pointer ${
                    voiceMode === id
                      ? 'bg-[#E5A93C]/20 border-[#E5A93C] text-white'
                      : 'bg-[#090B0E] border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <span className="truncate">{cfg.label}</span>
                  {locked && <Lock className="w-3 h-3 text-[#E5A93C] flex-shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Timers Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {timers.map((t) => {
            const pct = Math.round((t.remaining / Math.max(1, t.duration)) * 100);
            const isSpikeDanger = t.id === 'spike' && t.running && t.remaining <= 7;
            const isSpikeHalf = t.id === 'spike' && t.running && t.remaining <= 4;

            return (
              <div
                key={t.id}
                className={`p-4 rounded-xl border transition space-y-3 ${
                  isSpikeDanger
                    ? 'bg-rose-950/60 border-rose-500 shadow-[0_0_25px_rgba(239,68,68,0.45)]'
                    : t.running
                    ? 'bg-[#1C212B] border-white/30'
                    : 'bg-[#151921] border-white/[0.08]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{t.emoji}</span>
                    <div>
                      <div className="text-xs font-black text-white">{t.label}</div>
                      <div className="text-[10px] text-slate-400 font-bold">{t.game}</div>
                    </div>
                  </div>
                  <div className="text-2xl font-mono font-black" style={{ color: isSpikeDanger ? '#F04D59' : t.color }}>
                    {fmtTime(t.remaining)}
                  </div>
                </div>

                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: isSpikeDanger ? '#EF4444' : t.color }}
                  />
                </div>

                {t.id === 'spike' && (
                  <div className="text-[10px] font-bold text-slate-300">
                    {isSpikeHalf
                      ? '🚨 3.5sn ALTI — SADECE YARIM ÇÖZME YETİŞİR!'
                      : isSpikeDanger
                      ? '⚠️ 7sn ALTI — TAM ÇÖZME YETİŞMEZ!'
                      : '💣 45sn Spike • 7sn Tam / 3.5sn Yarım Çözme Eşiği'}
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setTimers((prev) =>
                        prev.map((x) =>
                          x.id === t.id
                            ? { ...x, remaining: x.remaining === 0 ? x.duration : x.remaining, running: !x.running }
                            : x
                        )
                      )
                    }
                    className={`flex-1 py-2 rounded-lg text-xs font-black cursor-pointer ${
                      t.running ? 'bg-amber-500 text-black' : 'bg-[#E63946] hover:bg-[#CF2E3B] text-white'
                    }`}
                  >
                    {t.running ? 'Duraklat' : 'Başlat'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setTimers((prev) =>
                        prev.map((x) => (x.id === t.id ? { ...x, remaining: x.duration, running: false } : x))
                      )
                    }
                    className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 cursor-pointer"
                    title="Sıfırla"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Annual Pro: Custom Timer Creator */}
        <form onSubmit={handleAddCustomTimer} className="p-4 rounded-xl bg-[#151921] border border-[#E5A93C]/30 flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-black text-[#E5A93C] flex items-center gap-1">
            <Crown className="w-3.5 h-3.5" />
            <span>Özel Sayaç Ekle (Yıllık Pro):</span>
          </span>
          <input
            value={customTimerName}
            onChange={(e) => setCustomTimerName(e.target.value)}
            placeholder="Örn: Rakip Top Teleport"
            className="flex-1 min-w-[160px] px-3 py-1.5 rounded bg-[#090B0E] border border-white/10 text-xs text-white"
          />
          <input
            type="number"
            min="10"
            max="1800"
            value={customTimerSec}
            onChange={(e) => setCustomTimerSec(e.target.value)}
            className="w-24 px-2.5 py-1.5 rounded bg-[#090B0E] border border-white/10 text-xs font-mono text-white"
            title="Saniye"
          />
          <button type="submit" className="px-4 py-1.5 rounded-lg bg-[#E5A93C] hover:bg-[#d4972a] text-black text-xs font-black flex items-center gap-1 cursor-pointer">
            <Plus className="w-3.5 h-3.5" />
            <span>Sayaç Ekle</span>
          </button>
        </form>
      </div>
    );
  }

  // =========================================================================
  // 2. RANK HEDEF & KAÇ MAÇ KALDI? HESAPLAYICISI
  // =========================================================================
  if (activeTool === 'rankgoal') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
          <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-400" />
            <span>Rank Hedef &amp; Kaç Maç Kaldı? Hesaplayıcısı</span>
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <input value={goalPlayer} onChange={(e) => setGoalPlayer(e.target.value)} placeholder="Oyuncu Adı" className="px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
            <select value={goalGame} onChange={(e) => setGoalGame(e.target.value)} className="px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white">
              <option value="VALORANT">VALORANT (RR)</option>
              <option value="LEAGUE OF LEGENDS">League of Legends (LP)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1">Mevcut Rankın</label>
              <select value={curRankIdx} onChange={(e) => setCurRankIdx(Number(e.target.value))} className="w-full px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white">
                {RANK_LADDER.map((r, i) => (
                  <option key={r} value={i}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1">Hedef Rankın</label>
              <select value={tgtRankIdx} onChange={(e) => setTgtRankIdx(Number(e.target.value))} className="w-full px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white">
                {RANK_LADDER.map((r, i) => (
                  <option key={r} value={i}>{r}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1">Mevcut RR/LP</label>
              <input type="number" min="0" max="99" value={curPts} onChange={(e) => setCurPts(e.target.value)} className="w-full px-2.5 py-1.5 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1">Win +RR/LP</label>
              <input type="number" min="10" max="45" value={winGain} onChange={(e) => setWinGain(e.target.value)} className="w-full px-2.5 py-1.5 rounded bg-[#090B0E] border border-white/10 text-xs text-emerald-400" />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1">Loss -RR/LP</label>
              <input type="number" min="8" max="40" value={lossPen} onChange={(e) => setLossPen(e.target.value)} className="w-full px-2.5 py-1.5 rounded bg-[#090B0E] border border-white/10 text-xs text-rose-400" />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1">Günlük Maç</label>
              <input type="number" min="1" max="20" value={gamesDay} onChange={(e) => setGamesDay(e.target.value)} className="w-full px-2.5 py-1.5 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300 font-bold">Ortalama Kazanma Oranın (Win Rate)</span>
              <span className="font-mono font-black text-emerald-400">%{winRate}</span>
            </div>
            <input type="range" min="48" max="80" value={winRate} onChange={(e) => setWinRate(Number(e.target.value))} className="w-full accent-emerald-400" />
          </div>
        </div>

        <div className="lg:col-span-6 p-6 rounded-xl bg-gradient-to-br from-emerald-500/10 via-[#151921] to-[#0d121c] border border-emerald-500/35 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="text-xs font-black uppercase tracking-wider text-emerald-400">
              {RANK_LADDER[curRankIdx]} ➔ {RANK_LADDER[tgtRankIdx]}
            </div>

            {goalCalc.reached ? (
              <div className="text-2xl font-black text-white">🎉 Hedef ranka zaten ulaşmışsın! Daha yüksek bir hedef seç.</div>
            ) : (
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-4 rounded-xl bg-[#090B0E] border border-white/10">
                  <div className="text-[10px] text-slate-400 font-bold">GEREKEN RR/LP</div>
                  <div className="text-2xl font-black font-mono text-white mt-1">{goalCalc.pointsNeeded}</div>
                </div>
                <div className="p-4 rounded-xl bg-[#090B0E] border border-emerald-500/30">
                  <div className="text-[10px] text-slate-400 font-bold">TAHMİNİ MAÇ</div>
                  <div className="text-2xl font-black font-mono text-emerald-400 mt-1">~{goalCalc.estTotalGames}</div>
                </div>
                <div className="p-4 rounded-xl bg-[#090B0E] border border-[#E5A93C]/30">
                  <div className="text-[10px] text-slate-400 font-bold">TAHMİNİ SÜRE</div>
                  <div className="text-2xl font-black font-mono text-[#E5A93C] mt-1">{goalCalc.estDays} Gün</div>
                </div>
              </div>
            )}

            {!goalCalc.reached && (
              <p className="text-xs text-slate-300 bg-[#090B0E]/80 p-3.5 rounded-lg border border-white/10">
                ⚡ Hiç kaybetmeden art arda <strong>{goalCalc.netWinsNeeded} galibiyet</strong> alırsan direkt çıkarsın. %{winRate} kazanma oranı ve günde {gamesDay} maç ile ortalama <strong>{goalCalc.estDays} günde</strong> {RANK_LADDER[tgtRankIdx]} olabilirsin!
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              downloadRankGoalPng({
                playerName: goalPlayer,
                game: goalGame,
                currentRank: RANK_LADDER[curRankIdx],
                targetRank: RANK_LADDER[tgtRankIdx],
                estTotalGames: goalCalc.estTotalGames,
                estDays: goalCalc.estDays
              })
            }
            className="w-full py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Rank Hedef / Kutlama Kartını İndir (PNG)</span>
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. DUO / TAKIM ARIYORUM (LFG) KARTI PNG OLUŞTURUCU
  // =========================================================================
  if (activeTool === 'lfg') {
    const themeLocked = lfg.proTheme !== 'standard' && !isAnnualPro;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-3.5">
          <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
            <Users className="w-4 h-4 text-cyan-400" />
            <span>Discord #duo-arama İçin Özel Duo / Takım Kartı</span>
          </h2>

          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'duo', label: '🤝 Duo Arıyorum' },
              { id: 'team', label: '⚔️ 5 Kişilik Takım İlanı' }
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setLfg({ ...lfg, mode: m.id })}
                className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                  lfg.mode === m.id ? 'bg-[#E63946] border-[#E63946] text-white' : 'bg-[#090B0E] border-white/10 text-slate-400'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <input value={lfg.riotId} onChange={(e) => setLfg({ ...lfg, riotId: e.target.value })} placeholder="Riot ID" className="px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
            <input value={lfg.discord} onChange={(e) => setLfg({ ...lfg, discord: e.target.value })} placeholder="Discord Kullanıcı Adı" className="px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
            <input value={lfg.rank} onChange={(e) => setLfg({ ...lfg, rank: e.target.value })} placeholder="Rank" className="px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
            <input value={lfg.role} onChange={(e) => setLfg({ ...lfg, role: e.target.value })} placeholder="Rol (ör. Sentinel / Mid)" className="px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
            <input value={lfg.mains} onChange={(e) => setLfg({ ...lfg, mains: e.target.value })} placeholder="Main Ajan / Şampiyonlar" className="px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
            <input value={lfg.hours} onChange={(e) => setLfg({ ...lfg, hours: e.target.value })} placeholder="Aktif Saatler" className="px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
          </div>

          <input value={lfg.note} onChange={(e) => setLfg({ ...lfg, note: e.target.value })} placeholder="Kısa Not (ör. Tiltsiz rank kasmak isteyenler)" className="w-full px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'standard', label: '🔥 Standart' },
              { id: 'gold', label: '👑 Altın Pro' },
              { id: 'neon', label: '⚡ Neon Pro' }
            ].map((th) => (
              <button
                key={th.id}
                type="button"
                onClick={() => setLfg({ ...lfg, proTheme: th.id })}
                className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                  lfg.proTheme === th.id ? 'bg-[#1C212B] border-white/40 text-white' : 'bg-[#090B0E] border-white/10 text-slate-400'
                }`}
              >
                {th.label}
              </button>
            ))}
          </div>

          {themeLocked ? (
            <button type="button" onClick={onOpenPremium} className="w-full py-3 rounded-lg bg-[#E5A93C] text-black text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer">
              <Crown className="w-4 h-4" />
              <span>Özel Altın/Neon Duo Temasını Yıllık Pro ile Aç</span>
            </button>
          ) : (
            <button type="button" onClick={() => downloadLfgCardPng(lfg)} className="w-full py-3 rounded-lg bg-[#E63946] hover:bg-[#CF2E3B] text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer">
              <Download className="w-4 h-4" />
              <span>HD Duo / Takım İlanı Kartını İndir (PNG)</span>
            </button>
          )}
        </div>

        <div className="lg:col-span-6 flex items-center justify-center">
          <div className="w-full max-w-md p-6 rounded-2xl bg-gradient-to-br from-[#170b10] to-[#090b0e] border-2 border-[#E63946]/70 shadow-2xl space-y-4">
            <span className="text-[10px] font-black px-2.5 py-1 rounded bg-[#E63946]/20 text-[#F04D59] uppercase">
              {lfg.game} • {lfg.mode === 'team' ? '5 KİŞİLİK TAKIM İLANI' : 'DUO ARIYORUM'}
            </span>
            <div>
              <div className="text-2xl font-black text-white">{lfg.riotId}</div>
              <div className="text-xs font-bold text-[#E5A93C] mt-0.5">{lfg.rank} • {lfg.role}</div>
            </div>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded bg-white/[0.04] border border-white/10"><strong className="text-slate-400">Mainler:</strong> <span className="text-white">{lfg.mains}</span></div>
              <div className="p-2.5 rounded bg-white/[0.04] border border-white/10"><strong className="text-slate-400">Saatler:</strong> <span className="text-white">{lfg.hours}</span></div>
              <div className="p-2.5 rounded bg-white/[0.04] border border-white/10"><strong className="text-slate-400">Discord:</strong> <span className="text-cyan-300 font-mono">{lfg.discord}</span></div>
              <div className="p-2.5 rounded bg-white/[0.04] border border-white/10 text-slate-200 italic">&ldquo;{lfg.note}&rdquo;</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 4. VOD & KLİP HATA DEFTERİ (ZAMAN DAMGALI MAÇ İNCELEME)
  // =========================================================================
  if (activeTool === 'vod') {
    const vodLimit = isAnnualPro ? Infinity : isPro ? 10 : 3;

    const handleAddVod = (e) => {
      e.preventDefault();
      setVodErr('');
      if (!vodTitle.trim() || !vodText.trim()) return;
      if (vodNotes.length >= vodLimit) {
        setVodErr(`Mevcut paketinde en fazla ${vodLimit} VOD notu kaydedebilirsin. Yıllık Pro ile SINIRSIZ arşiv aç!`);
        return;
      }
      const next = [
        {
          id: `vod-${Date.now()}`,
          title: vodTitle.trim(),
          timestamp: vodTime.trim() || '00:00',
          category: vodCat,
          note: vodText.trim(),
          url: vodUrl.trim()
        },
        ...vodNotes
      ];
      setVodNotes(next);
      saveVodNotes(next);
      setVodTitle('');
      setVodText('');
      setVodUrl('');
    };

    const handleExportVod = () => {
      const txt = vodNotes
        .map((n) => `[${n.timestamp}] (${n.category}) ${n.title}\nNot: ${n.note}${n.url ? `\nLink: ${n.url}` : ''}`)
        .join('\n\n---\n\n');
      const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.download = 'wingman-vod-raporu.txt';
      a.href = URL.createObjectURL(blob);
      a.click();
    };

    const filtered = vodFilter === 'Hepsi' ? vodNotes : vodNotes.filter((n) => n.category === vodFilter);

    return (
      <div className="space-y-5">
        <form onSubmit={handleAddVod} className="p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
                <Film className="w-4 h-4 text-[#E5A93C]" />
                <span>VOD &amp; Klip Hata Defteri ({vodNotes.length} / {vodLimit === Infinity ? 'Sınırsız' : vodLimit})</span>
              </h2>
              <p className="text-xs text-slate-400">Maç tekrarlarını zaman damgasıyla not al, hatalarını tek tek kapat!</p>
            </div>
            <button
              type="button"
              onClick={handleExportVod}
              className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Raporu Dışa Aktar (.txt)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input value={vodTitle} onChange={(e) => setVodTitle(e.target.value)} placeholder="Maç / Klip Başlığı (ör. Haven Ranked)" className="sm:col-span-2 px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
            <input value={vodTime} onChange={(e) => setVodTime(e.target.value)} placeholder="Zaman (ör. 04:22)" className="px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs font-mono text-cyan-300" />
            <select value={vodCat} onChange={(e) => setVodCat(e.target.value)} className="px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white">
              <option value="Hata">❌ Hata</option>
              <option value="Clutch">🔥 Clutch</option>
              <option value="Lineup">🎯 Lineup</option>
              <option value="Pozisyon">🛡️ Pozisyon</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input value={vodText} onChange={(e) => setVodText(e.target.value)} placeholder="Ne oldu? Bir dahaki sefere ne yapmalısın?" className="sm:col-span-2 px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
            <input value={vodUrl} onChange={(e) => setVodUrl(e.target.value)} placeholder="Klip Linki (YouTube/Medal - Opsiyonel)" className="px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
            <button type="submit" className="px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#CF2E3B] text-white text-xs font-black flex items-center justify-center gap-1 cursor-pointer">
              <Plus className="w-3.5 h-3.5" />
              <span>Not Ekle</span>
            </button>
          </div>

          {vodErr && (
            <div className="p-2.5 rounded bg-[#E5A93C]/15 border border-[#E5A93C]/40 text-amber-200 text-xs font-bold flex items-center justify-between">
              <span>{vodErr}</span>
              <button type="button" onClick={onOpenPremium} className="px-3 py-1 rounded bg-[#E5A93C] text-black text-[11px] font-black cursor-pointer">Yükselt</button>
            </div>
          )}
        </form>

        <div className="flex flex-wrap gap-1.5">
          {['Hepsi', 'Hata', 'Clutch', 'Lineup', 'Pozisyon'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setVodFilter(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                vodFilter === cat ? 'bg-[#1C212B] border-white/35 text-white' : 'bg-[#151921] border-white/10 text-slate-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-2.5">
          {filtered.map((n) => (
            <div key={n.id} className="p-4 rounded-xl bg-[#151921] border border-white/[0.08] flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 font-mono text-[11px] font-black">{n.timestamp}</span>
                  <span className="px-2 py-0.5 rounded bg-white/10 text-slate-200 text-[10px] font-bold">{n.category}</span>
                  <span className="text-xs font-black text-white">{n.title}</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{n.note}</p>
                {n.url && (
                  <a href={n.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:underline">
                    <ExternalLink className="w-3 h-3" />
                    <span>Klibi Aç</span>
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = vodNotes.filter((x) => x.id !== n.id);
                  setVodNotes(next);
                  saveVodNotes(next);
                }}
                className="p-1.5 rounded text-slate-500 hover:text-rose-400 hover:bg-white/5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
