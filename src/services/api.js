import {
  MOCK_LOL_PLAYERS,
  generateDynamicLolPlayer,
  LIVE_VALORANT_LOBBY,
  resolveTierInfo,
  VALORANT_TIER_MAP
} from './mockData';
import { APP_CONFIG } from '../config';

const AGENT_ROLE_MAP = {
  Jett: 'Duelist', Reyna: 'Duelist', Raze: 'Duelist', Phoenix: 'Duelist', Neon: 'Duelist', Yoru: 'Duelist', Iso: 'Duelist', Waylay: 'Duelist',
  Sova: 'Initiator', Skye: 'Initiator', Breach: 'Initiator', Fade: 'Initiator', Gekko: 'Initiator', 'KAY/O': 'Initiator', Tejo: 'Initiator',
  Cypher: 'Sentinel', Killjoy: 'Sentinel', Sage: 'Sentinel', Chamber: 'Sentinel', Deadlock: 'Sentinel', Vyse: 'Sentinel',
  Omen: 'Controller', Brimstone: 'Controller', Viper: 'Controller', Astra: 'Controller', Harbor: 'Controller', Clove: 'Controller'
};

const WEAPON_META = {
  Vandal: { type: 'Rifle', icon: 'https://media.valorant-api.com/weapons/9c82e19d-4575-0200-1a81-3eacf00cf872/displayicon.png' },
  Phantom: { type: 'Rifle', icon: 'https://media.valorant-api.com/weapons/ee8e8d15-496b-07ac-e5f6-8fae5d4c7b1a/displayicon.png' },
  Operator: { type: 'Sniper', icon: 'https://media.valorant-api.com/weapons/a03b24d3-4319-996d-0f8c-94bbfba1dfc7/displayicon.png' },
  Sheriff: { type: 'Sidearm', icon: 'https://media.valorant-api.com/weapons/e336c6b8-418d-9340-d77f-7a9e4cfe0702/displayicon.png' },
  Ghost: { type: 'Sidearm', icon: 'https://media.valorant-api.com/weapons/1baa85b4-4c70-1284-64bb-6481dfc3bb4e/displayicon.png' },
  Classic: { type: 'Sidearm', icon: 'https://media.valorant-api.com/weapons/29a0cfab-485b-f5d5-779a-b59f85e204a8/displayicon.png' },
  Spectre: { type: 'SMG', icon: 'https://media.valorant-api.com/weapons/462080d1-4035-2937-7c09-27aa2a5c27a7/displayicon.png' },
  Guardian: { type: 'Rifle', icon: 'https://media.valorant-api.com/weapons/4ade7faa-4cf1-8376-95ef-39884480959b/displayicon.png' },
  Bulldog: { type: 'Rifle', icon: 'https://media.valorant-api.com/weapons/ae3de142-4d85-2547-dd26-4e90bed35cf7/displayicon.png' },
  Marshal: { type: 'Sniper', icon: 'https://media.valorant-api.com/weapons/c4883e50-4494-202c-3ec3-6b8a9284f00b/displayicon.png' },
  Outlaw: { type: 'Sniper', icon: 'https://media.valorant-api.com/weapons/5f0aaf7a-4289-3998-d5ff-eb9a5cf7ef5c/displayicon.png' },
  Judge: { type: 'Shotgun', icon: 'https://media.valorant-api.com/weapons/ec845bf4-4f79-ddda-a3da-0db3774b2794/displayicon.png' },
  Bucky: { type: 'Shotgun', icon: 'https://media.valorant-api.com/weapons/910be174-449b-c412-ab22-d0873436b21b/displayicon.png' },
  Stinger: { type: 'SMG', icon: 'https://media.valorant-api.com/weapons/f7e1b454-4ad4-1063-ec0a-159e56b58941/displayicon.png' },
  Odin: { type: 'Heavy', icon: 'https://media.valorant-api.com/weapons/63e6c2b6-4a8e-869c-3d4c-e38355226584/displayicon.png' },
  Ares: { type: 'Heavy', icon: 'https://media.valorant-api.com/weapons/55d8a0f4-4274-ca67-fe2c-06ab45efdf58/displayicon.png' },
  Frenzy: { type: 'Sidearm', icon: 'https://media.valorant-api.com/weapons/44d4e95c-4157-0037-81b2-17841bf2e8e3/displayicon.png' },
  Shorty: { type: 'Sidearm', icon: 'https://media.valorant-api.com/weapons/42da8ccc-40d5-affc-beec-15aa47b42eda/displayicon.png' }
};

// Official Valorant 2D minimap coordinate multipliers & top-down display icons (valorant-api.com)
export const MAP_2D_META = {
  Ascent: {
    icon: 'https://media.valorant-api.com/maps/7eaecc1b-4337-bbf6-6ab9-04b8f06b3319/displayicon.png',
    xMultiplier: 0.00007, yMultiplier: -0.00007, xScalarToAdd: 0.813895, yScalarToAdd: 0.573242
  },
  Bind: {
    icon: 'https://media.valorant-api.com/maps/2c9d57ec-4431-9c5e-2939-8f9ef6dd5cba/displayicon.png',
    xMultiplier: 0.000059, yMultiplier: -0.000059, xScalarToAdd: 0.576941, yScalarToAdd: 0.967566
  },
  Haven: {
    icon: 'https://media.valorant-api.com/maps/2bee0dc9-4ffe-519b-1cbd-7fbe763a6047/displayicon.png',
    xMultiplier: 0.000075, yMultiplier: -0.000075, xScalarToAdd: 1.09345, yScalarToAdd: 0.642728
  },
  Split: {
    icon: 'https://media.valorant-api.com/maps/d960549e-485c-e861-8d71-aa9d1aed12a2/displayicon.png',
    xMultiplier: 0.000078, yMultiplier: -0.000078, xScalarToAdd: 0.842188, yScalarToAdd: 0.697578
  },
  Icebox: {
    icon: 'https://media.valorant-api.com/maps/e2ad5c54-4114-a870-9641-8ea21279579a/displayicon.png',
    xMultiplier: 0.000072, yMultiplier: -0.000072, xScalarToAdd: 0.460214, yScalarToAdd: 0.304687
  },
  Breeze: {
    icon: 'https://media.valorant-api.com/maps/2fb9a4fd-47b8-4e7d-a969-74b4046ebd53/displayicon.png',
    xMultiplier: 0.00007, yMultiplier: -0.00007, xScalarToAdd: 0.465123, yScalarToAdd: 0.833078
  },
  Fracture: {
    icon: 'https://media.valorant-api.com/maps/b529448b-4d60-346e-e89e-00a4c527a405/displayicon.png',
    xMultiplier: 0.000078, yMultiplier: -0.000078, xScalarToAdd: 0.556952, yScalarToAdd: 1.155886
  },
  Pearl: {
    icon: 'https://media.valorant-api.com/maps/fd267378-4d1d-484f-ff52-77821ed10dc2/displayicon.png',
    xMultiplier: 0.000078, yMultiplier: -0.000078, xScalarToAdd: 0.480469, yScalarToAdd: 0.916016
  },
  Lotus: {
    icon: 'https://media.valorant-api.com/maps/2fe4ed3a-450a-948a-6d6b-e89a78e680a9/displayicon.png',
    xMultiplier: 0.000072, yMultiplier: -0.000072, xScalarToAdd: 0.454789, yScalarToAdd: 0.917752
  },
  Sunset: {
    icon: 'https://media.valorant-api.com/maps/92584fbe-486a-b1b2-9faa-39b0f486b498/displayicon.png',
    xMultiplier: 0.000078, yMultiplier: -0.000078, xScalarToAdd: 0.5, yScalarToAdd: 0.515625
  },
  Abyss: {
    icon: 'https://media.valorant-api.com/maps/224b0a95-48b9-f703-1bd8-67aca101a61f/displayicon.png',
    xMultiplier: 0.000081, yMultiplier: -0.000081, xScalarToAdd: 0.5, yScalarToAdd: 0.5
  }
};

function projectToMinimap(mapName, rawX, rawY) {
  if (rawX === undefined || rawY === undefined || rawX === null || rawY === null) return null;
  const cal = MAP_2D_META[mapName];
  if (cal) {
    // Official Valorant minimap formula: x_norm = y * xMultiplier + xScalarToAdd, y_norm = x * yMultiplier + yScalarToAdd
    const nx = rawY * cal.xMultiplier + cal.xScalarToAdd;
    const ny = rawX * cal.yMultiplier + cal.yScalarToAdd;
    return {
      x: Math.max(4, Math.min(96, parseFloat((nx * 100).toFixed(1)))),
      y: Math.max(4, Math.min(96, parseFloat((ny * 100).toFixed(1))))
    };
  }
  return null;
}

function getEffectiveKey(apiKey) {
  if (apiKey && apiKey.trim().length > 5) return apiKey.trim();
  return (import.meta.env.VITE_HENRIK_API_KEY || '').trim();
}

