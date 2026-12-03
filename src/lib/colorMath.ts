import { ChromaticColorKey, ColorKey, PigmentKey } from "@/lib/i18n";

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
}

export interface LabColor {
  L: number;
  a: number;
  b: number;
}

export interface ToneRamp {
  highlightHex: string;
  baseHex: string;
  shadowHex: string;
}

export interface PigmentShare {
  key: PigmentKey;
  percent: number;
  swatchHex: string;
}

export interface ColorAnalysisResult {
  colorKey: ColorKey;
  deltaE: number;
  rgb: RgbColor;
  hex: string;
  hsl: HslColor;
  lab: LabColor;
  tones: ToneRamp;
  pigments: PigmentShare[];
}

interface CalibratedColorDef {
  key: ChromaticColorKey;
  rgb: RgbColor;
  lab: LabColor;
}

export const PIGMENT_SWATCHES: Record<PigmentKey, string> = {
  cyan: "#06B6D4",
  magenta: "#EC4899",
  yellow: "#FACC15",
  white: "#FFFFFF",
  black: "#1E293B",
};

const CALIBRATED_RGB: Record<ChromaticColorKey, RgbColor> = {
  crimson_red: { r: 200, g: 30, b: 50 },
  coral_red: { r: 242, g: 95, b: 92 },
  tangerine_orange: { r: 249, g: 115, b: 22 },
  golden_amber: { r: 245, g: 158, b: 11 },
  sun_yellow: { r: 250, g: 204, b: 21 },
  lime_green: { r: 132, g: 204, b: 22 },
  forest_green: { r: 22, g: 101, b: 52 },
  mint_green: { r: 110, g: 231, b: 183 },
  turquoise_blue: { r: 20, g: 184, b: 166 },
  sky_blue: { r: 56, g: 189, b: 248 },
  cobalt_blue: { r: 37, g: 99, b: 235 },
  grape_violet: { r: 124, g: 58, b: 237 },
  magenta_pink: { r: 219, g: 39, b: 119 },
  pastel_pink: { r: 249, g: 168, b: 212 },
  earth_brown: { r: 146, g: 64, b: 14 },
};

export function rgbToHex({ r, g, b }: RgbColor): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function rgbToHsl({ r, g, b }: RgbColor): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function hslToRgb({ h, s, l }: HslColor): RgbColor {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  if (sn === 0) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;

  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

/**
 * Converts sRGB [0..255] to CIE Lab (D65 illuminant).
 */
export function rgbToLab({ r, g, b }: RgbColor): LabColor {
  const linearize = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };

  const rl = linearize(r);
  const gl = linearize(g);
  const bl = linearize(b);

  // sRGB to XYZ (D65)
  const x = (rl * 0.4124564 + gl * 0.3575761 + bl * 0.1804375) / 0.95047;
  const y = (rl * 0.2126729 + gl * 0.7151522 + bl * 0.072175) / 1.0;
  const z = (rl * 0.0193339 + gl * 0.119192 + bl * 0.9503041) / 1.08883;

  const f = (t: number) =>
    t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;

  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  return {
    L: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  };
}

export function deltaE76(c1: LabColor, c2: LabColor): number {
  const dL = c1.L - c2.L;
  const da = c1.a - c2.a;
  const db = c1.b - c2.b;
  return Math.sqrt(dL * dL + da * da + db * db);
}

const CALIBRATED_COLORS: CalibratedColorDef[] = (
  Object.keys(CALIBRATED_RGB) as ChromaticColorKey[]
).map((key) => ({
  key,
  rgb: CALIBRATED_RGB[key],
  lab: rgbToLab(CALIBRATED_RGB[key]),
}));

/**
 * Samples a 5x5 neighborhood around normalized (nx, ny) in [0, 1]
 * using per-channel median filtering to reject compression noise.
 */
export function sampleMedian5x5(
  imageData: ImageData,
  nx: number,
  ny: number
): RgbColor {
  const { data, width, height } = imageData;
  const cx = Math.min(width - 1, Math.max(0, Math.round(nx * (width - 1))));
  const cy = Math.min(height - 1, Math.max(0, Math.round(ny * (height - 1))));

  const rs: number[] = [];
  const gs: number[] = [];
  const bs: number[] = [];

  for (let dy = -2; dy <= 2; dy++) {
    const py = Math.min(height - 1, Math.max(0, cy + dy));
    for (let dx = -2; dx <= 2; dx++) {
      const px = Math.min(width - 1, Math.max(0, cx + dx));
      const idx = (py * width + px) * 4;
      rs.push(data[idx]);
      gs.push(data[idx + 1]);
      bs.push(data[idx + 2]);
    }
  }

  rs.sort((a, b) => a - b);
  gs.sort((a, b) => a - b);
  bs.sort((a, b) => a - b);
  const mid = Math.floor(rs.length / 2);

  return {
    r: rs[mid],
    g: gs[mid],
    b: bs[mid],
  };
}

