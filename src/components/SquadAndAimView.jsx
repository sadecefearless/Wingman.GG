import React, { useState, useEffect, useRef } from 'react';
import {
  Users,
  Crosshair,
  Trophy,
  Plus,
  Trash2,
  RefreshCw,
  Play,
  RotateCcw,
  Sliders,
  Zap
} from 'lucide-react';
import { getValorantPlayer } from '../services/api';

const PRO_EDPI = [
  { name: 'cNed', dpi: 800, sens: 0.32, edpi: 256 },
  { name: 'Alfajer', dpi: 400, sens: 0.45, edpi: 180 },
  { name: 'TenZ', dpi: 1600, sens: 0.22, edpi: 352 },
  { name: 'Aspas', dpi: 800, sens: 0.4, edpi: 320 }
];

export default function SquadAndAimView({ onSelectPlayer }) {
  // 1. WINGMAN SQUAD LEADERBOARD
  const [squadIds, setSquadIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('wingman_squad_ids_v1') || '[]');
    } catch {
      return [];
    }
  });
  const [newMember, setNewMember] = useState('');
  const [squadStats, setSquadStats] = useState([]);
  const [loadingSquad, setLoadingSquad] = useState(false);

  const saveIds = (list) => {
    setSquadIds(list);
    try { localStorage.setItem('wingman_squad_ids_v1', JSON.stringify(list)); } catch (_) {}
  };

  const handleAddMember = (e) => {
    e.preventDefault();
    const clean = newMember.trim();
    if (!clean || !clean.includes('#')) return;
    if (squadIds.some((x) => x.toLowerCase() === clean.toLowerCase())) return;
    const next = [...squadIds, clean].slice(0, 8);
    saveIds(next);
    setNewMember('');
  };

  const handleScanSquad = async () => {
    if (squadIds.length === 0) return;
    setLoadingSquad(true);
    const apiKey = localStorage.getItem('henrik_api_key');
    const results = await Promise.all(
      squadIds.map(async (id) => {
        const [n, t] = id.split('#');
        const data = await getValorantPlayer(n, t || 'TR1', apiKey, 'tr');
        return {
          id,
          name: data.name,
          tag: data.tag,
          avatar: data.avatar,
          rank: data.currentRank?.ratingText || '—',
          rankIcon: data.currentRank?.icon,
          rr: data.currentRank?.rr ?? 0,
          kd: data.stats?.kd ?? 0,
          hs: data.stats?.headshotPct ?? 0,
          winRate: data.stats?.winRate ?? 0,
          score: data.wingmanCoaching?.score || data.stats?.trackerScore || 0
        };
      })
    );
    results.sort((a, b) => b.score - a.score || b.kd - a.kd);
    setSquadStats(results);
    setLoadingSquad(false);
  };

  // 2. MINI 30-SECOND REFLEX AIM TRAINER
  const [aimRunning, setAimRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [targetPos, setTargetPos] = useState({ x: 50, y: 50 });
  const [avgMs, setAvgMs] = useState(0);
  const spawnTimeRef = useRef(Date.now());
  const reactionSumRef = useRef(0);

  const spawnTarget = () => {
    setTargetPos({
      x: 10 + Math.random() * 80,
      y: 12 + Math.random() * 76
    });
    spawnTimeRef.current = Date.now();
  };

  const startAimGame = () => {
    setHits(0);
    setMisses(0);
    setAvgMs(0);
    reactionSumRef.current = 0;
    setTimeLeft(30);
    setAimRunning(true);
    spawnTarget();
  };

  useEffect(() => {
    if (!aimRunning) return;
    if (timeLeft <= 0) {
      setAimRunning(false);
      return;
    }
    const t = setTimeout(() => setTimeLeft((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [aimRunning, timeLeft]);

  const handleHitTarget = (e) => {
    e.stopPropagation();
    if (!aimRunning) return;
    const dt = Date.now() - spawnTimeRef.current;
    reactionSumRef.current += dt;
    const nextHits = hits + 1;
    setHits(nextHits);
    setAvgMs(Math.round(reactionSumRef.current / nextHits));
    spawnTarget();
  };

  // 3. eDPI & SENSITIVITY CONVERTER (Valorant <-> CS2 <-> Apex)
  const [dpi, setDpi] = useState(800);
  const [valSens, setValSens] = useState(0.35);
  const edpi = Math.round(dpi * valSens);
  const cs2Sens = (valSens * 3.181818).toFixed(3);
  const apexSens = (valSens * 3.181818).toFixed(3);

  return (
    <div className="space-y-6 animate-fade-in select-none">
      {/* SECTION 1: 5'Lİ ARKADAŞ LİGİ (WINGMAN SQUAD) */}
      <div className="rounded-2xl bg-[#0d121c] border border-white/10 p-5 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-val-red/20 border border-val-red/40 flex items-center justify-center">
              <Users className="w-5 h-5 text-val-red" />
            </div>
            <div>
              <h3 className="text-xl font-black text-white uppercase tracking-wider font-['Teko'] leading-none">
                WINGMAN SQUAD — ARKADAŞ GRUBU LİGİ
              </h3>
              <p className="text-xs text-slate-400">
                Ekibinin Riot ID'lerini ekle, herkesin canlı rankını, K/D'sini ve haftalık MVP'sini tek tabloda gör!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleScanSquad}
            disabled={loadingSquad || squadIds.length === 0}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-val-red hover:bg-red-600 text-white font-black text-xs transition cursor-pointer disabled:opacity-40"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingSquad ? 'animate-spin' : ''}`} />
            <span>{loadingSquad ? 'Ekip Taranıyor...' : 'Ekibi Canlı Tara'}</span>
          </button>
        </div>

        <form onSubmit={handleAddMember} className="flex gap-2">
          <input
            type="text"
            value={newMember}
            onChange={(e) => setNewMember(e.target.value)}
            placeholder="Arkadaşının Riot ID'sini ekle (örn: Lovesick#1999)..."
            className="flex-1 bg-black/50 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-val-red"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-val-red text-white font-bold text-xs flex items-center gap-1 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Ekle</span>
          </button>
        </form>

        {squadIds.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {squadIds.map((id) => (
              <span key={id} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/50 border border-white/10 text-xs text-slate-200 font-bold">
                <span>{id}</span>
                <button
                  type="button"
                  onClick={() => saveIds(squadIds.filter((x) => x !== id))}
                  className="text-slate-500 hover:text-val-red cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {squadStats.length > 0 && (
          <div className="divide-y divide-white/5 rounded-xl border border-white/10 overflow-hidden">
            {squadStats.map((p, idx) => (
              <div
                key={p.id}
                onClick={() => onSelectPlayer && onSelectPlayer(`${p.name}#${p.tag}`)}
                className="p-3 bg-[#0a0f18] hover:bg-white/[0.04] flex items-center justify-between gap-3 cursor-pointer transition"
              >
                <div className="flex items-center gap-3">
                  <span className={`w-7 text-center font-black text-sm ${idx === 0 ? 'text-yellow-400' : 'text-slate-400'}`}>
                    {idx === 0 ? '👑' : `#${idx + 1}`}
                  </span>
                  <img src={p.avatar} alt="" className="w-9 h-9 rounded-lg object-cover bg-slate-900" />
                  <div>
                    <div className="text-xs font-black text-white">
                      {p.name} <span className="text-slate-500 font-mono">#{p.tag}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-slate-400">
                      {p.rankIcon && <img src={p.rankIcon} alt="" className="w-3.5 h-3.5" />}
                      <span>{p.rank} ({p.rr} KP)</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-5 text-right text-xs">
                  <div>
                    <div className="font-black text-emerald-400">{p.kd}</div>
                    <div className="text-[9px] text-slate-500">K/D</div>
                  </div>
                  <div>
                    <div className="font-bold text-orange-400">%{p.hs}</div>
                    <div className="text-[9px] text-slate-500">HS%</div>
                  </div>
                  <div>
                    <div className="font-black text-yellow-400">{p.score}</div>
                    <div className="text-[9px] text-slate-500">SKOR</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: MINI 30-SEC AIM TRAINER & eDPI CONVERTER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Mini Aim Reflex Trainer */}
        <div className="lg:col-span-7 rounded-2xl bg-[#0d121c] border border-white/10 p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-black text-white uppercase tracking-wider font-['Teko'] flex items-center gap-2 leading-none">
                <Crosshair className="w-5 h-5 text-val-red" />
                <span>MİNİ REFLEKS & FLICK AIM ISINMA (30 SN)</span>
              </h3>
              <p className="text-[11px] text-slate-400">Maç sırası beklerken bileğini ısıt ve tepki süreni ölç!</p>
            </div>
            <button
              type="button"
              onClick={startAimGame}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-val-red hover:bg-red-600 text-white font-black text-xs transition cursor-pointer"
            >
              {aimRunning ? <RotateCcw className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{aimRunning ? 'Yeniden Başlat' : 'Isınmayı Başlat'}</span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center text-xs">
            <div className="p-2 rounded-xl bg-black/40 border border-white/5">
              <div className="text-[10px] text-slate-400">Süre</div>
              <div className="text-base font-black text-yellow-400">{timeLeft}s</div>
            </div>
            <div className="p-2 rounded-xl bg-black/40 border border-white/5">
              <div className="text-[10px] text-slate-400">İsabet</div>
              <div className="text-base font-black text-emerald-400">{hits}</div>
            </div>
            <div className="p-2 rounded-xl bg-black/40 border border-white/5">
              <div className="text-[10px] text-slate-400">Doğruluk</div>
              <div className="text-base font-black text-white">
                %{hits + misses > 0 ? Math.round((hits / (hits + misses)) * 100) : 100}
              </div>
            </div>
            <div className="p-2 rounded-xl bg-black/40 border border-white/5">
              <div className="text-[10px] text-slate-400">Ort. Tepki</div>
              <div className="text-base font-black text-cyan-400">{avgMs} ms</div>
            </div>
          </div>

          <div
            onClick={() => aimRunning && setMisses((m) => m + 1)}
            className="relative w-full h-64 rounded-2xl bg-[#050810] border border-cyan-500/20 overflow-hidden cursor-crosshair"
          >
            {aimRunning ? (
              <button
                type="button"
                onClick={handleHitTarget}
                style={{ left: `${targetPos.x}%`, top: `${targetPos.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-val-red border-2 border-white shadow-[0_0_20px_rgba(255,70,85,0.9)] active:scale-90 transition-transform cursor-crosshair"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 space-y-2">
                <Zap className="w-8 h-8 text-val-red" />
                <div className="text-sm font-black text-white">
                  {hits > 0 ? `Süre Bitti! ${hits} İsabet • ${avgMs} ms Ortalama Tepki` : 'Hazır olduğunda Isınmayı Başlat\'a bas!'}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* eDPI & Cross-Game Sensitivity Converter */}
        <div className="lg:col-span-5 rounded-2xl bg-[#0d121c] border border-white/10 p-5 space-y-4 shadow-xl">
          <h3 className="text-xl font-black text-white uppercase tracking-wider font-['Teko'] flex items-center gap-2 leading-none">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <span>eDPI & HASSASİYET ÇEVİRİCİ</span>
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="text-[11px] text-slate-400 font-bold block mb-1">Mouse DPI</label>
              <input
                type="number"
                value={dpi}
                onChange={(e) => setDpi(Number(e.target.value) || 800)}
                className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white font-black focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 font-bold block mb-1">Valorant Sens</label>
              <input
                type="number"
                step="0.01"
                value={valSens}
                onChange={(e) => setValSens(Number(e.target.value) || 0.3)}
                className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white font-black focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-3 rounded-xl bg-val-red/10 border border-val-red/30">
              <div className="text-[10px] text-slate-400">Valorant eDPI</div>
              <div className="text-lg font-black text-val-red">{edpi}</div>
            </div>
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
              <div className="text-[10px] text-slate-400">CS2 Sens</div>
              <div className="text-lg font-black text-amber-400">{cs2Sens}</div>
            </div>
            <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30">
              <div className="text-[10px] text-slate-400">Apex Sens</div>
              <div className="text-lg font-black text-cyan-400">{apexSens}</div>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-white/5 text-xs">
            <div className="text-[10px] uppercase font-bold text-slate-400">Pro Oyuncu eDPI Kıyaslaması</div>
            {PRO_EDPI.map((p) => (
              <div key={p.name} className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-black/40 border border-white/5">
                <span className="font-bold text-white">{p.name}</span>
                <span className="text-slate-400 font-mono text-[11px]">{p.dpi} DPI × {p.sens}</span>
                <span className="font-black text-emerald-400">{p.edpi} eDPI</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
