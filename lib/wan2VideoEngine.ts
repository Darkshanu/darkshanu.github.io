export type Wan2AspectKey = "9:16" | "16:9" | "1:1";

export interface Wan2VideoResult {
  videoUrl: string;
  blob: Blob;
  mimeType: string;
  engine: string;
  seedImageUrl?: string;
}

export interface Wan2GenerateOptions {
  prompt: string;
  aspect: Wan2AspectKey;
  imageBlob?: Blob | null;
  fallbackImageGenerator?: () => Promise<Blob | null>;
  onStatus?: (message: string) => void;
}

const WAN2_OPENKING_SPACE = "https://openking-wan2-video-generation.hf.space";
const WAN2_AOTI_I2V_SPACE = "https://zerogpu-aoti-wan2-2-fp8da-aoti-faster.hf.space";
const WAN2_PRITHIV_I2V_SPACE = "https://prithivmlmods-wan2-2-fast.hf.space";

const FRIENDLY_BUSY_ERROR =
  "Free public ZeroGPU workers are currently busy or daily anonymous GPU quota is reached on this network. Please retry shortly, switch Wi-Fi/network, or use the 30fps Multi-Shot Studio.";

const DEFAULT_NEGATIVE_PROMPT =
  "low quality, blurry, worst quality, distorted anatomy, static frame, watermark, text artifact, flickering, overexposed";

interface GradioFilePayload {
  path: string;
  url: string;
  orig_name: string;
  mime_type: string;
  is_stream: boolean;
  meta: { _type: "gradio.FileData" };
}

function resolveWanDimensions(aspect: Wan2AspectKey): { width: number; height: number } {
  if (aspect === "16:9") return { width: 896, height: 512 };
  if (aspect === "1:1") return { width: 512, height: 512 };
  return { width: 512, height: 896 };
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    globalThis.clearTimeout(timer);
  }
}

async function uploadGradioImage(
  baseUrl: string,
  blob: Blob,
  timeoutMs = 20000
): Promise<GradioFilePayload> {
  const ext = blob.type.includes("png") ? "png" : blob.type.includes("webp") ? "webp" : "jpg";
  const form = new FormData();
  form.append("files", blob, `wan2-keyframe.${ext}`);

  const res = await fetchWithTimeout(
    `${baseUrl}/gradio_api/upload`,
    { method: "POST", body: form },
    timeoutMs
  );
  if (!res.ok) {
    throw new Error(`Upload failed (${res.status}) on ${baseUrl}`);
  }
  const uploaded = (await res.json()) as unknown;
  const firstPath = Array.isArray(uploaded) && typeof uploaded[0] === "string" ? uploaded[0] : null;
  if (!firstPath) {
    throw new Error("Gradio upload returned empty path");
  }

  return {
    path: firstPath,
    url: `${baseUrl}/gradio_api/file=${firstPath}`,
    orig_name: `wan2-keyframe.${ext}`,
    mime_type: blob.type || "image/jpeg",
    is_stream: false,
    meta: { _type: "gradio.FileData" },
  };
}

function extractVideoUrlFromGradioOutput(baseUrl: string, payload: unknown): string | null {
  if (!Array.isArray(payload)) return null;
  for (const item of payload) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;

    // Gradio VideoData shape: { video: { url, path }, subtitles }
    if (obj.video && typeof obj.video === "object") {
      const vid = obj.video as Record<string, unknown>;
      if (typeof vid.url === "string" && vid.url.startsWith("http")) return vid.url;
      if (typeof vid.path === "string" && vid.path) return `${baseUrl}/gradio_api/file=${vid.path}`;
    }

    // String URL variants returned by custom Gradio API wrappers
    if (typeof obj.video === "string" && (obj.video.startsWith("http") || obj.video.startsWith("data:"))) {
      return obj.video;
    }
    if (typeof obj.video_url === "string" && obj.video_url.startsWith("http")) {
      return obj.video_url;
    }

    // Gradio FileData shape: { url, path }
    if (typeof obj.url === "string" && obj.url.startsWith("http")) return obj.url;
    if (typeof obj.path === "string" && obj.path) return `${baseUrl}/gradio_api/file=${obj.path}`;
  }
  return null;
}

