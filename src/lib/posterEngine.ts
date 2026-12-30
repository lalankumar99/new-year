import {
  POSTER_ASPECTS,
  type PhotoFrameStyle,
  type PosterAspect,
  type PosterTemplate,
} from "@/data/posterThemes";
import {
  archPath,
  createMetallicGradient,
  drawEditorialBorder,
  drawGlassCard,
  drawOrnamentalDivider,
  drawSubtleSparkles,
  fitSingleLineFont,
  hasDevanagari,
  roundRectPath,
  wrapLines,
} from "@/lib/posterDecor";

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

/**
 * Draws background with 1.16x cover crop biased toward top-left
 * so the bottom-right corner mark is 100% outside all aspect ratios (4:5, 9:16, 16:9).
 */
function drawSmartBackground(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  focalY: number
): void {
  const baseScale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const scale = baseScale * 1.16;
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;

  const extraX = drawW - w;
  const extraY = drawH - h;
  const dx = -extraX * 0.1;
  const dy = -extraY * Math.min(0.22, Math.max(0.08, focalY * 0.34));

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
): void {
  const vGrad = ctx.createLinearGradient(0, 0, 0, h);
  if (isWide) {
    vGrad.addColorStop(0, `rgba(${scrimRgb}, 0.26)`);
    vGrad.addColorStop(0.45, `rgba(${scrimRgb}, 0.46)`);
    vGrad.addColorStop(1, `rgba(${scrimRgb}, 0.78)`);
  } else {
    vGrad.addColorStop(0, `rgba(${scrimRgb}, 0.18)`);
    vGrad.addColorStop(0.32, `rgba(${scrimRgb}, 0.42)`);
    vGrad.addColorStop(0.68, `rgba(${scrimRgb}, 0.62)`);
    vGrad.addColorStop(1, `rgba(${scrimRgb}, 0.88)`);
  }
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, w, h);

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
): void {
  const x = cx - size / 2;
  const y = cy - size / 2;

  ctx.save();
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
  const imgY = boxTop + (drawHBox - imgH) * 0.25 + offsetY * size * 0.45;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(photo, imgX, imgY, imgW, imgH);
  ctx.restore();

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
  align: "center" | "left" = "center",
  maxPillWidth = 780
): void {
  ctx.save();
  const padX = 28;
  fitSingleLineFont(ctx, text, 700, 22, 13, maxPillWidth - padX * 2);
  const textW = ctx.measureText(text).width;
  const pillW = Math.min(maxPillWidth, textW + padX * 2);
  const pillH = 46;
  const pillX = align === "center" ? cx - pillW / 2 : cx;
  const pillY = y - pillH / 2;

  ctx.fillStyle = template.plateBg;
  roundRectPath(ctx, pillX, pillY, pillW, pillH, 999);
  ctx.fill();

  ctx.strokeStyle = template.accent;
  ctx.globalAlpha = 0.58;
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

  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore
    }
  }

  ctx.fillStyle = `rgb(${template.scrimRgb})`;
  ctx.fillRect(0, 0, w, h);

  try {
    const bgImg = await loadImage(template.imageSrc);
    drawSmartBackground(ctx, bgImg, w, h, template.focalY);
  } catch {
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
  drawSubtleSparkles(ctx, w, h, template.accent, year);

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

      const plateW = 520;
      const plateH = cleanTagline ? 138 : 106;
      const plateX = leftCenterX - plateW / 2;
      const plateY = portraitY + portraitSize * 0.58 + 24;

      drawGlassCard(
        ctx,
        plateX,
        plateY,
        plateW,
        plateH,
        24,
        template.plateBg,
        template.accent
      );

      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = template.accent;
      ctx.font = `600 18px "Noto Sans Devanagari", system-ui, sans-serif`;
      ctx.fillText(wishesLabel, leftCenterX, plateY + 28);

      fitSingleLineFont(ctx, cleanSender, 800, 34, 20, plateW - 44);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(cleanSender, leftCenterX, plateY + (cleanTagline ? 68 : 66));

      if (cleanTagline) {
        fitSingleLineFont(ctx, cleanTagline, 500, 21, 13, plateW - 40);
        ctx.fillStyle = template.mutedColor;
        ctx.fillText(cleanTagline, leftCenterX, plateY + 106);
      }
      ctx.restore();

      const rightX = w * 0.455;
      const maxTextW = w * 0.475;

      drawTopPill(
        ctx,
        topPillText,
        rightX,
        h * 0.19,
        template,
        "left",
        maxTextW
      );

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

      ctx.save();
      ctx.fillStyle = template.accent;
      roundRectPath(ctx, rightX, h * 0.44, 140, 4, 4);
      ctx.fill();
      ctx.restore();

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
      const cx = w / 2;
      const maxTextW = w * 0.68;

      drawTopPill(
        ctx,
        topPillText,
        cx,
        h * 0.16,
        template,
        "center",
        w * 0.74
      );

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

      const plateW = 640;
      const plateH = cleanTagline ? 112 : 86;
      const plateX = cx - plateW / 2;
      const plateY = h - plateH - 66;

      drawGlassCard(
        ctx,
        plateX,
        plateY,
        plateW,
        plateH,
        999,
        template.plateBg,
        template.accent
      );

      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = template.accent;
      ctx.font = `600 17px "Noto Sans Devanagari", system-ui, sans-serif`;
      ctx.fillText(wishesLabel, cx, plateY + 24);

      fitSingleLineFont(ctx, cleanSender, 800, 32, 20, plateW - 84);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(cleanSender, cx, plateY + 56);

      if (cleanTagline) {
        fitSingleLineFont(ctx, cleanTagline, 500, 19, 13, plateW - 84);
        ctx.fillStyle = template.mutedColor;
        ctx.fillText(cleanTagline, cx, plateY + 88);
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

  const topPillY = isStatus ? h * 0.145 : h * 0.135;
  drawTopPill(ctx, topPillText, cx, topPillY, template, "center", w * 0.84);

  const yearY = h * 0.245;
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

  const dividerY = isStatus ? h * 0.315 : h * 0.335;
  drawOrnamentalDivider(ctx, cx, dividerY, 175, template.accent);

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

  const bodyStartY =
    headStartY + headLines.length * headLineH + (isStatus ? 36 : 26);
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

  if (userPhoto) {
    if (isStatus) {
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

      const plateW = w * 0.84;
      const plateH = cleanTagline ? 150 : 118;
      const plateX = cx - plateW / 2;
      const plateY = h - plateH - 96;

      drawGlassCard(
        ctx,
        plateX,
        plateY,
        plateW,
        plateH,
        28,
        template.plateBg,
        template.accent
      );

      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = template.accent;
      ctx.font = `600 20px "Noto Sans Devanagari", system-ui, sans-serif`;
      ctx.fillText(wishesLabel, cx, plateY + 32);

      fitSingleLineFont(ctx, cleanSender, 800, 40, 22, plateW - 56);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(cleanSender, cx, plateY + (cleanTagline ? 78 : 76));

      if (cleanTagline) {
        fitSingleLineFont(ctx, cleanTagline, 500, 24, 14, plateW - 56);
        ctx.fillStyle = template.mutedColor;
        ctx.fillText(cleanTagline, cx, plateY + 118);
      }
      ctx.restore();
    } else {
      const plateW = w * 0.86;
      const plateH = 216;
      const plateX = cx - plateW / 2;
      const plateY = h - plateH - 72;

      drawGlassCard(
        ctx,
        plateX,
        plateY,
        plateW,
        plateH,
        32,
        template.plateBg,
        template.accent
      );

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

      const textX = plateX + 230;
      const maxNameW = plateW - 258;
      ctx.save();
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";

      ctx.fillStyle = template.accent;
      ctx.font = `700 20px "Noto Sans Devanagari", system-ui, sans-serif`;
      ctx.fillText(wishesLabel, textX, plateY + (cleanTagline ? 56 : 74));

      fitSingleLineFont(ctx, cleanSender, 800, 42, 22, maxNameW);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(cleanSender, textX, plateY + (cleanTagline ? 110 : 126));

      if (cleanTagline) {
        fitSingleLineFont(ctx, cleanTagline, 500, 23, 14, maxNameW);
        ctx.fillStyle = template.mutedColor;
        ctx.fillText(cleanTagline, textX, plateY + 160);
      }
      ctx.restore();
    }
  } else {
    const plateW = w * 0.8;
    const plateH = cleanTagline ? 146 : 114;
    const plateX = cx - plateW / 2;
    const plateY = h - plateH - (isStatus ? 120 : 82);

    drawGlassCard(
      ctx,
      plateX,
      plateY,
      plateW,
      plateH,
      28,
      template.plateBg,
      template.accent
    );

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = template.accent;
    ctx.font = `700 20px "Noto Sans Devanagari", system-ui, sans-serif`;
    ctx.fillText(wishesLabel, cx, plateY + 32);

    fitSingleLineFont(ctx, cleanSender, 800, 38, 22, plateW - 56);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(cleanSender, cx, plateY + (cleanTagline ? 76 : 74));

    if (cleanTagline) {
      fitSingleLineFont(ctx, cleanTagline, 500, 22, 14, plateW - 56);
      ctx.fillStyle = template.mutedColor;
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
