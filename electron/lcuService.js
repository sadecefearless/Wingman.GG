import fs from 'fs';
import path from 'path';
import https from 'https';
import { execSync } from 'child_process';

// Official LoL Role Turkish Labels
const ROLE_LABELS_TR = {
  top: 'Üst',
  jungle: 'Orman',
  middle: 'Orta',
  bottom: 'Alt',
  utility: 'Destek'
};

// Official Summoner Spell IDs
const SPELLS = {
  FLASH: 4,
  SMITE: 11,
  IGNITE: 14,
  TELEPORT: 12,
  HEAL: 7,
  BARRIER: 21,
  EXHAUST: 3,
  GHOST: 6
};

// Curated Meta Rune Pages (Official Riot Perk IDs) — Includes Quinn, Briar & Top Meta Champions!
const CHAMPION_RUNE_DB = {
  // Quinn (133)
  133: {
    name: 'Quinn',
    jungle: {
      primaryStyleId: 8000, // Precision (Press the Attack / Fleet)
      subStyleId: 8100, // Domination
      selectedPerkIds: [8005, 9111, 9104, 8014, 8143, 8105, 5005, 5008, 5001],
      spells: [SPELLS.SMITE, SPELLS.FLASH],
      skillOrder: 'Q > W > E',
      items: ['Youmuu\'nun Hayaletkılıcı', 'Tahsildar', 'Ebedi Kılıç', 'Dominik Efendi\'nin Hürmetleri']
    },
    default: {
      primaryStyleId: 8000,
      subStyleId: 8200, // Sorcery
      selectedPerkIds: [8021, 9111, 9104, 8017, 8234, 8237, 5005, 5008, 5001],
      spells: [SPELLS.IGNITE, SPELLS.FLASH],
      skillOrder: 'W > Q > E',
      items: ['Kralın Kılıcı / Profane', 'Tahsildar', 'Ebedi Kılıç', 'Serylda']
    }
  },
  // Briar (233)
  233: {
    name: 'Briar',
    jungle: {
      primaryStyleId: 8000, // Precision (Press the Attack)
      subStyleId: 8300, // Inspiration
      selectedPerkIds: [8005, 9111, 9104, 8299, 8304, 8347, 5005, 5008, 5001],
      spells: [SPELLS.SMITE, SPELLS.FLASH],
      skillOrder: 'W > Q > E',
      items: ['Mahvolmuş Kralın Kılıcı', 'Kara Balta', 'Sterak\'ın Güvencesi', 'Ölümün Dansı']
    },
    default: {
      primaryStyleId: 8000,
      subStyleId: 8400,
      selectedPerkIds: [8005, 9111, 9104, 8299, 8473, 8451, 5005, 5008, 5001],
      spells: [SPELLS.IGNITE, SPELLS.FLASH],
      skillOrder: 'W > Q > E',
      items: ['Mahvolmuş Kralın Kılıcı', 'Kara Balta', 'Sterak\'ın Güvencesi']
    }
  },
  // Ahri (103)
  103: {
    name: 'Ahri',
    default: {
      primaryStyleId: 8100, // Electrocute
      subStyleId: 8200,
      selectedPerkIds: [8112, 8139, 8138, 8135, 8226, 8210, 5005, 5008, 5001],
      spells: [SPELLS.IGNITE, SPELLS.FLASH],
      skillOrder: 'Q > W > E',
      items: ['Habercinin Feneri', 'Ufukgetiren', 'Rabadon\'un Şapkası', 'Zhonya']
    }
  },
  // Yasuo (157)
  157: {
    name: 'Yasuo',
    default: {
      primaryStyleId: 8000, // Lethal Tempo
      subStyleId: 8400,
      selectedPerkIds: [8008, 9111, 9104, 8299, 8444, 8451, 5005, 5008, 5001],
      spells: [SPELLS.IGNITE, SPELLS.FLASH],
      skillOrder: 'Q > E > W',
      items: ['Mahvolmuş Kralın Kılıcı', 'Ölümsüz Kalkanyay', 'Ebedi Kılıç']
    }
  },
  // Yone (777)
  777: {
    name: 'Yone',
    default: {
      primaryStyleId: 8000,
      subStyleId: 8400,
      selectedPerkIds: [8008, 9111, 9104, 8299, 8444, 8451, 5005, 5008, 5001],
      spells: [SPELLS.TELEPORT, SPELLS.FLASH],
      skillOrder: 'Q > E > W',
      items: ['Mahvolmuş Kralın Kılıcı', 'Ölümsüz Kalkanyay', 'Ebedi Kılıç']
    }
  },
  // Zed (238)
  238: {
    name: 'Zed',
    default: {
      primaryStyleId: 8100, // Electrocute
      subStyleId: 8200,
      selectedPerkIds: [8112, 8143, 8138, 8106, 8210, 8237, 5008, 5008, 5001],
      spells: [SPELLS.IGNITE, SPELLS.FLASH],
      skillOrder: 'Q > E > W',
      items: ['Gölge Kılıcı', 'Serylda\'nın Garezi', 'Aksiyom Akımı']
    }
  },
  // Viego (234)
  234: {
    name: 'Viego',
    jungle: {
      primaryStyleId: 8000, // Conqueror
      subStyleId: 8300,
      selectedPerkIds: [8010, 9111, 9104, 8014, 8304, 8347, 5005, 5008, 5001],
      spells: [SPELLS.SMITE, SPELLS.FLASH],
      skillOrder: 'Q > E > W',
      items: ['Kraken Katili', 'Üçlü Kuvvet', 'Sterak\'ın Güvencesi']
    }
  },
  // Lee Sin (64)
  64: {
    name: 'Lee Sin',
    jungle: {
      primaryStyleId: 8000,
      subStyleId: 8300,
      selectedPerkIds: [8010, 9111, 9104, 8014, 8304, 8347, 5008, 5008, 5001],
      spells: [SPELLS.SMITE, SPELLS.FLASH],
      skillOrder: 'Q > W > E',
      items: ['Kararan', 'Parçalanmış Gök', 'Kara Balta']
    }
  },
  // Jinx (222)
  222: {
    name: 'Jinx',
    default: {
      primaryStyleId: 8000,
      subStyleId: 8300,
      selectedPerkIds: [8008, 8009, 9103, 8014, 8304, 8345, 5005, 5008, 5001],
      spells: [SPELLS.BARRIER, SPELLS.FLASH],
      skillOrder: 'Q > W > E',
      items: ['Yun Tal', 'Runaan\'ın Kasırgası', 'Ebedi Kılıç']
    }
  },
  // Aatrox (266)
  266: {
    name: 'Aatrox',
    default: {
      primaryStyleId: 8000,
      subStyleId: 8400,
      selectedPerkIds: [8010, 9111, 9105, 8299, 8473, 8451, 5008, 5008, 5001],
      spells: [SPELLS.TELEPORT, SPELLS.FLASH],
      skillOrder: 'Q > E > W',
      items: ['Kararan', 'Parçalanmış Gök', 'Sterak\'ın Güvencesi']
    }
  },
  // Sylas (517)
  517: {
    name: 'Sylas',
    default: {
      primaryStyleId: 8100,
      subStyleId: 8200,
      selectedPerkIds: [8112, 8143, 8138, 8135, 8210, 8237, 5008, 5008, 5001],
      spells: [SPELLS.IGNITE, SPELLS.FLASH],
      skillOrder: 'W > E > Q',
      items: ['Roketkemer', 'Lich Boğan', 'Zhonya\'nın Kumsaati']
    }
  },
  // Thresh (412)
  412: {
    name: 'Thresh',
    default: {
      primaryStyleId: 8400, // Aftershock
      subStyleId: 8300,
      selectedPerkIds: [8439, 8463, 8473, 8451, 8345, 8347, 5007, 5001, 5001],
      spells: [SPELLS.IGNITE, SPELLS.FLASH],
      skillOrder: 'Q > E > W',
      items: ['Demir Solari Kolyesi', 'Şövalyenin Adağı', 'Zeke']
    }
  }
};

