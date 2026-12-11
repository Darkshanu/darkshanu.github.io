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
  maxLines = 4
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
  ctx.fillStyle = "#040712";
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
    grad.addColorStop(1, "#030712");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else if (scene.backdrop === "cyber-grid") {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#050510");
    grad.addColorStop(0.55, scene.primaryColor + "33");
    grad.addColorStop(1, "#020617");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.strokeStyle = scene.accentColor + "55";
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
      const phase = ((globalTime * 0.5 + ring * 0.25) % 1);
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

  // Ambient floating bokeh particles
  ctx.save();
  for (let p = 0; p < 14; p++) {
    const px = ((p * 97 + globalTime * (18 + (p % 5) * 6)) % (w + 40)) - 20;
    const py = h - ((p * 131 + globalTime * (24 + (p % 4) * 9)) % (h + 40)) + 20;
    const rad = 1.6 + (p % 3) * 1.4;
    ctx.fillStyle = p % 2 === 0 ? scene.accentColor : "#ffffff";
    ctx.globalAlpha = 0.22 + 0.14 * Math.sin(globalTime * 2 + p);
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }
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
  const barCount = 18;
  const beatSpeed = (bpm / 60) * Math.PI;
  const totalWidth = Math.min(w * 0.52, 260);
  const startX = (w - totalWidth) / 2;
  const baseY = w > h ? h * 0.64 : h * 0.62;
  const step = totalWidth / barCount;

  ctx.save();
  for (let i = 0; i < barCount; i++) {
    const wave = 0.35 + 0.65 * Math.abs(Math.sin(globalTime * beatSpeed + i * 0.55));
    const barH = 5 + wave * (w > h ? 14 : 20);
    ctx.fillStyle = i % 2 === 0 ? scene.accentColor : scene.primaryColor;
    ctx.globalAlpha = 0.72;
    drawRoundedRect(ctx, startX + i * step, baseY - barH / 2, Math.max(3, step * 0.55), barH, 3);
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
  // Show a crisp 5-word rolling caption window
  const windowSize = 5;
  const chunkIdx = Math.floor(activeWordIdx / windowSize);
  const chunkWords = words.slice(chunkIdx * windowSize, (chunkIdx + 1) * windowSize);

  const fontSize = Math.round(Math.min(w, h) * 0.044);
  ctx.save();
  ctx.font = `800 ${fontSize}px Inter, system-ui, sans-serif`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  const spaceW = ctx.measureText(" ").width;
  const widths = chunkWords.map((word) => ctx.measureText(word).width);
  const totalW = widths.reduce((sum, cur) => sum + cur, 0) + spaceW * Math.max(0, chunkWords.length - 1);

  const boxPadX = 18;
  const boxPadY = w > h ? 10 : 12;
  const boxW = Math.min(w * 0.88, totalW + boxPadX * 2);
  const boxH = fontSize + boxPadY * 2;
  const boxX = (w - boxW) / 2;
  const boxY = (w > h ? h * 0.81 : h * 0.77) - boxH / 2;

  ctx.fillStyle = "rgba(2, 6, 23, 0.82)";
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 16);
  ctx.fill();
  ctx.strokeStyle = scene.accentColor + "55";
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
      drawRoundedRect(ctx, cursorX - 5, boxY + 6, drawW + 10, boxH - 12, 8);
      ctx.fill();
      ctx.fillStyle = "#020617";
    } else {
      ctx.fillStyle = globalWordIdx < activeWordIdx ? "#ffffff" : "rgba(255,255,255,0.68)";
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
  const padX = w * 0.06;
  const gap = 6;
  const usableW = w - padX * 2 - gap * Math.max(0, scenes.length - 1);
  const segW = usableW / Math.max(1, scenes.length);

  ctx.save();
  scenes.forEach((s, idx) => {
    const x = padX + idx * (segW + gap);
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    drawRoundedRect(ctx, x, 16, segW, 4, 2);
    ctx.fill();

    let fillRatio = 0;
    if (idx < activeIndex) fillRatio = 1;
    else if (idx === activeIndex) fillRatio = activeProgress;

    if (fillRatio > 0) {
      ctx.fillStyle = idx === activeIndex ? accentColor : "#ffffff";
      drawRoundedRect(ctx, x, 16, segW * fillRatio, 4, 2);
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

  drawBackdrop(ctx, w, h, scene, globalTime);

  // Camera transform & optional reference image
  ctx.save();
  let scale = 1;
  let tx = 0;
  let ty = 0;
  if (scene.camera === "zoom-in") scale = 1 + easeOut * 0.14;
  else if (scene.camera === "zoom-out") scale = 1.16 - easeOut * 0.14;
  else if (scene.camera === "pan-left") {
    scale = 1.1;
    tx = (0.5 - easeOut) * w * 0.08;
  } else if (scene.camera === "pan-right") {
    scale = 1.1;
    tx = (easeOut - 0.5) * w * 0.08;
  } else if (scene.camera === "shake-impact" && localTime < 0.45) {
    const decay = 1 - localTime / 0.45;
    tx = Math.sin(localTime * 65) * 14 * decay;
    ty = Math.cos(localTime * 55) * 10 * decay;
    scale = 1.05 + decay * 0.08;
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
      ctx.globalAlpha = 0.92;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.globalAlpha = 1;

      const scrim = ctx.createLinearGradient(0, 0, 0, h);
      scrim.addColorStop(0, "rgba(2, 6, 23, 0.52)");
      scrim.addColorStop(0.42, "rgba(2, 6, 23, 0.16)");
      scrim.addColorStop(0.76, "rgba(2, 6, 23, 0.58)");
      scrim.addColorStop(1, "rgba(2, 6, 23, 0.82)");
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // Badge pill + Multi-line Kinetic Headline
  const isLandscape = w > h;
  const textFade = Math.min(1, localTime / 0.3);
  const ySlide = (1 - Math.min(1, Math.pow(localTime / 0.4, 0.6))) * (isLandscape ? 20 : 30);
  ctx.globalAlpha = textFade;

  const badgeText = (scene.badge || `SHOT ${sceneIndex + 1}`).toUpperCase();
  const badgeFontSize = Math.round(Math.min(w, h) * (isLandscape ? 0.028 : 0.025));
  ctx.font = `800 ${badgeFontSize}px Inter, system-ui, sans-serif`;
  const badgeW = Math.min(w * 0.65, ctx.measureText(badgeText).width + 32);
  const badgeH = badgeFontSize + 14;
  const badgeY = h * (isLandscape ? 0.14 : 0.24) + ySlide * 0.6;

  ctx.fillStyle = scene.primaryColor + "44";
  drawRoundedRect(ctx, (w - badgeW) / 2, badgeY, badgeW, badgeH, 999);
  ctx.fill();
  ctx.strokeStyle = scene.accentColor;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = scene.accentColor;
  ctx.fillText(badgeText, w / 2, badgeY + badgeH / 2);

  const titleSize = Math.round(
    isLandscape ? Math.min(w * 0.056, h * 0.095) : Math.min(w * 0.082, h * 0.072)
  );
  ctx.font = `900 ${titleSize}px Inter, system-ui, sans-serif`;
  const lines = wrapTextLines(ctx, scene.headline || "MOTION STUDIO", w * 0.84, isLandscape ? 2 : 3);
  const lineHeight = titleSize * 1.15;
  const startY = h * (isLandscape ? 0.39 : 0.41) + ySlide - ((lines.length - 1) * lineHeight) / 2;

  ctx.shadowColor = scene.accentColor + "99";
  ctx.shadowBlur = 22;
  ctx.fillStyle = "#ffffff";
  lines.forEach((line, idx) => {
    ctx.fillText(line, w / 2, startY + idx * lineHeight);
  });
  ctx.shadowBlur = 0;
  ctx.restore();

  drawEqualizer(ctx, w, h, scene, globalTime, bpm);
  drawKaraokeCaptions(ctx, w, h, scene, progress);
  drawStoryProgressBars(ctx, w, scenes, sceneIndex, progress, scene.accentColor);

  // Subtle transition flash at start of each cut
  if (localTime < 0.16) {
    ctx.save();
    ctx.fillStyle = "#ffffff";
    ctx.globalAlpha = (1 - localTime / 0.16) * 0.14;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}
