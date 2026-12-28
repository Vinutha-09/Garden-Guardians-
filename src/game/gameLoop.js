export class GameLoop {
  constructor(onTick) {
    this.onTick = onTick;
    this.rafId = null;
    this.lastTime = 0;
    this.running = false;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();

    const frame = (now) => {
      if (!this.running) return;
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      // Clamp dt to protect physics against tab-switching spikes
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      this.onTick(dt, now);
      this.rafId = window.requestAnimationFrame(frame);
    };

    this.rafId = window.requestAnimationFrame(frame);
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