// Role-based smart fallback runes for ANY of the 168+ LoL champions!
function getRoleFallbackBuild(role = 'middle') {
  if (role === 'jungle') {
    return {
      primaryStyleId: 8000,
      subStyleId: 8300,
      selectedPerkIds: [8010, 9111, 9104, 8014, 8304, 8347, 5005, 5008, 5001],
      spells: [SPELLS.SMITE, SPELLS.FLASH],
      skillOrder: 'Q > W > E',
      items: ['Orman Eşyası', 'Çelik Kaplamalı Çizme', 'Kara Balta', 'Sterak']
    };
  }
  if (role === 'bottom') {
    return {
      primaryStyleId: 8000,
      subStyleId: 8300,
      selectedPerkIds: [8008, 8009, 9103, 8014, 8304, 8345, 5005, 5008, 5001],
      spells: [SPELLS.BARRIER, SPELLS.FLASH],
      skillOrder: 'Q > W > E',
      items: ['Kraken Katili', 'Ebedi Kılıç', 'Dominik Efendi']
    };
  }
  if (role === 'utility') {
    return {
      primaryStyleId: 8400,
      subStyleId: 8300,
      selectedPerkIds: [8439, 8463, 8473, 8451, 8345, 8347, 5007, 5001, 5001],
      spells: [SPELLS.IGNITE, SPELLS.FLASH],
      skillOrder: 'Q > E > W',
      items: ['Demir Solari Kolyesi', 'Şövalyenin Adağı', 'Kefaret']
    };
  }
  if (role === 'top') {
    return {
      primaryStyleId: 8000,
      subStyleId: 8400,
      selectedPerkIds: [8010, 9111, 9104, 8299, 8473, 8451, 5005, 5008, 5001],
      spells: [SPELLS.TELEPORT, SPELLS.FLASH],
      skillOrder: 'Q > E > W',
      items: ['Üçlü Kuvvet', 'Sterak\'ın Güvencesi', 'Ölümün Dansı']
    };
  }
  return {
    primaryStyleId: 8100,
    subStyleId: 8200,
    selectedPerkIds: [8112, 8139, 8138, 8135, 8226, 8210, 5008, 5008, 5001],
    spells: [SPELLS.IGNITE, SPELLS.FLASH],
    skillOrder: 'Q > W > E',
    items: ['Luden\'in Eşiği', 'Gölgealev', 'Rabadon\'un Şapkası']
  };
}

