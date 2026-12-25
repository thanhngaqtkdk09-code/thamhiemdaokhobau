// Premium warm cartoon game audio engine + native Vietnamese Gemini TTS voice

const PRAISE_BOARD = 'Bạn làm đúng rồi, giỏi quá!';
const PRAISE_VICTORY = 'Chúc mừng bạn đã chinh phục được đảo kho báu!';

function buildIslandPraise(stageName: string): string {
  return `Chúc mừng bạn hoàn thành nhiệm vụ của đảo ${stageName}, mời bạn sang đảo tiếp theo!`;
}

const PRELOAD_ISLAND_NAMES = [
  'Rừng Trắc Nghiệm',
  'Cầu Đúng, Sai',
  'Hang Nối Ghép',
  'Kho Báu Điền Từ',
];

const STATIC_VOICE_URLS: Record<string, string> = {
  [PRAISE_BOARD]: '/audio/praise_board.wav',
  [PRAISE_VICTORY]: '/audio/victory.wav',
  [buildIslandPraise('Rừng Trắc Nghiệm')]: '/audio/island_1.wav',
  [buildIslandPraise('Cầu Đúng, Sai')]: '/audio/island_2.wav',
  [buildIslandPraise('Hang Nối Ghép')]: '/audio/island_3.wav',
  [buildIslandPraise('Kho Báu Điền Từ')]: '/audio/island_4.wav',
};

interface AudioGraph {
  ctx: AudioContext;
  dryBus: GainNode;
  wetBus: GainNode;
}

let graph: AudioGraph | null = null;
let activeAudioEl: HTMLAudioElement | null = null;
let activeBufferSource: AudioBufferSourceNode | null = null;
let praiseTimer: number | null = null;
let hasPreloaded = false;

const ttsBlobUrlCache = new Map<string, string>();
const ttsBufferCache = new Map<string, AudioBuffer>();
const ttsInFlight = new Map<string, Promise<ArrayBuffer | null>>();

function getAudioGraph(): AudioGraph | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;

  if (!graph) {
    const ctx = new Ctx();

    // Gentle master compressor keeps layered bells & chords warm and balanced
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, ctx.currentTime);
    compressor.knee.setValueAtTime(18, ctx.currentTime);
    compressor.ratio.setValueAtTime(3.2, ctx.currentTime);
    compressor.attack.setValueAtTime(0.008, ctx.currentTime);
    compressor.release.setValueAtTime(0.18, ctx.currentTime);

    // Master lowpass rounds off harsh digital highs on small laptop/tablet speakers
    const masterFilter = ctx.createBiquadFilter();
    masterFilter.type = 'lowpass';
    masterFilter.frequency.setValueAtTime(6200, ctx.currentTime);
    masterFilter.Q.setValueAtTime(0.6, ctx.currentTime);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.85, ctx.currentTime);

    const dryBus = ctx.createGain();
    dryBus.gain.setValueAtTime(0.95, ctx.currentTime);

    // Subtle shimmering echo bus for bells, crystals, and victory chimes
    const wetBus = ctx.createGain();
    wetBus.gain.setValueAtTime(0.32, ctx.currentTime);

    const delay = ctx.createDelay(0.5);
    delay.delayTime.setValueAtTime(0.175, ctx.currentTime);

    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.setValueAtTime(2800, ctx.currentTime);

    const feedback = ctx.createGain();
    feedback.gain.setValueAtTime(0.28, ctx.currentTime);

    wetBus.connect(delay);
    delay.connect(delayFilter);
    delayFilter.connect(feedback);
    feedback.connect(delay);
    delayFilter.connect(masterFilter);

    dryBus.connect(masterFilter);
    masterFilter.connect(compressor);
    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    graph = { ctx, dryBus, wetBus };
  }

  if (graph.ctx.state === 'suspended') {
    graph.ctx.resume().catch(() => {});
  }

  // Silently warm up Vietnamese praise clips after the first user interaction
  if (!hasPreloaded) {
    hasPreloaded = true;
    void fetchTtsBytes(PRAISE_BOARD);
    void fetchTtsBytes(PRAISE_VICTORY);
    PRELOAD_ISLAND_NAMES.forEach((name) => {
      void fetchTtsBytes(buildIslandPraise(name));
    });
  }

  return graph;
}

/** Tactile wooden bubble pop for clicks & picking tiles */
function playPop(freq: number, endFreq: number, volume = 0.14, delay = 0) {
  const g = getAudioGraph();
  if (!g) return;
  const { ctx, dryBus } = g;
  const t = ctx.currentTime + delay;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(endFreq, t + 0.055);

  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(volume, t + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);

  osc.connect(gain);
  gain.connect(dryBus);
  osc.start(t);
  osc.stop(t + 0.1);
}

