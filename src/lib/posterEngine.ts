import {
  POSTER_ASPECTS,
  type PhotoFrameStyle,
  type PosterAspect,
  type PosterTemplate,
} from "@/data/posterThemes";

export interface PosterRenderOptions {
  template: PosterTemplate;
  aspect: PosterAspect;
  year: number;
  headline: string;
  body: string;
  senderName: string;
  tagline: string;
  recipientName?: string;
  userPhotoUrl?: string | null;
  photoFrame: PhotoFrameStyle;
  photoZoom?: number; // 1.0 to 2.2
  photoOffsetY?: number; // -0.5 to 0.5
  showFrameBorder?: boolean;
}

const imageCache = new Map<string, HTMLImageElement>();

function loadImage(src: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return Promise.resolve(cached);
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!src.startsWith("blob:") && !src.startsWith("data:")) {
        imageCache.set(src, img);
      }
      resolve(img);
    };
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function hasDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function archPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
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

function wrapLines(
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

function createMetallicGradient(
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

/**
 * Draws background with subtle 1.10x cover crop biased slightly upward-left
 * so any tiny corner mark is cleanly cropped outside the exported poster.
 */
function drawSmartBackground(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  focalY: number
) {
  const baseScale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const scale = baseScale * 1.1;
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;

  // Bias slightly left & up to keep the bottom-right corner outside canvas
  const extraX = drawW - w;
  const extraY = drawH - h;
  const dx = -extraX * 0.28;
  const dy = -extraY * Math.min(0.45, Math.max(0.12, focalY * 0.6));

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.restore();
}

function drawCinematicScrim(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scrimRgb: string,
  isWide: boolean
) {
  // 1. Vertical atmospheric gradient for crisp text contrast
  const vGrad = ctx.createLinearGradient(0, 0, 0, h);
  if (isWide) {
    vGrad.addColorStop(0, `rgba(${scrimRgb}, 0.28)`);
    vGrad.addColorStop(0.45, `rgba(${scrimRgb}, 0.48)`);
    vGrad.addColorStop(1, `rgba(${scrimRgb}, 0.78)`);
  } else {
    vGrad.addColorStop(0, `rgba(${scrimRgb}, 0.18)`);
    vGrad.addColorStop(0.32, `rgba(${scrimRgb}, 0.42)`);
    vGrad.addColorStop(0.68, `rgba(${scrimRgb}, 0.62)`);
    vGrad.addColorStop(1, `rgba(${scrimRgb}, 0.88)`);
  }
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Soft edge vignette
  const rad = ctx.createRadialGradient(
    w / 2,
    h * 0.45,
    Math.min(w, h) * 0.22,
    w / 2,
    h * 0.5,
    Math.max(w, h) * 0.75
  );
  rad.addColorStop(0, "rgba(0,0,0,0)");
  rad.addColorStop(1, `rgba(${scrimRgb}, 0.52)`);
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);
}

function drawEditorialBorder(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  accent: string
) {
  const inset = Math.round(Math.min(w, h) * 0.032);
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.34;
  ctx.lineWidth = 2;
  roundRectPath(ctx, inset, inset, w - inset * 2, h - inset * 2, 26);
  ctx.stroke();

  // Subtle corner L-accents
  ctx.globalAlpha = 0.65;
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

function drawOrnamentalDivider(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number,
  halfWidth: number,
  accent: string
) {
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

  // Center diamond
  ctx.fillStyle = accent;
  ctx.translate(centerX, y);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-5.5, -5.5, 11, 11);
  ctx.restore();
}

function drawUserPortrait(
  ctx: CanvasRenderingContext2D,
  photo: HTMLImageElement,
  cx: number,
  cy: number,
  size: number,
  frame: PhotoFrameStyle,
  template: PosterTemplate,
  zoom = 1.05,
  offsetY = 0
) {
  const x = cx - size / 2;
  const y = cy - size / 2;

  ctx.save();

  // Soft outer golden halo
  ctx.shadowColor = template.glow;
  ctx.shadowBlur = 32;
  ctx.fillStyle = template.plateBg;

  if (frame === "gold-ring") {
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2 + 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (frame === "royal-arch") {
    archPath(ctx, x - 5, y - 5, size + 10, size * 1.12 + 10);
    ctx.fill();
  } else {
    roundRectPath(ctx, x - 5, y - 5, size + 10, size + 10, 28);
    ctx.fill();
  }
  ctx.restore();

  // Clip & draw photo with cover + zoom + vertical face positioning
  const drawHBox = frame === "royal-arch" ? size * 1.12 : size;
  const boxTop = cy - drawHBox / 2;

  ctx.save();
  if (frame === "gold-ring") {
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
    ctx.closePath();
  } else if (frame === "royal-arch") {
    archPath(ctx, x, boxTop, size, drawHBox);
  } else {
    roundRectPath(ctx, x, y, size, size, 24);
  }
  ctx.clip();

  const baseScale = Math.max(
    size / photo.naturalWidth,
    drawHBox / photo.naturalHeight
  );
  const finalScale = baseScale * Math.max(1, Math.min(2.4, zoom));
  const imgW = photo.naturalWidth * finalScale;
  const imgH = photo.naturalHeight * finalScale;

  const imgX = cx - imgW / 2;
  // Bias slightly toward top (faces are usually in upper half) + user offset
  const imgY = boxTop + (drawHBox - imgH) * 0.25 + offsetY * size * 0.45;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(photo, imgX, imgY, imgW, imgH);
  ctx.restore();

  // Crisp metallic ring/border on top
  ctx.save();
  const ringGrad = createMetallicGradient(
    ctx,
    cx,
    boxTop,
    boxTop + drawHBox,
    template.titleGradient
  );
  ctx.strokeStyle = ringGrad;
  ctx.lineWidth = 5;

  if (frame === "gold-ring") {
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2 + 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2 + 11, 0, Math.PI * 2);
    ctx.stroke();
  } else if (frame === "royal-arch") {
    archPath(ctx, x - 1, boxTop - 1, size + 2, drawHBox + 2);
    ctx.stroke();
  } else {
    roundRectPath(ctx, x - 1, y - 1, size + 2, size + 2, 24);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTopPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  template: PosterTemplate,
  align: "center" | "left" = "center"
) {
  ctx.save();
  const font = `700 22px "Noto Sans Devanagari", "Segoe UI", system-ui, sans-serif`;
  ctx.font = font;
  const textW = ctx.measureText(text).width;
  const padX = 28;
  const pillW = textW + padX * 2;
  const pillH = 46;
  const pillX = align === "center" ? cx - pillW / 2 : cx;
  const pillY = y - pillH / 2;

  ctx.fillStyle = template.plateBg;
  roundRectPath(ctx, pillX, pillY, pillW, pillH, 999);
  ctx.fill();

  ctx.strokeStyle = template.accent;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, pillX, pillY, pillW, pillH, 999);
  ctx.stroke();

  ctx.globalAlpha = 1;
  ctx.fillStyle = template.titleGradient[0];
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, pillX + pillW / 2, y + 1);
  ctx.restore();
}

