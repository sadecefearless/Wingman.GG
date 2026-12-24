import React, { useState, useRef, useEffect } from 'react';
import {
  Compass,
  PenTool,
  ArrowUpRight,
  Circle,
  Zap,
  Flame,
  Undo2,
  Trash2,
  Download,
  RotateCw,
  Eye,
  EyeOff,
  Crosshair,
  Target,
  MapPin,
  ChevronRight,
  X
} from 'lucide-react';

const SMOKE_GUIDES = {
  ascent: [
    { agent: 'Omen / Clove / Brim', site: 'A Site • Heaven & Tree', stand: 'A Main veya Wine girişi güvenli nokta', aim: 'A Heaven penceresi ve Tree kapı ağzını tamamen kapatın (kenar sızdırmaz)', throwType: 'Smoke Haritası / E', tip: 'Heaven smoke’u pencereden taşmamalı; yoksa savunan oyuncu smoke üstünden tek yönlü görüş alır.', x: 75, y: 26 },
    { agent: 'Viper', site: 'A Main One-Way', stand: 'A Short giriş basamağındaki köşe', aim: 'Tabela çerçevesinin üst sol vidasına zıplayarak sağ tık atın', throwType: 'Zıplayarak Sağ Tık', tip: 'Düşmanlar sizin başınızı görmezken siz onların ayaklarını görerek skor alırsınız.', x: 68, y: 42 },
    { agent: 'Omen / Clove', site: 'B Site • Market & CT', stand: 'B Main güvenli duvar arkası', aim: 'Market kapısı + CT Spawn kemerini eş zamanlı kapatın', throwType: 'İkili Smoke Atışı', tip: 'Site içine girmeden B Lane üstünü Flash/Scan ile kontrol ettirin.', x: 25, y: 31 }
  ],
  bind: [
    { agent: 'Brimstone / Clove', site: 'A Site • Heaven & Lamps (U-Hall)', stand: 'A Short güvenli duvar arkası', aim: 'Heaven balkonu ve U-Hall çıkışını çift smoke ile kapatın', throwType: 'Harita Yerleşimi', tip: 'Lamps içinden çıkış olmaması için smoke kenarını tam kapı çizgisine oturtun.', x: 74, y: 32 },
    { agent: 'Viper / Omen', site: 'B Site • CT & Elbow', stand: 'B Long çeşme yanı veya Hookah altı', aim: 'CT girişi ve Elbow dönüşünü kapatıp arka site alanını bölün', throwType: 'Sol / Sağ Tık', tip: 'Hookah atlayışında Back-Site tüp arkası için flash isteyin.', x: 26, y: 31 }
  ],
  haven: [
    { agent: 'Omen / Astra / Clove', site: 'A Site • Heaven & CT', stand: 'A Long kutu arkası', aim: 'A Heaven üst katı ve CT linkini kapatarak A Short sıkıştırmasını destekleyin', throwType: 'Smoke Haritası', tip: 'Savunan Heaven oyuncusu aşağı inerse CT smoke içini spamleyin.', x: 78, y: 30 },
    { agent: 'Omen / Clove', site: 'C Site • Garage & CT', stand: 'C Long güvenli açı', aim: 'Garage kapısını ve C Link / CT çıkışını tek seferde mühürleyin', throwType: 'İkili Smoke', tip: 'C Plant sonrası C Long’a geri çekilip timing tutun.', x: 20, y: 29 }
  ],
  lotus: [
    { agent: 'Omen / Clove', site: 'A Site • Stairs & Heaven', stand: 'A Rubble girişi', aim: 'A Stairs üstü ve Tree kapı tarafını kapatarak güvenli plant açın', throwType: 'Harita Yerleşimi', tip: 'A Breakable kapı kırıldıktan sonra Rubble arkası spam riskine dikkat edin.', x: 76, y: 34 },
    { agent: 'Viper / Omen', site: 'C Site • Mound & Waterfall', stand: 'C Lobby duvarı', aim: 'C Waterfall köşesi ve CT geçidini kapatın', throwType: 'Smoke Haritası', tip: 'Default kutu önü yerine bend köşeye kurmak retake’i zorlaştırır.', x: 24, y: 34 }
  ],
  sunset: [
    { agent: 'Omen / Clove', site: 'B Site • Market & CT', stand: 'B Main güvenli açı', aim: 'Market kapısı + Boba/CT çıkışını aynı anda smoke ile kesin', throwType: 'İkili Smoke', tip: 'Boba içinden sızmayı engellemek için smoke’u biraz içeri çekin.', x: 22, y: 34 },
    { agent: 'Omen / Brim', site: 'A Site • Alley & Elbow', stand: 'A Lobby / Elbow dışı', aim: 'A Alley kemerini ve Top Mid çıkışını kapatın', throwType: 'Smoke Haritası', tip: 'Elbow kapışması öncesi erken smoke üstünlük sağlar.', x: 78, y: 34 }
  ],
  abyss: [
    { agent: 'Viper', site: 'B Site One-Way Köprü', stand: 'B-Main giriş rampası kırık korkuluk ucu', aim: 'Köprü metal halat vidasına zıplayarak sağ tık atın', throwType: 'Zıplayarak Sağ Tık', tip: 'Düşman köprüden geçerken ayakları görünür; seni göremezler.', x: 22, y: 34 },
    { agent: 'Omen / Clove', site: 'A Site • Bridge & CT', stand: 'A Main güvenli duvar arkası', aim: 'A Bridge üstünü ve Heaven çıkışını düşme riskine karşı sıfır boşluk kapatın', throwType: 'Smoke Haritası', tip: 'Site içi plant sonrası uçurum kenarı açılarını kontrol edin.', x: 78, y: 34 }
  ],
  split: [
    { agent: 'Omen / Brim / Clove', site: 'A Site • Heaven & Screens', stand: 'A Lobby duvarı', aim: 'Ramps/Heaven balkonu ve Screens çıkışını mühürleyin', throwType: 'Çift Smoke', tip: 'Heaven önündeki oyuncuyu aşağı düşürmek için raze/breach util bekleyin.', x: 78, y: 28 },
    { agent: 'Omen / Astra', site: 'B Site • Heaven & CT', stand: 'B Garage girişi', aim: 'B Heaven penceresi ve CT kapısını tam kapatın', throwType: 'Smoke Haritası', tip: 'B Heaven camı çok yüksek olduğundan smoke’u tam tabana indirin.', x: 24, y: 32 }
  ],
  icebox: [
    { agent: 'Viper / Harbor', site: 'A Site • Rafters & Screens', stand: 'A Belt altı güvenli nokta', aim: 'A Site ortasını çapraz duvarla bölüp üst Rafters görüşünü kesin', throwType: 'Toxic Screen / Cove', tip: 'Kutu üstü dikey açılardan korunmak için erken duvar açın.', x: 72, y: 30 },
    { agent: 'Viper', site: 'B Site • Green & Snowman', stand: 'B Garage rampası', aim: 'Sarı kutu (Yellow) sağından Site çaprazını bölün', throwType: 'Perde + Orb', tip: 'Buz kutusu arkası safe plant için mükemmel açı.', x: 28, y: 32 }
  ],
  breeze: [
    { agent: 'Viper', site: 'A Site • Çapraz Piramit Perdesi', stand: 'A Lobby mağara çıkışı', aim: 'Sağ ve Sol piramidi keserek Stairs & Back-Site görüşünü bölün', throwType: 'Toxic Screen (E)', tip: 'Breeze açık alan olduğu için tek smoke yerine perde kullanın.', x: 74, y: 32 },
    { agent: 'Viper / Omen', site: 'B Site • Tunnel & Back Wall', stand: 'B Main', aim: 'Tunnel çıkışı ve CT kemerini kapatın', throwType: 'Perde + Orb', tip: 'Pillar arkasına kurup B Main’den sonrası için bekleyin.', x: 25, y: 32 }
  ],
  pearl: [
    { agent: 'Omen / Astra', site: 'A Site • Flowers & Dugout', stand: 'A Main', aim: 'Secret/Flowers ve Dugout çıkışlarını kapatın', throwType: 'Çift Smoke', tip: 'Art bağlantısı için Mid kontrolünü unutmayın.', x: 78, y: 34 },
    { agent: 'Viper / Astra', site: 'B Site • Long & Screens', stand: 'B Ramp güvenli köşe', aim: 'B Long görüşünü kesip Heaven & Tower açısını mühürleyin', throwType: 'Perde / Smoke', tip: 'Uzun mesafe koridorunda B Long plant en güvenli seçenektir.', x: 22, y: 32 }
  ],
  fracture: [
    { agent: 'Brimstone / Omen', site: 'B Site • Tower & Arcade', stand: 'B Main / Arcade', aim: 'Tower balkonu ve Canteen çıkışını aynı anda kapatın', throwType: 'Çift Smoke', tip: 'İki taraftan aynı anda pinch baskısı kurun.', x: 22, y: 48 },
    { agent: 'Brimstone / Omen', site: 'A Site • Drop & CT Spawn', stand: 'A Main veya Dish', aim: 'Sands/CT ve Rope odası çıkışını mühürleyin', throwType: 'Smoke Haritası', tip: 'Dish tarafından gelen oyuncuyla koordineli girin.', x: 78, y: 48 }
  ]
};

