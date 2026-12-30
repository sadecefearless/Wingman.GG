import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  Lock,
  Search,
  Star
} from 'lucide-react';
import { APP_CONFIG } from '../config';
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

const PROLAB_VOICES = [
  { id: 'Puck', label: '🎙️ Puck (Canlı Espor Spikeri)' },
  { id: 'Fenrir', label: '🔥 Fenrir (Derin / Sert Roast)' },
  { id: 'Kore', label: '⚡ Kore (Enerjik Kadın)' },
  { id: 'Aoede', label: '🌙 Aoede (Doğal & Akıcı)' }
];

function pcmBase64ToWavUrl(base64Pcm, sampleRate = 24000) {
  const bin = atob(base64Pcm);
  const pcmLen = bin.length;
  const buffer = new ArrayBuffer(44 + pcmLen);
  const view = new DataView(buffer);
  const writeStr = (off, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + pcmLen, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, pcmLen, true);
  for (let i = 0; i < pcmLen; i++) view.setUint8(44 + i, bin.charCodeAt(i));
  return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
}

export default function ProLabView({
  initialTab = 'caster',
  license,
  valProfile,
  lolProfile,
  lolLcuStatus,
  valClientLive,
  onOpenPremium,
  theme = 'crimson',
  onChangeTheme,
  lang = 'tr'
}) {
  const isEn = lang === 'en';
  const [activeTool, setActiveTool] = useState(initialTab);
  const [toolCategory, setToolCategory] = useState('all');
  const [toolSearch, setToolSearch] = useState('');
  const [favTools, setFavTools] = useState(() => {
    try {
      const arr = JSON.parse(localStorage.getItem('wingman_prolab_favs_v1') || '["caster","aim","timers"]');
      return Array.isArray(arr) ? arr : ['caster', 'aim', 'timers'];
    } catch {
      return ['caster', 'aim', 'timers'];
    }
  });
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

  // 1. AI Caster & Roast state (auto-synced from Riot profile or linked Riot ID)
  const linkedRiotId = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem('wingman_linked_account_v1') || '{}');
      return saved.riotId || '';
    } catch {
      return '';
    }
  })();

  const [casterGame, setCasterGame] = useState('valorant');
  const [casterPersona, setCasterPersona] = useState('roast');
  const [casterRiotInput, setCasterRiotInput] = useState(() => {
    if (valProfile?.name && valProfile?.tag) return `${valProfile.name}#${valProfile.tag}`;
    if (lolProfile?.name && lolProfile?.tag) return `${lolProfile.name}#${lolProfile.tag}`;
    return linkedRiotId || '';
  });
  const [casterName, setCasterName] = useState(() => {
    if (valProfile?.name) return valProfile.name;
    if (lolProfile?.name) return lolProfile.name;
    if (linkedRiotId) return linkedRiotId.split('#')[0];
    if (license?.googleEmail) return license.googleEmail.split('@')[0];
    return 'Oyuncu';
  });
  const [casterAgent, setCasterAgent] = useState('Jett');
  const [casterKills, setCasterKills] = useState(11);
  const [casterDeaths, setCasterDeaths] = useState(17);
  const [casterAssists, setCasterAssists] = useState(4);
  const [casterHs, setCasterHs] = useState(19);
  const [casterCs, setCasterCs] = useState(178);
  const [casterResult, setCasterResult] = useState('DEFEAT');
  const [casterSyncBusy, setCasterSyncBusy] = useState(false);
  const [casterSyncNote, setCasterSyncNote] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [casterVoice, setCasterVoice] = useState(() => localStorage.getItem('wingman_prolab_voice') || 'Puck');
  const [casterVoiceStatus, setCasterVoiceStatus] = useState('');
  const [casterVariation, setCasterVariation] = useState(0);
  const [aiCustomScript, setAiCustomScript] = useState('');
  const [aiGenBusy, setAiGenBusy] = useState(false);
  const [copiedCaster, setCopiedCaster] = useState(false);
  const casterAudioRef = useRef(null);
  const casterAudioCacheRef = useRef({});
  const lastClientPhaseRef = useRef('');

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
    const base = (APP_CONFIG.BACKEND_URL || '').replace(/\/+$/, '');
    fetch(`${base}/api/license`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'track-event', event: 'prolab', tool: activeTool })
    }).catch(() => {});
  }, [activeTool]);

  const toggleFavTool = (e, id) => {
    e.stopPropagation();
    setFavTools((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try { localStorage.setItem('wingman_prolab_favs_v1', JSON.stringify(next)); } catch (_) {}
      return next;
    });
  };

  useEffect(() => {
    if (license?.isPro) triggerUnlock('vip_club');
  }, [license?.isPro]);

  useEffect(() => {
    if (breakSeconds <= 0) return;
    const t = setInterval(() => setBreakSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [breakSeconds]);

  const applyProfileToCaster = (game, profile) => {
    if (!profile) return false;
    if (profile.name) setCasterName(profile.name);
    const last = profile.recentMatches?.[0];
    if (!last) return false;
    const parts = String(last.kda || '').split('/').map((s) => parseInt(s.trim(), 10));
    if (parts.length === 3 && !parts.some(Number.isNaN)) {
      setCasterKills(parts[0]);
      setCasterDeaths(parts[1]);
      setCasterAssists(parts[2]);
    } else if (last.kills !== undefined) {
      setCasterKills(Number(last.kills) || 0);
      setCasterDeaths(Number(last.deaths) || 0);
      setCasterAssists(Number(last.assists) || 0);
    }
    if (game === 'lol') {
      setCasterAgent(last.champion || 'Ahri');
      setCasterCs(Number(last.cs) || 175);
    } else {
      setCasterAgent(last.agent || 'Jett');
      const hsVal = parseInt(String(last.hs || profile.stats?.headshotPct || 22), 10);
      setCasterHs(Number.isNaN(hsVal) ? 22 : hsVal);
    }
    setCasterResult(last.result === 'VICTORY' || last.win ? 'VICTORY' : 'DEFEAT');
    setCasterSyncNote(`✓ ${profile.name}#${profile.tag || 'TR1'} son ${game === 'lol' ? 'LoL' : 'Valorant'} maçı yüklendi!`);
    return true;
  };

  useEffect(() => {
    if (casterGame === 'lol' && lolProfile) {
      applyProfileToCaster('lol', lolProfile);
    } else if (casterGame === 'valorant' && valProfile) {
      applyProfileToCaster('valorant', valProfile);
    }
  }, [casterGame, valProfile, lolProfile]);

  // Live Desktop Game Client Auto-Sync (LoL LCU & Valorant Local Client)
  const liveClientBanner = useMemo(() => {
    if (lolLcuStatus?.connected) {
      const id = lolLcuStatus.summonerName
        ? `${lolLcuStatus.summonerName}${lolLcuStatus.summonerTag ? `#${lolLcuStatus.summonerTag}` : ''}`
        : 'LoL İstemcisi';
      return { game: 'lol', id, phase: lolLcuStatus.phase || 'Açık' };
    }
    if (valClientLive?.connected) {
      const id = valClientLive.playerName
        ? `${valClientLive.playerName}${valClientLive.playerTag ? `#${valClientLive.playerTag}` : ''}`
        : 'VALORANT İstemcisi';
      return { game: 'valorant', id, phase: valClientLive.state || 'Açık' };
    }
    return null;
  }, [lolLcuStatus, valClientLive]);

  useEffect(() => {
    if (lolLcuStatus?.connected) {
      if (lolLcuStatus.summonerName) {
        const tag = lolLcuStatus.summonerTag || 'TR1';
        setCasterName(lolLcuStatus.summonerName);
        setCasterRiotInput(`${lolLcuStatus.summonerName}#${tag}`);
      }
      const phase = String(lolLcuStatus.phase || '');
      if (phase === 'EndOfGame' && lastClientPhaseRef.current !== 'EndOfGame') {
        setCasterGame('lol');
        setCasterSyncNote('🎮 LoL maçı bitti! Son maç istatistiğin otomatik çekiliyor...');
        setTimeout(() => handleFetchLastMatchFromRiot(), 1200);
      }
      lastClientPhaseRef.current = phase;
    } else if (valClientLive?.connected && valClientLive.playerName) {
      const tag = valClientLive.playerTag || 'TR1';
      setCasterName(valClientLive.playerName);
      setCasterRiotInput(`${valClientLive.playerName}#${tag}`);
    }
  }, [lolLcuStatus, valClientLive]);

  const handleFetchLastMatchFromRiot = async (gameOverride = casterGame, riotIdOverride = casterRiotInput) => {
    const raw = (riotIdOverride || '').trim();
    if (!raw || !raw.includes('#')) {
      setCasterSyncNote('Örn: Nick#TR1 şeklinde Riot ID girin.');
      return;
    }
    const [rNameRaw, rTagRaw] = raw.split('#');
    const rName = rNameRaw.trim();
    const rTag = rTagRaw.trim();
    setCasterSyncBusy(true);
    setCasterSyncNote(`⏳ ${rName}#${rTag} gerçek son ${gameOverride === 'lol' ? 'LoL' : 'Valorant'} maçı çekiliyor...`);
    try {
      const base = (APP_CONFIG.BACKEND_URL || '').replace(/\/+$/, '');
      if (gameOverride === 'lol') {
        const res = await fetch(`${base}/api/riot?name=${encodeURIComponent(rName)}&tag=${encodeURIComponent(rTag)}&region=tr1`);
        const data = await res.json();
        if (res.ok && data?.ok && data.profile?.recentMatches?.length) {
          applyProfileToCaster('lol', data.profile);
        } else {
          setCasterName(rName);
          setCasterSyncNote(data?.error || 'LoL son maçı alınamadı (Riot API key kontrol edin).');
        }
      } else {
        const path = `/valorant/v3/matches/eu/${encodeURIComponent(rName)}/${encodeURIComponent(rTag)}?size=1`;
        const res = await fetch(`${base}/api/henrik?path=${encodeURIComponent(path)}`);
        const json = await res.json();
        const match = Array.isArray(json?.data) ? json.data[0] : null;
        const players = match?.players?.all_players || [];
        const me = players.find(
          (p) =>
            String(p.name || '').toLowerCase() === rName.toLowerCase() &&
            String(p.tag || '').toLowerCase() === rTag.toLowerCase()
        ) || players.find((p) => String(p.name || '').toLowerCase() === rName.toLowerCase());

        if (res.ok && match && me) {
          const kills = Number(me.stats?.kills) || 0;
          const deaths = Number(me.stats?.deaths) || 0;
          const assists = Number(me.stats?.assists) || 0;
          const hs = Number(me.stats?.headshots) || 0;
          const bs = Number(me.stats?.bodyshots) || 0;
          const ls = Number(me.stats?.legshots) || 0;
          const totalShots = hs + bs + ls;
          const hsPct = totalShots > 0 ? Math.round((hs / totalShots) * 100) : 20;
          const myTeamKey = String(me.team || 'Blue').toLowerCase();
          const won = Boolean(match.teams?.[myTeamKey]?.has_won);

          setCasterName(me.name || rName);
          setCasterAgent(me.character || 'Jett');
          setCasterKills(kills);
          setCasterDeaths(deaths);
          setCasterAssists(assists);
          setCasterHs(hsPct);
          setCasterResult(won ? 'VICTORY' : 'DEFEAT');
          setCasterSyncNote(`✓ ${me.name}#${me.tag} gerçek son Valorant maçı (${match.metadata?.map || 'Harita'}) yüklendi!`);
        } else {
          setCasterName(rName);
          setCasterSyncNote('Valorant son maçı bulunamadı (Riot ID veya bölge kontrol edin).');
        }
      }
    } catch {
      setCasterSyncNote('Sunucuya bağlanılamadı.');
    } finally {
      setCasterSyncBusy(false);
    }
  };

  // Auto-fetch REAL last match whenever opening Pro Lab or switching Valorant <-> LoL if a Riot ID is set
  const autoFetchKeyRef = useRef('');
  useEffect(() => {
    if (activeTool !== 'caster') return;
    if (casterGame === 'lol' && lolProfile?.recentMatches?.length) {
      applyProfileToCaster('lol', lolProfile);
      return;
    }
    if (casterGame === 'valorant' && valProfile?.recentMatches?.length) {
      applyProfileToCaster('valorant', valProfile);
      return;
    }
    if (casterRiotInput && casterRiotInput.includes('#')) {
      const fetchKey = `${casterGame}::${casterRiotInput.trim().toLowerCase()}`;
      if (autoFetchKeyRef.current !== fetchKey) {
        autoFetchKeyRef.current = fetchKey;
        handleFetchLastMatchFromRiot(casterGame, casterRiotInput);
      }
    }
  }, [activeTool, casterGame]);

  const baseCasterOutput = useMemo(
    () =>
      generateCasterCommentary({
        game: casterGame,
        persona: casterPersona,
        playerName: casterName || 'Oyuncu',
        kills: Number(casterKills) || 0,
        deaths: Number(casterDeaths) || 0,
        assists: Number(casterAssists) || 0,
        hs: Number(casterHs) || 0,
        cs: Number(casterCs) || 0,
        result: casterResult,
        agentOrChamp: casterAgent || (casterGame === 'lol' ? 'Ahri' : 'Jett'),
        variation: casterVariation
      }),
    [casterGame, casterPersona, casterName, casterKills, casterDeaths, casterAssists, casterHs, casterCs, casterResult, casterAgent, casterVariation]
  );

  const casterOutput = useMemo(
    () => (aiCustomScript ? { ...baseCasterOutput, script: aiCustomScript } : baseCasterOutput),
    [baseCasterOutput, aiCustomScript]
  );

  const aiReqIdRef = useRef(0);

  useEffect(() => {
    if (activeTool !== 'caster') return;
    const reqId = ++aiReqIdRef.current;
    const timer = setTimeout(async () => {
      setAiGenBusy(true);
      const personaLabels = {
        roast: 'esprili, samimi Türk arkadaş yorumcusu (kanka diye hitap et; oyuncu iyi oynadıysa hakkını verip öv, kötü oynadıysa tatlı sert roast at)',
        caster: 'heyecanlı LAN turnuvası Türk espor spikeri (iyi oynadıysa coşkuyla kutla, kötü oynadıysa dramatik ve gerçekçi anlat)',
        analyst: 'ciddi ve taktiksel profesyonel espor analisti (iyi oynadıysa neyi doğru yaptığını, kötü oynadıysa neyi düzeltmesi gerektiğini net söyle)',
        coach: 'sert ve disiplinli espor bootcamp koçu (iyi oynadıysa takdir edip hedef yükselt, kötü oynadıysa net uyar)',
        streamer: 'rahat, samimi gece Twitch/Kick yayıncısı (iyi oynadıysa chatle birlikte öv, kötü oynadıysa takıl ve moral ver)',
        sensei: 'bilge, sakin ve mental odaklı espor sensei'
      };
      const isLol = casterGame === 'lol';
      const k = Number(casterKills) || 0;
      const d = Number(casterDeaths) || 0;
      const a = Number(casterAssists) || 0;
      const kd = d > 0 ? +(k / d).toFixed(2) : k;
      const kda = d > 0 ? +((k + a) / d).toFixed(2) : k + a;
      const perfLabel = isLol
        ? kda >= 3.0 ? 'ÇOK İYİ OYNADI (öv ve tebrik et)' : kda < 1.4 ? 'KÖTÜ OYNADI (dürüstçe eleştir / roast at)' : 'ORTA OYNADI (hem artısını hem eksiğini söyle)'
        : kd >= 1.25 ? 'ÇOK İYİ OYNADI (öv ve tebrik et)' : kd < 0.8 ? 'KÖTÜ OYNADI (dürüstçe eleştir / roast at)' : 'ORTA OYNADI (hem artısını hem eksiğini söyle)';

      const statLine = isLol
        ? `Oyun: League of Legends (5v5). Şampiyon: ${casterAgent}. Skor: ${k}/${d}/${a} (${kda} KDA). Minyon (CS): ${casterCs}. Sonuç: ${casterResult === 'VICTORY' ? 'Zafer' : 'Bozgun'}. Değerlendirme: ${perfLabel}.`
        : `Oyun: VALORANT (5v5). Ajan: ${casterAgent}. Skor: ${k}/${d}/${a} (${kd} K/D). Headshot oranı: %${casterHs}. Sonuç: ${casterResult === 'VICTORY' ? 'Zafer' : 'Bozgun'}. Değerlendirme: ${perfLabel}.`;

      const prompt = `Sen ${personaLabels[casterPersona] || personaLabels.roast} rolündesin. Oyuncunun adı "${casterName}". ${statLine} Kurallar: 1) İyi oynadıysa öv, kötü oynadıysa eleştir; skora birebir uyumlu ol. 2) LoL ise kesinlikle silah/poligon/headshot deme sadece LoL terimleri kullan. 3) Asla 6. oyuncu esprisi yapma. 4) Doğal, özgün, akıcı 2-3 cümle Türkçe yorum yaz. Sadece yorum metnini döndür, başlık veya tırnak işareti koyma.`;

      try {
        const base = (APP_CONFIG.BACKEND_URL || '').replace(/\/+$/, '');
        const res = await fetch(`${base}/api/gemini`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'match_analysis', prompt })
        });
        const data = await res.json();
        if (reqId === aiReqIdRef.current && res.ok && data?.text && data.text.trim().length > 15) {
          setAiCustomScript(data.text.trim().replace(/^["“]|["”]$/g, ''));
        }
      } catch (_) {
      } finally {
        if (reqId === aiReqIdRef.current) setAiGenBusy(false);
      }
    }, 550);

    return () => clearTimeout(timer);
  }, [activeTool, casterGame, casterPersona, casterName, casterKills, casterDeaths, casterAssists, casterHs, casterCs, casterResult, casterAgent]);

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

  const stopCasterVoice = () => {
    if (casterAudioRef.current) {
      try {
        casterAudioRef.current.pause();
        casterAudioRef.current.currentTime = 0;
      } catch (_) {}
      casterAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setCasterVoiceStatus('');
  };

  useEffect(() => () => stopCasterVoice(), []);

  const handleSpeakCaster = async () => {
    if (isSpeaking) {
      stopCasterVoice();
      return;
    }
    stopCasterVoice();
    triggerUnlock('roast_survivor');
    if (Number(casterKills) >= 30) triggerUnlock('terminator_30');
    if (Number(casterDeaths) === 0 && casterResult === 'VICTORY') triggerUnlock('ghost_0_deaths');
    if (casterGame === 'valorant' && Number(casterHs) >= 30) triggerUnlock('hs_machine');

    const text = casterOutput.script;
    const cacheKey = `${casterVoice}::${text}`;

    const playWav = (url) => {
      const audio = new Audio(url);
      audio.volume = 1.0;
      casterAudioRef.current = audio;
      setIsSpeaking(true);
      setCasterVoiceStatus(`🎙️ Gemini Stüdyo Sesi (${casterVoice})`);
      audio.onended = () => {
        setIsSpeaking(false);
        setCasterVoiceStatus('');
      };
      audio.onerror = () => {
        setIsSpeaking(false);
        setCasterVoiceStatus('');
      };
      audio.play().catch(() => setIsSpeaking(false));
    };

    if (casterAudioCacheRef.current[cacheKey]) {
      playWav(casterAudioCacheRef.current[cacheKey]);
      return;
    }

    // 1. Primary: Studio-Quality Google Gemini 2.5 Flash Native TTS via /api/gemini
    setIsSpeaking(true);
    setCasterVoiceStatus(`✨ Gemini Doğal Türkçe (${casterVoice}) sesi hazırlanıyor...`);
    try {
      const base = (APP_CONFIG.BACKEND_URL || '').replace(/\/+$/, '');
      const res = await fetch(`${base}/api/gemini`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'tts', text, voiceName: casterVoice })
      });
      if (res.ok) {
        const json = await res.json();
        const b64 = json?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (b64) {
          const wavUrl = pcmBase64ToWavUrl(b64, 24000);
          casterAudioCacheRef.current[cacheKey] = wavUrl;
          playWav(wavUrl);
          return;
        }
      }
    } catch (_) {}

    // 2. Fallback: Pick the best Neural/Natural Turkish browser voice (Emel / Ahmet Online / Google Türkçe)
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const voices = window.speechSynthesis.getVoices() || [];
      const trVoices = voices.filter((v) => String(v.lang || '').toLowerCase().startsWith('tr'));
      const bestVoice =
        trVoices.find((v) => /natural|online|google|emel|ahmet/i.test(v.name)) || trVoices[0] || null;

      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'tr-TR';
      if (bestVoice) utter.voice = bestVoice;
      utter.rate = casterPersona === 'caster' ? 1.08 : 1.0;
      utter.pitch = casterPersona === 'roast' ? 0.96 : 1.02;
      utter.onend = () => {
        setIsSpeaking(false);
        setCasterVoiceStatus('');
      };
      utter.onerror = () => {
        setIsSpeaking(false);
        setCasterVoiceStatus('');
      };
      setCasterVoiceStatus(bestVoice ? `🔊 ${bestVoice.name}` : '🔊 Türkçe Ses');
      window.speechSynthesis.speak(utter);
    } else {
      setIsSpeaking(false);
      setCasterVoiceStatus('');
    }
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
    { id: 'caster', cat: 'ai', label: isEn ? 'AI Caster & Roast' : 'AI Spiker & Roast', icon: Mic, emoji: '🎙️' },
    { id: 'aim', cat: 'match', label: isEn ? 'Aim & Reflex' : 'Aim & Refleks', icon: Flame, emoji: '🎯' },
    { id: 'vs', cat: 'cards', label: isEn ? '1v1 Friend VS' : '1v1 Arkadaş VS', icon: Swords, emoji: '⚖️' },
    { id: 'skins', cat: 'tools', label: isEn ? 'Skins & VP' : 'Skin & VP', icon: Sparkles, emoji: '🔫' },
    { id: 'quests', cat: 'tools', label: isEn ? 'Daily Quests' : 'Günlük Görev', icon: Trophy, emoji: '🔥' },
    { id: 'dna', cat: 'ai', label: isEn ? 'Pro DNA' : 'Pro DNA', icon: Dna, emoji: '🧬' },
    { id: 'draft', cat: 'ai', label: isEn ? 'Draft Co-Pilot' : 'Draft Sihirbazı', icon: Bot, emoji: '🤖' },
    { id: 'custom5v5', cat: 'match', label: isEn ? '5v5 Custom League' : '5v5 Özel Lig', icon: Swords, emoji: '⚔️' },
    { id: 'tilt', cat: 'ai', label: isEn ? 'Tilt Shield' : 'Tilt Kalkanı', icon: ShieldAlert, emoji: '🚨' },
    { id: 'card', cat: 'cards', label: isEn ? 'Esports Card (PNG)' : 'Espor Kartı (PNG)', icon: ImageIcon, emoji: '📸' },
    { id: 'accounts', cat: 'tools', label: isEn ? 'Accounts & Themes' : 'Hesaplar & Temalar', icon: Palette, emoji: '🎨' },
    { id: 'bracket', cat: 'match', label: isEn ? 'Tournament Bracket' : 'Turnuva Ağacı', icon: Trophy, emoji: '🏆' },
    { id: 'setup', cat: 'cards', label: isEn ? 'eDPI & Setup' : 'eDPI & Setup', icon: Sparkles, emoji: '🖱️' },
    { id: 'report', cat: 'cards', label: isEn ? 'Season Report Card' : 'Sezon Karnesi', icon: Award, emoji: '📋' },
    { id: 'strat', cat: 'match', label: isEn ? 'Strat Roulette' : 'Taktik Ruleti', icon: Flame, emoji: '🎲' },
    { id: 'focus', cat: 'tools', label: isEn ? 'Focus & Clutch Audio' : 'Odak & Clutch Ses', icon: Volume2, emoji: '🎧' },
    { id: 'timers', cat: 'match', label: isEn ? 'Live Match Timers' : 'Canlı Sayaçlar', icon: Timer, emoji: '⏱️' },
    { id: 'rankgoal', cat: 'ai', label: isEn ? 'Rank Goal Calc' : 'Rank Hedef', icon: Trophy, emoji: '🎯' },
    { id: 'lfg', cat: 'cards', label: isEn ? 'Duo / LFG Card' : 'Duo Kartı (LFG)', icon: Users, emoji: '🤝' },
    { id: 'vod', cat: 'ai', label: isEn ? 'VOD Notebook' : 'VOD Defteri', icon: Award, emoji: '🎬' },
    { id: 'mistakes', cat: 'ai', label: isEn ? 'Mistake Tracker' : 'Hata Sayacı', icon: ShieldAlert, emoji: '🧠' },
    { id: 'pool', cat: 'match', label: isEn ? 'Agent/Champ Pool' : 'Ajan/Şamp. Havuzu', icon: Sparkles, emoji: '🎯' },
    { id: 'chatcmds', cat: 'cards', label: isEn ? 'Streamer Commands' : 'Yayıncı Komutları', icon: Mic, emoji: '💬' },
    { id: 'fps', cat: 'tools', label: isEn ? 'FPS & Ping Boost' : 'FPS & Ping', icon: Flame, emoji: '⚡' },
    { id: 'counter', cat: 'match', label: isEn ? 'Counter Cheat Sheet' : 'Counter Rehberi', icon: ShieldAlert, emoji: '⚔️' },
    { id: 'hof', cat: 'cards', label: isEn ? 'Hall of Fame' : 'Hall of Fame', icon: Trophy, emoji: '🏛️' },
    { id: 'achievements', cat: 'tools', label: isEn ? 'Achievements' : 'Başarımlar', icon: Award, emoji: '🏅' }
  ];

  const CATEGORIES = [
    { id: 'all', label: isEn ? 'All (27)' : 'Tümü (27)' },
    { id: 'favs', label: isEn ? `⭐ Favorites (${favTools.length})` : `⭐ Favoriler (${favTools.length})` },
    { id: 'ai', label: isEn ? '🤖 AI & Analysis' : '🤖 AI & Analiz' },
    { id: 'match', label: isEn ? '⚔️ Match & Team' : '⚔️ Maç & Takım' },
    { id: 'cards', label: isEn ? '📸 Cards & Streamer' : '📸 Kart & Yayıncı' },
    { id: 'tools', label: isEn ? '⚡ Utilities' : '⚡ Araçlar' }
  ];

  const visibleTools = TOOLS.filter((t) => {
    const matchesCat =
      toolCategory === 'all'
        ? true
        : toolCategory === 'favs'
        ? favTools.includes(t.id)
        : t.cat === toolCategory;
    const q = toolSearch.trim().toLowerCase();
    const matchesSearch = !q || t.label.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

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
              {isEn ? `Level ${levelInfo.level} • ${levelInfo.totalXp} XP` : `Seviye ${levelInfo.level} • ${levelInfo.totalXp} XP`}
            </span>
            {liveClientBanner && (
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 font-black flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>
                  Canlı İstemci Bağlı: {liveClientBanner.id} ({liveClientBanner.phase})
                </span>
              </span>
            )}
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            {isEn ? 'Esports Player Studio & Smart Toolkit' : 'Espor Oyuncu Stüdyosu & Akıllı Araçlar'}
          </h1>
          <p className="text-xs text-slate-400">
            {isEn
              ? 'Voice AI Caster & Roast, Aim Arena, 1v1 VS Cards, Pro DNA, Draft Co-Pilot, 5v5 Custom League, Live Timers, Brackets & more.'
              : 'Sesli AI Spiker & Roast, Pro DNA, Draft Sihirbazı, 10 Kişilik Dengeli 5v5, Tilt Kalkanı, Canlı Sayaçlar ve Başarımlar tek merkezde.'}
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

      {/* Category Filter + Instant Search + Starred Favorites */}
      <div className="p-3.5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setToolCategory(c.id)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-black transition cursor-pointer border ${
                  toolCategory === c.id
                    ? 'bg-[#E63946] text-white border-[#E63946]'
                    : 'bg-[#090B0E] text-slate-300 border-white/10 hover:text-white'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={toolSearch}
              onChange={(e) => setToolSearch(e.target.value)}
              placeholder={isEn ? 'Search 27 tools...' : '27 araç içinde ara...'}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#090B0E] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {visibleTools.map((t) => {
            const isActive = activeTool === t.id;
            const isFav = favTools.includes(t.id);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTool(t.id)}
                className={`pl-3 pr-2 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer border ${
                  isActive
                    ? 'bg-[#1C212B] text-white border-[#E63946] shadow-md'
                    : 'bg-[#090B0E] text-slate-300 border-white/[0.07] hover:text-white hover:bg-[#1A1F29]'
                }`}
              >
                <span>{t.emoji}</span>
                <span>{t.label}</span>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => toggleFavTool(e, t.id)}
                  onKeyDown={(e) => e.key === 'Enter' && toggleFavTool(e, t.id)}
                  title={isFav ? 'Favoriden çıkar' : 'Favoriye sabitle'}
                  className={`ml-0.5 p-0.5 rounded hover:bg-white/10 ${isFav ? 'text-[#E5A93C]' : 'text-slate-600 hover:text-slate-300'}`}
                >
                  <Star className="w-3 h-3" fill={isFav ? '#E5A93C' : 'none'} />
                </span>
              </button>
            );
          })}
          {visibleTools.length === 0 && (
            <div className="text-xs text-slate-400 py-2">
              {isEn ? 'No matching tool found.' : 'Aramana uygun araç bulunamadı.'}
            </div>
          )}
        </div>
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
                    setCasterSyncNote('');
                    if (g === 'lol') {
                      if (!applyProfileToCaster('lol', lolProfile)) {
                        setCasterAgent('Ahri');
                        setCasterKills(6);
                        setCasterDeaths(7);
                        setCasterAssists(9);
                        setCasterCs(182);
                      }
                    } else {
                      if (!applyProfileToCaster('valorant', valProfile)) {
                        setCasterAgent('Jett');
                        setCasterKills(14);
                        setCasterDeaths(16);
                        setCasterAssists(4);
                        setCasterHs(21);
                      }
                    }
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

            {/* Live Riot Account Last-Match Sync Bar */}
            <div className="p-2.5 rounded-lg bg-[#090B0E] border border-cyan-500/25 space-y-1.5">
              <div className="text-[10px] font-bold text-cyan-300">🔄 Riot Hesabından Son Maçı Otomatik Çek</div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={casterRiotInput}
                  onChange={(e) => setCasterRiotInput(e.target.value)}
                  placeholder="Riot ID (ör. Faker#KR1 veya Nick#TR1)"
                  className="flex-1 px-2.5 py-1.5 rounded bg-[#151921] border border-white/10 text-xs text-white"
                />
                <button
                  type="button"
                  disabled={casterSyncBusy}
                  onClick={() => handleFetchLastMatchFromRiot(casterGame, casterRiotInput)}
                  className="px-3 py-1.5 rounded bg-cyan-500 hover:bg-cyan-400 text-black text-[11px] font-black cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  {casterSyncBusy ? '...' : 'Son Maçı Çek'}
                </button>
              </div>
              {casterSyncNote && <div className="text-[10px] text-emerald-400 font-semibold">{casterSyncNote}</div>}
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
                <label className="text-[10px] text-slate-400 font-bold block mb-1">
                  {casterGame === 'lol' ? 'CS (Minyon)' : 'HS %'}
                </label>
                {casterGame === 'lol' ? (
                  <input type="number" min="0" max="600" value={casterCs} onChange={(e) => setCasterCs(e.target.value)} className="w-full px-2.5 py-1.5 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
                ) : (
                  <input type="number" min="0" max="100" value={casterHs} onChange={(e) => setCasterHs(e.target.value)} className="w-full px-2.5 py-1.5 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
                )}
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
                {aiGenBusy ? (
                  <span className="text-cyan-300 animate-pulse not-italic text-xs font-bold">
                    ✨ Gemini gerçek maç skorunu analiz edip yorumunu yazıyor...
                  </span>
                ) : (
                  <>&ldquo;{casterOutput.script}&rdquo;</>
                )}
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-white/10">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={casterVoice}
                  onChange={(e) => {
                    setCasterVoice(e.target.value);
                    try { localStorage.setItem('wingman_prolab_voice', e.target.value); } catch (_) {}
                  }}
                  className="px-3 py-2 rounded-lg bg-[#090B0E] border border-white/15 text-xs font-bold text-slate-200"
                  title="Gemini Stüdyo Sesi Seç"
                >
                  {PROLAB_VOICES.map((v) => (
                    <option key={v.id} value={v.id}>{v.label}</option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleSpeakCaster}
                  className={`px-4 py-2 rounded-lg text-xs font-black flex items-center gap-2 transition cursor-pointer ${
                    isSpeaking
                      ? 'bg-amber-500 text-black'
                      : 'bg-[#E63946] hover:bg-[#CF2E3B] text-white'
                  }`}
                >
                  {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  <span>{isSpeaking ? 'Sesi Durdur' : '🎙️ Stüdyo Sesiyle Dinle (Gemini)'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyCaster}
                  className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-white flex items-center gap-2 transition cursor-pointer"
                >
                  {copiedCaster ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedCaster ? 'Kopyalandı!' : 'Paylaş'}</span>
                </button>
              </div>
              {casterVoiceStatus && (
                <div className="text-[11px] font-semibold text-cyan-300">{casterVoiceStatus}</div>
              )}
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
