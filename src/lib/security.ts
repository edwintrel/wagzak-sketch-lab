export type AllowedImageMime = "image/jpeg" | "image/png" | "image/webp";

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB
const IP_HOURLY_LIMIT = 5;
const GLOBAL_DAILY_LIMIT = 25;
const ONE_HOUR_MS = 60 * 60 * 1000;

/**
 * Immutable server-side prompt dictionary indexed strictly by level (1, 2, 3).
 * Any client-supplied text/prompt is ignored to prevent prompt injection.
 */
export const SKETCH_PROMPTS: Readonly<Record<1 | 2 | 3, string>> = Object.freeze({
  1: "Convert this photo into a clean children's coloring book illustration on a pure white (#FFFFFF) background. Use thick, bold, closed black outlines with wide empty coloring regions, minimal internal detail, and zero shading or gray tones. Preserve the exact subject pose and proportions.",
  2: "Convert this photo into a clear apprentice-level line-art coloring sheet on a pure white (#FFFFFF) background. Use medium-weight crisp black outlines showing anatomical folds and clear contour separation between light and shadow areas, with no solid black fills or heavy shading. Preserve the exact subject pose and proportions.",
  3: "Convert this photo into a high-precision artistic studio line-art drawing on a pure white (#FFFFFF) background. Use fine, delicate black ink lines with subtle linear texture and rich structural detail suitable for realistic pigment mixing studies. Preserve the exact subject pose and proportions.",
});

/**
 * Validates Origin / Referer headers against localhost and the deployed host.
 */
export function isAllowedOrigin(request: Request): boolean {
  const originHeader = request.headers.get("origin");
  const refererHeader = request.headers.get("referer");
  const candidate = originHeader || refererHeader;

  if (!candidate) {
    return false;
  }

  try {
    const parsed = new URL(candidate);
    const hostname = parsed.hostname.toLowerCase();

    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "::1" ||
      hostname === "[::1]"
    ) {
      return true;
    }

    const hostHeader = request.headers.get("host")?.split(":")[0]?.toLowerCase();
    if (hostHeader && hostname === hostHeader) {
      return true;
    }

    const vercelUrl = process.env.VERCEL_URL?.toLowerCase();
    if (vercelUrl && hostname === vercelUrl) {
      return true;
    }

    const configuredOrigin = process.env.ALLOWED_ORIGIN?.toLowerCase();
    if (configuredOrigin) {
      try {
        const allowedHost = new URL(configuredOrigin).hostname.toLowerCase();
        if (hostname === allowedHost) return true;
      } catch {
        if (hostname === configuredOrigin) return true;
      }
    }

    return false;
  } catch {
    return false;
  }
}

/**
 * Validates binary magic bytes for JPEG, PNG, and WEBP.
 */
export function detectImageMagicBytes(
  bytes: Uint8Array
): AllowedImageMime | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  // WEBP: "RIFF" .... "WEBP"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  return null;
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "127.0.0.1";
}

// In-memory rate-limit & global daily circuit breaker state
const ipTimestamps = new Map<string, number[]>();
let dailyCounter = {
  dateKey: new Date().toISOString().slice(0, 10),
  count: 0,
};

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; reason: "ip_rate_limit" | "daily_cap" };

export function checkAndConsumeRateLimit(ip: string): RateLimitResult {
  const now = Date.now();
  const todayKey = new Date(now).toISOString().slice(0, 10);

  if (dailyCounter.dateKey !== todayKey) {
    dailyCounter = { dateKey: todayKey, count: 0 };
  }

  if (dailyCounter.count >= GLOBAL_DAILY_LIMIT) {
    return { allowed: false, reason: "daily_cap" };
  }

  const recent = (ipTimestamps.get(ip) ?? []).filter(
    (ts) => now - ts < ONE_HOUR_MS
  );

  if (recent.length >= IP_HOURLY_LIMIT) {
    ipTimestamps.set(ip, recent);
    return { allowed: false, reason: "ip_rate_limit" };
  }

  recent.push(now);
  ipTimestamps.set(ip, recent);
  dailyCounter.count += 1;

  return { allowed: true };
}
