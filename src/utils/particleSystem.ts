import { Particle, Point } from '../types';

export class ParticleSystem {
  private particles: Particle[] = [];
  private maxParticles: number = 180;

  /**
   * Spawns spark particles at the fingertip
   */
  public emit(point: Point, color: string, count: number = 3): void {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) {
        this.particles.shift(); // Remove oldest to keep array compact
      }

      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 2.8 + 0.8;
      const life = Math.random() * 25 + 18; // frames of life

      this.particles.push({
        x: point.x + (Math.random() - 0.5) * 6,
        y: point.y + (Math.random() - 0.5) * 6,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.5, // subtle upward buoyancy
        size: Math.random() * 3.5 + 1.5,
        color: color,
        alpha: 1.0,
        life: life,
        maxLife: life,
      });
    }
  }

  /**
   * Updates all active particles physics and renders them to canvas
   */
  public updateAndDraw(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    ctx.clearRect(0, 0, width, height);

    if (this.particles.length === 0) return;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];

      // Physics
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.95; // air drag
      p.vy += 0.04; // subtle gravity
      p.life--;
      p.alpha = Math.max(0, p.life / p.maxLife);

      if (p.life <= 0 || p.x < 0 || p.x > width || p.y < 0 || p.y > height) {
        this.particles.splice(i, 1);
        continue;
      }

      // Render spark
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();

      // Bright white central spark core
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.8, p.size * 0.4), 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  public clear(): void {
    this.particles = [];
  }
}
