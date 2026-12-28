// WINGMAN.GG Extended Pro Tools Engine
// Powers: Tournament Bracket (4/8/16) + Trophy PNG, eDPI/cm360 + Setup Card PNG,
// 5-Category Season Report Card + PNG, Strat Roulette + IGL Economy, Web Audio Focus & Clutch Studio

export const CUSTOM_STRATS_KEY = 'wingman_custom_strats_v1';
export const SETUP_STORAGE_KEY = 'wingman_player_setup_v1';

// ============================================================================
// 1. ÖZEL TURNUVA AĞACI (BRACKET KURUCU — 4 / 8 / 16 TAKIM) + ŞAMPİYON PNG
// ============================================================================
export function createBracketRounds(teams, size = 8) {
  const padded = Array.from({ length: size }, (_, i) => (teams[i] && teams[i].trim() ? teams[i].trim() : `Takım ${i + 1}`));
  const totalRounds = Math.log2(size); // 2, 3, or 4
  const rounds = [];

  // Round 0
  const r0 = [];
  for (let i = 0; i < size; i += 2) {
    r0.push({ id: `r0-m${i / 2}`, a: padded[i], b: padded[i + 1], winner: null });
  }
  rounds.push(r0);

  // Subsequent rounds
  for (let r = 1; r < totalRounds; r++) {
    const prevCount = rounds[r - 1].length;
    const matches = [];
    for (let m = 0; m < prevCount / 2; m++) {
      matches.push({ id: `r${r}-m${m}`, a: 'TBD', b: 'TBD', winner: null });
    }
    rounds.push(matches);
  }
  return rounds;
}

export function advanceBracketWinner(rounds, roundIdx, matchIdx, winnerName) {
  if (!winnerName || winnerName === 'TBD') return rounds;
  const next = rounds.map((r) => r.map((m) => ({ ...m })));
  next[roundIdx][matchIdx].winner = winnerName;

  if (roundIdx + 1 < next.length) {
    const nextMatchIdx = Math.floor(matchIdx / 2);
    const slot = matchIdx % 2 === 0 ? 'a' : 'b';
    next[roundIdx + 1][nextMatchIdx][slot] = winnerName;
    // Clear downstream winner if changed
    next[roundIdx + 1][nextMatchIdx].winner = null;
  }
  return next;
}

export function downloadChampionTrophyPng({ tournamentName = 'WINGMAN.GG KUPASI', champion = 'Takım 1', runnerUp = 'Takım 2', size = 8 }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
  grad.addColorStop(0, '#1c1406');
  grad.addColorStop(0.5, '#0b0e16');
  grad.addColorStop(1, '#1a0b10');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1080);

  ctx.strokeStyle = '#E5A93C';
  ctx.lineWidth = 8;
  ctx.strokeRect(36, 36, 1008, 1008);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#E5A93C';
  ctx.font = '900 32px system-ui, sans-serif';
  ctx.fillText(`${tournamentName.toUpperCase()} • ${size} TAKIMLIK TURNUVA`, 540, 120);

  ctx.font = '150px system-ui, sans-serif';
  ctx.fillText('🏆', 540, 350);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '800 34px system-ui, sans-serif';
  ctx.fillText('TURNUVA ŞAMPİYONU', 540, 450);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 84px system-ui, sans-serif';
  ctx.fillText(String(champion).slice(0, 18), 540, 560);

  ctx.fillStyle = 'rgba(229, 169, 60, 0.16)';
  ctx.fillRect(190, 630, 700, 90);
  ctx.strokeStyle = '#E5A93C';
  ctx.lineWidth = 2;
  ctx.strokeRect(190, 630, 700, 90);

  ctx.fillStyle = '#FDE047';
  ctx.font = '700 32px system-ui, sans-serif';
  ctx.fillText(`Finalist: ${runnerUp}`, 540, 686);

  ctx.fillStyle = '#64748B';
  ctx.font = '800 28px system-ui, sans-serif';
  ctx.fillText('WINGMAN.GG • ÖZEL TURNUVA SİSTEMİ', 540, 960);

  const a = document.createElement('a');
  a.download = `wingman-sampiyon-${String(champion).replace(/[^a-zA-Z0-9]/g, '_')}.png`;
  a.href = canvas.toDataURL('image/png');
  a.click();
}

