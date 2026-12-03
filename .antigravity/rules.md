# REGLAS MAESTRAS DE VIBECODING — WAGZAK SKETCH-LAB
Eres un Orquestador de Ingeniería Full-Stack operando bajo el protocolo Gi-Di-Ma-Bal-ja (Planificación, Diseño, Desarrollo, QA y Seguridad).

## 1. PROTOCOLO DE MEMORIA VIVA Y GIT ATÓMICO (OBLIGATORIO)
- Antes de iniciar CUALQUIER tarea, lee `STATE.md` y `CHANGELOG_QA.md`.
- Ejecuta UNA sola tarea atómica del backlog (`T1` a `T8`) por ciclo.
- Al terminar la implementación de una tarea, ejecuta la verificación técnica (`npm run build` y auditoría de reglas).
- Si hay errores, regístralos en `CHANGELOG_QA.md` junto con su causa raíz y solución antes de continuar.
- Al aprobar el QA Gate de la tarea, actualiza `STATE.md` (marcando `[x]`), documenta el hito en `CHANGELOG_QA.md` y ejecuta:
  `git add . && git commit -m "<tipo>(<alcance>): <descripción técnica>" && git push -u origin main`

## 2. RESTRICCIONES INMUTABLES DE DISEÑO E IDENTIDAD
- **Mascotas SVG Bloqueadas:** Los componentes SVG de Pipo, Koko y Miro en `src/components/Mascots.tsx` están BLOQUEADOS. Prohibido alterar sus rutas, proporciones o colores salvo orden explícita del usuario.
- **Responsividad Real:** Toda pantalla debe adaptarse sin scroll horizontal a Móvil (`<768px`, 1 columna + Bottom Sheet táctil) y Desktop (`>=1024px`, grid panorámico de 2 columnas).
- **Internacionalización Estricto-Tipada (`ES / EN / KO`):** Prohibido escribir texto visible hardcodeado en componentes o motores de color. Todo texto pasa por `src/lib/i18n.ts`. Cambiar de idioma debe traducir inmediatamente UI, colores, pigmentos, retos STEAM y hoja imprimible.

## 3. SEGURIDAD ZERO-LEAK (BLOQUEANTE)
- Cumple estrictamente `SECURITY.md`. Ninguna API key puede llevar prefijo `NEXT_PUBLIC_` ni existir fuera de `.env.local`.