// Unified HenrikDev fetch:
// 1. If VITE_BACKEND_URL is configured (public production release), route through secure server proxy (zero exposed keys!).
// 2. Otherwise use direct key in Desktop/Local dev, or relative /api/henrik on Vercel web.
async function henrikFetch(apiPath, apiKey = null) {
  const backendBase = APP_CONFIG.BACKEND_URL;
  if (backendBase) {
    try {
      const res = await fetch(`${backendBase}/api/henrik?path=${encodeURIComponent(apiPath)}`);
      if (res.ok) return await res.json();
    } catch (_) {}
  }

  const effectiveKey = getEffectiveKey(apiKey);
  if (effectiveKey.length > 5) {
    const res = await fetch(`https://api.henrikdev.xyz${apiPath}`, {
      headers: { Authorization: effectiveKey }
    });
    return res.ok ? await res.json() : null;
  }
  if (typeof window !== 'undefined' && window.location.protocol.startsWith('http') && !window.electronAPI?.isDesktop) {
    try {
      const res = await fetch(`/api/henrik?path=${encodeURIComponent(apiPath)}`);
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  }
  return null;
}

function mapModeToKey(modeStr = '') {
  const m = String(modeStr || '').toLowerCase();
  if (m === 'all' || m.includes('tüm')) return 'all';
  if (m.includes('competitive') || m.includes('dereceli') || m.includes('rekabet')) return 'competitive';
  if (m.includes('swiftplay') || m.includes('tam gaz')) return 'swiftplay';
  if (m.includes('unrated') || m.includes('derecesiz')) return 'unrated';
  if (m.includes('spike')) return 'spikerush';
  if (m.includes('deathmatch') || m.includes('ölüm')) return 'deathmatch';
  if (m.includes('premier')) return 'premier';
  return 'unrated';
}

const AGENT_UUID_BY_NAME = {
  jett: 'add6443a-41bd-e414-f6ad-e58d267f4e95',
  reyna: 'a3bfb853-43b2-7238-a4f1-ad90e9e46bcc',
  raze: 'f94c3b30-42be-e959-889c-5aa313dba261',
  phoenix: 'eb93336a-449b-9c1b-0a54-a891f7921d69',
  neon: 'bb2a4828-46eb-8cd1-e765-15848195d751',
  yoru: '7f94d92c-4234-0a36-9646-3a87eb8b5c89',
  iso: '0e38b510-41a8-5780-5e8f-568b2a4f2d6c',
  waylay: 'df1cb487-4902-002e-5c17-d28e83e78588',
  sova: '320b2a48-4d9b-a075-30f1-1f93a9b638fa',
  skye: '6f2a04ca-43e0-be17-7f36-b3908627744d',
  breach: '5f8d3a7f-467b-97f3-062c-13acf203c006',
  fade: 'dade69b4-4f5a-8528-247b-219e5a1facd6',
  gekko: 'e370fa57-4757-3604-3648-499e1f642d3f',
  'kay/o': '601dbbe7-43ce-be57-2a40-4abd24953621',
  tejo: 'b444168c-4e35-8076-db47-ef9bf368f384',
  cypher: '117ed9e3-49f3-6512-3ccf-0cada7e3823b',
  killjoy: '1e58de9c-4950-5125-93e9-a0aee9f98746',
  sage: '569fdd95-4d10-43ab-ca70-79becc718b46',
  chamber: '22697a3d-45bf-8dd7-4fec-84a9e28c69d7',
  deadlock: 'cc8b64c8-4b25-4ff9-6e7f-37b4da43d235',
  vyse: 'efba5359-4016-a1e5-7626-b1ae76895940',
  omen: '8e253930-4c05-31dd-1b6c-968525494517',
  brimstone: '9f0d8ba9-4140-b941-57d3-a7ad57c6b417',
  viper: '707eab51-4836-f488-046a-cda6bf494859',
  astra: '41fb69c1-4189-7b37-f117-bcaf1e96f1bf',
  harbor: '95b78ed7-4637-86d9-7e41-71ba8c293152',
  clove: '1dbf2edd-4729-0984-3115-daa5eed44993'
};

function getAgentIconUrl(agentName = 'Jett', characterId = null, explicitIcon = null) {
  if (explicitIcon) return explicitIcon;
  if (characterId) return `https://media.valorant-api.com/agents/${characterId}/displayicon.png`;
  const uuid = AGENT_UUID_BY_NAME[String(agentName || '').toLowerCase()] || AGENT_UUID_BY_NAME.jett;
  return `https://media.valorant-api.com/agents/${uuid}/displayicon.png`;
}

function formatShortDate(gameStartPatched = '') {
  const parts = gameStartPatched.split(',');
  if (parts.length >= 2) {
    const monthDay = parts[1].trim().split(' ');
    if (monthDay.length >= 2) {
      return `${monthDay[0].slice(0, 3)} ${monthDay[1]}`;
    }
  }
  return gameStartPatched.split(' ').slice(0, 2).join(' ') || 'Son Maç';
}

function formatIsoShortDate(isoStr = '') {
  if (!isoStr) return 'Son Maç';
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return 'Son Maç';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[dt.getMonth()]} ${dt.getDate()}`;
}

function dedupeRawV3Matches(matchLists = []) {
  const seen = new Set();
  const merged = [];
  for (const list of matchLists) {
    if (!Array.isArray(list)) continue;
    for (const m of list) {
      const id = m?.metadata?.matchid;
      if (id && seen.has(id)) continue;
      if (id) seen.add(id);
      merged.push(m);
    }
  }
  return merged;
}

function convertStoredMatchesToParsed(storedList = [], fallbackModeKey = 'competitive', defaultTierInfo = VALORANT_TIER_MAP[0]) {
  if (!Array.isArray(storedList) || storedList.length === 0) return [];
  const parsed = [];
  for (let idx = 0; idx < storedList.length; idx++) {
    const item = storedList[idx];
    const meta = item?.meta;
    const st = item?.stats;
    if (!meta || !st) continue;

    const matchId = meta.id || meta.matchid || `stored-${idx}`;
    const rawMode = meta.mode || fallbackModeKey || 'Competitive';
    const modeKey = mapModeToKey(rawMode);
    const mapName = typeof meta.map === 'string' ? meta.map : meta.map?.name || 'Ascent';
    const agentName = typeof st.character === 'string' ? st.character : st.character?.name || 'Jett';
    const agentIcon = getAgentIconUrl(agentName, st.character?.id);

    const myTeamKey = (st.team || 'Red').toLowerCase();
    const redRounds = item?.teams?.red ?? 0;
    const blueRounds = item?.teams?.blue ?? 0;
    const roundsWon = myTeamKey === 'blue' ? blueRounds : redRounds;
    const roundsLost = myTeamKey === 'blue' ? redRounds : blueRounds;
    const isDm = modeKey === 'deathmatch';
    const roundsPlayed = Math.max(redRounds + blueRounds, 1);

    const k = st.kills || 0;
    const d = st.deaths || 0;
    const a = st.assists || 0;
    const head = st.shots?.head || 0;
    const body = st.shots?.body || 0;
    const leg = st.shots?.leg || 0;
    const dmgMade = st.damage?.made || 0;
    const dmgReceived = st.damage?.received || 0;
    const scoreVal = st.score || 0;

    const acs = isDm ? scoreVal : Math.round(scoreVal / roundsPlayed);
    const ddDelta = Math.round((dmgMade - dmgReceived) / roundsPlayed);
    const matchHs = Math.round((head / Math.max(head + body + leg, 1)) * 100);
    const won = isDm ? k >= 40 : roundsWon > roundsLost;
    const scoreDisplay = isDm && roundsWon === 0 && roundsLost === 0 ? `${k} : 40` : `${roundsWon} : ${roundsLost}`;

    const tierMeta = st.tier ? (VALORANT_TIER_MAP[st.tier] || defaultTierInfo) : defaultTierInfo;
    const startedMs = meta.started_at ? new Date(meta.started_at).getTime() : 0;
    const shortDate = formatIsoShortDate(meta.started_at);

    const trs = calcWingmanScore({
      acs,
      kd: k / Math.max(d, 1),
      hs: matchHs,
      ddDelta,
      won,
      fk: 0,
      rounds: roundsPlayed
    });
    const badges = [];
    if (k >= 25) badges.push('25+ Kills');

    parsed.push({
      id: matchId,
      modeKey,
      modeName: rawMode,
      agent: agentName,
      agentIcon,
      map: mapName,
      placement: 'Özet',
      timeAgo: `${shortDate} // ${rawMode}`,
      rankTier: tierMeta?.name || defaultTierInfo?.name || 'Derecesiz',
      rankIcon: tierMeta?.icon || defaultTierInfo?.icon,
      score: scoreDisplay,
      won,
      trs,
      grade: getWingmanGrade(trs).grade,
      badges,
      kd: parseFloat((k / Math.max(d, 1)).toFixed(1)),
      kills: k,
      deaths: d,
      assists: a,
      fk: 0,
      fd: 0,
      head,
      body,
      leg,
      dmgMade,
      roundsPlayed,
      kda: `${k} / ${d} / ${a}`,
      ddDelta: ddDelta >= 0 ? `+${ddDelta}` : `${ddDelta}`,
      hs: matchHs,
      acs,
      dateLabel: shortDate,
      timestamp: Number.isFinite(startedMs) && startedMs > 0 ? startedMs : Date.now() - idx * 60000,
      rawLobby: null,
      isStoredSummary: true
    });
  }
  return parsed;
}

function mergeParsedMatches(primary = [], secondary = [], limit = 40) {
  const byId = new Map();
  for (const m of primary) {
    if (m?.id && !byId.has(m.id)) byId.set(m.id, m);
  }
  for (const m of secondary) {
    if (m?.id && !byId.has(m.id)) byId.set(m.id, m);
  }
  return [...byId.values()]
    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
    .slice(0, limit);
}

function calcWingmanScore({ acs = 0, kd = 1, hs = 15, ddDelta = 0, won = false, fk = 0, rounds = 1 }) {
  const acsPart = Math.min(360, acs * 1.15);
  const kdPart = Math.min(260, kd * 145);
  const ddPart = Math.max(-60, Math.min(140, ddDelta * 1.4));
  const hsPart = Math.min(110, hs * 3.2);
  const fkPart = Math.min(80, (fk / Math.max(rounds, 1)) * 380);
  const winBonus = won ? 75 : 0;
  return Math.max(120, Math.min(1000, Math.round(acsPart + kdPart + ddPart + hsPart + fkPart + winBonus)));
}

export function getWingmanGrade(score = 500) {
  if (score >= 880) return { grade: 'S+', label: 'Efsanevi', color: 'text-yellow-400', bg: 'bg-yellow-500/15 border-yellow-500/40' };
  if (score >= 760) return { grade: 'S', label: 'Taşıyıcı', color: 'text-cyan-400', bg: 'bg-cyan-500/15 border-cyan-500/40' };
  if (score >= 640) return { grade: 'A', label: 'Güçlü', color: 'text-emerald-400', bg: 'bg-emerald-500/15 border-emerald-500/40' };
  if (score >= 500) return { grade: 'B', label: 'Dengeli', color: 'text-blue-400', bg: 'bg-blue-500/15 border-blue-500/40' };
  return { grade: 'C', label: 'Gelişmeli', color: 'text-val-red', bg: 'bg-val-red/15 border-val-red/40' };
}

function groupParsedMatchesByDate(list) {
  const byDate = {};
  for (const m of list) {
    const key = m.dateLabel || 'Son Maçlar';
    if (!byDate[key]) byDate[key] = [];
    byDate[key].push(m);
  }
  return Object.entries(byDate).map(([date, items]) => {
    const w = items.filter((i) => i.won).length;
    const l = items.length - w;
    const kSum = items.reduce((s, i) => s + i.kills, 0);
    const dSum = items.reduce((s, i) => s + i.deaths, 0);
    const aSum = items.reduce((s, i) => s + i.assists, 0);
    const kdVal = (kSum / Math.max(dSum, 1)).toFixed(1);
    const kdaRatio = ((kSum + aSum * 0.5) / Math.max(dSum, 1)).toFixed(2);
    const avgHs = Math.round(items.reduce((s, i) => s + i.hs, 0) / items.length);
    const avgAcs = Math.round(items.reduce((s, i) => s + i.acs, 0) / items.length);
    const ddAvg = Math.round(items.reduce((s, i) => s + (parseInt(i.ddDelta) || 0), 0) / items.length);
    return {
      date,
      matchCount: items.length,
      summary: {
        record: `${w} W // ${l} L`,
        kd: kdVal,
        kdaStats: `${kSum} K // ${dSum} D // ${aSum} A`,
        kdaRatio: `${kdaRatio} K/D/A`,
        ddDelta: ddAvg >= 0 ? `+${ddAvg}` : `${ddAvg}`,
        hsPct: `${avgHs}`,
        acs: `${avgAcs}`
      },
      matches: items
    };
  });
}