async function callGradioSseVideo(
  baseUrl: string,
  endpoint: string,
  data: unknown[],
  timeoutMs = 110000
): Promise<string> {
  const startRes = await fetchWithTimeout(
    `${baseUrl}/gradio_api/call/${endpoint}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data }),
    },
    20000
  );

  if (!startRes.ok) {
    if (startRes.status === 503 || startRes.status === 429) {
      throw new Error(FRIENDLY_BUSY_ERROR);
    }
    throw new Error(`Wan 2.2 queue rejected (${startRes.status})`);
  }

  const queued = (await startRes.json()) as { event_id?: string };
  if (!queued?.event_id) {
    throw new Error("Missing Gradio event_id");
  }

  const sseRes = await fetchWithTimeout(
    `${baseUrl}/gradio_api/call/${endpoint}/${queued.event_id}`,
    { method: "GET" },
    timeoutMs
  );

  if (!sseRes.ok) {
    throw new Error(`Wan 2.2 stream failed (${sseRes.status})`);
  }

  const rawText = await sseRes.text();
  const blocks = rawText.split(/\r?\n\r?\n/);

  let parsedData: unknown = null;
  let errDetail: string | null = null;

  for (const block of blocks) {
    const lines = block.split(/\r?\n/);
    let eventName = "";
    const dataLines: string[] = [];
    for (const line of lines) {
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trim());
      }
    }
    const joined = dataLines.join("\n").trim();
    if (eventName === "error") {
      const cleaned = joined && joined !== "null" && joined !== "{}" ? joined : "";
      errDetail = cleaned || FRIENDLY_BUSY_ERROR;
    } else if (eventName === "complete" && joined) {
      try {
        parsedData = JSON.parse(joined);
      } catch {
        errDetail = "Invalid JSON payload from Wan 2.2 worker";
      }
    }
  }

  if (errDetail && !parsedData) {
    throw new Error(errDetail);
  }

  const videoUrl = extractVideoUrlFromGradioOutput(baseUrl, parsedData);
  if (!videoUrl) {
    throw new Error("Wan 2.2 finished without returning a video URL");
  }
  return videoUrl;
}

async function downloadVideoAsBlobUrl(
  remoteVideoUrl: string,
  timeoutMs = 35000
): Promise<{ blob: Blob; videoUrl: string; mimeType: string }> {
  const res = await fetchWithTimeout(remoteVideoUrl, { method: "GET" }, timeoutMs);
  if (!res.ok) {
    throw new Error(`Failed to download generated video (${res.status})`);
  }
  const rawBlob = await res.blob();
  const mimeType = rawBlob.type && rawBlob.type.startsWith("video/") ? rawBlob.type : "video/mp4";
  const typedBlob = rawBlob.type === mimeType ? rawBlob : new Blob([rawBlob], { type: mimeType });
  return {
    blob: typedBlob,
    videoUrl: URL.createObjectURL(typedBlob),
    mimeType,
  };
}

async function runOpenKingWan2(
  prompt: string,
  aspect: Wan2AspectKey,
  imageBlob?: Blob | null
): Promise<Wan2VideoResult> {
  const { width, height } = resolveWanDimensions(aspect);
  const uploadedImage = imageBlob ? await uploadGradioImage(WAN2_OPENKING_SPACE, imageBlob) : null;

  const remoteUrl = await callGradioSseVideo(
    WAN2_OPENKING_SPACE,
    "generate_video",
    [
      prompt,
      uploadedImage,
      width,
      height,
      49,
      24,
      5.0,
      -1,
    ],
    115000
  );

  const downloaded = await downloadVideoAsBlobUrl(remoteUrl);
  return {
    ...downloaded,
    engine: uploadedImage ? "Wan 2.2 TI2V-5B (I2V)" : "Wan 2.2 TI2V-5B (T2V)",
  };
}

async function runAotiLightningI2V(
  prompt: string,
  imageBlob: Blob
): Promise<Wan2VideoResult> {
  const uploaded = await uploadGradioImage(WAN2_AOTI_I2V_SPACE, imageBlob);
  const motionPrompt = `${prompt}, smooth cinematic camera motion, 24fps, ultra detailed`;

  const remoteUrl = await callGradioSseVideo(
    WAN2_AOTI_I2V_SPACE,
    "generate_video",
    [
      uploaded,
      motionPrompt,
      6,
      DEFAULT_NEGATIVE_PROMPT,
      3.5,
      1,
      1,
      42,
      true,
    ],
    115000
  );

  const downloaded = await downloadVideoAsBlobUrl(remoteUrl);
  return {
    ...downloaded,
    engine: "Wan 2.2 14B Lightning (I2V)",
  };
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Failed to encode image for Wan 2.2"));
    };
    reader.onerror = () => reject(new Error("Failed to read image blob"));
    reader.readAsDataURL(blob);
  });
}

async function runPrithivFastI2V(
  prompt: string,
  imageBlob: Blob
): Promise<Wan2VideoResult> {
  const imageB64 = await blobToDataUrl(imageBlob);
  const motionPrompt = `${prompt}, smooth cinematic camera motion, 24fps, ultra detailed`;

  const remoteUrl = await callGradioSseVideo(
    WAN2_PRITHIV_I2V_SPACE,
    "generate_video",
    [
      imageB64,
      motionPrompt,
      6,
      DEFAULT_NEGATIVE_PROMPT,
      3.5,
      1,
      1,
      42,
      true,
    ],
    115000
  );

  const downloaded = await downloadVideoAsBlobUrl(remoteUrl);
  return {
    ...downloaded,
    engine: "Wan 2.2 Fast (I2V)",
  };
}

/**
 * Generates a real AI video clip using Wan 2.2 (TI2V-5B T2V & 14B Lightning I2V)
 * with automatic failover across public ZeroGPU Spaces.
 */
export async function generateWan22Video({
  prompt,
  aspect,
  imageBlob,
  fallbackImageGenerator,
  onStatus,
}: Wan2GenerateOptions): Promise<Wan2VideoResult> {
  const cleanPrompt = prompt.trim();
  if (!cleanPrompt) {
    throw new Error("Please enter a prompt for Wan 2.2 video generation.");
  }

  // Image-to-Video path: AOTI 14B Lightning -> Prithiv Wan 2.2 Fast -> TI2V-5B
  if (imageBlob) {
    onStatus?.("Animating image with Wan 2.2 14B Lightning (I2V)...");
    try {
      return await runAotiLightningI2V(cleanPrompt, imageBlob);
    } catch {
      onStatus?.("Switching to Wan 2.2 Fast backup worker...");
      try {
        return await runPrithivFastI2V(cleanPrompt, imageBlob);
      } catch {
        onStatus?.("Switching to Wan 2.2 TI2V-5B backup worker...");
        return await runOpenKingWan2(cleanPrompt, aspect, imageBlob);
      }
    }
  }

  // Text-to-Video path: try Wan 2.2 TI2V-5B direct T2V first
  onStatus?.("Generating real AI motion via Wan 2.2 TI2V-5B (T2V)...");
  try {
    return await runOpenKingWan2(cleanPrompt, aspect, null);
  } catch (t2vErr) {
    if (!fallbackImageGenerator) {
      throw t2vErr;
    }

    onStatus?.("Generating FLUX keyframe for Wan 2.2 14B Lightning I2V...");
    const keyframeBlob = await fallbackImageGenerator();
    if (!keyframeBlob) {
      throw t2vErr instanceof Error ? t2vErr : new Error(FRIENDLY_BUSY_ERROR);
    }

    const seedImageUrl = URL.createObjectURL(keyframeBlob);
    onStatus?.("Animating keyframe with Wan 2.2 14B Lightning (6 steps)...");
    try {
      const res = await runAotiLightningI2V(cleanPrompt, keyframeBlob);
      return { ...res, seedImageUrl };
    } catch {
      onStatus?.("Switching to Wan 2.2 Fast backup worker...");
      try {
        const backupRes = await runPrithivFastI2V(cleanPrompt, keyframeBlob);
        return { ...backupRes, seedImageUrl };
      } catch (backupErr) {
        URL.revokeObjectURL(seedImageUrl);
        throw backupErr instanceof Error ? backupErr : new Error(FRIENDLY_BUSY_ERROR);
      }
    }
  }
}
