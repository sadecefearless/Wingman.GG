// WINGMAN.GG Companion Tools Engine
// Powers: 2nd-Screen Live Match Timers (Standard + Advanced Pro Voice IGL),
// Rank Goal Calculator + Celebration PNG, Duo/LFG Card PNG, VOD Timestamp Notebook

export const VOD_NOTES_KEY = 'wingman_vod_notes_v1';
export const RANK_GOALS_KEY = 'wingman_rank_goals_v1';

// ============================================================================
// 1. 2. EKRAN / MOBİL CANLI ZAMANLAYICI SESLİ ANONS MOTORU
// ============================================================================
export const VOICE_IGL_MODES = {
  standard: { label: 'Standart Türkçe Ses (Aylık VIP+)', rate: 1.04, pitch: 1.0 },
  commander: { label: '📢 Sert IGL Komutanı (Yıllık Pro)', rate: 1.12, pitch: 0.9 },
  calm_coach: { label: '🧠 Sakin Pro Koç (Yıllık Pro)', rate: 0.96, pitch: 1.0 },
  hype_caster: { label: '🔥 Hype Espor Spikeri (Yıllık Pro)', rate: 1.18, pitch: 1.12 }
};

export function speakTimerAlert(text, mode = 'standard') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const cfg = VOICE_IGL_MODES[mode] || VOICE_IGL_MODES.standard;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'tr-TR';
    u.rate = cfg.rate;
    u.pitch = cfg.pitch;
    window.speechSynthesis.speak(u);
  } catch (_) {}
}

export function buildVoiceAlertText(label, secLeft, mode = 'standard') {
  if (mode === 'commander') {
    if (secLeft === 60) return `Hazırlan takım! ${label} için 60 saniye kaldı, base atıp eşya al!`;
    if (secLeft === 30) return `Görüş kur! ${label} 30 saniyeye hazır!`;
    if (secLeft === 10) return `Dikkat! ${label} son 10 saniye, pozisyon al!`;
    if (secLeft <= 3 && secLeft > 0) return `${secLeft}`;
    if (secLeft === 0) return `${label} süre doldu!`;
  }
  if (mode === 'hype_caster') {
    if (secLeft === 60) return `Büyük an yaklaşıyor! ${label} için son 1 dakika!`;
    if (secLeft === 30) return `30 saniye kaldı, ${label} savaşı başlıyor!`;
    if (secLeft === 10) return `SON 10 SANİYE! ${label} kritik an!`;
    if (secLeft <= 3 && secLeft > 0) return `${secLeft}!`;
    if (secLeft === 0) return `${label} tamamlandı!`;
  }
  if (mode === 'calm_coach') {
    if (secLeft === 60) return `${label} için 1 dakika var, sakin şekilde hazırlanın.`;
    if (secLeft === 30) return `${label} 30 saniye sonra hazır, nehir kontrolünü alın.`;
    if (secLeft === 10) return `${label} için son 10 saniye.`;
    if (secLeft <= 3 && secLeft > 0) return `${secLeft}`;
    if (secLeft === 0) return `${label} hazır.`;
  }
  // Standard Monthly VIP voice
  if (secLeft === 30) return `${label} için 30 saniye kaldı.`;
  if (secLeft === 10) return `${label} son 10 saniye!`;
  if (secLeft === 0) return `${label} süresi doldu!`;
  return `${label} ${secLeft} saniye.`;
}

// ============================================================================
// 2. RANK HEDEF & KAÇ MAÇ KALDI? HESAPLAYICISI + KUTLAMA PNG
// ============================================================================
export const RANK_LADDER = [
  'Demir 1', 'Demir 2', 'Demir 3',
  'Bronz 1', 'Bronz 2', 'Bronz 3',
  'Gümüş 1', 'Gümüş 2', 'Gümüş 3',
  'Altın 1', 'Altın 2', 'Altın 3',
  'Platin 1', 'Platin 2', 'Platin 3',
  'Elmas 1', 'Elmas 2', 'Elmas 3',
  'Yücelik 1', 'Yücelik 2', 'Yücelik 3',
  'Ölümsüzlük 1', 'Ölümsüzlük 2', 'Ölümsüzlük 3',
  'Radiant / Challenger'
];

export function calculateRankGoal({
  currentRankIdx = 13,
  targetRankIdx = 15,
  currentPoints = 40,
  winGain = 22,
  lossPenalty = 17,
  winRatePct = 56,
  gamesPerDay = 3
}) {
  const curIdx = Number(currentRankIdx);
  const tgtIdx = Number(targetRankIdx);
  if (tgtIdx <= curIdx) {
    return {
      pointsNeeded: 0,
      netWinsNeeded: 0,
      estTotalGames: 0,
      estDays: 0,
      reached: true
    };
  }
  const steps = tgtIdx - curIdx;
  const pointsNeeded = Math.max(0, steps * 100 - (Number(currentPoints) || 0));
  const avgGain = Math.max(10, Number(winGain) || 22);
  const avgLoss = Math.max(8, Number(lossPenalty) || 17);
  const wr = Math.max(0.45, Math.min(0.85, (Number(winRatePct) || 55) / 100));
  const expectedPerGame = wr * avgGain - (1 - wr) * avgLoss;
  const netWinsNeeded = Math.ceil(pointsNeeded / avgGain);
  const estTotalGames = expectedPerGame > 0.5 ? Math.ceil(pointsNeeded / expectedPerGame) : netWinsNeeded * 3;
  const estDays = Math.max(1, Math.ceil(estTotalGames / Math.max(1, Number(gamesPerDay) || 3)));

  return { pointsNeeded, netWinsNeeded, estTotalGames, estDays, reached: false };
}

