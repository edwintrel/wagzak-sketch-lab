type SupportedTtsLang = "ko" | "es" | "en";

let activeFallbackAudio: HTMLAudioElement | null = null;

function normalizeTtsLang(lang: string): SupportedTtsLang {
  const base = lang.trim().toLowerCase().split(/[-_]/)[0];
  if (base === "ko" || base === "es" || base === "en") {
    return base;
  }
  return "en";
}

function playTtsFallback(text: string, baseLang: SupportedTtsLang): void {
  const trimmed = text.trim();
  if (!trimmed || trimmed.length >= 100) return;

  try {
    if (activeFallbackAudio) {
      activeFallbackAudio.pause();
      activeFallbackAudio.currentTime = 0;
      activeFallbackAudio = null;
    }

    const url = `/api/tts?lang=${baseLang}&text=${encodeURIComponent(trimmed)}`;
    const audio = new Audio(url);
    activeFallbackAudio = audio;
    audio.play().catch(() => {
      // Ignore autoplay or network playback errors
    });
  } catch {
    // Ignore Audio constructor errors
  }
}

export function speakColorName(text: string, lang: string): void {
  if (typeof window === "undefined") return;

  const trimmed = text.trim();
  if (!trimmed) return;

  const baseLang = normalizeTtsLang(lang);

  if ("speechSynthesis" in window) {
    try {
      const voices = window.speechSynthesis.getVoices();
      const matchingVoice = voices.find((v) => {
        const vLang = v.lang.toLowerCase();
        return vLang === baseLang || vLang.startsWith(`${baseLang}-`);
      });

      if (matchingVoice) {
        window.speechSynthesis.cancel();
        if (activeFallbackAudio) {
          activeFallbackAudio.pause();
          activeFallbackAudio = null;
        }
        const utterance = new SpeechSynthesisUtterance(trimmed);
        utterance.lang = lang;
        utterance.voice = matchingVoice;
        utterance.rate = 0.95;
        window.speechSynthesis.speak(utterance);
        return;
      }
    } catch {
      // Fall through to server TTS fallback
    }
  }

  playTtsFallback(trimmed, baseLang);
}
