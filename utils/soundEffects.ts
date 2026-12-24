/**
 * Kid-friendly, zero-latency Web Audio API sound effects for Jendela Dunia.
 * No external MP3 assets required; AudioContext is lazily created and resumed
 * safely on the first user gesture to comply with browser autoplay policies.
 */

const SOUND_STORAGE_KEY = "jendela-dunia-sound-enabled";

let sharedAudioCtx: AudioContext | null = null;
let cachedEnabled: boolean | null = null;
const soundListeners = new Set<() => void>();

function notifySoundListeners(): void {
  for (const listener of soundListeners) {
    listener();
  }
}

/** Subscribe to sound preference changes (works with React useSyncExternalStore). */
export function subscribeSoundEnabled(listener: () => void): () => void {
  soundListeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === SOUND_STORAGE_KEY) {
      cachedEnabled = null;
      notifySoundListeners();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    soundListeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

/** Server snapshot for SSR hydration (enabled by default). */
export function getSoundEnabledServerSnapshot(): boolean {
  return true;
}

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  const win = window as Window & { webkitAudioContext?: typeof AudioContext };
  return window.AudioContext ?? win.webkitAudioContext ?? null;
}

/** Lazily create and resume a shared AudioContext on user gesture. */
function ensureAudioContext(): AudioContext | null {
  const Ctor = getAudioContextConstructor();
  if (!Ctor) return null;

  try {
    if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
      sharedAudioCtx = new Ctor();
    }
    if (sharedAudioCtx.state === "suspended") {
      void sharedAudioCtx.resume().catch(() => {
        // Ignore autoplay rejection if called outside a gesture.
      });
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

/** Read sound preference from localStorage (defaults to enabled / true). */
export function isSoundEnabled(): boolean {
  if (cachedEnabled !== null) return cachedEnabled;
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(SOUND_STORAGE_KEY);
    cachedEnabled = raw === null ? true : raw !== "false";
    return cachedEnabled;
  } catch {
    return true;
  }
}

/** Persist sound preference to localStorage. */
export function setSoundEnabled(enabled: boolean): void {
  cachedEnabled = enabled;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? "true" : "false");
    } catch {
      // Keep preference in memory when storage is unavailable.
    }
  }
  notifySoundListeners();
}

/**
 * Schedule a single soft musical tone with smooth attack and exponential decay.
 */
function playTone(
  ctx: AudioContext,
  options: {
    freq: number;
    endFreq?: number;
    startTime: number;
    duration: number;
    gain: number;
    type: OscillatorType;
  },
): void {
  const { freq, endFreq, startTime, duration, gain, type } = options;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
  }

  // Soft click-free attack and warm exponential fade-out.
  amp.gain.setValueAtTime(0.0001, startTime);
  amp.gain.linearRampToValueAtTime(gain, startTime + 0.014);
  amp.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.onended = () => {
    osc.disconnect();
    amp.disconnect();
  };

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

/**
 * "Buka Jendela" / "Open Window":
 * Warm, magical ascending sparkle arpeggio (C5 -> E5 -> G5 -> C6, ~420ms)
 * synced with the zoom-in transition into the world.
 */
export function playOpenWindowSound(): void {
  if (!isSoundEnabled()) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + 0.01;
  // C5, E5, G5, C6
  const notes = [523.25, 659.25, 783.99, 1046.5];
  const step = 0.078;

  notes.forEach((freq, idx) => {
    const start = now + idx * step;
    const isTopNote = idx === notes.length - 1;
    const dur = isTopNote ? 0.28 : 0.19;

    // Warm sine body
    playTone(ctx, {
      freq,
      startTime: start,
      duration: dur,
      gain: isTopNote ? 0.24 : 0.19,
      type: "sine",
    });

    // Gentle triangle shimmer harmonic
    playTone(ctx, {
      freq: freq * 2,
      startTime: start + 0.005,
      duration: dur * 0.72,
      gain: isTopNote ? 0.065 : 0.04,
      type: "triangle",
    });
  });
}

/**
 * Category cards & general interactive buttons:
 * Gentle, cheerful wooden "pop" / marimba-like blip (soft attack, short decay).
 */
export function playButtonPopSound(pitchOffset = 0): void {
  if (!isSoundEnabled()) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + 0.005;
  const baseFreq = 587.33 * Math.pow(2, pitchOffset / 12); // D5 center

  // Rounded wooden marimba fundamental with a tiny playful upward pop
  playTone(ctx, {
    freq: baseFreq * 0.94,
    endFreq: baseFreq * 1.03,
    startTime: now,
    duration: 0.115,
    gain: 0.24,
    type: "sine",
  });

  // Soft woody overtone for tactile warmth
  playTone(ctx, {
    freq: baseFreq * 2,
    startTime: now,
    duration: 0.065,
    gain: 0.065,
    type: "triangle",
  });
}

/**
 * "Back to Cover" / "Kembali ke Sampul":
 * Soft, playful two-note descending chime (G5 -> C5).
 */
export function playBackToCoverSound(): void {
  if (!isSoundEnabled()) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + 0.01;
  // G5 -> C5
  const notes = [
    { freq: 783.99, offset: 0, duration: 0.18, gain: 0.21 },
    { freq: 523.25, offset: 0.11, duration: 0.26, gain: 0.24 },
  ];

  for (const n of notes) {
    playTone(ctx, {
      freq: n.freq,
      startTime: now + n.offset,
      duration: n.duration,
      gain: n.gain,
      type: "sine",
    });
    playTone(ctx, {
      freq: n.freq * 2,
      startTime: now + n.offset + 0.004,
      duration: n.duration * 0.65,
      gain: 0.045,
      type: "triangle",
    });
  }
}