/** Warm wooden marimba note (fundamental + subtle harmonic body + rounded transient) */
function playMarimba(freq: number, duration = 0.24, volume = 0.16, delay = 0, wet = 0.15) {
  const g = getAudioGraph();
  if (!g) return;
  const { ctx, dryBus, wetBus } = g;
  const t = ctx.currentTime + delay;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(4000, freq * 5), t);
  filter.frequency.exponentialRampToValueAtTime(Math.max(500, freq * 1.8), t + duration);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.linearRampToValueAtTime(volume, t + 0.006);
  env.gain.exponentialRampToValueAtTime(0.0001, t + duration);

  // Main wooden fundamental
  const osc1 = ctx.createOscillator();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, t);

  // Soft warm triangle overtone (4th partial gives classic marimba character)
  const osc2 = ctx.createOscillator();
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq * 2, t);
  const g2 = ctx.createGain();
  g2.gain.setValueAtTime(0.18, t);
  g2.gain.exponentialRampToValueAtTime(0.001, t + duration * 0.45);

  osc1.connect(filter);
  osc2.connect(g2);
  g2.connect(filter);

  filter.connect(env);
  env.connect(dryBus);

  if (wet > 0) {
    const send = ctx.createGain();
    send.gain.setValueAtTime(wet, t);
    env.connect(send);
    send.connect(wetBus);
  }

  osc1.start(t);
  osc2.start(t);
  osc1.stop(t + duration + 0.04);
  osc2.stop(t + duration + 0.04);
}

/** Sparkling glockenspiel / fairy chime bell for rewards & crystal links */
function playBell(freq: number, duration = 0.55, volume = 0.13, delay = 0, wet = 0.42) {
  const g = getAudioGraph();
  if (!g) return;
  const { ctx, dryBus, wetBus } = g;
  const t = ctx.currentTime + delay;

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.linearRampToValueAtTime(volume, t + 0.007);
  env.gain.exponentialRampToValueAtTime(0.0001, t + duration);

  const partials: Array<[number, number, number]> = [
    [1, 1.0, duration],
    [2, 0.3, duration * 0.6],
    [3.01, 0.12, duration * 0.35],
  ];

  partials.forEach(([ratio, level, dec]) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * ratio, t);
    const pGain = ctx.createGain();
    pGain.gain.setValueAtTime(level, t);
    pGain.gain.exponentialRampToValueAtTime(0.0001, t + dec);
    osc.connect(pGain);
    pGain.connect(env);
    osc.start(t);
    osc.stop(t + dec + 0.04);
  });

  env.connect(dryBus);
  if (wet > 0) {
    const send = ctx.createGain();
    send.gain.setValueAtTime(wet, t);
    env.connect(send);
    send.connect(wetBus);
  }
}

/** Lush warm harp-pad chord note for fanfares and victory chest */
function playWarmPad(freq: number, duration = 0.75, volume = 0.065, delay = 0) {
  const g = getAudioGraph();
  if (!g) return;
  const { ctx, dryBus, wetBus } = g;
  const t = ctx.currentTime + delay;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1600, t);
  filter.frequency.exponentialRampToValueAtTime(700, t + duration);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.linearRampToValueAtTime(volume, t + 0.035);
  env.gain.exponentialRampToValueAtTime(0.0001, t + duration);

  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, t);

  const oscDetune = ctx.createOscillator();
  oscDetune.type = 'sine';
  oscDetune.frequency.setValueAtTime(freq * 1.003, t);

  osc.connect(filter);
  oscDetune.connect(filter);
  filter.connect(env);
  env.connect(dryBus);

  const send = ctx.createGain();
  send.gain.setValueAtTime(0.35, t);
  env.connect(send);
  send.connect(wetBus);

  osc.start(t);
  oscDetune.start(t);
  osc.stop(t + duration + 0.05);
  oscDetune.stop(t + duration + 0.05);
}

