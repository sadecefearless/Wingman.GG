// WINGMAN.GG Pro Lab Engine
// Powers: AI Caster & Roast, Playstyle DNA, Draft Co-Pilot, Balanced 5v5 League, Tilt Shield, and Achievements/XP

export const ACHIEVEMENTS_KEY = 'wingman_achievements_v1';
export const CUSTOM_LEAGUE_KEY = 'wingman_custom_5v5_league_v1';

// ============================================================================
// 1. AI ESPOR SPİKERİ & ROAST MODU (Temiz, Eğlenceli, 5v5 Uyumlu)
// ============================================================================
export function generateCasterCommentary({
  game = 'valorant',
  persona = 'roast',
  playerName = 'Oyuncu',
  kills = 14,
  deaths = 16,
  assists = 5,
  hs = 18,
  cs = 165,
  result = 'DEFEAT',
  agentOrChamp = 'Jett',
  variation = 0
}) {
  const isLol = game === 'lol';
  const kd = deaths > 0 ? +(kills / deaths).toFixed(2) : kills;
  const kda = deaths > 0 ? +((kills + assists) / deaths).toFixed(2) : kills + assists;
  const isWin = result === 'VICTORY';
  const gameLabel = isLol ? 'League of Legends' : 'VALORANT';
  const pick = (arr) => arr[Math.abs(Number(variation) || 0) % arr.length];

  if (persona === 'roast') {
    const lowPerf = isLol ? kda < 1.3 : kd < 0.75;
    const midPerf = isLol ? kda < 2.5 : kd < 1.15;

    if (lowPerf) {
      const hsLine =
        hs >= 30
          ? `Yüzde ${hs} headshot yakalamışsın ama rakibi bulana kadar round bitmiş kanka!`
          : `Yüzde ${hs} headshot ile mermiler hep duvarlara sanat eseri çizmiş.`;
      const csLine =
        cs >= 170
          ? `${cs} minyon kesip çiftçilik simülatörü oynamışsın ama takım savaşlarına hiç uğramamışsın!`
          : `${cs} minyonla koridorda minyonlar bile senden daha fazla baskı kurmuş.`;

      return {
        headline: isLol
          ? pick([
              `🔥 ${playerName}, ${agentOrChamp} İle Vadide Kaybolmuş!`,
              `💀 ${playerName} (${agentOrChamp}): Sihirdar Vadisi Turisti`,
              `🌶️ ${playerName}, Bu Skorla Kuleler Bile Ağladı!`
            ])
          : pick([
              `🔥 ${playerName}, ${agentOrChamp} İle Aim Tatilde!`,
              `💀 ${playerName} (${agentOrChamp}): Harita Gezisi Tamamlandı`,
              `🌶️ ${playerName}, Poligon Seni Çağırıyor!`
            ]),
        script: isLol
          ? pick([
              `${playerName}, ${kills}/${deaths}/${assists} skor nedir kanka? ${agentOrChamp} seçmişsin ama yetenek tuşlarını klavyeden sökmüş gibisin! ${csLine} Bir dahaki dereceliye girmeden Antrenman Modu şart!`,
              `Kanka ${playerName}, ${agentOrChamp} ile ${kills}/${deaths}/${assists} atıp bir de ciddi ciddi oynadım deme! ${csLine} Takım arkadaşların şu an sessizce yeni maç arıyor!`,
              `${playerName}, ${kills} kill'e karşılık ${deaths} ölüm... Rakip ormancı seni görünce bedava kredi kartı bulmuş gibi sevinmiş! Bir sonraki maçta kule altı sabırlı oyna kanka.`
            ])
          : pick([
              `${playerName}, ${kills}/${deaths}/${assists} skor nedir kanka? ${agentOrChamp} almışsın ama ilk düelloda hemen düşmüşsün! ${hsLine} Bir dahaki maça girmeden 10 dakika poligon şart!`,
              `Kanka ${playerName}, ${agentOrChamp} ile ${kills}/${deaths}/${assists} skoru görünce monitör bile kararmış! ${hsLine} Biraz nefes al, crosshair'i kafa hizasında tut!`,
              `${playerName}, ${kills} kill ${deaths} ölüm ile round başı erken veda etmişsin. ${hsLine} Takım arkadaşlarınla aynı anda çıkıp takas alırsan anında toparlarsın!`
            ]),
        tag: 'ROAST • SERT KOÇ'
      };
    }
    if (midPerf) {
      return {
        headline: pick([
          `🌶️ ${playerName}: Ne İleri Ne Geri, Tam "Orta Şeker"`,
          `⚖️ ${playerName} (${agentOrChamp}): İdare Eder Ama Yetmez!`,
          `👀 ${playerName}, Biraz Daha Cesaret Lazım!`
        ]),
        script: isLol
          ? pick([
              `${kills}/${deaths}/${assists} (${cs} CS) ile ${agentOrChamp} oynadın ${playerName}; ne maçı tek başına sırtladın ne de tamamen battın. ${isWin ? 'Maçı kazanmışsın ama ormancının sırtında hafif taşıma izi var gibi!' : 'Koridoru tuttum diyorsun ama Ejder savaşlarına geç kalmışsın kanka.'}`,
              `${playerName}, ${agentOrChamp} ile ${kills}/${deaths}/${assists} tam ortalama bir oyun. ${isWin ? 'LP geldi eyvallah ama bir dahaki maçta MVP’yi söküp al!' : 'Kötü değil ama oyunu kıracak o kritik hamleyi yapmamışsın.'}`
            ])
          : pick([
              `${kills}/${deaths}/${assists} (%${hs} HS) ile ${agentOrChamp} oynadın ${playerName}; ne taşıdın ne de tamamen düştün. ${isWin ? 'Zafer gelmiş ama sırtında hafif taşıma izi var, itiraf et!' : 'Kaybettiğiniz maçta görevimi yaptım diyorsun ama clutch roundları kaçmış.'}`,
              `${playerName}, ${agentOrChamp} ile ${kills}/${deaths}/${assists} fena değil ama sunucuyu titretmek için bir tık daha agresif olman lazım!`
            ]),
        tag: 'ROAST • ORTA DOZ'
      };
    }
    return {
      headline: pick([
        `😤 ${playerName} Şov Yapmış Ama Hâlâ Eksik Var`,
        `🔥 ${playerName} (${agentOrChamp}): Bugün Bilek Isınmış!`,
        `⚡ ${playerName}, Bu Performansı 3 Maç Üst Üste Görelim!`
      ]),
      script: isLol
        ? `Tamam tamam, ${kills}/${deaths}/${assists} (${kda} KDA, ${cs} CS) ile ${agentOrChamp} üzerinden bayağı ter döktün ${playerName}. ${
            isWin
              ? 'Güzel zafer ama hemen Challenger havasına girme, bunu 3 maç üst üste yap da görelim!'
              : 'Bu kadar kill alıp kaybettiysen ya Baron zamanlamasında geç kaldın ya da geç oyunda yalnız yakalandın!'
          }`
        : `Tamam tamam, ${kills}/${deaths}/${assists} (${kd} K/D, %${hs} HS) ile ${agentOrChamp} üzerinden bayağı ter döktün ${playerName}. ${
            isWin
              ? 'Güzel zafer ama hemen Radiant havasına girme, bu performansı 3 maç üst üste yap da görelim!'
              : 'Bu kadar kill alıp kaybettiysen ya clutch anlarında elin titredi ya da takımla iletişimi kestin!'
          }`,
      tag: 'ROAST • SAYGILI SATAŞMA'
    };
  }

  if (persona === 'caster') {
    const bigPerf = isLol ? kda >= 3.2 && isWin : kd >= 1.3 && isWin;
    if (bigPerf) {
      return {
        headline: isLol
          ? `🏆 SİHİRDAR VADİSİ AYAKTA! ${playerName} MAÇI TEK BAŞINA ÇÖZDÜ!`
          : `🏆 LAN ARENASI AYAKTA! ${playerName} SUNUCUYU KAPATTI!`,
        script: isLol
          ? `İNANILMAZ BİR PERFORMANS! ${playerName}, ${gameLabel} sahnesinde ${agentOrChamp} ile ${kills}/${deaths}/${assists} (${cs} CS) skoruyla rakip takıma nefes aldırmadı! Takım savaşlarında kusursuz pozisyon alıp MVP ödülünü söktü aldı!`
          : `İNANILMAZ BİR PERFORMANS! ${playerName}, ${gameLabel} sahnesinde ${agentOrChamp} ile tam ${kills} skor, ${kd} K/D ve %${hs} headshot yakaladı! İşte gerçek bir MVP performansı!`,
        tag: 'ESPOR SPİKERİ • HYPE'
      };
    }
    return {
      headline: `🎙️ ${playerName} Sahada Mücadeleyi Bırakmadı!`,
      script: `${gameLabel} arenasında nefes kesen bir karşılaşma! ${playerName}, ${agentOrChamp} ile ${kills} kill, ${assists} asist${isLol ? ` ve ${cs} minyon` : ` (%${hs} HS)`} üreterek takımını oyunda tutmaya çalıştı. ${
        isWin
          ? 'Kritik anlardaki soğukkanlı kararlar galibiyeti getirdi!'
          : 'Skor tabelası bugün istediği gibi bitmese de bu tecrübe bir sonraki galibiyetin yakıtı olacak!'
      }`,
      tag: 'ESPOR SPİKERİ • CANLI ANLATIM'
    };
  }

  if (persona === 'coach') {
    return {
      headline: `📢 BOOTCAMP DİSİPLİNİ — ${playerName} (${agentOrChamp})`,
      script: isLol
        ? `Dinle beni ${playerName}! ${kills}/${deaths}/${assists} (${cs} CS) skoru kaydettin. ${
            isWin
              ? 'Kazandın diye gevşemek yok! Minyon kaçırmayı azaltıp objektiflerden 45 saniye önce totem kuracaksın!'
              : 'Bahane yok! Haritaya bakmadan ittiğin her koridor rakip ormancıya bedava altın demek. Görüş kontrolünü %100 yap!'
          }`
        : `Dinle beni ${playerName}! ${kills}/${deaths}/${assists} (${kd} K/D, %${hs} HS) skoru kaydettin. ${
            isWin
              ? 'Kazandın diye gevşemek yok! Bir sonraki maçta ilk 30 saniyede bedava ölüm vermeyeceksin, ekonomi disiplini %100 olacak!'
              : 'Bu mağlubiyeti bahane üretmeden analiz ediyoruz! Kuru peek yok, takım arkadaşınla aynı anda çık, crossfire kur ve bir sonraki maçı söküp al!'
          }`,
      tag: 'YILLIK PRO • SERT ESPOR KOÇU'
    };
  }

  if (persona === 'streamer') {
    return {
      headline: `🌙 Gece Yayını Sohbeti — ${playerName} (${agentOrChamp})`,
      script: `Chat baksanıza, ${playerName} ${agentOrChamp} ile ${kills}/${deaths}/${assists}${isLol ? ` (${cs} CS)` : ` (%${hs} HS)`} atmış! ${
        isWin
          ? 'Oha temiz galibiyet gelmiş kanka, kahveni tazele bir el daha akar bu mental ile!'
          : 'Olsun be kanka, gece lobisi böyle oluyor bazen. Takma kafana, müziği aç bir sonraki maçta intikamı alırsın!'
      }`,
      tag: 'YILLIK PRO • CHİLL GECE YAYINCISI'
    };
  }

  if (persona === 'sensei') {
    return {
      headline: `🧘 Sakin Sensei Yorumu — ${playerName}`,
      script: isLol
        ? `Sabırsız sihirdar kule altında düşer ${playerName}. ${agentOrChamp} ile ${kills}/${deaths}/${assists} oynadığın bu maç sana şunu öğretti: ${
            deaths > kills
              ? 'Öfke yerine dalga yönetimini seç; rakibin hata yapmasını bekle, o zaman her takas senin olur.'
              : 'Dengeli ve dingin bir oyun sergiledin. Harita farkındalığını korursan LP kendiliğinden akar.'
          }`
        : `Acele eden nişancı hedefi kaçırır ${playerName}. ${agentOrChamp} ile ${kills}/${deaths}/${assists} oynadığın bu maç sana şunu öğretti: ${
            deaths > kills
              ? 'Öfke yerine sabrı seç; rakibin hata yapmasını bekle, o zaman her düello senin olur.'
              : 'Dengeli ve dingin bir oyun sergiledin. Zihnini berrak tutarsan rank kendiliğinden yükselir.'
          }`,
      tag: 'YILLIK PRO • SAKİN SENSEİ'
    };
  }

  // Pro Analyst
  return {
    headline: `🧠 Pro Analist Raporu — ${playerName} (${agentOrChamp})`,
    script: isLol
      ? `League of Legends maç özeti: ${kills}/${deaths}/${assists} (${kda} KDA • ${cs} CS). ${
          deaths > kills
            ? 'Ölüm sayın yüksek; koridor aşamasında ormancı takibini güçlendirip görüşsüz ileri çıkmaktan kaçınmalısın.'
            : 'Pozitif KDA ile güçlü bir etki bıraktın; avantajını Ejder/Baron objektiflerine dönüştürmeye odaklan.'
        } Dakika başı minyon hedefini 7.5+ üzerinde tutmak altın farkını açar.`
      : `VALORANT maç özeti: ${kills}/${deaths}/${assists} (${kd} K/D • %${hs} HS). ${
          deaths > kills
            ? 'Ölüm sayın kill sayından yüksek; ilk düellolarda yalnız yakalanma oranını düşürüp takas (trade) mesafesinde kalmalısın.'
            : 'Pozitif K/D ile istikrarlı bir etki bıraktın; bir sonraki aşama kritik round anlarında hayatta kalma oranını artırmak.'
        } ${
          hs >= 25
            ? `Headshot oranın (%${hs}) çok iyi — pozisyon alma ve zamanlamaya odaklan.`
            : `Headshot oranın %${hs} — %25 üzeri için crosshair placement yüksekliğini kafa hizasında sabitle.`
        }`,
    tag: 'PRO ANALİST • TAKTİK'
  };
}

