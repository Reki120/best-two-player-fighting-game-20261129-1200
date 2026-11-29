export class SoundBank {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) this.ctx = new AudioCtor();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, duration, type = 'square', gain = 0.05, slide = 0) {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), now + duration);
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  noise(duration, gain = 0.04) {
    if (!this.ctx || !this.enabled) return;
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const src = this.ctx.createBufferSource();
    const amp = this.ctx.createGain();
    src.buffer = buffer;
    amp.gain.value = gain;
    src.connect(amp).connect(this.ctx.destination);
    src.start();
  }

  play(name) {
    if (name === 'jab') { this.noise(0.06, 0.035); this.tone(190, 0.05, 'square', 0.025, -70); }
    if (name === 'heavy') { this.noise(0.12, 0.06); this.tone(110, 0.12, 'sawtooth', 0.045, -55); }
    if (name === 'block') { this.tone(320, 0.07, 'triangle', 0.04, -90); }
    if (name === 'special') { this.tone(440, 0.22, 'sawtooth', 0.035, 520); }
    if (name === 'jump') { this.tone(260, 0.08, 'sine', 0.02, 120); }
    if (name === 'ko') { this.tone(90, 0.5, 'sawtooth', 0.07, -40); this.noise(0.3, 0.05); }
    if (name === 'select') { this.tone(660, 0.08, 'triangle', 0.035, 160); }
  }
}
