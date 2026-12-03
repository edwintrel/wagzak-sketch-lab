import { SketchLevel } from "@/lib/i18n";

export interface BoundingBox {
  minX: number;
  minY: number;
  width: number;
  height: number;
}

export type SampleKey = "dog" | "apple" | "boat";

const DEFAULT_CANVAS_SIZE = 1024;
const WHITE_THRESHOLD = 240;

/**
 * In-memory session cache indexed by `${imageHash}_lvl${level}`.
 */
const sketchSessionCache = new Map<string, string>();

/**
 * Deterministic fast hash for a data URL or image string.
 */
export function computeImageHash(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  const step = Math.max(1, Math.floor(input.length / 4096));
  for (let i = 0; i < input.length; i += step) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16)}_${(h2 >>> 0).toString(16)}_${input.length}`;
}

export function getCachedSketch(
  imageHash: string,
  level: SketchLevel
): string | undefined {
  return sketchSessionCache.get(`${imageHash}_lvl${level}`);
}

export function setCachedSketch(
  imageHash: string,
  level: SketchLevel,
  sketchDataUrl: string
): void {
  sketchSessionCache.set(`${imageHash}_lvl${level}`, sketchDataUrl);
}

export function clearSketchCache(): void {
  sketchSessionCache.clear();
}

/**
 * Compresses and resizes any browser-decodable image File into a JPEG data URL
 * bounded to maxDim (default 1024px) and maxBytes (default 1.8 MB) so mobile
 * camera photos always pass the 2 MB server limit cleanly.
 */
export async function compressImageFileToDataUrl(
  file: File,
  maxDim: number = DEFAULT_CANVAS_SIZE,
  maxBytes: number = 1.8 * 1024 * 1024
): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const naturalW = img.naturalWidth || img.width || maxDim;
    const naturalH = img.naturalHeight || img.height || maxDim;
    const scale = Math.min(1, maxDim / Math.max(naturalW, naturalH));
    const targetW = Math.max(1, Math.round(naturalW * scale));
    const targetH = Math.max(1, Math.round(naturalH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("2D canvas context unavailable");
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const qualities = [0.88, 0.78, 0.68, 0.55];
    for (const quality of qualities) {
      const dataUrl = canvas.toDataURL("image/jpeg", quality);
      const base64Len = dataUrl.length - (dataUrl.indexOf(",") + 1);
      const approxBytes = Math.ceil((base64Len * 3) / 4);
      if (approxBytes <= maxBytes) {
        return dataUrl;
      }
    }

    return canvas.toDataURL("image/jpeg", 0.5);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Loads an image URL or data URL into an HTMLImageElement.
 */
export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src.slice(0, 64)}`));
    img.src = src;
  });
}

/**
 * Normalizes any input image into a 1024x1024 px square canvas
 * with pure white (#FFFFFF) background, preserving aspect ratio without cropping.
 */
export async function prepareSquareSource(
  imageSrc: string,
  size: number = DEFAULT_CANVAS_SIZE
): Promise<string> {
  const img = await loadImageElement(imageSrc);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context unavailable");
  }

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, size, size);

  const naturalW = img.naturalWidth || img.width || size;
  const naturalH = img.naturalHeight || img.height || size;
  const scale = Math.min(size / naturalW, size / naturalH);
  const drawW = naturalW * scale;
  const drawH = naturalH * scale;
  const offsetX = (size - drawW) / 2;
  const offsetY = (size - drawH) / 2;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

  return canvas.toDataURL("image/png");
}

/**
 * Computes the bounding box [minX, minY, width, height] of non-white pixels
 * (any RGB channel < threshold) in an ImageData buffer.
 */
