import React, { useState, useEffect, useMemo } from 'react';
import {
  Trophy,
  Shuffle,
  Download,
  Sliders,
  ClipboardList,
  Dices,
  Headphones,
  Play,
  Square,
  Plus,
  Trash2,
  Crown,
  Volume2,
  Timer,
  Lock
} from 'lucide-react';
import {
  createBracketRounds,
  advanceBracketWinner,
  downloadChampionTrophyPng,
  convertSensitivity,
  loadPlayerSetup,
  savePlayerSetup,
  downloadSetupCardPng,
  buildSeasonReportCard,
  downloadReportCardPng,
  STRAT_DATABASE,
  loadCustomStrats,
  saveCustomStrats,
  getIglEconomyPlan,
  focusAudioEngine
} from '../services/proToolsService';

const DEFAULT_BRACKET_TEAMS = [
  'Wingman Five',
  'Anadolu Aces',
  'İstanbul Wolves',
  'Bosphorus Kings',
  'Ankara Clutch',
  'İzmir Phantoms',
  'Neon Falcons',
  'Radiant Squad',
  'Vandal Crew',
  'Mid Diff',
  'Zero Tilt',
  'Eco Warriors',
  'Headshot Club',
  'Spike Rushers',
  'Clutch Masters',
  'Cyber Titans'
];