// Parse 100% REAL HenrikDev v3 matches into Tracker.gg widgets + Real Weapons + Duel Matrix + Round Timeline + Wingman Score & Coaching
function computeRealStatsFromMatches(allMatches, accountPuuid, cleanName, cleanTag, tierInfo, seasonWins, seasonLosses, allActsRecord) {
  if (!Array.isArray(allMatches) || allMatches.length === 0) return null;

  const combined = [...allMatches].sort(
    (a, b) => (b?.metadata?.game_start || 0) - (a?.metadata?.game_start || 0)
  );

  const norm = (s) => (s || '').replace(/\s+/g, '').toLowerCase();
  const parsedAll = [];
  const globalWeapons = {};
  let globalAttackRounds = 0, globalAttackWins = 0;
  let globalDefenseRounds = 0, globalDefenseWins = 0;
  let globalFk = 0, globalFd = 0, globalAces = 0, globalQuads = 0;

  for (const match of combined) {
    const meta = match?.metadata;
    const allPlayers = match?.players?.all_players || [];
    const me =
      (accountPuuid && allPlayers.find((p) => p.puuid === accountPuuid)) ||
      allPlayers.find(
        (p) => norm(p.name) === norm(cleanName) && norm(p.tag) === norm(cleanTag)
      ) ||
      allPlayers.find((p) => norm(p.name) === norm(cleanName));

    if (!me || !meta) continue;

    const modeKey = mapModeToKey(meta.mode);
    const myTeamKey = (me.team || 'Red').toLowerCase();
    const teamData = match?.teams?.[myTeamKey];
    const isDm = modeKey === 'deathmatch';
    const rawRoundsWon = teamData?.rounds_won ?? 0;
    const rawRoundsLost = teamData?.rounds_lost ?? 0;
    const roundsPlayed = Math.max(meta.rounds_played || rawRoundsWon + rawRoundsLost || 1, 1);

    const st = me.stats || {};
    const k = st.kills || 0;
    const d = st.deaths || 0;
    const a = st.assists || 0;
    const dmLeaderKills = isDm ? Math.max(...allPlayers.map((p) => p.stats?.kills || 0), 40) : 0;
    const won = isDm ? Boolean(teamData?.has_won) || k >= dmLeaderKills : Boolean(teamData?.has_won);
    const roundsWon = isDm && rawRoundsWon === 0 && rawRoundsLost === 0 ? k : rawRoundsWon;
    const roundsLost = isDm && rawRoundsWon === 0 && rawRoundsLost === 0 ? dmLeaderKills : rawRoundsLost;
    const head = st.headshots || 0;
    const body = st.bodyshots || 0;
    const leg = st.legshots || 0;
    const score = st.score || 0;
    const acs = Math.round(score / roundsPlayed);
    const dmgMade = me.damage_made || 0;
    const dmgReceived = me.damage_received || 0;
    const ddDelta = Math.round((dmgMade - dmgReceived) / roundsPlayed);
    const totalShots = Math.max(head + body + leg, 1);
    const matchHs = Math.round((head / totalShots) * 100);

    // Real Kills array from HenrikDev v3 match
    const rawKills = Array.isArray(match?.kills) ? match.kills : [];
    const fkByPuuid = {};
    const fdByPuuid = {};
    const mkByPuuid = {};
    const killsByRound = {};

    for (const ev of rawKills) {
      const rIdx = ev.round ?? 0;
      if (!killsByRound[rIdx]) killsByRound[rIdx] = [];
      killsByRound[rIdx].push(ev);
    }

    // Compute real First Bloods (FK), First Deaths (FD), Multi-Kills (MK) per player
    Object.values(killsByRound).forEach((evs) => {
      const sortedEvs = [...evs].sort((x, y) => (x.kill_time_in_round || 0) - (y.kill_time_in_round || 0));
      const first = sortedEvs[0];
      if (first?.killer_puuid) fkByPuuid[first.killer_puuid] = (fkByPuuid[first.killer_puuid] || 0) + 1;
      if (first?.victim_puuid) fdByPuuid[first.victim_puuid] = (fdByPuuid[first.victim_puuid] || 0) + 1;

      const perPlayerInRound = {};
      for (const e of sortedEvs) {
        if (e.killer_puuid) perPlayerInRound[e.killer_puuid] = (perPlayerInRound[e.killer_puuid] || 0) + 1;
      }
      Object.entries(perPlayerInRound).forEach(([puuid, cnt]) => {
        if (cnt >= 3) mkByPuuid[puuid] = (mkByPuuid[puuid] || 0) + 1;
      });
    });

    // Real 1v1 Duel Matrix (me vs every opponent), Real Match Weapons & 2D Heatmap Points
    const duelMap = {};
    const matchWeapons = {};
    const heatmapPoints = [];
    const playerByPuuid = {};
    for (const p of allPlayers) {
      if (p.puuid) playerByPuuid[p.puuid] = p;
    }

    for (const ev of rawKills) {
      if (ev.killer_puuid === me.puuid) {
        // Real 2D Kill coordinate (killer position or victim death location)
        const myLoc = (ev.player_locations_on_kill || []).find((pl) => pl.player_puuid === me.puuid)?.location;
        const loc = myLoc || ev.victim_death_location;
        const proj = loc ? projectToMinimap(meta.map || 'Ascent', loc.x, loc.y) : null;
        if (proj) {
          heatmapPoints.push({
            type: 'kill',
            x: proj.x,
            y: proj.y,
            round: (ev.round ?? 0) + 1,
            weapon: ev.damage_weapon_name || 'Silah',
            target: playerByPuuid[ev.victim_puuid]?.name || 'Rakip'
          });
        }
        // Weapon tracking
        const wName = ev.damage_weapon_name || 'Ability / Other';
        if (wName && !wName.toLowerCase().includes('ability') && wName !== 'Other') {
          const wIcon = ev.damage_weapon_assets?.display_icon || WEAPON_META[wName]?.icon || null;
          const wType = WEAPON_META[wName]?.type || 'Weapon';
          if (!matchWeapons[wName]) matchWeapons[wName] = { name: wName, type: wType, icon: wIcon, kills: 0 };
          matchWeapons[wName].kills++;

          if (!globalWeapons[wName]) globalWeapons[wName] = { name: wName, type: wType, icon: wIcon, kills: 0 };
          globalWeapons[wName].kills++;
        }

        // Duel kill
        if (ev.victim_puuid && ev.victim_puuid !== me.puuid) {
          const v = playerByPuuid[ev.victim_puuid];
          if (!duelMap[ev.victim_puuid]) {
            duelMap[ev.victim_puuid] = {
              puuid: ev.victim_puuid,
              name: v?.name || ev.victim_display_name?.split('#')[0] || 'Oyuncu',
              tag: v?.tag || ev.victim_display_name?.split('#')[1] || '',
              agent: v?.character || 'Jett',
              agentIcon: v?.assets?.agent?.small,
              rank: v?.currenttier_patched || 'Unranked',
              killsOn: 0,
              deathsTo: 0
            };
          }
          duelMap[ev.victim_puuid].killsOn++;
        }
      } else if (ev.victim_puuid === me.puuid && ev.killer_puuid && ev.killer_puuid !== me.puuid) {
        const dLoc = ev.victim_death_location;
        const proj = dLoc ? projectToMinimap(meta.map || 'Ascent', dLoc.x, dLoc.y) : null;
        if (proj) {
          heatmapPoints.push({
            type: 'death',
            x: proj.x,
            y: proj.y,
            round: (ev.round ?? 0) + 1,
            weapon: ev.damage_weapon_name || 'Silah',
            target: playerByPuuid[ev.killer_puuid]?.name || 'Rakip'
          });
        }
        const killer = playerByPuuid[ev.killer_puuid];
        if (!duelMap[ev.killer_puuid]) {
          duelMap[ev.killer_puuid] = {
            puuid: ev.killer_puuid,
            name: killer?.name || ev.killer_display_name?.split('#')[0] || 'Oyuncu',
            tag: killer?.tag || ev.killer_display_name?.split('#')[1] || '',
            agent: killer?.character || 'Jett',
            agentIcon: killer?.assets?.agent?.small,
            rank: killer?.currenttier_patched || 'Unranked',
            killsOn: 0,
            deathsTo: 0
          };
        }
        duelMap[ev.killer_puuid].deathsTo++;
      }
    }

    const duelMatrix = Object.values(duelMap).sort((x, y) => (y.killsOn + y.deathsTo) - (x.killsOn + x.deathsTo));
    const matchWeaponsList = Object.values(matchWeapons).sort((x, y) => y.kills - x.kills);

    // Enhanced Real Rounds Timeline (with Ace / 4K / 3K badges + Attack/Defense split)
    const rawRounds = Array.isArray(match?.rounds) ? match.rounds : [];
    const realRounds = rawRounds.map((r, i) => {
      const winnerTeam = (r.winning_team || '').toLowerCase();
      const myRoundWon = winnerTeam === myTeamKey;
      // In Valorant standard: Red starts Attack (rounds 0..11), Blue starts Defense (rounds 0..11); swap at round 12
      const isFirstHalf = i < 12;
      const mySide = (myTeamKey === 'red' ? isFirstHalf : !isFirstHalf) ? 'attack' : 'defense';
      if (mapModeToKey(meta.mode) === 'competitive') {
        if (mySide === 'attack') {
          globalAttackRounds++;
          if (myRoundWon) globalAttackWins++;
        } else {
          globalDefenseRounds++;
          if (myRoundWon) globalDefenseWins++;
        }
      }

      const roundEvs = killsByRound[i] || [];
      const myKillsThisRound = roundEvs.filter((e) => e.killer_puuid === me.puuid).length;
      if (myKillsThisRound >= 5) globalAces++;
      else if (myKillsThisRound === 4) globalQuads++;

      return {
        num: i + 1,
        winner: winnerTeam === 'red' ? 'A' : 'B',
        myWon: myRoundWon,
        side: mySide,
        myKills: myKillsThisRound,
        multiBadge: myKillsThisRound >= 5 ? 'ACE' : myKillsThisRound === 4 ? '4K' : myKillsThisRound === 3 ? '3K' : null,
        type: (r.end_type || '').toLowerCase().includes('defuse')
          ? 'defuse'
          : (r.end_type || '').toLowerCase().includes('detonat')
          ? 'detonate'
          : 'elim'
      };
    });

    const myFk = fkByPuuid[me.puuid] || 0;
    const myFd = fdByPuuid[me.puuid] || 0;
    if (mapModeToKey(meta.mode) === 'competitive') {
      globalFk += myFk;
      globalFd += myFd;
    }

    const sortedByScore = [...allPlayers].sort((x, y) => (y.stats?.score || 0) - (x.stats?.score || 0));
    const rankIdx = sortedByScore.findIndex((p) => p.puuid === me.puuid);
    const placement = rankIdx === 0 ? 'MVP' : rankIdx === 1 ? '2nd' : rankIdx === 2 ? '3rd' : `${rankIdx + 1}th`;

    const agentName = me.character || 'Jett';
    const agentIcon = me.assets?.agent?.small || 'https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/displayicon.png';
    const mapName = meta.map || 'Ascent';
    const startTime = meta.game_start_patched || 'Son Maç';
    const shortDate = formatShortDate(startTime);

    const buildLobbyPlayer = (p) => {
      const ps = p.stats || {};
      const pk = ps.kills || 0;
      const pd = ps.deaths || 0;
      const pa = ps.assists || 0;
      const ph = ps.headshots || 0;
      const pb = ps.bodyshots || 0;
      const pl = ps.legshots || 0;
      const pAcs = Math.round((ps.score || 0) / roundsPlayed);
      const pAdr = parseFloat(((p.damage_made || 0) / roundsPlayed).toFixed(1));
      const pDd = Math.round(((p.damage_made || 0) - (p.damage_received || 0)) / roundsPlayed);
      const pHs = Math.round((ph / Math.max(ph + pb + pl, 1)) * 100);
      const pTier = resolveTierInfo(p.currenttier_patched || 'Derecesiz');
      const pFk = fkByPuuid[p.puuid] ?? 0;
      const pFd = fdByPuuid[p.puuid] ?? 0;
      const pMk = mkByPuuid[p.puuid] ?? 0;
      const pWon = Boolean(match?.teams?.[(p.team || 'Red').toLowerCase()]?.has_won);
      const pWingman = calcWingmanScore({
        acs: pAcs,
        kd: pk / Math.max(pd, 1),
        hs: pHs,
        ddDelta: pDd,
        won: pWon,
        fk: pFk,
        rounds: roundsPlayed
      });
      return {
        name: p.name,
        tag: p.tag,
        level: p.level || 1,
        agent: p.character || 'Jett',
        agentIcon: p.assets?.agent?.small,
        rank: p.currenttier_patched || 'Unranked',
        rankIcon: pTier.icon,
        matchRankIcon: pTier.icon,
        trs: pWingman,
        acs: pAcs,
        k: pk,
        d: pd,
        a: pa,
        diff: pk - pd >= 0 ? `+${pk - pd}` : `${pk - pd}`,
        kd: parseFloat((pk / Math.max(pd, 1)).toFixed(1)),
        dd: pDd >= 0 ? `+${pDd}` : `${pDd}`,
        adr: pAdr,
        hs: pHs,
        kast: Math.min(96, Math.max(45, 65 + Math.round((pk - pd) * 1.2))),
        fk: pFk,
        fd: pFd,
        mk: pMk,
        isMe: p.puuid === me.puuid
      };
    };

    const redRawBase = match?.players?.red?.length
      ? match.players.red
      : allPlayers.filter((p) => (p.team || '').toLowerCase() === 'red');
    const blueRawBase = match?.players?.blue?.length
      ? match.players.blue
      : allPlayers.filter((p) => (p.team || '').toLowerCase() === 'blue');
    const redRaw = redRawBase.length > 0 || blueRawBase.length > 0 ? redRawBase : sortedByScore;
    const blueRaw = redRawBase.length > 0 || blueRawBase.length > 0 ? blueRawBase : [];

    const redTeam = redRaw.map(buildLobbyPlayer).sort((a, b) => b.acs - a.acs);
    const blueTeam = blueRaw.map(buildLobbyPlayer).sort((a, b) => b.acs - a.acs);

    const matchWingmanScore = calcWingmanScore({
      acs,
      kd: k / Math.max(d, 1),
      hs: matchHs,
      ddDelta,
      won,
      fk: myFk,
      rounds: roundsPlayed
    });
    const matchBadges = [];
    if (placement === 'MVP') matchBadges.push('MVP');
    if (realRounds.some((r) => r.multiBadge === 'ACE')) matchBadges.push('ACE');
    else if (realRounds.some((r) => r.multiBadge === '4K')) matchBadges.push('4K');
    if (k >= 25) matchBadges.push('25+ Kills');

    parsedAll.push({
      id: meta.matchid || `live-${parsedAll.length}`,
      modeKey,
      modeName: meta.mode || 'Competitive',
      agent: agentName,
      agentIcon,
      map: mapName,
      placement,
      timeAgo: `${shortDate} // ${meta.mode || 'Competitive'}`,
      rankTier: me.currenttier_patched || tierInfo.name,
      rankIcon: resolveTierInfo(me.currenttier_patched || tierInfo.name).icon,
      score: `${roundsWon} : ${roundsLost}`,
      won,
      trs: matchWingmanScore,
      grade: getWingmanGrade(matchWingmanScore).grade,
      badges: matchBadges,
      kd: parseFloat((k / Math.max(d, 1)).toFixed(1)),
      kills: k,
      deaths: d,
      assists: a,
      fk: myFk,
      fd: myFd,
      head,
      body,
      leg,
      dmgMade,
      roundsPlayed,
      kda: `${k} / ${d} / ${a}`,
      ddDelta: ddDelta >= 0 ? `+${ddDelta}` : `${ddDelta}`,
      hs: matchHs,
      acs,
      dateLabel: shortDate,
      timestamp: meta.game_start ? meta.game_start * 1000 : Date.now() - parsedAll.length * 60000,
      rawLobby: {
        mode: meta.mode || 'Competitive',
        map: mapName,
        teamAScore: match?.teams?.red?.rounds_won ?? roundsWon,
        teamBScore: match?.teams?.blue?.rounds_won ?? roundsLost,
        date: startTime,
        duration: `${Math.floor((meta.game_length || 2100) / 60)}m ${(meta.game_length || 2100) % 60}s`,
        avgRank: tierInfo.name,
        avgRankIcon: tierInfo.icon,
        rounds: realRounds,
        duelMatrix,
        matchWeapons: matchWeaponsList,
        heatmapPoints,
        mapIcon2D: MAP_2D_META[mapName]?.icon || null,
        teamA: redTeam,
        teamB: blueTeam
      }
    });
  }

  if (parsedAll.length === 0) return null;

  const compOnly = parsedAll.filter((m) => m.modeKey === 'competitive');
  const statsSource = compOnly.length > 0 ? compOnly : parsedAll;

  let totalKills = 0, totalDeaths = 0, totalAssists = 0;
  let totalHead = 0, totalBody = 0, totalLeg = 0;
  let totalDamage = 0, totalRounds = 0;
  let wins = 0, losses = 0;

  const agentStats = {};
  const roleStats = {};
  const mapStats = {};
  const teammateMap = {};
  const opponentMap = {};
  const hsHistory = [];

  for (const m of statsSource) {
    if (m.rawLobby) {
      const meInA = m.rawLobby.teamA?.some((p) => p.isMe);
      const myTeam = meInA ? m.rawLobby.teamA : m.rawLobby.teamB;
      const oppTeam = meInA ? m.rawLobby.teamB : m.rawLobby.teamA;

      for (const p of myTeam || []) {
        if (p.isMe || !p.name) continue;
        const key = `${p.name}#${p.tag}`.toLowerCase();
        if (!teammateMap[key]) {
          teammateMap[key] = { name: p.name, tag: p.tag, rank: p.rank, rankIcon: p.rankIcon, avatar: p.agentIcon, matches: 0, wins: 0, losses: 0 };
        }
        teammateMap[key].matches++;
        if (m.won) teammateMap[key].wins++;
        else teammateMap[key].losses++;
      }

      for (const p of oppTeam || []) {
        if (p.isMe || !p.name) continue;
        const key = `${p.name}#${p.tag}`.toLowerCase();
        if (!opponentMap[key]) {
          opponentMap[key] = { name: p.name, tag: p.tag, rank: p.rank, rankIcon: p.rankIcon, avatar: p.agentIcon, matches: 0, wins: 0, losses: 0 };
        }
        opponentMap[key].matches++;
        if (m.won) opponentMap[key].wins++;
        else opponentMap[key].losses++;
      }
    }
    totalKills += m.kills;
    totalDeaths += m.deaths;
    totalAssists += m.assists;
    totalHead += m.head;
    totalBody += m.body;
    totalLeg += m.leg;
    totalDamage += m.dmgMade;
    totalRounds += m.roundsPlayed;
    if (m.won) wins++;
    else losses++;
    hsHistory.push(m.hs);

    if (!agentStats[m.agent]) {
      agentStats[m.agent] = { name: m.agent, role: AGENT_ROLE_MAP[m.agent] || 'Agent', icon: m.agentIcon, wins: 0, losses: 0, kills: 0, deaths: 0, acsSum: 0, hsSum: 0, dmgSum: 0, roundsSum: 0, ddSum: 0, matches: 0 };
    }
    const ag = agentStats[m.agent];
    ag.matches++;
    if (m.won) ag.wins++;
    else ag.losses++;
    ag.kills += m.kills;
    ag.deaths += m.deaths;
    ag.acsSum += m.acs;
    ag.hsSum += m.hs;
    ag.dmgSum += m.dmgMade;
    ag.roundsSum += m.roundsPlayed;
    ag.ddSum += parseInt(m.ddDelta) || 0;

    const rName = AGENT_ROLE_MAP[m.agent] || 'Duelist';
    if (!roleStats[rName]) {
      roleStats[rName] = { name: rName, wins: 0, losses: 0, k: 0, d: 0, a: 0 };
    }
    if (m.won) roleStats[rName].wins++;
    else roleStats[rName].losses++;
    roleStats[rName].k += m.kills;
    roleStats[rName].d += m.deaths;
    roleStats[rName].a += m.assists;

    if (!mapStats[m.map]) {
      mapStats[m.map] = { name: m.map, wins: 0, losses: 0 };
    }
    if (m.won) mapStats[m.map].wins++;
    else mapStats[m.map].losses++;
  }

  const totalShotsAll = Math.max(totalHead + totalBody + totalLeg, 1);
  const headPct = parseFloat(((totalHead / totalShotsAll) * 100).toFixed(1));
  const bodyPct = parseFloat(((totalBody / totalShotsAll) * 100).toFixed(1));
  const legsPct = parseFloat(((totalLeg / totalShotsAll) * 100).toFixed(1));
  const avgKd = parseFloat((totalKills / Math.max(totalDeaths, 1)).toFixed(2));
  const avgAdr = parseFloat((totalDamage / Math.max(totalRounds, 1)).toFixed(1));
  const avgAcs = parseFloat((statsSource.reduce((s, m) => s + m.acs, 0) / Math.max(statsSource.length, 1)).toFixed(1));
  const avgDdDelta = Math.round(statsSource.reduce((s, m) => s + (parseInt(m.ddDelta) || 0), 0) / Math.max(statsSource.length, 1));
  const kadRatio = parseFloat(((totalKills + totalAssists) / Math.max(totalDeaths, 1)).toFixed(2));
  const killsPerRound = parseFloat((totalKills / Math.max(totalRounds, 1)).toFixed(2));
  const avgTrs = Math.round(statsSource.reduce((s, m) => s + m.trs, 0) / Math.max(statsSource.length, 1));

  const finalWins = seasonWins > 0 ? seasonWins : wins;
  const finalLosses = seasonLosses > 0 ? seasonLosses : losses;
  const finalWinRate = parseFloat(((finalWins / Math.max(finalWins + finalLosses, 1)) * 100).toFixed(1));

  const topAgents = Object.values(agentStats)
    .sort((a, b) => b.matches - a.matches)
    .map((a) => {
      const ddAvg = Math.round(a.ddSum / Math.max(a.matches, 1));
      return {
        name: a.name,
        role: a.role,
        icon: a.icon,
        matches: a.matches,
        winRate: Math.round((a.wins / Math.max(a.matches, 1)) * 100),
        kd: parseFloat((a.kills / Math.max(a.deaths, 1)).toFixed(2)),
        acs: Math.round(a.acsSum / Math.max(a.matches, 1)),
        hs: Math.round(a.hsSum / Math.max(a.matches, 1)),
        adr: parseFloat((a.dmgSum / Math.max(a.roundsSum, 1)).toFixed(1)),
        ddDelta: ddAvg >= 0 ? `+${ddAvg}` : `${ddAvg}`
      };
    });

  const roles = Object.values(roleStats).map((r) => {
    const wr = parseFloat(((r.wins / Math.max(r.wins + r.losses, 1)) * 100).toFixed(1));
    const kda = parseFloat(((r.k + r.a * 0.5) / Math.max(r.d, 1)).toFixed(2));
    return { name: r.name, wr, wins: r.wins, losses: r.losses, kda, stats: `${r.k} / ${r.d} / ${r.a}`, pct: wr };
  });

  const topMaps = Object.values(mapStats)
    .map((m) => {
      const wr = parseFloat(((m.wins / Math.max(m.wins + m.losses, 1)) * 100).toFixed(1));
      return { name: m.name, wr, record: `${m.wins}W - ${m.losses}L`, highlight: wr >= 70 };
    })
    .sort((a, b) => b.wr - a.wr);

  // Real Top Weapons from match.kills!
  const topWeapons = Object.values(globalWeapons)
    .sort((a, b) => b.kills - a.kills)
    .slice(0, 6)
    .map((w) => ({
      name: w.name,
      type: w.type,
      icon: w.icon || WEAPON_META.Vandal.icon,
      kills: w.kills,
      head: Math.round(headPct),
      body: Math.round(bodyPct),
      legs: Math.round(legsPct)
    }));

  // Real Smart Coaching Analytics (Attack vs Defense, FK/FD, HS%, Best Map/Agent)
  const attackWr = globalAttackRounds > 0 ? Math.round((globalAttackWins / globalAttackRounds) * 100) : null;
  const defenseWr = globalDefenseRounds > 0 ? Math.round((globalDefenseWins / globalDefenseRounds) * 100) : null;
  const tips = [];

  if (attackWr !== null && defenseWr !== null) {
    if (attackWr - defenseWr >= 12) {
      tips.push({
        type: 'warning',
        title: 'Savunma Tarafını Güçlendir',
        text: `Saldırıda %${attackWr} kazanırken savunmada %${defenseWr} seviyesindesin. Site tutarken erken peek yerine crossfire ve utility zamanlamasına odaklan.`
      });
    } else if (defenseWr - attackWr >= 12) {
      tips.push({
        type: 'warning',
        title: 'Saldırı Girişlerini (Entry) Geliştir',
        text: `Savunmada %${defenseWr} ile çok sağlamsın ama saldırıda %${attackWr} kazanıyorsun. Takımla trade mesafesinde giriş yapmayı dene.`
      });
    } else {
      tips.push({
        type: 'positive',
        title: 'Dengeli Taraf Performansı',
        text: `Saldırı (%${attackWr}) ve Savunma (%${defenseWr}) kazanma oranların oldukça dengeli!`
      });
    }
  }

  if (globalFk + globalFd > 0) {
    const fkRate = Math.round((globalFk / (globalFk + globalFd)) * 100);
    tips.push({
      type: fkRate >= 52 ? 'positive' : 'warning',
      title: fkRate >= 52 ? `İlk Düello Canavarı (%${fkRate})` : `İlk Ölme Riski (${globalFk} FK / ${globalFd} FD)`,
      text:
        fkRate >= 52
          ? `İlk karşılaşmalarda ${globalFk} İlk Kan alıp sadece ${globalFd} kez ilk öldün. Takımına çok iyi alan açıyorsun.`
          : `Son maçlarda ${globalFd} kez ilk ölen oyuncu oldun. Tur başında yalnız peek atmak yerine takım arkadaşının flash/drone desteğiyle çık.`
    });
  }

  if (headPct >= 23) {
    tips.push({
      type: 'positive',
      title: `Keskin Aim (%${headPct} HS)`,
      text: `Kafa vuruşu oranın (%${headPct}) ortalamanın üzerinde. Crosshair placement alışkanlığını koru.`
    });
  } else {
    tips.push({
      type: 'info',
      title: `Crosshair Seviyesini Yükselt (%${headPct} HS)`,
      text: `Atışlarının %${bodyPct}'si gövdeye gidiyor. Maç öncesi 5 dakikalık Ölüm Kalım (sadece kafa) ısınması HS oranını hızla %22+ çıkarır.`
    });
  }

  if (topAgents.length > 0) {
    const bestAg = [...topAgents].sort((a, b) => b.kd - a.kd)[0];
    tips.push({
      type: 'info',
      title: `En Verimli Ajanın: ${bestAg.name}`,
      text: `${bestAg.name} ile ${bestAg.kd} K/D ve %${bestAg.winRate} kazanma oranına sahipsin. Dereceli tırmanışta bu ajana ağırlık verebilirsin.`
    });
  }

  const wingmanCoaching = {
    score: avgTrs,
    gradeInfo: getWingmanGrade(avgTrs),
    attackWr,
    defenseWr,
    attackRecord: `${globalAttackWins}W - ${Math.max(0, globalAttackRounds - globalAttackWins)}L`,
    defenseRecord: `${globalDefenseWins}W - ${Math.max(0, globalDefenseRounds - globalDefenseWins)}L`,
    fk: globalFk,
    fd: globalFd,
    aces: globalAces,
    quads: globalQuads,
    tips
  };

  const bestMatches = [...statsSource]
    .sort((a, b) => b.kills - a.kills)
    .slice(0, 5)
    .map((m, idx) => ({
      agent: m.agent,
      icon: m.agentIcon,
      map: m.map,
      ago: m.dateLabel,
      score: m.score,
      kills: m.kills,
      acs: m.acs,
      kd: m.kd.toFixed(2),
      hs: `${m.hs}%`,
      act: 'Canlı',
      isTop: idx === 0,
      rawLobby: m.rawLobby
    }));

  const modeMatches = {
    unrated: groupParsedMatchesByDate(parsedAll.filter((m) => m.modeKey === 'unrated')),
    swiftplay: groupParsedMatchesByDate(parsedAll.filter((m) => m.modeKey === 'swiftplay')),
    spikerush: groupParsedMatchesByDate(parsedAll.filter((m) => m.modeKey === 'spikerush')),
    deathmatch: groupParsedMatchesByDate(parsedAll.filter((m) => m.modeKey === 'deathmatch')),
    premier: groupParsedMatchesByDate(parsedAll.filter((m) => m.modeKey === 'premier'))
  };

  const encounters = {
    teammates: Object.values(teammateMap)
      .map((e) => ({ ...e, winRate: Math.round((e.wins / Math.max(e.matches, 1)) * 100) }))
      .sort((a, b) => b.matches - a.matches || b.wins - a.wins)
      .slice(0, 12),
    opponents: Object.values(opponentMap)
      .map((e) => ({ ...e, winRate: Math.round((e.wins / Math.max(e.matches, 1)) * 100) }))
      .sort((a, b) => b.matches - a.matches || b.wins - a.wins)
      .slice(0, 12)
  };

  return {
    stats: {
      kd: avgKd,
      winRate: finalWinRate,
      headshotPct: headPct,
      adr: avgAdr,
      acs: avgAcs,
      ddDelta: avgDdDelta,
      kadRatio,
      killsPerRound,
      totalKills,
      totalDeaths,
      totalAssists,
      trackerScore: avgTrs,
      topPercent: 'Canlı Riot Verisi',
      matchesPlayed: finalWins + finalLosses,
      wins: finalWins,
      losses: finalLosses,
      kast: 68.5
    },
    accuracy: {
      headPct,
      headHits: totalHead,
      bodyPct,
      bodyHits: totalBody,
      legsPct,
      legsHits: totalLeg,
      hsHistory: hsHistory.reverse()
    },
    roles,
    topAgents,
    topMaps,
    topWeapons,
    wingmanCoaching,
    bestMatches,
    encounters,
    premierTeam: null,
    recentStrip: statsSource.slice(0, 8).map((m) => ({
      ago: m.dateLabel,
      score: m.score,
      kd: m.kd.toFixed(1),
      won: m.won
    })),
    last20Summary: {
      wins,
      losses,
      winRate: Math.round((wins / Math.max(wins + losses, 1)) * 100),
      kd: avgKd.toFixed(2),
      adr: `${avgAdr}`,
      topAgents: topAgents.slice(0, 3).map((a, idx) => ({
        name: a.name,
        icon: a.icon,
        record: `${a.matches} Maç (${a.winRate}%)`,
        kd: a.kd.toFixed(2),
        color: idx === 0 ? '#38bdf8' : idx === 1 ? '#60a5fa' : '#ec4899',
        pct: a.winRate
      }))
    },
    parsedAll,
    parsedComp: compOnly,
    allMatchesGrouped: groupParsedMatchesByDate(parsedAll),
    groupedMatches: groupParsedMatchesByDate(compOnly),
    modeMatches,
    recentMatches: statsSource.map((m) => ({
      id: m.id,
      map: m.map,
      result: m.won ? 'VICTORY' : 'DEFEAT',
      score: m.score.replace(':', '-'),
      agent: m.agent,
      agentIcon: m.agentIcon,
      kills: m.kills,
      deaths: m.deaths,
      assists: m.assists,
      hs: m.hs,
      acs: m.acs,
      date: m.dateLabel,
      rawLobby: m.rawLobby
    }))
  };
}

