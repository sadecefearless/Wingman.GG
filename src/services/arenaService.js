// WINGMAN.GG Arena Engine
// Powers: Aim & Reflex Records, 1v1 Friend VS Card PNG, Valorant Skin Loadout VP/TL Calculator, Daily Quests & Streak

export const AIM_RECORDS_KEY = 'wingman_aim_records_v1';
export const DAILY_QUESTS_KEY = 'wingman_daily_quests_v1';

// ============================================================================
// 1. AIM & REFLEKS REKORLARI
// ============================================================================
export function loadAimRecords() {
  try {
    const raw = JSON.parse(localStorage.getItem(AIM_RECORDS_KEY) || '{}');
    return {
      bestReactionMs: raw.bestReactionMs || null,
      bestGridScore: raw.bestGridScore || 0,
      bestGridAcc: raw.bestGridAcc || 0
    };
  } catch {
    return { bestReactionMs: null, bestGridScore: 0, bestGridAcc: 0 };
  }
}

export function saveAimRecords(patch) {
  const cur = loadAimRecords();
  const next = {
    bestReactionMs:
      patch.reactionMs && (!cur.bestReactionMs || patch.reactionMs < cur.bestReactionMs)
        ? patch.reactionMs
        : cur.bestReactionMs,
    bestGridScore: Math.max(cur.bestGridScore || 0, patch.gridScore || 0),
    bestGridAcc: Math.max(cur.bestGridAcc || 0, patch.gridAcc || 0)
  };
  try {
    localStorage.setItem(AIM_RECORDS_KEY, JSON.stringify(next));
  } catch (_) {}
  return next;
}

export function getReflexRankLabel(ms) {
  if (!ms) return 'Test Edilmedi';
  if (ms <= 175) return '🔥 Radiant / Espor Pro Seviyesi';
  if (ms <= 205) return '⚡ Ölümsüzlük (Immortal) Refleksi';
  if (ms <= 235) return '💎 Elmas (Diamond) Refleksi';
  if (ms <= 275) return '🛡️ Platin / Altın Refleksi';
  return '🎯 Isınma Lazım — Bir El Daha Dene!';
}

// ============================================================================
// 2. 1v1 ARKADAŞ VS KAPIŞTIRMA & HD PNG KARTI
// ============================================================================
export function compareTwoPlayers(p1, p2) {
  const metrics = [
    { key: 'kd', label: 'K/D Oranı', v1: Number(p1.kd) || 0, v2: Number(p2.kd) || 0, fmt: (v) => v.toFixed(2) },
    { key: 'hs', label: 'Headshot %', v1: Number(p1.hs) || 0, v2: Number(p2.hs) || 0, fmt: (v) => `%${v}` },
    { key: 'wr', label: 'Kazanma %', v1: Number(p1.wr) || 0, v2: Number(p2.wr) || 0, fmt: (v) => `%${v}` },
    { key: 'adr', label: 'Ort. Hasar (ADR)', v1: Number(p1.adr) || 0, v2: Number(p2.adr) || 0, fmt: (v) => `${v}` }
  ];

  let score1 = 0;
  let score2 = 0;
  const rows = metrics.map((m) => {
    const winner = m.v1 > m.v2 ? 1 : m.v2 > m.v1 ? 2 : 0;
    if (winner === 1) score1++;
    if (winner === 2) score2++;
    return { ...m, winner };
  });

  const overallWinner = score1 > score2 ? p1.name : score2 > score1 ? p2.name : 'BERABERE';
  return { rows, score1, score2, overallWinner };
}

