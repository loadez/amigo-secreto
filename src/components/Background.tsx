import { useEffect, useRef } from 'react';

type Mote = {
  x: number;
  y: number;
  radius: number;
  speed: number;
  alpha: number;
  phase: number;
};

export function Background() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let motes: Mote[] = [];
    let frame = 0;
    let lastTime = performance.now();

    const makeMote = (): Mote => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.5 + Math.random() * 1.35,
      speed: 0.06 + Math.random() * 0.25,
      alpha: 0.12 + Math.random() * 0.38,
      phase: Math.random() * Math.PI * 2,
    });

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      motes = Array.from({ length: Math.min(44, Math.max(18, Math.round(width / 34))) }, makeMote);
    };

    const draw = (time: number) => {
      const delta = Math.min(48, time - lastTime);
      lastTime = time;
      context.clearRect(0, 0, width, height);
      for (const mote of motes) {
        if (!reducedMotion) {
          mote.y -= mote.speed * (delta / 16.67);
          mote.x += Math.sin(time / 4200 + mote.phase) * 0.045;
          if (mote.y < -8) {
            mote.y = height + 8;
            mote.x = Math.random() * width;
          }
          if (mote.x < -8) mote.x = width + 8;
          if (mote.x > width + 8) mote.x = -8;
        }
        const twinkle = reducedMotion ? 0.75 : 0.5 + 0.5 * Math.sin(time / 1800 + mote.phase);
        context.beginPath();
        context.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(232, 188, 106, ${(mote.alpha * twinkle).toFixed(3)})`;
        context.fill();
      }
    };

    const tick = (time: number) => {
      draw(time);
      frame = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (frame) return;
      lastTime = performance.now();
      frame = window.requestAnimationFrame(tick);
    };

    const stop = () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
    };

    const handleVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    resize();
    if (reducedMotion) {
      draw(performance.now());
    } else {
      start();
      window.addEventListener('resize', resize);
      document.addEventListener('visibilitychange', handleVisibility);
    }

    return () => {
      stop();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <div className="background" aria-hidden="true">
      <div className="aurora aurora--green" />
      <div className="aurora aurora--gold" />
      <div className="aurora aurora--red" />
      <canvas ref={canvasRef} className="background__motes" />
      <div className="background__grain" />
    </div>
  );
}
