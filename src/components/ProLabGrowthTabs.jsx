import React, { useState, useMemo } from 'react';
import {
  Brain,
  Layers,
  MessageSquare,
  Plus,
  Trash2,
  Copy,
  Check,
  Download,
  Crown,
  RotateCcw
} from 'lucide-react';
import { loadPlayerSetup } from '../services/proToolsService';

const CLIMB_JOURNAL_KEY = 'wingman_climb_journal_v1';
const AGENT_POOL_KEY = 'wingman_agent_pool_v1';

const MISTAKE_TAGS = [
  { id: 'dry_peek', label: 'Kuru Peek (Flash/Smoke olmadan çıkma)', fix: 'Köşeden çıkmadan önce mutlaka 1 flash/smoke/bilgi yeteneği kullan veya takım arkadaşınla aynı anda çık.' },
  { id: 'eco_force', label: 'Ekonomi / Gereksiz Force Buy', fix: 'Takımın eco iken tek başına pahalı silah alma; tam alım turlarında 5 kişi birlikte güçlü ol.' },
  { id: 'solo_death', label: 'Yalnız Yakalanma / Takassız Ölüm', fix: 'Takım arkadaşından 1 adım geride/yakın oyna ki ölürsen anında takas (trade) alınsın.' },
  { id: 'minimap', label: 'Minimap / Harita Takip Etmeme', fix: 'Her 4-5 saniyede bir mini haritaya göz at; kayıp rakiplerin arkadan sarkmasını önceden gör.' },
  { id: 'comms', label: 'İletişimsizlik / Info Vermeme', fix: 'Öldüğünde sinirlenmek yerine 2 saniyede "nerede, kaç kişi, kaç hasar" bilgisini sakin ver.' },
  { id: 'tilt', label: 'Tilt & Sabırsız Oynama', fix: '2 kayıp üst üste gelince 5-10 dk mola ver; sinirle oynanan her maç ekstra RR/LP kaybettirir.' }
];

function loadJournal() {
  try {
    const arr = JSON.parse(localStorage.getItem(CLIMB_JOURNAL_KEY) || '[]');
    if (Array.isArray(arr) && arr.length > 0) return arr;
  } catch (_) {}
  return [
    { id: 'j-1', date: 'Bugün', result: 'LOSS', tags: ['dry_peek', 'eco_force'] },
    { id: 'j-2', date: 'Bugün', result: 'LOSS', tags: ['dry_peek', 'tilt'] },
    { id: 'j-3', date: 'Dün', result: 'WIN', tags: ['minimap'] }
  ];
}

function loadPool() {
  try {
    const raw = JSON.parse(localStorage.getItem(AGENT_POOL_KEY) || '{}');
    if (raw.valorant && raw.lol) return raw;
  } catch (_) {}
  return {
    valorant: [
      { id: 'vp1', tier: 'Main', name: 'Omen', note: 'Ascent & Haven A/Mid tek yönlü smoke kurulumu.' },
      { id: 'vp2', tier: 'Main', name: 'Jett', note: 'İlk kan sonrası dash ile güvenli pozisyona kaç.' },
      { id: 'vp3', tier: 'Main', name: 'Cypher', note: 'Sunset & Bind B site savunma tuzakları.' },
      { id: 'vp4', tier: 'Yedek', name: 'Sova', note: 'Takımda initiator yoksa Ascent/Icebox seç.' },
      { id: 'vp5', tier: 'Ban / Kaçın', name: 'Reyna', note: 'Takım oyunu gereken haritalarda tercih etme.' }
    ],
    lol: [
      { id: 'lp1', tier: 'Main', name: 'Ahri', note: 'Lv.6 sonrası yan koridorlara roam baskısı.' },
      { id: 'lp2', tier: 'Main', name: 'Syndra', note: 'Koridoru dondurup rakibi farmdan düşür.' },
      { id: 'lp3', tier: 'Yedek', name: 'Yone', note: 'Takımda AP fazlaysa AD taşıyıcı olarak al.' },
      { id: 'lp4', tier: 'Ban / Kaçın', name: 'Zed', note: 'Yasakla — koridor aşamasında baskı kuruyor.' }
    ]
  };
}

