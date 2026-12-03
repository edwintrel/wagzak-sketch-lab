# STATE.md — Estado Vivo del Proyecto (WAGZAK Sketch-Lab)

## Backlog de Tareas Atómicas
- [x] **T1:** Inicialización de Next.js (App Router + TypeScript + Tailwind CSS), conservación de `.antigravity/`, `docs/`, `public/samples/`, creación de `.env.example`, `.gitignore` (`.env*` bloqueado), `SECURITY.md`, `STATE.md` y `CHANGELOG_QA.md`.
- [x] **T2:** Internacionalización estricto-tipada (`src/lib/i18n.ts` con `es`, `en`, `ko`) y mascotas SVG bloqueadas (`src/components/Mascots.tsx`).
- [x] **T3:** Layout responsivo multidispositivo (`SketchLabShell.tsx`): 4 vistas navegables, banner Concept Demo, selector reactivo `ES/EN/KO`, carga universal + drag/drop + muestras (`/samples/`), móvil 1 columna + desktop 2 columnas.
- [x] **T4:** Motor híbrido de visión y registro espacial 1:1 (`src/lib/imageUtils.ts`): `prepareSquareSource` (`1024x1024`), `alignSketchToSource` por Bounding Box (`RGB < 240`), soporte 3 niveles + caché en sesión (`Map<string, string>`) y respaldo local XDoG/Sobel.
- [x] **T5:** Endpoint serverless blindado (`src/lib/security.ts`, `src/app/api/generate-sketch/route.ts`, headers en `next.config.ts`) bajo `SECURITY.md` y skill `api-security`, conectado al frontend con muestras a costo $0 y respaldo XDoG.
- [x] **T6:** Lupa Mágica táctil (`src/components/MagicLoupe.tsx`, `45px` sobre el cursor), motor perceptual CIE Lab + mediana `5x5` (`src/lib/colorMath.ts`), síntesis de voz (`window.speechSynthesis`) en Nivel 1, paleta de 3 tonos (Nivel 2) y barras dinámicas de pigmentos al 100% (Nivel 3).
- [x] **T7:** Impresión física calibrada a 1 hoja exacta (Carta / A4) con `<style id="dynamic-page-style">` (`src/components/PrintSheet.tsx`) y reglas `@media print` para `.print-sheet` (`src/app/globals.css`).
- [x] **T8:** QA Gate final, auditoría de secretos (`SECURITY.md`), paridad `i18n.ts` (`es`/`en`/`ko`), `README.md` bilingüe para Circus Company y release en `origin/main`.
