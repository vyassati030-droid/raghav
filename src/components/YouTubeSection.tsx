import React, { useEffect, useState } from 'react';
import { ExternalLink, Play, Plus, Trash2, Youtube } from 'lucide-react';

export interface SavedYouTubeItem {
  id: string;
  videoId: string;
  title: string;
  subtitle: string;
  isDefault?: boolean;
}

const YT_STORAGE_KEY = 'kainchi_saved_youtube_v1';

// Real verified archival recording found via web search (youtube.com/watch?v=Lxoet4PDgpQ)
const DEFAULT_YOUTUBE_ITEMS: SavedYouTubeItem[] = [
  {
    id: 'yt-real-ramram',
    videoId: 'Lxoet4PDgpQ',
    title: 'नीम करोली बाबा — राम राम जप (YouTube ऑडियो)',
    subtitle: 'महाराज जी की वास्तविक आवाज़ से जुड़ा प्रसिद्ध YouTube रिकॉर्डिंग संग्रह',
    isDefault: true,
  },
];

const QUICK_SEARCHES = [
  {
    label: 'बाबा जी रियल वॉइस',
    url: 'https://www.youtube.com/results?search_query=Neem+Karoli+Baba+real+voice+Ram+Ram',
  },
  {
    label: 'कैंची धाम भजन',
    url: 'https://www.youtube.com/results?search_query=Kainchi+Dham+bhajan+kirtan',
  },
  {
    label: 'कैंची धाम आश्रम आरती',
    url: 'https://www.youtube.com/results?search_query=Kainchi+Dham+aarti+live',
  },
  {
    label: 'राम नाम अखंड धुन',
    url: 'https://www.youtube.com/results?search_query=Neem+Karoli+Baba+Ram+dhun',
  },
];

