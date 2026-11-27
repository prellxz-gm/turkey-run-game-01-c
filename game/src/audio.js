// Synthesized WebAudio sounds only — every tone is generated in code,
// no audio files, no network. Created lazily on the first user gesture so
// browsers allow it; every call is safe when audio is unavailable.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      context = new Ctor();
    } catch {
      return null;
    }
    return context;
  }

  function tone(freq, duration, type, volume, slideTo) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx || ctx.state === 'suspended') {
      if (ctx) ctx.resume().catch(() => {});
      return;
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function chord(freqs, duration, type, volume) {
    for (const freq of freqs) tone(freq, duration, type, volume / freqs.length);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    step() {
      tone(180, 0.07, 'triangle', 0.05, 140);
    },
    pickup() {
      tone(660, 0.12, 'sine', 0.12, 990);
      tone(990, 0.18, 'sine', 0.08, 1320);
    },
    decoy() {
      tone(520, 0.1, 'square', 0.05, 700);
    },
    alert() {
      tone(220, 0.28, 'sawtooth', 0.14, 440);
      tone(330, 0.28, 'sawtooth', 0.1, 550);
    },
    jump() {
      tone(300, 0.18, 'sine', 0.1, 640);
    },
    thud() {
      tone(140, 0.22, 'sine', 0.18, 60);
    },
    caught() {
      tone(392, 0.3, 'sawtooth', 0.14, 196);
      tone(311, 0.4, 'sawtooth', 0.14, 155);
      tone(233, 0.7, 'sawtooth', 0.14, 110);
    },
    escape() {
      chord([523, 659, 784, 1047], 0.9, 'triangle', 0.16);
      tone(1047, 0.5, 'sine', 0.1, 1568);
    },
    gate() {
      chord([392, 523, 659], 0.5, 'triangle', 0.12);
    },
    sizzle() {
      tone(1200, 0.15, 'sawtooth', 0.03, 900);
    },
  };
}
