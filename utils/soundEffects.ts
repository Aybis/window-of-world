/**
 * Kid-friendly, zero-latency Web Audio API sound effects for Jendela Dunia.
 * No external MP3 assets required; AudioContext is lazily created and resumed
 * safely on the first user gesture to comply with browser autoplay policies.
 */

const SOUND_STORAGE_KEY = "jendela-dunia-sound-enabled";

let sharedAudioCtx: AudioContext | null = null;
let cachedEnabled: boolean | null = null;
const soundListeners = new Set<() => void>();
let lastHoverSoundAt = 0;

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

/** True when the shared Web Audio context exists and is actively running. */
export function isAudioUnlocked(): boolean {
  return Boolean(sharedAudioCtx && sharedAudioCtx.state === "running");
}

/** Server snapshot for SSR hydration (locked until client gesture). */
export function getAudioUnlockedServerSnapshot(): boolean {
  return false;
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
      sharedAudioCtx.onstatechange = () => {
        notifySoundListeners();
      };
    }
    if (sharedAudioCtx.state === "suspended") {
      void sharedAudioCtx
        .resume()
        .then(() => {
          notifySoundListeners();
        })
        .catch(() => {
          // Ignore autoplay rejection if called outside a gesture.
        });
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

/** Resume the shared AudioContext from a user gesture and report whether audio is unlocked. */
export async function unlockAudioContext(): Promise<boolean> {
  const ctx = ensureAudioContext();
  if (!ctx) return false;
  if (ctx.state === "suspended") {
    try {
      await ctx.resume();
    } catch {
      // Ignore autoplay errors.
    }
  }
  notifySoundListeners();
  return ctx.state === "running";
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

/**
 * Delicate hover sparkle chime for the primary "Buka Jendela" button.
 * Only plays when audio is already unlocked so passive hovering never triggers warnings.
 */
export function playCtaHoverSound(): void {
  if (!isSoundEnabled() || !isAudioUnlocked()) return;
  const nowMs = Date.now();
  if (nowMs - lastHoverSoundAt < 420) return;
  lastHoverSoundAt = nowMs;

  const ctx = sharedAudioCtx;
  if (!ctx || ctx.state !== "running") return;

  const now = ctx.currentTime + 0.005;
  playTone(ctx, {
    freq: 1567.98, // G6
    startTime: now,
    duration: 0.14,
    gain: 0.038,
    type: "sine",
  });
  playTone(ctx, {
    freq: 2093.0, // C7
    startTime: now + 0.045,
    duration: 0.14,
    gain: 0.038,
    type: "sine",
  });
}

/* ============================================================================
 * Storybook Cover Background Music & Gentle Ocean Breeze Soundscape
 * C Major, 96 BPM (8-bar / 20s loop), pure Web Audio API (no MP3 assets)
 * ========================================================================== */

const COVER_STEP_DURATION = 60 / 96 / 2; // 0.3125s per eighth-note step
const COVER_TOTAL_STEPS = 64; // 8 bars * 8 eighth-note steps = 20s loop

const COVER_CHORDS: readonly (readonly number[])[] = [
  [130.81, 196.0, 293.66, 329.63], // Bar 0: Cmaj9 (C3, G3, D4, E4)
  [110.0, 164.81, 261.63, 392.0], // Bar 1: Am11 (A2, E3, C4, G4)
  [87.31, 130.81, 220.0, 329.63], // Bar 2: Fmaj7 (F2, C3, A3, E4)
  [98.0, 146.83, 196.0, 246.94], // Bar 3: Gsus4/G (G2, D3, G3, B3)
  [164.81, 246.94, 293.66, 392.0], // Bar 4: Em7 (E3, B3, D4, G4)
  [110.0, 164.81, 196.0, 261.63], // Bar 5: Am7 (A2, E3, G3, C4)
  [146.83, 220.0, 261.63, 349.23], // Bar 6: Dm9 (D3, A3, C4, F4)
  [98.0, 146.83, 174.61, 246.94], // Bar 7: G13 (G2, D3, F3, B3)
];

// [stepIndex, freqHz, durationInSteps]
const COVER_MELODY: readonly (readonly [number, number, number])[] = [
  // Bar 0
  [0, 659.25, 3], // E5
  [3, 783.99, 1], // G5
  [4, 1046.5, 3], // C6
  [7, 987.77, 1], // B5
  // Bar 1
  [8, 880.0, 3], // A5
  [11, 783.99, 1], // G5
  [12, 659.25, 4], // E5
  // Bar 2
  [16, 698.46, 2], // F5
  [18, 783.99, 2], // G5
  [20, 880.0, 3], // A5
  [23, 1046.5, 1], // C6
  // Bar 3
  [24, 783.99, 6], // G5 (breathing room + bird chirp at step 29)
  // Bar 4
  [32, 783.99, 2], // G5
  [34, 987.77, 2], // B5
  [36, 1174.66, 3], // D6
  [39, 987.77, 1], // B5
  // Bar 5
  [40, 1046.5, 3], // C6
  [43, 880.0, 1], // A5
  [44, 783.99, 4], // G5
  // Bar 6
  [48, 698.46, 2], // F5
  [50, 659.25, 2], // E5
  [52, 587.33, 2], // D5
  [54, 880.0, 2], // A5
  // Bar 7
  [56, 783.99, 4], // G5
  [60, 1174.66, 2], // D6
  [62, 987.77, 2], // B5
];

interface CoverMusicGraph {
  ctx: AudioContext;
  masterGain: GainNode;
  dryGain: GainNode;
  wetGain: GainNode;
  reverb: ConvolverNode;
  harpFilter: BiquadFilterNode;
  oceanSource: AudioBufferSourceNode;
  oceanFilter: BiquadFilterNode;
  oceanGain: GainNode;
  oceanLfo: OscillatorNode;
  oceanLfoGain: GainNode;
  schedulerId: number;
  cleanupTimerId: number | null;
  stepIndex: number;
  nextNoteTime: number;
}

const reverbBufferCache = new WeakMap<AudioContext, AudioBuffer>();
const oceanNoiseCache = new WeakMap<AudioContext, AudioBuffer>();

let coverMusicDesired = false;
let activeCoverGraph: CoverMusicGraph | null = null;
let unlockListenersAttached = false;
let visibilityListenerAttached = false;

function getOrCreateReverbBuffer(ctx: AudioContext): AudioBuffer {
  const cached = reverbBufferCache.get(ctx);
  if (cached) return cached;

  const duration = 1.25;
  const length = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let smooth = 0;
    for (let i = 0; i < length; i++) {
      const progress = i / length;
      const decay = Math.pow(1 - progress, 2.8);
      const raw = Math.random() * 2 - 1;
      // Gentle one-pole lowpass for a warm, velvety storybook room tail
      smooth = smooth * 0.72 + raw * 0.28;
      data[i] = smooth * decay * 0.65;
    }
  }

  reverbBufferCache.set(ctx, buffer);
  return buffer;
}

function getOrCreateOceanBuffer(ctx: AudioContext): AudioBuffer {
  const cached = oceanNoiseCache.get(ctx);
  if (cached) return cached;

  const duration = 4.0;
  const length = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  // Soft pink-ish smoothed noise with gentle fade overlap for seamless looping
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    const sample = (b0 + b1 + b2 + white * 0.02) * 0.35;
    data[i] = Math.max(-1, Math.min(1, sample));
  }

  // Smooth loop seam over the last 250ms
  const seam = Math.floor(ctx.sampleRate * 0.25);
  for (let i = 0; i < seam; i++) {
    const t = i / seam;
    const endIdx = length - seam + i;
    data[endIdx] = data[endIdx] * (1 - t) + data[i] * t;
  }

  oceanNoiseCache.set(ctx, buffer);
  return buffer;
}

