import React, { useState, useMemo } from 'react';
import {
  Zap,
  Shield,
  Trophy,
  Search,
  Download,
  Plus,
  Trash2,
  Crown,
  Check
} from 'lucide-react';

const FPS_CHECKLIST_KEY = 'wingman_fps_checklist_v1';
const CUSTOM_COUNTERS_KEY = 'wingman_custom_counters_v1';
const HOF_STORAGE_KEY = 'wingman_hall_of_fame_v1';

const FPS_ITEMS = [
  { id: 'reflex', cat: 'GPU', label: 'NVIDIA Reflex: Açık + Takviye (On + Boost)', impact: '+Düşük Gecikme' },
  { id: 'rawinput', cat: 'Aim', label: 'Valorant Raw Input Buffer: AÇIK', impact: '+Net Aim' },
  { id: 'gamemode', cat: 'Windows', label: 'Windows Oyun Modu: AÇIK & Arka Plan Uygulamaları Kapalı', impact: '+15% FPS' },
  { id: 'power', cat: 'CPU', label: 'Güç Planı: Yüksek Performans (High Performance)', impact: '+Stabil FPS' },
  { id: 'dns', cat: 'Ağ', label: 'DNS: Cloudflare (1.1.1.1 / 1.0.0.1) veya Google (8.8.8.8)', impact: '-5~15ms Ping' },
  { id: 'discord_hw', cat: 'Sistem', label: 'Discord & Tarayıcı Donanım İvmelendirme: KAPALI', impact: '+Drop Önler' },
  { id: 'polling', cat: 'Mouse', label: 'Mouse Polling Rate: 1000Hz+ & İşaretçi Hassasiyeti Kapalı', impact: '+Tepki Hızı' },
  { id: 'multithread', cat: 'GPU', label: 'Çok İzlekli Görselleştirme (Multithreaded Rendering): AÇIK', impact: '+30% FPS' }
];

const PRO_VIDEO_SETTINGS = [
  { pro: 'cNed (VALORANT)', res: '1920×1080', material: 'Düşük', texture: 'Düşük', aa: 'MSAA 4x', bloom: 'Kapalı', reflex: 'Açık + Takviye' },
  { pro: 'TenZ (VALORANT)', res: '1920×1080', material: 'Düşük', texture: 'Düşük', aa: 'MSAA 2x', bloom: 'Kapalı', reflex: 'Açık + Takviye' },
  { pro: 'Alfajer (VALORANT)', res: '1280×960 (4:3)', material: 'Düşük', texture: 'Düşük', aa: 'Yok', bloom: 'Kapalı', reflex: 'Açık + Takviye' },
  { pro: 'Faker (LoL)', res: '1920×1080', material: 'Orta', texture: 'Yüksek', aa: 'Kapalı', bloom: 'Gölgeler Kapalı', reflex: 'Düşük Gecikme' }
];

