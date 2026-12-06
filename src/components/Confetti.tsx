import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  spin: number;
  life: number;
  decay: number;
  shape: 'rect' | 'circle' | 'ribbon';
  gravity: number;
};

export type ConfettiHandle = {
  fire: (x: number, y: number, power?: number) => void;
};

const COLORS = ['#e8bc6a', '#f6efdf', '#c4554a', '#2f7a57', '#f1cf8a', '#b7d2c0', '#d9ad5b'];

function makeParticles(x: number, y: number, power: number): Particle[] {
  return Array.from({ length: power }, () => {
    const angle = Math.random() * Math.PI * 2;
    const velocity = 5.5 + Math.random() * 10.5;
    const shapeRoll = Math.random();
    return {
      x: x + (Math.random() - 0.5) * 18,
      y: y + (Math.random() - 0.5) * 12,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - 3.5,
      size: 4 + Math.random() * 6,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.28,
      life: 1,
      decay: 0.006 + Math.random() * 0.008,
      shape: shapeRoll < 0.55 ? 'rect' : shapeRoll < 0.82 ? 'ribbon' : 'circle',
      gravity: 0.16 + Math.random() * 0.09,
    };
  });
}

export const Confetti = forwardRef<ConfettiHandle>(function Confetti(_props, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const runningRef = useRef(false);
  const startRef = useRef<() => void>(() => undefined);
  const reducedMotionRef = useRef(false);
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const frameRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    contextRef.current = context;
    reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      sizeRef.current = { width, height, dpr };
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawParticle = (particle: Particle) => {
      context.save();
      context.translate(particle.x, particle.y);
      context.rotate(particle.rotation);
      context.globalAlpha = Math.max(0, Math.min(1, particle.life));
      context.fillStyle = particle.color;
      if (particle.shape === 'circle') {
        context.beginPath();
        context.arc(0, 0, particle.size * 0.34, 0, Math.PI * 2);
        context.fill();
      } else if (particle.shape === 'ribbon') {
        context.fillRect(-particle.size * 0.18, -particle.size * 1.15, particle.size * 0.36, particle.size * 2.3);
      } else {
        context.fillRect(-particle.size / 2, -particle.size / 3, particle.size, particle.size * 0.66);
      }
      context.restore();
    };

    const loop = () => {
      const live = particlesRef.current;
      context.clearRect(0, 0, sizeRef.current.width, sizeRef.current.height);

      for (let i = live.length - 1; i >= 0; i -= 1) {
        const particle = live[i];
        particle.vx *= 0.993;
        particle.vy = particle.vy * 0.993 + particle.gravity;
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.rotation += particle.spin;
        particle.life -= particle.decay;
        if (particle.life <= 0 || particle.y > sizeRef.current.height + 80) {
          live.splice(i, 1);
          continue;
        }
        drawParticle(particle);
      }

      if (live.length > 0) {
        frameRef.current = window.requestAnimationFrame(loop);
      } else {
        runningRef.current = false;
        frameRef.current = 0;
        context.clearRect(0, 0, sizeRef.current.width, sizeRef.current.height);
      }
    };

    const start = () => {
      if (runningRef.current || reducedMotionRef.current) return;
      runningRef.current = true;
      frameRef.current = window.requestAnimationFrame(loop);
    };

    startRef.current = start;
    resize();
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
      runningRef.current = false;
      particlesRef.current = [];
      context.clearRect(0, 0, sizeRef.current.width, sizeRef.current.height);
    };
  }, []);

  useImperativeHandle(ref, () => ({
    fire(x: number, y: number, power = 84) {
      if (reducedMotionRef.current) return;
      particlesRef.current.push(...makeParticles(x, y, power));
      startRef.current();
    },
  }));

  return <canvas ref={canvasRef} className="confetti" aria-hidden="true" />;
});
