import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, HostListener, NgZone, OnDestroy, ViewChild } from '@angular/core';

interface Star {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  brightness: number;
  twinkleSpeed: number;
}

@Component({
  selector: 'app-starfield-background',
  standalone: true,
  imports: [CommonModule],
  template: `
    <canvas #canvas class="fixed inset-0 z-0 block w-full h-full"></canvas>
  `,
  styles: [`
    :host { position: fixed; inset: 0; pointer-events: none; z-index: 0; }
    canvas { width: 100%; height: 100%; display: block; background: radial-gradient(1200px 800px at 10% 10%, rgba(30,41,59,0.35), rgba(2,6,23,0.85)); }
  `]
})
export class StarfieldBackgroundComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private ctx!: CanvasRenderingContext2D;
  private stars: Star[] = [];
  private animationFrameId: number | null = null;
  private resizeObserver?: ResizeObserver;
  private mouse = { x: -9999, y: -9999 };
  private dpr = Math.max(1, Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio : 1));

  constructor(private zone: NgZone) {}

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    this.ctx = ctx;

    this.resizeCanvas();
    this.generateStars();

    // Observe container size changes
    this.resizeObserver = new ResizeObserver(() => this.onResize());
    this.resizeObserver.observe(document.body);

    // Start animation outside Angular to avoid change detection thrash
    this.zone.runOutsideAngular(() => this.animate());
  }

  ngOnDestroy(): void {
    if (this.animationFrameId !== null) cancelAnimationFrame(this.animationFrameId);
    if (this.resizeObserver) this.resizeObserver.disconnect();
  }

  @HostListener('window:resize')
  onResize() {
    this.resizeCanvas();
    this.generateStars();
  }

  @HostListener('window:mousemove', ['$event'])
  onMouseMove(e: MouseEvent) {
    this.mouse.x = e.clientX * this.dpr;
    this.mouse.y = e.clientY * this.dpr;
  }

  @HostListener('window:mouseleave')
  onMouseLeave() {
    this.mouse.x = -9999; // move off-screen
    this.mouse.y = -9999;
  }

  private resizeCanvas() {
    const canvas = this.canvasRef.nativeElement;
    const { innerWidth, innerHeight } = window;
    canvas.width = Math.floor(innerWidth * this.dpr);
    canvas.height = Math.floor(innerHeight * this.dpr);
  }

  private generateStars() {
    const canvas = this.canvasRef.nativeElement;
    const count = Math.floor((canvas.width * canvas.height) / (16000 * this.dpr)); // density based on area
    this.stars = Array.from({ length: count }, () => this.createStar());
  }

  private createStar(): Star {
    const canvas = this.canvasRef.nativeElement;
    const speed = 0.05 + Math.random() * 0.2;
    const angle = Math.random() * Math.PI * 2;
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 0.6 + Math.random() * 1.8,
      brightness: 0.6 + Math.random() * 0.4,
      twinkleSpeed: 0.004 + Math.random() * 0.01
    };
  }

  private animate = () => {
    const canvas = this.canvasRef.nativeElement;
    const ctx = this.ctx;

    // Space gradient backdrop
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const gradient = ctx.createRadialGradient(canvas.width * 0.8, canvas.height * 0.2, 0, canvas.width * 0.8, canvas.height * 0.2, canvas.width);
    gradient.addColorStop(0, 'rgba(59,130,246,0.04)');
    gradient.addColorStop(1, 'rgba(2,6,23,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Update and draw stars
    const connectDist = 120 * this.dpr;
    const mouseConnectDist = 160 * this.dpr;

    // Pre-pass: positions update
    for (const s of this.stars) {
      s.x += s.vx;
      s.y += s.vy;
      s.brightness += (Math.random() - 0.5) * s.twinkleSpeed;
      s.brightness = Math.max(0.4, Math.min(1, s.brightness));

      // Warp around edges
      if (s.x < 0) s.x = canvas.width;
      if (s.x > canvas.width) s.x = 0;
      if (s.y < 0) s.y = canvas.height;
      if (s.y > canvas.height) s.y = 0;
    }

    // Draw connections (simple O(n^2) with early exit for density)
    ctx.lineWidth = 1 * this.dpr;
    for (let i = 0; i < this.stars.length; i++) {
      const a = this.stars[i];
      // Draw star point
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.size * this.dpr, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${a.brightness})`;
      ctx.fill();

      // Connection to mouse (attraction glow)
      const mdx = a.x - this.mouse.x;
      const mdy = a.y - this.mouse.y;
      const md2 = mdx * mdx + mdy * mdy;
      if (md2 < mouseConnectDist * mouseConnectDist) {
        const alpha = 0.15 * (1 - Math.sqrt(md2) / mouseConnectDist);
        ctx.strokeStyle = `rgba(99,102,241,${alpha})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(this.mouse.x, this.mouse.y);
        ctx.stroke();
      }

      // Connect nearby stars
      let connections = 0;
      for (let j = i + 1; j < this.stars.length && connections < 4; j++) {
        const b = this.stars[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < connectDist * connectDist) {
          const alpha = 0.12 * (1 - Math.sqrt(d2) / connectDist);
          ctx.strokeStyle = `rgba(148,163,184,${alpha})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          connections++;
        }
      }
    }

    this.animationFrameId = requestAnimationFrame(this.animate);
  };
}