const COUNTER_DB = [
  // VALORANT
  {
    id: 'c_jett',
    game: 'valorant',
    target: 'Jett',
    counters: 'Cypher, Breach, Kay/O',
    tips: [
      'Dash açtığını duyduğunda 12 saniye boyunca kuru peek atma; süresi bitince agresif çık.',
      'Site girişinde Cypher teli veya Kay/O bıçağı ile dash alanını kilitle.',
      'Operator tutuyorsa mutlaka flash veya smoke ile açısını kırıp gir.'
    ]
  },
  {
    id: 'c_cypher',
    game: 'valorant',
    target: 'Cypher',
    counters: 'Sova, Raze, Kay/O',
    tips: [
      'Site’a girmeden Sova şok oku veya Raze bombasıyla giriş tellerini patlat.',
      'Cypher’ın tutmadığı diğer site’a veya Mid üzerinden split yaparak tuzaklarını boşa çıkar.',
      'Kafes sesi duyduğunda içine körlemesine koşma, 7 saniye bitmesini bekle.'
    ]
  },
  {
    id: 'c_iso',
    game: 'valorant',
    target: 'Iso',
    counters: 'Raze, Cypher, Sova',
    tips: [
      'Kalkanı (Double Tap) aktifken tek mermi kafa deneme — önce 1 gövde mermisi veya hasar yeteneğiyle kalkanı kır.',
      'Ulti arenasına çekilirsen duvarların arkasında bekleme, hemen yan hareketle açıyı boz.',
      'Yakın mesafe yerine çapraz ateş (crossfire) kurarak kalkanını sıfırla.'
    ]
  },
  {
    id: 'c_reyna',
    game: 'valorant',
    target: 'Reyna',
    counters: 'Kay/O, Breach, Omen',
    tips: [
      'Reyna ile asla 1v1 kuru düello atma; mutlaka takım arkadaşınla aynı anda çıkıp takas al.',
      'Gözünü (Leer) anında kır veya 1 saniye geri çekilip süresi bitince peekle.',
      'İlk kill’i almasına izin vermezsen tüm yetenek seti etkisiz kalır.'
    ]
  },
  {
    id: 'c_neon',
    game: 'valorant',
    target: 'Neon',
    counters: 'Cypher, Deadlock, Sage',
    tips: [
      'Hızlı giriş yaptığı koridorlara Cypher teli veya Sage yavaşlatma küresi at.',
      'Kayma (slide) sesini duyunca crosshair’ını hafifçe aşağı kaydırıp bekle.',
      'Dar koridorlarda shotgun/Spectre ile hız avantajını elinden al.'
    ]
  },
  // LOL
  {
    id: 'c_yasuo',
    game: 'lol',
    target: 'Yasuo',
    counters: 'Pantheon, Renekton, Annie, Lissandra',
    tips: [
      'Pasif kalkanını önce tek bir düz vuruşla kır, 1 saniye sonra kombonu yap.',
      'Kendi minyon dalganın içinde durma; E ile sürekli kayıp yeteneklerinden kaçar.',
      'Rüzgar Duvarı (W) 25 saniye bekleme süresine sahip — harcadığı an ormancıyı çağır.'
    ]
  },
  {
    id: 'c_zed',
    game: 'lol',
    target: 'Zed',
    counters: 'Lissandra, Malzahar, Kayle • Eşya: Zhonya',
    tips: [
      'Zed ulti (R) attığında her zaman SENİN ARKANDA belirir — CC yeteneğini direkt arkana hazırla.',
      'W gölgesini (20sn bekleme) harcadığı an savunmasız kalır, o pencereyi cezalandır.',
      'İlk eşya olarak Arayıcının Kolçakları / Zhonya alırsan tek atma potansiyeli biter.'
    ]
  },
  {
    id: 'c_darius',
    game: 'lol',
    target: 'Darius',
    counters: 'Vayne, Quinn, Yorick, Jax',
    tips: [
      'Darius Q salladığında dış halkadan kaçmak yerine İÇİNE (dibine) gir — hem can çalmaz hem az hasar vurur.',
      '5 kanama yüküne çıkmasına izin verme; kısa takas atıp geri çekil.',
      'Hayalet (Ghost) büyüsü varken koridoru rakip kuleye kadar itip açıkta kalma.'
    ]
  },
  {
    id: 'c_katarina',
    game: 'lol',
    target: 'Katarina',
    counters: 'Galio, Kassadin, Annie, Pantheon',
    tips: [
      'Yere düşen bıçakların yanından uzak dur — tüm hasarı o bıçaklara atlayınca çıkar.',
      'CC (sersemletme/susturma) yeteneğini mutlaka ulti (R) açtığı ana sakla.',
      'Koridorda kaybolduğu an bot koridora 3 kez tehlike pingle; roam ile kasmasını engelle.'
    ]
  },
  {
    id: 'c_lux',
    game: 'lol',
    target: 'Lux',
    counters: 'Fizz, Yasuo, Zed • Eşya: Cıva Adımları',
    tips: [
      'Q (Işık Bağı) yeteneğini boşa harcadığı an 10 saniye tamamen savunmasızdır, üstüne yürü.',
      'Minyonların arkasında düz çizgide durma (Q 2 hedefe gider), çapraz pozisyon al.',
      'Erken Cıva Adımları (Mercury Treads) alırsan Q+R kombosundan rahatça çıkarsın.'
    ]
  }
];

