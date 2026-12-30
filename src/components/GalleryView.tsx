import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FolderPlus,
  Heart,
  MapPin,
  Pause,
  Play,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  CURATED_PHOTOS,
  GalleryCategory,
  TEMPLE_DIRECTORY,
} from '../data/galleryData';
import { UserPhoto } from '../lib/photoStore';

interface DisplayPhoto {
  id: string;
  title: string;
  location: string;
  category: 'बाबा जी' | 'हनुमान मंदिर' | 'मंदिर दर्शन';
  subtitle: string;
  src: string;
  alt: string;
  isUser: boolean;
  isPortrait?: boolean;
}

interface GalleryViewProps {
  userPhotos: UserPhoto[];
  onAddPhotos: (
    files: FileList,
    category: 'बाबा जी' | 'मंदिर दर्शन',
    onProgress?: (done: number, total: number) => void
  ) => Promise<number>;
  onDeletePhoto: (id: string) => Promise<void>;
}

const FAV_STORAGE_KEY = 'kainchi_fav_photos';
const PAGE_SIZE = 24;

export const GalleryView: React.FC<GalleryViewProps> = ({
  userPhotos,
  onAddPhotos,
  onDeletePhoto,
}) => {
  const [filter, setFilter] = useState<GalleryCategory>('सभी');
  const [search, setSearch] = useState('');
  const [templeSearch, setTempleSearch] = useState('');
  const [uploadCategory, setUploadCategory] = useState<'बाबा जी' | 'मंदिर दर्शन'>('बाबा जी');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [slideshowPlaying, setSlideshowPlaying] = useState(false);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(FAV_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  const allPhotos: DisplayPhoto[] = useMemo(() => {
    const curated: DisplayPhoto[] = CURATED_PHOTOS.map((p) => ({
      id: p.id,
      title: p.title,
      location: p.location,
      category: p.category,
      subtitle: p.subtitle,
      src: p.src,
      alt: p.alt,
      isUser: false,
      isPortrait: p.aspect === 'portrait',
    }));
    const uploaded: DisplayPhoto[] = userPhotos.map((u) => ({
      id: u.id,
      title: u.title,
      location: 'आपका निजी संग्रह',
      category: u.category,
      subtitle: 'आपके डिवाइस पर ऑफ़लाइन सहेजा गया चित्र',
      src: u.dataUrl,
      alt: u.title,
      isUser: true,
    }));
    return [...uploaded, ...curated];
  }, [userPhotos]);

  const babaCount = CURATED_PHOTOS.filter((p) => p.category === 'बाबा जी').length + userPhotos.filter((p) => p.category === 'बाबा जी').length;
  const hanumanCount = CURATED_PHOTOS.filter((p) => p.category === 'हनुमान मंदिर').length;
  const templeCount = CURATED_PHOTOS.filter((p) => p.category === 'मंदिर दर्शन').length + userPhotos.filter((p) => p.category === 'मंदिर दर्शन').length;

  const filteredPhotos = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allPhotos.filter((item) => {
      if (filter === 'आपके फोटो' && !item.isUser) return false;
      if ((filter === 'बाबा जी' || filter === 'हनुमान मंदिर' || filter === 'मंदिर दर्शन') && item.category !== filter) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q)
      );
    });
  }, [allPhotos, filter, search]);

  const filteredTemples = useMemo(() => {
    const q = templeSearch.trim().toLowerCase();
    if (!q) return TEMPLE_DIRECTORY;
    return TEMPLE_DIRECTORY.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.region.toLowerCase().includes(q) ||
        t.state.toLowerCase().includes(q) ||
        t.significance.toLowerCase().includes(q)
    );
  }, [templeSearch]);

  useEffect(() => {
    if (lightboxIdx === null || !slideshowPlaying || filteredPhotos.length <= 1) return;
    const t = window.setInterval(() => {
      setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % filteredPhotos.length));
    }, 4000);
    return () => window.clearInterval(t);
  }, [lightboxIdx, slideshowPlaying, filteredPhotos.length]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
        setSlideshowPlaying(false);
      }
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % Math.max(1, filteredPhotos.length)
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredPhotos.length) % Math.max(1, filteredPhotos.length)
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, filteredPhotos.length]);

  const toggleFav = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadNotice(null);
    setUploadProgress(`0 / ${files.length}`);
    try {
      const addedCount = await onAddPhotos(files, uploadCategory, (done, total) => {
        setUploadProgress(`${done} / ${total}`);
      });
      setUploadNotice(
        `${addedCount} फोटो आपके निजी संग्रह में ऑफ़लाइन सुरक्षित जोड़ दिए गए (तेज़ लोडिंग के लिए हल्के आकार में सहेजे गए)।`
      );
      setFilter('सभी');
      setVisibleCount(PAGE_SIZE);
    } catch {
      setUploadNotice('कुछ फोटो जोड़ने में समस्या आई। कृपया पुनः प्रयास करें।');
    } finally {
      setUploading(false);
      setUploadProgress(null);
      e.target.value = '';
    }
  };

  const displayedPhotos = filteredPhotos.slice(0, visibleCount);
  const hasMorePhotos = filteredPhotos.length > visibleCount;

  const activePhoto =
    lightboxIdx !== null && filteredPhotos[lightboxIdx] ? filteredPhotos[lightboxIdx] : null;

  return (
    <div className="space-y-12 pb-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-[var(--border-hairline)] pb-8 lg:flex-row lg:items-end">
        <div>
          <h1 className="font-display text-3xl text-[var(--ink-primary)] md:text-4xl">
            बाबा दर्शन एवं मंदिर फोटो संग्रह
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)] md:text-base">
            यहाँ श्री हनुमान मंदिर के {hanumanCount} दर्शन, बाबा जी के {babaCount} भाव चित्र और
            प्रमुख धामों के {templeCount} दृश्य — कुल{' '}
            <strong className="text-[var(--ink-primary)]">{CURATED_PHOTOS.length} तैयार HD फोटो</strong>{' '}
            एवं <strong className="text-[var(--ink-primary)]">{TEMPLE_DIRECTORY.length} मंदिर स्थल</strong>{' '}
            शामिल हैं। अपने फ़ोन से बाबा जी की असली फोटो यहाँ ऑफ़लाइन जोड़ सकते हैं।
          </p>
        </div>

        {/* Upload & Slideshow triggers */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {filteredPhotos.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setLightboxIdx(0);
                setSlideshowPlaying(true);
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-muted)] transition-colors whitespace-nowrap"
            >
              <Play className="h-4 w-4 text-[var(--accent-saffron)]" />
              स्लाइडशो दर्शन
            </button>
          )}
          <select
            aria-label="फोटो श्रेणी चुनें"
            value={uploadCategory}
            onChange={(e) => setUploadCategory(e.target.value as 'बाबा जी' | 'मंदिर दर्शन')}
            className="min-h-[44px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:border-[var(--accent-saffron)] focus:outline-none"
          >
            <option value="बाबा जी">बाबा जी</option>
            <option value="मंदिर दर्शन">मंदिर दर्शन</option>
          </select>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleFileChange}
          />
          <input
            ref={folderInputRef}
            type="file"
            accept="image/*"
            multiple
            webkitdirectory=""
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent-saffron)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-saffron-hover)] disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            {uploading ? `जोड़ रहे हैं ${uploadProgress || ''}` : 'फोटो जोड़ें'}
          </button>
          <button
            type="button"
            disabled={uploading}
            onClick={() => folderInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-muted)] disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            <FolderPlus className="h-4 w-4 text-[var(--accent-saffron)]" />
            फ़ोल्डर जोड़ें (1000+)
          </button>
        </div>
      </div>

      {uploadNotice && (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--accent-soft)] px-4 py-3 text-sm text-[var(--accent-soft-text)]">
          {uploadNotice}
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-xl bg-[var(--bg-muted)] p-1">
          {(
            [
              { id: 'सभी', label: `सभी (${allPhotos.length})` },
              { id: 'हनुमान मंदिर', label: `हनुमान मंदिर (${hanumanCount})` },
              { id: 'बाबा जी', label: `बाबा जी (${babaCount})` },
              { id: 'मंदिर दर्शन', label: `अन्य धाम (${templeCount})` },
              { id: 'आपके फोटो', label: `आपके फोटो (${userPhotos.length})` },
            ] as Array<{ id: GalleryCategory; label: string }>
          ).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`min-h-[40px] rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === cat.id
                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <label className="relative flex w-full items-center md:w-72">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--ink-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="चित्र या स्थान खोजें..."
            className="min-h-[44px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-2 pl-9 pr-4 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 focus:border-[var(--accent-saffron)] focus:outline-none"
          />
        </label>
      </div>

      {/* Photo Grid */}
      {filteredPhotos.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-12 text-center">
          <p className="font-display text-xl text-[var(--ink-primary)]">
            इस श्रेणी में अभी कोई फोटो नहीं है
          </p>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            ऊपर दिए “अपने फोटो जोड़ें” बटन से अपने पसंदीदा असली दर्शन फोटो यहाँ जोड़ें।
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayedPhotos.map((photo, idx) => {
              const isFav = favorites.includes(photo.id);
              return (
              <article
                key={photo.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-sm transition-shadow hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => {
                    setLightboxIdx(idx);
                    setSlideshowPlaying(false);
                  }}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--bg-muted)] text-left"
                >
                  {brokenIds[photo.id] ? (
                    <div className="flex h-full w-full items-center justify-center p-4 text-sm text-[var(--ink-muted)]">
                      {photo.title}
                    </div>
                  ) : (
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() =>
                        setBrokenIds((prev) => ({ ...prev, [photo.id]: true }))
                      }
                      className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
                        photo.isPortrait ? 'object-top' : 'object-center'
                      }`}
                    />
                  )}
                </button>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                      <span className="font-medium text-[var(--accent-saffron)]">
                        {photo.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{photo.location}</span>
                    </div>
                    <h2 className="mt-1.5 font-display text-xl text-[var(--ink-primary)]">
                      {photo.title}
                    </h2>
                    <p className="mt-1 text-sm text-[var(--ink-muted)] line-clamp-2">
                      {photo.subtitle}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3">
                    <button
                      type="button"
                      onClick={() => toggleFav(photo.id)}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium transition-colors ${
                        isFav
                          ? 'text-[var(--accent-saffron)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <Heart
                        className={`h-4 w-4 ${isFav ? 'fill-[var(--accent-saffron)]' : ''}`}
                      />
                      {isFav ? 'प्रिय' : 'सहेजें'}
                    </button>

                    <div className="flex items-center gap-2">
                      {photo.isUser && (
                        <button
                          type="button"
                          onClick={() => onDeletePhoto(photo.id)}
                          aria-label={`${photo.title} हटाएँ`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--bg-muted)] hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setLightboxIdx(idx);
                          setSlideshowPlaying(false);
                        }}
                        className="text-xs font-medium text-[var(--accent-saffron)] hover:underline"
                      >
                        बड़ा दर्शन
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
          </div>
          {hasMorePhotos && (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-2.5 text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--accent-saffron)] transition-colors"
              >
                और फोटो दिखाएँ ({filteredPhotos.length - visibleCount} शेष)
              </button>
            </div>
          )}
        </>
      )}

      {/* Sacred Temple Directory */}
      <section className="space-y-6 border-t border-[var(--border-hairline)] pt-12">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-2xl text-[var(--ink-primary)] md:text-3xl">
              प्रमुख नीम करोली बाबा मंदिर एवं आश्रम
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              देश और विदेश में स्थित 20 प्रसिद्ध धामों की संक्षिप्त दर्शिका
            </p>
          </div>
          <label className="relative flex w-full items-center md:w-72">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--ink-muted)]" />
            <input
              type="search"
              value={templeSearch}
              onChange={(e) => setTempleSearch(e.target.value)}
              placeholder="मंदिर या राज्य खोजें..."
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-2 pl-9 pr-4 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 focus:border-[var(--accent-saffron)] focus:outline-none"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTemples.map((temple) => (
            <div
              key={temple.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--accent-saffron)]" />
                  <span>{temple.region}</span>
                  <span aria-hidden="true">·</span>
                  <span>{temple.state}</span>
                </div>
                <h3 className="mt-2 font-display text-xl text-[var(--ink-primary)]">
                  {temple.name}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {temple.significance}
                </p>
              </div>
              <p className="mt-4 border-t border-[var(--border-hairline)] pt-3 text-xs font-medium text-[var(--accent-saffron)]">
                {temple.highlight}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Lightbox & Slideshow Modal */}
      {activePhoto && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            setLightboxIdx(null);
            setSlideshowPlaying(false);
          }}
        >
          <div className="absolute right-4 top-4 flex items-center gap-2">
            {filteredPhotos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSlideshowPlaying((p) => !p);
                }}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-white/15 px-4 text-sm text-white hover:bg-white/25 transition-colors"
              >
                {slideshowPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {slideshowPlaying ? 'स्लाइडशो रोकें' : 'ऑटो दर्शन'}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setLightboxIdx(null);
                setSlideshowPlaying(false);
              }}
              aria-label="बंद करें"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {filteredPhotos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx(
                    (lightboxIdx - 1 + filteredPhotos.length) % filteredPhotos.length
                  );
                }}
                aria-label="पिछला फोटो"
                className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors md:left-6"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % filteredPhotos.length);
                }}
                aria-label="अगला फोटो"
                className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors md:right-6"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div
            className="flex max-h-[90vh] max-w-4xl flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              key={activePhoto.id}
              src={activePhoto.src}
              alt={activePhoto.alt}
              referrerPolicy="no-referrer"
              className="animate-darshan max-h-[75vh] w-auto rounded-xl object-contain"
            />
            <div className="text-center text-white">
              <p className="font-display text-2xl">{activePhoto.title}</p>
              <p className="mt-1 text-sm text-white/75">
                {activePhoto.category} · {activePhoto.location} · {lightboxIdx + 1} /{' '}
                {filteredPhotos.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