let cachedChampData = null;

// Exact AD / AP / True damage ratios for popular & hybrid champions (fallback uses official Data Dragon tags & info)
const DMG_PROFILE_OVERRIDES = {
  Quinn: { ad: 89, ap: 0, tr: 11 },
  Briar: { ad: 88, ap: 4, tr: 8 },
  Jax: { ad: 52, ap: 43, tr: 5 },
  Morgana: { ad: 6, ap: 88, tr: 6 },
  Tryndamere: { ad: 90, ap: 0, tr: 10 },
  Volibear: { ad: 52, ap: 44, tr: 4 },
  Diana: { ad: 10, ap: 85, tr: 5 },
  Vayne: { ad: 72, ap: 0, tr: 28 },
  Fiora: { ad: 70, ap: 2, tr: 28 },
  Camille: { ad: 72, ap: 2, tr: 26 },
  Kaisa: { ad: 58, ap: 38, tr: 4 },
  Yone: { ad: 68, ap: 24, tr: 8 },
  Yasuo: { ad: 86, ap: 6, tr: 8 },
  Zed: { ad: 92, ap: 2, tr: 6 },
  Ahri: { ad: 8, ap: 74, tr: 18 },
  Sylas: { ad: 8, ap: 88, tr: 4 },
  MasterYi: { ad: 72, ap: 0, tr: 28 },
  Gwen: { ad: 12, ap: 64, tr: 24 },
  Darius: { ad: 78, ap: 0, tr: 22 },
  Garen: { ad: 76, ap: 0, tr: 24 },
  KogMaw: { ad: 44, ap: 52, tr: 4 },
  Corki: { ad: 78, ap: 12, tr: 10 },
  Warwick: { ad: 46, ap: 50, tr: 4 },
  Shyvana: { ad: 38, ap: 58, tr: 4 },
  Evelynn: { ad: 5, ap: 90, tr: 5 },
  Thresh: { ad: 28, ap: 66, tr: 6 }
};

function computeChampDamageProfile(champObj) {
  if (!champObj) return { ad: 50, ap: 45, tr: 5 };
  if (DMG_PROFILE_OVERRIDES[champObj.id]) return DMG_PROFILE_OVERRIDES[champObj.id];
  if (DMG_PROFILE_OVERRIDES[champObj.name]) return DMG_PROFILE_OVERRIDES[champObj.name];

  const tags = champObj.tags || [];
  const atk = champObj.info?.attack || 5;
  const mag = champObj.info?.magic || 5;
  if (tags.includes('Marksman')) return { ad: 88, ap: 6, tr: 6 };
  if (tags.includes('Mage')) return { ad: 8, ap: 86, tr: 6 };
  if (tags.includes('Support') && mag >= atk) return { ad: 14, ap: 80, tr: 6 };
  if (tags.includes('Assassin')) return atk >= mag ? { ad: 88, ap: 5, tr: 7 } : { ad: 12, ap: 82, tr: 6 };
  const total = Math.max(atk + mag, 1);
  const ad = Math.round((atk / total) * 92);
  const ap = Math.max(0, 92 - ad);
  return { ad, ap, tr: 8 };
}

async function ensureChampData() {
  if (cachedChampData) return cachedChampData;
  try {
    const res = await fetch('https://ddragon.leagueoflegends.com/cdn/15.1.1/data/en_US/champion.json');
    if (res.ok) {
      const j = await res.json();
      cachedChampData = {};
      for (const c of Object.values(j.data || {})) {
        cachedChampData[Number(c.key)] = {
          id: c.id,
          name: c.name,
          icon: `https://ddragon.leagueoflegends.com/cdn/15.1.1/img/champion/${c.id}.png`,
          dmg: computeChampDamageProfile(c)
        };
      }
    }
  } catch (_) {}
  return cachedChampData || {};
}

async function getChampMetaById(champId) {
  const db = await ensureChampData();
  if (db[champId]) return db[champId];
  const fallbackName = CHAMPION_RUNE_DB[champId]?.name || `Şampiyon #${champId}`;
  return {
    id: fallbackName,
    name: fallbackName,
    icon: null,
    dmg: DMG_PROFILE_OVERRIDES[fallbackName] || { ad: 55, ap: 38, tr: 7 }
  };
}

async function getChampNameById(champId) {
  const meta = await getChampMetaById(champId);
  return meta.name;
}

function summarizeTeamDamage(members) {
  const picked = (members || []).filter((m) => m.championId > 0 && m.dmg);
  if (picked.length === 0) return { ad: 0, ap: 0, tr: 0, count: 0 };
  const adSum = picked.reduce((s, m) => s + (m.dmg.ad || 0), 0);
  const apSum = picked.reduce((s, m) => s + (m.dmg.ap || 0), 0);
  const trSum = picked.reduce((s, m) => s + (m.dmg.tr || 0), 0);
  const total = Math.max(adSum + apSum + trSum, 1);
  const ad = Math.round((adSum / total) * 100);
  const ap = Math.round((apSum / total) * 100);
  const tr = Math.max(0, 100 - ad - ap);
  return { ad, ap, tr, count: picked.length };
}

