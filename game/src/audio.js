// Synthesised sound effects with WebAudio — no audio files, no network.
// A short oscillator blip per event, pitched up as the combo climbs.

export function createAudio() {
  let context = null;

  function ensureContext() {
    if (context === null) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      context = new AudioCtor();
    }
    if (context.state === "suspended") context.resume();
    return context;
  }

  function blip(freqFrom, freqTo, seconds, type, volume) {
    const ctx = ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + seconds);
  }

  return {
    unlock() {
      ensureContext();
    },
    catch(combo) {
      blip(520 + Math.min(combo, 20) * 18, 880 + Math.min(combo, 20) * 22, 0.09, "sine", 0.16);
    },
    graze() {
      blip(1150, 1500, 0.05, "triangle", 0.07);
    },
    hit() {
      blip(220, 55, 0.28, "sawtooth", 0.2);
    },
    shieldUp() {
      blip(660, 990, 0.14, "triangle", 0.14);
    },
    shieldBreak() {
      blip(880, 220, 0.18, "square", 0.12);
    },
    wave() {
      blip(392, 784, 0.22, "triangle", 0.15);
    },
    over() {
      blip(440, 110, 0.7, "sawtooth", 0.16);
    },
  };
}
