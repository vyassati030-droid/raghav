import React, { useEffect } from 'react';
import { Download, Smartphone, Globe, X } from 'lucide-react';

interface InstallModalProps {
  open: boolean;
  onClose: () => void;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onTriggerInstall: () => Promise<boolean>;
}

export const InstallModal: React.FC<InstallModalProps> = ({
  open,
  onClose,
  isInstallable,
  isInstalled,
  isIOS,
  onTriggerInstall,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[var(--accent-saffron)]">
              Chrome और Google वेब ऐप
            </p>
            <h2
              id="install-modal-title"
              className="mt-1 font-display text-2xl text-[var(--ink-primary)]"
            >
              फ़ोन या कंप्यूटर पर इंस्टॉल करें
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="बंद करें"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
          यह ऐप सीधे <strong className="text-[var(--ink-primary)]">Google Chrome</strong> में
          चलता है। इसे अपनी होम स्क्रीन पर जोड़कर बिना इंटरनेट भी दर्शन फोटो और जप माला का उपयोग
          कर सकते हैं।
        </p>

        {isInstalled ? (
          <div className="mt-5 rounded-xl bg-[var(--bg-muted)] p-4 text-sm text-[var(--ink-primary)]">
            यह ऐप पहले से आपके डिवाइस पर इंस्टॉल है।
          </div>
        ) : isInstallable ? (
          <button
            type="button"
            onClick={async () => {
              const ok = await onTriggerInstall();
              if (ok) onClose();
            }}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-saffron)] px-5 py-3 text-sm font-medium text-white hover:bg-[var(--accent-saffron-hover)] transition-colors"
          >
            <Download className="h-4 w-4" />
            अभी ऐप इंस्टॉल करें
          </button>
        ) : (
          <div className="mt-5 space-y-4">
            {isIOS ? (
              <div className="space-y-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 text-sm text-[var(--ink-primary)]">
                <div className="flex items-center gap-2 font-medium text-[var(--accent-saffron)]">
                  <Smartphone className="h-4 w-4" />
                  iPhone / iPad में जोड़ने के लिए
                </div>
                <ol className="list-inside list-decimal space-y-1.5 leading-relaxed text-[var(--ink-muted)]">
                  <li>
                    नीचे Safari या Chrome के <strong className="text-[var(--ink-primary)]">Share</strong>{' '}
                    बटन पर टैप करें।
                  </li>
                  <li>
                    <strong className="text-[var(--ink-primary)]">Add to Home Screen</strong> चुनें।
                  </li>
                  <li>
                    ऊपर दाएँ <strong className="text-[var(--ink-primary)]">Add</strong> दबाएँ।
                  </li>
                </ol>
              </div>
            ) : (
              <div className="space-y-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 text-sm text-[var(--ink-primary)]">
                <div className="flex items-center gap-2 font-medium text-[var(--accent-saffron)]">
                  <Globe className="h-4 w-4" />
                  Google Chrome में जोड़ने के लिए
                </div>
                <ol className="list-inside list-decimal space-y-1.5 leading-relaxed text-[var(--ink-muted)]">
                  <li>
                    Chrome के ऊपर दाएँ कोने में <strong className="text-[var(--ink-primary)]">⋮ (मेनू)</strong>{' '}
                    खोलें।
                  </li>
                  <li>
                    <strong className="text-[var(--ink-primary)]">Install App</strong> या{' '}
                    <strong className="text-[var(--ink-primary)]">Add to Home Screen</strong> पर
                    टैप करें।
                  </li>
                  <li>पुष्टि करते ही यह ऐप आपकी होम स्क्रीन पर दिखाई देगा।</li>
                </ol>
              </div>
            )}
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-muted)] transition-colors"
          >
            ठीक है
          </button>
        </div>
      </div>
    </div>
  );
};