// Fetch Valorant player stats with 100% real live HenrikDev Riot API
export async function getValorantPlayer(username, tag = 'TR1', apiKey = null, region = 'tr') {
  const cleanName = username.trim();
  const cleanTag = (tag || 'TR1').trim();
  const apiShard = region === 'tr' ? 'eu' : (region || 'eu').toLowerCase();

  try {
    const [accountRes, mmrRes, matchesRes, compMatchesRes, historyRes, storedRes, storedAllRes] = await Promise.allSettled([
      henrikFetch(`/valorant/v1/account/${encodeURIComponent(cleanName)}/${encodeURIComponent(cleanTag)}`, apiKey),
      henrikFetch(`/valorant/v2/mmr/${apiShard}/${encodeURIComponent(cleanName)}/${encodeURIComponent(cleanTag)}`, apiKey),
      henrikFetch(`/valorant/v3/matches/${apiShard}/${encodeURIComponent(cleanName)}/${encodeURIComponent(cleanTag)}?size=10`, apiKey),
      henrikFetch(`/valorant/v3/matches/${apiShard}/${encodeURIComponent(cleanName)}/${encodeURIComponent(cleanTag)}?mode=competitive&size=10`, apiKey),
      henrikFetch(`/valorant/v1/mmr-history/${apiShard}/${encodeURIComponent(cleanName)}/${encodeURIComponent(cleanTag)}`, apiKey),
      henrikFetch(`/valorant/v1/stored-matches/${apiShard}/${encodeURIComponent(cleanName)}/${encodeURIComponent(cleanTag)}?mode=competitive&size=100`, apiKey),
      henrikFetch(`/valorant/v1/stored-matches/${apiShard}/${encodeURIComponent(cleanName)}/${encodeURIComponent(cleanTag)}?size=100`, apiKey)
    ]);

    const accountData = accountRes.status === 'fulfilled' ? accountRes.value?.data : null;
    const mmrData = mmrRes.status === 'fulfilled' ? mmrRes.value?.data : null;
    const mixedMatches = matchesRes.status === 'fulfilled' && Array.isArray(matchesRes.value?.data) ? matchesRes.value.data : [];
    const compMatches = compMatchesRes.status === 'fulfilled' && Array.isArray(compMatchesRes.value?.data) ? compMatchesRes.value.data : [];
    let allMatches = dedupeRawV3Matches([compMatches, mixedMatches]);
    const rawHistory = historyRes.status === 'fulfilled' ? historyRes.value?.data : [];
    const storedMatches = storedRes.status === 'fulfilled' && Array.isArray(storedRes.value?.data) ? storedRes.value.data : [];
    const storedAllMatches = storedAllRes.status === 'fulfilled' && Array.isArray(storedAllRes.value?.data) ? storedAllRes.value.data : [];

    const mmrHistory = Array.isArray(rawHistory)
      ? rawHistory.slice(0, 12).map((h) => ({
          date: h.date || '',
          shortDate: formatShortDate(h.date || ''),
          map: h.map?.name || 'Maç',
          tier: h.currenttierpatched || '',
          tierIcon: resolveTierInfo(h.currenttierpatched || '').icon,
          rr: h.ranking_in_tier ?? 0,
          change: h.mmr_change_to_last_game ?? 0,
          elo: h.elo ?? 0
        }))
      : [];

    if (!Array.isArray(allMatches) || allMatches.length === 0) {
      try {
        const retryJson = await henrikFetch(
          `/valorant/v3/matches/${apiShard}/${encodeURIComponent(cleanName)}/${encodeURIComponent(cleanTag)}?size=5`,
          apiKey
        );
        allMatches = retryJson?.data || [];
      } catch (_) {}
    }

    if (mmrData || accountData) {
      const currentData = mmrData?.current_data || mmrData;
      const rawTier = currentData?.currenttierpatched || 'Derecesiz';
      const tierInfo = resolveTierInfo(rawTier);
      const rr = currentData?.ranking_in_tier !== undefined ? currentData.ranking_in_tier : 0;
      const level = accountData?.account_level || 1;
      const cardImg = accountData?.card?.wide || 'https://media.valorant-api.com/playercards/33290610-449e-ec43-8517-578964d4b2ee/wideart.png';
      const avatarImg = accountData?.card?.small || 'https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/displayicon.png';

      const peakRawTier = mmrData?.highest_rank?.patched_tier || rawTier;
      const peakTierInfo = resolveTierInfo(peakRawTier);
      const peakSeason = (mmrData?.highest_rank?.season || 'V26: A6').toUpperCase();

      let seasonWins = 0, seasonLosses = 0, seasonGames = 0;
      let lifetimeWins = 0, lifetimeGames = 0;
      let latestSeasonKey = '';
      const seasonHistory = [];

      const formatSeasonLabel = (sk) => {
        const m = sk.toLowerCase().match(/e(\d+)a(\d+)/);
        if (!m) return sk.toUpperCase();
        const ep = parseInt(m[1]);
        const act = parseInt(m[2]);
        if (ep === 11) return `V26: A${act}`;
        if (ep === 10) return `V25: A${act}`;
        return `E${ep}: A${act}`;
      };

      if (mmrData?.by_season) {
        const parseSeasonNum = (k) => {
          const m = k.toLowerCase().match(/e(\d+)a(\d+)/);
          if (!m) return 0;
          return parseInt(m[1]) * 100 + parseInt(m[2]);
        };
        const seasonsArr = Object.entries(mmrData.by_season)
          .filter(([, v]) => v && !v.error && v.number_of_games > 0)
          .sort((a, b) => parseSeasonNum(b[0]) - parseSeasonNum(a[0]));

        if (seasonsArr.length > 0) {
          latestSeasonKey = seasonsArr[0][0].toLowerCase();
          const latest = seasonsArr[0][1];
          seasonWins = latest.wins || 0;
          seasonGames = latest.number_of_games || seasonWins;
          seasonLosses = Math.max(0, seasonGames - seasonWins);

          for (const [sk, v] of seasonsArr) {
            const g = v.number_of_games || 0;
            const w = v.wins || 0;
            const l = Math.max(0, g - w);
            lifetimeWins += w;
            lifetimeGames += g;
            const sTier = resolveTierInfo(v.final_rank_patched || 'Unranked');
            seasonHistory.push({
              key: sk,
              label: formatSeasonLabel(sk),
              games: g,
              wins: w,
              losses: l,
              winRate: g > 0 ? parseFloat(((w / g) * 100).toFixed(1)) : 0,
              rank: v.final_rank_patched || 'Unranked',
              rankIcon: sTier.icon
            });
          }
        }
      }

      // Helper to aggregate high-accuracy ADR / K/D / HS% / ACS / DDΔ / KAD from HenrikDev stored-matches!
      const aggregateStored = (list) => {
        if (!Array.isArray(list) || list.length === 0) return null;
        let kSum = 0, dSum = 0, aSum = 0, dmg = 0, rcvd = 0, scoreSum = 0, rnd = 0, h = 0, b = 0, l = 0;
        for (const m of list) {
          const st = m?.stats;
          if (!st) continue;
          const tr = Math.max((m?.teams?.red || 0) + (m?.teams?.blue || 0), 1);
          kSum += st.kills || 0;
          dSum += st.deaths || 0;
          aSum += st.assists || 0;
          dmg += st.damage?.made || 0;
          rcvd += st.damage?.received || 0;
          scoreSum += st.score || 0;
          rnd += tr;
          h += st.shots?.head || 0;
          b += st.shots?.body || 0;
          l += st.shots?.leg || 0;
        }
        if (rnd === 0) return null;
        const shots = Math.max(h + b + l, 1);
        return {
          sampleCount: list.length,
          adr: parseFloat((dmg / rnd).toFixed(1)),
          kd: parseFloat((kSum / Math.max(dSum, 1)).toFixed(2)),
          headshotPct: parseFloat(((h / shots) * 100).toFixed(1)),
          acs: parseFloat((scoreSum / rnd).toFixed(1)),
          ddDelta: Math.round((dmg - rcvd) / rnd),
          kadRatio: parseFloat(((kSum + aSum) / Math.max(dSum, 1)).toFixed(2)),
          killsPerRound: parseFloat((kSum / rnd).toFixed(2))
        };
      };

      const storedCurrentAct = latestSeasonKey
        ? aggregateStored(storedMatches.filter((m) => (m?.meta?.season?.short || '').toLowerCase() === latestSeasonKey))
        : null;
      const storedAllActs = aggregateStored(storedMatches);

      const lifetimeLosses = Math.max(0, lifetimeGames - lifetimeWins);
      const allActsRecord = {
        wins: lifetimeWins,
        losses: lifetimeLosses,
        matchesPlayed: lifetimeGames,
        winRate: lifetimeGames > 0 ? parseFloat(((lifetimeWins / lifetimeGames) * 100).toFixed(1)) : 0,
        ...(storedAllActs || {})
      };

      const realParsed = computeRealStatsFromMatches(
        allMatches,
        accountData?.puuid,
        accountData?.name || cleanName,
        accountData?.tag || cleanTag,
        tierInfo,
        seasonWins,
        seasonLosses,
        allActsRecord
      );

      // Upgrade current-act overview ADR/KD/HS%/ACS/DDΔ/KAD with larger stored-matches sample when available!
      if (realParsed && storedCurrentAct && storedCurrentAct.sampleCount >= (allMatches?.length || 0)) {
        realParsed.stats = {
          ...realParsed.stats,
          adr: storedCurrentAct.adr,
          kd: storedCurrentAct.kd,
          headshotPct: storedCurrentAct.headshotPct,
          acs: storedCurrentAct.acs,
          ddDelta: storedCurrentAct.ddDelta,
          kadRatio: storedCurrentAct.kadRatio,
          killsPerRound: storedCurrentAct.killsPerRound
        };
      }

      const seasonWinRate = seasonGames > 0 ? parseFloat(((seasonWins / seasonGames) * 100).toFixed(1)) : 0;

      // Enrich match lists with stored-matches so Competitive and non-Comp modes show full history instead of 1-2 matches
      const storedCompParsed = convertStoredMatchesToParsed(storedMatches, 'competitive', tierInfo)
        .filter((m) => m.modeKey === 'competitive');
      const storedAllParsed = convertStoredMatchesToParsed(storedAllMatches, 'unrated', tierInfo);

      const mergedCompMatches = mergeParsedMatches(realParsed?.parsedComp || [], storedCompParsed, 100);
      const mergedAllMatches = mergeParsedMatches(realParsed?.parsedAll || [], [...storedAllParsed, ...storedCompParsed], 120);

      const enrichedGroupedMatches = groupParsedMatchesByDate(mergedCompMatches);
      const enrichedAllMatchesGrouped = groupParsedMatchesByDate(mergedAllMatches);
      const enrichedModeMatches = {
        unrated: groupParsedMatchesByDate(mergedAllMatches.filter((m) => m.modeKey === 'unrated')),
        swiftplay: groupParsedMatchesByDate(mergedAllMatches.filter((m) => m.modeKey === 'swiftplay')),
        spikerush: groupParsedMatchesByDate(mergedAllMatches.filter((m) => m.modeKey === 'spikerush')),
        deathmatch: groupParsedMatchesByDate(mergedAllMatches.filter((m) => m.modeKey === 'deathmatch')),
        premier: groupParsedMatchesByDate(mergedAllMatches.filter((m) => m.modeKey === 'premier'))
      };

      const basePayload = realParsed || {
        stats: { kd: 0, winRate: seasonWinRate, headshotPct: 0, adr: 0, acs: 0, ddDelta: 0, kadRatio: 0, topPercent: 'Canlı Riot Verisi', matchesPlayed: seasonGames, wins: seasonWins, losses: seasonLosses, kast: 0 },
        topAgents: [],
        topMaps: [],
        topWeapons: [],
        wingmanCoaching: null,
        roles: [],
        bestMatches: [],
        premierTeam: null,
        groupedMatches: [],
        modeMatches: {},
        recentMatches: []
      };

      return {
        name: accountData?.name || cleanName,
        tag: accountData?.tag || cleanTag,
        region: region.toUpperCase(),
        level,
        views: 1,
        isRealLive: true,
        allActsRecord,
        seasonHistory,
        mmrHistory,
        cardImage: cardImg,
        avatar: avatarImg,
        currentRank: {
          tier: tierInfo.name,
          ratingText: rawTier,
          rr,
          leaderboardRank: currentData?.leaderboard_rank || null,
          icon: tierInfo.icon
        },
        peakRank: {
          tier: peakTierInfo.name,
          ratingText: peakRawTier,
          act: peakSeason,
          icon: peakTierInfo.icon
        },
        ...basePayload,
        groupedMatches: enrichedGroupedMatches,
        allMatchesGrouped: enrichedAllMatchesGrouped,
        modeMatches: enrichedModeMatches
      };
    }
  } catch (err) {
    console.warn('Canlı HenrikDev bağlantısı kurulamadı:', err);
  }

  return {
    name: cleanName,
    tag: cleanTag,
    region: 'TR',
    level: 0,
    views: 0,
    isRealLive: false,
    needsApiKey: true,
    cardImage: 'https://media.valorant-api.com/playercards/33290610-449e-ec43-8517-578964d4b2ee/wideart.png',
    avatar: 'https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/displayicon.png',
    currentRank: {
      tier: 'API Anahtarı Gerekli',
      ratingText: 'API Anahtarı Gerekli',
      rr: 0,
      icon: VALORANT_TIER_MAP[0].icon
    },
    peakRank: {
      tier: '—',
      ratingText: '—',
      act: '—',
      icon: VALORANT_TIER_MAP[0].icon
    },
    stats: {
      kd: 0, winRate: 0, headshotPct: 0, adr: 0, acs: 0, ddDelta: 0, kadRatio: 0,
      topPercent: 'API Bağlı Değil', matchesPlayed: 0, wins: 0, losses: 0, kast: 0
    },
    topAgents: [],
    topMaps: [],
    topWeapons: [],
    wingmanCoaching: null,
    roles: [],
    bestMatches: [],
    premierTeam: null,
    accuracy: null,
    last20Summary: null,
    recentStrip: [],
    groupedMatches: [],
    modeMatches: {},
    recentMatches: []
  };
}

