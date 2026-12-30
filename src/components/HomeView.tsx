import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bell,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Images,
  Moon,
  Music,
  Music2,
  Pause,
  Play,
  Sun,
  Volume2,
  Youtube,
} from 'lucide-react';
import {
  BABA_SLIDESHOW_PHOTOS,
  CURATED_PHOTOS,
  EVENING_AARTI,
  HERO_IMAGE,
  TEMPLE_DIRECTORY,
} from '../data/galleryData';
import { BABA_TEACHINGS } from '../data/bhajansAndTeachings';
import {
  isTanpuraActive,
  playShankhTone,
  playTempleBell,
  toggleTanpura,
} from '../lib/audioEngine';

export type AppTab = 'home' | 'gallery' | 'mala' | 'bhajan' | 'chalisa';

interface HomeViewProps {
  onNavigate: (tab: AppTab) => void;
  userPhotoCount: number;
  todayBeads: number;
  totalMalas: number;
  isDark: boolean;
  onToggleTheme: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  userPhotoCount,
  todayBeads,
  totalMalas,
  isDark,
  onToggleTheme,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [tanpuraOn, setTanpuraOn] = useState(() => isTanpuraActive());
  const [broken, setBroken] = useState<Record<string, boolean>>({});

  const slides = BABA_SLIDESHOW_PHOTOS;
  const activeSlide = slides[slideIdx] || slides[0];
  const featuredTeaching = BABA_TEACHINGS[0];

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [autoPlay, slides.length]);

  const handleToggleTanpura = () => {
    setTanpuraOn(toggleTanpura(!tanpuraOn));
  };

  return (
    <div className="space-y-14 pb-12">
      {/* Grand Editorial + Live Baba Darshan Slideshow Hero */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm text-[var(--ink-muted)]">
                <span>कैंची धाम</span>
                <span aria-hidden="true">·</span>
                <span>नैनीताल, उत्तराखंड</span>
              </div>

              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--accent-saffron)] transition-colors whitespace-nowrap"
              >
                {isDark ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-[#FCD34D]" />
                    प्रातः दर्शन
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-[var(--accent-saffron)]" />
                    संध्या आरती
                  </>
                )}
              </button>
            </div>

            <h1
              className="mt-5 font-display text-[clamp(2.35rem,4.5vw,3.85rem)] leading-[1.16] tracking-tight text-[var(--ink-primary)]"
              style={{ textWrap: 'balance' }}
            >
              नीम करोली बाबा के पावन दर्शन और अखंड राम नाम
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--ink-muted)] md:text-lg">
              “सबको प्यार करो, सबको भोजन कराओ, भगवान को याद रखो।” — अब{' '}
              <strong className="text-[var(--ink-primary)]">{CURATED_PHOTOS.length} HD दर्शन फोटो</strong>{' '}
              (श्री हनुमान मंदिर, हनुमान गढ़ी, वृंदावन समाधि व बाबा जी भाव दर्शन), असली YouTube राम
              नाम रिकॉर्डिंग और १०८ रुद्राक्ष जप माला।
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('gallery')}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--accent-saffron)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--accent-saffron-hover)] transition-colors whitespace-nowrap shrink-0"
              >
                <Images className="h-4 w-4" />
                सभी दर्शन फोटो देखें
              </button>
              <button
                type="button"
                onClick={() => onNavigate('mala')}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-3 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-muted)] transition-colors whitespace-nowrap shrink-0"
              >
                <CircleDot className="h-4 w-4 text-[var(--accent-saffron)]" />
                जप माला खोलें
              </button>
            </div>
          </div>

          {/* Sanctum Soundscape Controls */}
          <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-[var(--border-hairline)] pt-5 text-sm text-[var(--ink-muted)]">
            <button
              type="button"
              onClick={playTempleBell}
              className="inline-flex min-h-[40px] items-center gap-2 hover:text-[var(--accent-saffron)] transition-colors whitespace-nowrap"
            >
              <Bell className="h-4 w-4 text-[var(--accent-saffron)]" />
              मंदिर घंटी
            </button>
            <button
              type="button"
              onClick={playShankhTone}
              className="inline-flex min-h-[40px] items-center gap-2 hover:text-[var(--accent-saffron)] transition-colors whitespace-nowrap"
            >
              <Volume2 className="h-4 w-4 text-[var(--accent-saffron)]" />
              शंख ध्वनि
            </button>
            <button
              type="button"
              onClick={handleToggleTanpura}
              className={`inline-flex min-h-[40px] items-center gap-2 transition-colors whitespace-nowrap ${
                tanpuraOn ? 'text-[var(--accent-saffron)] font-medium' : 'hover:text-[var(--accent-saffron)]'
              }`}
            >
              <Music className="h-4 w-4 text-[var(--accent-saffron)]" />
              {tanpuraOn ? 'तंबूरा चल रहा है' : 'तंबूरा ध्वनि'}
            </button>
          </div>
        </div>

        {/* Right: Auto-Advancing Baba Darshan Frame */}
        <div className="flex flex-col gap-3 lg:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-muted)] shadow-sm lg:flex-1 lg:aspect-auto lg:min-h-[420px]">
            {broken[activeSlide.id] ? (
              <div className="flex h-full w-full items-center justify-center p-6 text-[var(--ink-muted)]">
                {activeSlide.title}
              </div>
            ) : (
              <img
                key={activeSlide.id}
                src={activeSlide.src}
                alt={activeSlide.alt}
                referrerPolicy="no-referrer"
                onError={() => setBroken((p) => ({ ...p, [activeSlide.id]: true }))}
                className={`animate-darshan h-full w-full object-cover ${
                  activeSlide.aspect === 'portrait' ? 'object-top' : 'object-center'
                }`}
              />
            )}

            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 text-white">
              <div className="min-w-0">
                <p className="text-xs text-amber-200/95">
                  दर्शन {slideIdx + 1} / {slides.length} · {activeSlide.location}
                </p>
                <p className="mt-1 font-display text-xl md:text-2xl truncate">
                  {activeSlide.title}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)}
                  aria-label="पिछला दर्शन"
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 text-white backdrop-blur-sm hover:bg-white/25 transition-colors"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setAutoPlay((p) => !p)}
                  aria-label={autoPlay ? 'स्लाइडशो रोकें' : 'स्लाइडशो चलाएँ'}
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 text-white backdrop-blur-sm hover:bg-white/25 transition-colors"
                >
                  {autoPlay ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
                  aria-label="अगला दर्शन"
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 text-white backdrop-blur-sm hover:bg-white/25 transition-colors"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          {/* 6 Baba Thumbnail Selector Strip */}
          <div className="grid grid-cols-6 gap-2">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSlideIdx(idx);
                  setAutoPlay(false);
                }}
                aria-label={s.title}
                className={`relative aspect-square overflow-hidden rounded-xl border transition-all ${
                  idx === slideIdx
                    ? 'border-[var(--accent-saffron)] ring-2 ring-[var(--accent-saffron)]/35 scale-[1.02]'
                    : 'border-[var(--border-hairline)] opacity-75 hover:opacity-100'
                }`}
              >
                <img
                  src={s.src}
                  alt={s.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Full-width 4-column summary strip */}
      <section className="grid grid-cols-2 gap-6 border-y border-[var(--border-hairline)] py-7 md:grid-cols-4">
        <div>
          <p className="font-display text-3xl text-[var(--ink-primary)] tabular-nums">
            {CURATED_PHOTOS.length + userPhotoCount}
          </p>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">बाबा एवं मंदिर दर्शन चित्र</p>
        </div>
        <div>
          <p className="font-display text-3xl text-[var(--ink-primary)] tabular-nums">
            {TEMPLE_DIRECTORY.length}
          </p>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">प्रमुख आश्रम व मंदिर स्थल</p>
        </div>
        <div>
          <p className="font-display text-3xl text-[var(--ink-primary)] tabular-nums">
            {todayBeads}
          </p>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">आज का जप · कुल {totalMalas} माला</p>
        </div>
        <div>
          <p className="font-display text-3xl text-[var(--ink-primary)] tabular-nums">100%</p>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">Chrome पर ऑफ़लाइन तैयार</p>
        </div>
      </section>

      {/* Real YouTube Voice Feature Right on Home */}
      <section className="grid grid-cols-1 items-center gap-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 md:p-8 lg:grid-cols-12">
        <div className="lg:col-span-7 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-black aspect-video">
          <iframe
            src="https://www.youtube-nocookie.com/embed/Lxoet4PDgpQ?rel=0&modestbranding=1"
            title="नीम करोली बाबा — राम राम जप YouTube ऑडियो"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--accent-saffron)]">
            <Youtube className="h-4 w-4" />
            <span>YouTube से असली राम नाम ऑडियो</span>
          </div>
          <h2 className="font-display text-2xl leading-snug text-[var(--ink-primary)] md:text-3xl">
            नीम करोली बाबा — राम राम जप रिकॉर्डिंग
          </h2>
          <p className="text-sm leading-relaxed text-[var(--ink-muted)] md:text-base">
            आपने YouTube जैसी वास्तविक आवाज़ माँगी थी — यह सीधे YouTube से जुड़ा असली रिकॉर्डिंग
            प्लेयर है। “भजन व वाणी” में जाकर आप और भी YouTube भजन व वाणी लिंक अपनी सूची में जोड़
            सकते हैं।
          </p>
          <button
            type="button"
            onClick={() => onNavigate('bhajan')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--bg-muted)] px-5 py-2.5 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-soft-text)] transition-colors"
          >
            <Music2 className="h-4 w-4 text-[var(--accent-saffron)]" />
            अन्य YouTube वाणी एवं भजन खोलें
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Dual Morning & Evening Temple Showcase */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <button
          type="button"
          onClick={() => onNavigate('gallery')}
          className="group relative aspect-[16/10] overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-muted)] text-left"
        >
          <img
            src={HERO_IMAGE}
            alt="कैंची धाम प्रातःकालीन दृश्य"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 text-white">
            <div>
              <p className="font-display text-2xl">प्रातः दर्शन एवं मंदिर संग्रह</p>
              <p className="mt-1 text-sm text-white/85">
                {CURATED_PHOTOS.length} कला चित्र · 20 मंदिर · अपने फोटो भी जोड़ें
              </p>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('bhajan')}
          className="group relative aspect-[16/10] overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-muted)] text-left"
        >
          <img
            src={EVENING_AARTI}
            alt="संध्या महाआरती दीपमालिका"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 text-white">
            <div>
              <p className="font-display text-2xl">संध्या आरती एवं भजन संकीर्तन</p>
              <p className="mt-1 text-sm text-white/85">
                रामधुन, आरती बोल, तंबूरा ध्वनि एवं {featuredTeaching.quote.slice(0, 26)}...
              </p>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
          </div>
        </button>
      </section>
    </div>
  );
};
