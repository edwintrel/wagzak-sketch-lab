# SKILL: QA GATE Y AUDITORÍA AUTOMÁTICA (`qa-verifier`)
Responsabilidad: Verificar compilación, seguridad, i18n y registro en bitácoras antes de cada commit.

## Checklist Bloqueante antes de `git commit`
1. Ejecutar `npm run build` y confirmar 0 errores de TypeScript o ESLint.
2. Escanear `src/` buscando patrones prohibidos (`NEXT_PUBLIC_.*KEY`, `AIza`, `sk-`) para garantizar cero fugas.
3. Verificar que `src/lib/i18n.ts` tenga exactamente las mismas llaves en `es`, `en` y `ko`.
4. Registrar en `CHANGELOG_QA.md` la fecha, tarea completada, pruebas realizadas y cualquier error resuelto.