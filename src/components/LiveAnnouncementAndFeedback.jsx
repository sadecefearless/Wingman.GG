import React, { useState, useEffect } from 'react';
import { Megaphone, MessageSquarePlus, X, Send, CheckCircle2 } from 'lucide-react';
import { APP_CONFIG } from '../config';

export default function LiveAnnouncementAndFeedback({ license, lang = 'tr' }) {
  const isEn = lang === 'en';
  const [announcement, setAnnouncement] = useState(null);
  const [annDismissed, setAnnDismissed] = useState(false);

  const [fbOpen, setFbOpen] = useState(false);
  const [fbCategory, setFbCategory] = useState('Öneri');
  const [fbMessage, setFbMessage] = useState('');
  const [fbSender, setFbSender] = useState(() => license?.googleEmail || '');
  const [fbSending, setFbSending] = useState(false);
  const [fbDone, setFbDone] = useState('');
  const [fbError, setFbError] = useState('');

  useEffect(() => {
    const base = (APP_CONFIG.BACKEND_URL || '').replace(/\/+$/, '');
    fetch(`${base}/api/license`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'get-announcement' })
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.announcement?.active && data.announcement.text) {
          setAnnouncement(data.announcement);
        }
      })
      .catch(() => {});

    // Lightweight visit counter for Admin Live Analytics
    fetch(`${base}/api/license`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'track-event', event: 'visit' })
    }).catch(() => {});
  }, []);

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!fbMessage.trim()) return;
    setFbSending(true);
    setFbError('');
    setFbDone('');
    try {
      const base = (APP_CONFIG.BACKEND_URL || '').replace(/\/+$/, '');
      const res = await fetch(`${base}/api/license`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit-feedback',
          category: fbCategory,
          sender: fbSender || license?.googleEmail || 'Anonim',
          message: fbMessage.trim()
        })
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setFbDone(isEn ? 'Sent to WINGMAN.GG Admin Panel!' : 'Mesajın doğrudan WINGMAN.GG yönetimine iletildi!');
        setFbMessage('');
        setTimeout(() => {
          setFbOpen(false);
          setFbDone('');
        }, 1800);
      } else {
        setFbError(data.error || 'Gönderilemedi.');
      }
    } catch {
      setFbError(isEn ? 'Connection error.' : 'Sunucuya ulaşılamadı.');
    } finally {
      setFbSending(false);
    }
  };

  const toneClass =
    announcement?.tone === 'red'
      ? 'bg-[#E63946]/20 border-[#E63946]/50 text-rose-100'
      : announcement?.tone === 'cyan'
      ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-100'
      : 'bg-[#E5A93C]/20 border-[#E5A93C]/50 text-amber-100';

  return (
    <>
      {/* Live Admin Announcement Banner */}
      {announcement && !annDismissed && (
        <div className={`fixed top-[92px] left-1/2 -translate-x-1/2 z-[72] max-w-2xl w-[calc(100%-24px)] px-4 py-2 rounded-xl border backdrop-blur-md shadow-2xl flex items-center justify-between gap-3 text-xs font-bold ${toneClass}`}>
          <div className="flex items-center gap-2 min-w-0">
            <Megaphone className="w-4 h-4 flex-shrink-0" />
            <span className="truncate sm:whitespace-normal">{announcement.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setAnnDismissed(true)}
            className="p-1 rounded hover:bg-white/10 flex-shrink-0 cursor-pointer"
            aria-label="Kapat"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Subtle Floating Feedback / Bug Report Button */}
      <button
        type="button"
        onClick={() => setFbOpen(true)}
        className="fixed bottom-16 lg:bottom-5 left-4 z-[70] px-3 py-2 rounded-xl bg-[#151921]/95 hover:bg-[#1C212B] border border-white/15 hover:border-cyan-400/50 text-slate-200 hover:text-white text-[11px] font-bold shadow-xl flex items-center gap-1.5 transition cursor-pointer"
      >
        <MessageSquarePlus className="w-3.5 h-3.5 text-cyan-400" />
        <span className="hidden sm:inline">{isEn ? 'Feedback / Bug' : 'Öneri / Hata Bildir'}</span>
      </button>

      {/* Feedback Modal */}
      {fbOpen && (
        <div
          className="fixed inset-0 z-[96] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setFbOpen(false)}
        >
          <form
            onSubmit={handleSubmitFeedback}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#151921] border border-white/15 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <MessageSquarePlus className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-black text-white">
                  {isEn ? 'Send Feedback / Report Bug' : 'Öneri veya Hata Bildir'}
                </h3>
              </div>
              <button type="button" onClick={() => setFbOpen(false)} className="p-1 text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {['Öneri', 'Hata / Bug', 'VIP Destek'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFbCategory(cat)}
                  className={`py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    fbCategory === cat ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' : 'bg-[#090B0E] border-white/10 text-slate-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={fbSender}
              onChange={(e) => setFbSender(e.target.value)}
              placeholder={isEn ? 'Your Discord / Email (Optional)' : 'Discord veya E-posta (Opsiyonel)'}
              className="w-full px-3 py-2 rounded-lg bg-[#090B0E] border border-white/10 text-xs text-white"
            />

            <textarea
              required
              rows={4}
              value={fbMessage}
              onChange={(e) => setFbMessage(e.target.value)}
              placeholder={isEn ? 'Tell us what feature you want or what bug you found...' : 'İstediğin özelliği veya gördüğün hatayı kısaca yaz...'}
              className="w-full px-3 py-2 rounded-lg bg-[#090B0E] border border-white/10 text-xs text-white resize-none"
            />

            {fbError && <div className="text-xs text-rose-400 font-bold">{fbError}</div>}
            {fbDone && (
              <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{fbDone}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={fbSending}
              className="w-full py-2.5 rounded-lg bg-[#E63946] hover:bg-[#CF2E3B] text-white text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{fbSending ? 'Gönderiliyor...' : isEn ? 'Send to Admin' : 'Yöneticiye Gönder'}</span>
            </button>
          </form>
        </div>
      )}
    </>
  );
}
