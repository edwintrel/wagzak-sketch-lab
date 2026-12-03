import { NextResponse } from "next/server";
import {
  checkAndConsumeRateLimit,
  detectImageMagicBytes,
  getClientIp,
  isAllowedOrigin,
  MAX_IMAGE_BYTES,
  SKETCH_PROMPTS,
} from "@/lib/security";

interface GenerateSketchBody {
  imageBase64?: unknown;
  level?: unknown;
}

function parseLevel(raw: unknown): 1 | 2 | 3 {
  if (raw === 2 || raw === "2") return 2;
  if (raw === 3 || raw === "3") return 3;
  return 1;
}

function stripDataUrlPrefix(input: string): string {
  const commaIdx = input.indexOf(",");
  if (input.startsWith("data:") && commaIdx !== -1) {
    return input.slice(commaIdx + 1);
  }
  return input;
}

export async function POST(request: Request) {
  // 1. Origin / Referer enforcement
  if (!isAllowedOrigin(request)) {
    return NextResponse.json(
      { error: "Forbidden origin" },
      { status: 403 }
    );
  }

  // 2. Parse JSON body safely
  let body: GenerateSketchBody;
  try {
    body = (await request.json()) as GenerateSketchBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  if (typeof body.imageBase64 !== "string" || body.imageBase64.length === 0) {
    return NextResponse.json(
      { error: "Missing image payload" },
      { status: 400 }
    );
  }

  const base64Data = stripDataUrlPrefix(body.imageBase64.trim());
  const bytes = Buffer.from(base64Data, "base64");

  // 3. Size validation (max 2 MB -> HTTP 413)
  if (bytes.byteLength === 0) {
    return NextResponse.json(
      { error: "Empty image payload" },
      { status: 400 }
    );
  }
  if (bytes.byteLength > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: "Payload Too Large (max 2 MB)" },
      { status: 413 }
    );
  }

  // 4. Magic bytes validation (JPEG, PNG, WEBP)
  const detectedMime = detectImageMagicBytes(bytes);
  if (!detectedMime) {
    return NextResponse.json(
      { error: "Unsupported image format" },
      { status: 400 }
    );
  }

  // 5. Rate limiting (5 req/hr per IP -> HTTP 429; 25 req/day global -> HTTP 200 fallback)
  const clientIp = getClientIp(request);
  const rateCheck = checkAndConsumeRateLimit(clientIp);
  if (!rateCheck.allowed) {
    if (rateCheck.reason === "ip_rate_limit") {
      return NextResponse.json(
        { error: "Too many requests", fallback: true },
        { status: 429 }
      );
    }
    return NextResponse.json({ fallback: true, reason: "daily_cap" });
  }

  // 6. Server-only API key check
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json({ fallback: true, reason: "no_api_key" });
  }

  // 7. Anti-Prompt Injection: ignore any client text, use immutable server dictionary
  const level = parseLevel(body.level);
  const prompt = SKETCH_PROMPTS[level];

  try {
    const endpoint =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp-image-generation:generateContent";

    const upstreamRes = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: detectedMime,
                  data: base64Data,
                },
              },
            ],
          },
        ],
        generationConfig: {
          responseModalities: ["IMAGE"],
        },
      }),
    });

    if (!upstreamRes.ok) {
      return NextResponse.json({ fallback: true, reason: "upstream_error" });
    }

    const json = (await upstreamRes.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{
            inlineData?: { mimeType?: string; data?: string };
          }>;
        };
      }>;
    };

    const parts = json.candidates?.[0]?.content?.parts ?? [];
    const imagePart = parts.find((p) => p.inlineData?.data);
    if (!imagePart?.inlineData?.data) {
      return NextResponse.json({ fallback: true, reason: "no_image_returned" });
    }

    const outMime = imagePart.inlineData.mimeType || "image/png";
    return NextResponse.json({
      fallback: false,
      sketchBase64: `data:${outMime};base64,${imagePart.inlineData.data}`,
    });
  } catch {
    return NextResponse.json({ fallback: true, reason: "network_error" });
  }
}