// ============================================================================
// 2. HANGİ PRO GİBİ OYNUYORSUN? (PLAYSTYLE DNA)
// ============================================================================
export const PRO_PLAYERS = {
  valorant: [
    {
      id: 'cned',
      name: 'cNed',
      team: 'FUT Esports',
      role: 'Keskin Nişancı / Düellocu',
      archetype: 'Patlayıcı Operator & İlk Kan Avcısı',
      kd: 1.24,
      hs: 24,
      aggression: 88,
      crosshair: '0;P;c;5;o;1;d;1;z;3;f;0;0t;1;0l;2;0o;2;0a;1;0f;0;1b;0',
      agents: ['Jett', 'Chamber', 'Raze'],
      tip: 'Erken açı alıp ilk kanı bulduktan sonra pozisyon değiştirerek rakibin takas almasını engelle.'
    },
    {
      id: 'alfajer',
      name: 'Alfajer',
      team: 'FNATIC',
      role: 'Agresif Sentinel',
      archetype: 'Yüksek HS% & Clutch Makinesi',
      kd: 1.28,
      hs: 31,
      aggression: 76,
      crosshair: '0;s;1;P;c;5;o;1;d;1;z;3;0b;0;1b;0',
      agents: ['Killjoy', 'Cypher', 'Iso'],
      tip: 'Site savunmasında panik yapma; ilk kill sonrası crossfire kurarak clutch roundları kopar.'
    },
    {
      id: 'tenz',
      name: 'TenZ',
      team: 'Sentinels',
      role: 'Esnek / Controller & Düellocu',
      archetype: 'Hızlı Refleks & Saf Mekanik',
      kd: 1.18,
      hs: 28,
      aggression: 82,
      crosshair: '0;s;1;P;c;5;h;0;m;1;0l;4;0o;2;0a;1;0f;0;1b;0',
      agents: ['Omen', 'Jett', 'Clove'],
      tip: 'Reflekslerine güven ama kuru peek yerine kendi smoke veya flash kurulumunla avantaj yarat.'
    },
    {
      id: 'aspas',
      name: 'aspas',
      team: 'MIBR / Leviatán',
      role: 'Ana Düellocu',
      archetype: 'Disiplinli Entry & Hayatta Kalma',
      kd: 1.35,
      hs: 26,
      aggression: 85,
      crosshair: '0;P;c;5;o;1;d;1;z;3;f;0;0b;0;1b;0',
      agents: ['Jett', 'Raze', 'Neon'],
      tip: 'Sadece entry atmak değil, ilk kill sonrası hayatta kalıp round sonuna kadar tehdit oluşturmak fark yaratır.'
    },
    {
      id: 'wo0t',
      name: 'Wo0t',
      team: 'Team Heretics',
      role: 'Flex / Initiator',
      archetype: 'Takım Odaklı Agresif Oyun Kurucu',
      kd: 1.16,
      hs: 29,
      aggression: 74,
      crosshair: '0;P;c;1;o;1;d;1;0l;0;0o;2;0a;1;0f;0;1b;0',
      agents: ['Gekko', 'Kayo', 'Iso'],
      tip: 'Yeteneklerini takım arkadaşlarınla zamanla; asist ve takas sayısıyla maçı domine et.'
    }
  ],
  lol: [
    {
      id: 'faker',
      name: 'Faker',
      team: 'T1',
      role: 'Orta Koridor (Mid)',
      archetype: 'Oyun Kurucu & Makro Dehası',
      kd: 3.8,
      cs: 8.6,
      aggression: 78,
      pool: ['Azir', 'Orianna', 'Ahri', 'Sylas'],
      tip: 'Koridoru itip harita baskısı kur; takım savaşlarında kritik anlarda oyun başlatıcı ol.'
    },
    {
      id: 'caps',
      name: 'Caps',
      team: 'G2 Esports',
      role: 'Orta Koridor (Mid)',
      archetype: 'Agresif Roamer & Tempo Belirleyici',
      kd: 3.4,
      cs: 8.2,
      aggression: 90,
      pool: ['LeBlanc', 'Sylas', 'Ahri', 'Akali'],
      tip: 'Rakip koridoru şaşırtan erken roam’larla yan koridorları öne geçir ve tempoyu yükselt.'
    },
    {
      id: 'chovy',
      name: 'Chovy',
      team: 'Gen.G',
      role: 'Orta Koridor (Mid)',
      archetype: 'Kusursuz Minyon & Koridor Hakimiyeti',
      kd: 4.5,
      cs: 9.8,
      aggression: 70,
      pool: ['Azir', 'Corki', 'Yone', 'Smolder'],
      tip: 'Dalga yönetimini kusursuz tutarak her dakika altın farkı aç ve geç oyunda durdurulamaz ol.'
    },
    {
      id: 'gumayusi',
      name: 'Gumayusi',
      team: 'T1',
      role: 'Alt Koridor (ADC)',
      archetype: 'Korkusuz Pozisyon & Hasar Makinesi',
      kd: 4.1,
      cs: 9.2,
      aggression: 84,
      pool: ['Jinx', 'Caitlyn', 'Lucian', 'Varus'],
      tip: 'Koridorda agresif takaslarla öncelik al ve takım savaşlarında maksimum menzilden kesintisiz hasar çıkar.'
    },
    {
      id: 'keria',
      name: 'Keria',
      team: 'T1',
      role: 'Destek (Support)',
      archetype: 'Yaratıcı Playmaker & Harita Kontrolü',
      kd: 3.2,
      cs: 1.8,
      aggression: 86,
      pool: ['Thresh', 'Bard', 'Nautilus', 'Renata'],
      tip: 'Objektiflerden 45 saniye önce görüş kurarak rakibi tuzağa çek ve maçın kaderini belirle.'
    }
  ]
};

