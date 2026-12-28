import React, { useState, useEffect, useMemo } from 'react';
import {
  Mic,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Dna,
  Bot,
  Swords,
  ShieldAlert,
  Award,
  Sparkles,
  Users,
  Trophy,
  Timer,
  RefreshCw,
  Crown,
  Flame,
  Image as ImageIcon,
  Download,
  Palette,
  Plus,
  Trash2,
  Lock
} from 'lucide-react';
import ProLabArenaTabs from './ProLabArenaTabs';
import ProLabExtraTabs from './ProLabExtraTabs';
import ProLabCompanionTabs from './ProLabCompanionTabs';
import ProLabGrowthTabs from './ProLabGrowthTabs';
import ProLabMasterTabs from './ProLabMasterTabs';
import {
  generateCasterCommentary,
  matchProDNA,
  VAL_AGENTS,
  recommendValorantDraft,
  recommendLolDraft,
  RANK_ELO_MAP,
  balanceTenPlayers,
  loadCustomLeague,
  recordCustomMatchResult,
  analyzeTiltRisk,
  ACHIEVEMENT_CATALOG,
  loadAchievementsState,
  unlockAchievement,
  calculateLevelFromXp,
  isAnnualProLicense,
  getAccountSlotLimit,
  loadSavedAccounts,
  saveSavedAccounts,
  ESPORTS_CARD_THEMES,
  downloadEsportsCardPng
} from '../services/proLabService';

const SAMPLE_10_PLAYERS = [
  { name: 'Kaan#TR1', rank: 'Elmas', kd: 1.25 },
  { name: 'Mert#TR1', rank: 'Platin', kd: 1.05 },
  { name: 'Ege#TR1', rank: 'Yücelik', kd: 1.32 },
  { name: 'Bora#TR1', rank: 'Altın', kd: 0.95 },
  { name: 'Arda#TR1', rank: 'Elmas', kd: 1.12 },
  { name: 'Kerem#TR1', rank: 'Platin', kd: 1.18 },
  { name: 'Yusuf#TR1', rank: 'Altın', kd: 1.08 },
  { name: 'Emir#TR1', rank: 'Yücelik', kd: 1.21 },
  { name: 'Can#TR1', rank: 'Gümüş', kd: 0.92 },
  { name: 'Deniz#TR1', rank: 'Ölümsüzlük', kd: 1.40 }
];

const VAL_MAPS = ['Ascent', 'Bind', 'Haven', 'Split', 'Lotus', 'Sunset', 'Icebox', 'Abyss'];
const LOL_LANES = ['Top', 'Jungle', 'Mid', 'ADC', 'Support'];
const RANKS_LIST = Object.keys(RANK_ELO_MAP);

