/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { BookOpen, CircleDot, Download, Home, Images, Moon, Music2, Sun, WifiOff } from 'lucide-react';
import { HomeView, AppTab } from './components/HomeView';
import { GalleryView } from './components/GalleryView';
import { JapMalaView } from './components/JapMalaView';
import { ChalisaView } from './components/ChalisaView';
import { BhajanVoiceView } from './components/BhajanVoiceView';
import { InstallModal } from './components/InstallModal';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';
import { deleteUserPhoto, getAllUserPhotos, saveUserPhoto, UserPhoto } from './lib/photoStore';
import { stopAllVoicePlayback } from './lib/voicePlayer';

const MALA_STORAGE_KEY = 'kainchi_mala_stats_v1';
const THEME_STORAGE_KEY = 'kainchi_theme_v1';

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

const DEFAULT_STATS: MalaStats = {
  currentBead: 0,
  todayBeads: 0,
  todayDate: new Date().toISOString().slice(0, 10),
  totalBeads: 0,
  totalMalas: 0,
  sankalpTarget: 1,
  selectedMantraId: 'ram',
  soundEnabled: true,
};

const NAV_ITEMS: Array<{ id: AppTab; label: string; shortLabel: string; icon: typeof Home }> = [
  { id: 'home', label: 'दर्शन', shortLabel: 'दर्शन', icon: Home },
  { id: 'gallery', label: 'फोटो संग्रह', shortLabel: 'फोटो', icon: Images },
  { id: 'bhajan', label: 'भजन व वाणी', shortLabel: 'भजन', icon: Music2 },
  { id: 'mala', label: 'जप माला', shortLabel: 'माला', icon: CircleDot },
  { id: 'chalisa', label: 'हनुमान चालीसा', shortLabel: 'चालीसा', icon: BookOpen },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [userPhotos, setUserPhotos] = useState<UserPhoto[]>([]);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });
  const [malaStats, setMalaStats] = useState<MalaStats>(() => {
    try {
      const raw = localStorage.getItem(MALA_STORAGE_KEY);
      if (!raw) return DEFAULT_STATS;
      const parsed = JSON.parse(raw) as Partial<MalaStats>;
      const todayStr = new Date().toISOString().slice(0, 10);
      return {
        ...DEFAULT_STATS,
        ...parsed,
        todayDate: todayStr,
        todayBeads: parsed.todayDate === todayStr ? parsed.todayBeads || 0 : 0,
      };
    } catch {
      return DEFAULT_STATS;
    }
  });

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    getAllUserPhotos().then(setUserPhotos).catch(() => {});
  }, []);

  const updateMalaStats = (next: MalaStats) => {
    setMalaStats(next);
    try {
      localStorage.setItem(MALA_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleNavigate = (tab: AppTab) => {
    stopAllVoicePlayback();
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const compressImageToDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error);
      reader.onload = () => {
        const rawUrl = String(reader.result);
        const img = new Image();
        img.onerror = () => resolve(rawUrl);
        img.onload = () => {
          const maxDim = 1280;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        };
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    });

  const handleAddPhotos = async (
    files: FileList,
    category: 'बाबा जी' | 'मंदिर दर्शन',
    onProgress?: (done: number, total: number) => void
  ) => {
    const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
    const added: UserPhoto[] = [];
    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i];
      const dataUrl = await compressImageToDataUrl(file);
      const photo: UserPhoto = {
        id: `user-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
        title: file.name.replace(/\.[^/.]+$/, '').slice(0, 48) || 'दर्शन चित्र',
        category,
        dataUrl,
        createdAt: Date.now() + i,
      };
      await saveUserPhoto(photo);
      added.push(photo);
      onProgress?.(i + 1, imageFiles.length);
    }
    if (added.length > 0) {
      setUserPhotos((prev) => [...added.reverse(), ...prev]);
    }
    return added.length;
  };

  const handleDeletePhoto = async (id: string) => {
    await deleteUserPhoto(id);
    setUserPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col text-[var(--ink-primary)] transition-colors duration-300">
      {/* Clean 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 md:px-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="font-display text-2xl tracking-tight text-[var(--ink-primary)] whitespace-nowrap shrink-0 hover:text-[var(--accent-saffron)] transition-colors"
          >
            कैंची धाम
          </button>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav
            aria-label="मुख्य नेविगेशन"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--ink-muted)]"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-[var(--accent-saffron)]' : 'hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[var(--accent-saffron)]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                if (isInstallable) {
                  install().then((ok) => {
                    if (!ok) setInstallModalOpen(true);
                  });
                } else {
                  setInstallModalOpen(true);
                }
              }}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[var(--accent-saffron)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--accent-saffron-hover)] transition-colors whitespace-nowrap shrink-0 md:text-sm"
            >
              <Download className="h-4 w-4 shrink-0" />
              <span>{isInstalled ? 'इंस्टॉल है' : 'ऐप इंस्टॉल करें'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-24 md:px-8 md:pt-12 md:pb-12">
        {activeTab === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            userPhotoCount={userPhotos.length}
            todayBeads={malaStats.todayBeads}
            totalMalas={malaStats.totalMalas}
            isDark={isDark}
            onToggleTheme={() => setIsDark((d) => !d)}
          />
        )}
        {activeTab === 'gallery' && (
          <GalleryView
            userPhotos={userPhotos}
            onAddPhotos={handleAddPhotos}
            onDeletePhoto={handleDeletePhoto}
          />
        )}
        {activeTab === 'bhajan' && <BhajanVoiceView />}
        {activeTab === 'mala' && (
          <JapMalaView stats={malaStats} onUpdateStats={updateMalaStats} />
        )}
        {activeTab === 'chalisa' && <ChalisaView />}
      </main>

      {/* Serene Footer with Theme Toggle */}
      <footer className="hidden md:block border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-8 py-6 text-xs text-[var(--ink-muted)] sm:flex-row">
          <p>कैंची धाम — नीम करोली बाबा भक्ति ऐप · Chrome और Google वेब ऐप</p>
          <div className="flex items-center gap-5">
            <span>सबको प्यार करो · सबको भोजन कराओ · भगवान को याद रखो</span>
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-primary)] hover:text-[var(--accent-saffron)] transition-colors whitespace-nowrap"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              {isDark ? 'प्रातः मोड' : 'संध्या आरती मोड'}
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Thumb Bar */}
      <nav
        aria-label="मोबाइल नेविगेशन"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-md md:hidden"
      >
        <div className="grid h-14 grid-cols-5 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  active ? 'text-[var(--accent-saffron)]' : 'text-[var(--ink-muted)]'
                }`}
              >
                <Icon className="h-[19px] w-[19px]" />
                <span className="truncate">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Offline indicator */}
      {!isOnline && (
        <div className="fixed bottom-16 left-4 z-40 inline-flex items-center gap-2 rounded-xl bg-[#7A2E06] px-3.5 py-2 text-xs font-medium text-white shadow-md md:bottom-5">
          <WifiOff className="h-3.5 w-3.5" />
          ऑफ़लाइन मोड — जप माला व सहेजे फोटो उपलब्ध हैं
        </div>
      )}

      <InstallModal
        open={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        onTriggerInstall={install}
      />
    </div>
  );
}