export function matchProDNA({ game = 'valorant', kd = 1.15, hsOrCs = 24, aggression = 75 }) {
  const list = PRO_PLAYERS[game] || PRO_PLAYERS.valorant;
  const scored = list.map((pro) => {
    const kdDiff = Math.abs(pro.kd - kd) / (game === 'lol' ? 2.5 : 0.6);
    const secondMetric = game === 'lol' ? pro.cs : pro.hs;
    const secondDiff = Math.abs(secondMetric - hsOrCs) / (game === 'lol' ? 5 : 18);
    const aggDiff = Math.abs(pro.aggression - aggression) / 45;
    const rawScore = 100 - (kdDiff * 30 + secondDiff * 28 + aggDiff * 24);
    const matchPct = Math.max(58, Math.min(97, Math.round(rawScore)));
    return { ...pro, matchPct };
  });
  return scored.sort((a, b) => b.matchPct - a.matchPct);
}

// ============================================================================
// 3. CANLI PICK / KOMPOZİSYON SİHİRBAZI (DRAFT CO-PILOT)
// ============================================================================
export const VAL_AGENTS = [
  { name: 'Jett', role: 'Duelist', maps: ['Ascent', 'Haven', 'Abyss', 'Icebox'] },
  { name: 'Raze', role: 'Duelist', maps: ['Bind', 'Split', 'Lotus', 'Sunset'] },
  { name: 'Reyna', role: 'Duelist', maps: ['Ascent', 'Sunset', 'Bind', 'Haven'] },
  { name: 'Omen', role: 'Controller', maps: ['Ascent', 'Haven', 'Lotus', 'Split', 'Sunset'] },
  { name: 'Clove', role: 'Controller', maps: ['Ascent', 'Bind', 'Sunset', 'Haven'] },
  { name: 'Viper', role: 'Controller', maps: ['Icebox', 'Breeze', 'Bind', 'Lotus'] },
  { name: 'Brimstone', role: 'Controller', maps: ['Bind', 'Fracture'] },
  { name: 'Sova', role: 'Initiator', maps: ['Ascent', 'Haven', 'Icebox', 'Abyss'] },
  { name: 'Gekko', role: 'Initiator', maps: ['Sunset', 'Bind', 'Lotus', 'Icebox'] },
  { name: 'Fade', role: 'Initiator', maps: ['Lotus', 'Sunset', 'Bind', 'Split'] },
  { name: 'Skye', role: 'Initiator', maps: ['Bind', 'Split', 'Haven'] },
  { name: 'Cypher', role: 'Sentinel', maps: ['Sunset', 'Split', 'Bind', 'Abyss', 'Haven'] },
  { name: 'Killjoy', role: 'Sentinel', maps: ['Ascent', 'Icebox', 'Lotus', 'Haven'] },
  { name: 'Sage', role: 'Sentinel', maps: ['Split', 'Icebox', 'Bind'] }
];

