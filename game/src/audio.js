// Synthesized sound with the Web Audio API — no audio files, nothing to
// download. The context is created on the first user gesture (browsers block
// sound before one) and every effect is a short oscillator sweep.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context === null) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(startFreq, endFreq, duration, type, volume, delay = 0) {
    if (muted) return;
    const ctx = ensure();
    if (ctx === null) return;
    const when = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, when);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), when + duration);
    gain.gain.setValueAtTime(volume, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(when);
    osc.stop(when + duration + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    jump() {
      tone(280, 620, 0.14, 'square', 0.08);
    },
    pickup() {
      tone(880, 880, 0.07, 'sine', 0.1);
      tone(1318, 1318, 0.1, 'sine', 0.1, 0.07);
    },
    drumstick() {
      tone(660, 660, 0.08, 'sine', 0.1);
      tone(880, 880, 0.08, 'sine', 0.1, 0.08);
      tone(1320, 1320, 0.14, 'sine', 0.1, 0.16);
    },
    hit() {
      tone(180, 55, 0.25, 'sawtooth', 0.14);
      tone(1200, 700, 0.08, 'square', 0.06);
    },
    caught() {
      tone(392, 392, 0.16, 'triangle', 0.12);
      tone(311, 311, 0.16, 'triangle', 0.12, 0.16);
      tone(233, 180, 0.34, 'triangle', 0.12, 0.32);
    },
    escaped() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((freq, index) => tone(freq, freq, 0.16, 'triangle', 0.11, index * 0.11));
    },
    gobble() {
      tone(220, 160, 0.09, 'square', 0.07);
      tone(200, 140, 0.09, 'square', 0.07, 0.11);
    },
  };
}