function scheduleHarpNote(graph: CoverMusicGraph, freq: number, startTime: number, duration: number): void {
  const { ctx, harpFilter } = graph;
  const oscTri = ctx.createOscillator();
  const oscSine = ctx.createOscillator();
  const amp = ctx.createGain();

  oscTri.type = "triangle";
  oscTri.frequency.setValueAtTime(freq, startTime);
  oscSine.type = "sine";
  oscSine.frequency.setValueAtTime(freq, startTime);

  const triGain = ctx.createGain();
  triGain.gain.setValueAtTime(0.45, startTime);
  const sineGain = ctx.createGain();
  sineGain.gain.setValueAtTime(0.55, startTime);

  amp.gain.setValueAtTime(0.0001, startTime);
  amp.gain.linearRampToValueAtTime(0.048, startTime + 0.024);
  amp.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscTri.connect(triGain);
  oscSine.connect(sineGain);
  triGain.connect(amp);
  sineGain.connect(amp);
  amp.connect(harpFilter);

  oscTri.onended = () => {
    oscTri.disconnect();
    oscSine.disconnect();
    triGain.disconnect();
    sineGain.disconnect();
    amp.disconnect();
  };

  oscTri.start(startTime);
  oscSine.start(startTime);
  oscTri.stop(startTime + duration + 0.04);
  oscSine.stop(startTime + duration + 0.04);
}