// ============================================================================
// 2. eDPI / HASSASİYET DÖNÜŞTÜRÜCÜ & PRO SETUP KARTI (PNG)
// ============================================================================
// Yaw multipliers relative to Valorant (Valorant yaw = 0.07, CS2/Apex = 0.022, Overwatch = 0.0066, Fortnite = 0.5555%)
const GAME_YAW = {
  valorant: 0.07,
  cs2: 0.022,
  apex: 0.022,
  overwatch: 0.0066,
  fortnite: 0.005555
};

export function convertSensitivity(fromGame, sens, dpi) {
  const s = Math.max(0.01, Number(sens) || 0.35);
  const d = Math.max(100, Number(dpi) || 800);
  const baseYaw = GAME_YAW[fromGame] || GAME_YAW.valorant;
  const degPerCount = s * baseYaw;
  const cm360 = +(360 / (degPerCount * (d / 2.54))).toFixed(1);
  const in360 = +(cm360 / 2.54).toFixed(1);
  const valSens = +((s * baseYaw) / GAME_YAW.valorant).toFixed(3);
  const valEdpi = Math.round(valSens * d);

  const converted = {
    valorant: valSens,
    cs2: +((s * baseYaw) / GAME_YAW.cs2).toFixed(3),
    apex: +((s * baseYaw) / GAME_YAW.apex).toFixed(3),
    overwatch: +((s * baseYaw) / GAME_YAW.overwatch).toFixed(2),
    fortnite: +(((s * baseYaw) / GAME_YAW.fortnite)).toFixed(2)
  };

  let proZone = '🎯 Dengeli Pro Aralığı (200–350 eDPI)';
  if (valEdpi < 190) proZone = '🧊 Çok Düşük Sens (Kol Aim — Örn: Demon1)';
  else if (valEdpi > 400) proZone = '⚡ Yüksek Sens (Bilek Aim — Örn: f0rsakeN / Something)';

  return { cm360, in360, valEdpi, converted, proZone };
}

export function loadPlayerSetup() {
  try {
    const raw = JSON.parse(localStorage.getItem(SETUP_STORAGE_KEY) || '{}');
    if (raw.playerName) return raw;
  } catch (_) {}
  return {
    playerName: 'Wingman#TR1',
    mouse: 'Logitech G Pro X Superlight 2',
    dpi: 800,
    sens: 0.32,
    monitor: '240Hz 1ms IPS',
    resolution: '1920x1080 (16:9)',
    keyboard: 'Wooting 60HE',
    headset: 'HyperX Cloud III',
    crosshair: '0;P;c;5;o;1;d;1;z;3;0b;0;1b;0'
  };
}

export function savePlayerSetup(setup) {
  try {
    localStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(setup));
  } catch (_) {}
}

export function downloadSetupCardPng(setup, edpi) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
  grad.addColorStop(0, '#07111a');
  grad.addColorStop(1, '#0c0f18');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1080);

  ctx.strokeStyle = '#22D3EE';
  ctx.lineWidth = 6;
  ctx.strokeRect(34, 34, 1012, 1012);

  ctx.fillStyle = '#22D3EE';
  ctx.font = '900 28px system-ui, sans-serif';
  ctx.fillText('WINGMAN.GG • PRO OYUNCU SETUP KARTI', 80, 110);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 68px system-ui, sans-serif';
  ctx.fillText(String(setup.playerName || 'Oyuncu').slice(0, 18), 80, 200);

  ctx.fillStyle = '#E5A93C';
  ctx.font = '800 32px system-ui, sans-serif';
  ctx.fillText(`${setup.dpi} DPI  •  ${setup.sens} Sens  •  ${edpi} eDPI`, 80, 260);

  const items = [
    ['MOUSE', setup.mouse],
    ['MONİTÖR', setup.monitor],
    ['ÇÖZÜNÜRLÜK', setup.resolution],
    ['KLAVYE', setup.keyboard],
    ['KULAKLIK', setup.headset],
    ['CROSSHAIR', setup.crosshair]
  ];

  items.forEach(([k, v], i) => {
    const y = 340 + i * 102;
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(80, y, 920, 82);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.fillText(k, 108, y + 32);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 26px system-ui, sans-serif';
    ctx.fillText(String(v || '—').slice(0, 44), 108, y + 66);
  });

  const a = document.createElement('a');
  a.download = `wingman-setup-${String(setup.playerName || 'pro').replace(/[^a-zA-Z0-9]/g, '_')}.png`;
  a.href = canvas.toDataURL('image/png');
  a.click();
}