// Fetch mode-specific REAL live matches on demand (Dereceli / Derecesiz / Tam Gaz / Ölüm Kalım / Spike'a Hücum / Premier / Tüm Modlar)
export async function getValorantMatchesByMode(username, tag, modeKey, apiKey = null, region = 'tr') {
  const cleanName = (username || '').trim();
  const cleanTag = (tag || 'TR1').trim();
  const apiShard = region === 'tr' ? 'eu' : (region || 'eu').toLowerCase();

  if (!cleanName) return [];

  const modeParamMap = {
    all: '',
    competitive: 'competitive',
    unrated: 'unrated',
    swiftplay: 'swiftplay',
    spikerush: 'spikerush',
    deathmatch: 'deathmatch',
    premier: 'premier'
  };
  const apiMode = modeKey in modeParamMap ? modeParamMap[modeKey] : 'unrated';
  const modeQuery = apiMode ? `&mode=${apiMode}` : '';

  try {
    const [v3Res, storedRes] = await Promise.allSettled([
      henrikFetch(
        `/valorant/v3/matches/${apiShard}/${encodeURIComponent(cleanName)}/${encodeURIComponent(cleanTag)}?size=10${modeQuery}`,
        apiKey
      ),
      henrikFetch(
        `/valorant/v1/stored-matches/${apiShard}/${encodeURIComponent(cleanName)}/${encodeURIComponent(cleanTag)}?size=100${modeQuery}`,
        apiKey
      )
    ]);

    let rawMatches = v3Res.status === 'fulfilled' && Array.isArray(v3Res.value?.data) ? v3Res.value.data : [];
    const storedRaw = storedRes.status === 'fulfilled' && Array.isArray(storedRes.value?.data) ? storedRes.value.data : [];

    if (rawMatches.length === 0) {
      try {
        const retryJson = await henrikFetch(
          `/valorant/v3/matches/${apiShard}/${encodeURIComponent(cleanName)}/${encodeURIComponent(cleanTag)}?size=5${modeQuery}`,
          apiKey
        );
        rawMatches = Array.isArray(retryJson?.data) ? retryJson.data : [];
      } catch (_) {}
    }

    const tierInfo = VALORANT_TIER_MAP[0];
    const parsedV3 = rawMatches.length > 0
      ? computeRealStatsFromMatches(rawMatches, null, cleanName, cleanTag, tierInfo, 0, 0, null)
      : null;

    const v3List = (parsedV3?.parsedAll || []).filter((m) => modeKey === 'all' || m.modeKey === modeKey);
    const storedList = convertStoredMatchesToParsed(storedRaw, modeKey === 'all' ? 'unrated' : modeKey, tierInfo)
      .filter((m) => modeKey === 'all' || m.modeKey === modeKey);

    const merged = mergeParsedMatches(v3List, storedList, 100);
    return groupParsedMatchesByDate(merged);
  } catch (err) {
    console.warn(`Canlı ${modeKey} maçları çekilemedi:`, err);
    return [];
  }
}

