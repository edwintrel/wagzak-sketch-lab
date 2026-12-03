"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  getTranslations,
  Locale,
  PaperSize,
  SketchLevel,
} from "@/lib/i18n";
import { KokoMascot, MiroMascot, PipoMascot } from "@/components/Mascots";
import MagicLoupe, { speakColorName } from "@/components/MagicLoupe";
import PrintSheet from "@/components/PrintSheet";
import { ColorAnalysisResult } from "@/lib/colorMath";
import {
  alignSketchToSource,
  compressImageFileToDataUrl,
  computeImageHash,
  generateLocalXdogSketch,
  getCachedSketch,
  prepareSquareSource,
  resolveSampleSketchUrl,
  SampleKey,
  setCachedSketch,
} from "@/lib/imageUtils";

export type AppView = "capture" | "level" | "studio" | "print";
export type SketchEngine = "sample" | "ai" | "xdog";

interface SampleOption {
  id: SampleKey;
  src: string;
}

const SAMPLES: SampleOption[] = [
  { id: "dog", src: "/samples/dog_in.jpg" },
  { id: "apple", src: "/samples/apple_in.svg" },
  { id: "boat", src: "/samples/boat_in.svg" },
];

export default function SketchLabShell() {
  const [locale, setLocale] = useState<Locale>("es");
  const [view, setView] = useState<AppView>("capture");
  const [level, setLevel] = useState<SketchLevel>(1);
  const [paperSize, setPaperSize] = useState<PaperSize>("letter");

  const [sourceUrl, setSourceUrl] = useState<string>("/samples/dog_in.jpg");
  const [sourceName, setSourceName] = useState<string>("dog_in.jpg");
  const [activeSampleKey, setActiveSampleKey] = useState<SampleKey | null>("dog");

  const [alignedSourceUrl, setAlignedSourceUrl] = useState<string>("");
  const [sketchUrl, setSketchUrl] = useState<string>("");
  const [sketchEngine, setSketchEngine] = useState<SketchEngine>("sample");
  const [fromCache, setFromCache] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [mobileSheetExpanded, setMobileSheetExpanded] = useState<boolean>(true);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [sampledColor, setSampledColor] = useState<ColorAnalysisResult | null>(null);
  const [sampledPalette, setSampledPalette] = useState<ColorAnalysisResult[]>([]);
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraFallbackInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const t = getTranslations(locale);

  const buildSketchPipeline = useCallback(
    async (rawSrc: string, targetLevel: SketchLevel, sampleKey: SampleKey | null) => {
      setIsGenerating(true);
      setUploadError(null);
      setFromCache(false);

      try {
        const squareSource = await prepareSquareSource(rawSrc, 1024);
        setAlignedSourceUrl(squareSource);

        const hash = computeImageHash(squareSource);
        const cached = getCachedSketch(hash, targetLevel);
        if (cached) {
          setSketchUrl(cached);
          setFromCache(true);
          setIsGenerating(false);
          return;
        }

        // 1. Predefined samples ($0 cost, no API call)
        if (sampleKey) {
          const sampleSketchUrl = await resolveSampleSketchUrl(sampleKey, targetLevel);
          if (sampleSketchUrl) {
            const aligned = await alignSketchToSource(squareSource, sampleSketchUrl, 1024);
            setCachedSketch(hash, targetLevel, aligned);
            setSketchUrl(aligned);
            setSketchEngine("sample");
            setIsGenerating(false);
            return;
          }
          const localSampleSketch = await generateLocalXdogSketch(squareSource, targetLevel, 1024);
          setCachedSketch(hash, targetLevel, localSampleSketch);
          setSketchUrl(localSampleSketch);
          setSketchEngine("xdog");
          setIsGenerating(false);
          return;
        }

        // 2. User-uploaded photo -> call shielded /api/generate-sketch
        let usedAi = false;
        try {
          const res = await fetch("/api/generate-sketch", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              imageBase64: squareSource,
              level: targetLevel,
            }),
          });

          if (res.status === 429) {
            setUploadError(t.errors.rateLimited);
          } else if (res.ok) {
            const data = (await res.json()) as {
              fallback?: boolean;
              sketchBase64?: string;
            };
            if (!data.fallback && data.sketchBase64) {
              const aligned = await alignSketchToSource(
                squareSource,
                data.sketchBase64,
                1024
              );
              setCachedSketch(hash, targetLevel, aligned);
              setSketchUrl(aligned);
              setSketchEngine("ai");
              usedAi = true;
            }
          }
        } catch {
          // Graceful fallback to local XDoG
        }

        if (!usedAi) {
          const localSketch = await generateLocalXdogSketch(
            squareSource,
            targetLevel,
            1024
          );
          setCachedSketch(hash, targetLevel, localSketch);
          setSketchUrl(localSketch);
          setSketchEngine("xdog");
        }
      } catch {
        setUploadError(t.errors.processingFailed);
      } finally {
        setIsGenerating(false);
      }
    },
    [t.errors.processingFailed, t.errors.rateLimited]
  );

  useEffect(() => {
    if (view !== "studio" && view !== "print") return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        void buildSketchPipeline(sourceUrl, level, activeSampleKey);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [view, sourceUrl, level, activeSampleKey, buildSketchPipeline]);

  const handleFile = async (file: File) => {
    setUploadError(null);
    const isImageMime =
      file.type.startsWith("image/") ||
      /\.(jpe?g|png|webp|heic|heif|bmp|gif)$/i.test(file.name);
    if (!isImageMime) {
      setUploadError(t.errors.invalidFileType);
      return;
    }

    try {
      const compressedDataUrl = await compressImageFileToDataUrl(file);
      setActiveSampleKey(null);
      setSourceUrl(compressedDataUrl);
      setSourceName(file.name);
      setView("level");
    } catch {
      setUploadError(t.errors.processingFailed);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleSampleSelect = (sample: SampleOption) => {
    setUploadError(null);
    setActiveSampleKey(sample.id);
    setSourceUrl(sample.src);
    setSourceName(sample.id);
    setView("level");
  };

  const stopCameraStream = useCallback(() => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
    }
  }, []);

  const closeCameraModal = useCallback(() => {
    stopCameraStream();
    setIsCameraOpen(false);
  }, [stopCameraStream]);

  useEffect(() => {
    if (!isCameraOpen) return;
    const video = videoRef.current;
    const stream = cameraStreamRef.current;
    if (video && stream) {
      video.srcObject = stream;
      video.play().catch(() => {});
    }
  }, [isCameraOpen]);

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, [stopCameraStream]);

  const handleOpenCamera = async () => {
    setUploadError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== "function"
    ) {
      cameraFallbackInputRef.current?.click();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      cameraStreamRef.current = stream;
      setIsCameraOpen(true);
    } catch {
      cameraFallbackInputRef.current?.click();
    }
  };

  const handleCaptureFrame = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;

    const scale = Math.min(
      1,
      1024 / Math.max(video.videoWidth, video.videoHeight)
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.88);

    closeCameraModal();
    setActiveSampleKey(null);
    setSourceUrl(dataUrl);
    setSourceName("camera-capture.jpg");
    setView("level");
  };

  const renderMascot = (lvl: SketchLevel, size = 52) => {
    if (lvl === 1) return <PipoMascot size={size} />;
    if (lvl === 2) return <KokoMascot size={size} />;
    return <MiroMascot size={size} />;
  };

  const getSampleLabel = (id: SampleOption["id"]) => {
    if (id === "dog") return t.actions.sampleDog;
    if (id === "apple") return t.actions.sampleApple;
    return t.actions.sampleBoat;
  };

  const getEngineBadgeLabel = () => {
    if (sketchEngine === "ai") return t.canvas.engineAi;
    if (sketchEngine === "sample") return t.canvas.engineSample;
    return t.canvas.engineXdog;
  };

  const displaySketch = sketchUrl || alignedSourceUrl || sourceUrl;

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF7] text-[#1E293B] overflow-x-hidden">
      {/* Concept Demo Banner + Reactive ES / EN / KO Header */}
      <header className="w-full border-b-2 border-[#1E293B] bg-[#FEF3C7]">
        <div className="bg-[#1E293B] text-[#FFFDF7] text-center text-xs sm:text-sm font-semibold py-1.5 px-3 tracking-wide">
          {t.app.demoBanner}
        </div>
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="shrink-0 bg-white rounded-xl border-2 border-[#1E293B] p-1 shadow-[0_2px_0_#1E293B]">
              {renderMascot(level, 40)}
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-black tracking-tight truncate">
                {t.app.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] truncate">
                {t.app.subtitle}
              </p>
            </div>
          </div>

          {/* Reactive Language Selector ES / EN / KO */}
          <div
            className="flex items-center gap-1.5 bg-white border-2 border-[#1E293B] rounded-xl p-1 shadow-[0_2px_0_#1E293B]"
            role="group"
            aria-label={t.languageLabel}
          >
            {(["es", "en", "ko"] as Locale[]).map((code) => {
              const active = locale === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#F59E0B] text-[#1E293B] border border-[#1E293B]"
                      : "text-[#475569] hover:bg-[#FEF3C7]"
                  }`}
                >
                  {code.toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 Navigable Views Bar */}
        <nav
          className="max-w-7xl mx-auto px-3 sm:px-6 pb-3 grid grid-cols-2 sm:grid-cols-4 gap-2"
          aria-label="WAGZAK Views"
        >
          {(
            [
              { id: "capture", label: t.nav.capture },
              { id: "level", label: t.nav.level },
              { id: "studio", label: t.nav.studio },
              { id: "print", label: t.nav.print },
            ] as { id: AppView; label: string }[]
          ).map((tab) => {
            const isActive = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setView(tab.id)}
                className={`wagzak-btn rounded-xl px-3 py-2 text-xs sm:text-sm font-extrabold text-center cursor-pointer ${
                  isActive
                    ? "bg-[#38BDF8] text-[#1E293B]"
                    : "bg-white text-[#1E293B] hover:bg-[#F8FAFC]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
        {/* VIEW 1: CAPTURA / HOME */}
        {view === "capture" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 wagzak-card rounded-2xl p-5 sm:p-6">
              <h2 className="text-xl font-black mb-2">{t.capture.title}</h2>
              <p className="text-sm text-[#475569] mb-4">{t.app.tagline}</p>

              {/* Desktop Drag & Drop + Universal Camera/Gallery Input */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-colors ${
                  isDragging
                    ? "border-[#0284C7] bg-[#E0F2FE]"
                    : "border-[#1E293B] bg-[#FFFDF7]"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
                <input
                  ref={cameraFallbackInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
                <p className="font-bold text-base mb-1">
                  {t.capture.dropzoneTitle}
                </p>
                <p className="text-xs sm:text-sm text-[#475569] mb-4">
                  {t.capture.dropzoneHint}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="wagzak-btn bg-[#F59E0B] text-[#1E293B] font-extrabold px-5 py-2.5 rounded-xl text-sm cursor-pointer"
                  >
                    📁 {t.actions.uploadPhoto}
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenCamera}
                    className="wagzak-btn bg-[#38BDF8] text-[#1E293B] font-extrabold px-5 py-2.5 rounded-xl text-sm cursor-pointer"
                  >
                    📷 {t.actions.takePhoto}
                  </button>
                </div>
              </div>

              {uploadError && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border-2 border-[#1E293B] bg-[#FEE2E2] text-[#991B1B] px-4 py-2.5 text-sm font-bold"
                >
                  {uploadError}
                </div>
              )}

              {/* 3 Predefined Sample Buttons (dog, apple, boat) */}
              <div className="mt-6">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#475569] mb-3">
                  {t.capture.samplesTitle}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {SAMPLES.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => handleSampleSelect(sample)}
                      className="wagzak-btn bg-white hover:bg-[#FEF3C7] rounded-xl p-3 flex items-center gap-3 cursor-pointer"
                    >
                      <img
                        src={sample.src}
                        alt={getSampleLabel(sample.id)}
                        className="w-12 h-12 rounded-lg object-cover border border-[#1E293B] bg-white shrink-0"
                      />
                      <span className="text-sm font-extrabold text-left">
                        {getSampleLabel(sample.id)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Preview Card */}
            <div className="lg:col-span-5 wagzak-card rounded-2xl p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                  {t.capture.selectedImageLabel}
                </span>
                <span className="text-xs font-mono bg-[#F1F5F9] px-2 py-0.5 rounded border border-[#1E293B]">
                  {sourceName}
                </span>
              </div>
              <div className="w-full aspect-square rounded-xl border-2 border-[#1E293B] bg-white flex items-center justify-center overflow-hidden">
                <img
                  src={sourceUrl}
                  alt={sourceName}
                  className="w-full h-full object-contain"
                />
              </div>
              <button
                type="button"
                onClick={() => setView("level")}
                className="wagzak-btn w-full bg-[#34D399] text-[#1E293B] font-extrabold py-3 rounded-xl text-sm cursor-pointer"
              >
                {t.actions.continueToLevel}
              </button>
            </div>
          </section>
        )}

        {/* VIEW 2: SELECTOR DE NIVEL */}
        {view === "level" && (
          <section className="flex flex-col gap-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {([1, 2, 3] as SketchLevel[]).map((lvl) => {
                const info = t.levels[lvl];
                const isSelected = level === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevel(lvl)}
                    className={`wagzak-btn rounded-2xl p-5 text-left flex flex-col gap-3 cursor-pointer ${
                      isSelected ? "bg-[#FEF3C7]" : "bg-white hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-block bg-[#1E293B] text-white text-xs font-extrabold px-2.5 py-1 rounded-lg">
                        {info.badge}
                      </span>
                      <div className="bg-white rounded-xl border-2 border-[#1E293B] p-1">
                        {renderMascot(lvl, 56)}
                      </div>
                    </div>
                    <div>
                      <h2 className="text-lg font-black">
                        {info.name} · {info.mascotName}
                      </h2>
                      <p className="text-sm text-[#475569] mt-1">
                        {info.description}
                      </p>
                    </div>
                    <div className="mt-auto pt-3 border-t border-[#CBD5E1]">
                      <p className="text-xs font-extrabold text-[#0F172A]">
                        {info.steamTitle}
                      </p>
                      <p className="text-xs text-[#475569] mt-0.5">
                        {info.steamChallenge}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setView("studio")}
                className="wagzak-btn bg-[#38BDF8] text-[#1E293B] font-extrabold px-6 py-3 rounded-xl text-sm cursor-pointer"
              >
                {t.actions.continueToStudio}
              </button>
            </div>
          </section>
        )}

        {/* VIEW 3: ESTUDIO INTERACTIVO */}
        {view === "studio" && (
          <section className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-5 items-start">
            <div className="w-full sticky top-2 z-20 lg:static wagzak-card rounded-2xl p-3 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h2 className="text-sm sm:text-base font-black">
                  {t.canvas.sketchTitle}
                </h2>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-[#DCFCE7] border border-[#1E293B]">
                    {getEngineBadgeLabel()}
                  </span>
                  {fromCache && (
                    <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-[#FEF3C7] border border-[#1E293B]">
                      {t.canvas.cachedBadge}
                    </span>
                  )}
                  <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-[#E0F2FE] border border-[#1E293B]">
                    {t.levels[level].badge}
                  </span>
                </div>
              </div>

              <MagicLoupe
                sketchSrc={displaySketch}
                alignedSourceSrc={alignedSourceUrl || sourceUrl}
                altText={sourceName}
                level={level}
                voiceEnabled={voiceEnabled}
                t={t}
                isGenerating={isGenerating}
                onColorSampled={(res) => {
                  setSampledColor(res);
                  setMobileSheetExpanded(true);
                  setSampledPalette((prev) => {
                    const filtered = prev.filter(
                      (item) => item.colorKey !== res.colorKey
                    );
                    return [res, ...filtered].slice(0, 6);
                  });
                }}
              />

              <p className="text-xs text-[#475569] mt-2 text-center">
                {t.canvas.loupeHint}
              </p>
            </div>

            <div className="w-full wagzak-card rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  {renderMascot(level, 40)}
                  <div>
                    <h3 className="text-base font-black">
                      {t.colorPanel.title}
                    </h3>
                    <p className="text-xs text-[#475569]">
                      {t.levels[level].steamTitle}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileSheetExpanded((v) => !v)}
                  className="lg:hidden wagzak-btn bg-[#FEF3C7] px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer"
                >
                  {mobileSheetExpanded
                    ? t.actions.closeInspector
                    : t.actions.openInspector}
                </button>
              </div>

              {uploadError && (
                <div
                  role="alert"
                  className="rounded-xl border-2 border-[#1E293B] bg-[#FEF3C7] text-[#92400E] px-3 py-2 text-xs font-bold"
                >
                  {uploadError}
                </div>
              )}

              <div
                className={`${
                  mobileSheetExpanded ? "flex" : "hidden"
                } lg:flex flex-col gap-4`}
              >
                {!sampledColor ? (
                  <div className="rounded-xl border-2 border-[#1E293B] bg-[#FFFDF7] p-3 text-sm text-[#475569]">
                    {t.colorPanel.hoverPrompt}
                  </div>
                ) : (
                  <>
                    {/* Level 1: Explorer — Large Swatch + Name + Speech Button */}
                    {level === 1 && (
                      <div className="rounded-xl border-2 border-[#1E293B] bg-[#FFFDF7] p-4 flex flex-col gap-3">
                        <div className="flex items-center gap-4">
                          <div
                            className="w-16 h-16 rounded-2xl border-2 border-[#1E293B] shadow-[0_3px_0_#1E293B] shrink-0"
                            style={{ backgroundColor: sampledColor.hex }}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-extrabold uppercase text-[#475569]">
                              {t.colorPanel.detectedColor}
                            </p>
                            <p className="text-xl font-black truncate">
                              {t.colors[sampledColor.colorKey]}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              speakColorName(
                                t.colors[sampledColor.colorKey],
                                t.speechLang
                              )
                            }
                            className="wagzak-btn bg-[#38BDF8] px-3 py-2 rounded-xl text-xs font-extrabold cursor-pointer shrink-0"
                          >
                            🔊 {t.actions.voiceOn}
                          </button>
                        </div>
                        <p className="text-xs text-[#475569]">
                          {t.colorPanel.level1Hint}
                        </p>
                      </div>
                    )}

                    {/* Level 2: Apprentice — 3-Tone Value Ramp */}
                    {level === 2 && (
                      <div className="rounded-xl border-2 border-[#1E293B] bg-[#FFFDF7] p-4 flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-black">
                            {t.colorPanel.level2Title}
                          </span>
                          <span className="text-xs font-bold px-2 py-0.5 rounded bg-white border border-[#1E293B]">
                            {t.colors[sampledColor.colorKey]}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2.5">
                          {(
                            [
                              {
                                label: t.colorPanel.level2Highlight,
                                hex: sampledColor.tones.highlightHex,
                              },
                              {
                                label: t.colorPanel.level2Midtone,
                                hex: sampledColor.tones.baseHex,
                              },
                              {
                                label: t.colorPanel.level2Shadow,
                                hex: sampledColor.tones.shadowHex,
                              },
                            ] as const
                          ).map((tone) => (
                            <div
                              key={tone.label}
                              className="rounded-xl border-2 border-[#1E293B] bg-white p-2 flex flex-col items-center gap-1.5"
                            >
                              <div
                                className="w-full h-10 rounded-lg border border-[#1E293B]"
                                style={{ backgroundColor: tone.hex }}
                              />
                              <span className="text-xs font-extrabold text-center">
                                {tone.label}
                              </span>
                              <span className="text-[11px] font-mono text-[#475569]">
                                {tone.hex}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Level 3: Studio — HEX + Dynamic 100% Pigment Bar + Legend */}
                    {level === 3 && (
                      <div className="rounded-xl border-2 border-[#1E293B] bg-[#FFFDF7] p-4 flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className="w-10 h-10 rounded-xl border-2 border-[#1E293B] shrink-0"
                              style={{ backgroundColor: sampledColor.hex }}
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-black truncate">
                                {t.colors[sampledColor.colorKey]}
                              </p>
                              <p className="text-xs font-mono text-[#475569]">
                                {t.colorPanel.hexLabel}: {sampledColor.hex} ·{" "}
                                {t.colorPanel.deltaELabel}:{" "}
                                {sampledColor.deltaE}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div>
                          <p className="text-xs font-extrabold">
                            {t.colorPanel.level3Title}
                          </p>
                          <p className="text-[11px] text-[#475569] mb-2">
                            {t.colorPanel.level3Subtitle}
                          </p>

                          {/* Dynamic 100% stacked pigment bar */}
                          <div className="w-full h-6 rounded-xl border-2 border-[#1E293B] overflow-hidden flex bg-white">
                            {sampledColor.pigments.map((pigment) => (
                              <div
                                key={pigment.key}
                                style={{
                                  width: `${pigment.percent}%`,
                                  backgroundColor: pigment.swatchHex,
                                }}
                                title={`${t.pigments[pigment.key]}: ${pigment.percent}%`}
                                className="h-full transition-all duration-150 border-r last:border-r-0 border-[#1E293B]/30"
                              />
                            ))}
                          </div>

                          {/* Dynamic pigment legend */}
                          <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                            {sampledColor.pigments.map((pigment) => (
                              <div
                                key={pigment.key}
                                className="flex items-center justify-between gap-2 bg-white border border-[#1E293B] rounded-lg px-2 py-1 text-xs"
                              >
                                <span className="flex items-center gap-1.5 font-bold truncate">
                                  <span
                                    className="w-3 h-3 rounded-full border border-[#1E293B] shrink-0"
                                    style={{
                                      backgroundColor: pigment.swatchHex,
                                    }}
                                  />
                                  <span className="truncate">
                                    {t.pigments[pigment.key]}
                                  </span>
                                </span>
                                <span className="font-mono font-black shrink-0">
                                  {pigment.percent}%
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}

                <div className="rounded-xl border-2 border-[#1E293B] bg-[#FEF3C7] p-3">
                  <p className="text-xs font-extrabold">
                    {t.levels[level].steamTitle}
                  </p>
                  <p className="text-xs text-[#334155] mt-1">
                    {t.levels[level].steamChallenge}
                  </p>
                </div>

                <div className="flex flex-wrap justify-center gap-2">
                  {level === 1 && (
                    <button
                      type="button"
                      onClick={() => setVoiceEnabled((v) => !v)}
                      className={`wagzak-btn flex-1 min-w-[130px] px-3 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                        voiceEnabled ? "bg-[#34D399]" : "bg-[#E2E8F0]"
                      }`}
                    >
                      {voiceEnabled ? t.actions.voiceOn : t.actions.voiceOff}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setView("print")}
                    className={`wagzak-btn bg-[#F59E0B] px-5 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                      level === 1
                        ? "flex-1 min-w-[130px]"
                        : "w-full max-w-[220px]"
                    }`}
                  >
                    {t.actions.printSheet}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* VIEW 4: VISTA PREVIA DE IMPRESIÓN */}
        {view === "print" && (
          <PrintSheet
            paperSize={paperSize}
            onPaperSizeChange={setPaperSize}
            level={level}
            sketchSrc={displaySketch}
            altText={sourceName}
            sampledPalette={sampledPalette}
            t={t}
          />
        )}
      </main>

      {/* Live Camera Modal */}
      {isCameraOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.capture.cameraModalTitle}
          className="no-print fixed inset-0 z-50 bg-[#0F172A]/70 flex items-center justify-center p-4"
        >
          <div className="wagzak-card w-full max-w-lg rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-black">
                📷 {t.capture.cameraModalTitle}
              </h3>
              <button
                type="button"
                onClick={closeCameraModal}
                className="wagzak-btn bg-white px-3 py-1 rounded-lg text-xs font-extrabold cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="w-full aspect-video rounded-xl border-2 border-[#1E293B] bg-[#0F172A] overflow-hidden flex items-center justify-center">
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={closeCameraModal}
                className="wagzak-btn bg-white text-[#1E293B] font-extrabold px-4 py-2.5 rounded-xl text-sm cursor-pointer"
              >
                {t.actions.cancelCamera}
              </button>
              <button
                type="button"
                onClick={handleCaptureFrame}
                className="wagzak-btn bg-[#34D399] text-[#1E293B] font-extrabold px-5 py-2.5 rounded-xl text-sm cursor-pointer"
              >
                📸 {t.actions.captureFrame}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
