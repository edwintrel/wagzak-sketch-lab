# CHANGELOG_QA.md — Bitácora de QA y Decisiones Técnicas (WAGZAK Sketch-Lab)

## [T1] — 2026-12-02 — Inicialización de Next.js, Seguridad y Bitácoras
- **Estado:** Aprobado (QA Gate OK).
- **Acciones realizadas:**
  - Inicializado Next.js 16.5.0 (App Router, TypeScript, Tailwind CSS v4, ESLint) conservando intactos `.antigravity/`, `docs/` y `public/samples/` (`dog_in.jpg`, `dog_lvl1.png`).
  - Creado `.env.example` con `GEMINI_API_KEY=` y configurado `.gitignore` para bloquear `.env*` permitiendo `!.env.example`.
  - Creados `SECURITY.md`, `STATE.md` y `CHANGELOG_QA.md`.
- **Incidencias / Causa raíz / Solución:**
  - *Incidencia 1:* Node.js no estaba instalado en el entorno Windows. *Solución:* Instalación de `OpenJS.NodeJS.LTS` v26.14.0 vía `winget`.
  - *Incidencia 2:* `npm ci` directo sobre la unidad virtual de Google Drive (`G:\`) arrojó errores `TAR_ENTRY_ERROR` por escrituras concurrentes. *Solución:* Caché de dependencias en directorio NTFS local (`%LOCALAPPDATA%\wagzak-deps`) sincronizando únicamente código fuente y configuración para ejecutar `npm run build` y `npm run lint` sin saturar Google Drive.
- **Pruebas realizadas:**
  - `npm run build` (Next.js 16.5.0 Turbopack + TypeScript): 0 errores.
  - `npm run lint` (ESLint): 0 errores.
  - Auditoría de patrones prohibidos en `src/` (`NEXT_PUBLIC_.*KEY`, `AIza`, `sk-`): 0 coincidencias.

## [T2] — 2026-12-02 — Internacionalización ES/EN/KO y Mascotas SVG Bloqueadas
- **Estado:** Aprobado (QA Gate OK).
- **Acciones realizadas:**
  - Creado [src/lib/i18n.ts](file:///src/lib/i18n.ts) con tipado estricto (`TranslationDict`) y paridad completa de llaves entre `es`, `en` y `ko` (UI, niveles 1-3, 18 colores calibrados, 5 pigmentos CMYK+B, retos STEAM, hoja imprimible y errores).
  - Creado [src/components/Mascots.tsx](file:///src/components/Mascots.tsx) con los componentes SVG bloqueados `PipoMascot`, `KokoMascot` y `MiroMascot`.
- **Pruebas realizadas:**
  - `npm run build` (Next.js 16.5.0 Turbopack + TypeScript): 0 errores (paridad de llaves verificada por `Record<Locale, TranslationDict>`).
  - `npm run lint` (ESLint): 0 errores.
  - Auditoría de patrones prohibidos en `src/` (`NEXT_PUBLIC_.*KEY`, `AIza`, `sk-`): 0 coincidencias.