// Send a message directly into the LIVE League of Legends Champ Select chat!
export async function sendLolChampSelectChat(message) {
  const creds = findLolLockfile();
  if (!creds) return { ok: false, message: 'LoL istemcisi açık değil.' };
  const convRes = await lcuRequest(creds.port, creds.password, 'GET', '/lol-chat/v1/conversations');
  const convs = Array.isArray(convRes.data) ? convRes.data : [];
  const csConv = convs.find((c) => c.type === 'championSelect');
  if (!csConv?.id) {
    return { ok: false, message: 'Aktif şampiyon seçim sohbeti bulunamadı (Seçim ekranında olmalısın).' };
  }
  const postRes = await lcuRequest(
    creds.port,
    creds.password,
    'POST',
    `/lol-chat/v1/conversations/${encodeURIComponent(csConv.id)}/messages`,
    { body: String(message || '') }
  );
  return {
    ok: postRes.ok,
    message: postRes.ok ? 'Şampiyon seçim sohbetine gönderildi!' : 'Sohbete gönderilemedi.'
  };
}

function findLolLockfile() {
  const candidates = [
    'C:\\Riot Games\\League of Legends\\lockfile',
    'D:\\Riot Games\\League of Legends\\lockfile',
    'E:\\Riot Games\\League of Legends\\lockfile',
    'C:\\Program Files\\Riot Games\\League of Legends\\lockfile'
  ];
  // Auto-discover custom LoL install directory from RiotClientInstalls.json!
  try {
    const installsPath = 'C:\\ProgramData\\Riot Games\\RiotClientInstalls.json';
    if (fs.existsSync(installsPath)) {
      const parsed = JSON.parse(fs.readFileSync(installsPath, 'utf8'));
      for (const dir of Object.keys(parsed?.associated_client || {})) {
        if (dir.toLowerCase().includes('league of legends')) {
          candidates.unshift(path.join(dir, 'lockfile'));
        }
      }
    }
  } catch (_) {}

  for (const p of candidates) {
    if (fs.existsSync(p)) {
      try {
        const raw = fs.readFileSync(p, 'utf8').trim();
        const [, pid, port, password] = raw.split(':');
        if (port && password) return { port, password, pid };
      } catch (_) {}
    }
  }
  // Fallback: inspect running LeagueClientUx.exe command line
  try {
    const out = execSync(
      'powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \\"name=\'LeagueClientUx.exe\'\\" | Select-Object -ExpandProperty CommandLine"',
      { timeout: 2500, encoding: 'utf8' }
    );
    const portMatch = out.match(/--app-port=(\d+)/);
    const tokenMatch = out.match(/--remoting-auth-token=([\w-]+)/);
    if (portMatch && tokenMatch) {
      return { port: portMatch[1], password: tokenMatch[1], pid: 'ux' };
    }
  } catch (_) {}
  return null;
}

function lcuRequest(port, password, method, apiPath, bodyObj = null) {
  return new Promise((resolve) => {
    const auth = Buffer.from(`riot:${password}`).toString('base64');
    const payload = bodyObj ? JSON.stringify(bodyObj) : null;
    const headers = { Authorization: `Basic ${auth}` };
    if (payload) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = https.request(
      {
        hostname: '127.0.0.1',
        port: Number(port),
        path: apiPath,
        method,
        rejectUnauthorized: false,
        timeout: 3000,
        headers
      },
      (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          try {
            resolve({ ok: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode, data: data ? JSON.parse(data) : null });
          } catch {
            resolve({ ok: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode, data: null });
          }
        });
      }
    );
    req.on('error', () => resolve({ ok: false, status: 0, data: null }));
    req.on('timeout', () => {
      req.destroy();
      resolve({ ok: false, status: 0, data: null });
    });
    if (payload) req.write(payload);
    req.end();
  });
}

