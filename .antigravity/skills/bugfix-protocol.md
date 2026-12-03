# SKILL: PROTOCOLO AUTOMÁTICO DE BUGFIX Y MEJORAS (`bugfix-protocol`)
Responsabilidad: Ejecutar de principio a fin el ciclo de diagnóstico, corrección quirúrgica, verificación QA, bitácora y sincronización Git cada vez que el usuario reporte un error, ajuste visual o mejora, sin esperar instrucciones adicionales.

## Pipeline Obligatorio

1. **Contexto obligatorio:**
   - Leer `STATE.md`, `SECURITY.md` y los archivos involucrados en el error antes de editar nada.

2. **Diagnóstico y Corrección Quirúrgica:**
   - Identificar y resolver la causa raíz del problema reportado.
   - Respetar la estética WAGZAK (`#FFFDF7`, tarjetas con borde `2px solid #1E293B`, botones 3D táctiles, lienzo `#FFFFFF`, mascotas SVG bloqueadas en `src/components/Mascots.tsx`).
   - Mantener la internacionalización estricto-tipada en `src/lib/i18n.ts` (`es`/`en`/`ko`) sin texto visible hardcodeado.
   - Cumplir estrictamente las políticas de seguridad Zero-Leak en `SECURITY.md`.

3. **QA Gate Automático:**
   - Ejecutar `npm run build` (en Windows usar `npm.cmd run build` si hay restricciones de PowerShell; si Turbopack presenta bloqueo de loopback IPC, verificar con `npx next build --webpack` + `npx tsc --noEmit` + `npm run lint`) y confirmar que compile con `0` errores.

4. **Bitácora y Sincronización:**
   - Registrar el bug/ajuste, causa raíz y solución en `CHANGELOG_QA.md`.
   - Ejecutar:
     `git add . && git commit -m "fix: <resumen_corto>" && git push origin main`
     (En PowerShell 5.1 usar `;` con comprobación `$?`: `git add .; if ($?) { git commit -m "fix: <resumen_corto>" }; if ($?) { git push origin main }`).

5. **Reporte Breve:**
   - Al terminar, responder únicamente con:
     - Archivo(s) modificado(s)
     - Cómo se resolvió
     - Hash del commit