const ALL_MAPS = [
  {
    id: 'ascent',
    name: 'ASCENT',
    icon: 'https://media.valorant-api.com/maps/7eaecc1b-4337-bbf6-6ab9-04b8f06b3319/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/7eaecc1b-4337-bbf6-6ab9-04b8f06b3319/splash.png',
    desc: 'İtalya üzerinde havada asılı duran tarihi meydan. Mid Courtyard kontrolü ve kapanabilen zırhlı kapılarla tam bir taktik savaş alanı.',
    sites: 'A & B Spike Alanı',
    hazard: 'Kapanabilir Zırhlı Kapılar (A Link & B Market)',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 12, type: 'def' },
      { label: 'ATK Spawn', x: 50, y: 88, type: 'atk' },
      { label: 'A Site', x: 75, y: 31, type: 'site' },
      { label: 'B Site', x: 25, y: 33, type: 'site' },
      { label: 'Mid', x: 50, y: 52 },
      { label: 'Tree', x: 64, y: 38 },
      { label: 'Market', x: 37, y: 42 },
      { label: 'A Main', x: 78, y: 58 },
      { label: 'B Main', x: 22, y: 58 }
    ]
  },
  {
    id: 'abyss',
    name: 'ABYSS',
    tag: 'YENİ',
    icon: 'https://media.valorant-api.com/maps/224b0a95-48b9-f703-1bd8-67aca101a61f/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/224b0a95-48b9-f703-1bd8-67aca101a61f/splash.png',
    desc: 'Dipsiz uçurumun derinliklerine gömülmüş gizli üs. Düşme tehlikesi olan açık kenarlar ve riskli flank yolları içerir.',
    sites: 'A & B Spike Alanı',
    hazard: 'Dipsiz Uçurum (Anında Ölüm)',
    callouts: [
      { label: 'DEF Spawn', x: 55, y: 14, type: 'def' },
      { label: 'ATK Spawn', x: 52, y: 86, type: 'atk' },
      { label: 'A Site', x: 78, y: 42, type: 'site' },
      { label: 'B Site', x: 26, y: 38, type: 'site' },
      { label: 'Mid', x: 52, y: 50 },
      { label: 'A Bridge', x: 84, y: 55 },
      { label: 'B Danger', x: 18, y: 48 }
    ]
  },
  {
    id: 'bind',
    name: 'BIND',
    icon: 'https://media.valorant-api.com/maps/2c9d57ec-4431-9c5e-2939-8f9ef6dd5cba/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/2c9d57ec-4431-9c5e-2939-8f9ef6dd5cba/splash.png',
    desc: 'Orta alanı olmayan, iki tarafı tek yönlü ışınlayıcılarla (Teleporter) birbirine bağlayan Fas çöl haritası.',
    sites: 'A & B Spike Alanı',
    hazard: 'Tek Yönlü Işınlayıcılar (TP)',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 14, type: 'def' },
      { label: 'ATK Spawn', x: 50, y: 86, type: 'atk' },
      { label: 'A Site', x: 74, y: 36, type: 'site' },
      { label: 'B Site', x: 27, y: 34, type: 'site' },
      { label: 'Hookah', x: 34, y: 56 },
      { label: 'Showers', x: 84, y: 48 },
      { label: 'Lamps', x: 64, y: 30 },
      { label: 'B Long', x: 18, y: 58 }
    ]
  },
  {
    id: 'haven',
    name: 'HAVEN',
    icon: 'https://media.valorant-api.com/maps/2bee0dc9-4ffe-519b-1cbd-7fbe763a6047/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/2bee0dc9-4ffe-519b-1cbd-7fbe763a6047/splash.png',
    desc: 'Üç farklı Spike kurulum alanına (A, B, C) sahip klasik harita. Hızlı rotasyon ve bilgi toplama hayati önem taşır.',
    sites: 'A, B & C Spike Alanı',
    hazard: '3 Spike Bölgesi',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 12, type: 'def' },
      { label: 'ATK Spawn', x: 50, y: 88, type: 'atk' },
      { label: 'A Site', x: 78, y: 32, type: 'site' },
      { label: 'B Site', x: 50, y: 38, type: 'site' },
      { label: 'C Site', x: 22, y: 32, type: 'site' },
      { label: 'Garage', x: 35, y: 52 },
      { label: 'A Long', x: 84, y: 62 },
      { label: 'C Long', x: 16, y: 62 }
    ]
  },
  {
    id: 'lotus',
    name: 'LOTUS',
    icon: 'https://media.valorant-api.com/maps/2fe4ed3a-450a-948a-6d6b-e89a78e680a9/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/2fe4ed3a-450a-948a-6d6b-e89a78e680a9/splash.png',
    desc: 'Hindistan antik tapınaklarında 3 Spike alanı, döner taş kapılar ve kırılabilir duvar geçişleriyle dinamik yapı.',
    sites: 'A, B & C Spike Alanı',
    hazard: 'Dönen Taş Kapılar',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 14, type: 'def' },
      { label: 'ATK Spawn', x: 50, y: 86, type: 'atk' },
      { label: 'A Site', x: 78, y: 34, type: 'site' },
      { label: 'B Site', x: 50, y: 42, type: 'site' },
      { label: 'C Site', x: 22, y: 34, type: 'site' }
    ]
  },
  {
    id: 'sunset',
    name: 'SUNSET',
    icon: 'https://media.valorant-api.com/maps/92584fbe-486a-b1b2-9faa-39b0f486b498/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/92584fbe-486a-b1b2-9faa-39b0f486b498/splash.png',
    desc: 'Los Angeles sokaklarında klasik 2 site ve kritik Mid Market kontrolüne dayalı harita.',
    sites: 'A & B Spike Alanı',
    hazard: 'Kırılabilir Market Kapısı',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 14, type: 'def' },
      { label: 'ATK Spawn', x: 50, y: 86, type: 'atk' },
      { label: 'A Site', x: 76, y: 35, type: 'site' },
      { label: 'B Site', x: 24, y: 35, type: 'site' },
      { label: 'Mid', x: 50, y: 50 }
    ]
  },
  {
    id: 'split',
    name: 'SPLIT',
    icon: 'https://media.valorant-api.com/maps/d960549e-485c-e861-8d71-aa9d1aed12a2/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/d960549e-485c-e861-8d71-aa9d1aed12a2/splash.png',
    desc: 'Yüksek binalar, halatlar (Zipline) ve Mid Vent kontrolüyle dikey çatışmaların öne çıktığı Tokyo haritası.',
    sites: 'A & B Spike Alanı',
    hazard: 'Dikey Halatlar (Ropes)',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 14, type: 'def' },
      { label: 'ATK Spawn', x: 50, y: 86, type: 'atk' },
      { label: 'A Site', x: 76, y: 34, type: 'site' },
      { label: 'B Site', x: 24, y: 34, type: 'site' },
      { label: 'Mid Vent', x: 52, y: 48 }
    ]
  },
  {
    id: 'icebox',
    name: 'ICEBOX',
    icon: 'https://media.valorant-api.com/maps/e2ad5c54-4114-a870-9641-8ea21279579a/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/e2ad5c54-4114-a870-9641-8ea21279579a/splash.png',
    desc: 'Kuzey kutbu konteyner limanı. Dikey kutular ve yatay zipline ile keskin nişancı çatışmaları.',
    sites: 'A & B Spike Alanı',
    hazard: 'Yatay Zipline & Konteynerler',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 14, type: 'def' },
      { label: 'ATK Spawn', x: 50, y: 86, type: 'atk' },
      { label: 'A Site', x: 75, y: 34, type: 'site' },
      { label: 'B Site', x: 25, y: 36, type: 'site' }
    ]
  },
  {
    id: 'breeze',
    name: 'BREEZE',
    icon: 'https://media.valorant-api.com/maps/2fb9a4fd-47b8-4e7d-a969-74b4046ebd53/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/2fb9a4fd-47b8-4e7d-a969-74b4046ebd53/splash.png',
    desc: 'Geniş açık alanları ve uzun menzilli nişancı düellolarıyla bilinen ada haritası.',
    sites: 'A & B Spike Alanı',
    hazard: 'Geniş Açılar & Baca (Chute)',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 14, type: 'def' },
      { label: 'ATK Spawn', x: 50, y: 86, type: 'atk' },
      { label: 'A Site', x: 75, y: 35, type: 'site' },
      { label: 'B Site', x: 25, y: 35, type: 'site' }
    ]
  },
  {
    id: 'pearl',
    name: 'PEARL',
    icon: 'https://media.valorant-api.com/maps/fd267378-4d1d-484f-ff52-77821ed10dc2/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/fd267378-4d1d-484f-ff52-77821ed10dc2/splash.png',
    desc: 'Denizaltı kubbesinde geçen, klasik 3 koridorlu Lizbon haritası.',
    sites: 'A & B Spike Alanı',
    hazard: 'Uzun B Ramp Hattı',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 14, type: 'def' },
      { label: 'ATK Spawn', x: 50, y: 86, type: 'atk' },
      { label: 'A Site', x: 75, y: 35, type: 'site' },
      { label: 'B Site', x: 25, y: 35, type: 'site' }
    ]
  },
  {
    id: 'fracture',
    name: 'FRACTURE',
    icon: 'https://media.valorant-api.com/maps/b529448b-4d60-346e-e89e-00a4c527a405/displayicon.png',
    splash: 'https://media.valorant-api.com/maps/b529448b-4d60-346e-e89e-00a4c527a405/splash.png',
    desc: 'H şeklinde ikiye bölünmüş tesis; saldıranlar savunmanın iki ucundan da kuşatma yapabilir.',
    sites: 'A & B Spike Alanı',
    hazard: 'Çift Yönlü Saldırı & Alt Zipline',
    callouts: [
      { label: 'DEF Spawn', x: 50, y: 50, type: 'def' },
      { label: 'ATK North', x: 50, y: 14, type: 'atk' },
      { label: 'ATK South', x: 50, y: 86, type: 'atk' },
      { label: 'A Site', x: 78, y: 48, type: 'site' },
      { label: 'B Site', x: 22, y: 48, type: 'site' }
    ]
  }
];