export function computeSubjectBoundingBox(
  imageData: ImageData,
  threshold: number = WHITE_THRESHOLD
): BoundingBox {
  const { data, width, height } = imageData;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width * 4;
    for (let x = 0; x < width; x++) {
      const idx = rowOffset + x * 4;
      const a = data[idx + 3];
      if (a < 16) continue;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      if (r < threshold || g < threshold || b < threshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return { minX: 0, minY: 0, width, height };
  }

  return {
    minX,
    minY,
    width: Math.max(1, maxX - minX + 1),
    height: Math.max(1, maxY - minY + 1),
  };
}

/**
 * Deterministic 1:1 spatial registration via Bounding Box.
 * Scales and translates `sketchSrc` so its non-white subject aligns
 * proportionally onto `sourceSrc`'s subject bounding box inside a 1024x1024 canvas.
 */
export async function alignSketchToSource(
  sourceSrc: string,
  sketchSrc: string,
  size: number = DEFAULT_CANVAS_SIZE
): Promise<string> {
  const [srcImg, skImg] = await Promise.all([
    loadImageElement(sourceSrc),
    loadImageElement(sketchSrc),
  ]);

  const srcCanvas = document.createElement("canvas");
  srcCanvas.width = size;
  srcCanvas.height = size;
  const srcCtx = srcCanvas.getContext("2d");
  if (!srcCtx) throw new Error("2D canvas context unavailable");
  srcCtx.fillStyle = "#FFFFFF";
  srcCtx.fillRect(0, 0, size, size);
  srcCtx.drawImage(srcImg, 0, 0, size, size);
  const srcData = srcCtx.getImageData(0, 0, size, size);
  const srcBox = computeSubjectBoundingBox(srcData, WHITE_THRESHOLD);

  const skCanvas = document.createElement("canvas");
  skCanvas.width = size;
  skCanvas.height = size;
  const skCtx = skCanvas.getContext("2d");
  if (!skCtx) throw new Error("2D canvas context unavailable");
  skCtx.fillStyle = "#FFFFFF";
  skCtx.fillRect(0, 0, size, size);
  skCtx.drawImage(skImg, 0, 0, size, size);
  const skData = skCtx.getImageData(0, 0, size, size);
  const skBox = computeSubjectBoundingBox(skData, WHITE_THRESHOLD);

  const scale = Math.min(
    srcBox.width / skBox.width,
    srcBox.height / skBox.height
  );

  const srcCenterX = srcBox.minX + srcBox.width / 2;
  const srcCenterY = srcBox.minY + srcBox.height / 2;
  const skCenterX = skBox.minX + skBox.width / 2;
  const skCenterY = skBox.minY + skBox.height / 2;

  const outCanvas = document.createElement("canvas");
  outCanvas.width = size;
  outCanvas.height = size;
  const outCtx = outCanvas.getContext("2d");
  if (!outCtx) throw new Error("2D canvas context unavailable");

  outCtx.fillStyle = "#FFFFFF";
  outCtx.fillRect(0, 0, size, size);
  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = "high";

  outCtx.save();
  outCtx.translate(srcCenterX, srcCenterY);
  outCtx.scale(scale, scale);
  outCtx.translate(-skCenterX, -skCenterY);
  outCtx.drawImage(skCanvas, 0, 0);
  outCtx.restore();

  return outCanvas.toDataURL("image/png");
}

/**
 * Resolves a pre-rendered sample sketch URL with priority:
 * `/samples/<key>_lvl<N>.png` -> fallback to `/samples/<key>_lvl1.png` -> null.
 */
export async function resolveSampleSketchUrl(
  sampleKey: SampleKey,
  level: SketchLevel
): Promise<string | null> {
  const candidates =
    level === 1
      ? [`/samples/${sampleKey}_lvl1.png`]
      : [
          `/samples/${sampleKey}_lvl${level}.png`,
          `/samples/${sampleKey}_lvl1.png`,
        ];

  for (const url of candidates) {
    try {
      const res = await fetch(url, { method: "HEAD" });
      if (res.ok) {
        return url;
      }
    } catch {
      // Ignore network errors and try next candidate
    }
  }
  return null;
}

/**
 * Separable 1D Gaussian blur on a grayscale Float32Array buffer.
 */
function gaussianBlurGray(
  src: Float32Array,
  width: number,
  height: number,
  sigma: number
): Float32Array {
  const radius = Math.max(1, Math.ceil(sigma * 2.5));
  const kernelSize = radius * 2 + 1;
  const kernel = new Float32Array(kernelSize);
  let sum = 0;
  const twoSigmaSq = 2 * sigma * sigma;

  for (let i = -radius; i <= radius; i++) {
    const val = Math.exp(-(i * i) / twoSigmaSq);
    kernel[i + radius] = val;
    sum += val;
  }
  for (let i = 0; i < kernelSize; i++) {
    kernel[i] /= sum;
  }

  const temp = new Float32Array(width * height);
  const dst = new Float32Array(width * height);

  // Horizontal pass
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      let acc = 0;
      for (let k = -radius; k <= radius; k++) {
        const sx = Math.min(width - 1, Math.max(0, x + k));
        acc += src[row + sx] * kernel[k + radius];
      }
      temp[row + x] = acc;
    }
  }

  // Vertical pass
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let acc = 0;
      for (let k = -radius; k <= radius; k++) {
        const sy = Math.min(height - 1, Math.max(0, y + k));
        acc += temp[sy * width + x] * kernel[k + radius];
      }
      dst[y * width + x] = acc;
    }
  }

  return dst;
}