function downloadPoolCardPng(game, list) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
  grad.addColorStop(0, '#0d1322');
  grad.addColorStop(1, '#120a10');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1080);

  ctx.strokeStyle = '#E5A93C';
  ctx.lineWidth = 7;
  ctx.strokeRect(36, 36, 1008, 1008);

  ctx.fillStyle = '#E5A93C';
  ctx.font = '900 32px system-ui, sans-serif';
  ctx.fillText(`WINGMAN.GG • ${game === 'lol' ? 'LOL ŞAMPİYON' : 'VALORANT AJAN'} HAVUZUM`, 80, 120);

  list.slice(0, 6).forEach((item, i) => {
    const y = 180 + i * 130;
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(80, y, 920, 108);

    const badgeCol = item.tier === 'Main' ? '#22C55E' : item.tier === 'Yedek' ? '#38BDF8' : '#F04D59';
    ctx.fillStyle = badgeCol;
    ctx.fillRect(80, y, 10, 108);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 34px system-ui, sans-serif';
    ctx.fillText(`${item.name}`, 114, y + 46);

    ctx.fillStyle = badgeCol;
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(item.tier.toUpperCase(), 972, y + 44);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillText(String(item.note || '').slice(0, 64), 114, y + 86);
  });

  const a = document.createElement('a');
  a.download = `wingman-${game}-havuzum.png`;
  a.href = canvas.toDataURL('image/png');
  a.click();
}

