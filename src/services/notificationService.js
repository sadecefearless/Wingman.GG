import { formatRemainingTrial } from './licenseService';

const EVENTS_KEY = 'wingman_user_events_v1';
const READ_AT_KEY = 'wingman_notifs_read_at_v1';

function timeAgo(ts) {
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Az önce';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} dk önce`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} sa önce`;
  return `${Math.floor(hrs / 24)} gün önce`;
}

export function pushUserNotification({ title, desc }) {
  try {
    const existing = JSON.parse(localStorage.getItem(EVENTS_KEY) || '[]');
    const next = [
      { id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, title, desc, ts: Date.now(), unread: true },
      ...existing.filter((e) => e.title !== title || Date.now() - e.ts > 30000)
    ].slice(0, 12);
    localStorage.setItem(EVENTS_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('wingman:notif'));
  } catch {}
}

export function markAllUserNotificationsRead() {
  try {
    localStorage.setItem(READ_AT_KEY, String(Date.now()));
    const existing = JSON.parse(localStorage.getItem(EVENTS_KEY) || '[]');
    localStorage.setItem(
      EVENTS_KEY,
      JSON.stringify(existing.map((e) => ({ ...e, unread: false })))
    );
    window.dispatchEvent(new CustomEvent('wingman:notif'));
  } catch {}
}

export function getPersonalizedNotifications(license) {
  let readAt = 0;
  try {
    readAt = Number(localStorage.getItem(READ_AT_KEY) || '0');
  } catch {}

  const list = [];

  // 1. Live user-triggered events (LoL Auto-Rune/Item, Post-Match Summary, Referral Reward, etc.)
  try {
    const events = JSON.parse(localStorage.getItem(EVENTS_KEY) || '[]');
    for (const ev of events) {
      list.push({
        id: ev.id,
        title: ev.title,
        desc: ev.desc,
        time: timeAgo(ev.ts),
        unread: Boolean(ev.unread && ev.ts > readAt)
      });
    }
  } catch {}

  // 2. Personalized VIP / 3-Day Trial Status
  if (license?.isTrial && license?.trialExpiresAt) {
    list.push({
      id: 'sys-trial',
      title: `🎁 3 Günlük VIP Denemen Aktif`,
      desc: `Kalan süre: ${formatRemainingTrial(license.trialExpiresAt)}. Tüm VIP özellikler ve sesli AI Koç açık.`,
      time: 'Canlı',
      unread: readAt === 0
    });
  } else if (license?.isPro) {
    list.push({
      id: 'sys-vip',
      title: `👑 ${license.tier || 'VIP Üyelik'} Aktif`,
      desc: license.bonusDays
        ? `Davet ödülü dahil VIP erişimin aktif (${license.expires || 'Aktif'}).`
        : `Hesabın koruma altında. Aynı Wi-Fi veya Google hesabıyla telefonunda da kullanabilirsin.`,
      time: 'Aktif',
      unread: false
    });
  } else {
    list.push({
      id: 'sys-free',
      title: '⚡ Ücretsiz Plan — +7 Gün VIP Kazan',
      desc: 'Premium sekmesinden arkadaşını davet et, 3 arkadaşta anında +7 Gün Ücretsiz VIP kazan!',
      time: 'Öneri',
      unread: readAt === 0
    });
  }

  // 3. Last searched player personalized card
  try {
    const recents = JSON.parse(localStorage.getItem('wingman_recent_players_v1') || '[]');
    if (recents.length > 0) {
      const top = recents[0];
      list.push({
        id: 'sys-recent-player',
        title: `🎯 ${top.name}#${top.tag} Profilin Hazır`,
        desc: `Son rank: ${top.rank || 'Güncel'} — AI Koç analizin, 2D ısı haritan ve maç geçmişin güncel.`,
        time: 'Profilin',
        unread: false
      });
    } else {
      list.push({
        id: 'sys-search-hint',
        title: '🔍 Kendi Riot ID Profilini Ara',
        desc: 'Valorant veya LoL adını aratarak kişisel istatistiklerini ve sesli AI Koç analizini başlat.',
        time: 'Başlangıç',
        unread: false
      });
    }
  } catch {}

  // 4. Referral progress personalized card
  try {
    const ref = JSON.parse(localStorage.getItem('wingman_referral_v1') || '{"count":0}');
    const cnt = Number(ref.count || 0);
    list.push({
      id: 'sys-referral',
      title: `🤝 Arkadaşını Getir (${Math.min(cnt, 3)}/3)`,
      desc:
        cnt >= 3
          ? 'Tebrikler! +7 Gün Ücretsiz VIP ödülünü kazandın.'
          : `${3 - cnt} arkadaş daha davet et, anında +7 Gün Ücretsiz VIP kazan!`,
      time: 'Ödül',
      unread: false
    });
  } catch {}

  return list.slice(0, 8);
}
