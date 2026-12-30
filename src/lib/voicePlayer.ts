export type VoiceMode = 'chalisa' | 'bhajan' | 'teaching';

let activeAudio: HTMLAudioElement | null = null;
const blobUrlCache = new Map<string, string>();

export function stopAllVoicePlayback(): void {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function fetchTtsAudioUrl(
  text: string,
  voice: string,
  mode: VoiceMode,
  signal?: AbortSignal
): Promise<string> {
  const key = `${voice}:${mode}:${text}`;
  const existing = blobUrlCache.get(key);
  if (existing) return existing;

  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voice, mode }),
    signal,
  });

  if (!res.ok) {
    let errMsg = 'ऑडियो सेवा अभी उपलब्ध नहीं है।';
    try {
      const data = await res.json();
      if (data?.error && typeof data.error === 'string') {
        errMsg = data.error;
      }
    } catch {
      // ignore json parse error
    }
    throw new Error(errMsg);
  }

  const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
  if (!data.audioBase64) {
    throw new Error('ऑडियो प्राप्त नहीं हुआ। कृपया पुनः प्रयास करें।');
  }

  const byteChars = atob(data.audioBase64);
  const byteNumbers = new Uint8Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNumbers[i] = byteChars.charCodeAt(i);
  }
  const blob = new Blob([byteNumbers], { type: data.mimeType || 'audio/wav' });
  const url = URL.createObjectURL(blob);
  blobUrlCache.set(key, url);
  return url;
}

export function playAudioUrl(
  url: string,
  onEnded?: () => void,
  onError?: (msg: string) => void
): HTMLAudioElement {
  stopAllVoicePlayback();
  const audio = new Audio(url);
  activeAudio = audio;
  audio.onended = () => {
    if (activeAudio === audio) {
      activeAudio = null;
    }
    onEnded?.();
  };
  audio.onerror = () => {
    if (activeAudio === audio) {
      activeAudio = null;
    }
    onError?.('ऑडियो चलाने में समस्या आई।');
  };
  audio.play().catch(() => {
    onError?.('ब्राउज़र ने ऑडियो स्वतः चलाने से रोका। कृपया दोबारा दबाएँ।');
  });
  return audio;
}

export function speakWithBrowserHindi(
  text: string,
  onEnded?: () => void,
  onError?: (msg: string) => void
): boolean {
  stopAllVoicePlayback();
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onError?.('इस ब्राउज़र में वॉइस पाठ समर्थित नहीं है।');
    return false;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'hi-IN';
  utterance.rate = 0.88;
  utterance.pitch = 0.96;

  const voices = window.speechSynthesis.getVoices();
  const hiVoice = voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
  if (hiVoice) {
    utterance.voice = hiVoice;
  }

  utterance.onend = () => onEnded?.();
  utterance.onerror = () => onError?.('ब्राउज़र स्वर चलाने में समस्या आई।');

  window.speechSynthesis.speak(utterance);
  return true;
}