export default function ProLabGrowthTabs({ activeTool, isPro, isAnnualPro, onOpenPremium }) {
  // ---- 1. CLIMB JOURNAL / MISTAKE COUNTER STATE ----
  const [journal, setJournal] = useState(() => loadJournal());
  const [selectedTags, setSelectedTags] = useState(['dry_peek']);
  const [matchResult, setMatchResult] = useState('LOSS');

  // ---- 2. AGENT / CHAMPION POOL STATE ----
  const [poolGame, setPoolGame] = useState('valorant');
  const [pools, setPools] = useState(() => loadPool());
  const [newCharName, setNewCharName] = useState('');
  const [newCharTier, setNewCharTier] = useState('Main');
  const [newCharNote, setNewCharNote] = useState('');

  // ---- 3. STREAMER CHAT COMMANDS STATE ----
  const savedSetup = useMemo(() => loadPlayerSetup(), []);
  const [botPlatform, setBotPlatform] = useState('nightbot'); // nightbot | streamelements | kickbot
  const [cmdData, setCmdData] = useState({
    rank: 'Elmas 2 (54 KP)',
    sens: `${savedSetup.sens || 0.32} (${savedSetup.dpi || 800} DPI)`,
    crosshair: savedSetup.crosshair || '0;P;c;5;o;1;d;1;z;3;0b;0;1b;0',
    mouse: savedSetup.mouse || 'Logitech G Pro X Superlight 2',
    monitor: savedSetup.monitor || '240Hz IPS',
    discord: 'discord.gg/wingmangg',
    goal: 'Bu sezon hedef: Ölümsüzlük 1!'
  });
  const [copiedCmdId, setCopiedCmdId] = useState('');

  const mistakeStats = useMemo(() => {
    const counts = {};
    let totalMarks = 0;
    journal.forEach((entry) => {
      (entry.tags || []).forEach((tid) => {
        counts[tid] = (counts[tid] || 0) + 1;
        totalMarks++;
      });
    });
    const ranked = MISTAKE_TAGS.map((t) => ({
      ...t,
      count: counts[t.id] || 0,
      pct: totalMarks > 0 ? Math.round(((counts[t.id] || 0) / totalMarks) * 100) : 0
    })).sort((a, b) => b.count - a.count);
    return { ranked, totalMarks, topHabit: ranked[0] };
  }, [journal]);

  // =========================================================================
  // 1. BENİ NE RANK DÜŞÜRÜYOR? (MAÇ SONU HATA SAYACI)
  // =========================================================================
  if (activeTool === 'mistakes') {
    const toggleTag = (id) => {
      setSelectedTags((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };

    const handleLogMatch = () => {
      if (selectedTags.length === 0) return;
      const next = [
        { id: `j-${Date.now()}`, date: new Date().toLocaleDateString('tr-TR'), result: matchResult, tags: selectedTags },
        ...journal
      ];
      setJournal(next);
      try {
        localStorage.setItem(CLIMB_JOURNAL_KEY, JSON.stringify(next));
      } catch (_) {}
      setSelectedTags([]);
    };

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
          <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
            <Brain className="w-4 h-4 text-[#F04D59]" />
            <span>Maç Sonu Hata İşaretle ({journal.length} Maç Kayıtlı)</span>
          </h2>

          <div className="grid grid-cols-2 gap-2">
            {['LOSS', 'WIN'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setMatchResult(r)}
                className={`py-2 rounded-lg text-xs font-black border cursor-pointer ${
                  matchResult === r
                    ? r === 'WIN'
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                      : 'bg-rose-500/20 border-rose-400 text-rose-300'
                    : 'bg-[#090B0E] border-white/10 text-slate-400'
                }`}
              >
                {r === 'WIN' ? 'ZAFER (WIN)' : 'BOZGUN (LOSS)'}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-bold text-slate-400">Bu maçta hangi hataları yaptın? (1 veya daha fazla seç)</div>
            {MISTAKE_TAGS.map((t) => {
              const active = selectedTags.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggleTag(t.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold border transition cursor-pointer flex items-center justify-between ${
                    active ? 'bg-[#E63946]/20 border-[#E63946] text-white' : 'bg-[#090B0E] border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <span>{t.label}</span>
                  {active && <span className="text-[#F04D59]">✓</span>}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleLogMatch}
            disabled={selectedTags.length === 0}
            className="w-full py-2.5 rounded-lg bg-[#E63946] hover:bg-[#CF2E3B] text-white text-xs font-black disabled:opacity-40 cursor-pointer"
          >
            Maç Kaydını Ekle &amp; Analizi Güncelle
          </button>
        </div>

        <div className="lg:col-span-7 p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black uppercase tracking-wider text-white">📊 Seni En Çok Rank Düşüren Alışkanlıklar</h3>
            <button
              type="button"
              onClick={() => {
                setJournal([]);
                try { localStorage.removeItem(CLIMB_JOURNAL_KEY); } catch (_) {}
              }}
              className="text-[11px] text-slate-400 hover:text-rose-400 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Sıfırla</span>
            </button>
          </div>

          {mistakeStats.topHabit && mistakeStats.topHabit.count > 0 && (
            <div className="p-4 rounded-xl bg-gradient-to-r from-rose-500/15 to-[#090B0E] border border-rose-500/40 space-y-1.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-rose-300">
                🚨 1 NUMARALI RANK DÜŞÜRÜCÜ ALIŞKANLIĞIN (%{mistakeStats.topHabit.pct})
              </div>
              <div className="text-base font-black text-white">{mistakeStats.topHabit.label}</div>
              <p className="text-xs text-slate-200 leading-relaxed">
                💊 <strong>Rank Atlatma Reçetesi:</strong> {mistakeStats.topHabit.fix}
              </p>
            </div>
          )}

          <div className="space-y-2.5">
            {mistakeStats.ranked.map((m) => (
              <div key={m.id} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-slate-200">{m.label}</span>
                  <span className="font-mono font-black text-cyan-400">%{m.pct} ({m.count}x)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#E63946] to-[#E5A93C]" style={{ width: `${m.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. KİŞİSEL AJAN / ŞAMPİYON HAVUZU KURUCU (POOL BUILDER)
  // =========================================================================
  if (activeTool === 'pool') {
    const list = pools[poolGame] || [];

    const handleAddPoolItem = (e) => {
      e.preventDefault();
      if (!newCharName.trim()) return;
      const next = {
        ...pools,
        [poolGame]: [
          ...list,
          { id: `pl-${Date.now()}`, tier: newCharTier, name: newCharName.trim(), note: newCharNote.trim() || 'Özel taktik notu.' }
        ]
      };
      setPools(next);
      try { localStorage.setItem(AGENT_POOL_KEY, JSON.stringify(next)); } catch (_) {}
      setNewCharName('');
      setNewCharNote('');
    };

    const handleDeletePoolItem = (id) => {
      const next = { ...pools, [poolGame]: list.filter((x) => x.id !== id) };
      setPools(next);
      try { localStorage.setItem(AGENT_POOL_KEY, JSON.stringify(next)); } catch (_) {}
    };

    return (
      <div className="space-y-5">
        <div className="p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#E5A93C]" />
                <span>Kişisel Ajan &amp; Şampiyon Havuzu Kurucu (Main / Yedek / Ban)</span>
              </h2>
              <p className="text-xs text-slate-400">
                Main, Yedek ve Ban havuzunu notlarınla birlikte düzenle, tek tıkla PNG kartı olarak indir!
              </p>
            </div>
            <div className="flex items-center gap-2">
              {['valorant', 'lol'].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setPoolGame(g)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black border cursor-pointer ${
                    poolGame === g ? 'bg-[#E5A93C] text-black border-[#E5A93C]' : 'bg-[#090B0E] text-slate-300 border-white/10'
                  }`}
                >
                  {g === 'valorant' ? 'VALORANT' : 'LoL'}
                </button>
              ))}
              <button
                type="button"
                onClick={() => downloadPoolCardPng(poolGame, list)}
                className="px-3.5 py-1.5 rounded-lg bg-[#E63946] hover:bg-[#CF2E3B] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Havuz Kartı PNG</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleAddPoolItem} className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            <input value={newCharName} onChange={(e) => setNewCharName(e.target.value)} placeholder={poolGame === 'lol' ? 'Şampiyon (ör. Orianna)' : 'Ajan (ör. Clove)'} className="px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
            <select value={newCharTier} onChange={(e) => setNewCharTier(e.target.value)} className="px-2.5 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white">
              <option value="Main">⭐ Main</option>
              <option value="Yedek">🛡️ Yedek</option>
              <option value="Ban / Kaçın">🚫 Ban / Kaçın</option>
            </select>
            <input value={newCharNote} onChange={(e) => setNewCharNote(e.target.value)} placeholder="Kişisel taktik notun..." className="sm:col-span-2 px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
            <button type="submit" className="px-3 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-black flex items-center justify-center gap-1 cursor-pointer">
              <Plus className="w-3.5 h-3.5" />
              <span>Ekle</span>
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {list.map((item) => (
            <div key={item.id} className="p-4 rounded-xl bg-[#151921] border border-white/[0.08] flex items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-black ${
                      item.tier === 'Main'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : item.tier === 'Yedek'
                        ? 'bg-cyan-500/20 text-cyan-300'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {item.tier}
                  </span>
                  <span className="text-sm font-black text-white">{item.name}</span>
                </div>
                <p className="text-xs text-slate-400 leading-snug">{item.note}</p>
              </div>
              <button type="button" onClick={() => handleDeletePoolItem(item.id)} className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. YAYINCI CHAT KOMUTU ÜRETİCİ (NIGHTBOT / STREAMELEMENTS / KICKBOT)
  // =========================================================================
  if (activeTool === 'chatcmds') {
    const prefix =
      botPlatform === 'nightbot'
        ? '!addcom'
        : botPlatform === 'streamelements'
        ? '!command add'
        : '!addcmd';

    const commands = [
      { id: 'rank', cmd: '!rank', text: `Güncel Rankım: ${cmdData.rank} • Canlı İstatistik: wingman-gg.vercel.app`, annual: false },
      { id: 'sens', cmd: '!sens', text: `Oyun İçi Hassasiyetim: ${cmdData.sens}`, annual: false },
      { id: 'crosshair', cmd: '!crosshair', text: `Crosshair Kodum: ${cmdData.crosshair}`, annual: false },
      { id: 'mouse', cmd: '!mouse', text: `Mouse: ${cmdData.mouse}`, annual: false },
      { id: 'setup', cmd: '!setup', text: `Setupım: ${cmdData.mouse} | ${cmdData.monitor} | Sens: ${cmdData.sens}`, annual: true },
      { id: 'dc', cmd: '!discord', text: `Discord Sunucumuz: ${cmdData.discord}`, annual: true },
      { id: 'hedef', cmd: '!hedef', text: `${cmdData.goal}`, annual: true },
      { id: 'wingman', cmd: '!wingman', text: `Canlı maç istatistiklerimi ve AI koçumu WINGMAN.GG üzerinden takip ediyorum: https://wingman-gg.vercel.app`, annual: true }
    ];

    const copyOne = (c) => {
      navigator.clipboard.writeText(`${prefix} ${c.cmd} ${c.text}`);
      setCopiedCmdId(c.id);
      setTimeout(() => setCopiedCmdId(''), 1800);
    };

    const copyAll = () => {
      const allowed = commands.filter((c) => !c.annual || isAnnualPro);
      const allText = allowed.map((c) => `${prefix} ${c.cmd} ${c.text}`).join('\n');
      navigator.clipboard.writeText(allText);
      setCopiedCmdId('ALL');
      setTimeout(() => setCopiedCmdId(''), 2000);
    };

    return (
      <div className="space-y-5">
        <div className="p-5 rounded-xl bg-[#151921] border border-white/[0.08] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-cyan-400" />
                <span>Yayıncı Chat Komutu Üretici (Twitch / Kick / YouTube)</span>
              </h2>
              <p className="text-xs text-slate-400">
                Botunu seç, bilgilerini gir — Nightbot / StreamElements / KickBot için hazır chat komutlarını tek tıkla kopyala!
              </p>
            </div>
            <div className="flex gap-1.5">
              {[
                { id: 'nightbot', label: 'Nightbot' },
                { id: 'streamelements', label: 'StreamElements' },
                { id: 'kickbot', label: 'Kick / BotRix' }
              ].map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBotPlatform(b.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    botPlatform === b.id ? 'bg-cyan-500 text-black border-cyan-400' : 'bg-[#090B0E] text-slate-300 border-white/10'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input value={cmdData.rank} onChange={(e) => setCmdData({ ...cmdData, rank: e.target.value })} placeholder="Rank" className="px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
            <input value={cmdData.sens} onChange={(e) => setCmdData({ ...cmdData, sens: e.target.value })} placeholder="Sens & DPI" className="px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
            <input value={cmdData.discord} onChange={(e) => setCmdData({ ...cmdData, discord: e.target.value })} placeholder="Discord Linki" className="px-3 py-2 rounded bg-[#090B0E] border border-white/10 text-xs text-white" />
          </div>

          <button
            type="button"
            onClick={copyAll}
            className="px-4 py-2 rounded-lg bg-[#E63946] hover:bg-[#CF2E3B] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
          >
            {copiedCmdId === 'ALL' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedCmdId === 'ALL' ? 'Tüm Açık Komutlar Kopyalandı!' : 'Tüm Açık Komutları Tek Seferde Kopyala'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {commands.map((c) => {
            const locked = c.annual && !isAnnualPro;
            return (
              <div key={c.id} className="p-3.5 rounded-xl bg-[#151921] border border-white/[0.08] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-black text-cyan-400">{c.cmd}</span>
                    {c.annual && <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#E5A93C]/15 text-[#E5A93C] font-black">YILLIK PRO</span>}
                  </div>
                  <div className="text-[11px] font-mono text-slate-300 truncate mt-1">
                    {prefix} {c.cmd} {c.text}
                  </div>
                </div>
                {locked ? (
                  <button type="button" onClick={onOpenPremium} className="px-2.5 py-1.5 rounded bg-[#E5A93C]/20 text-[#E5A93C] text-[10px] font-black flex items-center gap-1 cursor-pointer flex-shrink-0">
                    <Crown className="w-3 h-3" />
                    <span>Aç</span>
                  </button>
                ) : (
                  <button type="button" onClick={() => copyOne(c)} className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer flex-shrink-0">
                    {copiedCmdId === c.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCmdId === c.id ? 'Kopyalandı' : 'Kopyala'}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
}
