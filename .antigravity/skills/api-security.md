# SKILL: BLINDAJE SERVERLESS Y PROTECCIÓN DE CUOTA (`api-security`)
Responsabilidad: Implementar todos los controles de `SECURITY.md` en `src/app/api/generate-sketch/route.ts`.

## Reglas Técnicas
1. **Zero Client Exposure:** Leer `process.env.GEMINI_API_KEY` exclusivamente en el servidor. Si no existe o falla la cuota, devolver `{ fallback: true }` con HTTP 200 controlado para que el cliente active el motor local XDoG sin romper la UX.
2. **Validación Estricta:**
   - Verificar cabecera `Origin` / `Referer` permitida (dominio desplegado o `localhost`).
   - Validar magic bytes (`JPEG`, `PNG`, `WEBP`) y tamaño máximo `2 MB`.
   - Ignorar cualquier texto del cliente; usar diccionario interno de prompts por `level` (`1`, `2`, `3`).
   - Aplicar Rate Limit en memoria/KV (máx. 5 req/hora por IP y tope global de 25 req/día).