import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Crosshair,
  Zap,
  Download,
  Copy,
  Check,
  Flame,
  Swords,
  Sparkles,
  RotateCcw
} from 'lucide-react';
import {
  loadAimRecords,
  saveAimRecords,
  getReflexRankLabel,
  compareTwoPlayers,
  downloadVsCardPng,
  VALORANT_SKIN_CATALOG,
  VP_TO_TRY_RATE,
  DAILY_QUEST_LIST,
  loadDailyStreakState,
  completeDailyQuest
} from '../services/arenaService';

export default function ProLabArenaTabs({ activeTool }) {
  // ---- 1. AIM & REFLEX STATE ----
  const [aimMode, setAimMode] = useState('reflex'); // 'reflex' | 'grid'
  const [records, setRecords] = useState(() => loadAimRecords());

  // Reflex test
  const [reflexPhase, setReflexPhase] = useState('idle'); // idle | waiting | ready | early | done
  const [reflexMs, setReflexMs] = useState(null);
  const reflexStartRef = useRef(0);
  const reflexTimerRef = useRef(null);

  // 30s Gridshot
  const [gridRunning, setGridRunning] = useState(false);
  const [gridTimeLeft, setGridTimeLeft] = useState(30);
  const [gridHits, setGridHits] = useState(0);
  const [gridClicks, setGridClicks] = useState(0);
  const [activeCells, setActiveCells] = useState([2, 7, 13]);

  // ---- 2. 1v1 FRIEND VS STATE ----
  const [p1, setP1] = useState({ name: 'Sen#TR1', rank: 'Elmas 2', kd: 1.28, hs: 27, wr: 58, adr: 162 });
  const [p2, setP2] = useState({ name: 'Arkadaşın#TR1', rank: 'Platin 3', kd: 1.09, hs: 21, wr: 52, adr: 144 });
  const vsResult = useMemo(() => compareTwoPlayers(p1, p2), [p1, p2]);

  // ---- 3. SKIN LOADOUT BUILDER STATE ----
  const [loadout, setLoadout] = useState({
    Vandal: VALORANT_SKIN_CATALOG.Vandal[0],
    Phantom: VALORANT_SKIN_CATALOG.Phantom[0],
    Operator: VALORANT_SKIN_CATALOG.Operator[0],
    Sheriff: VALORANT_SKIN_CATALOG.Sheriff[0],
    Bıçak: VALORANT_SKIN_CATALOG.Bıçak[0]
  });
  const [copiedLoadout, setCopiedLoadout] = useState(false);

  // ---- 4. DAILY QUESTS & STREAK STATE ----
  const [dailyState, setDailyState] = useState(() => loadDailyStreakState());

  useEffect(() => {
    return () => {
      if (reflexTimerRef.current) clearTimeout(reflexTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!gridRunning) return;
    if (gridTimeLeft <= 0) {
      setGridRunning(false);
      const acc = gridClicks > 0 ? Math.round((gridHits / gridClicks) * 100) : 0;
      setRecords(saveAimRecords({ gridScore: gridHits, gridAcc: acc }));
      setDailyState(completeDailyQuest('q_reflex'));
      return;
    }
    const t = setInterval(() => setGridTimeLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [gridRunning, gridTimeLeft, gridHits, gridClicks]);

  const startReflex = () => {
    if (reflexTimerRef.current) clearTimeout(reflexTimerRef.current);
    setReflexMs(null);
    setReflexPhase('waiting');
    const delay = 1400 + Math.floor(Math.random() * 2200);
    reflexTimerRef.current = setTimeout(() => {
      reflexStartRef.current = performance.now();
      setReflexPhase('ready');
    }, delay);
  };

  const handleReflexClick = () => {
    if (reflexPhase === 'idle' || reflexPhase === 'done' || reflexPhase === 'early') {
      startReflex();
      return;
    }
    if (reflexPhase === 'waiting') {
      if (reflexTimerRef.current) clearTimeout(reflexTimerRef.current);
      setReflexPhase('early');
      return;
    }
    if (reflexPhase === 'ready') {
      const ms = Math.round(performance.now() - reflexStartRef.current);
      setReflexMs(ms);
      setReflexPhase('done');
      setRecords(saveAimRecords({ reactionMs: ms }));
      setDailyState(completeDailyQuest('q_reflex'));
    }
  };

  const startGridshot = () => {
    setGridHits(0);
    setGridClicks(0);
    setGridTimeLeft(30);
    setActiveCells([1, 6, 14]);
    setGridRunning(true);
  };

  const handleGridCellClick = (idx) => {
    if (!gridRunning) return;
    setGridClicks((c) => c + 1);
    if (activeCells.includes(idx)) {
      setGridHits((h) => h + 1);
      const remaining = activeCells.filter((x) => x !== idx);
      let nextIdx = Math.floor(Math.random() * 16);
      while (remaining.includes(nextIdx) || nextIdx === idx) {
        nextIdx = Math.floor(Math.random() * 16);
      }
      setActiveCells([...remaining, nextIdx]);
    }
  };

  // =========================================================================
  // TAB: AIM & REFLEKS ARENASI
  // =========================================================================
  if (activeTool === 'aim') {
    const gridAcc = gridClicks > 0 ? Math.round((gridHits / gridClicks) * 100) : 100;

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setAimMode('reflex')}
              className={`px-4 py-2 rounded-lg text-xs font-black border cursor-pointer ${
                aimMode === 'reflex' ? 'bg-[#E63946] border-[#E63946] text-white' : 'bg-[#151921] border-white/10 text-slate-300'
              }`}
            >
              ⚡ Refleks Hızı (ms)
            </button>
            <button
              type="button"
              onClick={() => setAimMode('grid')}
              className={`px-4 py-2 rounded-lg text-xs font-black border cursor-pointer ${
                aimMode === 'grid' ? 'bg-[#E63946] border-[#E63946] text-white' : 'bg-[#151921] border-white/10 text-slate-300'
              }`}
            >
              🎯 30sn Gridshot Aim Testi
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <div className="px-3 py-1.5 rounded-lg bg-[#151921] border border-white/10">
              En İyi Refleks: <strong className="text-cyan-400 font-mono">{records.bestReactionMs ? `${records.bestReactionMs} ms` : '—'}</strong>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-[#151921] border border-white/10">
              Gridshot Rekor: <strong className="text-[#E5A93C] font-mono">{records.bestGridScore} vuruş</strong>
            </div>
          </div>
        </div>

        {aimMode === 'reflex' ? (
          <div
            onClick={handleReflexClick}
            className={`h-72 rounded-2xl border-2 flex flex-col items-center justify-center text-center p-6 cursor-pointer select-none transition-colors ${
              reflexPhase === 'waiting'
                ? 'bg-rose-950/80 border-rose-500'
                : reflexPhase === 'ready'
                ? 'bg-emerald-600 border-emerald-300'
                : 'bg-[#151921] border-white/15 hover:border-white/30'
            }`}
          >
            {reflexPhase === 'idle' && (
              <>
                <Zap className="w-10 h-10 text-[#E5A93C] mb-2" />
                <div className="text-xl font-black text-white">Refleks Testini Başlatmak İçin Tıkla</div>
                <p className="text-xs text-slate-400 mt-1">Ekran YEŞİL olduğu an olabildiğince hızlı tıkla!</p>
              </>
            )}
            {reflexPhase === 'waiting' && (
              <>
                <div className="text-2xl font-black text-rose-200">BEKLE...</div>
                <p className="text-xs text-rose-300 mt-1">Yeşil olunca tıkla, erken basma!</p>
              </>
            )}
            {reflexPhase === 'ready' && (
              <div className="text-4xl font-black text-white tracking-wider">ŞİMDİ TIKLA!</div>
            )}
            {reflexPhase === 'early' && (
              <>
                <div className="text-2xl font-black text-amber-400">⚠️ Çok Erken Bastın!</div>
                <p className="text-xs text-slate-300 mt-1">Tekrar denemek için tıkla.</p>
              </>
            )}
            {reflexPhase === 'done' && (
              <>
                <div className="text-5xl font-black font-mono text-cyan-400">{reflexMs} ms</div>
                <div className="text-sm font-bold text-white mt-2">{getReflexRankLabel(reflexMs)}</div>
                <p className="text-xs text-slate-400 mt-2">Yeni tur için tekrar tıkla</p>
              </>
            )}
          </div>
        ) : (
          <div className="p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4 text-xs font-bold">
                <span>⏱️ Süre: <strong className="text-[#F04D59] font-mono text-base">{gridTimeLeft}s</strong></span>
                <span>🎯 Vuruş: <strong className="text-emerald-400 font-mono text-base">{gridHits}</strong></span>
                <span>⚡ İsabet: <strong className="text-cyan-400 font-mono text-base">%{gridAcc}</strong></span>
              </div>
              <button
                type="button"
                onClick={startGridshot}
                className="px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#CF2E3B] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{gridRunning ? 'Yeniden Başlat' : '30sn Gridshot Başlat'}</span>
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2.5 max-w-md mx-auto">
              {Array.from({ length: 16 }).map((_, idx) => {
                const isTarget = activeCells.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onMouseDown={() => handleGridCellClick(idx)}
                    className={`h-20 rounded-xl border transition-transform active:scale-95 flex items-center justify-center cursor-crosshair ${
                      isTarget && gridRunning
                        ? 'bg-[#E63946]/20 border-[#E63946] shadow-[0_0_20px_rgba(230,57,70,0.45)]'
                        : 'bg-[#090B0E] border-white/10'
                    }`}
                  >
                    {isTarget && (
                      <span className={`w-10 h-10 rounded-full ${gridRunning ? 'bg-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.8)]' : 'bg-white/15'}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // TAB: 1v1 ARKADAŞ VS KAPIŞTIRMA & HD PNG KARTI
  // =========================================================================
  if (activeTool === 'vs') {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { label: '🔵 1. OYUNCU', state: p1, setter: setP1, border: 'border-cyan-500/40' },
            { label: '🔴 2. OYUNCU', state: p2, setter: setP2, border: 'border-[#E63946]/40' }
          ].map((box, i) => (
            <div key={i} className={`p-4 rounded-xl bg-[#151921] border ${box.border} space-y-3`}>
              <div className="text-xs font-black text-white">{box.label}</div>
              <div className="grid grid-cols-2 gap-2">
                <input value={box.state.name} onChange={(e) => box.setter({ ...box.state, name: e.target.value })} placeholder="Riot ID" className="px-2.5 py-1.5 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
                <input value={box.state.rank} onChange={(e) => box.setter({ ...box.state, rank: e.target.value })} placeholder="Rank" className="px-2.5 py-1.5 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
              </div>
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 block">K/D</label>
                  <input type="number" step="0.05" value={box.state.kd} onChange={(e) => box.setter({ ...box.state, kd: e.target.value })} className="w-full px-2 py-1 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block">HS %</label>
                  <input type="number" value={box.state.hs} onChange={(e) => box.setter({ ...box.state, hs: e.target.value })} className="w-full px-2 py-1 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block">Win %</label>
                  <input type="number" value={box.state.wr} onChange={(e) => box.setter({ ...box.state, wr: e.target.value })} className="w-full px-2 py-1 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block">ADR</label>
                  <input type="number" value={box.state.adr} onChange={(e) => box.setter({ ...box.state, adr: e.target.value })} className="w-full px-2 py-1 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div className="text-sm font-black text-[#E5A93C] flex items-center gap-2">
              <Swords className="w-4 h-4" />
              <span>
                {vsResult.overallWinner === 'BERABERE'
                  ? `🤝 BERABERE (${vsResult.score1} - ${vsResult.score2})`
                  : `🏆 KAZANAN: ${vsResult.overallWinner} (${vsResult.score1} - ${vsResult.score2})`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                downloadVsCardPng(p1, p2, vsResult);
                setDailyState(completeDailyQuest('q_vs'));
              }}
              className="px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#CF2E3B] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>HD 1v1 VS Kartı İndir (PNG)</span>
            </button>
          </div>

          <div className="space-y-2">
            {vsResult.rows.map((r) => (
              <div key={r.key} className="grid grid-cols-3 items-center px-4 py-2.5 rounded-lg bg-[#090B0E] border border-white/5 text-xs">
                <div className={`font-black font-mono ${r.winner === 1 ? 'text-emerald-400' : 'text-slate-300'}`}>
                  {r.fmt(r.v1)} {r.winner === 1 && '✓'}
                </div>
                <div className="text-center text-slate-400 font-bold uppercase text-[11px]">{r.label}</div>
                <div className={`text-right font-black font-mono ${r.winner === 2 ? 'text-emerald-400' : 'text-slate-300'}`}>
                  {r.winner === 2 && '✓ '} {r.fmt(r.v2)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TAB: VALORANT HAYALİMDEKİ ENVANTER (SKİN & VP/TL HESAPLAYICI)
  // =========================================================================
  if (activeTool === 'skins') {
    const totalVp = Object.values(loadout).reduce((s, item) => s + (item?.vp || 0), 0);
    const totalTry = Math.round(totalVp * VP_TO_TRY_RATE);

    return (
      <div className="space-y-5">
        <div className="p-5 rounded-xl bg-gradient-to-r from-[#1C212B] via-[#151921] to-[#1a1118] border border-[#E5A93C]/40 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-[#E5A93C]">HAYALİMDEKİ ENVANTER DEĞERİ</div>
            <div className="text-2xl font-black text-white mt-0.5 tabular-nums">
              {totalVp.toLocaleString('tr-TR')} VP <span className="text-sm text-emerald-400 font-bold">(≈ ₺{totalTry.toLocaleString('tr-TR')})</span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">5 ana silahın için favori skinlerini seç, toplam VP ve TL maliyetini anında gör.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              const summary = Object.entries(loadout)
                .map(([slot, s]) => `${slot}: ${s.name} (${s.vp} VP)`)
                .join('\n');
              navigator.clipboard.writeText(`🔫 WINGMAN.GG Hayalimdeki Valorant Envanteri:\n${summary}\n\n💰 Toplam: ${totalVp} VP (≈ ₺${totalTry})`);
              setCopiedLoadout(true);
              setDailyState(completeDailyQuest('q_vs'));
              setTimeout(() => setCopiedLoadout(false), 2000);
            }}
            className="px-4 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#d4972a] text-black text-xs font-black flex items-center gap-1.5 cursor-pointer"
          >
            {copiedLoadout ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedLoadout ? 'Envanter Kopyalandı!' : 'Envanterimi Paylaş / Kopyala'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {Object.entries(VALORANT_SKIN_CATALOG).map(([slot, skins]) => (
            <div key={slot} className="p-4 rounded-xl bg-[#151921] border border-white/[0.08] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-white">{slot}</span>
                <span className="text-[11px] font-mono font-bold text-[#E5A93C]">{loadout[slot]?.vp} VP</span>
              </div>
              <div className="space-y-1.5">
                {skins.map((skin) => {
                  const selected = loadout[slot]?.name === skin.name;
                  return (
                    <button
                      key={skin.name}
                      type="button"
                      onClick={() => {
                        setLoadout((prev) => ({ ...prev, [slot]: skin }));
                        setDailyState(completeDailyQuest('q_vs'));
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                        selected
                          ? 'bg-[#E63946]/20 border-[#E63946] text-white'
                          : 'bg-[#090B0E] border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      <div className="truncate">{skin.name}</div>
                      <div className="text-[9px] text-slate-400 font-mono">{skin.vp} VP • {skin.tier}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================================
  // TAB: GÜNLÜK GÖREVLER & GİRİŞ SERİSİ (DAILY STREAK)
  // =========================================================================
  if (activeTool === 'quests') {
    return (
      <div className="space-y-5">
        <div className="p-5 rounded-xl bg-gradient-to-r from-orange-500/15 via-[#151921] to-[#E63946]/15 border border-orange-400/40 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-orange-500/20 border-2 border-orange-400 flex items-center justify-center text-3xl">
              🔥
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-orange-300">GÜNLÜK GİRİŞ SERİSİ</div>
              <div className="text-2xl font-black text-white">{dailyState.streak} Günlük Seri!</div>
              <div className="text-xs text-slate-300">
                Bugün Tamamlanan: <strong>{dailyState.completedToday.length}/{DAILY_QUEST_LIST.length}</strong> • Toplam Görev XP: <strong className="text-[#E5A93C]">+{dailyState.bonusXp} XP</strong>
              </div>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-lg bg-orange-500/20 border border-orange-400/40 text-orange-200 text-xs font-black">
            Her Gün Yeni 3 Görev
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {DAILY_QUEST_LIST.map((q) => {
            const done = dailyState.completedToday.includes(q.id);
            return (
              <div
                key={q.id}
                className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                  done ? 'bg-[#1C212B] border-emerald-400/45' : 'bg-[#151921] border-white/[0.08]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{q.icon}</span>
                    <span className="text-[11px] font-mono font-bold text-[#E5A93C]">+{q.xp} XP</span>
                  </div>
                  <div className="text-sm font-black text-white">{q.title}</div>
                  <p className="text-xs text-slate-400 leading-relaxed">{q.desc}</p>
                </div>

                {done ? (
                  <div className="py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-center text-xs font-black">
                    ✓ Bugün Tamamlandı
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDailyState(completeDailyQuest(q.id))}
                    className="py-2 rounded-lg bg-white/10 hover:bg-[#E63946] text-white text-xs font-black transition cursor-pointer"
                  >
                    Görevi Tamamla (+{q.xp} XP)
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
}
