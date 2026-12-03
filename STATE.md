# STATE.md — Estado Vivo del Proyecto (WAGZAK Sketch-Lab)

## Backlog de Tareas Atómicas
- [x] **T1:** Inicialización de Next.js (App Router + TypeScript + Tailwind CSS), conservación de `.antigravity/`, `docs/`, `public/samples/`, creación de `.env.example`, `.gitignore` (`.env*` bloqueado), `SECURITY.md`, `STATE.md` y `CHANGELOG_QA.md`.
- [x] **T2:** Internacionalización estricto-tipada (`src/lib/i18n.ts` con `es`, `en`, `ko`) y mascotas SVG bloqueadas (`src/components/Mascots.tsx`).
- [ ] **T3:** Motor híbrido de visión y color (`src/lib/visionEngine.ts`): normalización `1024x1024`, registro espacial por Bounding Box (`alignSketchToSource`), XDoG local y clasificador CIE Lab + mediana `5x5`.
- [ ] **T4:** Endpoint serverless blindado (`src/app/api/generate-sketch/route.ts`) bajo `SECURITY.md` y skill `api-security`.
- [ ] **T5:** Interfaz principal WAGZAK (`#FFFDF7`, tarjetas `2px solid #1E293B`, botones 3D, responsividad Móvil Bottom Sheet + Desktop 2 columnas).
- [ ] **T6:** Lupa Mágica táctil (`45px` sobre el cursor), síntesis de voz (`window.speechSynthesis`) en Nivel 1, paleta de 3 tonos (Nivel 2) y barras dinámicas de pigmentos (Nivel 3).
- [ ] **T7:** Impresión física calibrada a 1 hoja exacta (Carta / A4) con `<style id="dynamic-page-style">` y `.print-sheet`.
- [ ] **T8:** Integración end-to-end, pruebas de regresión sobre `public/samples/` y QA Gate final.