export const LOL_DRAFT_POOL = [
  { name: 'Ahri', lane: 'Mid', damage: 'AP', engage: true, wr: 52.4, tip: 'Yüksek hareketlilik ve R ile güvenli pick potansiyeli.' },
  { name: 'Syndra', lane: 'Mid', damage: 'AP', engage: false, wr: 51.8, tip: 'Tek hedef patlama hasarı ve uzaktan sersemletme kontrolü.' },
  { name: 'Yone', lane: 'Mid', damage: 'AD', engage: true, wr: 50.9, tip: 'Takımda AP fazlaysa güçlü AD taşıyıcı ve takım savaşı ultisi.' },
  { name: 'Lee Sin', lane: 'Jungle', damage: 'AD', engage: true, wr: 50.6, tip: 'Erken oyun baskısı ve ejder/alamet kontrolü.' },
  { name: 'Viego', lane: 'Jungle', damage: 'AD', engage: false, wr: 51.9, tip: 'Takım savaşlarında sıfırlama (reset) ile tek başına taşıma gücü.' },
  { name: 'Amumu', lane: 'Jungle', damage: 'AP', engage: true, wr: 53.1, tip: 'Takımda tank ve alan etkili CC eksikse en güvenilir seçim.' },
  { name: 'Darius', lane: 'Top', damage: 'AD', engage: false, wr: 51.7, tip: 'Yakın dövüşçü rakiplere karşı koridor dominasyonu.' },
  { name: 'Ornn', lane: 'Top', damage: 'AP', engage: true, wr: 52.2, tip: 'Ön safta tank + geç oyunda takım arkadaşlarına eşya yükseltmesi.' },
  { name: 'Jinx', lane: 'ADC', damage: 'AD', engage: false, wr: 52.8, tip: 'Ön safta tank varsa geç oyunda rakipsiz alan hasarı.' },
  { name: 'KaiSa', lane: 'ADC', damage: 'AP', engage: false, wr: 51.4, tip: 'Hem AD hem AP esnekliği ve suikastçılara karşı R kalkanı.' },
  { name: 'Thresh', lane: 'Support', damage: 'AP', engage: true, wr: 51.6, tip: 'Fener ile takım kurtarma + Q ile agresif oyun başlatma.' },
  { name: 'Lulu', lane: 'Support', damage: 'AP', engage: false, wr: 52.5, tip: 'Hyper-carry ADC’yi suikastçılardan koruyan en iyi destek.' }
];

