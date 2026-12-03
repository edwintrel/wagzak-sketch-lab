# SECURITY.md — Política Zero-Leak y Blindaje Serverless (WAGZAK Sketch-Lab)

## 1. Zero Client Exposure
- `GEMINI_API_KEY` solo puede leerse en el servidor (`process.env.GEMINI_API_KEY` en Route Handlers).
- Prohibido usar prefijo `NEXT_PUBLIC_` para claves o secretos.
- Prohibido almacenar secretos reales fuera de `.env.local` (ignorado por Git vía `.env*` en `.gitignore`).
- Si `GEMINI_API_KEY` no existe o falla la cuota, `POST /api/generate-sketch` debe responder HTTP 200 con `{ fallback: true }` para activar el motor local XDoG sin exponer errores internos ni romper la UX.

## 2. Validación Estricta en `src/app/api/generate-sketch/route.ts`
- **Origin / Referer:** Validar que la petición provenga del dominio desplegado o `localhost`.
- **Magic Bytes y Tamaño:** Validar cabecera binaria (`JPEG`, `PNG`, `WEBP`) y tamaño máximo de `2 MB`.
- **Prompts Internos:** Ignorar cualquier prompt o texto enviado por el cliente; usar exclusivamente un diccionario interno indexado por `level` (`1`, `2`, `3`).
- **Rate Limiting:** Máximo 5 solicitudes por hora por IP y tope global de 25 solicitudes por día.

## 3. Auditoría Automática (QA Gate)
- Antes de cada commit, escanear `src/` buscando patrones prohibidos (`NEXT_PUBLIC_.*KEY`, `AIza`, `sk-`).