/** Fetch WAV bytes from bundled static /audio/*.wav first, falling back to /api/tts for custom phrases */
async function fetchTtsBytes(text: string): Promise<ArrayBuffer | null> {
  if (typeof window === 'undefined') return null;
  if (ttsBufferCache.has(text) || ttsBlobUrlCache.has(text)) return null;

  const existing = ttsInFlight.get(text);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const staticUrl = STATIC_VOICE_URLS[text];
      const response = staticUrl
        ? await fetch(staticUrl)
        : await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, voice: 'Kore' }),
          });
      if (!response.ok) return null;
      const bytes = await response.arrayBuffer();
      if (!bytes.byteLength) return null;

      // Save Blob URL for guaranteed HTMLAudio playback fallback
      const mimeType = response.headers.get('Content-Type') || 'audio/wav';
      const blob = new Blob([bytes], { type: mimeType });
      ttsBlobUrlCache.set(text, URL.createObjectURL(blob));

      // Also decode into Web Audio buffer for instant zero-lag playback
      const g = getAudioGraph();
      if (g) {
        try {
          const decoded = await g.ctx.decodeAudioData(bytes.slice(0));
          ttsBufferCache.set(text, decoded);
        } catch {
          // Blob URL fallback remains available
        }
      }
      return bytes;
    } catch {
      return null;
    } finally {
      ttsInFlight.delete(text);
    }
  })();

  ttsInFlight.set(text, promise);
  return promise;
}

function stopCurrentVoice() {
  if (praiseTimer !== null) {
    window.clearTimeout(praiseTimer);
    praiseTimer = null;
  }
  if (activeBufferSource) {
    try {
      activeBufferSource.stop();
    } catch {
      // Ignore already-stopped source
    }
    activeBufferSource = null;
  }
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // Ignore
    }
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

/**
 * Plays native Vietnamese praise speech from our server-side Gemini TTS endpoint.
 * Strictly avoids falling back to English browser voices!
 */
export async function speakPraise(text: string, muted: boolean): Promise<void> {
  if (muted || typeof window === 'undefined') return;
  stopCurrentVoice();

  // Warm/fetch if not cached yet
  if (!ttsBufferCache.has(text) && !ttsBlobUrlCache.has(text)) {
    await fetchTtsBytes(text);
  }

  // 1) Instant playback via decoded Web AudioBuffer
  const cachedBuf = ttsBufferCache.get(text);
  const g = getAudioGraph();
  if (cachedBuf && g) {
    try {
      const source = g.ctx.createBufferSource();
      source.buffer = cachedBuf;
      const voiceGain = g.ctx.createGain();
      voiceGain.gain.setValueAtTime(1.08, g.ctx.currentTime);
      source.connect(voiceGain);
      voiceGain.connect(g.ctx.destination);
      activeBufferSource = source;
      source.onended = () => {
        if (activeBufferSource === source) activeBufferSource = null;
      };
      source.start(0);
      return;
    } catch {
      // Fall through to HTMLAudioElement
    }
  }

  // 2) Fallback playback via Blob URL or direct static /audio/*.wav URL
  const fallbackUrl = ttsBlobUrlCache.get(text) ?? STATIC_VOICE_URLS[text];
  if (fallbackUrl) {
    try {
      const el = new Audio(fallbackUrl);
      el.volume = 1;
      activeAudioEl = el;
      el.onended = () => {
        if (activeAudioEl === el) activeAudioEl = null;
      };
      await el.play();
      return;
    } catch {
      // Fall through to strict native Vietnamese browser voice check
    }
  }

  // 3) ONLY use browser speechSynthesis if an actual Vietnamese voice is installed
  if ('speechSynthesis' in window) {
    try {
      const synth = window.speechSynthesis;
      const viVoice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith('vi'));
      if (viVoice) {
        const utter = new SpeechSynthesisUtterance(text);
        utter.voice = viVoice;
        utter.lang = viVoice.lang;
        utter.rate = 0.98;
        utter.pitch = 1.08;
        utter.volume = 1;
        synth.speak(utter);
      }
    } catch {
      // Silently rely on the upgraded musical fanfare instead of English speech
    }
  }
}

