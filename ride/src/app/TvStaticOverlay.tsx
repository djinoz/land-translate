import { useEffect, useRef } from 'react';

export default function TvStaticOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d', { alpha: true });
    if (!context) return;

    let frame = 0;
    let imageData: ImageData;
    let buffer: Uint32Array;
    let width = 0;
    let height = 0;
    const scale = 0.5;
    const startedAt = performance.now();

    const resize = () => {
      width = canvas.width = Math.max(1, Math.floor(window.innerWidth * scale));
      height = canvas.height = Math.max(1, Math.floor(window.innerHeight * scale));
      imageData = context.createImageData(width, height);
      buffer = new Uint32Array(imageData.data.buffer);
    };

    const render = (now: number) => {
      const elapsed = now - startedAt;
      const intensity = Math.min(1, elapsed / 80) * Math.min(1, (580 - elapsed) / 120);
      for (let index = 0; index < buffer.length; index += 1) {
        const shade = (Math.random() * 255) | 0;
        const warmth = (Math.random() * 38) | 0;
        const alpha = Math.max(28, Math.min(190, 52 + shade * 0.38 + warmth)) * intensity;
        buffer[index] = ((alpha | 0) << 24) | ((Math.min(255, shade + warmth) | 0) << 16) | ((Math.max(0, shade - 18) | 0) << 8) | (Math.max(0, shade - 34) | 0);
      }
      context.putImageData(imageData, 0, 0);
      context.save();
      context.scale(scale, scale);
      context.globalAlpha = 0.45 * intensity;
      context.fillStyle = '#24151b';
      for (let band = 0; band < 5; band += 1) {
        const y = Math.random() * window.innerHeight;
        context.fillRect(0, y, window.innerWidth, 2 + Math.random() * 12);
        if (Math.random() > 0.45) context.fillRect(Math.random() * window.innerWidth, y + 3, Math.random() * window.innerWidth * 0.7, 1 + Math.random() * 5);
      }
      context.globalAlpha = 0.32 * intensity;
      context.fillStyle = '#c45632';
      context.fillRect(0, Math.random() * window.innerHeight, window.innerWidth, 2);
      context.restore();
      if (elapsed < 500) frame = requestAnimationFrame(render);
    };

    resize();
    window.addEventListener('resize', resize);
    frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="dgl-tv-static-overlay" aria-hidden="true" />;
}
