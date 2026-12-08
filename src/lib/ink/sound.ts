type ToneOpts = {
  f?: number;
  to?: number | null;
  type?: OscillatorType;
  dur?: number;
  gain?: number;
};

type HissOpts = {
  dur?: number;
  freq?: number;
  to?: number | null;
  q?: number;
  type?: BiquadFilterType;
  gain?: number;
};

export type InkSound = ReturnType<typeof createSound>;

export function createSound() {
  let ctx: AudioContext | null = null;
  let out: GainNode | null = null;
  let noise: AudioBuffer | null = null;
  let enabled = false;

  function ensure() {
    if (ctx) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    ctx = new AudioCtx();
    out = ctx.createGain();
    out.gain.value = 0;
    out.connect(ctx.destination);
    const len = ctx.sampleRate;
    noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  function toggle(): boolean {
    ensure();
    ctx?.resume();
    enabled = !enabled;
    if (ctx && out) {
      out.gain.setTargetAtTime(enabled ? 0.9 : 0, ctx.currentTime, 0.05);
    }
    return enabled;
  }

  function tone({
    f = 660,
    to = null,
    type = "sine",
    dur = 0.15,
    gain = 0.1,
  }: ToneOpts) {
    if (!enabled || !ctx || !out) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function hiss({
    dur = 0.03,
    freq = 4000,
    to = null,
    q = 0.7,
    type = "highpass",
    gain = 0.2,
  }: HissOpts) {
    if (!enabled || !ctx || !out || !noise) return;
    const t = ctx.currentTime;
    const s = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    s.buffer = noise;
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    f.Q.value = q;
    if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.02);
  }

  return {
    toggle,
    tone,
    hiss,
    tick: () => {
      hiss({ dur: 0.016, freq: 3800, gain: 0.32 });
      tone({ f: 2400, type: "square", dur: 0.012, gain: 0.015 });
    },
    dissolve: () =>
      hiss({
        dur: 0.32,
        freq: 700,
        to: 3200,
        type: "bandpass",
        q: 1.2,
        gain: 0.05,
      }),
    sheet: (open: boolean) =>
      hiss({
        dur: open ? 0.28 : 0.18,
        freq: open ? 500 : 2400,
        to: open ? 2400 : 500,
        type: "bandpass",
        q: 0.9,
        gain: 0.06,
      }),
    blot: () => {
      tone({ f: 150, to: 55, dur: 0.14, gain: 0.22 });
      hiss({ dur: 0.05, freq: 900, type: "lowpass", gain: 0.18 });
    },
    scratch: (dist: number) =>
      hiss({
        dur: 0.05,
        freq: 2600,
        type: "bandpass",
        q: 2,
        gain: Math.min(0.07, 0.01 + dist * 0.004),
      }),
  };
}