export default function ProLabExtraTabs({ activeTool, isAnnualPro, onOpenPremium }) {
  // ---- 1. TOURNAMENT BRACKET STATE ----
  const [tournamentName, setTournamentName] = useState('WINGMAN.GG ÖZEL KUPA');
  const [bracketSize, setBracketSize] = useState(8);
  const [bracketTeams, setBracketTeams] = useState(DEFAULT_BRACKET_TEAMS);
  const [rounds, setRounds] = useState(() => createBracketRounds(DEFAULT_BRACKET_TEAMS, 8));

  // ---- 2. eDPI & PRO SETUP STATE ----
  const [fromGame, setFromGame] = useState('valorant');
  const [setup, setSetup] = useState(() => loadPlayerSetup());
  const sensCalc = useMemo(() => convertSensitivity(fromGame, setup.sens, setup.dpi), [fromGame, setup.sens, setup.dpi]);

  // ---- 3. 5-CATEGORY SEASON REPORT CARD STATE ----
  const [repName, setRepName] = useState(() => setup.playerName || 'Wingman#TR1');
  const [repSeason, setRepSeason] = useState('Sezon 2026 — Act 1');
  const [repScores, setRepScores] = useState({ aim: 86, clutch: 78, economy: 74, teamwork: 82, mental: 71 });
  const [repGoldTheme, setRepGoldTheme] = useState(false);
  const report = useMemo(() => buildSeasonReportCard(repScores), [repScores]);

  // ---- 4. STRAT ROULETTE & IGL ECONOMY STATE ----
  const [stratGame, setStratGame] = useState('valorant');
  const [stratPack, setStratPack] = useState('fun'); // fun | tryhard | custom
  const [customStrats, setCustomStrats] = useState(() => loadCustomStrats());
  const [newStratTitle, setNewStratTitle] = useState('');
  const [newStratDesc, setNewStratDesc] = useState('');
  const [currentStrat, setCurrentStrat] = useState(STRAT_DATABASE.valorant.fun[0]);
  const [iglCredits, setIglCredits] = useState(3900);
  const [iglSide, setIglSide] = useState('attack');
  const iglPlan = useMemo(() => getIglEconomyPlan(iglCredits, iglSide), [iglCredits, iglSide]);

  // ---- 5. FOCUS & CLUTCH AUDIO STUDIO STATE ----
  const [playingSounds, setPlayingSounds] = useState({ rain: false, gamma: false, synth: false });
  const [volumes, setVolumes] = useState({ rain: 0.4, gamma: 0.3, synth: 0.35 });
  const [breathActive, setBreathActive] = useState(false);
  const [breathTick, setBreathTick] = useState(0);
  const [hydrateMins, setHydrateMins] = useState(0);

  useEffect(() => {
    return () => focusAudioEngine.stopAll();
  }, []);

  useEffect(() => {
    if (!breathActive) return;
    const t = setInterval(() => setBreathTick((x) => (x + 1) % 12), 1000);
    return () => clearInterval(t);
  }, [breathActive]);

  useEffect(() => {
    if (hydrateMins <= 0) return;
    const t = setInterval(() => setHydrateMins((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [hydrateMins]);

  const rebuildBracket = (size, teamsList = bracketTeams) => {
    setBracketSize(size);
    setRounds(createBracketRounds(teamsList, size));
  };

  const shuffleBracket = () => {
    const slice = bracketTeams.slice(0, bracketSize).sort(() => Math.random() - 0.5);
    const nextTeams = [...slice, ...bracketTeams.slice(bracketSize)];
    setBracketTeams(nextTeams);
    setRounds(createBracketRounds(nextTeams, bracketSize));
  };

  const updateSetupField = (k, v) => {
    const next = { ...setup, [k]: v };
    setSetup(next);
    savePlayerSetup(next);
  };

  const spinStrat = () => {
    const pool =
      stratPack === 'custom'
        ? customStrats
        : STRAT_DATABASE[stratGame]?.[stratPack] || STRAT_DATABASE.valorant.fun;
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setCurrentStrat(pick);
  };

  const toggleSound = (id) => {
    setPlayingSounds((prev) => {
      const nextVal = !prev[id];
      if (nextVal) focusAudioEngine.startSound(id, volumes[id]);
      else focusAudioEngine.stopSound(id);
      return { ...prev, [id]: nextVal };
    });
  };

  const changeVolume = (id, val) => {
    const num = Number(val);
    setVolumes((prev) => ({ ...prev, [id]: num }));
    focusAudioEngine.setVolume(id, num);
  };

  // =========================================================================
  // 1. ÖZEL TURNUVA AĞACI (4 / 8 / 16 TAKIM BRACKET + ŞAMPİYON PNG)
  // =========================================================================
  if (activeTool === 'bracket') {
    const finalMatch = rounds[rounds.length - 1]?.[0];
    const champion = finalMatch?.winner;
    const runnerUp = champion ? (finalMatch.a === champion ? finalMatch.b : finalMatch.a) : '';

    return (
      <div className="space-y-5">
        <div className="p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#E5A93C]" />
                <span>Özel Turnuva Ağacı (Bracket Kurucu)</span>
              </h2>
              <p className="text-xs text-slate-400">
                4, 8 veya 16 takımlık turnuva kur, kura çek ve maçlarda kazanan takıma tıklayıp tur atlat!
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[4, 8, 16].map((sz) => {
                const locked = sz > 4 && !isAnnualPro;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => {
                      if (locked) {
                        if (onOpenPremium) onOpenPremium();
                        return;
                      }
                      rebuildBracket(sz);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black border flex items-center gap-1 cursor-pointer ${
                      bracketSize === sz
                        ? 'bg-[#E5A93C] text-black border-[#E5A93C]'
                        : 'bg-[#090B0E] text-slate-300 border-white/10'
                    }`}
                  >
                    <span>{sz} Takım</span>
                    {locked && <Lock className="w-3 h-3 text-[#E5A93C]" />}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={shuffleBracket}
                className="px-3 py-1.5 rounded-lg bg-[#E63946] hover:bg-[#CF2E3B] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Kura Çek</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
            <input
              value={tournamentName}
              onChange={(e) => setTournamentName(e.target.value)}
              placeholder="Turnuva Adı"
              className="md:col-span-2 px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs font-bold text-white"
            />
            <div className="md:col-span-2 flex flex-wrap gap-1.5 items-center text-[11px] text-slate-400">
              <span>İpucu: Aşağıdaki kutularda kazanan takıma tıklayarak finale kadar ilerlet.</span>
            </div>
          </div>

          {/* Editable Team Names */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {bracketTeams.slice(0, bracketSize).map((name, idx) => (
              <input
                key={idx}
                value={name}
                onChange={(e) => {
                  const next = [...bracketTeams];
                  next[idx] = e.target.value;
                  setBracketTeams(next);
                  setRounds(createBracketRounds(next, bracketSize));
                }}
                className="px-2.5 py-1.5 rounded bg-[#090B0E] border border-white/10 text-[11px] text-white"
              />
            ))}
          </div>
        </div>

        {/* Interactive Bracket Columns */}
        <div className="overflow-x-auto pb-2">
          <div className="flex gap-4 min-w-[700px]">
            {rounds.map((roundMatches, rIdx) => {
              const roundTitle =
                rIdx === rounds.length - 1
                  ? '🏆 BÜYÜK FİNAL'
                  : rIdx === rounds.length - 2
                  ? 'Yarı Final'
                  : rIdx === rounds.length - 3
                  ? 'Çeyrek Final'
                  : 'Son 16 Turu';

              return (
                <div key={rIdx} className="flex-1 space-y-3">
                  <div className="text-[11px] font-black uppercase tracking-wider text-center text-[#E5A93C] py-1.5 rounded bg-[#151921] border border-white/[0.08]">
                    {roundTitle}
                  </div>
                  <div className="space-y-3 flex flex-col justify-around">
                    {roundMatches.map((m, mIdx) => (
                      <div key={m.id} className="p-2.5 rounded-xl bg-[#151921] border border-white/10 space-y-1.5">
                        {['a', 'b'].map((side) => {
                          const teamName = m[side];
                          const isWin = m.winner && m.winner === teamName;
                          return (
                            <button
                              key={side}
                              type="button"
                              disabled={teamName === 'TBD'}
                              onClick={() => setRounds((prev) => advanceBracketWinner(prev, rIdx, mIdx, teamName))}
                              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-between transition cursor-pointer disabled:opacity-40 ${
                                isWin
                                  ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                                  : 'bg-[#090B0E] border border-white/5 text-slate-200 hover:border-white/25'
                              }`}
                            >
                              <span className="truncate">{teamName}</span>
                              {isWin && <span className="text-[10px]">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {champion && (
          <div className="p-5 rounded-xl bg-gradient-to-r from-[#E5A93C]/20 via-[#151921] to-[#E63946]/15 border border-[#E5A93C]/60 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-4xl">🏆</span>
              <div>
                <div className="text-[10px] font-black uppercase tracking-wider text-[#E5A93C]">{tournamentName} ŞAMPİYONU</div>
                <div className="text-xl font-black text-white">{champion}</div>
                <div className="text-xs text-slate-300">Finalist: {runnerUp}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => downloadChampionTrophyPng({ tournamentName, champion, runnerUp, size: bracketSize })}
              className="px-4 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#d4972a] text-black text-xs font-black flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Şampiyonluk Kupası Kartını İndir (PNG)</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 2. eDPI / HASSASİYET DÖNÜŞTÜRÜCÜ & PRO OYUNCU SETUP KARTI (PNG)
  // =========================================================================
  if (activeTool === 'setup') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: eDPI Converter */}
        <div className="lg:col-span-5 p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
          <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <span>eDPI &amp; Hassasiyet Dönüştürücü</span>
          </h2>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1">Kaynak Oyun</label>
              <select value={fromGame} onChange={(e) => setFromGame(e.target.value)} className="w-full px-2 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white">
                <option value="valorant">VALORANT</option>
                <option value="cs2">CS2</option>
                <option value="apex">Apex</option>
                <option value="overwatch">Overwatch 2</option>
                <option value="fortnite">Fortnite (%)</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1">Mouse DPI</label>
              <input type="number" value={setup.dpi} onChange={(e) => updateSetupField('dpi', e.target.value)} className="w-full px-2.5 py-2 rounded bg-[#090B0E] border border-white/10 text-xs font-mono text-white" />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1">Oyun İçi Sens</label>
              <input type="number" step="0.01" value={setup.sens} onChange={(e) => updateSetupField('sens', e.target.value)} className="w-full px-2.5 py-2 rounded bg-[#090B0E] border border-white/10 text-xs font-mono text-white" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-3 rounded-lg bg-[#090B0E] border border-white/10">
              <div className="text-[10px] text-slate-400 font-bold">VAL eDPI</div>
              <div className="text-lg font-black font-mono text-cyan-400">{sensCalc.valEdpi}</div>
            </div>
            <div className="p-3 rounded-lg bg-[#090B0E] border border-white/10">
              <div className="text-[10px] text-slate-400 font-bold">cm / 360°</div>
              <div className="text-lg font-black font-mono text-[#E5A93C]">{sensCalc.cm360} cm</div>
            </div>
            <div className="p-3 rounded-lg bg-[#090B0E] border border-white/10">
              <div className="text-[10px] text-slate-400 font-bold">inç / 360°</div>
              <div className="text-lg font-black font-mono text-white">{sensCalc.in360}&quot;</div>
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-xs font-bold text-cyan-200">
            {sensCalc.proZone}
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-400">Diğer Oyunlardaki Birebir Karşılığı:</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {Object.entries(sensCalc.converted).map(([g, val]) => (
                <div key={g} className="flex items-center justify-between px-3 py-2 rounded bg-[#090B0E] border border-white/5">
                  <span className="uppercase font-bold text-slate-300">{g}</span>
                  <span className="font-mono font-black text-white">{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Pro Setup Card Builder */}
        <div className="lg:col-span-7 p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black uppercase tracking-wider text-white">
              🖥️ Kişisel Pro Setup Kartı (Twitch / Kick / Discord)
            </h2>
            <span className="text-[10px] px-2 py-0.5 rounded bg-[#E5A93C]/15 text-[#E5A93C] border border-[#E5A93C]/35 font-black">
              OTOMATİK KAYDEDİLİR
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              ['playerName', 'Oyuncu / Yayıncı Adı'],
              ['mouse', 'Mouse Modeli'],
              ['monitor', 'Monitör (Hz)'],
              ['resolution', 'Çözünürlük'],
              ['keyboard', 'Klavye'],
              ['headset', 'Kulaklık']
            ].map(([field, label]) => (
              <div key={field}>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">{label}</label>
                <input
                  value={setup[field] || ''}
                  onChange={(e) => updateSetupField(field, e.target.value)}
                  className="w-full px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white"
                />
              </div>
            ))}
          </div>

          <div>
            <label className="text-[10px] text-slate-400 font-bold block mb-1">Crosshair Kodu</label>
            <input
              value={setup.crosshair || ''}
              onChange={(e) => updateSetupField('crosshair', e.target.value)}
              className="w-full px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs font-mono text-cyan-300"
            />
          </div>

          <button
            type="button"
            onClick={() => downloadSetupCardPng(setup, sensCalc.valEdpi)}
            className="w-full py-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>HD Pro Setup Kartını İndir (1080×1080 PNG)</span>
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. 5 KATEGORİLİ DETAYLI SEZON KARNESİ (AYLIK + YILLIK TAM DETAY!)
  // =========================================================================
  if (activeTool === 'report') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
          <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#E5A93C]" />
            <span>Sezon Karnesi Puanların</span>
          </h2>

          <div className="grid grid-cols-2 gap-2">
            <input value={repName} onChange={(e) => setRepName(e.target.value)} placeholder="Oyuncu Adı" className="px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
            <input value={repSeason} onChange={(e) => setRepSeason(e.target.value)} placeholder="Sezon" className="px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
          </div>

          <div className="space-y-3">
            {[
              ['aim', 'Aim & Mekanik'],
              ['clutch', 'Clutch & Baskı'],
              ['economy', 'Ekonomi & Karar'],
              ['teamwork', 'Takım Oyunu & Utility'],
              ['mental', 'Mental & İstikrar']
            ].map(([k, label]) => (
              <div key={k}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-bold text-slate-300">{label}</span>
                  <span className="font-mono font-black text-white">{repScores[k]} / 100</span>
                </div>
                <input
                  type="range"
                  min="35"
                  max="100"
                  value={repScores[k]}
                  onChange={(e) => setRepScores((prev) => ({ ...prev, [k]: Number(e.target.value) }))}
                  className="w-full accent-[#E5A93C]"
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={repGoldTheme}
                onChange={(e) => {
                  if (e.target.checked && !isAnnualPro) {
                    if (onOpenPremium) onOpenPremium();
                    return;
                  }
                  setRepGoldTheme(e.target.checked);
                }}
                className="accent-[#E5A93C]"
              />
              <span>Altın / Radiant Karne Teması {!isAnnualPro && '👑'}</span>
            </label>
          </div>

          <button
            type="button"
            onClick={() => downloadReportCardPng({ playerName: repName, seasonLabel: repSeason, report, goldTheme: repGoldTheme })}
            className="w-full py-3 rounded-lg bg-[#E63946] hover:bg-[#CF2E3B] text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Detaylı Sezon Karnesini İndir (PNG)</span>
          </button>
        </div>

        <div className="lg:col-span-7 p-6 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">{repSeason}</div>
              <h3 className="text-2xl font-black text-white">{repName}</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                ⭐ En Güçlü: <strong className="text-emerald-400">{report.strongest.label}</strong> • 🎯 Geliştir: <strong className="text-rose-400">{report.weakest.label}</strong>
              </p>
            </div>
            <div
              className="w-20 h-20 rounded-2xl border-2 flex flex-col items-center justify-center"
              style={{ borderColor: report.overall.color, backgroundColor: `${report.overall.color}18` }}
            >
              <span className="text-3xl font-black leading-none" style={{ color: report.overall.color }}>{report.overall.grade}</span>
              <span className="text-[10px] font-mono text-slate-300 mt-1">{report.avg}/100</span>
            </div>
          </div>

          <div className="space-y-3">
            {report.categories.map((cat) => (
              <div key={cat.id} className="p-3.5 rounded-xl bg-[#090B0E] border border-white/[0.07] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-white">{cat.label}</span>
                  <span className="text-sm font-black font-mono" style={{ color: cat.color }}>
                    {cat.grade} • {cat.score}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full transition-all" style={{ width: `${cat.score}%`, backgroundColor: cat.color }} />
                </div>
                <p className="text-[11px] text-slate-400">{cat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 4. STRAT ROULETTE (TAKTİK RULETİ) & IGL EKONOMİ PLANLAYICI
  // =========================================================================
  if (activeTool === 'strat') {
    const handleAddCustomStrat = (e) => {
      e.preventDefault();
      if (!newStratTitle.trim() || !newStratDesc.trim()) return;
      const next = [...customStrats, { id: Date.now(), title: newStratTitle.trim(), desc: newStratDesc.trim() }];
      setCustomStrats(next);
      saveCustomStrats(next);
      setNewStratTitle('');
      setNewStratDesc('');
    };

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Strat Roulette */}
        <div className="lg:col-span-7 p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
              <Dices className="w-4 h-4 text-[#F04D59]" />
              <span>Strat Roulette (Taktik Ruleti)</span>
            </h2>
            <div className="flex gap-1.5">
              {['valorant', 'lol'].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setStratGame(g)}
                  className={`px-2.5 py-1 rounded text-xs font-bold border cursor-pointer ${
                    stratGame === g ? 'bg-[#E63946] border-[#E63946] text-white' : 'bg-[#090B0E] border-white/10 text-slate-400'
                  }`}
                >
                  {g === 'valorant' ? 'VALORANT' : 'LoL'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'fun', label: '🎲 Eğlence / Kaos' },
              { id: 'tryhard', label: '🔥 Tryhard / Rank' },
              { id: 'custom', label: `⭐ Özel (${customStrats.length})` }
            ].map((pk) => (
              <button
                key={pk.id}
                type="button"
                onClick={() => setStratPack(pk.id)}
                className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                  stratPack === pk.id ? 'bg-[#1C212B] border-white/35 text-white' : 'bg-[#090B0E] border-white/10 text-slate-400'
                }`}
              >
                {pk.label}
              </button>
            ))}
          </div>

          <div className="p-5 rounded-xl bg-gradient-to-br from-[#1C212B] to-[#090B0E] border border-[#E63946]/40 space-y-2.5">
            <div className="text-lg font-black text-white">{currentStrat.title}</div>
            <p className="text-xs text-slate-200 leading-relaxed">{currentStrat.desc}</p>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={spinStrat}
                className="px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#CF2E3B] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Dices className="w-4 h-4" />
                <span>Yeni Taktik Çevir!</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if ('speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                    const u = new SpeechSynthesisUtterance(`${currentStrat.title}. ${currentStrat.desc}`);
                    u.lang = 'tr-TR';
                    window.speechSynthesis.speak(u);
                  }
                }}
                className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>Sesli Oku</span>
              </button>
            </div>
          </div>

          {/* Custom Strat Creator */}
          <form onSubmit={handleAddCustomStrat} className="p-3.5 rounded-xl bg-[#090B0E] border border-white/10 space-y-2">
            <div className="text-[11px] font-bold text-slate-300">Kendi Takım Taktiğini Ekle:</div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input value={newStratTitle} onChange={(e) => setNewStratTitle(e.target.value)} placeholder="Taktik Adı" className="sm:w-1/3 px-2.5 py-1.5 rounded bg-[#151921] border border-white/10 text-xs text-white" />
              <input value={newStratDesc} onChange={(e) => setNewStratDesc(e.target.value)} placeholder="Kısa açıklama..." className="flex-1 px-2.5 py-1.5 rounded bg-[#151921] border border-white/10 text-xs text-white" />
              <button type="submit" className="px-3 py-1.5 rounded bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-black flex items-center gap-1 cursor-pointer">
                <Plus className="w-3.5 h-3.5" />
                <span>Ekle</span>
              </button>
            </div>
          </form>
        </div>

        {/* IGL Economy Planner */}
        <div className="lg:col-span-5 p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
          <h2 className="text-sm font-black uppercase tracking-wider text-[#E5A93C]">
            💰 IGL Ekonomi &amp; Round Planlayıcı
          </h2>

          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'attack', label: '⚔️ Saldıran (Attack)' },
              { id: 'defense', label: '🛡️ Savunan (Defense)' }
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIglSide(s.id)}
                className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                  iglSide === s.id ? 'bg-[#E5A93C]/20 border-[#E5A93C] text-[#E5A93C]' : 'bg-[#090B0E] border-white/10 text-slate-400'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300 font-bold">Takım Ortalama Kredisi</span>
              <span className="font-mono font-black text-emerald-400">{iglCredits} Kredi</span>
            </div>
            <input type="range" min="800" max="6000" step="100" value={iglCredits} onChange={(e) => setIglCredits(Number(e.target.value))} className="w-full accent-emerald-400" />
          </div>

          <div className="p-4 rounded-xl bg-[#090B0E] border border-white/10 space-y-2.5">
            <div className="text-base font-black text-white">{iglPlan.call}</div>
            <div className="text-xs text-cyan-300 font-bold">🔫 Önerilen Alım: {iglPlan.loadout}</div>
            <p className="text-xs text-slate-300 leading-relaxed">🧠 IGL Planı: {iglPlan.plan}</p>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 5. ODAK & CLUTCH SES STÜDYOSU (GERÇEK WEB AUDIO MİKSER + NEFES REHBERİ)
  // =========================================================================
  if (activeTool === 'focus') {
    const breathPhase = breathTick < 4 ? 'NEFES AL (4sn)' : breathTick < 8 ? 'TUT (4sn)' : 'YAVAŞÇA VER (4sn)';
    const breathScale = breathTick < 4 ? 'scale-110 border-cyan-400' : breathTick < 8 ? 'scale-110 border-[#E5A93C]' : 'scale-95 border-emerald-400';

    const CHANNELS = [
      { id: 'rain', emoji: '🌧️', name: 'Yağmur & Gece Ortamı', desc: 'Zihni sakinleştiren yumuşak analog yağmur sesi.' },
      { id: 'gamma', emoji: '🌌', name: 'Derin Odak (40Hz Gamma)', desc: 'Refleks ve konsantrasyon için pürüzsüz odak frekansı.' },
      { id: 'synth', emoji: '⚡', name: 'Siber Synthwave Pad', desc: 'Maç öncesi atmosferik espor ısınma armonisi.' }
    ];

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
                <Headphones className="w-4 h-4 text-cyan-400" />
                <span>Odak &amp; Clutch Ses Mikseri (Canlı Web Audio)</span>
              </h2>
              <p className="text-xs text-slate-400">
                İstediğin kanalları aynı anda açıp ses seviyelerini karıştırarak kendi maç ortamını oluştur.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                focusAudioEngine.stopAll();
                setPlayingSounds({ rain: false, gamma: false, synth: false });
              }}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-rose-500 text-xs font-bold text-white cursor-pointer"
            >
              Tümünü Durdur
            </button>
          </div>

          <div className="space-y-3">
            {CHANNELS.map((ch) => {
              const isPlaying = playingSounds[ch.id];
              return (
                <div
                  key={ch.id}
                  className={`p-4 rounded-xl border transition space-y-2.5 ${
                    isPlaying ? 'bg-[#1C212B] border-cyan-400/50' : 'bg-[#090B0E] border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{ch.emoji}</span>
                      <div>
                        <div className="text-xs font-black text-white">{ch.name}</div>
                        <div className="text-[11px] text-slate-400">{ch.desc}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSound(ch.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                        isPlaying ? 'bg-rose-500 text-white' : 'bg-cyan-500 hover:bg-cyan-400 text-black'
                      }`}
                    >
                      {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{isPlaying ? 'Durdur' : 'Başlat'}</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <Volume2 className="w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={volumes[ch.id]}
                      onChange={(e) => changeVolume(ch.id, e.target.value)}
                      className="flex-1 accent-cyan-400"
                    />
                    <span className="text-[11px] font-mono text-slate-300 w-9 text-right">{Math.round(volumes[ch.id] * 100)}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Clutch Box Breathing + Hydration Reminder */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-xl bg-[#151921] border border-white/[0.08] flex flex-col items-center text-center space-y-4">
            <div className="text-xs font-black uppercase tracking-wider text-[#E5A93C]">
              🫁 1vX Clutch Nefes Rehberi (4-4-4 Box Breathing)
            </div>
            <div
              className={`w-36 h-36 rounded-full border-4 flex flex-col items-center justify-center transition-all duration-700 bg-[#090B0E] ${
                breathActive ? breathScale : 'border-white/15'
              }`}
            >
              <span className="text-xs font-black text-white px-2">
                {breathActive ? breathPhase : 'HAZIR'}
              </span>
              {breathActive && (
                <span className="text-xl font-mono font-black text-cyan-400 mt-1">{(breathTick % 4) + 1}s</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setBreathActive((v) => !v);
                setBreathTick(0);
              }}
              className="px-5 py-2 rounded-lg bg-[#E5A93C] hover:bg-[#d4972a] text-black text-xs font-black cursor-pointer"
            >
              {breathActive ? 'Nefes Rehberini Durdur' : 'Clutch Nefes Egzersizini Başlat'}
            </button>
          </div>

          <div className="p-4 rounded-xl bg-[#151921] border border-white/[0.08] space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5 text-white">
                <Timer className="w-4 h-4 text-emerald-400" />
                <span>💧 Su &amp; Göz Mola Sayacı</span>
              </span>
              <span className="font-mono text-emerald-400 text-sm">
                {hydrateMins > 0 ? `${Math.floor(hydrateMins / 60)}:${String(hydrateMins % 60).padStart(2, '0')}` : 'Kapalı'}
              </span>
            </div>
            <div className="flex gap-2">
              {[15, 30, 45].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setHydrateMins(m * 60)}
                  className="flex-1 py-1.5 rounded bg-[#090B0E] hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 cursor-pointer"
                >
                  {m} Dk
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
