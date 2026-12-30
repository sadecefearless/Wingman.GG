import React, { useState, useEffect } from 'react';
import { BarChart3, CheckCircle2 } from 'lucide-react';
import { APP_CONFIG } from '../config';

const POLL_VOTED_KEY = 'wingman_poll_voted_id_v1';

export default function CommunityPollCard() {
  const [poll, setPoll] = useState(null);
  const [votedOption, setVotedOption] = useState('');
  const [voting, setVoting] = useState(false);

  useEffect(() => {
    const base = (APP_CONFIG.BACKEND_URL || '').replace(/\/+$/, '');
    fetch(`${base}/api/license`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'get-poll' })
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.poll) {
          setPoll(data.poll);
          try {
            const saved = JSON.parse(localStorage.getItem(POLL_VOTED_KEY) || '{}');
            if (saved.pollId === data.poll.id) setVotedOption(saved.optionId || '');
          } catch (_) {}
        }
      })
      .catch(() => {});
  }, []);

  if (!poll) return null;

  const totalVotes = Math.max(
    1,
    (poll.options || []).reduce((s, o) => s + (Number(o.votes) || 0), 0)
  );

  const handleVote = async (optionId) => {
    if (votedOption || voting) return;
    setVoting(true);
    try {
      const base = (APP_CONFIG.BACKEND_URL || '').replace(/\/+$/, '');
      const res = await fetch(`${base}/api/license`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'vote-poll', optionId })
      });
      const data = await res.json();
      if (res.ok && data.poll) {
        setPoll(data.poll);
        setVotedOption(optionId);
        try {
          localStorage.setItem(POLL_VOTED_KEY, JSON.stringify({ pollId: data.poll.id, optionId }));
        } catch (_) {}
      }
    } catch (_) {
    } finally {
      setVoting(false);
    }
  };

  return (
    <section className="p-4 sm:p-5 rounded-xl bg-[#131824]/90 border border-white/[0.09] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[#E5A93C]" />
          <span className="text-[11px] font-black uppercase tracking-wider text-[#E5A93C]">
            🗳️ Haftalık Topluluk Anketi
          </span>
        </div>
        <span className="text-[11px] text-slate-400 font-semibold">
          {totalVotes} Toplam Oy
        </span>
      </div>

      <h3 className="text-sm font-black text-white">{poll.question}</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {(poll.options || []).map((opt) => {
          const pct = Math.round(((Number(opt.votes) || 0) / totalVotes) * 100);
          const isPicked = votedOption === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={Boolean(votedOption) || voting}
              onClick={() => handleVote(opt.id)}
              className={`relative overflow-hidden text-left px-3.5 py-2.5 rounded-lg border transition cursor-pointer disabled:cursor-default ${
                isPicked
                  ? 'border-emerald-400/70 bg-emerald-500/10'
                  : 'border-white/10 bg-[#090B0E] hover:border-white/25'
              }`}
            >
              {votedOption && (
                <div
                  className={`absolute inset-y-0 left-0 transition-all duration-500 ${
                    isPicked ? 'bg-emerald-500/20' : 'bg-white/[0.06]'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              )}
              <div className="relative z-10 flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-100 flex items-center gap-1.5">
                  {isPicked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />}
                  <span>{opt.label}</span>
                </span>
                {votedOption && (
                  <span className="font-mono font-black text-[#E5A93C]">%{pct}</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