export function recommendValorantDraft(mapName = 'Ascent', allyAgents = []) {
  const taken = new Set(allyAgents);
  const roleCount = { Duelist: 0, Controller: 0, Initiator: 0, Sentinel: 0 };
  allyAgents.forEach((a) => {
    const found = VAL_AGENTS.find((x) => x.name === a);
    if (found) roleCount[found.role]++;
  });

  const missingRoles = Object.entries(roleCount)
    .filter(([, count]) => count === 0)
    .map(([role]) => role);

  const candidates = VAL_AGENTS.filter((a) => !taken.has(a.name)).map((agent) => {
    let score = 50;
    const reasons = [];
    if (missingRoles.includes(agent.role)) {
      score += 28;
      reasons.push(`Takımda ${agent.role} eksik — kritik rol boşluğunu kapatıyor.`);
    }
    if (agent.maps.includes(mapName)) {
      score += 18;
      reasons.push(`${mapName} haritasında meta S-Tier.`);
    }
    if (agent.role === 'Controller' && roleCount.Controller === 0) {
      score += 10;
      reasons.push('Smoke olmadan site girmek çok zor, yüksek kazanma etkisi.');
    }
    if (reasons.length === 0) {
      reasons.push(`${mapName} üzerinde dengeli takım sinerjisi sağlar.`);
    }
    const winProb = Math.min(64, Math.max(49, Math.round(48 + score * 0.14)));
    return { ...agent, score, winProb, reason: reasons.join(' ') };
  });

  return candidates.sort((a, b) => b.score - a.score).slice(0, 3);
}