export function downloadVsCardPng(p1, p2, result) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
  grad.addColorStop(0, '#090d16');
  grad.addColorStop(0.5, '#131824');
  grad.addColorStop(1, '#180a0e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1080);

  // Outer border
  ctx.strokeStyle = '#E63946';
  ctx.lineWidth = 6;
  ctx.strokeRect(32, 32, 1016, 1016);

  // Header
  ctx.fillStyle = '#E5A93C';
  ctx.font = '900 32px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WINGMAN.GG • 1v1 ARKADAŞ VS KAPIŞMASI', 540, 96);

  // Names
  ctx.textAlign = 'left';
  ctx.fillStyle = '#38BDF8';
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.fillText(String(p1.name || 'Oyuncu 1').slice(0, 14), 76, 200);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 28px system-ui, sans-serif';
  ctx.fillText(p1.rank || 'Elmas', 76, 240);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#E63946';
  ctx.font = '900 62px system-ui, sans-serif';
  ctx.fillText('VS', 540, 215);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#F04D59';
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.fillText(String(p2.name || 'Oyuncu 2').slice(0, 14), 1004, 200);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 28px system-ui, sans-serif';
  ctx.fillText(p2.rank || 'Platin', 1004, 240);

  // Rows
  result.rows.forEach((row, idx) => {
    const y = 330 + idx * 125;
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(76, y, 928, 92);

    ctx.textAlign = 'left';
    ctx.fillStyle = row.winner === 1 ? '#22C55E' : '#FFFFFF';
    ctx.font = '900 40px system-ui, sans-serif';
    ctx.fillText(row.fmt(row.v1), 110, y + 60);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#94A3B8';
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.fillText(row.label.toUpperCase(), 540, y + 56);

    ctx.textAlign = 'right';
    ctx.fillStyle = row.winner === 2 ? '#22C55E' : '#FFFFFF';
    ctx.font = '900 40px system-ui, sans-serif';
    ctx.fillText(row.fmt(row.v2), 970, y + 60);
  });

  // Winner Banner
  ctx.fillStyle = 'rgba(229, 169, 60, 0.16)';
  ctx.fillRect(76, 850, 928, 110);
  ctx.strokeStyle = '#E5A93C';
  ctx.lineWidth = 3;
  ctx.strokeRect(76, 850, 928, 110);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#E5A93C';
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText(
    result.overallWinner === 'BERABERE'
      ? `🤝 BERABERE (${result.score1} - ${result.score2})`
      : `🏆 KAZANAN: ${result.overallWinner} (${result.score1} - ${result.score2})`,
    540,
    920
  );

  const link = document.createElement('a');
  link.download = `wingman-1v1-vs-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

// ============================================================================
// 3. VALORANT HAYALİMDEKİ ENVANTER (SKİN & VP/TL HESAPLAYICI)
// ============================================================================
export const VP_TO_TRY_RATE = 0.21; // ~1000 VP ≈ 210 TL (TR tahmini)

export const VALORANT_SKIN_CATALOG = {
  Vandal: [
    { name: 'Kuronami Vandal', vp: 2375, tier: 'Exclusive' },
    { name: 'Prelude to Chaos Vandal', vp: 2175, tier: 'Exclusive' },
    { name: 'Reaver (Yağmacı) Vandal', vp: 1775, tier: 'Premium' },
    { name: 'Prime (Asil) Vandal', vp: 1775, tier: 'Premium' },
    { name: 'RGX 11z Pro Vandal', vp: 2175, tier: 'Exclusive' },
    { name: 'Araxys Vandal', vp: 2175, tier: 'Exclusive' },
    { name: 'Champions 2023 Vandal', vp: 2675, tier: 'Limited' }
  ],
  Phantom: [
    { name: 'Oni Phantom', vp: 1775, tier: 'Premium' },
    { name: 'Recon (Keşif) Phantom', vp: 1775, tier: 'Premium' },
    { name: 'Protocol 781-A Phantom', vp: 2475, tier: 'Ultra' },
    { name: 'Mystbloom Phantom', vp: 2175, tier: 'Exclusive' },
    { name: 'Spectrum (Zedd) Phantom', vp: 2675, tier: 'Exclusive' },
    { name: 'Reaver (Yağmacı) Phantom', vp: 1775, tier: 'Premium' }
  ],
  Operator: [
    { name: 'Reaver (Yağmacı) Operator', vp: 1775, tier: 'Premium' },
    { name: 'Elderflame (Ejder) Operator', vp: 2475, tier: 'Ultra' },
    { name: 'Araxys Operator', vp: 2175, tier: 'Exclusive' },
    { name: 'Ion Operator', vp: 1775, tier: 'Premium' },
    { name: 'RGX 11z Pro Operator', vp: 2175, tier: 'Exclusive' }
  ],
  Sheriff: [
    { name: 'Kuronami Sheriff', vp: 2375, tier: 'Exclusive' },
    { name: 'Neo Frontier Sheriff', vp: 2175, tier: 'Exclusive' },
    { name: 'Singularity Sheriff', vp: 2175, tier: 'Exclusive' },
    { name: 'Reaver (Yağmacı) Sheriff', vp: 1775, tier: 'Premium' },
    { name: 'Ion Sheriff', vp: 1775, tier: 'Premium' }
  ],
  Bıçak: [
    { name: 'Kuronami no Yaiba', vp: 5350, tier: 'Exclusive' },
    { name: 'Xenohunter (Uzaylı Avcısı) Bıçak', vp: 3550, tier: 'Premium' },
    { name: 'RGX 11z Pro Firefly (Kelebek)', vp: 4350, tier: 'Exclusive' },
    { name: 'Reaver Karambit', vp: 4350, tier: 'Premium' },
    { name: 'Champions 2024 Blade', vp: 5350, tier: 'Limited' },
    { name: 'Onimaru Kunitsuna (Katana)', vp: 5350, tier: 'Exclusive' }
  ]
};

// ============================================================================
// 4. GÜNLÜK GÖREVLER & GİRİŞ SERİSİ (DAILY STREAK)
// ============================================================================
export const DAILY_QUEST_LIST = [
  { id: 'q_reflex', icon: '⚡', title: 'Refleks Isınması', desc: 'Aim & Refleks Arenası’nda 1 refleks veya gridshot testi tamamla.', xp: 75 },
  { id: 'q_draft', icon: '🤖', title: 'Taktik Hazırlık', desc: 'Maça girmeden Draft Sihirbazı veya Tilt Kalkanı kontrolü yap.', xp: 75 },
  { id: 'q_vs', icon: '⚔️', title: 'Rekabet Ruhu', desc: '1v1 Arkadaş VS veya Hayalimdeki Envanter aracını kullan.', xp: 100 }
];

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function loadDailyStreakState() {
  const today = getTodayKey();
  try {
    const raw = JSON.parse(localStorage.getItem(DAILY_QUESTS_KEY) || '{}');
    let streak = Number(raw.streak) || 1;
    let lastDate = raw.lastDate || today;
    let completedToday = raw.lastDate === today && Array.isArray(raw.completedToday) ? raw.completedToday : [];

    if (raw.lastDate && raw.lastDate !== today) {
      const prev = new Date(raw.lastDate);
      const now = new Date(today);
      const diffDays = Math.round((now - prev) / 86400000);
      streak = diffDays === 1 ? streak + 1 : 1;
      lastDate = today;
      completedToday = [];
    }

    const next = { streak, lastDate: today, completedToday, bonusXp: Number(raw.bonusXp) || 0 };
    localStorage.setItem(DAILY_QUESTS_KEY, JSON.stringify(next));
    return next;
  } catch {
    return { streak: 1, lastDate: today, completedToday: [], bonusXp: 0 };
  }
}

export function completeDailyQuest(questId) {
  const cur = loadDailyStreakState();
  if (cur.completedToday.includes(questId)) return cur;
  const q = DAILY_QUEST_LIST.find((x) => x.id === questId);
  const next = {
    ...cur,
    completedToday: [...cur.completedToday, questId],
    bonusXp: (cur.bonusXp || 0) + (q?.xp || 50)
  };
  try {
    localStorage.setItem(DAILY_QUESTS_KEY, JSON.stringify(next));
  } catch (_) {}
  return next;
}