/**
 * Morphological dilation (darkening) on a binary/grayscale edge buffer
 * to thicken strokes for Level 1 (Explorer).
 */
function dilateEdges(
  edges: Uint8ClampedArray,
  width: number,
  height: number,
  radius: number
): Uint8ClampedArray {
  if (radius <= 0) return edges;
  const out = new Uint8ClampedArray(edges.length);
  out.fill(255);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let minVal = 255;
      for (let dy = -radius; dy <= radius; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          const v = edges[ny * width + nx];
          if (v < minVal) minVal = v;
        }
      }
      out[y * width + x] = minVal;
    }
  }
  return out;
}

/**
 * Local XDoG / smoothed Sobel fallback engine.
 * Differentiates stroke thickness and detail across Levels 1, 2, and 3:
 * - Level 1: Thick bold contours, wide clean regions.
 * - Level 2: Medium anatomical folds and shadow boundaries.
 * - Level 3: Fine artistic detail and linear texture.
 */
export async function generateLocalXdogSketch(
  squareSourceUrl: string,
  level: SketchLevel,
  size: number = DEFAULT_CANVAS_SIZE
): Promise<string> {
  const img = await loadImageElement(squareSourceUrl);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(img, 0, 0, size, size);

  const imgData = ctx.getImageData(0, 0, size, size);
  const { data } = imgData;
  const totalPixels = size * size;
  const gray = new Float32Array(totalPixels);

  for (let i = 0; i < totalPixels; i++) {
    const idx = i * 4;
    gray[i] = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
  }

  const levelConfig: Record<
    SketchLevel,
    { sigma: number; k: number; p: number; threshold: number; dilate: number }
  > = {
    1: { sigma: 2.4, k: 1.6, p: 18, threshold: 42, dilate: 2 },
    2: { sigma: 1.4, k: 1.6, p: 24, threshold: 28, dilate: 1 },
    3: { sigma: 0.8, k: 1.5, p: 32, threshold: 18, dilate: 0 },
  };

  const cfg = levelConfig[level];
  const g1 = gaussianBlurGray(gray, size, size, cfg.sigma);
  const g2 = gaussianBlurGray(gray, size, size, cfg.sigma * cfg.k);

  let rawEdges: Uint8ClampedArray = new Uint8ClampedArray(totalPixels);

  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      // XDoG difference
      const dog = g1[i] - 0.98 * g2[i];
      // Sobel gradient magnitude on smoothed g1
      const gx =
        -g1[(y - 1) * size + (x - 1)] +
        g1[(y - 1) * size + (x + 1)] -
        2 * g1[y * size + (x - 1)] +
        2 * g1[y * size + (x + 1)] -
        g1[(y + 1) * size + (x - 1)] +
        g1[(y + 1) * size + (x + 1)];
      const gy =
        -g1[(y - 1) * size + (x - 1)] -
        2 * g1[(y - 1) * size + x] -
        g1[(y - 1) * size + (x + 1)] +
        g1[(y + 1) * size + (x - 1)] +
        2 * g1[(y + 1) * size + x] +
        g1[(y + 1) * size + (x + 1)];
      const grad = Math.sqrt(gx * gx + gy * gy) * 0.25;

      const xdogVal = dog < -1.5 ? Math.min(255, (-dog * cfg.p) / 2) : 0;
      const combined = Math.max(grad, xdogVal);

      rawEdges[i] = combined > cfg.threshold ? 24 : 255;
    }
  }

  if (cfg.dilate > 0) {
    rawEdges = dilateEdges(rawEdges, size, size, cfg.dilate);
  }

  const outData = ctx.createImageData(size, size);
  for (let i = 0; i < totalPixels; i++) {
    const v = rawEdges[i];
    const idx = i * 4;
    outData.data[idx] = v;
    outData.data[idx + 1] = v === 24 ? 35 : 255;
    outData.data[idx + 2] = v === 24 ? 59 : 255;
    outData.data[idx + 3] = 255;
  }

  ctx.putImageData(outData, 0, 0);
  return canvas.toDataURL("image/png");
}