// Lazy-load full 10-player lobby details when clicking a stored-matches summary row
export async function getValorantMatchDetail(matchId, username, tag, apiKey = null) {
  if (!matchId || String(matchId).startsWith('stored-')) return null;
  try {
    const json = await henrikFetch(`/valorant/v2/match/${encodeURIComponent(matchId)}`, apiKey);
    const matchObj = json?.data;
    if (!matchObj) return null;
    const parsed = computeRealStatsFromMatches(
      [matchObj],
      null,
      (username || '').trim(),
      (tag || 'TR1').trim(),
      VALORANT_TIER_MAP[0],
      0,
      0,
      null
    );
    return parsed?.parsedAll?.[0] || null;
  } catch (err) {
    console.warn('Maç detayı alınamadı:', err);
    return null;
  }
}

// Fetch REAL LIVE Radiant Leaderboard (Top 100) for EU / NA / AP / KR
export async function getValorantLeaderboard(region = 'eu', apiKey = null) {
  const apiShard = region === 'tr' ? 'eu' : (region || 'eu').toLowerCase();
  try {
    const json = await henrikFetch(`/valorant/v2/leaderboard/${apiShard}`, apiKey);
    const players = json?.players || json?.data?.players || [];
    if (!Array.isArray(players)) return [];
    return players.slice(0, 100).map((p, idx) => ({
      rank: p.leaderboardRank || idx + 1,
      name: p.IsAnonymized ? 'Gizli Oyuncu' : (p.gameName || 'Radiant'),
      tag: p.IsAnonymized ? 'ANON' : (p.tagLine || apiShard.toUpperCase()),
      isAnonymized: Boolean(p.IsAnonymized),
      rr: p.rankedRating || 0,
      wins: p.numberOfWins || 0,
      tier: p.competitiveTier || 27,
      cardId: p.PlayerCardID || null,
      avatar: p.PlayerCardID
        ? `https://media.valorant-api.com/playercards/${p.PlayerCardID}/displayicon.png`
        : 'https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/displayicon.png'
    }));
  } catch (err) {
    console.warn('Canlı lider tablosu çekilemedi:', err);
    return [];
  }
}

