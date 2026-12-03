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

## [T3] — 2026-12-02 — Layout Responsivo Multidispositivo y 4 Vistas Navegables
- **Estado:** Aprobado (QA Gate OK).
- **Acciones realizadas:**
  - Actualizado [src/lib/i18n.ts](file:///src/lib/i18n.ts) con llaves para banner `CONCEPT DEMO`, navegación de 4 vistas, zona drag-and-drop y muestras `dog`, `apple` y `boat`.
  - Agregadas muestras vectoriales [public/samples/apple_in.svg](file:///public/samples/apple_in.svg) y [public/samples/boat_in.svg](file:///public/samples/boat_in.svg) junto a `dog_in.jpg`.
  - Creado [src/components/SketchLabShell.tsx](file:///src/components/SketchLabShell.tsx) e integrado en [src/app/page.tsx](file:///src/app/page.tsx) con estética WAGZAK (`#FFFDF7`, tarjetas `2px solid #1E293B`, botones 3D táctiles), 4 vistas (`Captura`, `Nivel`, `Estudio`, `Imprimir`), carga universal `<input type="file" accept="image/*">`, drag-and-drop, responsividad móvil (lienzo sticky arriba + panel inferior colapsable) y escritorio (`>=1024px` 2 columnas sin desborde horizontal).
- **Pruebas realizadas:**
  - `npm run build` (Next.js 16.5.0 Turbopack + TypeScript): 0 errores.
  - `npm run lint` (ESLint): 0 errores (4 avisos informativos `@next/next/no-img-element` para vistas previas dinámicas).
  - Auditoría de patrones prohibidos en `src/`: 0 coincidencias.

## [T4] — 2026-12-02 — Motor Híbrido de Visión y Registro Espacial 1:1 (`src/lib/imageUtils.ts`)
- **Estado:** Aprobado (QA Gate OK).
- **Acciones realizadas:**
  - Creado [src/lib/imageUtils.ts](file:///src/lib/imageUtils.ts) con:
    - `prepareSquareSource`: normalización proporcional a lienzo cuadrado `1024×1024 px` sobre fondo `#FFFFFF` sin recortar ni deformar.
    - `computeSubjectBoundingBox` y `alignSketchToSource`: registro espacial determinista 1:1 mediante bounding box de píxeles no blancos (`RGB < 240`).
    - `resolveSampleSketchUrl`: prioridad `/samples/<key>_lvl<N>.png` con fallback a `_lvl1.png`.
    - Caché en sesión (`Map<string, string>`) indexado por `hashImagen + nivel` (`computeImageHash`, `getCachedSketch`, `setCachedSketch`).
    - `generateLocalXdogSketch`: motor local XDoG + Sobel suavizado con diferenciación de grosor/detalle para Niveles 1, 2 y 3.
- **Incidencias / Causa raíz / Solución:**
  - *Incidencia:* Error `TS2322` (`Uint8ClampedArray<ArrayBufferLike>` no asignable a `Uint8ClampedArray<ArrayBuffer>`) en TypeScript 5.7+. *Solución:* Tipado explícito `let rawEdges: Uint8ClampedArray` en `generateLocalXdogSketch`.
- **Pruebas realizadas:**
  - `npm run build` (Next.js 16.5.0 Turbopack + TypeScript): 0 errores.
  - `npm run lint` (ESLint): 0 errores.
  - Auditoría de patrones prohibidos en `src/`: 0 coincidencias.

## [T5] — 2026-12-02 — Endpoint Serverless Blindado (`/api/generate-sketch`) y Headers HTTP
- **Estado:** Aprobado (QA Gate OK).
- **Acciones realizadas:**
  - Configurados headers `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` y `Referrer-Policy` en [next.config.ts](file:///next.config.ts).
  - Creado [src/lib/security.ts](file:///src/lib/security.ts) con validación de `Origin`/`Referer` (HTTP 403), magic bytes (`JPEG`, `PNG`, `WEBP`), tamaño máximo `2 MB` (HTTP 413), diccionario inmutable `SKETCH_PROMPTS` anti-prompt injection, rate limiting por IP (`5 req/h` -> HTTP 429) y circuit breaker global (`25 req/día` -> `{ fallback: true }` HTTP 200).
  - Creado [src/app/api/generate-sketch/route.ts](file:///src/app/api/generate-sketch/route.ts) leyendo `process.env.GEMINI_API_KEY` exclusivamente en el servidor con fallback gracioso `{ fallback: true }` HTTP 200.
  - Conectado [src/components/SketchLabShell.tsx](file:///src/components/SketchLabShell.tsx) para invocar `/api/generate-sketch` en fotos subidas por el usuario, manteniendo las muestras de `/samples/` a costo `$0` y activando `generateLocalXdogSketch` ante fallback.
- **Incidencias / Causa raíz / Solución:**
  - *Incidencia:* ESLint `react-hooks/set-state-in-effect` en `SketchLabShell.tsx` al invocar `buildSketchPipeline` síncronamente dentro de `useEffect`. *Solución:* Programación asíncrona mediante `Promise.resolve().then(...)` con bandera de cancelación `cancelled`.
- **Pruebas realizadas:**
  - `npm run build` (Next.js 16.5.0 Turbopack + TypeScript): 0 errores (ruta dinámica `/api/generate-sketch` compilada).
  - `npm run lint` (ESLint): 0 errores.
  - Auditoría de patrones prohibidos en `src/` (`NEXT_PUBLIC_.*KEY`, `AIza`, `sk-`): 0 coincidencias.

## [T6] — 2026-12-02 — Lupa Mágica Táctil, Voz Nativa y Motor CIE Lab 5×5
- **Estado:** Aprobado (QA Gate OK).
- **Acciones realizadas:**
  - Creado [src/lib/colorMath.ts](file:///src/lib/colorMath.ts) con muestreo por mediana `5×5` (`sampleMedian5x5`), conversión sRGB -> CIE Lab (D65), clasificación acromática por HSL (`carbon_black`, `cloud_white`, `stone_gray`), distancia euclidiana $\Delta E_{76}$ contra 15 colores calibrados, rampa de 3 tonos (`highlightHex`, `baseHex`, `shadowHex`) y receta porcentual de pigmentos CMYK+B sumando 100%.
  - Creado [src/components/MagicLoupe.tsx](file:///src/components/MagicLoupe.tsx) con lupa circular posicionada `45px` por encima del dedo/cursor revelando zoom de la fotografía original alineada sobre `#source-canvas`, y pronunciación automática en `pointerup` para Nivel 1 vía `window.speechSynthesis` (`es-MX`, `en-US`, `ko-KR`).
  - Integrados en [src/components/SketchLabShell.tsx](file:///src/components/SketchLabShell.tsx) los paneles reactivos de Nivel 1 (muestra grande + voz), Nivel 2 (trío de valor tonal + reto STEAM) y Nivel 3 (HEX, ΔE76, barra dinámica al 100% y leyenda de pigmentos traducida en `ES/EN/KO`).
- **Pruebas realizadas:**
  - `npm run build` (Next.js 16.5.0 Turbopack + TypeScript): 0 errores.
  - `npm run lint` (ESLint): 0 errores (4 avisos informativos `@next/next/no-img-element`).
  - Auditoría de patrones prohibidos en `src/`: 0 coincidencias.

## [T7] — 2026-12-02 — Hoja Imprimible Calibrada a 1 Página Exacta (Carta / A4)
- **Estado:** Aprobado (QA Gate OK).
- **Acciones realizadas:**
  - Creado [src/components/PrintSheet.tsx](file:///src/components/PrintSheet.tsx) con selector de formato (`Carta / Letter` y `A4`), inyección dinámica de `<style id="dynamic-page-style">` (`@page { size: letter|A4 portrait; margin: 10mm; }`), encabezado WAGZAK Sketch-Lab (`Concept Demo by Edwin Trejo`), nivel activo, campos traducidos (`Nombre`, `Fecha`), lienzo central en alto contraste y paleta muestreada + reto STEAM al pie.
  - Configuradas reglas `@media print` en [src/app/globals.css](file:///src/app/globals.css) ocultando la UI web (`.no-print`, `header`, `nav`) y forzando `.print-sheet` a `height: calc(100vh - 2mm); max-height: 100%; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between;`.
  - Integrado `PrintSheet` y acumulación de paleta muestreada (`sampledPalette`) en [src/components/SketchLabShell.tsx](file:///src/components/SketchLabShell.tsx).
- **Pruebas realizadas:**
  - `npm run build` (Next.js 16.5.0 Turbopack + TypeScript): 0 errores.
  - `npm run lint` (ESLint): 0 errores (4 avisos informativos `@next/next/no-img-element`).
  - Auditoría de patrones prohibidos en `src/`: 0 coincidencias.

## [T8] — 2026-12-02 — QA Gate Final, Auditoría de Secretos y Documentación de Producción
- **Estado:** Aprobado (Release Ready · QA Gate OK).
- **Acciones realizadas:**
  - Actualizado [SECURITY.md](file:///SECURITY.md) con todos los checkboxes de control verificados `[x]` (Zero Client Exposure, Origin/Referer, Magic Bytes, 2 MB limit, Anti-Prompt Injection, Rate Limit, Security Headers y escaneo Zero-Leak).
  - Actualizado [README.md](file:///README.md) bilingüe (Inglés/Español) para **Circus Company** documentando la arquitectura híbrida, los 3 niveles educativos y el despliegue en Vercel.
  - Cerrado backlog `T1`–`T8` en [STATE.md](file:///STATE.md).
- **Pruebas realizadas:**
  - `npm run build` (Next.js 16.5.0 Turbopack + TypeScript): 0 errores.
  - `npm run lint` (ESLint): 0 errores.
  - Paridad de llaves en `src/lib/i18n.ts`: `I18N_PARITY_OK` (**113 llaves** idénticas en `es`, `en` y `ko`).
  - Auditoría de secretos en `src/` y configuración raíz (`NEXT_PUBLIC_.*KEY`, `AIza`, `sk-`): **0 coincidencias** (`SECURITY_SCAN_OK`).
  - Verificación de `.gitignore`: bloquea `.env*` permitiendo `!.env.example`.

## [QA-FIX-01] — 2026-12-03 — Respaldo Automático de Voz TTS para Coreano (`ko`) y Sistemas sin Paquete Local
- **Estado:** Aprobado (QA Gate OK).
- **Bug detectado:** Cuando el idioma activo es Coreano (`ko`), `window.speechSynthesis` no reproduce audio en sistemas Windows/macOS que no tienen el paquete de voz `ko-KR` instalado localmente.
- **Causa raíz:** `speakColorName` invocaba `window.speechSynthesis.speak(utterance)` sin verificar previamente mediante `window.speechSynthesis.getVoices()` si el sistema disponía de una voz nativa para el idioma activo (`ko`, `es`, `en`).
- **Solución implementada:**
  - Creado endpoint proxy ligero [src/app/api/tts/route.ts](file:///src/app/api/tts/route.ts) (`GET /api/tts?text=...&lang=ko|es|en`) con validación de origen permitido (`isAllowedOrigin` según `SECURITY.md`), longitud `< 100` caracteres, idiomas permitidos (`ko`, `es`, `en`) y streaming `Content-Type: audio/mpeg` desde `https://translate.google.com/translate_tts`.
  - Creado módulo [src/lib/tts.ts](file:///src/lib/tts.ts) y re-exportado `speakColorName` en [src/components/MagicLoupe.tsx](file:///src/components/MagicLoupe.tsx): verifica `window.speechSynthesis.getVoices()` buscando una voz nativa coincidente con el idioma activo; si existe, usa síntesis nativa; si no existe, reproduce automáticamente `/api/tts?lang=<ko|es|en>&text=...` mediante `new Audio()`, evitando superposición de audio previo.
- **Pruebas realizadas:**
  - `npx tsc --noEmit`: 0 errores.
  - `npm run lint` (ESLint): 0 errores (4 avisos preexistentes `@next/next/no-img-element`).
  - `npx next build --webpack`: 0 errores, ruta dinámica `/api/tts` compilada (`npm run build` con Turbopack arrojó `connect EACCES 127.0.0.1:54049` en el entorno local al intentar conectar procesos worker por loopback TCP).

## [QA-FIX-02] — 2026-12-03 — Separación de Carga de Galería y Cámara en Vivo con Fallback
- **Estado:** Aprobado (QA Gate OK).
- **Bug / Mejora reportada:** Un único botón mezclaba la carga desde archivo/galería y la cámara, sin ofrecer visor en tiempo real ni fallback separado.
- **Causa raíz:** `SketchLabShell.tsx` utilizaba un solo `<input type="file" accept="image/*">` sin `getUserMedia` ni modal de cámara en vivo.
- **Solución implementada:**
  - Agregadas llaves traducidas (`es`, `en`, `ko`) en [src/lib/i18n.ts](file:///src/lib/i18n.ts): `actions.uploadPhoto`, `actions.takePhoto`, `actions.captureFrame`, `actions.cancelCamera` y `capture.cameraModalTitle`.
  - Separados los controles en [src/components/SketchLabShell.tsx](file:///src/components/SketchLabShell.tsx) en dos botones táctiles: **Subir Foto / Galería** (`<input type="file" accept="image/*">`) y **Tomar Foto** (abre modal de cámara en vivo vía `navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })`, dibuja el frame capturado en `<canvas>` y lo envía al flujo de normalización, con fallback automático a `<input type="file" accept="image/*" capture="environment">` si `getUserMedia` es bloqueado o no está disponible).
- **Pruebas realizadas:**
  - `npx tsc --noEmit`: 0 errores.
  - `npm.cmd run lint`: 0 errores (4 avisos preexistentes `@next/next/no-img-element`).
  - `npx next build --webpack`: 0 errores.

## [QA-FIX-03] — 2026-12-03 — Banner Localizado, Botón de Imprimir Centrado en Niveles 2-3 y Compresión Automática de Fotos Pesadas
- **Estado:** Aprobado (QA Gate OK).
- **Bugs / Mejoras reportadas:**
  1. Actualizar el banner superior a `CONCEPT DEMO By Edwin Trejo` adaptado a cada idioma (`es`/`en`/`ko`).
  2. Ocultar el botón de voz activa en Niveles 2 y 3 dentro del Estudio y dejar centrado el botón de imprimir.
  3. Evitar el error de archivo pesado al tomar o subir fotos de alta resolución desde celular.
- **Causa raíz:** `handleFile` rechazaba archivos mayores a `2 MB` sin redimensionar/comprimir en cliente antes de procesarlos; el botón de voz se renderizaba en todos los niveles y `demoBanner` mantenía la descripción técnica anterior.
- **Solución implementada:**
  - Actualizado `app.demoBanner` en [src/lib/i18n.ts](file:///src/lib/i18n.ts) para `es` (`CONCEPT DEMO · Por Edwin Trejo`), `en` (`CONCEPT DEMO · By Edwin Trejo`) y `ko` (`CONCEPT DEMO · 제작 Edwin Trejo`).
  - Condicionado el botón de voz en [src/components/SketchLabShell.tsx](file:///src/components/SketchLabShell.tsx) exclusivamente a `level === 1`, centrando el botón de impresión en Niveles 2 y 3.
  - Implementado `compressImageFileToDataUrl` en [src/lib/imageUtils.ts](file:///src/lib/imageUtils.ts) (y límite `1024px` + JPEG `0.88` en `handleCaptureFrame`) para redimensionar y comprimir automáticamente cualquier foto de celular por debajo de `1.8 MB` antes de entrar al flujo de normalización y `/api/generate-sketch`.
- **Pruebas realizadas:**
  - `npx tsc --noEmit`: 0 errores.
  - `npm.cmd run lint`: 0 errores (4 avisos preexistentes `@next/next/no-img-element`).
  - `npx next build --webpack`: 0 errores.