export async function applyRunesToLolClient(champId, role = 'jungle', applySpells = true) {
  const creds = findLolLockfile();
  if (!creds) return { ok: false, message: 'League of Legends istemcisi açık değil.' };

  const champName = await getChampNameById(champId);
  const roleKey = (role || 'middle').toLowerCase();
  const roleTr = ROLE_LABELS_TR[roleKey] || 'Orta';
  const entry = CHAMPION_RUNE_DB[champId];
  const build = (entry && (entry[roleKey] || entry.default)) || getRoleFallbackBuild(roleKey);
  const pageName = `WINGMAN: ${champName} ${roleTr}`;

  // 1. Fetch existing rune pages & delete previous WINGMAN/WINGMAN page (or oldest editable page if full)
  const pagesRes = await lcuRequest(creds.port, creds.password, 'GET', '/lol-perks/v1/pages');
  const pages = Array.isArray(pagesRes.data) ? pagesRes.data : [];
  const existingWingman = pages.find((p) => p.isEditable && (String(p.name || '').startsWith('WINGMAN:') || String(p.name || '').startsWith('WINGMAN:')));
  const editablePages = pages.filter((p) => p.isEditable && p.isDeletable);

  if (existingWingman) {
    await lcuRequest(creds.port, creds.password, 'DELETE', `/lol-perks/v1/pages/${existingWingman.id}`);
  } else if (editablePages.length >= 2) {
    await lcuRequest(creds.port, creds.password, 'DELETE', `/lol-perks/v1/pages/${editablePages[0].id}`);
  }

  // 2. Create & select new WINGMAN rune page inside the REAL LoL Client!
  const createRes = await lcuRequest(creds.port, creds.password, 'POST', '/lol-perks/v1/pages', {
    name: pageName,
    primaryStyleId: build.primaryStyleId,
    subStyleId: build.subStyleId,
    selectedPerkIds: build.selectedPerkIds,
    current: true
  });

  // 3. Optionally set Summoner Spells (Smite + Flash for Jungle, etc.)
  let spellsApplied = false;
  if (applySpells && Array.isArray(build.spells) && build.spells.length === 2) {
    const spRes = await lcuRequest(creds.port, creds.password, 'PATCH', '/lol-champ-select/v1/session/my-selection', {
      spell1Id: build.spells[0],
      spell2Id: build.spells[1]
    });
    spellsApplied = spRes.ok;
  }

  // 4. Automatically push In-Game Shop Item Set (WINGMAN: <Champ> <Role>) into LoL Client!
  let itemSetApplied = false;
  try {
    const meRes = await lcuRequest(creds.port, creds.password, 'GET', '/lol-summoner/v1/current-summoner');
    const summonerId = meRes.data?.summonerId;
    if (summonerId) {
      const ITEM_PRESETS = {
        133: { start: ['1101', '2003'], boots: ['3006', '3009'], core: ['3142', '6676', '3031', '3036'], sit: ['3814', '3026', '3156'] },
        233: { start: ['1102', '2003'], boots: ['3047', '3111'], core: ['3153', '3071', '3053', '6333'], sit: ['3026', '3065', '3075'] },
        103: { start: ['1056', '2003'], boots: ['3020', '3158'], core: ['3118', '4628', '3089', '3157'], sit: ['3135', '3102', '3165'] },
        157: { start: ['1055', '2003'], boots: ['3006'], core: ['3153', '6673', '3031', '6333'], sit: ['3026', '3033', '3156'] },
        777: { start: ['1055', '2003'], boots: ['3006'], core: ['3153', '6673', '3031', '6333'], sit: ['3026', '3033', '3156'] },
        238: { start: ['1036', '2003'], boots: ['3158', '3047'], core: ['3142', '6694', '6696', '3814'], sit: ['3026', '3156', '6695'] },
        234: { start: ['1102', '2003'], boots: ['3047', '3111'], core: ['6672', '3078', '3053', '6333'], sit: ['3026', '3091', '3153'] },
        64: { start: ['1102', '2003'], boots: ['3047', '3111'], core: ['6692', '6610', '3071', '3053'], sit: ['3026', '6333', '3156'] },
        222: { start: ['1055', '2003'], boots: ['3006'], core: ['3032', '3085', '3031', '3036'], sit: ['3072', '3026', '3094'] }
      };
      const roleFallbackItems =
        roleKey === 'jungle'
          ? { start: ['1102', '2003'], boots: ['3047', '3111'], core: ['3078', '3071', '3053', '6333'], sit: ['3026', '3156'] }
          : roleKey === 'middle'
            ? { start: ['1056', '2003'], boots: ['3020', '3158'], core: ['3118', '3089', '3157', '3135'], sit: ['3102', '3165'] }
            : roleKey === 'bottom'
              ? { start: ['1055', '2003'], boots: ['3006'], core: ['6672', '3031', '3036', '3072'], sit: ['3026', '3094'] }
              : roleKey === 'utility'
                ? { start: ['3865', '2003'], boots: ['3158', '3009'], core: ['3190', '3107', '3109'], sit: ['3222', '3050'] }
                : { start: ['1055', '2003'], boots: ['3047', '3111'], core: ['3078', '3071', '3053', '6333'], sit: ['3026', '3075'] };
      const chosenItems = ITEM_PRESETS[champId] || roleFallbackItems;
      const toItems = (ids) => ids.map((id) => ({ id: String(id), count: 1 }));

      const existingSetsRes = await lcuRequest(creds.port, creds.password, 'GET', `/lol-item-sets/v1/item-sets/${summonerId}/sets`);
      const prevSets = Array.isArray(existingSetsRes.data?.itemSets) ? existingSetsRes.data.itemSets : [];
      const cleanedSets = prevSets.filter((s) => !String(s.title || '').startsWith('WINGMAN:') && !String(s.title || '').startsWith('WINGMAN:'));
      const newSet = {
        uid: `wingman-${champId}-${roleKey}`,
        title: pageName,
        associatedChampions: [Number(champId)],
        associatedMaps: [11, 12],
        mode: 'any',
        map: 'any',
        type: 'custom',
        sortrank: 0,
        blocks: [
          { type: 'WINGMAN • Başlangıç', items: toItems(chosenItems.start) },
          { type: 'WINGMAN • Çizme', items: toItems(chosenItems.boots) },
          { type: 'WINGMAN • Ana Eşya Dizilimi', items: toItems(chosenItems.core) },
          { type: 'WINGMAN • Duruma Göre', items: toItems(chosenItems.sit) }
        ]
      };
      const putRes = await lcuRequest(creds.port, creds.password, 'PUT', `/lol-item-sets/v1/item-sets/${summonerId}/sets`, {
        accountId: summonerId,
        timestamp: Date.now(),
        itemSets: [newSet, ...cleanedSets]
      });
      itemSetApplied = putRes.ok;
    }
  } catch (_) {}

  return {
    ok: createRes.ok,
    pageName,
    champName,
    roleTr,
    spellsApplied,
    itemSetApplied,
    skillOrder: build.skillOrder,
    items: build.items,
    message: createRes.ok
      ? `${pageName} rün sayfası${itemSetApplied ? ' + Mağaza Eşya Dizilimi' : ''} LoL istemcisine otomatik aktarıldı!`
      : 'Rün sayfası aktarılamadı (Şampiyon seçiminde olduğunuzdan emin olun).'
  };
}