const DDRAGON_VER = '15.1.1';

function calcLolWingmanScore({ kdaVal = 2.5, csPerMin = 6.5, kp = 55, winRate = 50 }) {
  const kdaPart = Math.min(340, kdaVal * 72);
  const csPart = Math.min(260, csPerMin * 30);
  const kpPart = Math.min(220, kp * 3.1);
  const wrPart = Math.min(180, winRate * 2.7);
  return Math.max(150, Math.min(1000, Math.round(kdaPart + csPart + kpPart + wrPart)));
}

export function buildLolCoaching({ kdaVal, csPerMin, kp, winRate, topChamp }) {
  const score = calcLolWingmanScore({ kdaVal, csPerMin, kp, winRate });
  const gradeInfo = getWingmanGrade(score);
  const tips = [];
  if (csPerMin >= 7.5) {
    tips.push({ type: 'positive', title: `Harika Farm (${csPerMin} CS/dk)`, text: 'Minyon skorun lig ortalamasının üstünde; altın avantajını ejder ve kule baskısına çevir.' });
  } else {
    tips.push({ type: 'warning', title: `Farm Geliştirilebilir (${csPerMin} CS/dk)`, text: 'Orta oyunda yan koridor dalgalarını toplamayı ihmal etme. +1.5 CS/dk ekstra bir tam eşya demektir.' });
  }
  if (kp >= 58) {
    tips.push({ type: 'positive', title: `Yüksek Takım Katkısı (%${kp} KP)`, text: 'Harita savaşlarına çok iyi katılıyorsun, takımının en büyük taşıyıcılarından birisin.' });
  } else {
    tips.push({ type: 'info', title: `Harita Katılımını Artır (%${kp} KP)`, text: 'Ejder ve Baron öncesi koridoru itip takımına erken destek ver.' });
  }
  if (kdaVal >= 3.2) {
    tips.push({ type: 'positive', title: `Düşük Ölüm & Yüksek KDA (${kdaVal.toFixed(2)})`, text: 'Pozisyon alman çok temiz; koridor üstünlüğünü haritaya yaymaya devam et.' });
  } else {
    tips.push({ type: 'warning', title: `Ölüm Sayısını Azalt (${kdaVal.toFixed(2)} KDA)`, text: 'Görüş totemlerini (Control Ward) nehir çalılarına koyarak gereksiz gank ölümlerini engelle.' });
  }
  if (topChamp) {
    tips.push({ type: 'info', title: `En Güçlü Şampiyonun: ${topChamp.name}`, text: `${topChamp.name} ile %${topChamp.winRate} kazanma oranına sahipsin. Derecelide bu şampiyonu önceliklendir.` });
  }
  return { score, gradeInfo, tips };
}