export default function ProLabView({
  initialTab = 'caster',
  license,
  valProfile,
  lolProfile,
  onOpenPremium,
  theme = 'crimson',
  onChangeTheme
}) {
  const [activeTool, setActiveTool] = useState(initialTab);
  const [achievementState, setAchievementState] = useState(() => loadAchievementsState());
  const [unlockToast, setUnlockToast] = useState(null);
  const isAnnualPro = isAnnualProLicense(license);
  const slotLimit = getAccountSlotLimit(license);

  // 7. Esports Card PNG Studio state
  const [cardName, setCardName] = useState(() => valProfile?.name || lolProfile?.name || 'Wingman#TR1');
  const [cardGame, setCardGame] = useState('VALORANT');
  const [cardRank, setCardRank] = useState('Elmas 2');
  const [cardKd, setCardKd] = useState('1.28');
  const [cardHs, setCardHs] = useState('%28 HS');
  const [cardWr, setCardWr] = useState('%58 WR');
  const [cardMain, setCardMain] = useState('Jett');
  const [cardThemeId, setCardThemeId] = useState('crimson');

  // 8. Multi-Account Tracker state
  const [savedAccounts, setSavedAccounts] = useState(() => loadSavedAccounts());
  const [newAccRiotId, setNewAccRiotId] = useState('');
  const [newAccGame, setNewAccGame] = useState('valorant');
  const [newAccRank, setNewAccRank] = useState('Elmas 1');
  const [newAccKd, setNewAccKd] = useState('1.20');
  const [accError, setAccError] = useState('');

  // 1. AI Caster & Roast state
  const [casterGame, setCasterGame] = useState('valorant');
  const [casterPersona, setCasterPersona] = useState('roast');
  const [casterName, setCasterName] = useState(() => valProfile?.name || lolProfile?.name || 'WingmanOyuncu');
  const [casterAgent, setCasterAgent] = useState('Jett');
  const [casterKills, setCasterKills] = useState(11);
  const [casterDeaths, setCasterDeaths] = useState(17);
  const [casterAssists, setCasterAssists] = useState(4);
  const [casterHs, setCasterHs] = useState(19);
  const [casterResult, setCasterResult] = useState('DEFEAT');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copiedCaster, setCopiedCaster] = useState(false);

  // 2. Pro DNA state
  const [dnaGame, setDnaGame] = useState('valorant');
  const [dnaKd, setDnaKd] = useState(1.22);
  const [dnaSecond, setDnaSecond] = useState(27);
  const [dnaAgg, setDnaAgg] = useState(80);
  const [copiedProCode, setCopiedProCode] = useState('');

  // 3. Draft Co-Pilot state
  const [draftGame, setDraftGame] = useState('valorant');
  const [draftMap, setDraftMap] = useState('Ascent');
  const [allyAgents, setAllyAgents] = useState(['Jett', 'Sova']);
  const [lolLane, setLolLane] = useState('Mid');
  const [lolNeedAp, setLolNeedAp] = useState(true);
  const [lolNeedEngage, setLolNeedEngage] = useState(true);

  // 4. 5v5 Balanced Custom League state
  const [customPlayers, setCustomPlayers] = useState(SAMPLE_10_PLAYERS);
  const [balancedResult, setBalancedResult] = useState(() => balanceTenPlayers(SAMPLE_10_PLAYERS));
  const [leagueData, setLeagueData] = useState(() => loadCustomLeague());
  const [selectedMvp, setSelectedMvp] = useState('');

  // 5. Tilt Shield state
  const [recentOutcomes, setRecentOutcomes] = useState(['L', 'L', 'L', 'W', 'L']);
  const [tiltKills, setTiltKills] = useState(11);
  const [tiltDeaths, setTiltDeaths] = useState(17);
  const [breakSeconds, setBreakSeconds] = useState(0);

  const triggerUnlock = (id) => {
    const { state, newlyUnlocked } = unlockAchievement(id);
    setAchievementState(state);
    if (newlyUnlocked) {
      setUnlockToast(newlyUnlocked);
      setTimeout(() => setUnlockToast(null), 3500);
    }
  };

  useEffect(() => {
    if (initialTab) setActiveTool(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (license?.isPro) triggerUnlock('vip_club');
  }, [license?.isPro]);

  useEffect(() => {
    if (breakSeconds <= 0) return;
    const t = setInterval(() => setBreakSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [breakSeconds]);

  const casterOutput = useMemo(
    () =>
      generateCasterCommentary({
        game: casterGame,
        persona: casterPersona,
        playerName: casterName || 'Oyuncu',
        kills: Number(casterKills) || 0,
        deaths: Number(casterDeaths) || 0,
        assists: Number(casterAssists) || 0,
        hs: Number(casterHs) || 0,
        result: casterResult,
        agentOrChamp: casterAgent || (casterGame === 'lol' ? 'Ahri' : 'Jett')
      }),
    [casterGame, casterPersona, casterName, casterKills, casterDeaths, casterAssists, casterHs, casterResult, casterAgent]
  );

  const dnaMatches = useMemo(
    () => matchProDNA({ game: dnaGame, kd: Number(dnaKd), hsOrCs: Number(dnaSecond), aggression: Number(dnaAgg) }),
    [dnaGame, dnaKd, dnaSecond, dnaAgg]
  );

  const valDraftRecs = useMemo(() => recommendValorantDraft(draftMap, allyAgents), [draftMap, allyAgents]);
  const lolDraftRecs = useMemo(() => recommendLolDraft(lolLane, lolNeedAp, lolNeedEngage), [lolLane, lolNeedAp, lolNeedEngage]);
  const tiltAnalysis = useMemo(
    () => analyzeTiltRisk(recentOutcomes, Number(tiltDeaths), Number(tiltKills)),
    [recentOutcomes, tiltDeaths, tiltKills]
  );
  const levelInfo = useMemo(() => calculateLevelFromXp(achievementState.unlockedIds), [achievementState.unlockedIds]);

  const handleSpeakCaster = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(casterOutput.script);
    utter.lang = 'tr-TR';
    utter.rate = casterPersona === 'caster' ? 1.12 : 1.02;
    utter.pitch = casterPersona === 'roast' ? 0.95 : 1.05;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
    triggerUnlock('roast_survivor');
    if (Number(casterKills) >= 30) triggerUnlock('terminator_30');
    if (Number(casterDeaths) === 0 && casterResult === 'VICTORY') triggerUnlock('ghost_0_deaths');
    if (casterGame === 'valorant' && Number(casterHs) >= 30) triggerUnlock('hs_machine');
  };

  const handleCopyCaster = () => {
    const share = `${casterOutput.headline}\n\n"${casterOutput.script}"\n\n— WINGMAN.GG AI Spiker (${casterKills}/${casterDeaths}/${casterAssists})`;
    navigator.clipboard.writeText(share);
    setCopiedCaster(true);
    triggerUnlock('roast_survivor');
    setTimeout(() => setCopiedCaster(false), 2000);
  };

  const toggleAllyAgent = (name) => {
    triggerUnlock('draft_master');
    setAllyAgents((prev) => {
      if (prev.includes(name)) return prev.filter((a) => a !== name);
      if (prev.length >= 4) return [...prev.slice(1), name];
      return [...prev, name];
    });
  };

  const handleBalance5v5 = () => {
    const res = balanceTenPlayers(customPlayers);
    setBalancedResult(res);
    setSelectedMvp('');
    triggerUnlock('custom_captain');
  };

  const handleRecordWinner = (side) => {
    if (!balancedResult) return;
    const next = recordCustomMatchResult(balancedResult.teamA, balancedResult.teamB, side, selectedMvp);
    setLeagueData(next);
    triggerUnlock('custom_captain');
  };

  const TOOLS = [
    { id: 'caster', label: 'AI Spiker & Roast', icon: Mic, emoji: '🎙️' },
    { id: 'aim', label: 'Aim & Refleks', icon: Flame, emoji: '🎯' },
    { id: 'vs', label: '1v1 Arkadaş VS', icon: Swords, emoji: '⚖️' },
    { id: 'skins', label: 'Skin & VP', icon: Sparkles, emoji: '🔫' },
    { id: 'quests', label: 'Günlük Görev', icon: Trophy, emoji: '🔥' },
    { id: 'dna', label: 'Pro DNA', icon: Dna, emoji: '🧬' },
    { id: 'draft', label: 'Draft Sihirbazı', icon: Bot, emoji: '🤖' },
    { id: 'custom5v5', label: '5v5 Özel Lig', icon: Swords, emoji: '⚔️' },
    { id: 'tilt', label: 'Tilt Kalkanı', icon: ShieldAlert, emoji: '🚨' },
    { id: 'card', label: 'Espor Kartı (PNG)', icon: ImageIcon, emoji: '📸' },
    { id: 'accounts', label: 'Hesaplar & Temalar', icon: Palette, emoji: '🎨' },
    { id: 'bracket', label: 'Turnuva Ağacı', icon: Trophy, emoji: '🏆' },
    { id: 'setup', label: 'eDPI & Setup', icon: Sparkles, emoji: '🖱️' },
    { id: 'report', label: 'Sezon Karnesi', icon: Award, emoji: '📋' },
    { id: 'strat', label: 'Taktik Ruleti', icon: Flame, emoji: '🎲' },
    { id: 'focus', label: 'Odak & Clutch Ses', icon: Volume2, emoji: '🎧' },
    { id: 'timers', label: 'Canlı Sayaçlar', icon: Timer, emoji: '⏱️' },
    { id: 'rankgoal', label: 'Rank Hedef', icon: Trophy, emoji: '🎯' },
    { id: 'lfg', label: 'Duo Kartı (LFG)', icon: Users, emoji: '🤝' },
    { id: 'vod', label: 'VOD Defteri', icon: Award, emoji: '🎬' },
    { id: 'mistakes', label: 'Hata Sayacı', icon: ShieldAlert, emoji: '🧠' },
    { id: 'pool', label: 'Ajan/Şamp. Havuzu', icon: Sparkles, emoji: '🎯' },
    { id: 'chatcmds', label: 'Yayıncı Komutları', icon: Mic, emoji: '💬' },
    { id: 'fps', label: 'FPS & Ping', icon: Flame, emoji: '⚡' },
    { id: 'counter', label: 'Counter Rehberi', icon: ShieldAlert, emoji: '⚔️' },
    { id: 'hof', label: 'Hall of Fame', icon: Trophy, emoji: '🏛️' },
    { id: 'achievements', label: 'Başarımlar', icon: Award, emoji: '🏅' }
  ];

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 font-sans text-white pb-12">
      {/* Achievement Unlock Toast */}
      {unlockToast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-[#151921] border border-[#E5A93C] shadow-2xl flex items-center gap-3 animate-fade-in">
          <div className="text-2xl">{unlockToast.icon}</div>
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-[#E5A93C]">
              Başarım Açıldı! +{unlockToast.xp} XP
            </div>
            <div className="text-xs font-bold text-white">{unlockToast.title}</div>
          </div>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-xl bg-[#151921] border border-white/[0.08]">
        <div className="space-y-1 pl-3 border-l-2 border-[#E63946]">
          <div className="flex items-center gap-2">
            <span className="text-[10px] px-2 py-0.5 rounded bg-[#E63946]/15 text-[#F04D59] border border-[#E63946]/35 font-black uppercase tracking-wider">
              WINGMAN PRO LAB
            </span>
            <span className="text-[11px] text-slate-400 font-semibold">
              Seviye {levelInfo.level} • {levelInfo.totalXp} XP
            </span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            Espor Oyuncu Stüdyosu &amp; Akıllı Araçlar
          </h1>
          <p className="text-xs text-slate-400">
            Sesli AI Spiker &amp; Roast, Pro DNA, Draft Sihirbazı, 10 Kişilik Dengeli 5v5, Tilt Kalkanı ve Başarımlar tek merkezde.
          </p>
        </div>

        {/* Mini XP Pill */}
        <button
          type="button"
          onClick={() => setActiveTool('achievements')}
          className="flex items-center gap-3 px-4 py-2.5 rounded-lg bg-[#090B0E] border border-white/10 hover:border-[#E5A93C]/50 transition cursor-pointer"
        >
          <div className="w-9 h-9 rounded-md bg-[#E5A93C]/15 border border-[#E5A93C]/40 flex items-center justify-center font-black text-[#E5A93C] text-sm">
            Lv.{levelInfo.level}
          </div>
          <div className="text-left min-w-[130px]">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-white">{achievementState.unlockedIds.length}/{ACHIEVEMENT_CATALOG.length} Başarım</span>
              <span className="text-[#E5A93C]">{levelInfo.progressPct}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-white/10 mt-1 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#E63946] to-[#E5A93C]"
                style={{ width: `${levelInfo.progressPct}%` }}
              />
            </div>
          </div>
        </button>
      </div>

      {/* 6-Tool Tab Bar */}
      <div className="flex flex-wrap gap-2">
        {TOOLS.map((t) => {
          const isActive = activeTool === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTool(t.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer border ${
                isActive
                  ? 'bg-[#1C212B] text-white border-[#E63946] shadow-md'
                  : 'bg-[#151921] text-slate-400 border-white/[0.07] hover:text-white hover:bg-[#1A1F29]'
              }`}
            >
              <span>{t.emoji}</span>
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Arena Tabs: Aim & Reflex, 1v1 Friend VS, Skin Loadout VP, Daily Quests */}
      <ProLabArenaTabs activeTool={activeTool} />

      {/* Extended Pro Tools: Bracket, eDPI/Setup, Season Report Card, Strat Roulette, Focus Audio */}
      <ProLabExtraTabs activeTool={activeTool} isAnnualPro={isAnnualPro} onOpenPremium={onOpenPremium} />

      {/* Companion Tools: 2nd-Screen Timers, Rank Goal, Duo LFG Card, VOD Notebook */}
      <ProLabCompanionTabs
        activeTool={activeTool}
        isPro={Boolean(license?.isPro)}
        isAnnualPro={isAnnualPro}
        onOpenPremium={onOpenPremium}
      />

      {/* Growth Tools: Climb Journal Mistake Counter, Agent/Champ Pool Builder, Streamer Chat Commands */}
      <ProLabGrowthTabs
        activeTool={activeTool}
        isPro={Boolean(license?.isPro)}
        isAnnualPro={isAnnualPro}
        onOpenPremium={onOpenPremium}
      />

      {/* Master Tools: FPS & Ping Optimizer, 5s Counter Guide, Hall of Fame Trophy Room */}
      <ProLabMasterTabs
        activeTool={activeTool}
        isAnnualPro={isAnnualPro}
        onOpenPremium={onOpenPremium}
      />

      {/* ================================================================== */}
      {/* TAB 1: AI ESPOR SPİKERİ & ROAST MODU                               */}
      {/* ================================================================== */}
      {activeTool === 'caster' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
              <Mic className="w-4 h-4 text-[#F04D59]" />
              <span>Maç Bilgilerini Gir</span>
            </h2>

            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'roast', label: '🔥 Roast Modu', annual: false },
                { id: 'caster', label: '🏆 Spiker Modu', annual: false },
                { id: 'analyst', label: '🧠 Pro Analist', annual: false },
                { id: 'coach', label: '📢 Sert Koç', annual: true },
                { id: 'streamer', label: '🌙 Gece Yayını', annual: true },
                { id: 'sensei', label: '🧘 Sensei', annual: true }
              ].map((p) => {
                const locked = p.annual && !isAnnualPro;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setCasterPersona(p.id)}
                    className={`py-2 px-2 rounded-md text-[11px] font-bold border transition cursor-pointer flex items-center justify-center gap-1 ${
                      casterPersona === p.id
                        ? p.annual
                          ? 'bg-[#E5A93C]/20 border-[#E5A93C] text-[#E5A93C]'
                          : 'bg-[#E63946]/20 border-[#E63946] text-white'
                        : 'bg-[#090B0E] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>{p.label}</span>
                    {locked && <span className="text-[9px] text-[#E5A93C]">👑</span>}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {['valorant', 'lol'].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setCasterGame(g);
                    setCasterAgent(g === 'lol' ? 'Ahri' : 'Jett');
                  }}
                  className={`py-1.5 rounded-md text-xs font-bold border transition cursor-pointer ${
                    casterGame === g
                      ? 'bg-[#1C212B] border-white/30 text-white'
                      : 'bg-[#090B0E] border-white/10 text-slate-400'
                  }`}
                >
                  {g === 'valorant' ? 'VALORANT' : 'League of Legends'}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-400 font-semibold block mb-1">Oyuncu Adı</label>
                <input
                  type="text"
                  value={casterName}
                  onChange={(e) => setCasterName(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-[#090B0E] border border-white/10 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 font-semibold block mb-1">
                  {casterGame === 'lol' ? 'Şampiyon' : 'Ajan'}
                </label>
                <input
                  type="text"
                  value={casterAgent}
                  onChange={(e) => setCasterAgent(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-[#090B0E] border border-white/10 text-xs text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Kill</label>
                <input type="number" min="0" max="60" value={casterKills} onChange={(e) => setCasterKills(e.target.value)} className="w-full px-2.5 py-1.5 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Death</label>
                <input type="number" min="0" max="60" value={casterDeaths} onChange={(e) => setCasterDeaths(e.target.value)} className="w-full px-2.5 py-1.5 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Assist</label>
                <input type="number" min="0" max="60" value={casterAssists} onChange={(e) => setCasterAssists(e.target.value)} className="w-full px-2.5 py-1.5 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">HS %</label>
                <input type="number" min="0" max="100" value={casterHs} onChange={(e) => setCasterHs(e.target.value)} className="w-full px-2.5 py-1.5 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCasterResult('VICTORY')}
                className={`py-2 rounded-md text-xs font-bold border cursor-pointer ${
                  casterResult === 'VICTORY'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    : 'bg-[#090B0E] border-white/10 text-slate-400'
                }`}
              >
                ZAFER (WIN)
              </button>
              <button
                type="button"
                onClick={() => setCasterResult('DEFEAT')}
                className={`py-2 rounded-md text-xs font-bold border cursor-pointer ${
                  casterResult === 'DEFEAT'
                    ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                    : 'bg-[#090B0E] border-white/10 text-slate-400'
                }`}
              >
                BOZGUN (LOSS)
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 rounded-xl bg-gradient-to-br from-[#1A1F2B] via-[#151921] to-[#11151C] border border-[#E63946]/35 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] px-2.5 py-1 rounded bg-[#E63946]/20 text-[#F04D59] border border-[#E63946]/40 font-black tracking-wider">
                  {casterOutput.tag}
                </span>
                <span className="text-xs font-mono text-slate-400">
                  {casterKills}/{casterDeaths}/{casterAssists} • {casterAgent}
                </span>
              </div>
              <h3 className="text-xl font-black text-white leading-snug">{casterOutput.headline}</h3>
              <div className="p-4 rounded-xl bg-[#090B0E]/90 border border-white/10 text-sm text-slate-200 leading-relaxed italic">
                &ldquo;{casterOutput.script}&rdquo;
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={handleSpeakCaster}
                className={`px-4 py-2.5 rounded-lg text-xs font-black flex items-center gap-2 transition cursor-pointer ${
                  isSpeaking
                    ? 'bg-amber-500 text-black'
                    : 'bg-[#E63946] hover:bg-[#CF2E3B] text-white'
                }`}
              >
                {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{isSpeaking ? 'Sesi Durdur' : '🎙️ Sesli Dinle (Türkçe)'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyCaster}
                className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-white flex items-center gap-2 transition cursor-pointer"
              >
                {copiedCaster ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedCaster ? 'Discord / Reels İçin Kopyalandı!' : 'Paylaşılabilir Metni Kopyala'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 2: HANGİ PRO GİBİ OYNUYORSUN? (PLAYSTYLE DNA)                  */}
      {/* ================================================================== */}
      {activeTool === 'dna' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
              <Dna className="w-4 h-4 text-cyan-400" />
              <span>Oyun Tarzı Verilerin</span>
            </h2>

            <div className="grid grid-cols-2 gap-2">
              {['valorant', 'lol'].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setDnaGame(g);
                    setDnaKd(g === 'lol' ? 3.5 : 1.22);
                    setDnaSecond(g === 'lol' ? 8.2 : 27);
                    triggerUnlock('pro_dna_match');
                  }}
                  className={`py-2 rounded-md text-xs font-bold border cursor-pointer ${
                    dnaGame === g ? 'bg-cyan-500/20 border-cyan-400 text-white' : 'bg-[#090B0E] border-white/10 text-slate-400'
                  }`}
                >
                  {g === 'valorant' ? 'VALORANT Proları' : 'LoL Proları'}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-semibold">{dnaGame === 'lol' ? 'KDA Oranın' : 'K/D Oranın'}</span>
                  <span className="font-mono font-bold text-cyan-400">{dnaKd}</span>
                </div>
                <input
                  type="range"
                  min={dnaGame === 'lol' ? 1.0 : 0.6}
                  max={dnaGame === 'lol' ? 6.0 : 1.8}
                  step="0.05"
                  value={dnaKd}
                  onChange={(e) => {
                    setDnaKd(e.target.value);
                    triggerUnlock('pro_dna_match');
                  }}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-semibold">{dnaGame === 'lol' ? 'Dakika Başı Minyon (CS/dk)' : 'Headshot Oranı (%HS)'}</span>
                  <span className="font-mono font-bold text-cyan-400">{dnaGame === 'lol' ? dnaSecond : `%${dnaSecond}`}</span>
                </div>
                <input
                  type="range"
                  min={dnaGame === 'lol' ? 1.5 : 10}
                  max={dnaGame === 'lol' ? 11.0 : 45}
                  step={dnaGame === 'lol' ? 0.2 : 1}
                  value={dnaSecond}
                  onChange={(e) => {
                    setDnaSecond(e.target.value);
                    triggerUnlock('pro_dna_match');
                  }}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-semibold">Agresiflik / İlk Temas Skoru</span>
                  <span className="font-mono font-bold text-cyan-400">{dnaAgg}/100</span>
                </div>
                <input
                  type="range"
                  min="40"
                  max="100"
                  step="1"
                  value={dnaAgg}
                  onChange={(e) => {
                    setDnaAgg(e.target.value);
                    triggerUnlock('pro_dna_match');
                  }}
                  className="w-full accent-cyan-400"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {dnaMatches[0] && (
              <div className="p-5 rounded-xl bg-gradient-to-br from-cyan-500/15 via-[#151921] to-[#101318] border border-cyan-400/40 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-wider text-cyan-300">
                      EN YÜKSEK PRO EŞLEŞMEN
                    </div>
                    <h3 className="text-2xl font-black text-white mt-0.5">
                      %{dnaMatches[0].matchPct} {dnaMatches[0].name} DNA&apos;sı
                    </h3>
                    <p className="text-xs text-slate-300 font-semibold">
                      {dnaMatches[0].team} • {dnaMatches[0].role} — {dnaMatches[0].archetype}
                    </p>
                  </div>
                  <div className="w-16 h-16 rounded-full bg-cyan-500/20 border-2 border-cyan-400 flex items-center justify-center text-xl font-black text-cyan-300">
                    %{dnaMatches[0].matchPct}
                  </div>
                </div>

                <p className="text-xs text-slate-200 bg-[#090B0E]/80 p-3 rounded-lg border border-white/10">
                  💡 <strong>Pro Tavsiyesi:</strong> {dnaMatches[0].tip}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(dnaMatches[0].agents || dnaMatches[0].pool || []).map((x) => (
                      <span key={x} className="px-2.5 py-1 rounded bg-white/10 text-xs font-bold text-white">
                        {x}
                      </span>
                    ))}
                  </div>
                  {dnaMatches[0].crosshair && (
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(dnaMatches[0].crosshair);
                        setCopiedProCode(dnaMatches[0].id);
                        triggerUnlock('pro_dna_match');
                        setTimeout(() => setCopiedProCode(''), 2000);
                      }}
                      className="px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-black flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedProCode === dnaMatches[0].id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedProCode === dnaMatches[0].id ? 'Crosshair Kopyalandı!' : `${dnaMatches[0].name} Crosshair Kopyala`}</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {dnaMatches.slice(1).map((pro) => (
                <div key={pro.id} className="p-3 rounded-lg bg-[#151921] border border-white/[0.07]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-white">{pro.name}</span>
                    <span className="text-xs font-mono font-bold text-cyan-400">%{pro.matchPct}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5 truncate">{pro.team}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 3: CANLI PICK / KOMPOZİSYON SİHİRBAZI (DRAFT CO-PILOT)         */}
      {/* ================================================================== */}
      {activeTool === 'draft' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
                <Bot className="w-4 h-4 text-[#E5A93C]" />
                <span>Takım Kompozisyonunu Seç</span>
              </h2>
              <div className="flex gap-1.5">
                {['valorant', 'lol'].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setDraftGame(g)}
                    className={`px-3 py-1 rounded text-xs font-bold border cursor-pointer ${
                      draftGame === g ? 'bg-[#E5A93C]/20 border-[#E5A93C] text-[#E5A93C]' : 'bg-[#090B0E] border-white/10 text-slate-400'
                    }`}
                  >
                    {g === 'valorant' ? 'VALORANT' : 'LoL'}
                  </button>
                ))}
              </div>
            </div>

            {draftGame === 'valorant' ? (
              <>
                <div>
                  <label className="text-[11px] text-slate-400 font-bold block mb-1.5">Harita Seçimi</label>
                  <div className="flex flex-wrap gap-1.5">
                    {VAL_MAPS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setDraftMap(m);
                          triggerUnlock('draft_master');
                        }}
                        className={`px-2.5 py-1 rounded text-xs font-bold border cursor-pointer ${
                          draftMap === m ? 'bg-[#E63946] border-[#E63946] text-white' : 'bg-[#090B0E] border-white/10 text-slate-300'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 font-bold block mb-1.5">
                    Takım Arkadaşlarının Seçtiği Ajanlar (En fazla 4 — Seçili: {allyAgents.length}/4)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {VAL_AGENTS.map((a) => {
                      const active = allyAgents.includes(a.name);
                      return (
                        <button
                          key={a.name}
                          type="button"
                          onClick={() => toggleAllyAgent(a.name)}
                          className={`px-2.5 py-1 rounded text-xs font-bold border cursor-pointer transition ${
                            active
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                              : 'bg-[#090B0E] border-white/10 text-slate-300 hover:border-white/25'
                          }`}
                        >
                          {a.name} <span className="text-[10px] opacity-60">({a.role[0]})</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-[11px] text-slate-400 font-bold block mb-1.5">Oynadığın Koridor</label>
                  <div className="flex flex-wrap gap-2">
                    {LOL_LANES.map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => {
                          setLolLane(l);
                          triggerUnlock('draft_master');
                        }}
                        className={`px-3 py-1.5 rounded text-xs font-bold border cursor-pointer ${
                          lolLane === l ? 'bg-[#E5A93C] text-black border-[#E5A93C]' : 'bg-[#090B0E] border-white/10 text-slate-300'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input type="checkbox" checked={lolNeedAp} onChange={(e) => setLolNeedAp(e.target.checked)} className="accent-[#E5A93C]" />
                    <span>Takımda AP (Büyü Hasarı) eksik</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input type="checkbox" checked={lolNeedEngage} onChange={(e) => setLolNeedEngage(e.target.checked)} className="accent-[#E5A93C]" />
                    <span>Takımda savaş başlatıcı (Engage / CC) eksik</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#E5A93C]">
              ✨ Bu Maç İçin En İyi 3 Seçim Önerisi
            </h3>
            {(draftGame === 'valorant' ? valDraftRecs : lolDraftRecs).map((rec, i) => (
              <div
                key={rec.name}
                className={`p-4 rounded-xl border ${
                  i === 0 ? 'bg-[#1C212B] border-[#E5A93C]/60' : 'bg-[#151921] border-white/[0.08]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-md bg-[#E5A93C]/20 text-[#E5A93C] font-black text-xs flex items-center justify-center">
                      #{i + 1}
                    </span>
                    <div>
                      <div className="text-sm font-black text-white">{rec.name}</div>
                      <div className="text-[11px] text-slate-400">
                        {draftGame === 'valorant' ? `${rec.role} • ${draftMap}` : `${rec.lane} • ${rec.damage}`}
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-black">
                    %{draftGame === 'valorant' ? rec.winProb : rec.wr} Kazanma Uyumu
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">{rec.reason}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 4: 10 KİŞİLİK DENGELİ 5v5 & ÖZEL LİG KURUCU                    */}
      {/* ================================================================== */}
      {activeTool === 'custom5v5' && (
        <div className="space-y-5">
          <div className="p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#F04D59]" />
                  <span>10 Kişilik Lobi Oyuncuları (Elo + K/D Dengeleyici)</span>
                </h2>
                <p className="text-xs text-slate-400">
                  10 arkadaşının adını ve rankını gir, tek tıkla matematiksel olarak en dengeli 5v5 takımları kur!
                </p>
              </div>
              <button
                type="button"
                onClick={handleBalance5v5}
                className="px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#CF2E3B] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Takımları Dengele (5v5 Kur)</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {customPlayers.map((p, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-[#090B0E] border border-white/10 space-y-1.5">
                  <input
                    type="text"
                    value={p.name}
                    onChange={(e) => {
                      const next = [...customPlayers];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setCustomPlayers(next);
                    }}
                    className="w-full px-2 py-1 rounded bg-[#151921] border border-white/10 text-xs font-bold text-white"
                  />
                  <div className="flex gap-1.5">
                    <select
                      value={p.rank}
                      onChange={(e) => {
                        const next = [...customPlayers];
                        next[idx] = { ...next[idx], rank: e.target.value };
                        setCustomPlayers(next);
                      }}
                      className="flex-1 px-1.5 py-1 rounded bg-[#151921] border border-white/10 text-[11px] text-slate-200"
                    >
                      {RANKS_LIST.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step="0.05"
                      min="0.4"
                      max="3.0"
                      value={p.kd}
                      onChange={(e) => {
                        const next = [...customPlayers];
                        next[idx] = { ...next[idx], kd: e.target.value };
                        setCustomPlayers(next);
                      }}
                      className="w-14 px-1.5 py-1 rounded bg-[#151921] border border-white/10 text-[11px] text-cyan-300 font-mono"
                      title="K/D"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {balancedResult && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {[
                { key: 'A', title: '🔵 TAKIM A (Savunan)', avg: balancedResult.avgA, list: balancedResult.teamA, accent: 'border-cyan-500/40' },
                { key: 'B', title: '🔴 TAKIM B (Saldıran)', avg: balancedResult.avgB, list: balancedResult.teamB, accent: 'border-[#E63946]/40' }
              ].map((team) => (
                <div key={team.key} className={`p-4 rounded-xl bg-[#151921] border ${team.accent} space-y-3`}>
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-white">{team.title}</h3>
                    <span className="text-xs font-mono text-slate-300">
                      Ort. Güç: <strong>{team.avg}</strong> • Denge: <strong className="text-emerald-400">%{balancedResult.fairnessPct}</strong>
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {team.list.map((pl) => (
                      <div key={pl.id} className="flex items-center justify-between px-3 py-2 rounded bg-[#090B0E] border border-white/5 text-xs">
                        <span className="font-bold text-white">{pl.name}</span>
                        <span className="text-slate-400">{pl.rank} • <span className="text-cyan-400 font-mono">{pl.kd} K/D</span></span>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRecordWinner(team.key)}
                    className="w-full py-2 rounded-lg bg-white/10 hover:bg-emerald-500 hover:text-black text-xs font-black transition cursor-pointer"
                  >
                    🏆 Takım {team.key} Kazandı — Lige Kaydet (+25 Puan)
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Group Custom Leaderboard */}
          <div className="p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#E5A93C]" />
                <span>Arkadaş Grubu Özel Liderlik Tablosu ({leagueData.matchesPlayed} Maç)</span>
              </h3>
              <select
                value={selectedMvp}
                onChange={(e) => setSelectedMvp(e.target.value)}
                className="px-3 py-1.5 rounded bg-[#090B0E] border border-white/10 text-xs text-slate-200"
              >
                <option value="">Maç MVP&apos;si Seç (Opsiyonel +10 Puan)</option>
                {customPlayers.map((p, i) => (
                  <option key={i} value={p.name}>{p.name}</option>
                ))}
              </select>
            </div>
            {leagueData.standings.length === 0 ? (
              <p className="text-xs text-slate-400">Henüz kayıtlı 5v5 özel maç yok. Yukarıdan kazanan takımı kaydettiğinde grubunun sıralaması otomatik oluşur!</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400">
                      <th className="py-2 px-2">#</th>
                      <th className="py-2 px-2">Oyuncu</th>
                      <th className="py-2 px-2">Rank</th>
                      <th className="py-2 px-2 text-center">G / M</th>
                      <th className="py-2 px-2 text-center">MVP</th>
                      <th className="py-2 px-2 text-right">Puan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {leagueData.standings.map((row, i) => (
                      <tr key={row.name}>
                        <td className="py-2 px-2 font-black text-[#E5A93C]">#{i + 1}</td>
                        <td className="py-2 px-2 font-bold text-white">{row.name}</td>
                        <td className="py-2 px-2 text-slate-400">{row.rank}</td>
                        <td className="py-2 px-2 text-center font-mono">{row.wins}G - {row.losses}M</td>
                        <td className="py-2 px-2 text-center text-amber-300 font-bold">{row.mvps}</td>
                        <td className="py-2 px-2 text-right font-black text-emerald-400">{row.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 5: TİLT DEDEKTÖRÜ & MENTAL KALKAN                              */}
      {/* ================================================================== */}
      {activeTool === 'tilt' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>Son 5 Maç Formun (Tıkla Değiştir)</span>
            </h2>

            <div className="grid grid-cols-5 gap-2">
              {recentOutcomes.map((res, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    const next = [...recentOutcomes];
                    next[idx] = next[idx] === 'W' ? 'L' : 'W';
                    setRecentOutcomes(next);
                    triggerUnlock('tilt_shield');
                  }}
                  className={`py-3 rounded-lg font-black text-sm border transition cursor-pointer ${
                    res === 'W'
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                      : 'bg-rose-500/20 border-rose-400 text-rose-300'
                  }`}
                >
                  {res === 'W' ? 'WIN' : 'LOSS'}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-400 font-semibold block mb-1">Ort. Kill: {tiltKills}</label>
                <input type="range" min="3" max="35" value={tiltKills} onChange={(e) => setTiltKills(e.target.value)} className="w-full accent-emerald-400" />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 font-semibold block mb-1">Ort. Ölüm: {tiltDeaths}</label>
                <input type="range" min="3" max="30" value={tiltDeaths} onChange={(e) => setTiltDeaths(e.target.value)} className="w-full accent-rose-400" />
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-[#090B0E] border border-white/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Timer className="w-4 h-4 text-cyan-400" />
                  <span>Mental Mola Sayacı</span>
                </span>
                <span className="text-lg font-mono font-black text-cyan-400">{formatTimer(breakSeconds)}</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setBreakSeconds(300);
                    triggerUnlock('tilt_shield');
                  }}
                  className="flex-1 py-1.5 rounded bg-white/10 hover:bg-white/15 text-xs font-bold cursor-pointer"
                >
                  5 Dk Mola
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBreakSeconds(600);
                    triggerUnlock('tilt_shield');
                  }}
                  className="flex-1 py-1.5 rounded bg-[#E63946] hover:bg-[#CF2E3B] text-xs font-bold cursor-pointer"
                >
                  10 Dk Mola
                </button>
                {breakSeconds > 0 && (
                  <button type="button" onClick={() => setBreakSeconds(0)} className="px-3 py-1.5 rounded bg-white/5 text-xs text-slate-400 cursor-pointer">
                    Sıfırla
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 rounded-xl bg-[#151921] border border-white/[0.08] flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-black" style={{ color: tiltAnalysis.color }}>
                  {tiltAnalysis.label}
                </span>
                <span className="text-3xl font-black font-mono" style={{ color: tiltAnalysis.color }}>
                  %{tiltAnalysis.risk}
                </span>
              </div>

              <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full transition-all duration-300"
                  style={{ width: `${tiltAnalysis.risk}%`, backgroundColor: tiltAnalysis.color }}
                />
              </div>

              <p className="text-sm text-slate-200 leading-relaxed bg-[#090B0E] p-4 rounded-xl border border-white/10">
                {tiltAnalysis.advice}
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-white/[0.04] border border-white/10 text-xs font-bold text-slate-200 flex items-center justify-between">
              <span>⚡ Önerilen Aksiyon: {tiltAnalysis.action}</span>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 7: PAYLAŞILABİLİR HD ESPOR KARTI STÜDYOSU (PNG İNDİR)          */}
      {/* ================================================================== */}
      {activeTool === 'card' && (() => {
        const activeCardTheme = ESPORTS_CARD_THEMES.find((t) => t.id === cardThemeId) || ESPORTS_CARD_THEMES[0];
        const cardLocked = activeCardTheme.tier === 'annual' && !isAnnualPro;

        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
              <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#E5A93C]" />
                <span>Paylaşılabilir Espor Kartı Stüdyosu (Story &amp; Discord)</span>
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-slate-400 font-bold block mb-1">Oyuncu / Riot ID</label>
                  <input value={cardName} onChange={(e) => setCardName(e.target.value)} className="w-full px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 font-bold block mb-1">Oyun</label>
                  <select value={cardGame} onChange={(e) => setCardGame(e.target.value)} className="w-full px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white">
                    <option value="VALORANT">VALORANT</option>
                    <option value="LEAGUE OF LEGENDS">LEAGUE OF LEGENDS</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 font-bold block mb-1">Rank</label>
                  <input value={cardRank} onChange={(e) => setCardRank(e.target.value)} className="w-full px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 font-bold block mb-1">Main Ajan / Şampiyon</label>
                  <input value={cardMain} onChange={(e) => setCardMain(e.target.value)} className="w-full px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[11px] text-slate-400 font-bold block mb-1">K/D</label>
                  <input value={cardKd} onChange={(e) => setCardKd(e.target.value)} className="w-full px-2.5 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 font-bold block mb-1">HS% / CS</label>
                  <input value={cardHs} onChange={(e) => setCardHs(e.target.value)} className="w-full px-2.5 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 font-bold block mb-1">Win Rate</label>
                  <input value={cardWr} onChange={(e) => setCardWr(e.target.value)} className="w-full px-2.5 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] text-slate-400 font-bold block">Kart Teması Seç</label>
                <div className="grid grid-cols-2 gap-2">
                  {ESPORTS_CARD_THEMES.map((ct) => {
                    const isLocked = ct.tier === 'annual' && !isAnnualPro;
                    return (
                      <button
                        key={ct.id}
                        type="button"
                        onClick={() => setCardThemeId(ct.id)}
                        className={`p-2.5 rounded-lg border text-left text-xs font-bold transition cursor-pointer flex items-center justify-between ${
                          cardThemeId === ct.id ? 'bg-[#1C212B] border-white/40 text-white' : 'bg-[#090B0E] border-white/10 text-slate-300'
                        }`}
                      >
                        <span className="truncate">{ct.name}</span>
                        {isLocked && <Lock className="w-3.5 h-3.5 text-[#E5A93C] flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {cardLocked ? (
                <button
                  type="button"
                  onClick={onOpenPremium}
                  className="w-full py-3 rounded-lg bg-[#E5A93C] hover:bg-[#d4972a] text-black text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Crown className="w-4 h-4" />
                  <span>Filigransız HD Temayı Yıllık Pro ile Aç</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    downloadEsportsCardPng({
                      playerName: cardName,
                      game: cardGame,
                      rank: cardRank,
                      kd: cardKd,
                      hsOrCs: cardHs,
                      winRate: cardWr,
                      mainPick: cardMain,
                      themeId: cardThemeId
                    })
                  }
                  className="w-full py-3 rounded-lg bg-[#E63946] hover:bg-[#CF2E3B] text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>HD PNG Olarak İndir (1080×1350)</span>
                </button>
              )}
            </div>

            {/* Live Card Preview */}
            <div className="lg:col-span-6 flex items-center justify-center">
              <div
                className="w-full max-w-sm rounded-2xl p-6 border-2 shadow-2xl space-y-5"
                style={{
                  background: `linear-gradient(155deg, ${activeCardTheme.bg1}, ${activeCardTheme.bg2})`,
                  borderColor: activeCardTheme.accent
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-[10px] font-black px-2.5 py-1 rounded uppercase tracking-wider"
                    style={{ backgroundColor: `${activeCardTheme.accent}25`, color: activeCardTheme.secondary }}
                  >
                    {cardGame} • MVP KARTI
                  </span>
                  {!activeCardTheme.watermark && (
                    <span className="text-[10px] font-black text-[#E5A93C]">👑 FİLİGRANSIZ HD</span>
                  )}
                </div>

                <div>
                  <div className="text-2xl font-black text-white truncate">{cardName}</div>
                  <div className="text-xs font-bold mt-0.5" style={{ color: activeCardTheme.secondary }}>
                    {cardRank} • Main: {cardMain}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { l: 'K/D', v: cardKd },
                    { l: 'HS / CS', v: cardHs },
                    { l: 'WIN RATE', v: cardWr }
                  ].map((s) => (
                    <div key={s.l} className="p-3 rounded-lg bg-white/[0.05] border border-white/10 text-center">
                      <div className="text-[9px] text-slate-400 font-bold">{s.l}</div>
                      <div className="text-sm font-black text-white mt-1">{s.v}</div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px]">
                  <span className="font-black text-white">WINGMAN.GG</span>
                  <span className="text-slate-400">
                    {activeCardTheme.watermark ? 'wingman-gg.vercel.app' : 'PRO ESPOR KARTI'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ================================================================== */}
      {/* TAB 8: ÇOKLU RIOT HESABI TAKİBİ & ÖZEL PRO TEMALAR                 */}
      {/* ================================================================== */}
      {activeTool === 'accounts' && (() => {
        const PRO_THEMES = [
          { id: 'crimson', name: 'Wingman Kızılı', tier: 'free', color: '#e63946' },
          { id: 'cyber', name: 'Siber Mavi', tier: 'free', color: '#06b6d4' },
          { id: 'gold', name: 'Altın Şampiyon', tier: 'free', color: '#e5a93c' },
          { id: 'oled', name: 'Saf Siyah OLED', tier: 'annual', color: '#38bdf8' },
          { id: 'tokyo', name: 'Neon Tokyo', tier: 'annual', color: '#f43f5e' },
          { id: 'radiant', name: 'Radiant Alevi', tier: 'annual', color: '#f59e0b' }
        ];

        const handleAddAccount = (e) => {
          e.preventDefault();
          setAccError('');
          if (!newAccRiotId.trim()) return;
          if (savedAccounts.length >= slotLimit) {
            setAccError(
              slotLimit === 1
                ? 'Ücretsiz üyelikte 1 hesap slotu var. Aylık VIP ile 2, Yıllık Pro ile SINIRSIZ hesap ekleyebilirsin!'
                : 'Aylık VIP’te en fazla 2 hesap eklenebilir. Sınırsız arkadaş & hesap takibi için Yıllık Pro’ya geç!'
            );
            return;
          }
          const next = [
            ...savedAccounts,
            {
              id: `acc-${Date.now()}`,
              riotId: newAccRiotId.trim(),
              game: newAccGame,
              rank: newAccRank,
              kd: newAccKd,
              wr: '54%'
            }
          ];
          setSavedAccounts(next);
          saveSavedAccounts(next);
          setNewAccRiotId('');
        };

        return (
          <div className="space-y-5">
            {/* Pro App Themes */}
            <div className="p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
                    <Palette className="w-4 h-4 text-cyan-400" />
                    <span>Özel Uygulama Temaları</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Standart 3 tema herkese açık; OLED Siyah, Neon Tokyo ve Radiant Alevi Yıllık Pro’ya özel!
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {PRO_THEMES.map((th) => {
                  const locked = th.tier === 'annual' && !isAnnualPro;
                  const active = theme === th.id;
                  return (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => {
                        if (locked) {
                          if (onOpenPremium) onOpenPremium();
                          return;
                        }
                        if (onChangeTheme) onChangeTheme(th.id);
                      }}
                      className={`p-3 rounded-lg border text-left transition cursor-pointer space-y-2 ${
                        active ? 'bg-[#1C212B] border-white/50' : 'bg-[#090B0E] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="w-4 h-4 rounded-full" style={{ backgroundColor: th.color }} />
                        {locked ? (
                          <span className="text-[9px] font-black text-[#E5A93C]">👑 PRO</span>
                        ) : active ? (
                          <span className="text-[9px] font-black text-emerald-400">AKTİF</span>
                        ) : null}
                      </div>
                      <div className="text-xs font-bold text-white truncate">{th.name}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Multi-Account & Friend Tracker */}
            <div className="p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#E5A93C]" />
                    <span>Çoklu Riot Hesabı &amp; Arkadaş Takip Listesi</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Slot Hakkın: <strong className="text-white">{savedAccounts.length} / {slotLimit === Infinity ? 'Sınırsız' : slotLimit}</strong>
                    {' '}• (Ücretsiz: 1 • Aylık VIP: 2 • Yıllık Pro: Sınırsız)
                  </p>
                </div>
              </div>

              <form onSubmit={handleAddAccount} className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                <input
                  value={newAccRiotId}
                  onChange={(e) => setNewAccRiotId(e.target.value)}
                  placeholder="Riot ID (ör. Faker#KR1)"
                  className="sm:col-span-2 px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white"
                />
                <select value={newAccGame} onChange={(e) => setNewAccGame(e.target.value)} className="px-2.5 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white">
                  <option value="valorant">VALORANT</option>
                  <option value="lol">LoL</option>
                </select>
                <input value={newAccRank} onChange={(e) => setNewAccRank(e.target.value)} placeholder="Rank" className="px-2.5 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
                <button type="submit" className="px-3 py-2 rounded bg-[#E63946] hover:bg-[#CF2E3B] text-white text-xs font-black flex items-center justify-center gap-1 cursor-pointer">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Ekle</span>
                </button>
              </form>

              {accError && (
                <div className="p-3 rounded-lg bg-[#E5A93C]/15 border border-[#E5A93C]/40 text-amber-200 text-xs font-bold flex items-center justify-between gap-2">
                  <span>{accError}</span>
                  <button type="button" onClick={onOpenPremium} className="px-3 py-1 rounded bg-[#E5A93C] text-black text-[11px] font-black cursor-pointer flex-shrink-0">
                    Yükselt
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {savedAccounts.map((acc) => (
                  <div key={acc.id} className="p-3.5 rounded-lg bg-[#090B0E] border border-white/10 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-black text-white">{acc.riotId}</div>
                      <div className="text-[11px] text-slate-400">
                        {acc.game.toUpperCase()} • <span className="text-cyan-400 font-bold">{acc.rank}</span> • {acc.kd} K/D
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = savedAccounts.filter((x) => x.id !== acc.id);
                        setSavedAccounts(next);
                        saveSavedAccounts(next);
                      }}
                      className="p-1.5 rounded text-slate-500 hover:text-rose-400 hover:bg-white/5 cursor-pointer"
                      title="Sil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ================================================================== */}
      {/* TAB 6: OYUNCU BAŞARIM & SEVİYE SİSTEMİ (GAMIFICATION)              */}
      {/* ================================================================== */}
      {activeTool === 'achievements' && (
        <div className="space-y-4">
          <div className="p-5 rounded-xl bg-gradient-to-r from-[#1C212B] to-[#151921] border border-[#E5A93C]/35 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-[#E5A93C]/20 border-2 border-[#E5A93C] flex items-center justify-center text-2xl font-black text-[#E5A93C]">
                {levelInfo.level}
              </div>
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-[#E5A93C]">WINGMAN OYUNCU SEVİYESİ</div>
                <div className="text-xl font-black text-white">
                  Seviye {levelInfo.level} • {levelInfo.totalXp} Toplam XP
                </div>
                <div className="text-xs text-slate-400">
                  Sonraki seviye için {levelInfo.xpPerLevel - levelInfo.currentLevelXp} XP daha kazan!
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenPremium}
              className="px-4 py-2 rounded-lg bg-[#E5A93C] hover:bg-[#d4972a] text-black text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Crown className="w-4 h-4" />
              <span>Profil Çerçevelerine Git</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {ACHIEVEMENT_CATALOG.map((ach) => {
              const unlocked = achievementState.unlockedIds.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`p-4 rounded-xl border flex items-start gap-3 transition ${
                    unlocked
                      ? 'bg-[#1C212B] border-[#E5A93C]/45'
                      : 'bg-[#151921] border-white/[0.06] opacity-70'
                  }`}
                >
                  <div className="w-11 h-11 rounded-lg bg-[#090B0E] border border-white/10 flex items-center justify-center text-2xl flex-shrink-0">
                    {ach.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-white truncate">{ach.title}</span>
                      <span className="text-[10px] font-mono font-bold text-[#E5A93C]">+{ach.xp} XP</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-snug">{ach.desc}</p>
                    <div className="mt-2">
                      {unlocked ? (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold">
                          ✓ Kazanıldı
                        </span>
                      ) : (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-400 font-bold">
                          🔒 Kilitli
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
