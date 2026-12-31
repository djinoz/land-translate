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
    const scale = 0.35 + Math.random() * 0.35;
    const palette = [
      [36, 21, 27],
      [111, 56, 43],
      [196, 86, 50],
      [239, 211, 186],
      [87, 73, 73],
    ];
    const startedAt = performance.now();

    const resize = () => {
      width = canvas.width = Math.max(1, Math.floor(window.innerWidth * scale));
      height = canvas.height = Math.max(1, Math.floor(window.innerHeight * scale));
      imageData = context.createImageData(width, height);
      buffer = new Uint32Array(imageData.data.buffer);
    };

    const render = (now: number) => {
      const elapsed = now - startedAt;
      const intensity = Math.min(1, elapsed / 120) * Math.min(1, (880 - elapsed) / 180);
      for (let index = 0; index < buffer.length; index += 1) {
        const shade = (Math.random() * 255) | 0;
        const [red, green, blue] = palette[(Math.random() * palette.length) | 0];
        const jitter = (shade - 128) * 0.42;
        const alpha = Math.max(32, Math.min(215, 58 + shade * 0.48)) * intensity;
        buffer[index] = ((alpha | 0) << 24) | ((Math.max(0, Math.min(255, red + jitter)) | 0) << 16) | ((Math.max(0, Math.min(255, green + jitter)) | 0) << 8) | (Math.max(0, Math.min(255, blue + jitter)) | 0);
      }
      context.putImageData(imageData, 0, 0);
      context.save();
      context.scale(scale, scale);
      context.globalAlpha = 0.45 * intensity;
      context.fillStyle = '#24151b';
      for (let band = 0; band < 3 + ((Math.random() * 7) | 0); band += 1) {
        const y = Math.random() * window.innerHeight;
        const bandHeight = 1 + Math.random() * 18;
        context.globalAlpha = (0.22 + Math.random() * 0.42) * intensity;
        context.fillStyle = palette[(Math.random() * palette.length) | 0].map((value) => value.toString(16).padStart(2, '0')).join('').replace(/^/, '#');
        context.fillRect(Math.random() > 0.35 ? Math.random() * window.innerWidth * 0.35 : 0, y, Math.random() > 0.3 ? window.innerWidth * (0.35 + Math.random() * 0.65) : window.innerWidth, bandHeight);
        if (Math.random() > 0.35) context.fillRect(Math.random() * window.innerWidth, y + bandHeight + 2, Math.random() * window.innerWidth * 0.7, 1 + Math.random() * 8);
      }
      context.globalAlpha = 0.32 * intensity;
      context.fillStyle = '#c45632';
      context.fillRect(0, Math.random() * window.innerHeight, window.innerWidth, 2);
      context.restore();
      if (elapsed < 800) frame = requestAnimationFrame(render);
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
