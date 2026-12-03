# WAGZAK Sketch-Lab — Concept Demo for Circus Company

**WAGZAK Sketch-Lab** is an interactive **STEAM Drawing & Color Lab** (Next.js App Router + TypeScript + Tailwind CSS) designed as a bilingual/trilingual (`ES / EN / KO`) Concept Demo for **Circus Company**. It turns any photograph or curated sample into a 1:1 spatially aligned coloring and pigment-mixing studio, complete with a tactile Magic Loupe, native speech synthesis, and calibrated single-page physical printing.

---

## Arquitectura Híbrida / Hybrid Architecture

1. **Normalización y Registro Espacial 1:1 (`src/lib/imageUtils.ts`)**
   - `prepareSquareSource`: Normalizes any uploaded photo into a `1024×1024 px` pure white (`#FFFFFF`) square canvas without cropping or distorting the subject.
   - `alignSketchToSource`: Computes the non-white subject Bounding Box (`RGB < 240`) on both the original photo and generated sketch, applying proportional affine scaling/translation so every stroke aligns 1:1 over the real pixel.
   - Session cache (`Map<string, string>`) indexed by `imageHash + level`, plus a local **XDoG + Smoothed Sobel** fallback engine differentiated by level.

2. **Proxy Serverless Blindado (`src/app/api/generate-sketch/route.ts` & `src/lib/security.ts`)**
   - `GEMINI_API_KEY` is read exclusively on the server (`process.env.GEMINI_API_KEY`).
   - Strict `Origin` / `Referer` validation (HTTP 403), binary magic bytes check (`JPEG`, `PNG`, `WEBP`), `2 MB` payload limit (HTTP 413), immutable server-side prompt dictionary (anti-prompt injection), per-IP rate limiting (`5 req/h` -> HTTP 429), and global daily circuit breaker (`25 req/day` -> graceful HTTP 200 `{ fallback: true }` activating local XDoG).
   - Security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`) configured in `next.config.ts`.

3. **Motor Perceptual CIE Lab 5×5 y Lupa Mágica (`src/lib/colorMath.ts` & `src/components/MagicLoupe.tsx`)**
   - `sampleMedian5x5`: Per-channel median filtering over a `5×5` neighborhood on `#source-canvas`.
   - Achromatic classification via HSL (`Carbon Black`, `Cloud White`, `Stone Gray`) and chromatic classification via Euclidean $\Delta E_{76}$ in **CIE Lab (D65)** against 15 calibrated colors.
   - Tactile circular Magic Loupe positioned `45px` above the finger/cursor revealing a zoomed view of the aligned source photo.

4. **Impresión Física Calibrada a 1 Hoja (`src/components/PrintSheet.tsx` & `src/app/globals.css`)**
   - Dynamic `<style id="dynamic-page-style">` injection for **Letter (`Carta`)** and **A4** portrait (`margin: 10mm`).
   - `@media print` rules hide all web UI and lock `.print-sheet` to `height: calc(100vh - 2mm); overflow: hidden;` for guaranteed single-page output.

---

## Niveles Educativos / Educational Levels

| Nivel / Level | Mascota / Mascot | Enfoque Pedagógico / Focus |
| :--- | :--- | :--- |
| **Nivel 1 · Explorador** *(Explorer / 탐험가)* | **Pipo** | Contornos gruesos, zonas amplias cerradas y pronunciación de color en `pointerup` vía `window.speechSynthesis` (`es-MX`, `en-US`, `ko-KR`). |
| **Nivel 2 · Aprendiz** *(Apprentice / 견습생)* | **Koko** | Pliegues anatómicos, separación de luces/sombras y rampa tonal de 3 valores (*Luz, Tono Medio, Sombra*) + reto STEAM. |
| **Nivel 3 · Taller** *(Studio / 공방)* | **Miro** | Line-art fino artístico, código HEX, distancia $\Delta E_{76}$ y barra dinámica al 100% con receta de pigmentos (`CMYK+B`). |

---

## Despliegue en Vercel / Vercel Deployment

1. **Import Repository:** Connect `edwintrel/wagzak-sketch-lab` in Vercel.
2. **Environment Variables:** Add `GEMINI_API_KEY` in *Project Settings → Environment Variables* (optional: if omitted, the app automatically operates at `$0` cost using the local XDoG engine and `/samples/`).
3. **Build Command:** `npm run build` (Next.js App Router).
4. **Local Development:**
   ```bash
   cp .env.example .env.local
   npm install
   npm run dev
   ```
