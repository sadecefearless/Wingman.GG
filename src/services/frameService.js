// WINGMAN.GG Profile Frames & Badges Service
// Manages selectable esports profile frames with tier gating (Free / Monthly VIP / Annual Pro)

export const FRAME_STORAGE_KEY = 'wingman_profile_frame_id';

export const PROFILE_FRAMES = [
  {
    id: 'default',
    name: 'Standart Mat',
    nameEn: 'Matte Default',
    tier: 'free',
    tierLabel: 'Ücretsiz',
    tierLabelEn: 'Free',
    badge: '',
    desc: 'Sade ve temiz klasik Wingman.GG görünümü.',
    descEn: 'Clean classic Wingman.GG look.',
    ringClass: 'ring-1 ring-white/15 border-white/10',
    pillClass: 'border-white/10 bg-[#1C212B]',
    glowStyle: 'none',
    accentColor: '#94a3b8'
  },
  {
    id: 'crimson_pulse',
    name: 'Wingman Kızılı',
    nameEn: 'Wingman Crimson',
    tier: 'free',
    tierLabel: 'Ücretsiz',
    tierLabelEn: 'Free',
    badge: '🎯',
    desc: 'Google hesabıyla giriş yapan herkese açık klasik kızıl çerçeve.',
    descEn: 'Classic crimson frame free for all signed-in accounts.',
    ringClass: 'ring-2 ring-[#E63946] border-[#E63946]/60',
    pillClass: 'border-[#E63946]/60 bg-[#E63946]/10',
    glowStyle: '0 0 14px rgba(230, 57, 70, 0.45)',
    accentColor: '#E63946'
  },
  {
    id: 'cyber_cyan',
    name: 'Siber Neon',
    nameEn: 'Cyber Neon',
    tier: 'monthly',
    tierLabel: 'Aylık VIP',
    tierLabelEn: 'Monthly VIP',
    badge: '⚡ VIP',
    desc: 'Parlak siber mavi çerçeve ve elektrikli VIP rozeti.',
    descEn: 'Bright cyber-cyan border with electric VIP badge.',
    ringClass: 'ring-2 ring-cyan-400 border-cyan-300/70',
    pillClass: 'border-cyan-400/60 bg-cyan-500/10',
    glowStyle: '0 0 16px rgba(34, 211, 238, 0.5)',
    accentColor: '#22d3ee'
  },
  {
    id: 'emerald_vanguard',
    name: 'Vanguard Zümrüt',
    nameEn: 'Vanguard Emerald',
    tier: 'monthly',
    tierLabel: 'Aylık VIP',
    tierLabelEn: 'Monthly VIP',
    badge: '🛡️ VIP',
    desc: 'Zümrüt yeşili taktiksel çerçeve ve koruyucu rozet.',
    descEn: 'Emerald tactical frame with vanguard badge.',
    ringClass: 'ring-2 ring-emerald-400 border-emerald-300/70',
    pillClass: 'border-emerald-400/60 bg-emerald-500/10',
    glowStyle: '0 0 16px rgba(52, 211, 153, 0.45)',
    accentColor: '#34d399'
  },
  {
    id: 'phantom_violet',
    name: 'Phantom Mor',
    nameEn: 'Phantom Violet',
    tier: 'monthly',
    tierLabel: 'Aylık VIP',
    tierLabelEn: 'Monthly VIP',
    badge: '🔮 VIP',
    desc: 'Mor neon ışımalı gece modu özel VIP çerçevesi.',
    descEn: 'Violet neon night-mode VIP frame.',
    ringClass: 'ring-2 ring-purple-400 border-purple-300/70',
    pillClass: 'border-purple-400/60 bg-purple-500/10',
    glowStyle: '0 0 16px rgba(192, 132, 252, 0.5)',
    accentColor: '#c084fc'
  },
  {
    id: 'golden_crown',
    name: 'Altın Taç',
    nameEn: 'Golden Crown',
    tier: 'annual',
    tierLabel: 'Yıllık Pro',
    tierLabelEn: 'Annual Pro',
    badge: '👑 PRO',
    desc: 'Yıllık Pro üyelere özel Challenger altın çerçevesi ve taç rozeti.',
    descEn: 'Annual Pro exclusive Challenger gold frame and crown badge.',
    ringClass: 'ring-2 ring-[#E5A93C] border-amber-300',
    pillClass: 'border-[#E5A93C]/80 bg-[#E5A93C]/15',
    glowStyle: '0 0 18px rgba(229, 169, 60, 0.6)',
    accentColor: '#E5A93C'
  },
  {
    id: 'radiant_flame',
    name: 'Radiant Alevi',
    nameEn: 'Radiant Flame',
    tier: 'annual',
    tierLabel: 'Yıllık Pro',
    tierLabelEn: 'Annual Pro',
    badge: '🔥 RADIANT',
    desc: 'Ateş ve altın tonlu Radiant seviyesi prestij çerçevesi.',
    descEn: 'Fiery gold Radiant-tier prestige frame.',
    ringClass: 'ring-2 ring-orange-400 border-yellow-300',
    pillClass: 'border-orange-400/80 bg-gradient-to-r from-orange-500/15 to-amber-500/15',
    glowStyle: '0 0 20px rgba(251, 146, 60, 0.6)',
    accentColor: '#fb923c'
  },
  {
    id: 'obsidian_ace',
    name: 'Obsidyen Ace',
    nameEn: 'Obsidian Ace',
    tier: 'annual',
    tierLabel: 'Yıllık Pro',
    tierLabelEn: 'Annual Pro',
    badge: '💎 ACE',
    desc: 'Elmas parıltılı sınırlı seri Yıllık Pro çerçevesi.',
    descEn: 'Diamond-accent limited Annual Pro frame.',
    ringClass: 'ring-2 ring-sky-300 border-white/80',
    pillClass: 'border-sky-300/75 bg-sky-400/15',
    glowStyle: '0 0 20px rgba(125, 211, 252, 0.55)',
    accentColor: '#7dd3fc'
  }
];

export function isFrameUnlocked(frame, license) {
  if (!frame || frame.tier === 'free') return true;
  if (!license?.isPro) return false;
  if (frame.tier === 'monthly') return true;
  // Annual Pro check
  const tierStr = String(license.tier || '').toLowerCase();
  const isAnnual =
    tierStr.includes('yıllık') ||
    tierStr.includes('yillik') ||
    tierStr.includes('annual') ||
    tierStr.includes('pro') ||
    tierStr.includes('ömür') ||
    tierStr.includes('lifetime');
  return isAnnual;
}

export function getSavedFrameId() {
  try {
    return localStorage.getItem(FRAME_STORAGE_KEY) || 'default';
  } catch {
    return 'default';
  }
}

export function getActiveProfileFrame(license) {
  const savedId = getSavedFrameId();
  const found = PROFILE_FRAMES.find((f) => f.id === savedId) || PROFILE_FRAMES[0];
  if (license !== undefined && !isFrameUnlocked(found, license)) {
    return PROFILE_FRAMES[0];
  }
  return found;
}

export function saveProfileFrame(frameId) {
  try {
    localStorage.setItem(FRAME_STORAGE_KEY, frameId);
    window.dispatchEvent(new CustomEvent('wingman-frame-changed', { detail: { frameId } }));
  } catch (_) {}
}