/**
 * Computes subtractive painterly pigment shares (CMYK + Titanium White)
 * normalized to 100% for Level 3 dynamic bars.
 */
export function computePigmentRecipe(rgb: RgbColor): PigmentShare[] {
  const rn = rgb.r / 255;
  const gn = rgb.g / 255;
  const bn = rgb.b / 255;

  const maxVal = Math.max(rn, gn, bn);
  const minVal = Math.min(rn, gn, bn);

  const blackRaw = 1 - maxVal;
  const whiteRaw = minVal;
  const chromaSpan = Math.max(0, maxVal - minVal);

  let cyanRaw = 0;
  let magentaRaw = 0;
  let yellowRaw = 0;

  if (maxVal > 0.001 && chromaSpan > 0.01) {
    cyanRaw = ((maxVal - rn) / maxVal) * chromaSpan;
    magentaRaw = ((maxVal - gn) / maxVal) * chromaSpan;
    yellowRaw = ((maxVal - bn) / maxVal) * chromaSpan;
  }

  const rawEntries: Array<{ key: PigmentKey; value: number }> = [
    { key: "cyan", value: cyanRaw },
    { key: "magenta", value: magentaRaw },
    { key: "yellow", value: yellowRaw },
    { key: "white", value: whiteRaw },
    { key: "black", value: blackRaw },
  ];

  const total = rawEntries.reduce((acc, item) => acc + item.value, 0);
  if (total <= 0.0001) {
    return [{ key: "white", percent: 100, swatchHex: PIGMENT_SWATCHES.white }];
  }

  // Integer percentage rounding that sums to exactly 100
  const scaled = rawEntries
    .map((item) => ({
      key: item.key,
      exact: (item.value / total) * 100,
    }))
    .filter((item) => item.exact >= 0.5)
    .sort((a, b) => b.exact - a.exact);

  if (scaled.length === 0) {
    return [{ key: "white", percent: 100, swatchHex: PIGMENT_SWATCHES.white }];
  }

  const floored = scaled.map((item) => ({
    key: item.key,
    percent: Math.floor(item.exact),
    remainder: item.exact - Math.floor(item.exact),
  }));

  let remainderSum = 100 - floored.reduce((acc, i) => acc + i.percent, 0);
  const byRemainder = [...floored].sort((a, b) => b.remainder - a.remainder);
  let idx = 0;
  while (remainderSum > 0 && byRemainder.length > 0) {
    byRemainder[idx % byRemainder.length].percent += 1;
    remainderSum -= 1;
    idx += 1;
  }

  return floored
    .filter((item) => item.percent > 0)
    .sort((a, b) => b.percent - a.percent)
    .map((item) => ({
      key: item.key,
      percent: item.percent,
      swatchHex: PIGMENT_SWATCHES[item.key],
    }));
}

/**
 * Full perceptual color analysis:
 * - Classifies achromatic colors via HSL (Carbon Black, Cloud White, Stone Gray).
 * - Classifies chromatic colors via CIE Lab ΔE76 against 15 calibrated colors.
 * - Computes 3-tone value ramp (Highlight, Midtone, Shadow) and CMYK+W pigment recipe.
 */
export function analyzeColorSample(rgb: RgbColor): ColorAnalysisResult {
  const hex = rgbToHex(rgb);
  const hsl = rgbToHsl(rgb);
  const lab = rgbToLab(rgb);

  let colorKey: ColorKey;
  let bestDeltaE = 0;

  if (hsl.l <= 16 || (hsl.l <= 20 && hsl.s <= 15)) {
    colorKey = "carbon_black";
  } else if (hsl.l >= 91 && hsl.s <= 18) {
    colorKey = "cloud_white";
  } else if (hsl.s <= 13) {
    colorKey = "stone_gray";
  } else {
    let minDist = Number.POSITIVE_INFINITY;
    let bestKey: ChromaticColorKey = "cobalt_blue";
    for (const candidate of CALIBRATED_COLORS) {
      const dist = deltaE76(lab, candidate.lab);
      if (dist < minDist) {
        minDist = dist;
        bestKey = candidate.key;
      }
    }
    colorKey = bestKey;
    bestDeltaE = Math.round(minDist * 10) / 10;
  }

  const tones: ToneRamp = {
    highlightHex: rgbToHex(
      hslToRgb({ h: hsl.h, s: hsl.s, l: Math.min(96, hsl.l + 22) })
    ),
    baseHex: hex,
    shadowHex: rgbToHex(
      hslToRgb({ h: hsl.h, s: hsl.s, l: Math.max(10, hsl.l - 24) })
    ),
  };

  const pigments = computePigmentRecipe(rgb);

  return {
    colorKey,
    deltaE: bestDeltaE,
    rgb,
    hex,
    hsl,
    lab,
    tones,
    pigments,
  };
}
