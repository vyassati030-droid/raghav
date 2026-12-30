// Web Audio API synthesizer for authentic serene temple sounds (no external audio files needed)

let sharedCtx: AudioContext | null = null;
let tanpuraNodes: {
  gain: GainNode;
  oscillators: OscillatorNode[];
} | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function playBeadClick(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(620, now);
  osc.frequency.exponentialRampToValueAtTime(210, now + 0.045);

  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.06);
}

export function playTempleBell(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const partials = [
    { freq: 528, amp: 0.16, dur: 2.8 },
    { freq: 1056, amp: 0.08, dur: 2.0 },
    { freq: 1584, amp: 0.04, dur: 1.5 },
    { freq: 2140, amp: 0.025, dur: 1.1 },
  ];

  partials.forEach(({ freq, amp, dur }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(amp, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  });
}

export function playShankhTone(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc1.type = 'sawtooth';
  osc2.type = 'triangle';
  osc1.frequency.setValueAtTime(220, now);
  osc1.frequency.exponentialRampToValueAtTime(261.63, now + 0.5);
  osc2.frequency.setValueAtTime(440, now);
  osc2.frequency.exponentialRampToValueAtTime(523.25, now + 0.5);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(900, now);
  filter.frequency.exponentialRampToValueAtTime(1400, now + 1.2);
  filter.frequency.exponentialRampToValueAtTime(650, now + 3.2);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.09, now + 0.65);
  gain.gain.setValueAtTime(0.08, now + 2.2);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);

  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 3.6);
  osc2.stop(now + 3.6);
}

export function toggleTanpura(enable: boolean): boolean {
  const ctx = getAudioContext();
  if (!ctx) return false;

  if (!enable) {
    if (tanpuraNodes) {
      const now = ctx.currentTime;
      const { gain, oscillators } = tanpuraNodes;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
      setTimeout(() => {
        oscillators.forEach((o) => {
          try {
            o.stop();
          } catch {
            // already stopped
          }
        });
      }, 550);
      tanpuraNodes = null;
    }
    return false;
  }

  if (tanpuraNodes) return true;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 1.2);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(540, ctx.currentTime);

  // Soft Sa (C3), Pa (G3), Sa (C4) tanpura drone
  const freqs = [130.81, 196.0, 261.63];
  const oscillators: OscillatorNode[] = freqs.map((freq, idx) => {
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = idx === 0 ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.detune.setValueAtTime(idx === 2 ? 3 : idx === 1 ? -2 : 0, ctx.currentTime);
    oscGain.gain.setValueAtTime(idx === 0 ? 0.5 : 0.35, ctx.currentTime);
    osc.connect(oscGain);
    oscGain.connect(filter);
    osc.start();
    return osc;
  });

  filter.connect(master);
  master.connect(ctx.destination);
  tanpuraNodes = { gain: master, oscillators };
  return true;
}

export function isTanpuraActive(): boolean {
  return Boolean(tanpuraNodes);
}