export function extractYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = url.pathname.slice(1).split('/')[0];
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host.endsWith('youtube.com')) {
      const v = url.searchParams.get('v');
      if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
      const parts = url.pathname.split('/').filter(Boolean);
      const markerIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live');
      if (markerIdx >= 0 && parts[markerIdx + 1] && /^[A-Za-z0-9_-]{11}$/.test(parts[markerIdx + 1])) {
        return parts[markerIdx + 1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

export const YouTubeSection: React.FC = () => {
  const [items, setItems] = useState<SavedYouTubeItem[]>(() => {
    try {
      const raw = localStorage.getItem(YT_STORAGE_KEY);
      if (!raw) return DEFAULT_YOUTUBE_ITEMS;
      const parsed = JSON.parse(raw) as SavedYouTubeItem[];
      const hasDefault = parsed.some((p) => p.videoId === 'Lxoet4PDgpQ');
      return hasDefault ? parsed : [...DEFAULT_YOUTUBE_ITEMS, ...parsed];
    } catch {
      return DEFAULT_YOUTUBE_ITEMS;
    }
  });

  const [activeVideoId, setActiveVideoId] = useState<string>('Lxoet4PDgpQ');
  const [urlInput, setUrlInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [formMsg, setFormMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(YT_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  const activeItem = items.find((i) => i.videoId === activeVideoId) || items[0];

  const handleAddYouTube = (e: React.FormEvent) => {
    e.preventDefault();
    setFormMsg(null);
    const id = extractYouTubeVideoId(urlInput);
    if (!id) {
      setFormMsg('कृपया सही YouTube लिंक डालें (जैसे youtube.com/watch?v=... या youtu.be/...)');
      return;
    }
    const existing = items.find((x) => x.videoId === id);
    if (existing) {
      setActiveVideoId(id);
      setUrlInput('');
      setTitleInput('');
      setFormMsg('यह वीडियो पहले से आपकी सूची में है — अब चल रहा है।');
      return;
    }
    const nextItem: SavedYouTubeItem = {
      id: `yt-${Date.now()}`,
      videoId: id,
      title: titleInput.trim() || 'आपका जोड़ा गया YouTube भजन / वाणी',
      subtitle: 'आपकी निजी YouTube प्लेलिस्ट',
    };
    setItems((prev) => [nextItem, ...prev]);
    setActiveVideoId(id);
    setUrlInput('');
    setTitleInput('');
    setFormMsg('YouTube ऑडियो/वीडियो आपकी सूची में जुड़ गया।');
  };

  const handleDelete = (itemId: string, videoId: string) => {
    setItems((prev) => {
      const next = prev.filter((x) => x.id !== itemId);
      if (activeVideoId === videoId && next.length > 0) {
        setActiveVideoId(next[0].videoId);
      }
      return next;
    });
  };

  return (
    <div className="space-y-8">
      {/* Main Embedded Real YouTube Player */}
      {activeItem && (
        <div className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="aspect-video w-full bg-black">
            <iframe
              key={activeItem.videoId}
              src={`https://www.youtube-nocookie.com/embed/${activeItem.videoId}?rel=0&modestbranding=1`}
              title={activeItem.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
          <div className="flex flex-col justify-between gap-3 p-5 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-medium text-[var(--accent-saffron)]">
                असली YouTube ऑडियो / वीडियो प्लेयर
              </p>
              <h2 className="mt-1 font-display text-2xl text-[var(--ink-primary)]">
                {activeItem.title}
              </h2>
              <p className="mt-0.5 text-sm text-[var(--ink-muted)]">{activeItem.subtitle}</p>
            </div>
            <a
              href={`https://www.youtube.com/watch?v=${activeItem.videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-muted)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--accent-saffron)] transition-colors whitespace-nowrap"
            >
              <ExternalLink className="h-4 w-4 text-[var(--accent-saffron)]" />
              YouTube पर खोलें
            </a>
          </div>
        </div>
      )}

      {/* Quick Search Links to Real YouTube Recordings */}
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
        <div className="flex items-center gap-2">
          <Youtube className="h-5 w-5 text-[var(--accent-saffron)]" />
          <h3 className="font-display text-xl text-[var(--ink-primary)]">
            YouTube से अन्य वास्तविक आवाज़ें व भजन खोजें
          </h3>
        </div>
        <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
          नीचे किसी भी बटन से YouTube पर वास्तविक रिकॉर्डिंग खोजें, उसका लिंक कॉपी करें और नीचे
          जोड़कर सीधे इसी ऐप के अंदर सुनें।
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {QUICK_SEARCHES.map((s) => (
            <a
              key={s.label}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--accent-saffron)] hover:text-[var(--accent-saffron)] transition-colors whitespace-nowrap"
            >
              {s.label}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ))}
        </div>
      </div>

      {/* Add Your Own YouTube Link Form */}
      <form
        onSubmit={handleAddYouTube}
        className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4"
      >
        <h3 className="font-display text-xl text-[var(--ink-primary)]">
          अपनी पसंद का YouTube लिंक यहाँ जोड़ें
        </h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="YouTube लिंक पेस्ट करें (जैसे https://youtu.be/...)"
            className="min-h-[46px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 focus:border-[var(--accent-saffron)] focus:outline-none md:col-span-6"
          />
          <input
            type="text"
            value={titleInput}
            onChange={(e) => setTitleInput(e.target.value)}
            placeholder="शीर्षक (जैसे: बाबा जी की वाणी)"
            className="min-h-[46px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 focus:border-[var(--accent-saffron)] focus:outline-none md:col-span-4"
          />
          <button
            type="submit"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[var(--accent-saffron)] px-5 py-2 text-sm font-medium text-white hover:bg-[var(--accent-saffron-hover)] transition-colors md:col-span-2 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            जोड़ें
          </button>
        </div>
        {formMsg && <p className="text-sm text-[var(--accent-saffron)]">{formMsg}</p>}
      </form>

      {/* Saved Playlist */}
      <div className="divide-y divide-[var(--border-hairline)] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5">
        {items.map((item) => {
          const isCurrent = item.videoId === activeVideoId;
          return (
            <div key={item.id} className="flex items-center justify-between gap-4 py-4">
              <button
                type="button"
                onClick={() => setActiveVideoId(item.videoId)}
                className="flex flex-1 items-center gap-4 text-left"
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                    isCurrent
                      ? 'bg-[var(--accent-saffron)] text-white'
                      : 'bg-[var(--bg-muted)] text-[var(--accent-saffron)]'
                  }`}
                >
                  <Play className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-lg text-[var(--ink-primary)] truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-[var(--ink-muted)] truncate">{item.subtitle}</p>
                </div>
              </button>

              {!item.isDefault && (
                <button
                  type="button"
                  onClick={() => handleDelete(item.id, item.videoId)}
                  aria-label="सूची से हटाएँ"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--bg-muted)] hover:text-red-600 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