function downloadHofPosterPng(hof, goldTheme = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, goldTheme ? '#1f1506' : '#0f1322');
  grad.addColorStop(1, '#080a0f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  const accent = goldTheme ? '#E5A93C' : '#E63946';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(36, 36, 1008, 1278);

  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = '900 32px system-ui, sans-serif';
  ctx.fillText('WINGMAN.GG • HALL OF FAME (ONUR DUVARI)', 540, 118);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 76px system-ui, sans-serif';
  ctx.fillText(String(hof.playerName || 'Wingman#TR1').slice(0, 18), 540, 220);

  ctx.fillStyle = '#E5A93C';
  ctx.font = '800 36px system-ui, sans-serif';
  ctx.fillText(`Zirve Rank: ${hof.peakRank}`, 540, 285);

  const cards = [
    ['EN YÜKSEK KİLL', `${hof.maxKills} Kill`],
    ['EN YÜKSEK HASAR', `${hof.maxDamage}`],
    ['TOPLAM ACE / PENTA', `${hof.totalAces}`],
    ['EN UZUN SERİ', `${hof.bestStreak} Maç`],
    ['EN İYİ K/D', `${hof.bestKd}`],
    ['TOPLAM MVP', `${hof.totalMvps}`]
  ];

  cards.forEach(([label, val], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 85 + col * 470;
    const y = 370 + row * 245;

    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(x, y, 440, 210);
    ctx.strokeStyle = `${accent}66`;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 440, 210);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '800 24px system-ui, sans-serif';
    ctx.fillText(label, x + 220, y + 66);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 62px system-ui, sans-serif';
    ctx.fillText(String(val), x + 220, y + 152);
  });

  ctx.fillStyle = '#64748B';
  ctx.font = '800 28px system-ui, sans-serif';
  ctx.fillText('wingman-gg.vercel.app • Kişisel Espor Kupa Dolabı', 540, 1230);

  const a = document.createElement('a');
  a.download = `wingman-hall-of-fame-${Date.now()}.png`;
  a.href = canvas.toDataURL('image/png');
  a.click();
}

