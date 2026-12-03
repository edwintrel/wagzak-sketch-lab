"use client";

import React, { useEffect } from "react";
import { ColorAnalysisResult } from "@/lib/colorMath";
import { PaperSize, SketchLevel, TranslationDict } from "@/lib/i18n";
import { KokoMascot, MiroMascot, PipoMascot } from "@/components/Mascots";

interface PrintSheetProps {
  paperSize: PaperSize;
  onPaperSizeChange: (size: PaperSize) => void;
  level: SketchLevel;
  sketchSrc: string;
  altText: string;
  sampledPalette: ColorAnalysisResult[];
  t: TranslationDict;
}

export default function PrintSheet({
  paperSize,
  onPaperSizeChange,
  level,
  sketchSrc,
  altText,
  sampledPalette,
  t,
}: PrintSheetProps) {
  // Dynamically inject <style id="dynamic-page-style"> for Letter or A4 portrait
  useEffect(() => {
    const styleId = "dynamic-page-style";
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }

    const pageSizeRule = paperSize === "letter" ? "letter portrait" : "A4 portrait";
    styleEl.textContent = `@page { size: ${pageSizeRule}; margin: 10mm; }`;
  }, [paperSize]);

  const renderMascot = () => {
    if (level === 1) return <PipoMascot size={44} />;
    if (level === 2) return <KokoMascot size={44} />;
    return <MiroMascot size={44} />;
  };

  return (
    <section className="flex flex-col gap-5">
      {/* Toolbar (hidden during print) */}
      <div className="no-print wagzak-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-extrabold">
            {t.print.paperSizeLabel}:
          </span>
          {(["letter", "a4"] as PaperSize[]).map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => onPaperSizeChange(size)}
              className={`wagzak-btn px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                paperSize === size ? "bg-[#38BDF8]" : "bg-white"
              }`}
            >
              {size === "letter" ? t.print.paperLetter : t.print.paperA4}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="wagzak-btn bg-[#34D399] px-5 py-2 rounded-xl text-sm font-extrabold cursor-pointer"
        >
          {t.actions.printSheet}
        </button>
      </div>

      {/* Calibrated 1-Page Printable Sheet */}
      <div className="print-sheet wagzak-card rounded-2xl p-5 sm:p-6 bg-white flex flex-col justify-between gap-3 max-w-3xl mx-auto w-full">
        {/* Sheet Header */}
        <div className="flex flex-col gap-2 border-b-2 border-[#1E293B] pb-3 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-black leading-tight">
                {t.print.sheetHeader}
              </h2>
              <p className="text-xs font-semibold text-[#475569]">
                {t.print.brandDemoBy} · {t.print.levelLabel}{" "}
                {t.levels[level].badge} ({t.levels[level].name})
              </p>
            </div>
            <div className="shrink-0">{renderMascot()}</div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-1 text-xs font-bold">
            <div className="flex items-end gap-2">
              <span className="shrink-0">{t.print.artistLabel}</span>
              <span className="flex-1 border-b border-[#1E293B] h-4" />
            </div>
            <div className="flex items-end gap-2">
              <span className="shrink-0">{t.print.dateLabel}</span>
              <span className="flex-1 border-b border-[#1E293B] h-4" />
            </div>
          </div>
        </div>

        {/* Central High-Contrast Sketch Canvas */}
        <div className="flex-1 min-h-0 w-full bg-white border-2 border-[#1E293B] rounded-xl flex items-center justify-center overflow-hidden p-2">
          <img
            src={sketchSrc}
            alt={altText}
            className="max-h-full max-w-full w-full h-full object-contain"
          />
        </div>

        {/* Footer: Sampled Palette + STEAM Challenge */}
        <div className="flex flex-col gap-2 shrink-0">
          <div className="rounded-xl border-2 border-[#1E293B] bg-[#FFFDF7] p-2.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#475569] mb-1.5">
              {t.print.paletteTitle}
            </p>
            {sampledPalette.length === 0 ? (
              <p className="text-xs text-[#475569]">{t.print.paletteEmpty}</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {sampledPalette.map((item) => (
                  <div
                    key={item.colorKey}
                    className="flex items-center gap-1.5 bg-white border border-[#1E293B] rounded-lg px-2 py-1 text-[11px]"
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-[#1E293B] shrink-0"
                      style={{ backgroundColor: item.hex }}
                    />
                    <span className="font-bold">
                      {t.colors[item.colorKey]}
                    </span>
                    <span className="font-mono text-[#475569]">{item.hex}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border-2 border-[#1E293B] bg-[#FEF3C7] p-2.5">
            <p className="text-xs font-extrabold">{t.print.steamBoxTitle}</p>
            <p className="text-xs text-[#334155] mt-0.5">
              {t.levels[level].steamChallenge}
            </p>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#475569] border-t border-[#CBD5E1] pt-1.5">
            <span>{t.print.footerNote}</span>
            <span className="font-mono font-bold">
              {paperSize.toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
