"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  analyzeColorSample,
  ColorAnalysisResult,
  sampleMedian5x5,
} from "@/lib/colorMath";
import { SketchLevel, TranslationDict } from "@/lib/i18n";
import { loadImageElement } from "@/lib/imageUtils";

interface MagicLoupeProps {
  sketchSrc: string;
  alignedSourceSrc: string;
  altText: string;
  level: SketchLevel;
  voiceEnabled: boolean;
  t: TranslationDict;
  isGenerating: boolean;
  onColorSampled: (result: ColorAnalysisResult) => void;
}

const SOURCE_SIZE = 1024;
const LOUPE_DIAMETER = 96;
const LOUPE_OFFSET_ABOVE = 45;
const ZOOM_FACTOR = 2.6;

export function speakColorName(text: string, lang: string): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on unsupported browsers
  }
}

export default function MagicLoupe({
  sketchSrc,
  alignedSourceSrc,
  altText,
  level,
  voiceEnabled,
  t,
  isGenerating,
  onColorSampled,
}: MagicLoupeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sourceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const loupeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sourceImageDataRef = useRef<ImageData | null>(null);
  const lastSampleRef = useRef<ColorAnalysisResult | null>(null);

  const [isActive, setIsActive] = useState(false);
  const [pointerPos, setPointerPos] = useState<{
    x: number;
    y: number;
    nx: number;
    ny: number;
  }>({ x: 0, y: 0, nx: 0.5, ny: 0.5 });

  // Render alignedSourceSrc onto hidden 1024x1024 source-canvas for 1:1 5x5 sampling & loupe zoom
  useEffect(() => {
    let cancelled = false;
    const srcToLoad = alignedSourceSrc || sketchSrc;
    if (!srcToLoad) return;

    loadImageElement(srcToLoad)
      .then((img) => {
        if (cancelled) return;
        const canvas = sourceCanvasRef.current;
        if (!canvas) return;
        canvas.width = SOURCE_SIZE;
        canvas.height = SOURCE_SIZE;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return;

        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, SOURCE_SIZE, SOURCE_SIZE);
        ctx.drawImage(img, 0, 0, SOURCE_SIZE, SOURCE_SIZE);
        sourceImageDataRef.current = ctx.getImageData(
          0,
          0,
          SOURCE_SIZE,
          SOURCE_SIZE
        );
      })
      .catch(() => {
        sourceImageDataRef.current = null;
      });

    return () => {
      cancelled = true;
    };
  }, [alignedSourceSrc, sketchSrc]);

  // Draw zoomed source region into the circular loupe canvas whenever pointer moves
  useEffect(() => {
    if (!isActive) return;
    const srcCanvas = sourceCanvasRef.current;
    const loupeCanvas = loupeCanvasRef.current;
    if (!srcCanvas || !loupeCanvas) return;

    const lCtx = loupeCanvas.getContext("2d");
    if (!lCtx) return;

    const cropSize = SOURCE_SIZE / (ZOOM_FACTOR * 4);
    const sx = Math.max(
      0,
      Math.min(
        SOURCE_SIZE - cropSize,
        pointerPos.nx * SOURCE_SIZE - cropSize / 2
      )
    );
    const sy = Math.max(
      0,
      Math.min(
        SOURCE_SIZE - cropSize,
        pointerPos.ny * SOURCE_SIZE - cropSize / 2
      )
    );

    lCtx.clearRect(0, 0, LOUPE_DIAMETER, LOUPE_DIAMETER);
    lCtx.fillStyle = "#FFFFFF";
    lCtx.fillRect(0, 0, LOUPE_DIAMETER, LOUPE_DIAMETER);
    lCtx.imageSmoothingEnabled = true;
    lCtx.drawImage(
      srcCanvas,
      sx,
      sy,
      cropSize,
      cropSize,
      0,
      0,
      LOUPE_DIAMETER,
      LOUPE_DIAMETER
    );

    // Center crosshair
    const mid = LOUPE_DIAMETER / 2;
    lCtx.strokeStyle = "#1E293B";
    lCtx.lineWidth = 1.5;
    lCtx.beginPath();
    lCtx.moveTo(mid - 7, mid);
    lCtx.lineTo(mid + 7, mid);
    lCtx.moveTo(mid, mid - 7);
    lCtx.lineTo(mid, mid + 7);
    lCtx.stroke();
  }, [isActive, pointerPos]);

  const sampleAtPointer = (clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
    const nx = rect.width > 0 ? x / rect.width : 0.5;
    const ny = rect.height > 0 ? y / rect.height : 0.5;

    setPointerPos({ x, y, nx, ny });

    const imgData = sourceImageDataRef.current;
    if (!imgData) return;

    const medianRgb = sampleMedian5x5(imgData, nx, ny);
    const analysis = analyzeColorSample(medianRgb);
    lastSampleRef.current = analysis;
    onColorSampled(analysis);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsActive(true);
    sampleAtPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isActive) return;
    sampleAtPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsActive(false);

    if (level === 1 && voiceEnabled && lastSampleRef.current) {
      const spokenName = t.colors[lastSampleRef.current.colorKey];
      speakColorName(spokenName, t.speechLang);
    }
  };

  const loupeLeft = pointerPos.x - LOUPE_DIAMETER / 2;
  const loupeTop = Math.max(
    4,
    pointerPos.y - LOUPE_OFFSET_ABOVE - LOUPE_DIAMETER
  );

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => setIsActive(false)}
      className="relative w-full max-h-[42vh] sm:max-h-[55vh] lg:max-h-none aspect-square mx-auto bg-white border-2 border-[#1E293B] rounded-xl flex items-center justify-center overflow-hidden touch-none select-none cursor-crosshair"
    >
      {/* Hidden 1024x1024 source-canvas for aligned 5x5 sampling */}
      <canvas ref={sourceCanvasRef} id="source-canvas" className="hidden" />

      <img
        src={sketchSrc}
        alt={altText}
        draggable={false}
        className="w-full h-full object-contain pointer-events-none"
      />

      {/* Circular Magic Loupe 45px above cursor/finger */}
      {isActive && (
        <div
          style={{
            width: LOUPE_DIAMETER,
            height: LOUPE_DIAMETER,
            left: `${loupeLeft}px`,
            top: `${loupeTop}px`,
          }}
          className="absolute z-30 rounded-full border-3 border-[#1E293B] bg-white shadow-[0_6px_16px_rgba(15,23,42,0.35)] overflow-hidden pointer-events-none"
        >
          <canvas
            ref={loupeCanvasRef}
            width={LOUPE_DIAMETER}
            height={LOUPE_DIAMETER}
            className="w-full h-full block"
          />
        </div>
      )}

      {isGenerating && (
        <div className="absolute inset-0 bg-white/80 flex items-center justify-center pointer-events-none">
          <span className="wagzak-card px-4 py-2 rounded-xl text-sm font-black">
            {t.actions.generating}
          </span>
        </div>
      )}
    </div>
  );
}
