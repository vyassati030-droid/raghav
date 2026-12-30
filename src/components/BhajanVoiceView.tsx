import React, { useEffect, useState } from 'react';
import { Bell, Check, Copy, Music, Square, Volume2, Youtube } from 'lucide-react';
import { BABA_TEACHINGS, BHAJANS, VOICE_PERSONAS } from '../data/bhajansAndTeachings';
import {
  isTanpuraActive,
  playShankhTone,
  playTempleBell,
  toggleTanpura,
} from '../lib/audioEngine';
import {
  fetchTtsAudioUrl,
  playAudioUrl,
  speakWithBrowserHindi,
  stopAllVoicePlayback,
} from '../lib/voicePlayer';
import { YouTubeSection } from './YouTubeSection';

export const BhajanVoiceView: React.FC = () => {
  const [section, setSection] = useState<'youtube' | 'bhajan' | 'teaching'>('youtube');
  const [selectedVoice, setSelectedVoice] = useState<string>('Charon');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fallbackText, setFallbackText] = useState<{ id: string; text: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [tanpuraOn, setTanpuraOn] = useState(() => isTanpuraActive());

  useEffect(() => {
    return () => {
      stopAllVoicePlayback();
    };
  }, []);

  const handlePlay = async (id: string, text: string, mode: 'bhajan' | 'teaching') => {
    if (activeId === id) {
      stopAllVoicePlayback();
      setActiveId(null);
      return;
    }

    setErrorMsg(null);
    setFallbackText(null);
    setLoadingId(id);
    setActiveId(id);

    try {
      const url = await fetchTtsAudioUrl(text.replace(/\n/g, ' '), selectedVoice, mode);
      setLoadingId(null);
      playAudioUrl(
        url,
        () => setActiveId(null),
        (msg) => {
          setActiveId(null);
          setErrorMsg(msg);
          setFallbackText({ id, text: text.replace(/\n/g, ' ') });
        }
      );
    } catch (err) {
      setLoadingId(null);
      setActiveId(null);
      setErrorMsg(err instanceof Error ? err.message : 'भक्ति स्वर तैयार करने में समस्या आई।');
      setFallbackText({ id, text: text.replace(/\n/g, ' ') });
    }
  };

  const handleBrowserFallback = () => {
    if (!fallbackText) return;
    setErrorMsg(null);
    setActiveId(fallbackText.id);
    speakWithBrowserHindi(
      fallbackText.text,
      () => setActiveId(null),
      (msg) => {
        setActiveId(null);
        setErrorMsg(msg);
      }
    );
  };

  const handleCopy = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="border-b border-[var(--border-hairline)] pb-6">
        <h1 className="font-display text-3xl text-[var(--ink-primary)] md:text-4xl">
          YouTube बाबा वाणी, भजन एवं अमृत वचन
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--ink-muted)] md:text-base">
          यहाँ असली YouTube रिकॉर्डिंग सीधे सुनें, अपने मनपसंद YouTube भजन लिंक जोड़ें, और कैंची
          धाम के पारंपरिक भजनों व बाबा जी के उपदेशों का तंबूरा ध्वनि के साथ आनंद लें।
        </p>
      </div>

      {/* Mode Switch + Soundscape Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-xl bg-[var(--bg-muted)] p-1">
          <button
            type="button"
            onClick={() => setSection('youtube')}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              section === 'youtube'
                ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Youtube className="h-4 w-4 text-[var(--accent-saffron)]" />
            YouTube वाणी
          </button>
          <button
            type="button"
            onClick={() => setSection('bhajan')}
            className={`min-h-[42px] rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              section === 'bhajan'
                ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            भजन व आरती ({BHAJANS.length})
          </button>
          <button
            type="button"
            onClick={() => setSection('teaching')}
            className={`min-h-[42px] rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              section === 'teaching'
                ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            अमृत वचन ({BABA_TEACHINGS.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {section !== 'youtube' && (
            <select
              aria-label="भक्ति स्वर शैली"
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="min-h-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:border-[var(--accent-saffron)] focus:outline-none"
            >
              {VOICE_PERSONAS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={() => setTanpuraOn(toggleTanpura(!tanpuraOn))}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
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
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--ink-primary)] hover:bg-[var(--bg-muted)] whitespace-nowrap"
          >
            <Bell className="h-4 w-4 text-[var(--accent-saffron)]" />
            घंटी
          </button>
          <button
            type="button"
            onClick={playShankhTone}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--ink-primary)] hover:bg-[var(--bg-muted)] whitespace-nowrap"
          >
            <Volume2 className="h-4 w-4 text-[var(--accent-saffron)]" />
            शंख
          </button>
        </div>
      </div>

      {section === 'youtube' ? (
        <YouTubeSection />
      ) : (
        <>
          <p className="text-xs text-[var(--ink-muted)]">
            भजन व अमृत वचन में उपलब्ध {VOICE_PERSONAS.length} स्वर AI भक्ति पाठ स्वर हैं। असली
            YouTube आवाज़ सुनने के लिए ऊपर “YouTube वाणी” टैब चुनें।
          </p>

          {errorMsg && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--ink-muted)]">
              <span>{errorMsg}</span>
              {fallbackText && (
                <button
                  type="button"
                  onClick={handleBrowserFallback}
                  className="font-medium text-[var(--accent-saffron)] hover:underline whitespace-nowrap"
                >
                  ब्राउज़र हिंदी स्वर में सुनें
                </button>
              )}
            </div>
          )}

          {section === 'bhajan' ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {BHAJANS.map((bhajan) => {
                const isPlaying = activeId === bhajan.id && loadingId !== bhajan.id;
                const isLoading = loadingId === bhajan.id;
                return (
                  <article
                    key={bhajan.id}
                    className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 md:p-7"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                        <span className="font-medium text-[var(--accent-saffron)]">
                          {bhajan.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{bhajan.tradition}</span>
                        <span aria-hidden="true">·</span>
                        <span>{bhajan.durationHint}</span>
                      </div>
                      <h2 className="mt-2 font-display text-2xl text-[var(--ink-primary)]">
                        {bhajan.title}
                      </h2>
                      <p className="mt-4 whitespace-pre-line font-display text-lg leading-[1.8] text-[var(--ink-primary)]/90">
                        {bhajan.lyrics}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() =>
                          handlePlay(bhajan.id, `${bhajan.title}। ${bhajan.lyrics}`, 'bhajan')
                        }
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent-saffron)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-saffron-hover)] disabled:opacity-60 transition-colors"
                      >
                        {isPlaying ? <Square className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                        {isLoading ? 'स्वर तैयार हो रहा...' : isPlaying ? 'रोकें' : 'भक्ति स्वर में सुनें'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopy(bhajan.id, `${bhajan.title}\n\n${bhajan.lyrics}`)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] px-4 py-2 text-sm text-[var(--ink-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)] transition-colors"
                      >
                        {copiedId === bhajan.id ? (
                          <>
                            <Check className="h-4 w-4 text-[var(--accent-saffron)]" />
                            कॉपी हुआ
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" />
                            कॉपी
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {BABA_TEACHINGS.map((t, index) => {
                const isPlaying = activeId === t.id && loadingId !== t.id;
                const isLoading = loadingId === t.id;
                return (
                  <article
                    key={t.id}
                    className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 md:p-7"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                        <span className="tabular-nums">
                          उपदेश {String(index + 1).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[var(--accent-saffron)]">{t.theme}</span>
                      </div>
                      <blockquote className="mt-3 font-display text-2xl leading-snug text-[var(--ink-primary)]">
                        “{t.quote}”
                      </blockquote>
                      <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                        {t.reflection}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => handlePlay(t.id, `${t.quote} ${t.reflection}`, 'teaching')}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--bg-muted)] px-5 py-2.5 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-soft-text)] disabled:opacity-60 transition-colors"
                      >
                        {isPlaying ? (
                          <Square className="h-4 w-4 text-[var(--accent-saffron)]" />
                        ) : (
                          <Volume2 className="h-4 w-4 text-[var(--accent-saffron)]" />
                        )}
                        {isLoading ? 'स्वर तैयार हो रहा...' : isPlaying ? 'रोकें' : 'सुनें'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopy(t.id, `“${t.quote}”\n${t.reflection}`)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 px-3 text-sm text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                      >
                        {copiedId === t.id ? (
                          <>
                            <Check className="h-4 w-4 text-[var(--accent-saffron)]" />
                            कॉपी हुआ
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" />
                            कॉपी
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