const COLORS = ['#ff4655', '#38bdf8', '#facc15', '#10b981', '#a855f7', '#ffffff'];

export default function ValorantMapsView({ onOpenLineups }) {
  const [selectedMapId, setSelectedMapId] = useState('ascent');
  const [tool, setTool] = useState('pen'); // pen | arrow | smoke | flash | spike
  const [color, setColor] = useState('#ff4655');
  const [showCallouts, setShowCallouts] = useState(true);
  const [rotated, setRotated] = useState(false);
  const [activeSmokePin, setActiveSmokePin] = useState(null);
  const [showSmokeGuide, setShowSmokeGuide] = useState(false);

  // Drawing items stored per mapId so switching maps remembers your strat!
  const [drawingsByMap, setDrawingsByMap] = useState({});
  const [activeStroke, setActiveStroke] = useState(null);
  const boardRef = useRef(null);

  const currentMap = ALL_MAPS.find((m) => m.id === selectedMapId) || ALL_MAPS[0];
  const items = drawingsByMap[selectedMapId] || [];

  const setMapItems = (updater) => {
    setDrawingsByMap((prev) => {
      const curr = prev[selectedMapId] || [];
      const next = typeof updater === 'function' ? updater(curr) : updater;
      return { ...prev, [selectedMapId]: next };
    });
  };

  const getCoords = (e) => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return { x: 50, y: 50 };
    let x = ((e.clientX - rect.left) / rect.width) * 100;
    let y = ((e.clientY - rect.top) / rect.height) * 100;
    if (rotated) {
      x = 100 - x;
      y = 100 - y;
    }
    return { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) };
  };

  const handlePointerDown = (e) => {
    const pt = getCoords(e);
    if (tool === 'smoke' || tool === 'flash' || tool === 'spike') {
      setMapItems((curr) => [...curr, { type: tool, x: pt.x, y: pt.y, color }]);
      if (tool === 'smoke') {
        const nearest = (currentMap.callouts || []).reduce(
          (best, c) => {
            const dist = Math.hypot(c.x - pt.x, c.y - pt.y);
            return dist < best.dist ? { label: c.label, dist } : best;
          },
          { label: currentMap.sites || 'Site', dist: Infinity }
        );
        setActiveSmokePin({ x: pt.x, y: pt.y, region: nearest.label });
        setShowSmokeGuide(true);
      }
      return;
    }
    if (tool === 'pen') {
      setActiveStroke({ type: 'pen', color, points: [pt] });
    } else if (tool === 'arrow') {
      setActiveStroke({ type: 'arrow', color, start: pt, end: pt });
    }
  };

  const handlePointerMove = (e) => {
    if (!activeStroke) return;
    const pt = getCoords(e);
    if (activeStroke.type === 'pen') {
      setActiveStroke((prev) => ({ ...prev, points: [...prev.points, pt] }));
    } else if (activeStroke.type === 'arrow') {
      setActiveStroke((prev) => ({ ...prev, end: pt }));
    }
  };

  const handlePointerUp = () => {
    if (!activeStroke) return;
    setMapItems((curr) => [...curr, activeStroke]);
    setActiveStroke(null);
  };

  const handleUndo = () => setMapItems((curr) => curr.slice(0, -1));
  const handleClear = () => setMapItems([]);

  const handleExportPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 900;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, 900, 900);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.save();
      if (rotated) {
        ctx.translate(900, 900);
        ctx.rotate(Math.PI);
      }
      ctx.drawImage(img, 0, 0, 900, 900);

      for (const item of items) {
        if (item.type === 'pen' && item.points?.length > 1) {
          ctx.strokeStyle = item.color;
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          item.points.forEach((p, idx) => {
            const px = (p.x / 100) * 900;
            const py = (p.y / 100) * 900;
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();
        } else if (item.type === 'arrow') {
          const x1 = (item.start.x / 100) * 900;
          const y1 = (item.start.y / 100) * 900;
          const x2 = (item.end.x / 100) * 900;
          const y2 = (item.end.y / 100) * 900;
          ctx.strokeStyle = item.color;
          ctx.fillStyle = item.color;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          const angle = Math.atan2(y2 - y1, x2 - x1);
          ctx.beginPath();
          ctx.moveTo(x2, y2);
          ctx.lineTo(x2 - 16 * Math.cos(angle - Math.PI / 6), y2 - 16 * Math.sin(angle - Math.PI / 6));
          ctx.lineTo(x2 - 16 * Math.cos(angle + Math.PI / 6), y2 - 16 * Math.sin(angle + Math.PI / 6));
          ctx.closePath();
          ctx.fill();
        } else if (item.type === 'smoke') {
          const cx = (item.x / 100) * 900;
          const cy = (item.y / 100) * 900;
          ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
          ctx.strokeStyle = item.color;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, cy, 34, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (item.type === 'flash' || item.type === 'spike') {
          const cx = (item.x / 100) * 900;
          const cy = (item.y / 100) * 900;
          ctx.fillStyle = item.type === 'flash' ? '#facc15' : '#ff4655';
          ctx.beginPath();
          ctx.arc(cx, cy, 12, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      ctx.fillStyle = '#ff4655';
      ctx.font = 'bold 26px Segoe UI';
      ctx.fillText(`WINGMAN.GG • ${currentMap.name} 2D TAKTİK PLANI`, 24, 42);

      const link = document.createElement('a');
      link.download = `WINGMAN-${currentMap.name}-Taktik.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = currentMap.icon;
  };

  const renderSvgItem = (item, idx) => {
    if (item.type === 'pen' && item.points?.length > 1) {
      const d = item.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
      return <path key={idx} d={d} fill="none" stroke={item.color} strokeWidth="0.6" strokeLinecap="round" strokeLinejoin="round" />;
    }
    if (item.type === 'arrow') {
      const dx = item.end.x - item.start.x;
      const dy = item.end.y - item.start.y;
      const angle = Math.atan2(dy, dx);
      const headLen = 2.2;
      const h1x = item.end.x - headLen * Math.cos(angle - Math.PI / 6);
      const h1y = item.end.y - headLen * Math.sin(angle - Math.PI / 6);
      const h2x = item.end.x - headLen * Math.cos(angle + Math.PI / 6);
      const h2y = item.end.y - headLen * Math.sin(angle + Math.PI / 6);
      return (
        <g key={idx}>
          <line x1={item.start.x} y1={item.start.y} x2={item.end.x} y2={item.end.y} stroke={item.color} strokeWidth="0.65" strokeLinecap="round" />
          <polygon points={`${item.end.x},${item.end.y} ${h1x},${h1y} ${h2x},${h2y}`} fill={item.color} />
        </g>
      );
    }
    if (item.type === 'smoke') {
      return (
        <g key={idx}>
          <circle cx={item.x} cy={item.y} r="4.2" fill="rgba(148,163,184,0.38)" stroke={item.color} strokeWidth="0.45" strokeDasharray="1 0.6" />
          <text x={item.x} y={item.y + 0.9} textAnchor="middle" fill="#ffffff" fontSize="2.2" fontWeight="bold">S</text>
        </g>
      );
    }
    if (item.type === 'flash') {
      return (
        <g key={idx}>
          <circle cx={item.x} cy={item.y} r="2.1" fill="#facc15" stroke="#000" strokeWidth="0.3" />
          <text x={item.x} y={item.y + 0.8} textAnchor="middle" fill="#000" fontSize="2" fontWeight="bold">⚡</text>
        </g>
      );
    }
    if (item.type === 'spike') {
      return (
        <g key={idx}>
          <circle cx={item.x} cy={item.y} r="2.4" fill="#ff4655" stroke="#fff" strokeWidth="0.35" />
          <text x={item.x} y={item.y + 0.8} textAnchor="middle" fill="#fff" fontSize="1.9" fontWeight="bold">B</text>
        </g>
      );
    }
    return null;
  };

  return (
    <div className="space-y-5 select-none font-sans max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-black text-white">2D Taktik Harita Tahtası</h2>
            <span className="text-[10px] px-2 py-0.5 rounded bg-val-red/20 text-val-red border border-val-red/30 font-bold">
              GERÇEK VALORANT MİNİMAP + ÇİZİM
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Resmi 2D harita üzerinde strateji oku çiz, Smoke / Flash / Spike yerleştir, PNG olarak indirip takımına at!
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportPng}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-val-red hover:bg-red-600 text-white text-xs font-black transition shadow-[0_0_15px_rgba(255,70,85,0.4)] cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Planı PNG İndir</span>
        </button>
      </div>

      {/* Horizontal Map Picker */}
      <div className="p-3 rounded-2xl bg-[#0a0e17] border border-white/10">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {ALL_MAPS.map((m) => {
            const isSelected = m.id === selectedMapId;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMapId(m.id)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl border text-xs font-black uppercase tracking-wider transition relative cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-val-red to-rose-700 text-white border-val-red shadow-[0_0_15px_rgba(255,70,85,0.4)]'
                    : 'bg-black/50 text-slate-400 hover:text-white border-white/5 hover:border-white/20'
                }`}
              >
                <span>{m.name}</span>
                {m.tag && (
                  <span className="absolute -top-1.5 -right-1 text-[8px] bg-red-600 text-white px-1.5 rounded-full font-bold">
                    {m.tag}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Map Info + Drawing Toolbar */}
        <div className="lg:col-span-4 space-y-4">
          {/* Interactive Tools Card */}
          <div className="p-4 rounded-2xl bg-[#0d121c] border border-white/10 space-y-4">
            <div className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Crosshair className="w-4 h-4 text-val-red" />
              <span>Taktik Çizim Araçları</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs font-bold">
              {[
                { id: 'pen', label: 'Kalem', icon: PenTool },
                { id: 'arrow', label: 'Rota Oku', icon: ArrowUpRight },
                { id: 'smoke', label: 'Smoke', icon: Circle },
                { id: 'flash', label: 'Flash', icon: Zap },
                { id: 'spike', label: 'Spike', icon: Flame }
              ].map((t) => {
                const Icon = t.icon;
                const active = tool === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTool(t.id);
                      if (t.id === 'smoke') setShowSmokeGuide(true);
                    }}
                    className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border transition cursor-pointer ${
                      active
                        ? 'bg-val-red/20 border-val-red text-white shadow-[0_0_12px_rgba(255,70,85,0.3)]'
                        : 'bg-black/40 border-white/5 text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[11px]">{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Colors */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase text-slate-400">Çizim Rengi</span>
              <div className="flex items-center gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-7 h-7 rounded-full border-2 transition cursor-pointer ${
                      color === c ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setShowCallouts(!showCallouts)}
                className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 transition cursor-pointer"
              >
                {showCallouts ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showCallouts ? 'İsim Gizle' : 'İsim Göster'}</span>
              </button>
              <button
                type="button"
                onClick={() => setRotated(!rotated)}
                className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 transition cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>{rotated ? 'Savunma Açısı' : '180° Çevir'}</span>
              </button>
              <button
                type="button"
                onClick={handleUndo}
                disabled={items.length === 0}
                className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 transition cursor-pointer disabled:opacity-40"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Geri Al</span>
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={items.length === 0}
                className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-val-red/15 hover:bg-val-red text-val-red hover:text-white transition cursor-pointer disabled:opacity-40"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Temizle</span>
              </button>
            </div>
          </div>

          {/* Map Bio Card */}
          <div className="rounded-2xl bg-[#0d121c] border border-white/10 overflow-hidden">
            <div
              className="h-28 bg-cover bg-center relative"
              style={{ backgroundImage: `url(${currentMap.splash})` }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d121c] via-[#0d121c]/40 to-transparent" />
              <div className="absolute bottom-2 left-4">
                <h3 className="text-3xl font-black text-white font-['Teko'] tracking-wider leading-none">
                  {currentMap.name}
                </h3>
              </div>
            </div>
            <div className="p-4 space-y-3 text-xs">
              <p className="text-slate-300 leading-relaxed">{currentMap.desc}</p>
              <div className="space-y-1.5 pt-2 border-t border-white/5">
                <div className="flex justify-between">
                  <span className="text-slate-400">Spike Alanı:</span>
                  <span className="font-bold text-amber-400">{currentMap.sites}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Harita Özelliği:</span>
                  <span className="font-bold text-val-red">{currentMap.hazard}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Official 2D Top-Down Valorant Minimap + Interactive SVG Canvas */}
        <div className="lg:col-span-8">
          <div className="rounded-3xl p-4 sm:p-5 bg-[#090d15] border border-white/10 shadow-2xl space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-val-red" />
                <span className="font-mono font-bold text-white uppercase tracking-wider">
                  {currentMap.name} // RESMİ 2D KUŞBAKIŞI TAKTİK PLANI
                </span>
              </div>
              <span className="text-[11px] text-emerald-400 font-bold">
                Harita üzerine tıkla / sürükle çiz
              </span>
            </div>

            <div
              ref={boardRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="relative w-full max-w-[640px] aspect-square mx-auto rounded-2xl bg-[#050810] border border-cyan-500/20 overflow-hidden cursor-crosshair touch-none shadow-inner"
            >
              {/* Subtle Radar Grid */}
              <div
                className="absolute inset-0 opacity-15 pointer-events-none"
                style={{
                  backgroundImage: 'radial-gradient(#38bdf8 1px, transparent 1px)',
                  backgroundSize: '24px 24px'
                }}
              />

              {/* Rotatable Official Map + Drawings Layer */}
              <div
                className="absolute inset-0 transition-transform duration-300"
                style={{ transform: rotated ? 'rotate(180deg)' : 'none' }}
              >
                <img
                  src={currentMap.icon}
                  alt={currentMap.name}
                  draggable={false}
                  className="w-full h-full object-contain select-none pointer-events-none opacity-95"
                />

                {/* SVG Tactical Drawing Layer */}
                <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none">
                  {items.map((item, idx) => renderSvgItem(item, idx))}
                  {activeStroke && renderSvgItem(activeStroke, 'active')}
                </svg>

                {/* Callout Badges */}
                {showCallouts &&
                  currentMap.callouts.map((c, i) => {
                    let badgeClass = 'bg-black/75 text-slate-200 border-white/20';
                    if (c.type === 'def') badgeClass = 'bg-emerald-950/90 text-emerald-300 border-emerald-500 font-black';
                    else if (c.type === 'atk') badgeClass = 'bg-rose-950/90 text-rose-300 border-rose-500 font-black';
                    else if (c.type === 'site') badgeClass = 'bg-amber-950/90 text-amber-300 border-amber-400 font-black';

                    return (
                      <div
                        key={i}
                        style={{
                          left: `${c.x}%`,
                          top: `${c.y}%`,
                          transform: rotated ? 'translate(-50%, -50%) rotate(180deg)' : 'translate(-50%, -50%)'
                        }}
                        className={`absolute px-2 py-0.5 rounded border text-[10px] font-bold pointer-events-none whitespace-nowrap shadow ${badgeClass}`}
                      >
                        {c.label}
                      </div>
                    );
                  })}
              </div>
            </div>
            {/* Visual Smoke Guide Card (Shown automatically when Smoke tool/pin is used) */}
            {(showSmokeGuide || tool === 'smoke') && (() => {
              const guides = SMOKE_GUIDES[selectedMapId] || SMOKE_GUIDES.ascent;
              const sortedGuides = activeSmokePin
                ? [...guides].sort(
                    (a, b) =>
                      Math.hypot((a.x ?? 50) - activeSmokePin.x, (a.y ?? 50) - activeSmokePin.y) -
                      Math.hypot((b.x ?? 50) - activeSmokePin.x, (b.y ?? 50) - activeSmokePin.y)
                  )
                : guides;

              return (
                <div className="mt-4 p-4 rounded-2xl bg-gradient-to-br from-[#0c1424] via-[#090f1b] to-[#0a101d] border border-cyan-500/35 space-y-3 animate-fade-in">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
                        <Target className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="text-xs font-black text-white flex items-center gap-2">
                          <span>💨 {currentMap.name} Görsel Smoke & Nişan Rehberi</span>
                          {activeSmokePin?.region && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                              Bölge: {activeSmokePin.region}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400">
                          %100 yasal eğitim rehberi: Durma noktası + crosshair hizalaması (oyuna müdahale etmez).
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {onOpenLineups && (
                        <button
                          type="button"
                          onClick={onOpenLineups}
                          className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-500/40 text-[11px] font-black flex items-center gap-1 transition cursor-pointer"
                        >
                          <span>Tüm Lineup Arşivi</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowSmokeGuide(false)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {sortedGuides.slice(0, 2).map((g, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-black/50 border border-white/10 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-black text-cyan-300">{g.site}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-slate-200 font-bold">
                            {g.agent}
                          </span>
                        </div>

                        {/* Visual Crosshair Alignment Reticle Preview */}
                        <div className="relative h-20 rounded-lg bg-gradient-to-b from-slate-800/70 to-slate-950/90 border border-white/10 overflow-hidden flex items-center justify-center">
                          <svg viewBox="0 0 200 70" className="w-full h-full">
                            <line x1="0" y1="54" x2="200" y2="54" stroke="rgba(148,163,184,0.25)" strokeWidth="1" />
                            <rect x="25" y="18" width="42" height="36" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.15)" />
                            <polygon points="130,54 162,14 190,54" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.15)" />
                            <circle cx="100" cy="24" r="10" fill="none" stroke="#22d3ee" strokeWidth="1" strokeDasharray="2 2" />
                            <line x1="88" y1="24" x2="96" y2="24" stroke="#22d3ee" strokeWidth="1.5" />
                            <line x1="104" y1="24" x2="112" y2="24" stroke="#22d3ee" strokeWidth="1.5" />
                            <line x1="100" y1="12" x2="100" y2="20" stroke="#22d3ee" strokeWidth="1.5" />
                            <line x1="100" y1="28" x2="100" y2="36" stroke="#22d3ee" strokeWidth="1.5" />
                            <circle cx="100" cy="24" r="2.2" fill="#facc15" />
                          </svg>
                          <span className="absolute top-1.5 left-2 text-[9px] font-mono font-bold text-cyan-300 bg-black/70 px-1.5 py-0.5 rounded">
                            {g.throwType}
                          </span>
                        </div>

                        <div className="space-y-1 text-[11px] leading-snug">
                          <div className="flex items-start gap-1.5 text-slate-300">
                            <MapPin className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                            <span><strong className="text-emerald-300">Dur:</strong> {g.stand}</span>
                          </div>
                          <div className="flex items-start gap-1.5 text-slate-300">
                            <Crosshair className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                            <span><strong className="text-amber-300">Nişan:</strong> {g.aim}</span>
                          </div>
                          <p className="text-[10px] text-slate-400 italic pt-0.5">💡 {g.tip}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
}