export function recommendLolDraft(lane = 'Mid', needAp = true, needEngage = true) {
  const candidates = LOL_DRAFT_POOL.filter((c) => c.lane === lane).map((c) => {
    let score = c.wr;
    const reasons = [c.tip];
    if (needAp && c.damage === 'AP') {
      score += 4;
      reasons.unshift('Takımın AP hasar dengesini tamamlar.');
    }
    if (needEngage && c.engage) {
      score += 3.5;
      reasons.unshift('Takım savaşı başlatma (engage) eksiğini çözer.');
    }
    return { ...c, score: +score.toFixed(1), reason: reasons.join(' ') };
  });
  return candidates.sort((a, b) => b.score - a.score).slice(0, 3);
}

// ============================================================================
// 4. ARKADAŞ GRUBU 10 KİŞİLİK DENGELİ 5v5 & ÖZEL LİG KURUCU
// ============================================================================
export const RANK_ELO_MAP = {
  Demir: 400,
  Bronz: 700,
  Gümüş: 1000,
  Altın: 1300,
  Platin: 1600,
  Elmas: 1950,
  Yücelik: 2250,
  Ölümsüzlük: 2550,
  Radiant: 2900
};

export function balanceTenPlayers(players) {
  const list = players.slice(0, 10).map((p, idx) => ({
    ...p,
    id: p.id || `p-${idx}`,
    elo: (RANK_ELO_MAP[p.rank] || 1300) + Math.round(((Number(p.kd) || 1.0) - 1.0) * 180)
  }));
  if (list.length < 10) return null;

  const totalElo = list.reduce((s, p) => s + p.elo, 0);
  let bestDiff = Infinity;
  let bestTeamA = [];

  // Exact combinatorial search over C(10,5)/2 = 126 unique team splits (fixing player 0 in Team A)
  const choose = (start, picked) => {
    if (picked.length === 5) {
      const sumA = picked.reduce((s, p) => s + p.elo, 0);
      const sumB = totalElo - sumA;
      const diff = Math.abs(sumA - sumB);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestTeamA = [...picked];
      }
      return;
    }
    for (let i = start; i < list.length; i++) {
      picked.push(list[i]);
      choose(i + 1, picked);
      picked.pop();
    }
  };
  choose(1, [list[0]]);

  const teamAIds = new Set(bestTeamA.map((p) => p.id));
  const teamB = list.filter((p) => !teamAIds.has(p.id));
  const avgA = Math.round(bestTeamA.reduce((s, p) => s + p.elo, 0) / 5);
  const avgB = Math.round(teamB.reduce((s, p) => s + p.elo, 0) / 5);
  const fairnessPct = Math.max(70, Math.min(99, Math.round(100 - (Math.abs(avgA - avgB) / 25))));

  return { teamA: bestTeamA, teamB, avgA, avgB, eloDiff: Math.abs(avgA - avgB), fairnessPct };
}

export function loadCustomLeague() {
  try {
    const raw = JSON.parse(localStorage.getItem(CUSTOM_LEAGUE_KEY) || '{}');
    return Array.isArray(raw.standings) ? raw : { standings: [], matchesPlayed: 0 };
  } catch {
    return { standings: [], matchesPlayed: 0 };
  }
}

export function recordCustomMatchResult(teamA, teamB, winnerSide, mvpName = '') {
  const league = loadCustomLeague();
  const map = {};
  for (const row of league.standings) {
    map[row.name] = { ...row };
  }
  const winners = winnerSide === 'A' ? teamA : teamB;
  const losers = winnerSide === 'A' ? teamB : teamA;

  const ensure = (p) => {
    if (!map[p.name]) {
      map[p.name] = { name: p.name, rank: p.rank, wins: 0, losses: 0, mvps: 0, points: 0 };
    }
    map[p.name].rank = p.rank;
    return map[p.name];
  };

  winners.forEach((p) => {
    const r = ensure(p);
    r.wins += 1;
    r.points += 25;
    if (mvpName && p.name === mvpName) {
      r.mvps += 1;
      r.points += 10;
    }
  });
  losers.forEach((p) => {
    const r = ensure(p);
    r.losses += 1;
    r.points = Math.max(0, r.points - 10);
  });

  const standings = Object.values(map).sort((a, b) => b.points - a.points || b.wins - a.wins);
  const next = { standings, matchesPlayed: (league.matchesPlayed || 0) + 1 };
  try {
    localStorage.setItem(CUSTOM_LEAGUE_KEY, JSON.stringify(next));
  } catch (_) {}
  return next;
}