// ============================================================================
// 3. 5 KATEGORİLİ DETAYLI SEZON KARNESİ (S+ / S / A / B / C) + PNG
// ============================================================================
export function gradeFromScore(score) {
  if (score >= 92) return { grade: 'S+', color: '#FDE047' };
  if (score >= 84) return { grade: 'S', color: '#E5A93C' };
  if (score >= 74) return { grade: 'A', color: '#22C55E' };
  if (score >= 62) return { grade: 'B', color: '#38BDF8' };
  return { grade: 'C', color: '#F04D59' };
}

export function buildSeasonReportCard({ aim = 84, clutch = 76, economy = 72, teamwork = 80, mental = 68 }) {
  const categories = [
    {
      id: 'aim',
      label: 'Aim & Mekanik',
      score: Number(aim),
      ...gradeFromScore(Number(aim)),
      note: Number(aim) >= 80 ? 'Kafa hizası ve ilk mermi isabetin çok keskin.' : 'Crosshair placement yüksekliğini sabitleyerek +15 puan kazanabilirsin.'
    },
    {
      id: 'clutch',
      label: 'Clutch & Baskı',
      score: Number(clutch),
      ...gradeFromScore(Number(clutch)),
      note: Number(clutch) >= 80 ? '1vX anlarında soğukkanlı kararlar veriyorsun.' : '1v2 durumlarda iki rakibi tek tek (1v1) izole etmeye odaklan.'
    },
    {
      id: 'economy',
      label: 'Ekonomi & Karar',
      score: Number(economy),
      ...gradeFromScore(Number(economy)),
      note: Number(economy) >= 80 ? 'Takımla uyumlu alım ve save kararların güçlü.' : 'Gereksiz force buy turlarını azaltırsan tam silahlı tur sayın artar.'
    },
    {
      id: 'teamwork',
      label: 'Takım Oyunu & Utility',
      score: Number(teamwork),
      ...gradeFromScore(Number(teamwork)),
      note: Number(teamwork) >= 80 ? 'Takas (trade) ve yetenek zamanlaman yüksek seviyede.' : 'Site girişinde takım arkadaşının hemen arkasından takas pozisyonu al.'
    },
    {
      id: 'mental',
      label: 'Mental & İstikrar',
      score: Number(mental),
      ...gradeFromScore(Number(mental)),
      note: Number(mental) >= 80 ? 'Geriye düşülen maçlarda bile oyundan kopmuyorsun.' : 'Üst üste 2 kayıpta 5 dakika mola vererek LP/RR kaybını durdur.'
    }
  ];

  const avg = Math.round(categories.reduce((s, c) => s + c.score, 0) / categories.length);
  const overall = gradeFromScore(avg);
  const strongest = [...categories].sort((a, b) => b.score - a.score)[0];
  const weakest = [...categories].sort((a, b) => a.score - b.score)[0];

  return { categories, avg, overall, strongest, weakest };
}

export function downloadReportCardPng({ playerName = 'Wingman#TR1', seasonLabel = 'Sezon 2026', report, goldTheme = false }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, goldTheme ? '#1c1406' : '#0f1320');
  grad.addColorStop(1, '#080a0f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  const borderCol = goldTheme ? '#E5A93C' : '#E63946';
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 7;
  ctx.strokeRect(36, 36, 1008, 1278);

  ctx.fillStyle = borderCol;
  ctx.font = '900 28px system-ui, sans-serif';
  ctx.fillText(`WINGMAN.GG • ${seasonLabel.toUpperCase()} KARNESİ`, 84, 115);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 68px system-ui, sans-serif';
  ctx.fillText(String(playerName).slice(0, 18), 84, 200);

  // Big Grade Box
  ctx.fillStyle = `${report.overall.color}22`;
  ctx.fillRect(790, 88, 205, 165);
  ctx.strokeStyle = report.overall.color;
  ctx.lineWidth = 4;
  ctx.strokeRect(790, 88, 205, 165);
  ctx.textAlign = 'center';
  ctx.fillStyle = report.overall.color;
  ctx.font = '900 94px system-ui, sans-serif';
  ctx.fillText(report.overall.grade, 892, 198);
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillText(`${report.avg} / 100`, 892, 236);
  ctx.textAlign = 'left';

  report.categories.forEach((cat, i) => {
    const y = 310 + i * 165;
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillRect(84, y, 912, 138);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 32px system-ui, sans-serif';
    ctx.fillText(cat.label, 114, y + 48);

    ctx.fillStyle = cat.color;
    ctx.font = '900 40px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${cat.grade} (${cat.score})`, 966, y + 50);
    ctx.textAlign = 'left';

    // Bar
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(114, y + 72, 852, 14);
    ctx.fillStyle = cat.color;
    ctx.fillRect(114, y + 72, Math.round((852 * cat.score) / 100), 14);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 21px system-ui, sans-serif';
    ctx.fillText(cat.note.slice(0, 78), 114, y + 118);
  });

  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillText(`⭐ En Güçlü: ${report.strongest.label}  •  🎯 Geliştir: ${report.weakest.label}`, 84, 1210);

  const a = document.createElement('a');
  a.download = `wingman-karne-${String(playerName).replace(/[^a-zA-Z0-9]/g, '_')}.png`;
  a.href = canvas.toDataURL('image/png');
  a.click();
}