// Fetch LoL player stats (Routes through secure Vercel /api/riot proxy first — zero CORS & zero fake stats!)
export async function getLolPlayer(username, tag = 'TR1', apiKey = null, region = 'tr1') {
  const cleanName = (username || '').trim();
  const cleanTag = (tag || 'TR1').trim();
  const query = `${cleanName.toLowerCase()}#${cleanTag.toLowerCase()}`;
  const effectiveRiotKey =
    (apiKey && apiKey.trim().length > 10 ? apiKey.trim() : (import.meta.env.VITE_RIOT_API_KEY || '').trim());

  const platform = (region || 'tr1').toLowerCase(); // tr1, euw1, na1, kr
  const routing = platform === 'na1' ? 'americas' : platform === 'kr' ? 'asia' : 'europe';

  if (!cleanName) {
    return null;
  }

  let serverErrorCode = null;
  let serverErrorMessage = null;

  // 1. Primary path: Vercel Serverless Proxy (/api/riot) — works with server RIOT_API_KEY or optional X-Riot-Token
  const backendBase = APP_CONFIG.BACKEND_URL;
  const canTryProxy =
    Boolean(backendBase) ||
    (typeof window !== 'undefined' && window.location.protocol.startsWith('http') && !window.electronAPI?.isDesktop);

  if (canTryProxy) {
    try {
      const proxyUrl = `${backendBase || ''}/api/riot?name=${encodeURIComponent(cleanName)}&tag=${encodeURIComponent(cleanTag)}&region=${encodeURIComponent(platform)}`;
      const headers = effectiveRiotKey.length > 10 ? { 'X-Riot-Token': effectiveRiotKey } : {};
      const proxyRes = await fetch(proxyUrl, { headers });
      const contentType = proxyRes.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const json = await proxyRes.json();
        if (json?.ok && json?.profile) {
          const p = json.profile;
          return {
            ...p,
            wingmanCoaching: buildLolCoaching({
              kdaVal: p.stats?.kdaNum || 0,
              csPerMin: p.stats?.csPerMin || 0,
              kp: p.stats?.killParticipation || 0,
              winRate: p.currentRank?.winRate || 0,
              topChamp: p.topChampions?.[0]
            })
          };
        }
        serverErrorCode = json?.errorCode || null;
        serverErrorMessage = json?.error || null;
      }
    } catch (_) {}
  }

  // 2. Desktop / local fallback: Direct Riot LoL API if user provided an RGAPI key locally
  if (effectiveRiotKey.length > 10 && (!serverErrorCode || serverErrorCode === 'NO_RIOT_KEY')) {
    try {
      const headers = { 'X-Riot-Token': effectiveRiotKey };
      const accRes = await fetch(
        `https://${routing}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(cleanName)}/${encodeURIComponent(cleanTag)}`,
        { headers }
      );
      if (accRes.ok) {
        const acc = await accRes.json();
        const puuid = acc.puuid;
        const [sumRes, idsRes, leaguePuuidRes] = await Promise.allSettled([
          fetch(`https://${platform}.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/${puuid}`, { headers }).then((r) => (r.ok ? r.json() : null)),
          fetch(`https://${routing}.api.riotgames.com/lol/match/v5/matches/by-puuid/${puuid}/ids?start=0&count=10`, { headers }).then((r) => (r.ok ? r.json() : [])),
          fetch(`https://${platform}.api.riotgames.com/lol/league/v4/entries/by-puuid/${puuid}`, { headers }).then((r) => (r.ok ? r.json() : null))
        ]);
        const summoner = sumRes.status === 'fulfilled' ? sumRes.value : null;
        const matchIds = idsRes.status === 'fulfilled' && Array.isArray(idsRes.value) ? idsRes.value : [];
        let entries = leaguePuuidRes.status === 'fulfilled' && Array.isArray(leaguePuuidRes.value) ? leaguePuuidRes.value : null;

        let soloRank = null;
        if (!entries && summoner?.id) {
          const leagueRes = await fetch(
            `https://${platform}.api.riotgames.com/lol/league/v4/entries/by-summoner/${summoner.id}`,
            { headers }
          );
          if (leagueRes.ok) {
            entries = await leagueRes.json();
          }
        }
        if (Array.isArray(entries)) {
          soloRank = entries.find((e) => e.queueType === 'RANKED_SOLO_5x5') || entries[0] || null;
        }

        const matchDetails = await Promise.all(
          matchIds.slice(0, 8).map((id) =>
            fetch(`https://${routing}.api.riotgames.com/lol/match/v5/matches/${id}`, { headers })
              .then((r) => (r.ok ? r.json() : null))
              .catch(() => null)
          )
        );

        let kSum = 0, dSum = 0, aSum = 0, csSum = 0, durMinSum = 0, dmgSum = 0, kpSum = 0, validCount = 0;
        const champMap = {};
        const recentMatches = [];

        for (const md of matchDetails) {
          if (!md?.info?.participants) continue;
          const me = md.info.participants.find((p) => p.puuid === puuid);
          if (!me) continue;
          validCount++;
          const durMin = Math.max((md.info.gameDuration || 1200) / 60, 1);
          const teamKills = Math.max(
            md.info.participants.filter((p) => p.teamId === me.teamId).reduce((s, p) => s + (p.kills || 0), 0),
            1
          );
          const myCs = (me.totalMinionsKilled || 0) + (me.neutralMinionsKilled || 0);
          const myKp = Math.round(((me.kills + me.assists) / teamKills) * 100);

          kSum += me.kills || 0;
          dSum += me.deaths || 0;
          aSum += me.assists || 0;
          csSum += myCs;
          durMinSum += durMin;
          dmgSum += me.totalDamageDealtToChampions || 0;
          kpSum += myKp;

          const cName = me.championName || 'Ahri';
          const cIcon = `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VER}/img/champion/${cName}.png`;
          if (!champMap[cName]) champMap[cName] = { name: cName, icon: cIcon, games: 0, wins: 0, k: 0, d: 0, a: 0 };
          champMap[cName].games++;
          if (me.win) champMap[cName].wins++;
          champMap[cName].k += me.kills || 0;
          champMap[cName].d += me.deaths || 0;
          champMap[cName].a += me.assists || 0;

          const mins = Math.floor(durMin);
          const secs = Math.round((durMin - mins) * 60);
          recentMatches.push({
            id: md.metadata?.matchId || `lol-${validCount}`,
            champion: cName,
            championIcon: cIcon,
            result: me.win ? 'VICTORY' : 'DEFEAT',
            kda: `${me.kills} / ${me.deaths} / ${me.assists}`,
            cs: myCs,
            csPerMin: (myCs / durMin).toFixed(1),
            damage: me.totalDamageDealtToChampions || 0,
            kp: myKp,
            mode: md.info.gameMode || 'Ranked Solo',
            time: `${mins}d ${secs}s`,
            date: new Date(md.info.gameCreation || Date.now()).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }),
            items: [me.item0, me.item1, me.item2, me.item3, me.item4, me.item5].filter((x) => x > 0)
          });
        }

        const kdaNum = parseFloat(((kSum + aSum) / Math.max(dSum, 1)).toFixed(2));
        const csPerMinNum = parseFloat((csSum / Math.max(durMinSum, 1)).toFixed(1));
        const avgKp = validCount > 0 ? Math.round(kpSum / validCount) : 0;
        const avgDmg = validCount > 0 ? Math.round(dmgSum / validCount) : 0;
        const wins = soloRank?.wins ?? recentMatches.filter((m) => m.result === 'VICTORY').length;
        const losses = soloRank?.losses ?? recentMatches.filter((m) => m.result !== 'VICTORY').length;
        const winRate = parseFloat(((wins / Math.max(wins + losses, 1)) * 100).toFixed(1));

        const topChampions = Object.values(champMap)
          .sort((a, b) => b.games - a.games)
          .slice(0, 5)
          .map((c) => ({
            name: c.name,
            icon: c.icon,
            games: c.games,
            winRate: Math.round((c.wins / Math.max(c.games, 1)) * 100),
            kda: ((c.k + c.a) / Math.max(c.d, 1)).toFixed(2)
          }));

        return {
          name: acc.gameName || cleanName,
          tag: acc.tagLine || cleanTag,
          region: platform.toUpperCase(),
          level: summoner?.summonerLevel || 1,
          isRealLive: true,
          avatar: `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VER}/img/profileicon/${summoner?.profileIconId || 588}.png`,
          currentRank: {
            tier: soloRank ? `${soloRank.tier} ${soloRank.rank}` : 'Unranked',
            lp: soloRank?.leaguePoints || 0,
            wins,
            losses,
            winRate
          },
          stats: {
            kda: `${kdaNum}:1`,
            kdaNum,
            csPerMin: csPerMinNum,
            killParticipation: avgKp,
            avgDamage: avgDmg.toLocaleString('tr-TR')
          },
          wingmanCoaching: buildLolCoaching({ kdaVal: kdaNum, csPerMin: csPerMinNum, kp: avgKp, winRate, topChamp: topChampions[0] }),
          topChampions,
          recentMatches
        };
      }
    } catch (err) {
      console.warn('Canlı Riot LoL API bağlantısı kurulamadı:', err);
    }
  }

  // 3. Showcase presets ONLY for well-known pro demo buttons (Faker#T1 etc.)
  const preset = MOCK_LOL_PLAYERS[query];
  if (preset) {
    const kdaNum = parseFloat(String(preset.stats?.kda || '3.2').split(':')[0]) || 3.2;
    const csPerMinNum = parseFloat(preset.stats?.csPerMin) || 7.4;
    const kpNum = parseInt(preset.stats?.killParticipation) || 60;
    const wrNum = parseFloat(preset.currentRank?.winRate) || 56;
    return {
      ...preset,
      region: platform.toUpperCase(),
      isRealLive: false,
      isShowcaseDemo: true,
      errorCode: serverErrorCode || 'DEMO_PRESET',
      errorMessage: serverErrorMessage || 'Örnek Esporcu Vitrin Profili (Canlı Riot API için sunucuda RIOT_API_KEY gerekir).',
      wingmanCoaching: buildLolCoaching({ kdaVal: kdaNum, csPerMin: csPerMinNum, kp: kpNum, winRate: wrNum, topChamp: preset.topChampions?.[0] })
    };
  }

  // 4. NEVER fabricate fake rank/stats for a real user's Riot ID!
  return {
    name: cleanName,
    tag: cleanTag.toUpperCase(),
    region: platform.toUpperCase(),
    level: '—',
    isRealLive: false,
    needsRiotKey: serverErrorCode === 'NO_RIOT_KEY' || serverErrorCode === 'KEY_EXPIRED' || !serverErrorCode,
    errorCode: serverErrorCode || 'NO_RIOT_KEY',
    errorMessage:
      serverErrorMessage ||
      'Gerçek LoL istatistiklerini çekmek için Vercel sunucusunda RIOT_API_KEY tanımlı olmalıdır (Rastgele sahte rank gösterimi devre dışı bırakıldı).',
    avatar: `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VER}/img/profileicon/588.png`,
    currentRank: { tier: 'Veri Alınamadı', lp: 0, wins: 0, losses: 0, winRate: 0 },
    stats: { kda: '—', kdaNum: 0, csPerMin: '—', killParticipation: 0, avgDamage: '—' },
    topChampions: [],
    recentMatches: [],
    wingmanCoaching: null
  };
}

export async function getLiveValorantLobby() {
  return LIVE_VALORANT_LOBBY;
}

// Unified Multi-Game Live API Fetcher (CS2 Faceit, Apex Legends, Fortnite)
export async function fetchGameTrackerProfile(game, query, platform = 'PC') {
  const clean = String(query || '').trim();
  if (!clean) return null;
  const backendBase = APP_CONFIG.BACKEND_URL;
  const canTryProxy =
    Boolean(backendBase) ||
    (typeof window !== 'undefined' && window.location.protocol.startsWith('http') && !window.electronAPI?.isDesktop);
  if (!canTryProxy) return null;

  try {
    const url = `${backendBase || ''}/api/tracker?game=${encodeURIComponent(game)}&query=${encodeURIComponent(clean)}&platform=${encodeURIComponent(platform)}`;
    const res = await fetch(url);
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return null;
    const json = await res.json();
    if (json?.ok && json?.profile) {
      return { ...json.profile, isRealLive: true };
    }
    return { ok: false, errorCode: json?.errorCode || 'NO_KEY', error: json?.error || null };
  } catch {
    return null;
  }
}
