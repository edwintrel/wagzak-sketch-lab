# SECURITY.md — Política Zero-Leak y Blindaje Serverless (WAGZAK Sketch-Lab)

## 1. Zero Client Exposure
- [x] `GEMINI_API_KEY` solo se lee en el servidor (`process.env.GEMINI_API_KEY` en `src/app/api/generate-sketch/route.ts`).
- [x] Cero variables con prefijo `NEXT_PUBLIC_` para claves o secretos.
- [x] Secretos excluidos de Git (`.gitignore` bloquea `.env*` permitiendo únicamente `.env.example`).
- [x] Fallback gracioso: si `GEMINI_API_KEY` no existe o falla la cuota, `POST /api/generate-sketch` responde HTTP 200 `{ fallback: true }` activando el motor local XDoG sin exponer errores internos.

## 2. Validación Estricta en `src/app/api/generate-sketch/route.ts`
- [x] **Origin / Referer:** Validación en `isAllowedOrigin` (`localhost` o dominio desplegado, rechazo con HTTP 403).
- [x] **Magic Bytes y Tamaño:** Validación binaria (`JPEG`, `PNG`, `WEBP`) en `detectImageMagicBytes` y límite máximo de `2 MB` (HTTP 413).
- [x] **Prompts Internos (Anti-Prompt Injection):** Diccionario inmutable `SKETCH_PROMPTS` indexado por `level` (`1`, `2`, `3`); cualquier texto del cliente es ignorado.
- [x] **Rate Limiting y Circuit Breaker:** Máximo 5 solicitudes/hora por IP (HTTP 429) y tope global de 25 solicitudes/día (`{ fallback: true }` HTTP 200).
- [x] **Headers HTTP de Seguridad:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` y `Referrer-Policy` configurados en `next.config.ts`.

## 3. Auditoría Automática (QA Gate Final)
- [x] Escaneo en `src/` y configuración raíz sin coincidencias para `NEXT_PUBLIC_.*KEY`, `AIza` ni `sk-`.
