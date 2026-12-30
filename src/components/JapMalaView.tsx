import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Bell, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { MALA_MANTRAS } from '../data/bhajansAndTeachings';
import { BABA_SMILING } from '../data/galleryData';
import { playBeadClick, playTempleBell } from '../lib/audioEngine';

interface MalaStats {
  currentBead: number;
  todayBeads: number;
  todayDate: string;
  totalBeads: number;
  totalMalas: number;
  sankalpTarget: number;
  selectedMantraId: string;
  soundEnabled: boolean;
}

interface JapMalaViewProps {
  stats: MalaStats;
  onUpdateStats: (next: MalaStats) => void;
}

const TOTAL_BEADS = 108;
const SANKALP_OPTIONS = [1, 3, 5, 11, 21];

export const JapMalaView: React.FC<JapMalaViewProps> = ({ stats, onUpdateStats }) => {
  const [pulse, setPulse] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const activeMantra = useMemo(
    () => MALA_MANTRAS.find((m) => m.id === stats.selectedMantraId) || MALA_MANTRAS[0],
    [stats.selectedMantraId]
  );

  const beadCoords = useMemo(() => {
    const cx = 180;
    const cy = 180;
    const radius = 148;
    const pts: Array<{ x: number; y: number; index: number }> = [];
    for (let i = 0; i < TOTAL_BEADS; i++) {
      const angle = ((i + 0.5) / TOTAL_BEADS) * Math.PI * 2 - Math.PI / 2;
      pts.push({
        x: cx + radius * Math.cos(angle),
        y: cy + radius * Math.sin(angle),
        index: i + 1,
      });
    }
    return pts;
  }, []);

  const handleAdvanceBead = useCallback(() => {
    setConfirmReset(false);
    setPulse(true);
    setTimeout(() => setPulse(false), 140);

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(14);
    }

    const nextBeadRaw = stats.currentBead + 1;
    const completed = nextBeadRaw >= TOTAL_BEADS;

    if (stats.soundEnabled) {
      if (completed) {
        playTempleBell();
      } else {
        playBeadClick();
      }
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const sameDay = stats.todayDate === todayStr;

    onUpdateStats({
      ...stats,
      todayDate: todayStr,
      currentBead: completed ? 0 : nextBeadRaw,
      todayBeads: (sameDay ? stats.todayBeads : 0) + 1,
      totalBeads: stats.totalBeads + 1,
      totalMalas: stats.totalMalas + (completed ? 1 : 0),
    });

    if (completed) {
      setJustCompleted(true);
      setTimeout(() => setJustCompleted(false), 4500);
    }
  }, [stats, onUpdateStats]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'BUTTON')
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        handleAdvanceBead();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleAdvanceBead]);

  const todayMalas = Math.floor(stats.todayBeads / TOTAL_BEADS);
  const progressPct = Math.round((stats.currentBead / TOTAL_BEADS) * 100);

  return (
    <div className="space-y-10 pb-12">
      <div className="border-b border-[var(--border-hairline)] pb-6">
        <h1 className="font-display text-3xl text-[var(--ink-primary)] md:text-4xl">
          १०८ रुद्राक्ष डिजिटल जप माला
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--ink-muted)] md:text-base">
          बाबा जी के शांत दर्शन के साथ बीच के घेरे पर टैप करें (या Space दबाएँ)। १०८ मनके पूर्ण
          होने पर मंदिर की घंटी बजेगी।
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Sacred Rudraksha Mala Ring */}
        <div className="flex flex-col items-center rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm md:p-10 lg:col-span-7">
          {justCompleted && (
            <div className="mb-4 rounded-xl bg-[var(--accent-soft)] px-5 py-2.5 text-center text-sm font-medium text-[var(--accent-soft-text)]">
              आपकी एक पूर्ण १०८ जप माला संपन्न हुई। जय श्री राम।
            </div>
          )}

          <div className="relative flex w-full max-w-[370px] items-center justify-center">
            <svg viewBox="0 0 360 360" className="h-auto w-full select-none" aria-hidden="true">
              <defs>
                <radialGradient id="beadDone" cx="35%" cy="35%" r="70%">
                  <stop offset="0%" stopColor="#B87333" />
                  <stop offset="100%" stopColor="#5C2E0E" />
                </radialGradient>
                <radialGradient id="beadIdle" cx="35%" cy="35%" r="70%">
                  <stop offset="0%" stopColor="#E6DAC8" />
                  <stop offset="100%" stopColor="#BBA890" />
                </radialGradient>
                <radialGradient id="beadActive" cx="35%" cy="35%" r="70%">
                  <stop offset="0%" stopColor="#FCD34D" />
                  <stop offset="100%" stopColor="#B45309" />
                </radialGradient>
              </defs>
              <circle cx="180" cy="180" r="148" fill="none" stroke="#C5B096" strokeWidth="1.8" />
              {beadCoords.map((pt) => {
                const isDone = pt.index <= stats.currentBead;
                const isCurrent = pt.index === stats.currentBead;
                return (
                  <circle
                    key={pt.index}
                    cx={pt.x}
                    cy={pt.y}
                    r={isCurrent ? 6.6 : 4.2}
                    fill={isCurrent ? 'url(#beadActive)' : isDone ? 'url(#beadDone)' : 'url(#beadIdle)'}
                  />
                );
              })}
              {/* Guru Meru Bead */}
              <circle cx="180" cy="19" r="10.5" fill="url(#beadDone)" stroke="#FDE68A" strokeWidth="2" />
              <line x1="180" y1="29" x2="180" y2="38" stroke="#78350F" strokeWidth="2.5" />
            </svg>

            {/* Center Tap Surface with subtle Baba Darshan background */}
            <button
              type="button"
              onClick={handleAdvanceBead}
              aria-label={`मनका जपें। वर्तमान संख्या ${stats.currentBead} में से 108`}
              className={`group absolute flex h-[236px] w-[236px] flex-col items-center justify-center overflow-hidden rounded-full border-2 border-[var(--border-hairline)] text-center shadow-inner transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-saffron)] ${
                pulse ? 'scale-95' : 'scale-100'
              }`}
            >
              <img
                src={BABA_SMILING}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/45 transition-opacity group-hover:from-black/80" />
              <div className="relative z-10 flex flex-col items-center px-5 text-white">
                <span className="text-[11px] text-amber-200">{activeMantra.subtitle}</span>
                <span className="mt-1 font-display text-6xl tabular-nums leading-none drop-shadow">
                  {String(stats.currentBead).padStart(3, '0')}
                </span>
                <span className="mt-1 text-xs text-white/80 tabular-nums">
                  / 108 · {progressPct}%
                </span>
                <span className="mt-3 max-w-[170px] font-display text-base leading-snug text-amber-100">
                  {activeMantra.text}
                </span>
              </div>
            </button>
          </div>

          {/* Controls */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onUpdateStats({ ...stats, soundEnabled: !stats.soundEnabled })}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2 text-sm text-[var(--ink-primary)] hover:bg-[var(--bg-muted)] transition-colors"
            >
              {stats.soundEnabled ? (
                <Volume2 className="h-4 w-4 text-[var(--accent-saffron)]" />
              ) : (
                <VolumeX className="h-4 w-4 text-[var(--ink-muted)]" />
              )}
              {stats.soundEnabled ? 'ध्वनि चालू' : 'ध्वनि बंद'}
            </button>

            <button
              type="button"
              onClick={playTempleBell}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2 text-sm text-[var(--ink-primary)] hover:bg-[var(--bg-muted)] transition-colors"
            >
              <Bell className="h-4 w-4 text-[var(--accent-saffron)]" />
              घंटी बजाएँ
            </button>

            {confirmReset ? (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStats({ ...stats, currentBead: 0 });
                    setConfirmReset(false);
                    setJustCompleted(false);
                  }}
                  className="min-h-[44px] rounded-xl bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 transition-colors"
                >
                  हाँ, शून्य करें
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[44px] rounded-xl border border-[var(--border-hairline)] px-3 py-2 text-sm text-[var(--ink-muted)] hover:bg-[var(--bg-muted)]"
                >
                  रद्द करें
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2 text-sm text-[var(--ink-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)] transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                रीसेट करें
              </button>
            )}
          </div>
        </div>

        {/* Right Side Panel */}
        <div className="space-y-6 lg:col-span-5">
          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
            <div>
              <p className="text-xs text-[var(--ink-muted)]">आज के मनके</p>
              <p className="mt-1 font-display text-3xl text-[var(--ink-primary)] tabular-nums">
                {stats.todayBeads}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--ink-muted)]">आज की पूर्ण माला</p>
              <p className="mt-1 font-display text-3xl text-[var(--accent-saffron)] tabular-nums">
                {todayMalas} / {stats.sankalpTarget}
              </p>
            </div>
            <div className="border-t border-[var(--border-hairline)] pt-4">
              <p className="text-xs text-[var(--ink-muted)]">कुल मनके (सभी दिन)</p>
              <p className="mt-1 font-display text-2xl text-[var(--ink-primary)] tabular-nums">
                {stats.totalBeads}
              </p>
            </div>
            <div className="border-t border-[var(--border-hairline)] pt-4">
              <p className="text-xs text-[var(--ink-muted)]">कुल पूर्ण मालाएँ</p>
              <p className="mt-1 font-display text-2xl text-[var(--ink-primary)] tabular-nums">
                {stats.totalMalas}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
            <h2 className="font-display text-xl text-[var(--ink-primary)]">जप मंत्र चुनें</h2>
            <div className="mt-4 divide-y divide-[var(--border-hairline)]">
              {MALA_MANTRAS.map((m) => {
                const selected = m.id === stats.selectedMantraId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onUpdateStats({ ...stats, selectedMantraId: m.id })}
                    className={`flex w-full min-h-[52px] items-center justify-between gap-3 py-3 text-left transition-colors ${
                      selected
                        ? 'text-[var(--accent-saffron)]'
                        : 'text-[var(--ink-primary)] hover:text-[var(--accent-saffron)]'
                    }`}
                  >
                    <div>
                      <p className="font-display text-lg">{m.text}</p>
                      <p className="text-xs text-[var(--ink-muted)]">{m.subtitle}</p>
                    </div>
                    <span className="text-xs font-medium shrink-0">
                      {selected ? 'चयनित' : 'चुनें'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
            <h2 className="font-display text-xl text-[var(--ink-primary)]">दैनिक माला संकल्प</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {SANKALP_OPTIONS.map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => onUpdateStats({ ...stats, sankalpTarget: count })}
                  className={`min-h-[44px] min-w-[60px] rounded-xl px-4 py-2 text-sm font-medium transition-colors tabular-nums ${
                    stats.sankalpTarget === count
                      ? 'bg-[var(--accent-saffron)] text-white'
                      : 'border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:bg-[var(--bg-muted)]'
                  }`}
                >
                  {count} माला
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