// ============================================================================
// 5. TİLT DEDEKTÖRÜ & MENTAL KALKAN
// ============================================================================
export function analyzeTiltRisk(recentOutcomes = ['W', 'L', 'L', 'W', 'L'], avgDeaths = 15, avgKills = 13) {
  let score = 15;
  let lossStreak = 0;
  for (const r of recentOutcomes) {
    if (r === 'L') lossStreak++;
    else break;
  }
  const totalLosses = recentOutcomes.filter((r) => r === 'L').length;
  score += lossStreak * 20;
  score += totalLosses * 6;
  if (avgDeaths > avgKills + 3) score += 16;
  if (avgDeaths >= 18) score += 10;

  const risk = Math.max(5, Math.min(98, Math.round(score)));
  if (risk < 35) {
    return {
      risk,
      level: 'LOW',
      label: '🟢 ZONE’DASIN (Sıcak Seri)',
      color: '#22C55E',
      advice: 'Mentalin çok sağlam ve momentum sende! Main ajanınla/şampiyonunla rank kasmaya devam edebilirsin.',
      action: 'Sıradaki maça gir — özgüvenin yüksek!'
    };
  }
  if (risk < 68) {
    return {
      risk,
      level: 'MEDIUM',
      label: '🟡 DİKKAT (Yorgunluk Sinyali)',
      color: '#E5A93C',
      advice: 'Son maçlarda dalgalanma var. Agresif düellolar yerine daha kontrollü bir role geçip 5 dakika su molası vermen kazanma oranını yükseltir.',
      action: '5 dakikalık mini mola başlat veya güvenli main seç.'
    };
  }
  return {
    risk,
    level: 'HIGH',
    label: '🔴 TİLT ALARMI! (Mental Kalkan Aktif)',
    color: '#EF4444',
    advice: `${lossStreak >= 2 ? `${lossStreak} maç üst üste kayıp var ve` : 'Son maçlarda'} ölüm oranın yükselmiş. Şu an rank girersen refleks yerine sinirle oynarsın — 10 dakika mola ver!`,
    action: '10 Dakikalık Mental Mola Sayacını Başlat'
  };
}

// ============================================================================
// 6. OYUNCU BAŞARIM & SEVİYE SİSTEMİ (GAMIFICATION)
// ============================================================================
export const ACHIEVEMENT_CATALOG = [
  { id: 'first_blood', icon: '🎯', title: 'İlk Kan', desc: 'Wingman.GG Pro Lab’e ilk kez giriş yap.', xp: 100 },
  { id: 'roast_survivor', icon: '🔥', title: 'Roast Gazisi', desc: 'AI Espor Spikeri & Roast Modu’nda ilk yorumunu al.', xp: 150 },
  { id: 'pro_dna_match', icon: '🧬', title: 'Pro DNA Keşfi', desc: 'Hangi Pro Gibi Oynuyorsun analizini tamamla.', xp: 150 },
  { id: 'draft_master', icon: '🤖', title: 'Draft Stratejisti', desc: 'Canlı Pick / Kompozisyon Sihirbazı’ndan öneri al.', xp: 150 },
  { id: 'custom_captain', icon: '⚔️', title: '5v5 Kaptan', desc: '10 kişilik dengeli 5v5 özel maç takımı kur.', xp: 200 },
  { id: 'tilt_shield', icon: '🛡️', title: 'Mental Çelik', desc: 'Tilt Dedektörü analizini çalıştır veya mola sayacı başlat.', xp: 150 },
  { id: 'terminator_30', icon: '💀', title: 'Terminatör (30+ Kill)', desc: 'Tek maçta 30 veya üzeri kill rekoru kaydet.', xp: 300 },
  { id: 'ghost_0_deaths', icon: '👻', title: 'Hayalet (0 Ölüm)', desc: 'Bir maçı hiç ölmeden tamamla.', xp: 350 },
  { id: 'hs_machine', icon: '⚡', title: 'Headshot Makinesi', desc: 'Valorant’ta %30+ headshot oranına ulaş.', xp: 250 },
  { id: 'vip_club', icon: '👑', title: 'VIP Kulüp Üyesi', desc: 'Aylık VIP veya Yıllık Pro üyeliğini aktif et.', xp: 400 }
];

export function loadAchievementsState() {
  try {
    const raw = JSON.parse(localStorage.getItem(ACHIEVEMENTS_KEY) || '{}');
    const unlockedIds = Array.isArray(raw.unlockedIds) ? raw.unlockedIds : ['first_blood'];
    return { unlockedIds };
  } catch {
    return { unlockedIds: ['first_blood'] };
  }
}

export function unlockAchievement(achievementId) {
  const state = loadAchievementsState();
  if (state.unlockedIds.includes(achievementId)) return { state, newlyUnlocked: null };
  const found = ACHIEVEMENT_CATALOG.find((a) => a.id === achievementId);
  if (!found) return { state, newlyUnlocked: null };
  const next = { unlockedIds: [...state.unlockedIds, achievementId] };
  try {
    localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(next));
  } catch (_) {}
  return { state: next, newlyUnlocked: found };
}

export function calculateLevelFromXp(unlockedIds = []) {
  const totalXp = unlockedIds.reduce((sum, id) => {
    const a = ACHIEVEMENT_CATALOG.find((x) => x.id === id);
    return sum + (a ? a.xp : 0);
  }, 0);
  const xpPerLevel = 250;
  const level = Math.floor(totalXp / xpPerLevel) + 1;
  const currentLevelXp = totalXp % xpPerLevel;
  const progressPct = Math.round((currentLevelXp / xpPerLevel) * 100);
  return { totalXp, level, currentLevelXp, xpPerLevel, progressPct };
}

// ============================================================================
// 7. YILLIK PRO YARDIMCILARI: ÇOKLU HESAP, HEDİYE BİLETİ & HD ESPOR KARTI PNG
// ============================================================================
export const SAVED_ACCOUNTS_KEY = 'wingman_saved_accounts_v1';
export const ANNUAL_GIFT_KEY = 'wingman_annual_gift_code_v1';