export default function ProLabMasterTabs({ activeTool, isAnnualPro, onOpenPremium }) {
  // ---- 1. FPS & PING CHECKLIST STATE ----
  const [checkedFps, setCheckedFps] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(FPS_CHECKLIST_KEY) || '["reflex","rawinput"]');
    } catch {
      return ['reflex', 'rawinput'];
    }
  });

  // ---- 2. COUNTER / MATCHUP GUIDE STATE ----
  const [counterGame, setCounterGame] = useState('valorant');
  const [counterQuery, setCounterQuery] = useState('');
  const [customCounters, setCustomCounters] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CUSTOM_COUNTERS_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [newTarget, setNewTarget] = useState('');
  const [newTip, setNewTip] = useState('');

  // ---- 3. HALL OF FAME STATE ----
  const [hof, setHof] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(HOF_STORAGE_KEY) || '{}');
      if (saved.playerName) return saved;
    } catch (_) {}
    return {
      playerName: 'Wingman#TR1',
      peakRank: 'Ölümsüzlük 1',
      maxKills: 38,
      maxDamage: '54.200',
      totalAces: 14,
      bestStreak: 9,
      bestKd: '3.40',
      totalMvps: 47
    };
  });
  const [hofGold, setHofGold] = useState(false);

  const toggleFpsItem = (id) => {
    const next = checkedFps.includes(id) ? checkedFps.filter((x) => x !== id) : [...checkedFps, id];
    setCheckedFps(next);
    try {
      localStorage.setItem(FPS_CHECKLIST_KEY, JSON.stringify(next));
    } catch (_) {}
  };

  const updateHof = (k, v) => {
    const next = { ...hof, [k]: v };
    setHof(next);
    try {
      localStorage.setItem(HOF_STORAGE_KEY, JSON.stringify(next));
    } catch (_) {}
  };

  const filteredCounters = useMemo(() => {
    const combined = [...customCounters, ...COUNTER_DB].filter((c) => c.game === counterGame);
    const q = counterQuery.trim().toLowerCase();
    if (!q) return combined;
    return combined.filter(
      (c) => c.target.toLowerCase().includes(q) || (c.counters || '').toLowerCase().includes(q)
    );
  }, [counterGame, counterQuery, customCounters]);

  // =========================================================================
  // 1. FPS & PİNG OPTİMİZASYON MERKEZİ
  // =========================================================================
  if (activeTool === 'fps') {
    const optPct = Math.round((checkedFps.length / FPS_ITEMS.length) * 100);

    return (
      <div className="space-y-5">
        <div className="p-5 rounded-xl bg-[#151921] border border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#E5A93C]" />
              <span>Valorant &amp; LoL FPS + Ping Optimizasyon Kontrol Listesi</span>
            </h2>
            <p className="text-xs text-slate-400">
              Yaptığın ayarları işaretle, sisteminin espor performans skorunu %100’e çıkar!
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[10px] text-slate-400 font-bold">OPTİMİZASYON SKORU</div>
              <div className="text-2xl font-black font-mono text-emerald-400">%{optPct}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {FPS_ITEMS.map((item) => {
            const done = checkedFps.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleFpsItem(item.id)}
                className={`p-3.5 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-3 ${
                  done
                    ? 'bg-emerald-500/10 border-emerald-400/50 text-white'
                    : 'bg-[#151921] border-white/[0.08] text-slate-300 hover:border-white/25'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 ${
                      done ? 'bg-emerald-500 text-black' : 'border border-white/25'
                    }`}
                  >
                    {done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{item.label}</div>
                    <div className="text-[10px] text-slate-400">{item.cat}</div>
                  </div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-cyan-300 font-black flex-shrink-0">
                  {item.impact}
                </span>
              </button>
            );
          })}
        </div>

        {/* Pro Video Settings Table */}
        <div className="p-5 rounded-xl bg-[#151921] border border-[#E5A93C]/30 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#E5A93C] flex items-center gap-1.5">
              <Crown className="w-4 h-4" />
              <span>Pro Oyuncu Rekabetçi Grafik Ayarları (Yıllık Pro)</span>
            </h3>
            {!isAnnualPro && (
              <button type="button" onClick={onOpenPremium} className="text-[11px] font-black text-[#E5A93C] hover:underline cursor-pointer">
                Yıllık Pro ile Aç →
              </button>
            )}
          </div>
          <div className={`overflow-x-auto ${!isAnnualPro ? 'blur-[2px] pointer-events-none select-none' : ''}`}>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-2 px-2">Pro Oyuncu</th>
                  <th className="py-2 px-2">Çözünürlük</th>
                  <th className="py-2 px-2">Materyal</th>
                  <th className="py-2 px-2">Doku</th>
                  <th className="py-2 px-2">Kenar Yumuşatma</th>
                  <th className="py-2 px-2">Reflex / Gecikme</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {PRO_VIDEO_SETTINGS.map((s) => (
                  <tr key={s.pro}>
                    <td className="py-2 px-2 font-black text-white">{s.pro}</td>
                    <td className="py-2 px-2 font-mono text-cyan-300">{s.res}</td>
                    <td className="py-2 px-2 text-slate-300">{s.material}</td>
                    <td className="py-2 px-2 text-slate-300">{s.texture}</td>
                    <td className="py-2 px-2 text-slate-300">{s.aa}</td>
                    <td className="py-2 px-2 text-emerald-400 font-bold">{s.reflex}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. 5 SANİYELİK COUNTER / MATCHUP REHBERİ
  // =========================================================================
  if (activeTool === 'counter') {
    const handleAddCustomCounter = (e) => {
      e.preventDefault();
      if (!newTarget.trim() || !newTip.trim()) return;
      const next = [
        { id: `cc-${Date.now()}`, game: counterGame, target: newTarget.trim(), counters: 'Kişisel Notum', tips: [newTip.trim()], custom: true },
        ...customCounters
      ];
      setCustomCounters(next);
      try {
        localStorage.setItem(CUSTOM_COUNTERS_KEY, JSON.stringify(next));
      } catch (_) {}
      setNewTarget('');
      setNewTip('');
    };

    return (
      <div className="space-y-5">
        <div className="p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#F04D59]" />
                <span>5 Saniyelik Counter / Matchup Rehberi</span>
              </h2>
              <p className="text-xs text-slate-400">
                Yükleme ekranında karşına gelen ajanı veya şampiyonu ara — 3 maddede nasıl counterlayacağını gör!
              </p>
            </div>
            <div className="flex gap-1.5">
              {['valorant', 'lol'].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setCounterGame(g)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black border cursor-pointer ${
                    counterGame === g ? 'bg-[#E63946] border-[#E63946] text-white' : 'bg-[#090B0E] border-white/10 text-slate-400'
                  }`}
                >
                  {g === 'valorant' ? 'VALORANT' : 'LoL'}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={counterQuery}
              onChange={(e) => setCounterQuery(e.target.value)}
              placeholder={counterGame === 'lol' ? 'Şampiyon ara (ör. Zed, Yasuo, Darius, Katarina)...' : 'Ajan ara (ör. Jett, Cypher, Iso, Reyna)...'}
              className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#090B0E] border border-white/10 text-xs text-white"
            />
          </div>

          <form onSubmit={handleAddCustomCounter} className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-1">
            <input value={newTarget} onChange={(e) => setNewTarget(e.target.value)} placeholder="Kendi Counter Notun (Karakter)" className="px-3 py-1.5 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
            <input value={newTip} onChange={(e) => setNewTip(e.target.value)} placeholder="Nasıl counterlanır?" className="sm:col-span-2 px-3 py-1.5 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
            <button type="submit" className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-black flex items-center justify-center gap-1 cursor-pointer">
              <Plus className="w-3.5 h-3.5" />
              <span>Not Ekle</span>
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredCounters.map((c) => (
            <div key={c.id} className="p-4 rounded-xl bg-[#151921] border border-white/[0.08] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-base font-black text-white">vs {c.target}</span>
                  <div className="text-[11px] font-bold text-emerald-400">En İyi Counter: {c.counters}</div>
                </div>
                {c.custom && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = customCounters.filter((x) => x.id !== c.id);
                      setCustomCounters(next);
                      try { localStorage.setItem(CUSTOM_COUNTERS_KEY, JSON.stringify(next)); } catch (_) {}
                    }}
                    className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                {c.tips.map((tip, i) => (
                  <li key={i} className="leading-relaxed">{tip}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. KİŞİSEL HALL OF FAME (REKORLAR & KUPA DOLABI + POSTER PNG)
  // =========================================================================
  if (activeTool === 'hof') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-3.5">
          <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#E5A93C]" />
            <span>Kariyer Rekorlarını Güncelle</span>
          </h2>

          <div className="grid grid-cols-2 gap-2.5">
            {[
              ['playerName', 'Oyuncu / Riot ID'],
              ['peakRank', 'Zirve Rank'],
              ['maxKills', 'En Yüksek Kill'],
              ['maxDamage', 'En Yüksek Hasar'],
              ['totalAces', 'Toplam Ace / Penta'],
              ['bestStreak', 'En Uzun Galibiyet Serisi'],
              ['bestKd', 'En İyi K/D'],
              ['totalMvps', 'Toplam MVP']
            ].map(([k, label]) => (
              <div key={k}>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">{label}</label>
                <input
                  value={hof[k] ?? ''}
                  onChange={(e) => updateHof(k, e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-[#090B0E] border border-white/10 text-xs text-white"
                />
              </div>
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={hofGold}
              onChange={(e) => {
                if (e.target.checked && !isAnnualPro) {
                  if (onOpenPremium) onOpenPremium();
                  return;
                }
                setHofGold(e.target.checked);
              }}
              className="accent-[#E5A93C]"
            />
            <span>Altın Kupa Dolabı Teması {!isAnnualPro && '👑 (Yıllık Pro)'}</span>
          </label>

          <button
            type="button"
            onClick={() => downloadHofPosterPng(hof, hofGold)}
            className="w-full py-3 rounded-lg bg-[#E5A93C] hover:bg-[#d4972a] text-black text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>HD Onur Duvarı Posterini İndir (PNG)</span>
          </button>
        </div>

        <div className="lg:col-span-7 p-6 rounded-2xl bg-gradient-to-br from-[#1b1509] via-[#151921] to-[#0b0e16] border-2 border-[#E5A93C]/50 space-y-5">
          <div className="text-center space-y-1">
            <div className="text-[10px] font-black uppercase tracking-widest text-[#E5A93C]">🏛️ HALL OF FAME • ONUR DUVARI</div>
            <div className="text-2xl font-black text-white">{hof.playerName}</div>
            <div className="text-xs font-bold text-amber-300">Zirve Rank: {hof.peakRank}</div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { emoji: '💀', l: 'En Yüksek Kill', v: `${hof.maxKills} Kill` },
              { emoji: '💥', l: 'En Yüksek Hasar', v: hof.maxDamage },
              { emoji: '🔥', l: 'Toplam Ace / Penta', v: hof.totalAces },
              { emoji: '⚡', l: 'En Uzun Seri', v: `${hof.bestStreak} Maç` },
              { emoji: '🎯', l: 'En İyi K/D', v: hof.bestKd },
              { emoji: '🏆', l: 'Toplam MVP', v: hof.totalMvps }
            ].map((c) => (
              <div key={c.l} className="p-4 rounded-xl bg-[#090B0E]/90 border border-[#E5A93C]/25 text-center space-y-1">
                <div className="text-xl">{c.emoji}</div>
                <div className="text-[10px] text-slate-400 font-bold uppercase">{c.l}</div>
                <div className="text-lg font-black font-mono text-white">{c.v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