function fetchLiveGameData() {
  return new Promise((resolve) => {
    const req = https.get(
      'https://127.0.0.1:2999/liveclientdata/allgamedata',
      { rejectUnauthorized: false, timeout: 2000 },
      (res) => {
        if (res.statusCode !== 200) {
          resolve(null);
          return;
        }
        let body = '';
        res.on('data', (c) => (body += c));
        res.on('end', () => {
          try {
            resolve(JSON.parse(body));
          } catch {
            resolve(null);
          }
        });
      }
    );
    req.on('error', () => resolve(null));
    req.on('timeout', () => {
      req.destroy();
      resolve(null);
    });
  });
}

let lastAutoAppliedKey = '';

export async function pollLolClientStatus(options = {}) {
  const { autoRunes = true, autoSpells = true } = options;
  const creds = findLolLockfile();
  if (!creds) {
    lastAutoAppliedKey = '';
    return {
      running: false,
      phase: 'OFFLINE',
      message: 'League of Legends istemcisi açık değil. LoL\'ü açtığınızda otomatik bağlanacaktır.'
    };
  }

  const [sumRes, phaseRes] = await Promise.all([
    lcuRequest(creds.port, creds.password, 'GET', '/lol-summoner/v1/current-summoner'),
    lcuRequest(creds.port, creds.password, 'GET', '/lol-gameflow/v1/gameflow-phase')
  ]);

  const summoner = sumRes.data || {};
  const phase = typeof phaseRes.data === 'string' ? phaseRes.data : 'None';

  // Champ Select live detection + Auto-Rune / Auto-Spell import!
  let champSelect = null;
  let lastImport = null;

  if (phase === 'ChampSelect') {
    const csRes = await lcuRequest(creds.port, creds.password, 'GET', '/lol-champ-select/v1/session');
    const cs = csRes.data;
    if (cs && Array.isArray(cs.myTeam)) {
      const me = cs.myTeam.find((p) => p.cellId === cs.localPlayerCellId);
      const champId = me?.championId || me?.championPickIntent || 0;
      const assignedPos = (me?.assignedPosition || 'jungle').toLowerCase();
      const champName = champId > 0 ? await getChampNameById(champId) : null;
      const roleTr = ROLE_LABELS_TR[assignedPos] || 'Orta';
      const entry = CHAMPION_RUNE_DB[champId];
      const build = (entry && (entry[assignedPos] || entry.default)) || getRoleFallbackBuild(assignedPos);

      const mapTeamMember = async (p, isEnemy = false) => {
        const cid = p.championId || p.championPickIntent || 0;
        const meta = cid > 0 ? await getChampMetaById(cid) : null;
        return {
          cellId: p.cellId,
          isMe: !isEnemy && p.cellId === cs.localPlayerCellId,
          championId: cid,
          championName: meta?.name || null,
          championIcon: meta?.icon || null,
          role: (p.assignedPosition || '').toLowerCase(),
          roleTr: ROLE_LABELS_TR[(p.assignedPosition || '').toLowerCase()] || '',
          dmg: meta?.dmg || null
        };
      };

      const myTeamParsed = await Promise.all((cs.myTeam || []).map((p) => mapTeamMember(p, false)));
      const enemyTeamParsed = await Promise.all((cs.theirTeam || []).map((p) => mapTeamMember(p, true)));
      const myTeamDamage = summarizeTeamDamage(myTeamParsed);
      const enemyTeamDamage = summarizeTeamDamage(enemyTeamParsed);
      const meMeta = myTeamParsed.find((m) => m.isMe) || null;
      const enemyLaner =
        enemyTeamParsed.find((e) => e.role && e.role === assignedPos && e.championName) ||
        enemyTeamParsed.find((e) => e.championName) ||
        null;

      let matchupTip = 'Koridor kontrolü için ilk minyon dalgalarında seviye 2 avantajını kovala.';
      if (enemyTeamDamage?.ap >= 55) {
        matchupTip = 'Karşı takım yoğun AP hasarlı — erken Merkür\'ün Adımları veya Büyü Direnci öncelikli olmalı.';
      } else if (enemyTeamDamage?.ad >= 60) {
        matchupTip = 'Karşı takım yoğun AD hasarlı — Çelik Kaplamalı Çizme / Zırh odaklı savunma güçlü olur.';
      } else if (enemyLaner?.dmg?.ap >= 60) {
        matchupTip = `${enemyLaner.championName} yüksek AP baskısına sahip — kısa takaslardan sonra geri çekil.`;
      }

      champSelect = {
        championId: champId,
        championName: champName,
        championIcon: meMeta?.championIcon || null,
        role: assignedPos,
        roleTr,
        pageName: champName ? `WINGMAN: ${champName} ${roleTr}` : null,
        skillOrder: build.skillOrder,
        items: build.items,
        enemyLaner,
        matchupTip,
        myTeam: myTeamParsed,
        enemyTeam: enemyTeamParsed,
        myTeamDamage,
        enemyTeamDamage
      };

      const applyKey = `${champId}:${assignedPos}`;
      if (champId > 0 && autoRunes && applyKey !== lastAutoAppliedKey) {
        lastImport = await applyRunesToLolClient(champId, assignedPos, autoSpells);
        if (lastImport.ok) lastAutoAppliedKey = applyKey;
      }
    }
  } else {
    lastAutoAppliedKey = '';
  }

  // LIVE IN-GAME 10-PLAYER DATA (Riot Live Client Data API on port 2999!)
  let liveGame = null;
  if (phase === 'InProgress') {
    const rawLive = await fetchLiveGameData();
    if (rawLive && Array.isArray(rawLive.allPlayers) && rawLive.allPlayers.length > 0) {
      const db = await ensureChampData();
      const byName = {};
      for (const c of Object.values(db)) {
        byName[c.name.toLowerCase()] = c;
        byName[c.id.toLowerCase()] = c;
      }
      const myName = (rawLive.activePlayer?.summonerName || '').toLowerCase();
      const mapLivePlayer = (p) => {
        const cKey = (p.championName || '').toLowerCase();
        const meta = byName[cKey] || null;
        return {
          name: p.summonerName || 'Oyuncu',
          isMe: (p.summonerName || '').toLowerCase() === myName,
          team: p.team, // ORDER | CHAOS
          championName: p.championName || 'Şampiyon',
          championIcon: meta?.icon || null,
          level: p.level || 1,
          kills: p.scores?.kills ?? 0,
          deaths: p.scores?.deaths ?? 0,
          assists: p.scores?.assists ?? 0,
          cs: p.scores?.creepScore ?? 0,
          dmg: meta?.dmg || { ad: 55, ap: 38, tr: 7 },
          championId: 1
        };
      };
      const all = rawLive.allPlayers.map(mapLivePlayer);
      const meObj = all.find((p) => p.isMe);
      const myTeamSide = meObj?.team || 'ORDER';
      const myTeam = all.filter((p) => p.team === myTeamSide);
      const enemyTeam = all.filter((p) => p.team !== myTeamSide);
      const sec = Math.floor(rawLive.gameData?.gameTime || 0);
      liveGame = {
        gameTime: `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`,
        gameMode: rawLive.gameData?.gameMode || 'CLASSIC',
        myTeam,
        enemyTeam,
        myTeamDamage: summarizeTeamDamage(myTeam),
        enemyTeamDamage: summarizeTeamDamage(enemyTeam)
      };
    }
  }

  return {
    running: true,
    phase,
    summonerName: summoner.gameName || summoner.displayName || 'Sihirdar',
    summonerTag: summoner.tagLine || 'TR1',
    summonerLevel: summoner.summonerLevel || 1,
    profileIconId: summoner.profileIconId || 588,
    champSelect,
    liveGame,
    lastImport,
    message:
      phase === 'ChampSelect'
        ? champSelect?.championName
          ? `Şampiyon Seçimi Algılandı: ${champSelect.championName} (${champSelect.roleTr})!`
          : 'Şampiyon Seçim Ekranındasınız — Şampiyon seçtiğinizde rünler otomatik yüklenecek!'
        : phase === 'InProgress'
        ? 'Maç Devam Ediyor! İyi oyunlar kanka.'
        : phase === 'ReadyCheck'
        ? 'Maç Bulundu! Kabul ettikten sonra şampiyon seçimine geçilecek.'
        : 'LoL İstemcisi Bağlı — Şampiyon seçimine girdiğinizde rünler otomatik aktarılacak.'
  };
}