export async function renderPosterToCanvas(
  canvas: HTMLCanvasElement,
  options: PosterRenderOptions
): Promise<void> {
  const {
    template,
    aspect,
    year,
    headline,
    body,
    senderName,
    tagline,
    recipientName,
    userPhotoUrl,
    photoFrame,
    photoZoom = 1.05,
    photoOffsetY = 0,
    showFrameBorder = true,
  } = options;

  const { width: w, height: h } = POSTER_ASPECTS[aspect];
  canvas.width = w;
  canvas.height = h;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Ensure fonts are settled if supported
  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore
    }
  }

  // Fallback dark fill while/if background loads
  ctx.fillStyle = `rgb(${template.scrimRgb})`;
  ctx.fillRect(0, 0, w, h);

  try {
    const bgImg = await loadImage(template.imageSrc);
    drawSmartBackground(ctx, bgImg, w, h, template.focalY);
  } catch {
    // Fallback luxury radial gradient if image unavailable
    const fallback = ctx.createRadialGradient(
      w / 2,
      h * 0.25,
      40,
      w / 2,
      h / 2,
      Math.max(w, h) * 0.8
    );
    fallback.addColorStop(0, template.accent);
    fallback.addColorStop(1, `rgb(${template.scrimRgb})`);
    ctx.fillStyle = fallback;
    ctx.fillRect(0, 0, w, h);
  }

  const isWide = aspect === "wide";
  const isStatus = aspect === "status";

  drawCinematicScrim(ctx, w, h, template.scrimRgb, isWide);

  if (showFrameBorder) {
    drawEditorialBorder(ctx, w, h, template.accent);
  }

  let userPhoto: HTMLImageElement | null = null;
  if (userPhotoUrl) {
    try {
      userPhoto = await loadImage(userPhotoUrl);
    } catch {
      userPhoto = null;
    }
  }

  const cleanHeadline = headline.trim() || "Happy New Year";
  const cleanBody =
    body.trim() ||
    "Wishing you joy, good health, and bright new beginnings all year long.";
  const cleanSender = senderName.trim() || "Lalan Kumar";
  const cleanTagline = tagline.trim();
  const isHindi =
    hasDevanagari(cleanHeadline) ||
    hasDevanagari(cleanBody) ||
    hasDevanagari(cleanSender);

  const topPillText = recipientName?.trim()
    ? isHindi
      ? `✦  ${recipientName.trim()} के लिए  ✦`
      : `✦  FOR ${recipientName.trim().toUpperCase()}  ✦`
    : isHindi
      ? `✦  शुभ नववर्ष ${year}  ✦`
      : `✦  NEW YEAR ${year} EDITION  ✦`;

  const wishesLabel = isHindi ? "शुभकामनाओं सहित" : "WITH WARM WISHES";

  // ════════════════════════════════════════════════════════════════
  // MODE A: WIDESCREEN 16:9 (1920 × 1080)
  // ════════════════════════════════════════════════════════════════
  if (isWide) {
    if (userPhoto) {
      // Left column: Portrait + Nameplate
      const leftCenterX = w * 0.255;
      const portraitSize = 360;
      const portraitY = h * 0.43;

      drawUserPortrait(
        ctx,
        userPhoto,
        leftCenterX,
        portraitY,
        portraitSize,
        photoFrame,
        template,
        photoZoom,
        photoOffsetY
      );

      // Sleek nameplate below portrait
      const plateW = 470;
      const plateH = cleanTagline ? 132 : 104;
      const plateX = leftCenterX - plateW / 2;
      const plateY = portraitY + portraitSize * 0.58 + 26;

      ctx.save();
      ctx.fillStyle = template.plateBg;
      roundRectPath(ctx, plateX, plateY, plateW, plateH, 24);
      ctx.fill();
      ctx.strokeStyle = template.accent;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 2;
      roundRectPath(ctx, plateX, plateY, plateW, plateH, 24);
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = template.accent;
      ctx.font = `600 18px "Noto Sans Devanagari", system-ui, sans-serif`;
      ctx.fillText(wishesLabel, leftCenterX, plateY + 28);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = `800 34px "Noto Sans Devanagari", system-ui, sans-serif`;
      ctx.fillText(cleanSender, leftCenterX, plateY + (cleanTagline ? 68 : 66));

      if (cleanTagline) {
        ctx.fillStyle = template.mutedColor;
        ctx.font = `500 21px "Noto Sans Devanagari", system-ui, sans-serif`;
        ctx.fillText(cleanTagline, leftCenterX, plateY + 104);
      }
      ctx.restore();

      // Right column: Editorial Typography
      const rightX = w * 0.455;
      const maxTextW = w * 0.47;

      drawTopPill(ctx, topPillText, rightX, h * 0.19, template, "left");

      // Giant Metallic Year
      ctx.save();
      const yearY = h * 0.34;
      ctx.font = `900 154px Georgia, "Times New Roman", serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.shadowColor = template.glow;
      ctx.shadowBlur = 32;
      ctx.fillStyle = createMetallicGradient(
        ctx,
        rightX,
        yearY - 75,
        yearY + 75,
        template.titleGradient
      );
      ctx.fillText(String(year), rightX, yearY);
      ctx.restore();

      // Accent bar
      ctx.save();
      ctx.fillStyle = template.accent;
      roundRectPath(ctx, rightX, h * 0.44, 140, 4, 4);
      ctx.fill();
      ctx.restore();

      // Headline
      ctx.save();
      const headSize = cleanHeadline.length > 26 ? 46 : 54;
      ctx.font = `800 ${headSize}px "Noto Sans Devanagari", Georgia, serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.shadowColor = "rgba(0,0,0,0.75)";
      ctx.shadowBlur = 16;
      const headLines = wrapLines(ctx, cleanHeadline, maxTextW, 2);
      const headStartY = h * 0.485;
      const headLineH = headSize * 1.28;
      ctx.fillStyle = createMetallicGradient(
        ctx,
        rightX,
        headStartY,
        headStartY + headLines.length * headLineH,
        template.titleGradient
      );
      headLines.forEach((line, i) => {
        ctx.fillText(line, rightX, headStartY + i * headLineH);
      });
      ctx.restore();

      // Body quote
      ctx.save();
      const bodyStartY = headStartY + headLines.length * headLineH + 26;
      const bodySize = 33;
      ctx.font = `500 ${bodySize}px "Noto Sans Devanagari", system-ui, sans-serif`;
      ctx.fillStyle = template.textColor;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.shadowColor = "rgba(0,0,0,0.85)";
      ctx.shadowBlur = 14;
      const bodyLines = wrapLines(ctx, cleanBody, maxTextW, 4);
      bodyLines.forEach((line, i) => {
        ctx.fillText(line, rightX, bodyStartY + i * (bodySize * 1.52));
      });
      ctx.restore();
    } else {
      // Centered Widescreen Cinema Layout (No User Photo)
      const cx = w / 2;
      const maxTextW = w * 0.68;

      drawTopPill(ctx, topPillText, cx, h * 0.16, template, "center");

      // Giant Year
      ctx.save();
      const yearY = h * 0.32;
      ctx.font = `900 176px Georgia, "Times New Roman", serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = template.glow;
      ctx.shadowBlur = 36;
      ctx.fillStyle = createMetallicGradient(
        ctx,
        cx,
        yearY - 82,
        yearY + 82,
        template.titleGradient
      );
      ctx.fillText(String(year), cx, yearY);
      ctx.restore();

      drawOrnamentalDivider(ctx, cx, h * 0.435, 190, template.accent);

      // Headline
      ctx.save();
      const headSize = cleanHeadline.length > 30 ? 52 : 60;
      ctx.font = `800 ${headSize}px "Noto Sans Devanagari", Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.shadowColor = "rgba(0,0,0,0.8)";
      ctx.shadowBlur = 18;
      const headLines = wrapLines(ctx, cleanHeadline, maxTextW, 2);
      const headStartY = h * 0.475;
      const headLineH = headSize * 1.26;
      ctx.fillStyle = createMetallicGradient(
        ctx,
        cx,
        headStartY,
        headStartY + headLines.length * headLineH,
        template.titleGradient
      );
      headLines.forEach((line, i) => {
        ctx.fillText(line, cx, headStartY + i * headLineH);
      });
      ctx.restore();

      // Body quote
      ctx.save();
      const bodyStartY = headStartY + headLines.length * headLineH + 24;
      const bodySize = 35;
      ctx.font = `500 ${bodySize}px "Noto Sans Devanagari", system-ui, sans-serif`;
      ctx.fillStyle = template.textColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.shadowColor = "rgba(0,0,0,0.85)";
      ctx.shadowBlur = 14;
      const bodyLines = wrapLines(ctx, cleanBody, maxTextW, 3);
      bodyLines.forEach((line, i) => {
        ctx.fillText(line, cx, bodyStartY + i * (bodySize * 1.52));
      });
      ctx.restore();

      // Bottom centered signature pill
      const plateW = 540;
      const plateH = cleanTagline ? 104 : 82;
      const plateX = cx - plateW / 2;
      const plateY = h - plateH - 68;

      ctx.save();
      ctx.fillStyle = template.plateBg;
      roundRectPath(ctx, plateX, plateY, plateW, plateH, 999);
      ctx.fill();
      ctx.strokeStyle = template.accent;
      ctx.globalAlpha = 0.52;
      ctx.lineWidth = 2;
      roundRectPath(ctx, plateX, plateY, plateW, plateH, 999);
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = template.accent;
      ctx.font = `600 17px "Noto Sans Devanagari", system-ui, sans-serif`;
      ctx.fillText(
        wishesLabel,
        cx,
        plateY + (cleanTagline ? 24 : 26)
      );

      ctx.fillStyle = "#FFFFFF";
      ctx.font = `800 32px "Noto Sans Devanagari", system-ui, sans-serif`;
      ctx.fillText(
        cleanSender,
        cx,
        plateY + (cleanTagline ? 56 : 56)
      );

      if (cleanTagline) {
        ctx.fillStyle = template.mutedColor;
        ctx.font = `500 19px "Noto Sans Devanagari", system-ui, sans-serif`;
        ctx.fillText(cleanTagline, cx, plateY + 84);
      }
      ctx.restore();
    }
    return;
  }

  // ════════════════════════════════════════════════════════════════
  // MODE B: VERTICAL POSTER (4:5 = 1080×1350) & STATUS (9:16 = 1080×1920)
  // ════════════════════════════════════════════════════════════════
  const cx = w / 2;
  const maxTextW = w * 0.8;

  // Top Pill
  const topPillY = isStatus ? h * 0.145 : h * 0.135;
  drawTopPill(ctx, topPillText, cx, topPillY, template, "center");

  // Giant Metallic Year
  const yearY = isStatus ? h * 0.245 : h * 0.245;
  const yearFontSize = isStatus ? 184 : 158;
  ctx.save();
  ctx.font = `900 ${yearFontSize}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = template.glow;
  ctx.shadowBlur = 36;
  ctx.fillStyle = createMetallicGradient(
    ctx,
    cx,
    yearY - yearFontSize * 0.45,
    yearY + yearFontSize * 0.45,
    template.titleGradient
  );
  ctx.fillText(String(year), cx, yearY);
  ctx.restore();

  // Divider
  const dividerY = isStatus ? h * 0.315 : h * 0.335;
  drawOrnamentalDivider(ctx, cx, dividerY, 175, template.accent);

  // Headline
  const headStartY = isStatus ? h * 0.345 : h * 0.372;
  const headSize =
    cleanHeadline.length > 28
      ? isStatus
        ? 50
        : 44
      : isStatus
        ? 58
        : 52;
  ctx.save();
  ctx.font = `800 ${headSize}px "Noto Sans Devanagari", Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.shadowColor = "rgba(0,0,0,0.82)";
  ctx.shadowBlur = 18;
  const headLines = wrapLines(ctx, cleanHeadline, maxTextW, 2);
  const headLineH = headSize * 1.28;
  ctx.fillStyle = createMetallicGradient(
    ctx,
    cx,
    headStartY,
    headStartY + headLines.length * headLineH,
    template.titleGradient
  );
  headLines.forEach((line, i) => {
    ctx.fillText(line, cx, headStartY + i * headLineH);
  });
  ctx.restore();

  // Body Shayari / Wish
  const bodyStartY = headStartY + headLines.length * headLineH + (isStatus ? 36 : 26);
  const bodySize = isStatus ? 38 : 34;
  ctx.save();
  ctx.font = `500 ${bodySize}px "Noto Sans Devanagari", system-ui, sans-serif`;
  ctx.fillStyle = template.textColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.shadowColor = "rgba(0,0,0,0.88)";
  ctx.shadowBlur = 14;
  const bodyLines = wrapLines(ctx, cleanBody, maxTextW, 4);
  bodyLines.forEach((line, i) => {
    ctx.fillText(line, cx, bodyStartY + i * (bodySize * 1.54));
  });
  ctx.restore();

  // Bottom Crafto-Style Signature Plate
  if (userPhoto) {
    if (isStatus) {
      // Status 9:16: Generous centered portrait medallion + glass nameplate below
      const portraitSize = 290;
      const portraitY = h * 0.72;
      drawUserPortrait(
        ctx,
        userPhoto,
        cx,
        portraitY,
        portraitSize,
        photoFrame,
        template,
        photoZoom,
        photoOffsetY
      );

      const plateW = w * 0.78;
      const plateH = cleanTagline ? 148 : 116;
      const plateX = cx - plateW / 2;
      const plateY = h - plateH - 96;

      ctx.save();
      ctx.fillStyle = template.plateBg;
      roundRectPath(ctx, plateX, plateY, plateW, plateH, 28);
      ctx.fill();
      ctx.strokeStyle = template.accent;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 2;
      roundRectPath(ctx, plateX, plateY, plateW, plateH, 28);
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = template.accent;
      ctx.font = `600 20px "Noto Sans Devanagari", system-ui, sans-serif`;
      ctx.fillText(wishesLabel, cx, plateY + 32);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = `800 40px "Noto Sans Devanagari", system-ui, sans-serif`;
      ctx.fillText(cleanSender, cx, plateY + (cleanTagline ? 78 : 76));

      if (cleanTagline) {
        ctx.fillStyle = template.mutedColor;
        ctx.font = `500 24px "Noto Sans Devanagari", system-ui, sans-serif`;
        ctx.fillText(cleanTagline, cx, plateY + 118);
      }
      ctx.restore();
    } else {
      // Portrait 4:5: Crafto-style horizontal bottom luxury card (Photo left + Name right)
      const plateW = w * 0.84;
      const plateH = 216;
      const plateX = cx - plateW / 2;
      const plateY = h - plateH - 72;

      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.65)";
      ctx.shadowBlur = 30;
      ctx.fillStyle = template.plateBg;
      roundRectPath(ctx, plateX, plateY, plateW, plateH, 32);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = template.accent;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 2.2;
      roundRectPath(ctx, plateX, plateY, plateW, plateH, 32);
      ctx.stroke();
      ctx.restore();

      const photoSize = 166;
      const photoCx = plateX + 114;
      const photoCy = plateY + plateH / 2;
      drawUserPortrait(
        ctx,
        userPhoto,
        photoCx,
        photoCy,
        photoSize,
        photoFrame,
        template,
        photoZoom,
        photoOffsetY
      );

      // Sender details on right side of nameplate
      const textX = plateX + 232;
      const maxNameW = plateW - 262;
      ctx.save();
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";

      ctx.fillStyle = template.accent;
      ctx.font = `700 20px "Noto Sans Devanagari", system-ui, sans-serif`;
      ctx.fillText(wishesLabel, textX, plateY + (cleanTagline ? 56 : 74));

      // Auto-fit sender name
      let nameFontSize = 42;
      ctx.font = `800 ${nameFontSize}px "Noto Sans Devanagari", system-ui, sans-serif`;
      while (
        ctx.measureText(cleanSender).width > maxNameW &&
        nameFontSize > 26
      ) {
        nameFontSize -= 2;
        ctx.font = `800 ${nameFontSize}px "Noto Sans Devanagari", system-ui, sans-serif`;
      }
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(cleanSender, textX, plateY + (cleanTagline ? 110 : 126));

      if (cleanTagline) {
        ctx.fillStyle = template.mutedColor;
        ctx.font = `500 23px "Noto Sans Devanagari", system-ui, sans-serif`;
        const tagLines = wrapLines(ctx, cleanTagline, maxNameW, 1);
        ctx.fillText(tagLines[0] ?? cleanTagline, textX, plateY + 160);
      }
      ctx.restore();
    }
  } else {
    // Clean Centered Signature Plate (No User Photo)
    const plateW = w * 0.72;
    const plateH = cleanTagline ? 142 : 112;
    const plateX = cx - plateW / 2;
    const plateY = h - plateH - (isStatus ? 120 : 82);

    ctx.save();
    ctx.fillStyle = template.plateBg;
    roundRectPath(ctx, plateX, plateY, plateW, plateH, 28);
    ctx.fill();
    ctx.strokeStyle = template.accent;
    ctx.globalAlpha = 0.52;
    ctx.lineWidth = 2;
    roundRectPath(ctx, plateX, plateY, plateW, plateH, 28);
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = template.accent;
    ctx.font = `700 20px "Noto Sans Devanagari", system-ui, sans-serif`;
    ctx.fillText(wishesLabel, cx, plateY + 32);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `800 38px "Noto Sans Devanagari", system-ui, sans-serif`;
    ctx.fillText(cleanSender, cx, plateY + (cleanTagline ? 76 : 74));

    if (cleanTagline) {
      ctx.fillStyle = template.mutedColor;
      ctx.font = `500 22px "Noto Sans Devanagari", system-ui, sans-serif`;
      ctx.fillText(cleanTagline, cx, plateY + 114);
    }
    ctx.restore();
  }
}

export function exportPosterPng(
  canvas: HTMLCanvasElement,
  filename: string
): void {
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png", 1.0);
  link.click();
}
