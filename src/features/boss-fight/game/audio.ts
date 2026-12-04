export class GameAudio {
  private context: AudioContext | null = null;
  muted = false;
  unlock() { if (!this.context) this.context = new AudioContext(); void this.context.resume(); }
  play(name: string) {
    const ctx = this.context; if (!ctx || this.muted) return;
    const low = ['roar','slam','ko','hurt','tail'].includes(name);
    const chime = ['spell','victory','stone'].includes(name);
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = low ? 'sawtooth' : chime ? 'sine' : 'triangle';
    const duration = name === 'roar' ? .7 : name === 'victory' ? 1 : .2;
    osc.frequency.setValueAtTime(low ? 85 : chime ? 420 : 220, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(chime ? 880 : low ? 30 : 70, ctx.currentTime + duration);
    gain.gain.setValueAtTime(low ? .07 : .11, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + duration);
    osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + duration);
  }
  close() { void this.context?.close(); this.context = null; }
}