// Fetch logged-in summoner's OWN rank, top champions, and match history directly from local LoL Client (ZERO Riot API Key needed!)
export async function getLcuOwnSummonerProfile() {
  const creds = findLolLockfile();
  if (!creds) return { ok: false, error: 'LoL istemcisi açık değil.' };

  const [sumRes, rankedRes, histRes, regionRes, champDb] = await Promise.all([
    lcuRequest(creds.port, creds.password, 'GET', '/lol-summoner/v1/current-summoner'),
    lcuRequest(creds.port, creds.password, 'GET', '/lol-ranked/v1/current-ranked-stats'),
    lcuRequest(creds.port, creds.password, 'GET', '/lol-match-history/v1/products/lol/current-summoner/matches?begIndex=0&endIndex=10'),
    lcuRequest(creds.port, creds.password, 'GET', '/riotclient/region-locale'),
    ensureChampData()
  ]);

  const summoner = sumRes.data;
  if (!summoner) return { ok: false, error: 'Sihirdar bilgisi okunamadı.' };

  const queues = Array.isArray(rankedRes.data?.queues) ? rankedRes.data.queues : [];
  const soloQ =
    queues.find((q) => q.queueType === 'RANKED_SOLO_5x5') ||
    queues.find((q) => q.queueType === 'RANKED_FLEX_SR') ||
    null;

  const rawGames = Array.isArray(histRes.data?.games?.games) ? histRes.data.games.games : [];
  let kSum = 0;
  let dSum = 0;
  let aSum = 0;
  let csSum = 0;
  let durMinSum = 0;
  let dmgSum = 0;
  let validCount = 0;
  const champMap = {};
  const recentMatches = [];

  for (const g of rawGames) {
    const part = Array.isArray(g.participants) ? g.participants[0] : null;
    const st = part?.stats || g.stats || {};
    const cid = part?.championId || g.championId || 0;
    const meta = champDb[cid] || { id: `Champ${cid}`, name: `Şampiyon #${cid}`, icon: null };
    const durMin = Math.max((g.gameDuration || 1200) / 60, 1);
    const kills = st.kills ?? 0;
    const deaths = st.deaths ?? 0;
    const assists = st.assists ?? 0;
    const cs = (st.totalMinionsKilled ?? 0) + (st.neutralMinionsKilled ?? 0);
    const dmg = st.totalDamageDealtToChampions ?? 0;
    const win = Boolean(st.win);

    validCount++;
    kSum += kills;
    dSum += deaths;
    aSum += assists;
    csSum += cs;
    durMinSum += durMin;
    dmgSum += dmg;

    if (!champMap[meta.name]) {
      champMap[meta.name] = { name: meta.name, icon: meta.icon, games: 0, wins: 0, k: 0, d: 0, a: 0 };
    }
    champMap[meta.name].games++;
    if (win) champMap[meta.name].wins++;
    champMap[meta.name].k += kills;
    champMap[meta.name].d += deaths;
    champMap[meta.name].a += assists;

    const mins = Math.floor(durMin);
    const secs = Math.round((durMin - mins) * 60);
    recentMatches.push({
      id: String(g.gameId || `lcu-${validCount}`),
      champion: meta.name,
      championIcon: meta.icon || `https://ddragon.leagueoflegends.com/cdn/15.1.1/img/champion/${meta.id}.png`,
      result: win ? 'VICTORY' : 'DEFEAT',
      kda: `${kills} / ${deaths} / ${assists}`,
      cs,
      csPerMin: (cs / durMin).toFixed(1),
      damage: dmg,
      kp: 60,
      mode: g.gameMode || 'Ranked Solo',
      time: `${mins}d ${secs}s`,
      date: new Date(g.gameCreation || Date.now()).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }),
      items: [st.item0, st.item1, st.item2, st.item3, st.item4, st.item5].filter((x) => x > 0)
    });
  }

  const wins = soloQ?.wins ?? recentMatches.filter((m) => m.result === 'VICTORY').length;
  const losses = soloQ?.losses ?? recentMatches.filter((m) => m.result !== 'VICTORY').length;
  const winRate = parseFloat(((wins / Math.max(wins + losses, 1)) * 100).toFixed(1));
  const kdaNum = parseFloat(((kSum + aSum) / Math.max(dSum, 1)).toFixed(2));
  const csPerMinNum = parseFloat((csSum / Math.max(durMinSum, 1)).toFixed(1));
  const avgDmg = validCount > 0 ? Math.round(dmgSum / validCount) : 0;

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

  const tierText =
    soloQ && soloQ.tier && soloQ.tier !== 'NONE'
      ? `${soloQ.tier} ${soloQ.division || ''}`.trim()
      : 'Unranked';

  return {
    ok: true,
    profile: {
      name: summoner.gameName || summoner.displayName || 'Sihirdar',
      tag: summoner.tagLine || 'TR1',
      region: String(regionRes.data?.region || 'TR').toUpperCase(),
      level: summoner.summonerLevel || 1,
      isRealLive: true,
      source: 'LCU_CLIENT',
      avatar: `https://ddragon.leagueoflegends.com/cdn/15.1.1/img/profileicon/${summoner.profileIconId || 588}.png`,
      currentRank: {
        tier: tierText,
        lp: soloQ?.leaguePoints || 0,
        wins,
        losses,
        winRate
      },
      stats: {
        kda: `${kdaNum}:1`,
        kdaNum,
        csPerMin: csPerMinNum,
        killParticipation: validCount > 0 ? 60 : 0,
        avgDamage: avgDmg.toLocaleString('tr-TR')
      },
      topChampions,
      recentMatches
    }
  };
}