export const soundFX = {
  /** Stop any currently playing praise voice immediately (e.g. on mute toggle) */
  stopVoice() {
    stopCurrentVoice();
  },

  /** Preload Vietnamese praise audio clips eagerly after user gesture */
  preloadPraise() {
    if (hasPreloaded) return;
    hasPreloaded = true;
    void fetchTtsBytes(PRAISE_BOARD);
    void fetchTtsBytes(PRAISE_VICTORY);
    PRELOAD_ISLAND_NAMES.forEach((name) => {
      void fetchTtsBytes(buildIslandPraise(name));
    });
  },

  /** Cute wooden bubble pop */
  click(muted: boolean) {
    if (muted) return;
    playPop(520, 780, 0.12, 0);
    playMarimba(1046.5, 0.06, 0.035, 0, 0);
  },

  /** Gentle double hollow-wood tap for locked islands */
  locked(muted: boolean) {
    if (muted) return;
    playMarimba(246.94, 0.13, 0.14, 0, 0.05);
    playMarimba(196.0, 0.16, 0.13, 0.09, 0.05);
  },

  /** Sparkling rising glockenspiel triad for correct answers */
  correct(muted: boolean) {
    if (muted) return;
    playMarimba(523.25, 0.22, 0.13, 0, 0.18);
    playBell(659.25, 0.36, 0.1, 0.075, 0.3);
    playBell(783.99, 0.42, 0.11, 0.15, 0.35);
    playBell(1046.5, 0.62, 0.12, 0.225, 0.48);
  },

  /** Friendly encouraging downward marimba bonk (never harsh!) */
  wrong(muted: boolean) {
    if (muted) return;
    playMarimba(329.63, 0.18, 0.13, 0, 0.08);
    playMarimba(261.63, 0.26, 0.13, 0.12, 0.1);
  },

  /** Magical crystal harp pluck when connecting matching pairs */
  link(muted: boolean) {
    if (muted) return;
    playPop(620, 960, 0.08, 0);
    playBell(783.99, 0.4, 0.1, 0.02, 0.38);
    playBell(1174.66, 0.52, 0.09, 0.08, 0.45);
  },

  /** Warm treasure map fragment unlock flourish */
  mapPiece(muted: boolean) {
    if (muted) return;
    playWarmPad(261.63, 0.85, 0.055, 0);
    playWarmPad(329.63, 0.85, 0.045, 0.04);
    playBell(523.25, 0.38, 0.1, 0, 0.35);
    playBell(659.25, 0.38, 0.1, 0.09, 0.35);
    playBell(783.99, 0.42, 0.11, 0.18, 0.4);
    playBell(987.77, 0.48, 0.1, 0.27, 0.42);
    playBell(1046.5, 0.82, 0.13, 0.36, 0.5);
  },

  /** Festive mini-fanfare + real native Vietnamese praise voice */
  praiseBoardDone(muted: boolean) {
    if (muted) return;
    stopCurrentVoice();
    // Bright C major adventure fanfare
    playWarmPad(261.63, 0.9, 0.055, 0);
    playWarmPad(392.0, 0.9, 0.05, 0.05);
    playMarimba(523.25, 0.2, 0.12, 0, 0.2);
    playMarimba(659.25, 0.2, 0.12, 0.09, 0.2);
    playMarimba(783.99, 0.22, 0.12, 0.18, 0.25);
    playBell(1046.5, 0.72, 0.13, 0.27, 0.48);
    playBell(1318.51, 0.76, 0.08, 0.33, 0.5);

    praiseTimer = window.setTimeout(() => {
      void speakPraise(PRAISE_BOARD, muted);
    }, 440);
  },

  /** Celebrate finishing an island and invite the student to the next island */
  islandComplete(stageName: string, muted: boolean) {
    if (muted) return;
    stopCurrentVoice();
    // Warm treasure-map discovery fanfare
    playWarmPad(261.63, 0.9, 0.055, 0);
    playWarmPad(329.63, 0.9, 0.045, 0.04);
    playBell(523.25, 0.36, 0.1, 0, 0.35);
    playBell(659.25, 0.36, 0.1, 0.08, 0.35);
    playBell(783.99, 0.4, 0.11, 0.16, 0.4);
    playBell(1046.5, 0.78, 0.13, 0.25, 0.48);

    const phrase = buildIslandPraise(stageName);
    praiseTimer = window.setTimeout(() => {
      void speakPraise(phrase, muted);
    }, 460);
  },

  /** Grand treasure-chest celebration fanfare + native Vietnamese praise */
  victory(muted: boolean) {
    if (muted) return;
    stopCurrentVoice();
    // Joyful rising harp arpeggio into warm C major chord bloom
    const arp = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    arp.forEach((n, i) => {
      playBell(n, i === arp.length - 1 ? 1.15 : 0.42, i === arp.length - 1 ? 0.13 : 0.09, i * 0.09, 0.45);
    });
    playWarmPad(261.63, 1.3, 0.06, 0.18);
    playWarmPad(329.63, 1.3, 0.05, 0.22);
    playWarmPad(392.0, 1.3, 0.05, 0.26);
    playWarmPad(523.25, 1.35, 0.045, 0.3);
    // Final golden coin sparkle
    playBell(1567.98, 0.75, 0.06, 0.55, 0.55);

    praiseTimer = window.setTimeout(() => {
      void speakPraise(PRAISE_VICTORY, muted);
    }, 680);
  },
};