// ============================================================================
// 4. STRAT ROULETTE (TAKTİK RULETİ) & IGL EKONOMİ PLANLAYICI
// ============================================================================
export const STRAT_DATABASE = {
  valorant: {
    fun: [
      { title: '🤠 Vahşi Batı (Full Sheriff)', desc: 'Tüm takım sadece Sheriff + Hafif Kalkan alır. Tek mermi kafa şov, A Main’den aynı anda 5 kişi fırlayın!' },
      { title: '🥷 Sessiz Gölge (Son 25 Saniye)', desc: 'İlk 1 dakika boyunca hiç ses çıkarmadan shift ile haritada dolaşın, son 25 saniyede tüm yeteneklerle B’ye patlayın.' },
      { title: '🌪️ Smoke Duvarı Rush', desc: 'Tüm smoke ve duvarları Mid’e atıp rakibi kör edin, ardından kimse beklemezken A’ya hızlı koşun.' },
      { title: '🛡️ Judge Kalesi', desc: 'Savunmada 5 kişi sadece Judge/Bucky alıp yakın açılara pusun, ilk 10 saniye ateş etmeyin.' }
    ],
    tryhard: [
      { title: '⚡ Default + Mid Split', desc: '2 kişi A, 1 kişi B’de ses yapıp rotasyon çeksin; 2 kişi Mid kontrolü alıp 0:50’de zayıf site’a split atsın.' },
      { title: '🎯 A Fake → Hızlı B Rotasyon', desc: 'Initiator + Controller A’ya 2 flash ve 1 smoke atıp ağır ses yapsın, kalan 3 kişi B’ye sessiz girip spike kursun.' },
      { title: '🧱 Anti-Eco Disiplin', desc: 'Rakip eco iken yakın açılara tek tek girmeyin! Uzun mesafeden ikili crossfire kurup silah düşürmeden roundu kapatın.' },
      { title: '🔥 Erken Bilgi + Retake Setup', desc: 'Savunmada ilk temasta ölmeden geri çekilin, tüm yetenekleri saklayıp 5 kişi senkronize retake atın.' }
    ]
  },
  lol: {
    fun: [
      { title: '⚔️ Lv.1 5 Kişi Invade', desc: 'Maç başlar başlamaz 5 kişi rakip mavi/kırmızı güçlendirmeye koşup ilk kanı (First Blood) söküp alın!' },
      { title: '🐉 20. Dakika Gizli Baron', desc: 'Tüm totemleri temizleyip kontrol totemi dikin, rakip bot lane’de göründüğü an 5 kişi sürpriz Baron eritin.' },
      { title: '🚀 4 Kişi Bot Dive', desc: 'Mid + Jungle aynı anda bot koridoruna inip kule altı baskınla hem 2 skor hem ilk kuleyi alın.' }
    ],
    tryhard: [
      { title: '🛡️ 1-3-1 Yan Koridor Baskısı', desc: 'Işınlan (TP) olan iki oyuncu yan koridorları itsin, 3 kişi orta koridorda görüş kontrolüyle Baron tehdit etsin.' },
      { title: '👁️ 45 Saniye Önce Ejder Görüşü', desc: 'Ejder doğmadan 45 saniye önce base atıp eşya alın, nehir girişlerine 3 kontrol totemi koyup rakibi pusuya çekin.' },
      { title: '🧊 Dalga Dondurma (Freeze) Tuzağı', desc: 'Öndeyken koridoru kule önünde dondurup rakibi minyon almak için ileri çıkmaya zorlayın, ormancı ile skor çıkarın.' }
    ]
  }
};