function scheduleCelestaNote(graph: CoverMusicGraph, freq: number, startTime: number, duration: number): void {
  const { ctx, dryGain, wetGain } = graph;
  const oscBody = ctx.createOscillator();
  const oscBell = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  const bellGain = ctx.createGain();

  oscBody.type = "sine";
  oscBody.frequency.setValueAtTime(freq, startTime);
  oscBell.type = "sine";
  oscBell.frequency.setValueAtTime(freq * 2, startTime);

  const decay = Math.max(0.55, duration * 1.15);
  bodyGain.gain.setValueAtTime(0.0001, startTime);
  bodyGain.gain.linearRampToValueAtTime(0.085, startTime + 0.016);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, startTime + decay);

  bellGain.gain.setValueAtTime(0.0001, startTime);
  bellGain.gain.linearRampToValueAtTime(0.022, startTime + 0.012);
  bellGain.gain.exponentialRampToValueAtTime(0.0001, startTime + decay * 0.55);

  oscBody.connect(bodyGain);
  oscBell.connect(bellGain);
  bodyGain.connect(dryGain);
  bodyGain.connect(wetGain);
  bellGain.connect(dryGain);
  bellGain.connect(wetGain);

  oscBody.onended = () => {
    oscBody.disconnect();
    oscBell.disconnect();
    bodyGain.disconnect();
    bellGain.disconnect();
  };

  oscBody.start(startTime);
  oscBell.start(startTime);
  oscBody.stop(startTime + decay + 0.05);
  oscBell.stop(startTime + decay * 0.55 + 0.05);
}

function scheduleBirdChirp(graph: CoverMusicGraph, startTime: number): void {
  const { ctx, wetGain, dryGain } = graph;
  const chirps = [
    { offset: 0, startFreq: 1480, endFreq: 1760, dur: 0.075 },
    { offset: 0.11, startFreq: 1568, endFreq: 1975, dur: 0.085 },
  ];

  for (const c of chirps) {
    const t = startTime + c.offset;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(c.startFreq, t);
    osc.frequency.exponentialRampToValueAtTime(c.endFreq, t + c.dur);

    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.linearRampToValueAtTime(0.022, t + 0.016);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + c.dur + 0.02);

    osc.connect(amp);
    amp.connect(wetGain);
    amp.connect(dryGain);

    osc.onended = () => {
      osc.disconnect();
      amp.disconnect();
    };

    osc.start(t);
    osc.stop(t + c.dur + 0.04);
  }
}

function scheduleCoverStep(graph: CoverMusicGraph, stepIndex: number, startTime: number): void {
  const barIndex = Math.floor(stepIndex / 8);
  const stepInBar = stepIndex % 8;

  // Soft rolled harp arpeggio on the first four eighth-notes of each bar
  if (stepInBar < 4) {
    const chord = COVER_CHORDS[barIndex];
    const freq = chord?.[stepInBar];
    if (freq) {
      scheduleHarpNote(graph, freq, startTime, COVER_STEP_DURATION * 6.5);
    }
  }

  // Celesta / music-box melody notes
  for (const [noteStep, freq, durSteps] of COVER_MELODY) {
    if (noteStep === stepIndex) {
      scheduleCelestaNote(graph, freq, startTime, durSteps * COVER_STEP_DURATION);
    }
  }

  // Sweet morning bird chirp ornament during Bar 3's rest
  if (stepIndex === 29) {
    scheduleBirdChirp(graph, startTime);
  }
}

