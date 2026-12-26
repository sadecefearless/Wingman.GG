import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Brain,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  Lock,
  Flame,
  Shield,
  Activity,
  Coins,
  MapPin,
  Users,
  Compass,
  Zap,
  Target,
  Volume2,
  VolumeX,
  Play,
  Clock,
  Swords,
  Crosshair,
  ArrowRight,
  ShieldAlert,
  Award,
  Mic,
  Square,
  Trash2,
  Key
} from 'lucide-react';
import { APP_CONFIG } from '../config';

// Helper: Wrap raw 24kHz 16-bit mono PCM from Gemini 2.5 Flash TTS into playable WAV Blob URL
function pcmBase64ToWavUrl(base64Pcm, sampleRate = 24000) {
  const bin = atob(base64Pcm);
  const pcmLen = bin.length;
  const buffer = new ArrayBuffer(44 + pcmLen);
  const view = new DataView(buffer);
  const writeStr = (off, s) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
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

const GEMINI_VOICES = [
  { id: 'Puck', label: 'Puck (Canlı Erkek — E-Spor Koçu)' },
  { id: 'Fenrir', label: 'Fenrir (Karizmatik Derin Erkek)' },
  { id: 'Charon', label: 'Charon (Sakin Pro Erkek)' },
  { id: 'Kore', label: 'Kore (Doğal Sıcak Kadın)' },
  { id: 'Aoede', label: 'Aoede (Akıcı Enerjik Kadın)' },
  { id: 'Zephyr', label: 'Zephyr (Modern Yumuşak)' }
];

const TRIAL_STORAGE_KEY = '_vlr_ai_coach_trial_3d_v2';
const TRIAL_DURATION_MS = 3 * 24 * 60 * 60 * 1000; // 3 Days = 72 Hours = 259,200,000 ms

export default function AiCoachView({ activeGame = 'valorant', playerData, isPro, onOpenUpgrade }) {
  const [selectedGame, setSelectedGame] = useState(activeGame || 'valorant');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEngine, setVoiceEngine] = useState(() => localStorage.getItem('wingman_voice_engine_v2') || 'gemini'); // gemini | custom | google
  const [geminiVoice, setGeminiVoice] = useState(() => localStorage.getItem('wingman_gemini_voice') || 'Puck');
  const [geminiKey, setGeminiKey] = useState(() => localStorage.getItem('wingman_gemini_key') || '');
  const [showGeminiKeyBox, setShowGeminiKeyBox] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [customAudioUrl, setCustomAudioUrl] = useState(() => localStorage.getItem('wingman_custom_voice_clip') || '');
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'ai',
      text: 'Selam kanka! Ben WINGMAN Gemini Espor Koçun. Valorant veya LoL hakkında ne sorarsan gerçek istatistiklerine bakıp cevaplıyorum — istersen sesli de okurum!'
    }
  ]);

  const handleAskGeminiCoach = async (e) => {
    e.preventDefault();
    const q = chatInput.trim();
    if (!q || chatLoading) return;
    setChatInput('');
    setChatMessages((prev) => [...prev, { role: 'user', text: q }]);
    setChatLoading(true);

    const effectiveKey = (geminiKey || import.meta.env.VITE_GEMINI_API_KEY || '').trim();
    const backendBase = APP_CONFIG.BACKEND_URL;
    const canUseProxy =
      Boolean(backendBase) ||
      (typeof window !== 'undefined' && window.location.protocol.startsWith('http') && !window.electronAPI?.isDesktop);

    if (!effectiveKey && !canUseProxy) {
      setChatMessages((prev) => [...prev, { role: 'ai', text: 'Gemini sohbet için Gemini API anahtarı gerekli kanka.' }]);
      setChatLoading(false);
      return;
    }

    const statsSummary = playerData
      ? `Oyuncu: ${playerData.name}#${playerData.tag}, Rank: ${playerData.currentRank?.ratingText || playerData.currentRank?.tier || '—'}, K/D: ${playerData.stats?.kd || playerData.stats?.kda || '—'}, WinRate: %${playerData.stats?.winRate || playerData.currentRank?.winRate || '—'}, HS%: %${playerData.stats?.headshotPct || '—'}, ADR: ${playerData.stats?.adr || '—'}`
      : `Aktif Oyun: ${selectedGame.toUpperCase()}`;

    try {
      let json = null;
      if (effectiveKey) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(effectiveKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Sen WINGMAN.GG'nin samimi, enerjik e-spor koçusun ("kanka" diye hitap et, kısa ve net 2-3 cümle taktik ver). Oyuncu verisi: [${statsSummary}]. Oyuncunun sorusu: ${q}`
                    }
                  ]
                }
              ]
            })
          }
        );
        json = await res.json();
      } else {
        const proxyUrl = backendBase ? `${backendBase}/api/gemini` : '/api/gemini';
        const res = await fetch(proxyUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'chat', text: q, statsSummary })
        });
        json = await res.json();
      }
      const reply =
        json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
        'Şu an Gemini sunucusundan yanıt alınamadı, tekrar dene kanka.';
      setChatMessages((prev) => [...prev, { role: 'ai', text: reply }]);
      speakAdvice(reply);
    } catch {
      setChatMessages((prev) => [...prev, { role: 'ai', text: 'Bağlantı hatası oldu kanka, tekrar dener misin?' }]);
    }
    setChatLoading(false);
  };

  const hasEmbeddedGeminiKey = Boolean(
    (import.meta.env.VITE_GEMINI_API_KEY || '').trim().length > 10 ||
      APP_CONFIG.BACKEND_URL ||
      (typeof window !== 'undefined' && window.location.protocol.startsWith('http') && !window.electronAPI?.isDesktop)
  );
  const currentAudioRef = useRef(null);
  const geminiCacheRef = useRef({});
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);

  const stopSpeaking = () => {
    if (currentAudioRef.current) {
      try {
        currentAudioRef.current.pause();
        currentAudioRef.current.currentTime = 0;
      } catch (_) {}
      currentAudioRef.current = null;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const base64Mp3ToBlobUrl = (b64) => {
    const cleanB64 = b64.includes(',') ? b64.split(',')[1] : b64;
    const bin = atob(cleanB64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
  };

  const playAudioSequence = async (urls, revokeAfter = false) => {
    if (!urls || urls.length === 0) {
      setIsSpeaking(false);
      return false;
    }
    let playedAny = false;
    setIsSpeaking(true);
    for (const url of urls) {
      const ok = await new Promise((resolve) => {
        const audio = new Audio(url);
        audio.volume = 1.0;
        currentAudioRef.current = audio;
        audio.onended = () => resolve(true);
        audio.onerror = () => resolve(false);
        const p = audio.play();
        if (p && p.catch) p.catch(() => resolve(false));
      });
      if (ok) playedAny = true;
      if (revokeAfter) {
        try { URL.revokeObjectURL(url); } catch (_) {}
      }
      if (!currentAudioRef.current) break;
    }
    setIsSpeaking(false);
    return playedAny;
  };

  // Start / Stop recording user's OWN real voice from microphone!
  const handleToggleRecord = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      recordedChunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(recordedChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = reader.result;
          setCustomAudioUrl(dataUrl);
          try {
            localStorage.setItem('wingman_custom_voice_clip', dataUrl);
          } catch (_) {}
          setVoiceStatus('Kendi ses kaydın kaydedildi! Artık "Kendi Sesim" modunda çalacak.');
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorderRef.current = mr;
      mr.start();
      setIsRecording(true);
      setVoiceStatus('Kayıt alınıyor... Konuşmayı bitirince Durdur\'a bas.');
    } catch {
      setVoiceStatus('Mikrofon izni verilemedi.');
    }
  };

  // Master Natural Voice Engine: 1) Custom Recorded Voice, 2) Google Gemini 2.5 Flash TTS, 3) Real Google Natural Turkish MP3!
  const speakAdvice = async (text) => {
    stopSpeaking();
    setVoiceStatus('');

    // 1. Custom User Voice
    if (voiceEngine === 'custom' && customAudioUrl) {
      await playAudioSequence([customAudioUrl]);
      return;
    }

    // 2. Google Gemini 2.5 Flash Native TTS (Real Gemini Voices: Puck, Fenrir, Kore, Aoede, Charon, Zephyr)
    const effectiveGeminiKey = (geminiKey || import.meta.env.VITE_GEMINI_API_KEY || '').trim();
    const backendBase = APP_CONFIG.BACKEND_URL;
    const canUseGeminiProxy =
      Boolean(backendBase) ||
      (typeof window !== 'undefined' && window.location.protocol.startsWith('http') && !window.electronAPI?.isDesktop);

    if (voiceEngine === 'gemini' && (effectiveGeminiKey.length > 10 || canUseGeminiProxy)) {
      const cacheKey = `${geminiVoice}::${text}`;
      if (geminiCacheRef.current[cacheKey]) {
        await playAudioSequence([geminiCacheRef.current[cacheKey]], false);
        return;
      }

      setIsSpeaking(true);
      setVoiceStatus(`✨ Google Gemini (${geminiVoice}) sesi hazırlanıyor...`);
      try {
        let res;
        if (effectiveGeminiKey.length > 10) {
          res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(effectiveGeminiKey)}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ parts: [{ text: `Enerjik, samimi ve canlı bir Türk e-spor koçu gibi doğal tonlamayla oku: ${text}` }] }],
                generationConfig: {
                  responseModalities: ['AUDIO'],
                  speechConfig: {
                    voiceConfig: {
                      prebuiltVoiceConfig: { voiceName: geminiVoice }
                    }
                  }
                }
              })
            }
          );
        } else {
          const proxyUrl = backendBase ? `${backendBase}/api/gemini` : '/api/gemini';
          res = await fetch(proxyUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mode: 'tts', text, voiceName: geminiVoice })
          });
        }
        if (res.ok) {
          const json = await res.json();
          const b64 = json?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (b64) {
            setVoiceStatus('');
            const wavUrl = pcmBase64ToWavUrl(b64, 24000);
            geminiCacheRef.current[cacheKey] = wavUrl;
            await playAudioSequence([wavUrl], false);
            return;
          }
        }
        setVoiceStatus('Gemini TTS yanıt vermedi, yedek sese geçiliyor...');
      } catch {
        setVoiceStatus('Gemini bağlantısı kurulamadı, yedek sese geçiliyor...');
      }
    }

    // 3. Default Zero-Key Real Google Natural Turkish MP3 (via Electron IPC Blob or Web /api/tts)
    setIsSpeaking(true);
    setVoiceStatus('Google Doğal Türkçe ses yükleniyor...');
    try {
      if (window.electronAPI?.ttsGoogle) {
        const res = await window.electronAPI.ttsGoogle(text);
        if (res?.chunks?.length > 0) {
          setVoiceStatus('');
          const blobUrls = res.chunks.map(base64Mp3ToBlobUrl);
          const ok = await playAudioSequence(blobUrls, true);
          if (ok) return;
        }
      } else {
        const url = `/api/tts?q=${encodeURIComponent(text.slice(0, 160))}`;
        setVoiceStatus('');
        const ok = await playAudioSequence([url], false);
        if (ok) return;
      }
    } catch (_) {}

    // 4. Guaranteed Fallback (never stay silent if offline/blocked)
    setVoiceStatus('Google sesine ulaşılamadı, sistem sesi kullanılıyor.');
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'tr-TR';
      u.onend = () => setIsSpeaking(false);
      u.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(u);
      return;
    }
    setIsSpeaking(false);
  };

  // 2-Hour Free Trial State
  const [trialStart, setTrialStart] = useState(() => {
    const saved = localStorage.getItem(TRIAL_STORAGE_KEY);
    return saved ? parseInt(saved, 10) : null;
  });
  const [remainingMs, setRemainingMs] = useState(0);

  useEffect(() => {
    if (activeGame) {
      setSelectedGame(activeGame);
    }
  }, [activeGame]);

  // Live Countdown Timer for 2-Hour Free Trial
  useEffect(() => {
    if (isPro) return; // VIP users have permanent unlimited access

    const updateTimer = () => {
      if (!trialStart) {
        setRemainingMs(0);
        return;
      }
      const elapsed = Date.now() - trialStart;
      const left = Math.max(0, TRIAL_DURATION_MS - elapsed);
      setRemainingMs(left);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [trialStart, isPro]);

  const handleStartTrial = () => {
    const now = Date.now();
    localStorage.setItem(TRIAL_STORAGE_KEY, now.toString());
    setTrialStart(now);
    setRemainingMs(TRIAL_DURATION_MS);
  };

  const formatRemainingTime = (ms) => {
    const totalSec = Math.floor(ms / 1000);
    const days = Math.floor(totalSec / 86400);
    const hrs = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (days > 0) {
      return `${days}g ${hrs.toString().padStart(2, '0')}s ${mins.toString().padStart(2, '0')}dk`;
    }
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Trial Access Evaluation
  const hasTrialAccess = isPro || (trialStart && remainingMs > 0);
  const isTrialExpired = !isPro && trialStart && remainingMs <= 0;
  const isTrialNotStarted = !isPro && !trialStart;

  // ==========================================
  // VALORANT AI COACH STATE
  // ==========================================
  const [valMap, setValMap] = useState('Abyss');
  const [valAgent, setValAgent] = useState('Reyna');
  const valMaps = ['Abyss', 'Sunset', 'Lotus', 'Ascent', 'Bind', 'Haven', 'Split', 'Icebox'];
  const valAgents = ['Reyna', 'Jett', 'Clove', 'Iso', 'Phoenix', 'Sova', 'Viper', 'Omen', 'Cypher', 'Killjoy', 'Vyse'];

  // ==========================================
  // LEAGUE OF LEGENDS (LOL) DRAFT & AI COACH STATE
  // ==========================================
  const [lolMyRole, setLolMyRole] = useState('Mid');
  const [lolEnemyCompType, setLolEnemyCompType] = useState('balanced'); // 'balanced', 'tank_cc', 'assassin_burst', 'poke_range'

  // Enemy Team Composition Presets
  const enemyComps = {
    balanced: {
      name: 'Dengeli & Standart Takım',
      desc: 'Ön hatta sağlam tank (Malphite), ormanda dövüşçü (Lee Sin), orta koridorda AP büyücü (Ahri), nişancı (Jinx), destek (Thresh).',
      top: 'Malphite',
      jg: 'Lee Sin',
      mid: 'Ahri',
      adc: 'Jinx',
      sup: 'Thresh',
      tag: 'Dengeli Kompozisyon',
      recommendations: {
        Mid: {
          champ: 'Sylas / Yasuo',
          why: 'Karşıdaki Malphite ve Ahri ultilerini çalarak takım savaşlarında devasa avantaj sağlarsınız. W can yenilemesi Lee Sin ve Ahri\'nin tekli hasarını boşa çıkarır.',
          item: 'Luden\'in Eşiği -> Zhonya\'nın Kumsaati (Ahri cazibesi ve Malphite ultisini boşa çıkarmak için şart).',
          laneTip: 'Ahri Q yeteneğini minyonlara attığı an ileri atılarak takasa girin; cazibesini (E) minyon arkasında durarak engelleyin.',
          voice: 'Karşıda dengeli takım var. Mid için Sylas seçip Malphite ultisini çal. Zhonya almayı unutma!'
        },
        Top: {
          champ: 'Fiora / Gwen',
          why: 'Malphite\'ın zırhını yüzde gerçek hasar ile delik deşik eder. Fiora W (Misinleme) ile Malphite\'ın durdurulamaz ultisini havada sersemletmeye çevirebilirsiniz.',
          item: 'Vahşi Hydra -> Üçlü Kuvvet.',
          laneTip: 'Malphite\'ın pasif kalkanını sürekli düz vuruşla kırın; manası çabuk biter.',
          voice: 'Malphite karşısında Fiora veya Gwen al. Yüzdelik gerçek hasarla zırhını erit!'
        },
        ADC: {
          champ: 'Kai\'Sa / Ezreal',
          why: 'Thresh ve Malphite kitle kontrollerinden Ezreal E (Büyülü Geçiş) veya Kai\'Sa ultisiyle kaçarak arka hatta rahat hasar bırakırsınız.',
          item: 'Kraken Katili -> Navori -> Cıva Yatağı (QSS).',
          laneTip: 'Thresh kancasını minyonların arkasında bekleyerek boşa çıkarın.',
          voice: 'Thresh kancalarına dikkat et, Ezreal veya KaiSa ile güvenli menzilde kal!'
        },
        Jungle: {
          champ: 'Viego / Vi',
          why: 'Lee Sin\'in erken baskısını Vi zırh kırma veya Viego ele geçirme pasifiyle takım savaşında ezebilirsiniz.',
          item: 'Kararan -> Çelikyürek / Sterak.',
          laneTip: '3:15\'te Yengeç nehrinde Lee Sin ile 1v1 girmeyin, mid önceliğiyle oynayın.',
          voice: 'Lee Sin erken oyunda güçlü, nehir yengecinde mid önceliğini bekle!'
        },
        Support: {
          champ: 'Nautilus / Rell',
          why: 'Jinx\'in kaçış yeteneği yok; Nautilus Q + R zinciriyle Jinx\'i 3 saniye kilitleyip takımınıza kestirin.',
          item: 'Demir Solari Kolyasi -> Şövalyenin Adağı.',
          laneTip: '2. seviyeye erken ulaşıp doğrudan rakip nişancıya hücum edin.',
          voice: 'Jinx kaçamaz, Nautilus kancasıyla kilitleyip kestir!'
        }
      }
    },
    tank_cc: {
      name: 'Ağır Tank & Kitle Kontrol (Hard CC)',
      desc: 'Ornn (Top), Sejuani (Jungle), Galio (Mid), Kai\'Sa (ADC), Leona (Support). Ağır sersemletme ve devasa can havuzu.',
      top: 'Ornn',
      jg: 'Sejuani',
      mid: 'Galio',
      adc: 'Kai\'Sa',
      sup: 'Leona',
      tag: 'Ağır Tank Kompozisyonu',
      recommendations: {
        Mid: {
          champ: 'Cassiopeia / Azir',
          why: 'Tankları saniyeler içinde eriten sürekli DPS hasarı. Galio büyü hasarını emse bile Cassiopeia Liandry ile tank ordusunu eritir.',
          item: 'Liandry\'nin Istırabı -> Rylai\'nin Kristal Asası -> Cıva Yatağı.',
          laneTip: 'Minyon dalgasını kuleniz önünde dondurun; Sejuani ve Leona ganklerine açık kalmayın.',
          voice: 'Karşıda ağır tanklar var. Cassiopeia veya Azir al, Liandry ile erit!'
        },
        Top: {
          champ: 'Vayne (Top) / Trundle',
          why: 'Trundle ultisiyle Ornn\'un tüm zırhını ve büyü direncini çalar; Ornn kağıt gibi erir.',
          item: 'Mahvolmuş Kralın Kılıcı -> İlahsindiren.',
          laneTip: 'Ornn ulti attığında sütun (Pillar) koyarak kafasını karıştırın.',
          voice: 'Trundle alarak Ornnun zırhını çal, tankları erit!'
        },
        ADC: {
          champ: 'Vayne / Varus',
          why: 'Gümüş Oklar (% gerçek hasar) Ornn ve Sejuani\'yi 3 vuruşta eritir.',
          item: 'Mahvolmuş -> Guinsoo -> Cıva Yatağı (QSS Şart).',
          laneTip: 'Leona kalkanını fırlatmadan önce Q ile yana takla atın.',
          voice: 'Vayne veya Varus al. Leona ultisi için Cıva Yatağı almayı unutma!'
        },
        Jungle: {
          champ: 'Lillia / Kindred',
          why: 'Liandry pasifli Lillia hızlandıkça ağır tanklar ona dokunamaz bile.',
          item: 'Liandry -> Rylai.',
          laneTip: 'Tankların ormanına girip kamplarını hızlıca temizleyin.',
          voice: 'Lillia ile tankların etrafında dans et, Liandry almayı unutma!'
        },
        Support: {
          champ: 'Janna / Braum',
          why: 'Braum kalkanıyla Ornn koçunu ve Sejuani ultisini havada yok eder; Janna ultisiyle Leona hücumunu geri savurur.',
          item: 'Demir Solari -> Kefaret.',
          laneTip: 'Karşı hücuma kalktığında fırtına veya kalkanı hazır tutun.',
          voice: 'Braum kalkanıyla Ornn ve Sejuani ultilerini havada kır!'
        }
      }
    },
    assassin_burst: {
      name: 'Tam Suikastçı & Anlık Hasar (Burst)',
      desc: 'Yone (Top), Kha\'Zix (Jungle), Zed (Mid), Samira (ADC), Pyke (Support). Kağıt gibi ama tek atan kompozisyon.',
      top: 'Yone',
      jg: 'Kha\'Zix',
      mid: 'Zed',
      adc: 'Samira',
      sup: 'Pyke',
      tag: 'Suikastçı Kompozisyonu',
      recommendations: {
        Mid: {
          champ: 'Malzahar / Lissandra',
          why: 'Zed veya Yone içeri girdiği an R (Ölüm Kucağı / Donmuş Mezar) ile 2.5 saniye sersemletir; suikastçı hiçbir şey yapamadan ölür.',
          item: 'Zhonya\'nın Kumsaati (1. veya 2. eşya) -> Rylai.',
          laneTip: 'Zed ulti attığında arkana belirecektir; hemen tersine dönüp ultiyi yapıştırın.',
          voice: 'Zed ve suikastçılara karşı Malzahar veya Lissandra seç. İçeri girdiklerinde ultiyle kilitle!'
        },
        Top: {
          champ: 'Malphite / Renekton',
          why: 'Yone ve Zed AD hasarına bağımlı. 400 zırhlı Malphite karşısında hasar bile vuramazlar.',
          item: 'Çelik Kaplamalı Çizme -> Donmuş Yürek -> Günateşi.',
          laneTip: 'Yone 3. hortumunu attıktan sonra E ile saldırı hızını kırın.',
          voice: 'Tamamı AD suikastçı, Malphite alıp zırh istifle, sana vuramayacaklar!'
        },
        ADC: {
          champ: 'Xayah / Tristana',
          why: 'Zed veya Kha\'Zix atladığında Xayah R (Tüy Fırtınası) ile havaya zıplayıp dokunulmaz olur, E ile hepsini yere mıhlar.',
          item: 'Galeforce / Navori -> Canbiçen.',
          laneTip: 'Pyke kancasını minyon arkasında bekleyin; asla tek başınıza nehre inmeyin.',
          voice: 'Suikastçılardan kaçmak için Xayah seç, ultinle havaya zıplayıp dokunulmaz ol!'
        },
        Jungle: {
          champ: 'Rammus / Warwick',
          why: 'Full AD suikastçıların kabusu. Rammus W açıp kışkırttığında Zed ve Kha\'Zix kendi kendini vurarak ölür.',
          item: 'Dikenli Yelek -> Donmuş Yürek.',
          laneTip: 'Kha\'Zix\'in tek başına kalan hedeflere vurduğunu unutmayın; takımınızın yanında kalın.',
          voice: 'Rammus al, Dikenli Yelek çek; suikastçılar sana vurdukça kendi kendini öldürsün!'
        },
        Support: {
          champ: 'Lulu / Janna',
          why: 'Zed veya Samira içeri girdiğinde Lulu W (Koyun Yapma) ile 2 saniye etkisiz bırakır; ultisiyle takım arkadaşına dev can verir.',
          item: 'Shurelya -> Mikael\'in Lütfu.',
          laneTip: 'Suikastçı yaklaşana kadar polymorph (W) yeteneğini saklayın.',
          voice: 'Lulu al, Zed içeri daldığı an koyuna çevirip etkisiz bırak!'
        }
      }
    }
  };

  const currentLolComp = enemyComps[lolEnemyCompType];
  const lolAdvice = currentLolComp.recommendations[lolMyRole] || currentLolComp.recommendations['Mid'];

  // Valorant Situational Advice Helper
  const getValorantAdvice = (agent) => {
    switch (agent) {
      case 'Reyna':
        return {
          title: 'CAN ÇEKMEYİ UNUTMA! (Q - Devour)',
          speak: 'Reyna, canın az adam vurdun, hemen Q tuşuna basıp can çekmeyi unutma!',
          desc: 'Düşmanı vurdun ve canın çok az. Yerdeki ruh küresi 3 saniye sonra kaybolacak! Hemen Q ile 100+50 aşırı can çek. İkinci adam geliyorsa can çekmek yerine E (Dismiss) ile güvenli alana süzül.',
          tip: 'Göz (Leer) yeteneğini yere değil, her zaman tavana at; düşman crosshair\'ını yukarı kaldırmak zorunda kalsın.'
        };
      case 'Clove':
        return {
          title: 'ÖLDÜKTEN SONRA SİS ATMAYI UNUTMA! (E)',
          speak: 'Clove, öldün ama pasifin açık, hemen E basıp takımına duman bırak!',
          desc: 'Clove olarak öldüğünde bile ruhun haritada gezer! E tuşuna basarak spike noktasına veya geçişe 2 adet taze duman bırak. Kill aldığında C ile anında can ve hız çek.',
          tip: 'Ultin hazırsa ve öldüysen, güvenliysen X tuşuna basıp canlan ve 12 saniye içinde bir kill/asist çıkar.'
        };
      case 'Iso':
        return {
          title: 'KÜREYİ VURMAYI UNUTMA! (E - Çift Vuruş)',
          speak: 'Iso, düşmanı vurdun, kafasındaki mor küreye tek kurşun atıp kalkanını yenile!',
          desc: 'Kill aldıktan sonra havada beliren mor küreye tek mermi sıkmayı unutma! Bir sonraki mermiyi %100 engelleyen kalkanını tazele.',
          tip: 'Kalkanı raunt başında harcama; site girişine 2 saniye kala aç.'
        };
      case 'Phoenix':
        return {
          title: 'ATEŞİNDE İYİLEŞ! (C & E Yeteneği)',
          speak: 'Phoenix, canın azaldı, alev duvarının üstünde durup kendini bedavaya iyileştir!',
          desc: 'Canın azaldığında alev duvarını veya alev topunu ayaklarının dibine atarak bedavaya 100 HP iyileş.',
          tip: 'Flash\'ı köşeden hemen çıkmadan önce duvara yapıştırıp patlat.'
        };
      case 'Jett':
        return {
          title: 'KILL ALDIN -> ANINDA DASH AT! (E)',
          speak: 'Jett, kill aldın, takas vermemek için hemen dash atıp güvenli alana çekil!',
          desc: 'İlk kanı aldıktan sonra açgözlülük yapma! Takas (trade) vermemek için anında E (Tailwind) ile geriye süzül.',
          tip: 'Bıçak ultisi açtığında sağ tık savurma; hareket ederken sol tık ile tek tek kafaya tıkla.'
        };
      default:
        return {
          title: 'ROUND EKONOMİ & TAKAS UYARISI',
          speak: 'Takım bütçesi düşük, lütfen bu rauntta silah satın almayın, eco kalın!',
          desc: 'Takım parası 2.100 Krediyken Vandal force-buy yapmayın; Classic/Ghost ile Eco kalın ki sonraki raunt tam teçhizat girin.',
          tip: 'Spike kurulduktan sonra tek tek rush atmayın; takımınızla çift açı tutun.'
        };
    }
  };

  const valAdvice = getValorantAdvice(valAgent);

  // ==========================================
  // VIEW: 2-HOUR TRIAL NOT STARTED YET
  // ==========================================
  if (isTrialNotStarted) {
    return (
      <div className="glass-card p-8 sm:p-12 rounded-3xl border border-yellow-500/30 text-center space-y-6 max-w-2xl mx-auto my-6 shadow-2xl">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-yellow-500/20 via-purple-500/20 to-val-red/20 border border-yellow-500/40 mx-auto flex items-center justify-center shadow-[0_0_30px_rgba(234,179,8,0.3)]">
          <Bot className="w-10 h-10 text-yellow-400 animate-pulse" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-500/20 border border-yellow-500/40 text-yellow-400 text-xs font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>3 GÜNLÜK ÜCRETSİZ VIP DENEME HAKKI</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white font-['Teko'] uppercase tracking-wide">
            YAPAY ZEKA ESPOR KOÇUNUZU 3 GÜN ÜCRETSİZ DENEYİN
          </h2>
          <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
            İster <strong>LoL draftında karşı takıma göre counter-pick seçimi</strong> yapın, ister <strong>Valorant'ta Reyna can çekme ve eco uyarılarını</strong> gerçek Google Gemini sesiyle dinleyin. 3 gün boyunca hiçbir ücret ödemeden ve kart bilgisi girmeden anında deneyebilirsiniz!
          </p>
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left text-xs">
          <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 space-y-1">
            <div className="font-bold text-yellow-400 flex items-center gap-1">
              <Swords className="w-3.5 h-3.5" />
              <span>LoL Draft Seçimi</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-tight">
              Rakibin şampiyonlarına göre en iyi counter çarı ve ilk eşyayı söyler.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 space-y-1">
            <div className="font-bold text-val-red flex items-center gap-1">
              <Crosshair className="w-3.5 h-3.5" />
              <span>Valorant Canlı Uyarı</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-tight">
              Reyna can çekme, Clove ölüm sonrası sis ve eco satın alma hatırlatmaları.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 space-y-1">
            <div className="font-bold text-purple-400 flex items-center gap-1">
              <Volume2 className="w-3.5 h-3.5" />
              <span>Sesli Türkçe Koç</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-tight">
              Oyun oynarken ekrana bakmadan kulaklıktan canlı Türkçe sesli uyarır.
            </p>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={handleStartTrial}
            className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-black font-black text-xs rounded-xl transition shadow-[0_0_20px_rgba(234,179,8,0.4)] flex items-center justify-center gap-2"
          >
            <Clock className="w-4 h-4" />
            <span>3 Günlük Ücretsiz Denemeyi Başlat</span>
          </button>

          <button
            onClick={onOpenUpgrade}
            className="w-full sm:w-auto px-6 py-3.5 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white font-bold text-xs rounded-xl border border-white/10 transition"
          >
            <span>VIP Lisansım Var</span>
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW: 2-HOUR TRIAL EXPIRED
  // ==========================================
  if (isTrialExpired) {
    return (
      <div className="glass-card p-8 sm:p-12 rounded-3xl border border-red-500/30 text-center space-y-6 max-w-2xl mx-auto my-6 shadow-2xl">
        <div className="w-20 h-20 rounded-3xl bg-red-500/15 border border-red-500/40 mx-auto flex items-center justify-center text-red-400 shadow-[0_0_30px_rgba(239,68,68,0.3)]">
          <Clock className="w-10 h-10 animate-bounce" />
        </div>

        <div className="space-y-2">
          <span className="text-[11px] font-black uppercase tracking-widest text-red-400 bg-red-500/20 px-3 py-1 rounded-full border border-red-500/30">
            DENEME SÜRESİ DOLDU
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white font-['Teko'] uppercase tracking-wide">
            3 GÜNLÜK ÜCRETSİZ DENEME SÜRENİZ SONA ERDİ
          </h2>
          <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
            Yapay zeka antrenörünü, LoL draft counter seçimlerini ve sesli uyarıları kesintisiz kullanmaya devam etmek için haftalık (₺29), aylık (₺69) veya sınırsız VIP paketlerden birini seçin.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={onOpenUpgrade}
            className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-black font-black text-xs rounded-xl transition shadow-[0_0_20px_rgba(234,179,8,0.4)] flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            <span>VIP Lisansı Al / Kodu Gir</span>
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW: UNLOCKED ACTIVE AI COACH (TRIAL OR VIP)
  // ==========================================
  return (
    <div className="space-y-6 select-none font-sans">
      {/* Top Header & Trial Countdown Banner */}
      <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-val-red flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.4)] flex-shrink-0">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-white">Yapay Zeka Canlı Espor Antrenörü</h3>
                {isPro ? (
                  <span className="text-[10px] bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 px-2 py-0.5 rounded-full font-black flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>VIP SINIRSIZ AKTİF</span>
                  </span>
                ) : (
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-full font-mono font-bold flex items-center gap-1 animate-pulse">
                    <Clock className="w-3 h-3 text-emerald-400" />
                    <span>DENEME: {formatRemainingTime(remainingMs)} KALDI</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Hangi oyunu oynuyorsanız o oyuna özel canlı analiz, draft seçimi ve sesli taktikler sunar.
              </p>
            </div>
          </div>

          {/* Active Game Switcher Inside AI Coach */}
          <div className="flex items-center gap-1.5 p-1 bg-black/60 rounded-xl border border-white/10">
            <button
              onClick={() => setSelectedGame('valorant')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                selectedGame === 'valorant'
                  ? 'bg-val-red text-white shadow-[0_0_12px_rgba(255,70,85,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>Valorant</span>
            </button>

            <button
              onClick={() => setSelectedGame('lol')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                selectedGame === 'lol'
                  ? 'bg-gradient-to-r from-lol-gold to-yellow-600 text-black font-extrabold shadow-[0_0_12px_rgba(200,170,110,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              <span>League of Legends</span>
            </button>
          </div>
        </div>

        {/* Google Natural TR + Google Gemini Voice + Custom Mic Recorder Bar */}
        <div className="pt-3 border-t border-white/10 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1.5">
                <Volume2 className={`w-4 h-4 ${isSpeaking ? 'text-emerald-400 animate-pulse' : 'text-purple-400'}`} />
                <span>Ses Motoru:</span>
              </span>

              <div className="flex items-center bg-black/50 border border-white/10 rounded-lg p-0.5 font-bold">
                {[
                  { id: 'gemini', label: '✨ Google Gemini Sesi' },
                  { id: 'custom', label: '🎙️ Kendi Sesim' },
                  { id: 'google', label: '🔊 Yedek Ses' }
                ].map((eng) => (
                  <button
                    key={eng.id}
                    type="button"
                    onClick={() => {
                      setVoiceEngine(eng.id);
                      localStorage.setItem('wingman_voice_engine_v2', eng.id);
                      if (eng.id === 'gemini' && !geminiKey && !hasEmbeddedGeminiKey) setShowGeminiKeyBox(true);
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] transition cursor-pointer ${
                      voiceEngine === eng.id ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {eng.label}
                  </button>
                ))}
              </div>

              {voiceEngine === 'gemini' && (
                <>
                  <select
                    value={geminiVoice}
                    onChange={(e) => {
                      setGeminiVoice(e.target.value);
                      localStorage.setItem('wingman_gemini_voice', e.target.value);
                    }}
                    className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1 text-[11px] text-white font-semibold focus:outline-none focus:border-purple-500 cursor-pointer"
                  >
                    {GEMINI_VOICES.map((v) => (
                      <option key={v.id} value={v.id} className="bg-slate-900">{v.label}</option>
                    ))}
                  </select>
                  {hasEmbeddedGeminiKey ? (
                    <span className="px-2 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-black text-emerald-300">
                      ● Gemini Canlı Ses Aktif
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowGeminiKeyBox(!showGeminiKeyBox)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-slate-300 font-bold cursor-pointer"
                    >
                      <Key className="w-3 h-3 text-yellow-400" />
                      <span>Gemini Anahtarı</span>
                    </button>
                  )}
                </>
              )}

              {voiceEngine === 'custom' && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleToggleRecord}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-bold text-[11px] transition cursor-pointer ${
                      isRecording
                        ? 'bg-val-red text-white animate-pulse'
                        : 'bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300'
                    }`}
                  >
                    {isRecording ? <Square className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
                    <span>{isRecording ? 'Kaydı Durdur' : 'Mikrofondan Kaydet'}</span>
                  </button>
                  {customAudioUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setCustomAudioUrl('');
                        localStorage.removeItem('wingman_custom_voice_clip');
                        setVoiceStatus('Kayıt silindi.');
                      }}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-val-red/20 text-slate-400 hover:text-val-red transition cursor-pointer"
                      title="Kendi ses kaydını sil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              {isSpeaking ? (
                <button
                  type="button"
                  onClick={stopSpeaking}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-val-red/20 hover:bg-val-red border border-val-red/40 text-val-red hover:text-white font-bold text-[11px] transition cursor-pointer"
                >
                  <VolumeX className="w-3.5 h-3.5" />
                  <span>Sesi Durdur</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => speakAdvice('Selam kanka! WINGMAN yapay zeka koçun hazır. Maçta arkandayım, birlikte lig atlıyoruz!')}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-purple-600/30 hover:bg-purple-600 border border-purple-500/40 text-white font-bold text-[11px] transition cursor-pointer"
                >
                  <Play className="w-3 h-3" />
                  <span>Sesi Test Et</span>
                </button>
              )}
            </div>
          </div>

          {voiceEngine === 'gemini' && showGeminiKeyBox && (
            <div className="p-3 rounded-xl bg-black/50 border border-purple-500/30 flex flex-col sm:flex-row items-start sm:items-center gap-2">
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => {
                  setGeminiKey(e.target.value);
                  localStorage.setItem('wingman_gemini_key', e.target.value);
                }}
                placeholder="Ücretsiz Google Gemini API Anahtarı (AIza...) — aistudio.google.com/apikey"
                className="flex-1 w-full bg-black/60 border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-400"
              />
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-black whitespace-nowrap transition"
              >
                Ücretsiz Anahtar Al →
              </a>
            </div>
          )}

          {voiceStatus && <div className="text-[11px] font-bold text-cyan-300">{voiceStatus}</div>}
        </div>
      </div>

      {/* LIVE GOOGLE GEMINI CHAT COACH (Reads real stats & speaks answers with Gemini Voice!) */}
      <div className="glass-card p-5 rounded-2xl border border-purple-500/30 space-y-3 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-400" />
            <h4 className="text-lg font-black text-white font-['Teko'] uppercase tracking-wider leading-none">
              CANLI GEMINI KOÇ SOHBETİ (SORU SOR — SESLİ CEVAPLASIN!)
            </h4>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-black">
            Gemini 2.5 Flash + Canlı Ses
          </span>
        </div>

        <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
          {chatMessages.map((m, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-xl text-xs leading-relaxed flex items-start justify-between gap-2 ${
                m.role === 'user'
                  ? 'bg-val-red/15 border border-val-red/30 text-white ml-8'
                  : 'bg-black/45 border border-white/10 text-slate-200 mr-8'
              }`}
            >
              <span>{m.text}</span>
              {m.role === 'ai' && (
                <button
                  type="button"
                  onClick={() => speakAdvice(m.text)}
                  title="Gemini sesiyle tekrar dinle"
                  className="p-1.5 rounded-lg bg-purple-600/25 hover:bg-purple-600 text-purple-300 hover:text-white transition flex-shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
          {chatLoading && (
            <div className="text-xs text-purple-300 font-bold animate-pulse px-2">
              Gemini koç analiz ediyor...
            </div>
          )}
        </div>

        <form onSubmit={handleAskGeminiCoach} className="flex gap-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Koça sor (örn: Quinn orman ilk kampları nasıl dönmeliyim? / Plat 2'den Elmas'a nasıl çıkarım?)..."
            className="flex-1 bg-black/60 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
          />
          <button
            type="submit"
            disabled={chatLoading}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs transition cursor-pointer disabled:opacity-50"
          >
            Sor & Dinle
          </button>
        </form>
      </div>

      {/* ==================================================================== */}
      {/* GAME 1: LEAGUE OF LEGENDS (LOL) DRAFT SCOUT & COUNTER-PICK ENGINE   */}
      {/* ==================================================================== */}
      {selectedGame === 'lol' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* Draft Builder & Role Selector */}
          <div className="glass-card p-6 rounded-2xl border border-lol-gold/30 bg-gradient-to-r from-[#121622] via-[#0d121c] to-[#1a150e] space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-lol-gold tracking-widest block">
                  League of Legends // Şampiyon Seçim & Draft Danışmanı
                </span>
                <h4 className="text-xl font-black text-white font-['Teko'] uppercase tracking-wider">
                  Karşı Takım Kompozisyonuna Göre En İyi Şampiyonu Seç
                </h4>
              </div>

              <button
                onClick={() => speakAdvice(lolAdvice.voice)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-lol-gold to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-black font-extrabold text-xs flex items-center gap-2 transition shadow-[0_0_15px_rgba(200,170,110,0.4)]"
              >
                {isSpeaking ? <Volume2 className="w-4 h-4 animate-pulse" /> : <Play className="w-4 h-4" />}
                <span>{isSpeaking ? 'Koç Konuşuyor...' : 'Draft Tavsiyesini Dinle (TR)'}</span>
              </button>
            </div>

            {/* 1. Koridor Seçimi (Benim Koridorum) */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase text-slate-300">
                1. Oynadığınız Koridor:
              </span>
              <div className="flex flex-wrap gap-2">
                {['Top', 'Jungle', 'Mid', 'ADC', 'Support'].map((role) => (
                  <button
                    key={role}
                    onClick={() => setLolMyRole(role)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                      lolMyRole === role
                        ? 'bg-lol-blue text-black font-extrabold shadow-[0_0_12px_rgba(10,200,185,0.4)]'
                        : 'bg-black/50 text-slate-400 hover:text-white border border-white/5'
                    }`}
                  >
                    {role === 'Top' ? 'Üst Koridor (Top)' : role === 'Jungle' ? 'Orman (Jungle)' : role === 'Mid' ? 'Orta Koridor (Mid)' : role === 'ADC' ? 'Alt Koridor (ADC)' : 'Destek (Support)'}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Karşı Takım Tipi (Dengeli çektiler, tank çektiler, suikastçı çektiler) */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase text-slate-300">
                2. Karşı Takımın Kompozisyonu (Rakip Ne Çekti?):
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { id: 'balanced', label: '⚖️ Dengeli & Standart Takım', desc: 'Malphite, Lee Sin, Ahri, Jinx, Thresh' },
                  { id: 'tank_cc', label: '🛡️ Ağır Tank & Kitle Kontrol', desc: 'Ornn, Sejuani, Galio, KaiSa, Leona' },
                  { id: 'assassin_burst', label: '🗡️ Tam Suikastçı & Burst', desc: 'Yone, KhaZix, Zed, Samira, Pyke' }
                ].map((comp) => (
                  <button
                    key={comp.id}
                    onClick={() => setLolEnemyCompType(comp.id)}
                    className={`p-3 rounded-xl border text-left transition ${
                      lolEnemyCompType === comp.id
                        ? 'bg-lol-gold/15 border-lol-gold text-white shadow-[0_0_15px_rgba(200,170,110,0.3)]'
                        : 'bg-black/40 border-white/5 text-slate-400 hover:border-white/20'
                    }`}
                  >
                    <div className="text-xs font-bold text-white">{comp.label}</div>
                    <div className="text-[10px] text-slate-400 mt-1 leading-tight">{comp.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Enemy Lineup Cards Preview */}
            <div className="p-3.5 rounded-xl bg-black/60 border border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-400">Rakip Draftı:</span>
              <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300">Top: {currentLolComp.top}</span>
                <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300">Jg: {currentLolComp.jg}</span>
                <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300">Mid: {currentLolComp.mid}</span>
                <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300">ADC: {currentLolComp.adc}</span>
                <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300">Sup: {currentLolComp.sup}</span>
              </div>
            </div>
          </div>

          {/* AI RECOMMENDATION RESULT CARD */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-[#0d1c24] via-[#0a151b] to-black border border-lol-blue/40 space-y-4 shadow-2xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-lol-blue animate-ping" />
                <span className="text-xs font-black uppercase text-lol-blue tracking-wider">
                  AI Önerisi — {lolMyRole} Koridoru İçin En İyi Karşı Seçim (Counter-Pick):
                </span>
              </div>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-lol-blue/20 text-lol-blue border border-lol-blue/30 font-bold">
                Kazanma Oranı Avantajı: +%14
              </span>
            </div>

            {/* Highlight Champion Box */}
            <div className="p-4 rounded-xl bg-lol-blue/10 border border-lol-blue/30 flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-lol-blue to-teal-400 flex items-center justify-center font-black text-black text-xl shadow-[0_0_15px_rgba(10,200,185,0.4)] flex-shrink-0">
                S+
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-black text-white">
                  Önerilen Şampiyon: <span className="text-lol-gold">{lolAdvice.champ}</span>
                </h4>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {lolAdvice.why}
                </p>
              </div>
            </div>

            {/* Build & Lane Directive */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-black/60 border border-white/5 space-y-1">
                <span className="font-bold text-amber-300 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-amber-400" />
                  <span>Kritik Eşya Dizilimi (Itemization):</span>
                </span>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  {lolAdvice.item}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-black/60 border border-white/5 space-y-1">
                <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Koridor & Dalga Yönetimi (Wave Control):</span>
                </span>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  {lolAdvice.laneTip}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* GAME 2: VALORANT LIVE SITUATIONAL & REAL-TIME ABILITY MEMORY COACH   */}
      {/* ==================================================================== */}
      {selectedGame === 'valorant' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* Agent & Map Selector */}
          <div className="glass-card p-6 rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-950/40 via-slate-900 to-val-red/20 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-purple-400 tracking-widest block">
                  Valorant // Canlı Yetenek & Can Hatırlatıcısı
                </span>
                <h4 className="text-xl font-black text-white font-['Teko'] uppercase tracking-wider">
                  Ajanını Seç, Canlı Durumsal Hatırlatmaları Al
                </h4>
              </div>

              <button
                onClick={() => speakAdvice(valAdvice.speak)}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 transition shadow-[0_0_15px_rgba(168,85,247,0.4)]"
              >
                {isSpeaking ? <Volume2 className="w-4 h-4 animate-pulse text-yellow-300" /> : <Play className="w-4 h-4" />}
                <span>{isSpeaking ? 'Koç Konuşuyor...' : 'Sesli Hatırlatmayı Dinle (TR)'}</span>
              </button>
            </div>

            {/* Ajan Seçimi */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block">
                Oynadığınız Ajan:
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {valAgents.map((ag) => (
                  <button
                    key={ag}
                    onClick={() => setValAgent(ag)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                      valAgent === ag
                        ? 'bg-purple-600 text-white shadow-[0_0_12px_rgba(168,85,247,0.4)] font-black scale-105'
                        : 'bg-black/50 text-slate-400 hover:text-white border border-white/5'
                    }`}
                  >
                    {ag}
                  </button>
                ))}
              </div>
            </div>

            {/* Harita Seçimi */}
            <div className="space-y-1.5 pt-1 border-t border-white/5">
              <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block">
                Harita:
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {valMaps.map((m) => (
                  <button
                    key={m}
                    onClick={() => setValMap(m)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                      valMap === m
                        ? 'bg-val-red text-white shadow-[0_0_10px_rgba(255,70,85,0.4)]'
                        : 'bg-black/40 text-slate-400 hover:text-white border border-white/5'
                    }`}
                  >
                    {m === 'Abyss' ? '🕳️ Abyss (Yeni)' : m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* CRITICAL REAL-TIME SITUATIONAL ALERT (Reyna Can Çekme, Clove Sis vb.) */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-purple-950/60 via-[#180e22] to-black border border-purple-500/40 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-purple-400 animate-ping" />
                <span className="text-xs font-black uppercase text-purple-300 tracking-wider">
                  {valAgent} Canlı Durum Analizi:
                </span>
              </div>

              <button
                onClick={() => speakAdvice(valAdvice.speak)}
                className="text-[11px] text-purple-300 hover:text-white bg-purple-500/20 border border-purple-500/30 px-3 py-1 rounded-lg transition flex items-center gap-1.5"
              >
                <Volume2 className="w-3.5 h-3.5 text-yellow-400" />
                <span>Sesli Tekrar Dinle</span>
              </button>
            </div>

            <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-start gap-3">
              <Zap className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-0.5 animate-bounce" />
              <div className="space-y-1">
                <h4 className="text-base font-black text-white tracking-wide">
                  {valAdvice.title}
                </h4>
                <p className="text-xs text-purple-200 leading-relaxed">
                  {valAdvice.desc}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-black/60 border border-white/5 text-xs flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-yellow-400 flex-shrink-0" />
              <p className="text-slate-300 leading-relaxed">
                <strong className="text-yellow-400">Pro İpucu: </strong>
                {valAdvice.tip}
              </p>
            </div>
          </div>

          {/* ROUND ECONOMY & FORCE-BUY WARNING */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-950/40 via-red-950/20 to-black border border-amber-500/40 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Coins className="w-5 h-5 text-amber-400 animate-bounce" />
                <h4 className="text-sm font-black text-amber-300 uppercase tracking-wide">
                  Canlı Round Ekonomi & Satın Alma Uyarısı (Eco / Force Buy Advisor)
                </h4>
              </div>
              <button
                onClick={() => speakAdvice("Dikkat! Takım bütçesi düşük, lütfen bu rauntta silah satın almayın, eco kalın!")}
                className="text-[10px] text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-lg flex items-center gap-1 hover:bg-amber-500/20 transition"
              >
                <Volume2 className="w-3 h-3 text-amber-400" />
                <span>Sesli Uyar</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-black/60 border border-amber-500/20 space-y-2">
                <div className="flex items-center gap-2 text-amber-400 font-bold">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span>ECO KALINMASI GEREKİRKEN SİLAH ALMA UYARISI</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  ⚠️ <strong>Dikkat:</strong> Takım parası ortalama <strong>2.100 Kredi</strong> seviyesindeyken Vandal çekmek maçı kaybettirir! Bu rauntta <strong>Classic veya Ghost ile Eco kalın</strong>. Bir sonraki rauntta tüm takım 4.400+ Kredi ile Tam Vandal + Ağır Zırh çekebilmelidir.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-black/60 border border-emerald-500/20 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>BONUS ROUND STRATEJİSİ</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  ✅ <strong>Pro Kuralı:</strong> 2. raundu Spectre veya Stinger ile kazandıysanız, 3. rauntta silahınızı satmayın veya Vandal çekmeyin. Bonusu düşürmeden oynayın; 4. rauntta devasa bir ekonomi avantajı elde edin.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
