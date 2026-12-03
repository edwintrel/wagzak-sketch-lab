import { NextResponse } from "next/server";
import { isAllowedOrigin } from "@/lib/security";

const ALLOWED_LANGS = new Set(["ko", "es", "en"]);
const MAX_TEXT_LENGTH = 100;

export async function GET(request: Request) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const rawText = searchParams.get("text") ?? "";
  const rawLang = (searchParams.get("lang") ?? "").trim().toLowerCase();

  const text = rawText.trim();
  if (!text || text.length >= MAX_TEXT_LENGTH) {
    return NextResponse.json(
      { error: "Invalid text length (must be 1-99 characters)" },
      { status: 400 }
    );
  }

  if (!ALLOWED_LANGS.has(rawLang)) {
    return NextResponse.json(
      { error: "Unsupported language (allowed: ko, es, en)" },
      { status: 400 }
    );
  }

  const upstreamUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${rawLang}&client=tw-ob&q=${encodeURIComponent(
    text
  )}`;

  try {
    const upstreamRes = await fetch(upstreamUrl, {
      method: "GET",
      headers: {
        "User-Agent": "Mozilla/5.0",
      },
    });

    if (!upstreamRes.ok || !upstreamRes.body) {
      return NextResponse.json(
        { error: "Upstream TTS unavailable" },
        { status: 502 }
      );
    }

    return new NextResponse(upstreamRes.body, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "TTS proxy request failed" },
      { status: 502 }
    );
  }
}
