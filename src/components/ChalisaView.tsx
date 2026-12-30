import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  List,
  Music,
  Play,
  Square,
  Volume2,
} from 'lucide-react';
import { HANUMAN_CHALISA } from '../data/hanumanChalisa';
import { BABA_HANUMAN, HANUMAN_SHRINE } from '../data/galleryData';
import { VOICE_PERSONAS } from '../data/bhajansAndTeachings';
import { isTanpuraActive, playTempleBell, toggleTanpura } from '../lib/audioEngine';
import {
  fetchTtsAudioUrl,
  playAudioUrl,
  speakWithBrowserHindi,
  stopAllVoicePlayback,
} from '../lib/voicePlayer';

const PATH_COUNT_KEY = 'kainchi_chalisa_paths';

export const ChalisaView: React.FC = () => {
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedVoice, setSelectedVoice] = useState<string>('Fenrir');
  const [showMeaning, setShowMeaning] = useState(true);
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [tanpuraOn, setTanpuraOn] = useState(() => isTanpuraActive());
  const [pathsCompleted, setPathsCompleted] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(PATH_COUNT_KEY) || '0') || 0;
    } catch {
      return 0;
    }
  });

  const playingAllRef = useRef(false);
  const activeAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    playingAllRef.current = isPlayingAll;
  }, [isPlayingAll]);

  useEffect(() => {
    return () => {
      playingAllRef.current = false;
      activeAbortRef.current?.abort();
      stopAllVoicePlayback();
    };
  }, []);

  const incrementPath = useCallback(() => {
    setPathsCompleted((prev) => {
      const next = prev + 1;
      try {
        localStorage.setItem(PATH_COUNT_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
    playTempleBell();
  }, []);

  const stopRecitation = useCallback(() => {
    playingAllRef.current = false;
    setIsPlayingAll(false);
    setIsSpeaking(false);
    setLoading(false);
    activeAbortRef.current?.abort();
    stopAllVoicePlayback();
  }, []);

  const playVerse = useCallback(
    async (idx: number, autoContinue: boolean) => {
      const verse = HANUMAN_CHALISA[idx];
      if (!verse) {
        stopRecitation();
        return;
      }

      activeAbortRef.current?.abort();
      const controller = new AbortController();
      activeAbortRef.current = controller;

      setCurrentIdx(idx);
      setVoiceError(null);
      setLoading(true);
      setIsSpeaking(true);
      setIsPlayingAll(autoContinue);
      playingAllRef.current = autoContinue;

      try {
        const url = await fetchTtsAudioUrl(
          verse.text.replace(/\n/g, ' '),
          selectedVoice,
          'chalisa',
          controller.signal
        );
        if (controller.signal.aborted) return;
        setLoading(false);
        playAudioUrl(
          url,
          () => {
            if (autoContinue && playingAllRef.current) {
              if (idx + 1 < HANUMAN_CHALISA.length) {
                playVerse(idx + 1, true);
              } else {
                stopRecitation();
                incrementPath();
              }
            } else {
              setIsSpeaking(false);
            }
          },
          (msg) => {
            setVoiceError(msg);
            setIsSpeaking(false);
            setIsPlayingAll(false);
          }
        );
      } catch (err) {
        if (controller.signal.aborted) return;
        setLoading(false);
        setIsSpeaking(false);
        setIsPlayingAll(false);
        playingAllRef.current = false;
        setVoiceError(
          err instanceof Error ? err.message : 'भक्ति स्वर पाठ तैयार करने में समस्या आई।'
        );
      }
    },
    [selectedVoice, stopRecitation, incrementPath]
  );

  const handleBrowserFallback = (startIdx: number) => {
    setVoiceError(null);
    const speakNext = (i: number) => {
      const verse = HANUMAN_CHALISA[i];
      if (!verse) {
        stopRecitation();
        return;
      }
      setCurrentIdx(i);
      setIsSpeaking(true);
      setIsPlayingAll(true);
      playingAllRef.current = true;
      speakWithBrowserHindi(
        verse.text.replace(/\n/g, ' '),
        () => {
          if (playingAllRef.current && i + 1 < HANUMAN_CHALISA.length) {
            speakNext(i + 1);
          } else {
            stopRecitation();
          }
        },
        (msg) => {
          setVoiceError(msg);
          stopRecitation();
        }
      );
    };
    speakNext(startIdx);
  };

  const verse = HANUMAN_CHALISA[currentIdx];
  const progressPct = Math.round(((currentIdx + 1) / HANUMAN_CHALISA.length) * 100);

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl text-[var(--ink-primary)] md:text-4xl">
            हनुमान चालीसा — ऑडियो एवं छंद दर्शन
          </h1>
          <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
            एक बार में एक पावन छंद या संपूर्ण पाठ सुनें · पूर्ण पाठ:{' '}
            <span className="font-medium text-[var(--ink-primary)] tabular-nums">
              {pathsCompleted}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center rounded-xl bg-[var(--bg-muted)] p-1">
            <button
              type="button"
              onClick={() => setViewMode('card')}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'card'
                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              पावन कार्ड
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'list'
                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              सभी 43 छंद
            </button>
          </div>
          <button
            type="button"
            onClick={incrementPath}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-muted)] transition-colors whitespace-nowrap"
          >
            <CheckCircle2 className="h-4 w-4 text-[var(--accent-saffron)]" />
            पाठ पूर्ण दर्ज करें
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center gap-2">
          {isSpeaking ? (
            <button
              type="button"
              onClick={stopRecitation}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent-saffron)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-saffron-hover)] transition-colors whitespace-nowrap"
            >
              <Square className="h-4 w-4" />
              पाठ रोकें
            </button>
          ) : (
            <button
              type="button"
              onClick={() => playVerse(currentIdx, true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent-saffron)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-saffron-hover)] transition-colors whitespace-nowrap"
            >
              <Play className="h-4 w-4" />
              यहाँ से पाठ सुनें
            </button>
          )}
          <button
            type="button"
            onClick={() => setTanpuraOn(toggleTanpura(!tanpuraOn))}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
              tanpuraOn
                ? 'border-[var(--accent-saffron)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:bg-[var(--bg-muted)]'
            }`}
          >
            <Music className="h-4 w-4" />
            {tanpuraOn ? 'तंबूरा बंद' : 'तंबूरा'}
          </button>
          <button
            type="button"
            onClick={playTempleBell}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2 text-sm text-[var(--ink-primary)] hover:bg-[var(--bg-muted)] transition-colors"
          >
            <Bell className="h-4 w-4 text-[var(--accent-saffron)]" />
            घंटी
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="भक्ति स्वर"
            value={selectedVoice}
            onChange={(e) => setSelectedVoice(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:border-[var(--accent-saffron)] focus:outline-none"
          >
            {VOICE_PERSONAS.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowMeaning((s) => !s)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--ink-primary)] hover:bg-[var(--bg-muted)]"
          >
            <BookOpen className="h-4 w-4 text-[var(--accent-saffron)]" />
            {showMeaning ? 'भावार्थ छुपाएँ' : 'भावार्थ दिखाएँ'}
          </button>
        </div>
      </div>

      {voiceError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--ink-muted)]">
          <span>{voiceError}</span>
          <button
            type="button"
            onClick={() => handleBrowserFallback(currentIdx)}
            className="font-medium text-[var(--accent-saffron)] hover:underline whitespace-nowrap"
          >
            ब्राउज़र हिंदी स्वर में सुनें
          </button>
        </div>
      )}

      {viewMode === 'card' ? (
        /* Illuminated Single-Verse Sanctum Card */
        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-sm lg:grid-cols-12">
          <div className="relative min-h-[260px] lg:col-span-5">
            <img
              src={currentIdx % 2 === 0 ? BABA_HANUMAN : HANUMAN_SHRINE}
              alt="श्री हनुमान जी एवं बाबा भाव दर्शन"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <p className="text-xs text-amber-200">
                छंद {currentIdx + 1} / {HANUMAN_CHALISA.length} · {progressPct}% पूर्ण
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/25">
                <div
                  className="h-full bg-amber-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between p-7 md:p-10 lg:col-span-7">
            <div>
              <p className="text-xs font-medium text-[var(--accent-saffron)]">{verse.label}</p>
              <p
                key={verse.label}
                className="animate-darshan mt-4 whitespace-pre-line font-display text-2xl leading-[1.7] text-[var(--ink-primary)] md:text-3xl"
              >
                {verse.text}
              </p>
              {showMeaning && (
                <p className="mt-5 border-t border-[var(--border-hairline)] pt-5 text-sm leading-relaxed text-[var(--ink-muted)] md:text-base">
                  {verse.meaning}
                </p>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 pt-4">
              <button
                type="button"
                disabled={loading}
                onClick={() => (isSpeaking ? stopRecitation() : playVerse(currentIdx, false))}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[var(--bg-muted)] px-5 py-2.5 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-soft-text)] transition-colors"
              >
                {isSpeaking && !loading ? (
                  <Square className="h-4 w-4 text-[var(--accent-saffron)]" />
                ) : (
                  <Volume2 className="h-4 w-4 text-[var(--accent-saffron)]" />
                )}
                {loading ? 'तैयार हो रहा...' : isSpeaking ? 'रोकें' : 'यह छंद सुनें'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex min-h-[46px] items-center gap-1 rounded-xl border border-[var(--border-hairline)] px-4 py-2 text-sm text-[var(--ink-primary)] hover:bg-[var(--bg-muted)] disabled:opacity-40 transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                  पिछला
                </button>
                <button
                  type="button"
                  disabled={currentIdx >= HANUMAN_CHALISA.length - 1}
                  onClick={() => setCurrentIdx((i) => Math.min(HANUMAN_CHALISA.length - 1, i + 1))}
                  className="inline-flex min-h-[46px] items-center gap-1 rounded-xl bg-[var(--accent-saffron)] px-5 py-2 text-sm font-medium text-white hover:bg-[var(--accent-saffron-hover)] disabled:opacity-40 transition-colors"
                >
                  अगला
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Optional Full List View */
        <div className="mx-auto max-w-3xl divide-y divide-[var(--border-hairline)] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 md:px-10">
          {HANUMAN_CHALISA.map((v, idx) => (
            <div
              key={`${v.kind}-${v.id}`}
              className={`flex items-start justify-between gap-4 py-5 ${
                idx === currentIdx ? 'text-[var(--accent-saffron)]' : ''
              }`}
            >
              <div className="flex-1">
                <p className="text-xs font-medium text-[var(--accent-saffron)]">{v.label}</p>
                <p className="mt-1.5 whitespace-pre-line font-display text-xl leading-[1.65] text-[var(--ink-primary)]">
                  {v.text}
                </p>
                {showMeaning && (
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">{v.meaning}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setViewMode('card');
                  playVerse(idx, false);
                }}
                aria-label={`${v.label} सुनें`}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--accent-saffron)] hover:bg-[var(--bg-muted)]"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
