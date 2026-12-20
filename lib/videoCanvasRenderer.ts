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

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  img: HTMLImageElement,
  scale: number,
  tx: number,
  ty: number,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(w / 2 + tx, h / 2 + ty);
  ctx.scale(scale, scale);
  ctx.translate(-w / 2, -h / 2);

  const ratio = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * ratio;
  const dh = img.naturalHeight * ratio;
  try {
    if ("filter" in ctx) {
      ctx.filter = "contrast(1.16) saturate(1.26) brightness(0.98)";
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
  ctx.restore();
}

function drawAtmosphericEffects(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: VideoScene,
  globalTime: number,
  progress: number
) {
  // Dual split-tone edge rim halation + sweeping optical flare
  ctx.save();
  ctx.globalCompositeOperation = "screen";

  const leftRim = ctx.createRadialGradient(0, h * 0.35, 10, 0, h * 0.35, w * 0.6);
  leftRim.addColorStop(0, scene.primaryColor + "44");
  leftRim.addColorStop(1, "transparent");
  ctx.fillStyle = leftRim;
  ctx.fillRect(0, 0, w, h);

  const rightRim = ctx.createRadialGradient(w, h * 0.55, 10, w, h * 0.55, w * 0.6);
  rightRim.addColorStop(0, scene.accentColor + "3c");
  rightRim.addColorStop(1, "transparent");
  ctx.fillStyle = rightRim;
  ctx.fillRect(0, 0, w, h);

  const sweepX = w * (0.1 + progress * 0.8);
  const sweepY = h * (0.24 + 0.06 * Math.sin(globalTime * 1.6));
  const flare = ctx.createRadialGradient(sweepX, sweepY, 6, sweepX, sweepY, Math.max(w, h) * 0.48);
  flare.addColorStop(0, scene.accentColor + "45");
  flare.addColorStop(0.35, scene.primaryColor + "20");
  flare.addColorStop(1, "transparent");
  ctx.fillStyle = flare;
  ctx.fillRect(0, 0, w, h);

  // High-speed kinetic streaks (cyberpunk rain / velocity feel)
  ctx.strokeStyle = scene.accentColor;
  for (let i = 0; i < 16; i++) {
    const sx = ((i * 73 + globalTime * (120 + (i % 4) * 55)) % (w + 140)) - 70;
    const sy = ((i * 119 + globalTime * (210 + (i % 3) * 80)) % (h + 140)) - 70;
    const len = 18 + (i % 4) * 14;
    ctx.globalAlpha = 0.12 + (i % 3) * 0.06;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx - len * 0.45, sy + len);
    ctx.stroke();
  }

  // Glowing ember particles
  for (let p = 0; p < 16; p++) {
    const px = ((p * 89 + globalTime * (34 + (p % 5) * 16)) % (w + 60)) - 30;
    const py = h - ((p * 127 + globalTime * (46 + (p % 4) * 18)) % (h + 60)) + 30;
    const rad = 1.4 + (p % 3) * 1.3;
    ctx.fillStyle = p % 2 === 0 ? scene.accentColor : "#fde68a";
    ctx.globalAlpha = 0.34 + 0.2 * Math.sin(globalTime * 3.5 + p);
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Cinema framing bars
  ctx.save();
  const barH = Math.round(h * 0.04);
  ctx.fillStyle = "rgba(2, 4, 10, 0.78)";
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
  const barCount = 24;
  const beatSpeed = (bpm / 60) * Math.PI;
  const totalWidth = Math.min(w * 0.58, 300);
  const startX = (w - totalWidth) / 2;
  const baseY = w > h ? h * 0.7 : h * 0.72;
  const step = totalWidth / barCount;

  ctx.save();
  for (let i = 0; i < barCount; i++) {
    const wave = 0.26 + 0.74 * Math.abs(Math.sin(globalTime * beatSpeed + i * 0.52));
    const barH = 4 + wave * (w > h ? 16 : 24);
    ctx.fillStyle = i % 2 === 0 ? scene.accentColor : scene.primaryColor;
    ctx.globalAlpha = 0.88;
    drawRoundedRect(ctx, startX + i * step, baseY - barH / 2, Math.max(3, step * 0.58), barH, 3);
    ctx.fill();
  }
  ctx.restore();
}

function drawViralPopCaptions(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: VideoScene,
  progress: number
) {
  const words = (scene.narration || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return;

  const activeWordIdx = Math.min(words.length - 1, Math.floor(progress * words.length));
  const windowSize = 4;
  const chunkIdx = Math.floor(activeWordIdx / windowSize);
  const chunkWords = words.slice(chunkIdx * windowSize, (chunkIdx + 1) * windowSize);

  const fontSize = Math.round(Math.min(w, h) * (w > h ? 0.056 : 0.05));
  ctx.save();
  ctx.font = `900 ${fontSize}px Inter, system-ui, sans-serif`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.lineJoin = "round";

  const spaceW = ctx.measureText(" ").width * 1.15;
  const widths = chunkWords.map((word) => ctx.measureText(word).width);
  const totalW =
    widths.reduce((sum, cur) => sum + cur, 0) + spaceW * Math.max(0, chunkWords.length - 1);

  const maxLineW = w * 0.88;
  const scaleFactor = totalW > maxLineW ? maxLineW / totalW : 1;
  let cursorX = (w - Math.min(totalW, maxLineW)) / 2;
  const centerY = w > h ? h * 0.84 : h * 0.83;

  chunkWords.forEach((word, idx) => {
    const globalWordIdx = chunkIdx * windowSize + idx;
    const isActive = globalWordIdx === activeWordIdx;
    const drawW = widths[idx] * scaleFactor;
    const wordScale = isActive ? 1.1 : 1;

    ctx.save();
    ctx.translate(cursorX + drawW / 2, centerY);
    ctx.scale(wordScale, wordScale);

    ctx.lineWidth = Math.max(4, fontSize * 0.22);
    ctx.strokeStyle = "rgba(0, 0, 0, 0.94)";
    ctx.strokeText(word, -drawW / 2, 0, drawW);

    if (isActive) {
      ctx.shadowColor = scene.accentColor;
      ctx.shadowBlur = 18;
      ctx.fillStyle = scene.accentColor;
    } else {
      ctx.shadowColor = "rgba(0,0,0,0.85)";
      ctx.shadowBlur = 8;
      ctx.fillStyle = globalWordIdx < activeWordIdx ? "#ffffff" : "rgba(255,255,255,0.86)";
    }

    ctx.fillText(word, -drawW / 2, 0, drawW);
    ctx.restore();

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
  prevScene?: VideoScene | null;
  scenes: VideoScene[];
  sceneIndex: number;
  localTime: number;
  globalTime: number;
  bpm: number;
  imgCache: Map<string, HTMLImageElement>;
}) {
  const {
    ctx,
    w,
    h,
    scene,
    prevScene,
    scenes,
    sceneIndex,
    localTime,
    globalTime,
    bpm,
    imgCache,
  } = params;
  const progress = Math.min(1, Math.max(0, localTime / Math.max(0.2, scene.durationSec)));
  const easeOut = 1 - Math.pow(1 - progress, 3);
  const beatPhase = (globalTime * (bpm / 60)) % 1;
  const beatPulse = Math.pow(1 - beatPhase, 3) * 0.028;

  drawBackdrop(ctx, w, h, scene, globalTime);

  // Whip-zoom entrance factor on first 0.36s of scene cut
  const cutWindow = 0.36;
  const inTransition = localTime < cutWindow && Boolean(prevScene);
  const tNorm = inTransition ? Math.min(1, localTime / cutWindow) : 1;
  const whipEase = 1 - Math.pow(1 - tNorm, 3);

  // Outgoing previous frame zoom-out crossfade
  if (inTransition && prevScene?.imageUrl) {
    const prevImg = imgCache.get(prevScene.imageUrl);
    if (prevImg && prevImg.complete && prevImg.naturalWidth > 0) {
      drawCoverImage(ctx, w, h, prevImg, 1.12 + whipEase * 0.26, 0, 0, 1 - whipEase);
    }
  }

  // Incoming active scene camera transform
  let scale = 1.04 + beatPulse + (inTransition ? (1 - whipEase) * 0.18 : 0);
  let tx = Math.sin(globalTime * 1.5) * 3;
  let ty = Math.cos(globalTime * 1.2) * 2.5;
  if (scene.camera === "zoom-in") scale += easeOut * 0.15;
  else if (scene.camera === "zoom-out") scale += 0.16 - easeOut * 0.14;
  else if (scene.camera === "pan-left") {
    scale += 0.09;
    tx += (0.5 - easeOut) * w * 0.08;
  } else if (scene.camera === "pan-right") {
    scale += 0.09;
    tx += (easeOut - 0.5) * w * 0.08;
  } else if (scene.camera === "shake-impact" && localTime < 0.45) {
    const decay = 1 - localTime / 0.45;
    tx += Math.sin(localTime * 76) * 14 * decay;
    ty += Math.cos(localTime * 64) * 9 * decay;
    scale += decay * 0.08;
  }

  if (scene.imageUrl) {
    const img = imgCache.get(scene.imageUrl);
    if (img && img.complete && img.naturalWidth > 0) {
      drawCoverImage(ctx, w, h, img, scale, tx, ty, inTransition ? Math.min(1, tNorm * 1.25) : 1);
    }
  }

  // Radial vignette keeping center hero bright & clear
  const vignette = ctx.createRadialGradient(
    w * 0.5,
    h * 0.36,
    Math.min(w, h) * 0.24,
    w * 0.5,
    h * 0.45,
    Math.max(w, h) * 0.8
  );
  vignette.addColorStop(0, "rgba(2, 6, 20, 0)");
  vignette.addColorStop(0.65, "rgba(2, 6, 20, 0.32)");
  vignette.addColorStop(1, "rgba(2, 4, 14, 0.78)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);

  // Lower-third gradient anchor for crisp typography contrast
  const lowerScrim = ctx.createLinearGradient(0, h * 0.5, 0, h);
  lowerScrim.addColorStop(0, "rgba(2, 6, 20, 0)");
  lowerScrim.addColorStop(0.38, "rgba(2, 6, 20, 0.54)");
  lowerScrim.addColorStop(1, "rgba(2, 4, 12, 0.9)");
  ctx.fillStyle = lowerScrim;
  ctx.fillRect(0, h * 0.5, w, h * 0.5);

  drawAtmosphericEffects(ctx, w, h, scene, globalTime, progress);

  // Upper Frosted Scene Pill (uncluttered center showcase)
  const isLandscape = w > h;
  const textFade = Math.min(1, localTime / 0.24);
  const ySlide = (1 - Math.min(1, Math.pow(localTime / 0.34, 0.6))) * (isLandscape ? 16 : 24);

  ctx.save();
  ctx.globalAlpha = textFade;
  const badgeText = (scene.badge || `SCENE 0${sceneIndex + 1}`).toUpperCase();
  const badgeFontSize = Math.round(Math.min(w, h) * (isLandscape ? 0.026 : 0.024));
  ctx.font = `800 ${badgeFontSize}px Inter, system-ui, sans-serif`;
  const badgeW = Math.min(w * 0.68, ctx.measureText(badgeText).width + 32);
  const badgeH = badgeFontSize + 14;
  const badgeY = h * (isLandscape ? 0.11 : 0.09) + ySlide * 0.4;

  ctx.fillStyle = "rgba(2, 6, 23, 0.72)";
  drawRoundedRect(ctx, (w - badgeW) / 2, badgeY, badgeW, badgeH, 999);
  ctx.fill();
  ctx.strokeStyle = scene.accentColor + "cc";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = scene.accentColor;
  ctx.fillText(badgeText, w / 2, badgeY + badgeH / 2);

  // Editorial Lower-Third Kinetic Headline with crisp outline + neon glow
  const titleSize = Math.round(
    isLandscape ? Math.min(w * 0.05, h * 0.086) : Math.min(w * 0.076, h * 0.062)
  );
  ctx.font = `900 ${titleSize}px Inter, system-ui, sans-serif`;
  ctx.lineJoin = "round";
  const lines = wrapTextLines(ctx, scene.headline || "MOTION STUDIO", w * 0.86, 2);
  const lineHeight = titleSize * 1.12;
  const startY = h * (isLandscape ? 0.56 : 0.6) + ySlide - ((lines.length - 1) * lineHeight) / 2;

  lines.forEach((line, idx) => {
    const ly = startY + idx * lineHeight;
    ctx.lineWidth = Math.max(4, titleSize * 0.16);
    ctx.strokeStyle = "rgba(0, 0, 0, 0.9)";
    ctx.strokeText(line, w / 2, ly);
    ctx.shadowColor = scene.accentColor + "aa";
    ctx.shadowBlur = 16;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(line, w / 2, ly);
  });

  // Glowing accent bar
  const barW = Math.min(w * 0.26, 108);
  const underlineY = startY + (lines.length - 0.5) * lineHeight + 8;
  ctx.shadowColor = scene.accentColor;
  ctx.shadowBlur = 14;
  ctx.fillStyle = scene.accentColor;
  drawRoundedRect(ctx, (w - barW) / 2, underlineY, barW, 4, 2);
  ctx.fill();
  ctx.restore();

  drawEqualizer(ctx, w, h, scene, globalTime, bpm);
  drawViralPopCaptions(ctx, w, h, scene, progress);
  drawStoryProgressBars(ctx, w, scenes, sceneIndex, progress, scene.accentColor);

  // Beat-drop cut flash on entry
  if (localTime < 0.15) {
    ctx.save();
    ctx.fillStyle = "#ffffff";
    ctx.globalAlpha = (1 - localTime / 0.15) * 0.24;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}