function stopActiveCoverNodes(fadeSeconds: number): void {
  const graph = activeCoverGraph;
  if (!graph) return;
  activeCoverGraph = null;

  window.clearInterval(graph.schedulerId);
  if (graph.cleanupTimerId !== null) {
    window.clearTimeout(graph.cleanupTimerId);
    graph.cleanupTimerId = null;
  }

  const { ctx, masterGain } = graph;
  const now = ctx.currentTime;
  try {
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.05, fadeSeconds));
  } catch {
    // Ignore if AudioContext is already closing/closed.
  }

  const cleanupDelayMs = Math.ceil((Math.max(0.05, fadeSeconds) + 0.08) * 1000);
  graph.cleanupTimerId = window.setTimeout(() => {
    try {
      graph.oceanSource.stop();
      graph.oceanLfo.stop();
    } catch {
      // Ignore already stopped sources.
    }
    try {
      graph.oceanSource.disconnect();
      graph.oceanFilter.disconnect();
      graph.oceanGain.disconnect();
      graph.oceanLfo.disconnect();
      graph.oceanLfoGain.disconnect();
      graph.harpFilter.disconnect();
      graph.dryGain.disconnect();
      graph.wetGain.disconnect();
      graph.reverb.disconnect();
      graph.masterGain.disconnect();
    } catch {
      // Ignore already disconnected nodes.
    }
  }, cleanupDelayMs);
}

function startActiveCoverNodes(ctx: AudioContext): void {
  if (activeCoverGraph) return;
  if (typeof document !== "undefined" && document.hidden) return;

  const now = ctx.currentTime + 0.03;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.exponentialRampToValueAtTime(0.85, now + 0.85);
  masterGain.connect(ctx.destination);

  const dryGain = ctx.createGain();
  dryGain.gain.setValueAtTime(0.86, now);
  dryGain.connect(masterGain);

  const reverb = ctx.createConvolver();
  reverb.buffer = getOrCreateReverbBuffer(ctx);
  const wetGain = ctx.createGain();
  wetGain.gain.setValueAtTime(0.26, now);
  wetGain.connect(reverb);
  reverb.connect(masterGain);

  const harpFilter = ctx.createBiquadFilter();
  harpFilter.type = "lowpass";
  harpFilter.frequency.setValueAtTime(1150, now);
  harpFilter.Q.setValueAtTime(0.6, now);
  harpFilter.connect(dryGain);
  harpFilter.connect(wetGain);

  // Gentle breathing ocean waves bed
  const oceanSource = ctx.createBufferSource();
  oceanSource.buffer = getOrCreateOceanBuffer(ctx);
  oceanSource.loop = true;

  const oceanFilter = ctx.createBiquadFilter();
  oceanFilter.type = "lowpass";
  oceanFilter.frequency.setValueAtTime(340, now);
  oceanFilter.Q.setValueAtTime(0.7, now);

  const oceanGain = ctx.createGain();
  oceanGain.gain.setValueAtTime(0.011, now);

  const oceanLfo = ctx.createOscillator();
  oceanLfo.type = "sine";
  oceanLfo.frequency.setValueAtTime(0.14, now); // ~7.1s calm wave cycle
  const oceanLfoGain = ctx.createGain();
  oceanLfoGain.gain.setValueAtTime(0.007, now); // breathes smoothly between 0.004 and 0.018

  oceanLfo.connect(oceanLfoGain);
  oceanLfoGain.connect(oceanGain.gain);
  oceanSource.connect(oceanFilter);
  oceanFilter.connect(oceanGain);
  oceanGain.connect(masterGain);

  oceanSource.start(now);
  oceanLfo.start(now);

  const graph: CoverMusicGraph = {
    ctx,
    masterGain,
    dryGain,
    wetGain,
    reverb,
    harpFilter,
    oceanSource,
    oceanFilter,
    oceanGain,
    oceanLfo,
    oceanLfoGain,
    schedulerId: 0,
    cleanupTimerId: null,
    stepIndex: 0,
    nextNoteTime: now,
  };

  const pump = () => {
    if (!coverMusicDesired || !isSoundEnabled() || activeCoverGraph !== graph) return;
    if (ctx.state !== "running") return;

    // Resync gracefully if the tab was throttled
    if (graph.nextNoteTime < ctx.currentTime - 0.15) {
      graph.nextNoteTime = ctx.currentTime + 0.05;
    }

    while (graph.nextNoteTime < ctx.currentTime + 0.35) {
      scheduleCoverStep(graph, graph.stepIndex, graph.nextNoteTime);
      graph.nextNoteTime += COVER_STEP_DURATION;
      graph.stepIndex = (graph.stepIndex + 1) % COVER_TOTAL_STEPS;
    }
  };

  pump();
  graph.schedulerId = window.setInterval(pump, 160);
  activeCoverGraph = graph;
}