export function downloadRankGoalPng({ playerName = 'Wingman#TR1', game = 'VALORANT', currentRank, targetRank, estTotalGames, estDays }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
  grad.addColorStop(0, '#091418');
  grad.addColorStop(1, '#180c12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1080);

  ctx.strokeStyle = '#22C55E';
  ctx.lineWidth = 7;
  ctx.strokeRect(36, 36, 1008, 1008);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#22C55E';
  ctx.font = '900 32px system-ui, sans-serif';
  ctx.fillText(`WINGMAN.GG • ${game} SEZON HEDEFİ`, 540, 120);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 72px system-ui, sans-serif';
  ctx.fillText(String(playerName).slice(0, 18), 540, 230);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '800 38px system-ui, sans-serif';
  ctx.fillText(`${currentRank}   ➔   ${targetRank}`, 540, 340);

  ctx.fillStyle = 'rgba(34,197,94,0.14)';
  ctx.fillRect(140, 420, 800, 260);
  ctx.strokeStyle = '#22C55E';
  ctx.lineWidth = 3;
  ctx.strokeRect(140, 420, 800, 260);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 84px system-ui, sans-serif';
  ctx.fillText(`~${estTotalGames} MAÇ`, 540, 540);
  ctx.fillStyle = '#86EFAC';
  ctx.font = '700 36px system-ui, sans-serif';
  ctx.fillText(`Tahmini Süre: ${estDays} Gün`, 540, 625);

  ctx.fillStyle = '#64748B';
  ctx.font = '700 28px system-ui, sans-serif';
  ctx.fillText('wingman-gg.vercel.app • Rank Yolculuğunu Takip Et', 540, 960);

  const a = document.createElement('a');
  a.download = `wingman-rank-hedef-${Date.now()}.png`;
  a.href = canvas.toDataURL('image/png');
  a.click();
}

// ============================================================================
// 3. DUO / TAKIM ARIYORUM (LFG) KARTI PNG OLUŞTURUCU
// ============================================================================
export function downloadLfgCardPng({
  riotId = 'Wingman#TR1',
  discord = 'wingman_gg',
  game = 'VALORANT',
  mode = 'duo',
  rank = 'Elmas 2',
  role = 'Controller / Initiator',
  mains = 'Omen, Sova, Clove',
  hours = '20:00 – 01:00 (Her Gün)',
  mic = 'Mikrofon Var (Discord)',
  note = 'Tiltsiz, iletişimli, rank kasmak isteyen duo arıyorum.',
  proTheme = 'standard'
}) {
  const palette =
    proTheme === 'gold'
      ? { bg1: '#1c1406', bg2: '#090b0e', border: '#E5A93C', accent: '#FDE047' }
      : proTheme === 'neon'
      ? { bg1: '#140826', bg2: '#070e18', border: '#22D3EE', accent: '#F43F5E' }
      : { bg1: '#150a0e', bg2: '#090b0e', border: '#E63946', accent: '#F04D59' };

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
  grad.addColorStop(0, palette.bg1);
  grad.addColorStop(1, palette.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1080);

  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 7;
  ctx.strokeRect(36, 36, 1008, 1008);

  ctx.fillStyle = `${palette.border}28`;
  ctx.fillRect(80, 86, 520, 56);
  ctx.fillStyle = palette.accent;
  ctx.font = '900 28px system-ui, sans-serif';
  ctx.fillText(
    `${game} • ${mode === 'team' ? '5 KİŞİLİK TAKIM İLANI' : 'DUO / ARKADAŞ ARIYORUM'}`,
    102,
    124
  );

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 72px system-ui, sans-serif';
  ctx.fillText(String(riotId).slice(0, 18), 80, 232);

  ctx.fillStyle = palette.accent;
  ctx.font = '800 34px system-ui, sans-serif';
  ctx.fillText(`${rank}  •  ${role}`, 80, 290);

  const rows = [
    ['MAIN SEÇİMLER', mains],
    ['AKTİF SAATLER', hours],
    ['İLETİŞİM / MİKROFON', `${mic}  •  Discord: ${discord}`],
    ['NOT', note]
  ];

  rows.forEach(([k, v], i) => {
    const y = 355 + i * 135;
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(80, y, 920, 112);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.fillText(k, 110, y + 38);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 28px system-ui, sans-serif';
    ctx.fillText(String(v || '—').slice(0, 48), 110, y + 84);
  });

  ctx.fillStyle = '#64748B';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText('WINGMAN.GG • #DUO-ARAMA KARTI', 80, 980);

  const a = document.createElement('a');
  a.download = `wingman-duo-kart-${String(riotId).replace(/[^a-zA-Z0-9]/g, '_')}.png`;
  a.href = canvas.toDataURL('image/png');
  a.click();
}

// ============================================================================
// 4. VOD & KLİP HATA DEFTERİ (ZAMAN DAMGALI MAÇ İNCELEME)
// ============================================================================
export function loadVodNotes() {
  try {
    const arr = JSON.parse(localStorage.getItem(VOD_NOTES_KEY) || '[]');
    if (Array.isArray(arr) && arr.length > 0) return arr;
  } catch (_) {}
  return [
    {
      id: 'vod-sample-1',
      title: 'Ascent Ranked — 11-13 Maç İncelemesi',
      timestamp: '04:22',
      category: 'Hata',
      note: 'A Main’e kuru peek attım, flash istemeden çıkınca bedava öldüm.',
      url: ''
    }
  ];
}

export function saveVodNotes(list) {
  try {
    localStorage.setItem(VOD_NOTES_KEY, JSON.stringify(list));
  } catch (_) {}
}
