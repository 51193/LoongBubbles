/**
 * Startup-baked procedural Crystal Super-Soft Minky Plush (水晶超柔短毛绒) texture generator.
 *
 * Uses a TRANSPARENT background with delicate light + dark short velvet micro-fibers
 * and organic nap mottling so it composites cleanly via standard alpha blending over ANY
 * color (charcoal body, warm sandy-tan horns, ivory paws) without hue shift or blend-mode
 * quirks across WebView2 / WebKitGTK / browsers.
 *
 * Runs ONCE at startup (~15ms); runtime 60fps animation overhead is virtually 0% CPU.
 */

let cachedMinkyDataUrl: string | null = null;

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getMinkyPlushTextureUrl(): string {
  if (cachedMinkyDataUrl) return cachedMinkyDataUrl;
  if (typeof document === "undefined") return "";

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const rand = mulberry32(20260728);

  // Transparent base — preserves 100% true underlying hue & saturation!
  ctx.clearRect(0, 0, size, size);

  // Layer 1: Subtle organic minky nap sheen mottling
  for (let i = 0; i < 130; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 10 + rand() * 22;
    const isLight = rand() > 0.48;
    const rgb = isLight ? "255, 250, 242" : "22, 18, 26";
    const alpha = isLight ? 0.02 + rand() * 0.025 : 0.025 + rand() * 0.03;

    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const cx = x + ox;
        const cy = y + oy;
        if (cx + r < 0 || cx - r > size || cy + r < 0 || cy - r > size) continue;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, `rgba(${rgb}, ${alpha.toFixed(3)})`);
        g.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Layer 2: Dense, ultra-fine directional short minky plush micro-fibers
  ctx.lineCap = "round";
  for (let i = 0; i < 4600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 1.6 + rand() * 3.2;
    const angle = Math.PI * 0.65 + (rand() - 0.5) * 1.15;
    const dx = Math.cos(angle) * len;
    const dy = Math.sin(angle) * len;
    const isLight = rand() > 0.45;
    const rgb = isLight ? "255, 252, 246" : "24, 20, 28";
    const alpha = isLight ? 0.045 + rand() * 0.075 : 0.055 + rand() * 0.085;

    ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 0.65 + rand() * 0.65;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + dx, y + dy);
    ctx.stroke();

    if (x + dx > size || x + dx < 0 || y + dy > size || y + dy < 0) {
      const wx = x + dx > size ? x - size : x + dx < 0 ? x + size : x;
      const wy = y + dy > size ? y - size : y + dy < 0 ? y + size : y;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + dx, wy + dy);
      ctx.stroke();
    }
  }

  cachedMinkyDataUrl = canvas.toDataURL("image/png");
  return cachedMinkyDataUrl;
}
