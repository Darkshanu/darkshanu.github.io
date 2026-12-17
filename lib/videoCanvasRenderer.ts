import type { AspectKey, VideoScene } from "./videoAgentEngine";

export const ASPECT_MAP: Record<AspectKey, { w: number; h: number; label: string }> = {
  "9:16": { w: 540, h: 960, label: "9:16 Reels / Shorts" },
  "16:9": { w: 960, h: 540, label: "16:9 YouTube / Web" },
  "1:1": { w: 720, h: 720, label: "1:1 Square Social" },
};

function drawRoundedRect(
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
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 3
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) break;
    }
  }
  if (lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: VideoScene,
  globalTime: number
) {
  ctx.fillStyle = "#030611";
  ctx.fillRect(0, 0, w, h);

  if (scene.backdrop === "aurora") {
    const grad = ctx.createRadialGradient(
      w * (0.3 + 0.4 * Math.sin(globalTime * 0.9)),
      h * (0.35 + 0.25 * Math.cos(globalTime * 0.7)),
      w * 0.05,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.92
    );
    grad.addColorStop(0, scene.primaryColor + "cc");
    grad.addColorStop(0.45, scene.accentColor + "55");
    grad.addColorStop(1, "#020510");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else if (scene.backdrop === "cyber-grid") {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#04040e");
    grad.addColorStop(0.55, scene.primaryColor + "33");
    grad.addColorStop(1, "#020617");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.strokeStyle = scene.accentColor + "44";
    ctx.lineWidth = 1.5;
    const horizon = h * 0.52;
    for (let i = -10; i <= 10; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + i * (w * 0.04), horizon);
      ctx.lineTo(w * 0.5 + i * (w * 0.28), h);
      ctx.stroke();
    }
    const offset = (globalTime * 1.4) % 1;
    for (let r = 0; r < 10; r++) {
      const t = (r + offset) / 10;
      const y = horizon + Math.pow(t, 2) * (h - horizon);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();
  } else if (scene.backdrop === "liquid-neon") {
    for (let i = 0; i < 3; i++) {
      const cx = w * (0.5 + 0.28 * Math.sin(globalTime * (0.8 + i * 0.3) + i * 2));
      const cy = h * (0.5 + 0.28 * Math.cos(globalTime * (0.6 + i * 0.25) + i));
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, w * 0.55);
      g.addColorStop(0, (i % 2 === 0 ? scene.primaryColor : scene.accentColor) + "88");
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  } else if (scene.backdrop === "geometric-pulse") {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#030712");
    grad.addColorStop(0.5, scene.primaryColor + "44");
    grad.addColorStop(1, "#020617");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    for (let ring = 0; ring < 4; ring++) {
      const phase = (globalTime * 0.5 + ring * 0.25) % 1;
      const radius = Math.max(w, h) * 0.14 + phase * Math.max(w, h) * 0.48;
      ctx.strokeStyle = scene.accentColor;
      ctx.globalAlpha = (1 - phase) * 0.35;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.44, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    const spot = ctx.createRadialGradient(
      w * 0.5,
      h * 0.44,
      10,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.65
    );
    spot.addColorStop(0, scene.primaryColor + "77");
    spot.addColorStop(1, "#020308");
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);
  }
}

function drawAtmosphericEffects(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: VideoScene,
  globalTime: number,
  progress: number
) {
  // Anamorphic sweeping rim flare in screen blend mode
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const sweepX = w * (0.15 + progress * 0.72);
  const sweepY = h * (0.28 + 0.08 * Math.sin(globalTime * 1.4));
  const flare = ctx.createRadialGradient(sweepX, sweepY, 6, sweepX, sweepY, Math.max(w, h) * 0.55);
  flare.addColorStop(0, scene.accentColor + "40");
  flare.addColorStop(0.35, scene.primaryColor + "24");
  flare.addColorStop(1, "transparent");
  ctx.fillStyle = flare;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal anamorphic streak
  const streakGrad = ctx.createLinearGradient(0, sweepY, w, sweepY);
  streakGrad.addColorStop(0, "transparent");
  streakGrad.addColorStop(0.5, scene.accentColor + "33");
  streakGrad.addColorStop(1, "transparent");
  ctx.fillStyle = streakGrad;
  ctx.fillRect(0, sweepY - 1.5, w, 3);
  ctx.restore();

  // Dynamic foreground motion sparks / bokeh orbs
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let p = 0; p < 18; p++) {
    const px = ((p * 89 + globalTime * (28 + (p % 5) * 14)) % (w + 60)) - 30;
    const py = h - ((p * 127 + globalTime * (36 + (p % 4) * 16)) % (h + 60)) + 30;
    const rad = 1.4 + (p % 3) * 1.25;
    ctx.fillStyle = p % 2 === 0 ? scene.accentColor : "#fde68a";
    ctx.globalAlpha = 0.28 + 0.2 * Math.sin(globalTime * 3.1 + p);
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Sleek top & bottom letterbox cinema framing
  ctx.save();
  const barH = Math.round(h * 0.042);
  ctx.fillStyle = "rgba(2, 4, 10, 0.72)";
  ctx.fillRect(0, 0, w, barH);
  ctx.fillRect(0, h - barH, w, barH);
  ctx.restore();
}

function drawEqualizer(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: VideoScene,
  globalTime: number,
  bpm: number
) {
  const barCount = 22;
  const beatSpeed = (bpm / 60) * Math.PI;
  const totalWidth = Math.min(w * 0.56, 280);
  const startX = (w - totalWidth) / 2;
  const baseY = w > h ? h * 0.71 : h * 0.73;
  const step = totalWidth / barCount;

  ctx.save();
  for (let i = 0; i < barCount; i++) {
    const wave = 0.28 + 0.72 * Math.abs(Math.sin(globalTime * beatSpeed + i * 0.5));
    const barH = 4 + wave * (w > h ? 15 : 22);
    ctx.fillStyle = i % 2 === 0 ? scene.accentColor : scene.primaryColor;
    ctx.globalAlpha = 0.85;
    drawRoundedRect(ctx, startX + i * step, baseY - barH / 2, Math.max(3, step * 0.56), barH, 3);
    ctx.fill();
  }
  ctx.restore();
}

function drawKaraokeCaptions(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: VideoScene,
  progress: number
) {
  const words = (scene.narration || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return;

  const activeWordIdx = Math.min(words.length - 1, Math.floor(progress * words.length));
  const windowSize = 5;
  const chunkIdx = Math.floor(activeWordIdx / windowSize);
  const chunkWords = words.slice(chunkIdx * windowSize, (chunkIdx + 1) * windowSize);

  const fontSize = Math.round(Math.min(w, h) * 0.043);
  ctx.save();
  ctx.font = `800 ${fontSize}px Inter, system-ui, sans-serif`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  const spaceW = ctx.measureText(" ").width;
  const widths = chunkWords.map((word) => ctx.measureText(word).width);
  const totalW =
    widths.reduce((sum, cur) => sum + cur, 0) + spaceW * Math.max(0, chunkWords.length - 1);

  const boxPadX = 18;
  const boxPadY = w > h ? 9 : 11;
  const boxW = Math.min(w * 0.9, totalW + boxPadX * 2);
  const boxH = fontSize + boxPadY * 2;
  const boxX = (w - boxW) / 2;
  const boxY = (w > h ? h * 0.84 : h * 0.83) - boxH / 2;

  ctx.fillStyle = "rgba(2, 6, 20, 0.84)";
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 14);
  ctx.fill();
  ctx.strokeStyle = scene.accentColor + "66";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  let cursorX = boxX + (boxW - Math.min(totalW, boxW - boxPadX * 2)) / 2;
  const scaleFactor = totalW > boxW - boxPadX * 2 ? (boxW - boxPadX * 2) / totalW : 1;

  chunkWords.forEach((word, idx) => {
    const globalWordIdx = chunkIdx * windowSize + idx;
    const isActive = globalWordIdx === activeWordIdx;
    const drawW = widths[idx] * scaleFactor;

    if (isActive) {
      ctx.fillStyle = scene.accentColor;
      drawRoundedRect(ctx, cursorX - 5, boxY + 5, drawW + 10, boxH - 10, 8);
      ctx.fill();
      ctx.fillStyle = "#020617";
    } else {
      ctx.fillStyle = globalWordIdx < activeWordIdx ? "#ffffff" : "rgba(255,255,255,0.72)";
    }

    ctx.fillText(word, cursorX, boxY + boxH / 2, drawW);
    cursorX += drawW + spaceW * scaleFactor;
  });

  ctx.restore();
}

function drawStoryProgressBars(
  ctx: CanvasRenderingContext2D,
  w: number,
  scenes: VideoScene[],
  activeIndex: number,
  activeProgress: number,
  accentColor: string
) {
  const padX = w * 0.05;
  const gap = 6;
  const usableW = w - padX * 2 - gap * Math.max(0, scenes.length - 1);
  const segW = usableW / Math.max(1, scenes.length);

  ctx.save();
  scenes.forEach((_, idx) => {
    const x = padX + idx * (segW + gap);
    ctx.fillStyle = "rgba(255,255,255,0.24)";
    drawRoundedRect(ctx, x, 13, segW, 4, 2);
    ctx.fill();

    let fillRatio = 0;
    if (idx < activeIndex) fillRatio = 1;
    else if (idx === activeIndex) fillRatio = activeProgress;

    if (fillRatio > 0) {
      ctx.fillStyle = idx === activeIndex ? accentColor : "#ffffff";
      drawRoundedRect(ctx, x, 13, segW * fillRatio, 4, 2);
      ctx.fill();
    }
  });
  ctx.restore();
}

export function drawSceneFrame(params: {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  scene: VideoScene;
  scenes: VideoScene[];
  sceneIndex: number;
  localTime: number;
  globalTime: number;
  bpm: number;
  imgCache: Map<string, HTMLImageElement>;
}) {
  const { ctx, w, h, scene, scenes, sceneIndex, localTime, globalTime, bpm, imgCache } = params;
  const progress = Math.min(1, Math.max(0, localTime / Math.max(0.2, scene.durationSec)));
  const easeOut = 1 - Math.pow(1 - progress, 3);
  const beatPhase = (globalTime * (bpm / 60)) % 1;
  const beatPulse = Math.pow(1 - beatPhase, 3) * 0.015;

  drawBackdrop(ctx, w, h, scene, globalTime);

  // Camera transform & filmic image frame (wide open center hero view)
  ctx.save();
  let scale = 1.03 + beatPulse;
  let tx = Math.sin(globalTime * 1.4) * 2.5;
  let ty = Math.cos(globalTime * 1.1) * 2;
  if (scene.camera === "zoom-in") scale += easeOut * 0.14;
  else if (scene.camera === "zoom-out") scale += 0.15 - easeOut * 0.14;
  else if (scene.camera === "pan-left") {
    scale += 0.08;
    tx += (0.5 - easeOut) * w * 0.07;
  } else if (scene.camera === "pan-right") {
    scale += 0.08;
    tx += (easeOut - 0.5) * w * 0.07;
  } else if (scene.camera === "shake-impact" && localTime < 0.42) {
    const decay = 1 - localTime / 0.42;
    tx += Math.sin(localTime * 72) * 12 * decay;
    ty += Math.cos(localTime * 60) * 8 * decay;
    scale += decay * 0.07;
  }

  ctx.translate(w / 2 + tx, h / 2 + ty);
  ctx.scale(scale, scale);
  ctx.translate(-w / 2, -h / 2);

  if (scene.imageUrl) {
    const img = imgCache.get(scene.imageUrl);
    if (img && img.complete && img.naturalWidth > 0) {
      const ratio = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * ratio;
      const dh = img.naturalHeight * ratio;
      try {
        if ("filter" in ctx) {
          ctx.filter = "contrast(1.12) saturate(1.22) brightness(0.97)";
        }
      } catch {
        // Ignore if filter unsupported
      }
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      try {
        if ("filter" in ctx) {
          ctx.filter = "none";
        }
      } catch {
        // Ignore
      }
    }
  }
  ctx.restore();

  // Radial vignette keeping center bright & crisp while framing lower third cleanly
  const vignette = ctx.createRadialGradient(
    w * 0.5,
    h * 0.36,
    Math.min(w, h) * 0.22,
    w * 0.5,
    h * 0.45,
    Math.max(w, h) * 0.78
  );
  vignette.addColorStop(0, "rgba(2, 6, 20, 0.02)");
  vignette.addColorStop(0.65, "rgba(2, 6, 20, 0.34)");
  vignette.addColorStop(1, "rgba(2, 4, 14, 0.76)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);

  // Lower-third gradient anchor for crisp typography contrast
  const lowerScrim = ctx.createLinearGradient(0, h * 0.48, 0, h);
  lowerScrim.addColorStop(0, "rgba(2, 6, 20, 0)");
  lowerScrim.addColorStop(0.35, "rgba(2, 6, 20, 0.52)");
  lowerScrim.addColorStop(1, "rgba(2, 4, 12, 0.88)");
  ctx.fillStyle = lowerScrim;
  ctx.fillRect(0, h * 0.48, w, h * 0.52);

  drawAtmosphericEffects(ctx, w, h, scene, globalTime, progress);

  // Upper Frosted Scene Pill (keeps center visual clear)
  const isLandscape = w > h;
  const textFade = Math.min(1, localTime / 0.28);
  const ySlide = (1 - Math.min(1, Math.pow(localTime / 0.36, 0.6))) * (isLandscape ? 16 : 24);

  ctx.save();
  ctx.globalAlpha = textFade;
  const badgeText = (scene.badge || `SCENE 0${sceneIndex + 1}`).toUpperCase();
  const badgeFontSize = Math.round(Math.min(w, h) * (isLandscape ? 0.026 : 0.024));
  ctx.font = `800 ${badgeFontSize}px Inter, system-ui, sans-serif`;
  const badgeW = Math.min(w * 0.68, ctx.measureText(badgeText).width + 32);
  const badgeH = badgeFontSize + 14;
  const badgeY = h * (isLandscape ? 0.11 : 0.09) + ySlide * 0.4;

  ctx.fillStyle = "rgba(2, 6, 23, 0.68)";
  drawRoundedRect(ctx, (w - badgeW) / 2, badgeY, badgeW, badgeH, 999);
  ctx.fill();
  ctx.strokeStyle = scene.accentColor + "cc";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = scene.accentColor;
  ctx.fillText(badgeText, w / 2, badgeY + badgeH / 2);

  // Editorial Lower-Third Kinetic Headline
  const titleSize = Math.round(
    isLandscape ? Math.min(w * 0.048, h * 0.082) : Math.min(w * 0.072, h * 0.058)
  );
  ctx.font = `900 ${titleSize}px Inter, system-ui, sans-serif`;
  const lines = wrapTextLines(ctx, scene.headline || "MOTION STUDIO", w * 0.86, 2);
  const lineHeight = titleSize * 1.12;
  const startY = h * (isLandscape ? 0.56 : 0.61) + ySlide - ((lines.length - 1) * lineHeight) / 2;

  ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#ffffff";
  lines.forEach((line, idx) => {
    ctx.fillText(line, w / 2, startY + idx * lineHeight);
  });

  // Glowing accent underline bar
  const barW = Math.min(w * 0.24, 96);
  const underlineY = startY + (lines.length - 0.5) * lineHeight + 8;
  ctx.shadowColor = scene.accentColor;
  ctx.shadowBlur = 12;
  ctx.fillStyle = scene.accentColor;
  drawRoundedRect(ctx, (w - barW) / 2, underlineY, barW, 4, 2);
  ctx.fill();
  ctx.restore();

  drawEqualizer(ctx, w, h, scene, globalTime, bpm);
  drawKaraokeCaptions(ctx, w, h, scene, progress);
  drawStoryProgressBars(ctx, w, scenes, sceneIndex, progress, scene.accentColor);

  // Crisp flash cut on scene entry
  if (localTime < 0.14) {
    ctx.save();
    ctx.fillStyle = "#ffffff";
    ctx.globalAlpha = (1 - localTime / 0.14) * 0.16;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}
