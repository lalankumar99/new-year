export function hasDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function archPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  const r = w / 2;
  const bottomR = Math.min(26, w * 0.14);
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, 0, false);
  ctx.lineTo(x + w, y + h - bottomR);
  ctx.arcTo(x + w, y + h, x + w - bottomR, y + h, bottomR);
  ctx.lineTo(x + bottomR, y + h);
  ctx.arcTo(x, y + h, x, y + h - bottomR, bottomR);
  ctx.closePath();
}

export function createMetallicGradient(
  ctx: CanvasRenderingContext2D,
  x: number,
  yTop: number,
  yBottom: number,
  stops: [string, string, string]
): CanvasGradient {
  const grad = ctx.createLinearGradient(x, yTop, x, yBottom);
  grad.addColorStop(0, stops[0]);
  grad.addColorStop(0.52, stops[1]);
  grad.addColorStop(1, stops[2]);
  return grad;
}

export function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const paragraphs = text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((p) => p.trim())
    .filter(Boolean);

  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/);
    let current = "";

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
        if (lines.length >= maxLines) break;
      }
    }
    if (current && lines.length < maxLines) {
      lines.push(current);
    }
    if (lines.length >= maxLines) break;
  }

  return lines.slice(0, maxLines);
}

/**
 * Automatically shrinks font size until single-line text fits inside maxWidth
 * so long names, taglines, or recipient pills never clip or overflow.
 */
export function fitSingleLineFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: number,
  maxSize: number,
  minSize: number,
  maxWidth: number,
  family = `"Noto Sans Devanagari", "Segoe UI", system-ui, sans-serif`
): number {
  let size = maxSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > minSize) {
    size -= 1;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

/**
 * Draws a frosted dark luxury glass plate with subtle top inner-light sheen.
 */
export function drawGlassCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  fill: string,
  accent: string
): void {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.62)";
  ctx.shadowBlur = 28;
  ctx.fillStyle = fill;
  roundRectPath(ctx, x, y, w, h, radius);
  ctx.fill();

  // Soft top glass sheen
  ctx.shadowBlur = 0;
  const sheen = ctx.createLinearGradient(x, y, x, y + h * 0.45);
  sheen.addColorStop(0, "rgba(255,255,255,0.09)");
  sheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen;
  roundRectPath(ctx, x, y, w, h, radius);
  ctx.fill();

  // Metallic border
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  roundRectPath(ctx, x, y, w, h, radius);
  ctx.stroke();
  ctx.restore();
}

/**
 * Subtle deterministic golden dust sparkles around outer edges (never clutters center text).
 */
export function drawSubtleSparkles(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  accent: string,
  seed = 2027
): void {
  ctx.save();
  const count = 28;
  for (let i = 0; i < count; i++) {
    const n1 = Math.sin((i + 1) * 12.9898 + seed * 0.13) * 43758.5453;
    const n2 = Math.sin((i + 1) * 78.233 + seed * 0.29) * 24634.6345;
    const rx = n1 - Math.floor(n1);
    const ry = n2 - Math.floor(n2);

    const px = w * (0.06 + rx * 0.88);
    const py = h * (0.05 + ry * 0.88);

    // Keep center text zone clean
    const inCenterX = px > w * 0.22 && px < w * 0.78;
    const inCenterY = py > h * 0.26 && py < h * 0.76;
    if (inCenterX && inCenterY) continue;

    const r = 1.6 + (i % 4) * 1.1;
    const alpha = 0.22 + (i % 5) * 0.1;

    ctx.globalAlpha = alpha;
    ctx.fillStyle = i % 3 === 0 ? "#FFFFFF" : accent;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();

    // Soft 4-point star glint on a few particles
    if (i % 5 === 0) {
      ctx.globalAlpha = alpha * 0.75;
      ctx.strokeStyle = "#FFFBEB";
      ctx.lineWidth = 1.2;
      const arm = r * 3.4;
      ctx.beginPath();
      ctx.moveTo(px - arm, py);
      ctx.lineTo(px + arm, py);
      ctx.moveTo(px, py - arm);
      ctx.lineTo(px, py + arm);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawEditorialBorder(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  accent: string
): void {
  const inset = Math.round(Math.min(w, h) * 0.032);
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.34;
  ctx.lineWidth = 2;
  roundRectPath(ctx, inset, inset, w - inset * 2, h - inset * 2, 26);
  ctx.stroke();

  // Subtle corner L-accents
  ctx.globalAlpha = 0.68;
  ctx.lineWidth = 3;
  const cLen = 36;
  const pad = inset + 12;

  const corners: [number, number, number, number][] = [
    [pad, pad, 1, 1],
    [w - pad, pad, -1, 1],
    [pad, h - pad, 1, -1],
    [w - pad, h - pad, -1, -1],
  ];

  for (const [cx, cy, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx + sx * cLen, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + sy * cLen);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawOrnamentalDivider(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number,
  halfWidth: number,
  accent: string
): void {
  ctx.save();
  const grad = ctx.createLinearGradient(
    centerX - halfWidth,
    y,
    centerX + halfWidth,
    y
  );
  grad.addColorStop(0, "rgba(255,255,255,0)");
  grad.addColorStop(0.5, accent);
  grad.addColorStop(1, "rgba(255,255,255,0)");

  ctx.strokeStyle = grad;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(centerX - halfWidth, y);
  ctx.lineTo(centerX + halfWidth, y);
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.translate(centerX, y);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-5.5, -5.5, 11, 11);
  ctx.restore();
}