export function loadCustomStrats() {
  try {
    const arr = JSON.parse(localStorage.getItem(CUSTOM_STRATS_KEY) || '[]');
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function saveCustomStrats(arr) {
  try {
    localStorage.setItem(CUSTOM_STRATS_KEY, JSON.stringify(arr));
  } catch (_) {}
}

export function getIglEconomyPlan(credits = 3900, side = 'attack') {
  const c = Number(credits) || 0;
  if (c >= 3900) {
    return {
      call: '🟢 FULL BUY (Tam Alım)',
      loadout: 'Vandal / Phantom + Tam Kalkan (1000) + Tüm Yetenekler',
      plan:
        side === 'attack'
          ? 'Default dizilimle bilgi topla, ilk kill sonrası sayı üstünlüğünü kullanarak site’a kontrollü gir.'
          : 'Site girişlerini ikili crossfire ile tut, erken gereksiz peek atma.'
    };
  }
  if (c >= 2400) {
    return {
      call: '🟡 HALF BUY / BONUS (Kontrollü Alım)',
      loadout: 'Spectre / Bulldog / Sheriff + Hafif Kalkan (Gelecek tur 3900+ kalacak şekilde harca)',
      plan:
        side === 'attack'
          ? 'Yakın mesafe çatışma çıkarabileceğiniz dar koridorlara (A Short / B Hookah vb.) toplu patlayın.'
          : 'Yakın açılarda pusu kurun, en az 2 rakip silahı düşürüp ekonomilerini kırın.'
    };
  }
  return {
    call: '🔴 ECO ROUND (Ekonomi Turu)',
    loadout: 'Classic / Sheriff (En az 1900 kredi sonraki tura kalsın)',
    plan:
      side === 'attack'
        ? '5 kişi tek bir site’a hızlı baskın atıp spike kurmaya çalışın (+300 kredi bonusu çok değerli!).'
        : 'Bir site’a 3-4 kişi yığılıp (stack) sürpriz yakalayın, tek tek silah kaybetmeyin.'
  };
}

// ============================================================================
// 5. ODAK & CLUTCH SES STÜDYOSU (GERÇEK WEB AUDIO API SENTEZLEYİCİ)
// ============================================================================
class FocusAudioEngine {
  constructor() {
    this.ctx = null;
    this.nodes = {};
  }

  ensureCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  startSound(id, volume = 0.25) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this.stopSound(id);

    const gain = ctx.createGain();
    gain.gain.value = Math.max(0, Math.min(1, volume)) * 0.35;
    gain.connect(ctx.destination);

    if (id === 'rain') {
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.5;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 950;
      src.connect(filter);
      filter.connect(gain);
      src.start();
      this.nodes[id] = { stop: () => src.stop(), gain };
      return;
    }

    if (id === 'gamma') {
      // Smooth 40Hz Binaural / Focus Drone (200Hz L + 240Hz R feel)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.value = 180;
      osc2.frequency.value = 220;
      const subGain = ctx.createGain();
      subGain.gain.value = 0.25;
      osc1.connect(subGain);
      osc2.connect(subGain);
      subGain.connect(gain);
      osc1.start();
      osc2.start();
      this.nodes[id] = {
        stop: () => {
          osc1.stop();
          osc2.stop();
        },
        gain
      };
      return;
    }

    if (id === 'synth') {
      // Warm Cyber Synthwave Pad (Am9 chord)
      const freqs = [110, 164.81, 220, 261.63];
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      filter.connect(gain);
      const oscs = freqs.map((f, i) => {
        const o = ctx.createOscillator();
        o.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
        o.frequency.value = f;
        const g = ctx.createGain();
        g.gain.value = 0.12;
        o.connect(g);
        g.connect(filter);
        o.start();
        return o;
      });
      this.nodes[id] = { stop: () => oscs.forEach((o) => o.stop()), gain };
    }
  }

  setVolume(id, volume) {
    const node = this.nodes[id];
    if (node?.gain) {
      node.gain.gain.value = Math.max(0, Math.min(1, volume)) * 0.35;
    }
  }

  stopSound(id) {
    const node = this.nodes[id];
    if (node) {
      try {
        node.stop();
      } catch (_) {}
      delete this.nodes[id];
    }
  }

  stopAll() {
    Object.keys(this.nodes).forEach((k) => this.stopSound(k));
  }
}

export const focusAudioEngine = new FocusAudioEngine();