function handleGestureUnlock(): void {
  if (!coverMusicDesired || !isSoundEnabled()) {
    detachUnlockListeners();
    return;
  }
  void unlockAudioContext().then((unlocked) => {
    if (unlocked) {
      detachUnlockListeners();
      if (coverMusicDesired && isSoundEnabled() && sharedAudioCtx) {
        startActiveCoverNodes(sharedAudioCtx);
      }
    }
  });
}

function attachUnlockListeners(): void {
  if (typeof window === "undefined" || unlockListenersAttached) return;
  unlockListenersAttached = true;
  window.addEventListener("pointerdown", handleGestureUnlock, { passive: true });
  window.addEventListener("keydown", handleGestureUnlock, { passive: true });
  window.addEventListener("touchstart", handleGestureUnlock, { passive: true });
}

function detachUnlockListeners(): void {
  if (typeof window === "undefined" || !unlockListenersAttached) return;
  unlockListenersAttached = false;
  window.removeEventListener("pointerdown", handleGestureUnlock);
  window.removeEventListener("keydown", handleGestureUnlock);
  window.removeEventListener("touchstart", handleGestureUnlock);
}

function handleVisibilityChange(): void {
  if (typeof document === "undefined") return;
  if (document.hidden) {
    stopActiveCoverNodes(0.25);
  } else if (coverMusicDesired && isSoundEnabled() && sharedAudioCtx?.state === "running") {
    startActiveCoverNodes(sharedAudioCtx);
  }
}

function attachVisibilityListener(): void {
  if (typeof document === "undefined" || visibilityListenerAttached) return;
  visibilityListenerAttached = true;
  document.addEventListener("visibilitychange", handleVisibilityChange);
}

function detachVisibilityListener(): void {
  if (typeof document === "undefined" || !visibilityListenerAttached) return;
  visibilityListenerAttached = false;
  document.removeEventListener("visibilitychange", handleVisibilityChange);
}

/**
 * Start the gentle storybook cover music & ocean-breeze soundscape.
 * If browser autoplay blocks the AudioContext, attaches one-time gesture
 * listeners so music begins automatically on the first interaction.
 */
export function startCoverMusic(): void {
  if (typeof window === "undefined") return;
  coverMusicDesired = true;
  if (!isSoundEnabled()) {
    stopActiveCoverNodes(0.25);
    return;
  }

  attachVisibilityListener();
  const ctx = ensureAudioContext();
  if (!ctx) return;

  if (ctx.state === "running") {
    detachUnlockListeners();
    startActiveCoverNodes(ctx);
  } else {
    attachUnlockListeners();
  }
}

/** Fade out and clean up the cover music & ambient soundscape. */
export function stopCoverMusic(fadeSeconds = 0.45): void {
  coverMusicDesired = false;
  detachUnlockListeners();
  detachVisibilityListener();
  stopActiveCoverNodes(fadeSeconds);
}

/**
 * Play a gentle, exciting rocket liftoff whoosh + warm rumble when launching
 * the 3D rocket. Respects the user's sound toggle and requires no MP3 file.
 */
export function playRocketLaunchSound(): void {
  if (typeof window === "undefined" || !isSoundEnabled()) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const duration = 2.6;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(140, now);
    filter.frequency.exponentialRampToValueAtTime(620, now + 0.9);
    filter.frequency.exponentialRampToValueAtTime(220, now + duration);
    filter.Q.setValueAtTime(0.8, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 1.4);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration);

    // Subtle rising chime for magical storybook liftoff feel
    playTone(ctx, { freq: 392, endFreq: 784, startTime: now + 0.05, duration: 0.55, gain: 0.045, type: "sine" });
    playTone(ctx, { freq: 523.25, endFreq: 1046.5, startTime: now + 0.22, duration: 0.65, gain: 0.04, type: "triangle" });
  } catch {
    // Ignore audio errors on restricted devices.
  }
}
