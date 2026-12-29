const SOUND_KEY = "hny_sound_enabled";

let bgAudio: HTMLAudioElement | null = null;
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(SOUND_KEY) === "true";
}

export function setSoundEnabled(enabled: boolean): boolean {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(SOUND_KEY, enabled ? "true" : "false");
  }
  if (enabled) {
    startCelebrationMusic();
  } else {
    stopCelebrationMusic();
  }
  return enabled;
}

export function startCelebrationMusic(): void {
  if (typeof window === "undefined") return;
  try {
    if (!bgAudio) {
      bgAudio = new Audio("/audio/celebration.mp3");
      bgAudio.loop = true;
      bgAudio.volume = 0.35;
    }
    bgAudio.play().catch(() => {
      // Fallback soft chime if celebration.mp3 is not uploaded yet
      playSynthChime();
    });
  } catch {
    playSynthChime();
  }
}

export function stopCelebrationMusic(): void {
  if (!bgAudio) return;
  try {
    bgAudio.pause();
  } catch {
    // Ignore
  }
}

export function playFireworkSfx(): void {
  if (!isSoundEnabled() || typeof window === "undefined") return;
  try {
    const sfx = new Audio("/audio/firework.mp3");
    sfx.volume = 0.45;
    sfx.play().catch(() => playSynthFirework());
  } catch {
    playSynthFirework();
  }
}

export function playRevealSfx(): void {
  if (!isSoundEnabled() || typeof window === "undefined") return;
  try {
    const sfx = new Audio("/audio/reveal.mp3");
    sfx.volume = 0.55;
    sfx.play().catch(() => playSynthChime());
  } catch {
    playSynthChime();
  }
}

/* Built-in Web Audio API Fallbacks (work even without MP3 files) */

function playSynthFirework(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const duration = 0.28;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    const decay = Math.pow(1 - i / bufferSize, 2.2);
    data[i] = (Math.random() * 2 - 1) * decay * 0.4;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 900;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.35, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start();
}

function playSynthChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6 sparkle chord
  const now = ctx.currentTime;

  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now + i * 0.07);

    gain.gain.setValueAtTime(0.001, now + i * 0.07);
    gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.07 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.07);
    osc.stop(now + i * 0.07 + 0.48);
  });
}