export function isAnnualProLicense(license) {
  if (!license?.isPro) return false;
  const t = String(license.tier || '').toLowerCase();
  return (
    t.includes('yıllık') ||
    t.includes('yillik') ||
    t.includes('annual') ||
    t.includes('pro') ||
    t.includes('ömür') ||
    t.includes('lifetime')
  );
}

export function getAccountSlotLimit(license) {
  if (isAnnualProLicense(license)) return Infinity;
  if (license?.isPro) return 2;
  return 1;
}

export function loadSavedAccounts() {
  try {
    const arr = JSON.parse(localStorage.getItem(SAVED_ACCOUNTS_KEY) || '[]');
    if (Array.isArray(arr) && arr.length > 0) return arr;
  } catch (_) {}
  return [
    { id: 'acc-1', riotId: 'Wingman#TR1', game: 'valorant', rank: 'Elmas 2', kd: '1.24', wr: '56%' }
  ];
}

export function saveSavedAccounts(list) {
  try {
    localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(list));
  } catch (_) {}
}

export function getAnnualGiftCode() {
  try {
    let code = localStorage.getItem(ANNUAL_GIFT_KEY);
    if (!code) {
      const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
      code = `WGM-GIFT7-${rand}`;
      localStorage.setItem(ANNUAL_GIFT_KEY, code);
    }
    return code;
  } catch {
    return 'WGM-GIFT7-PRO2026';
  }
}

export const ESPORTS_CARD_THEMES = [
  {
    id: 'crimson',
    name: 'Wingman Kızılı (Standart)',
    tier: 'free',
    bg1: '#14090d',
    bg2: '#090b0e',
    accent: '#E63946',
    secondary: '#F04D59',
    watermark: true
  },
  {
    id: 'challenger_gold',
    name: 'Challenger Altın (Filigransız HD)',
    tier: 'annual',
    bg1: '#1b1407',
    bg2: '#090b0e',
    accent: '#E5A93C',
    secondary: '#FDE047',
    watermark: false
  },
  {
    id: 'radiant_flame',
    name: 'Radiant Alevi (Filigransız HD)',
    tier: 'annual',
    bg1: '#1f0d05',
    bg2: '#090b0e',
    accent: '#FB923C',
    secondary: '#FACC15',
    watermark: false
  },
  {
    id: 'neon_tokyo',
    name: 'Neon Tokyo (Filigransız HD)',
    tier: 'annual',
    bg1: '#140826',
    bg2: '#070b14',
    accent: '#22D3EE',
    secondary: '#F43F5E',
    watermark: false
  }
];

export function downloadEsportsCardPng({
  playerName = 'Wingman#TR1',
  game = 'VALORANT',
  rank = 'Elmas 2',
  kd = '1.28',
  hsOrCs = '%28 HS',
  winRate = '%58 WR',
  mainPick = 'Jett',
  tagline = 'MVP PERFORMANSI',
  themeId = 'crimson'
}) {
  const theme = ESPORTS_CARD_THEMES.find((t) => t.id === themeId) || ESPORTS_CARD_THEMES[0];
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, theme.bg1);
  grad.addColorStop(1, theme.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  // Glow orb
  const orb = ctx.createRadialGradient(540, 260, 40, 540, 260, 520);
  orb.addColorStop(0, `${theme.accent}44`);
  orb.addColorStop(1, 'transparent');
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, 1080, 1350);

  // Outer frame
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 36, 1008, 1278);

  // Top badge
  ctx.fillStyle = `${theme.accent}28`;
  ctx.fillRect(80, 90, 340, 54);
  ctx.fillStyle = theme.secondary;
  ctx.font = '900 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${game.toUpperCase()} • ${tagline.toUpperCase()}`, 102, 126);

  // Player Name
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 84px system-ui, -apple-system, sans-serif';
  ctx.fillText(playerName.slice(0, 18), 80, 280);

  // Rank & Main
  ctx.fillStyle = theme.secondary;
  ctx.font = '700 40px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${rank}  •  Main: ${mainPick}`, 80, 350);

  // Divider
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(80, 410, 920, 3);

  // 3 Big Stat Boxes
  const stats = [
    { label: 'K/D ORANI', value: kd },
    { label: game.toUpperCase().includes('LOL') ? 'CS / DK' : 'HEADSHOT', value: hsOrCs },
    { label: 'KAZANMA ORANI', value: winRate }
  ];
  stats.forEach((st, idx) => {
    const x = 80 + idx * 316;
    const y = 480;
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(x, y, 290, 230);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 290, 230);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(st.label, x + 28, y + 66);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 64px system-ui, -apple-system, sans-serif';
    ctx.fillText(String(st.value), x + 28, y + 165);
  });

  // Footer branding
  ctx.fillStyle = theme.accent;
  ctx.fillRect(80, 1140, 10, 90);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 44px system-ui, -apple-system, sans-serif';
  ctx.fillText('WINGMAN.GG', 114, 1188);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    theme.watermark ? 'wingman-gg.vercel.app • Ücretsiz Espor Kartı' : 'PRO ESPOR KARTI • FİLİGRANSIZ HD',
    114,
    1228
  );

  const link = document.createElement('a');
  link.download = `wingman-esports-card-${playerName.replace(/[^a-zA-Z0-9]/g, '_')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
