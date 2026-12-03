# SKILL: INTERFAZ WAGZAK, LUPA MÁGICA E IMPRESIÓN (`frontend-wagzak`)
Responsabilidad: Experiencia de usuario "Tecnología divertida y sabrosa", audio e impresión física.

## Reglas Técnicas
1. **Estética:** Fondo cálido `#FFFDF7`, tarjetas con borde `2px solid #1E293B` y sombra sólida inferior, botones táctiles 3D (`active:translate-y-1`). Lienzo de dibujo siempre sobre fondo blanco puro `#FFFFFF`.
2. **Lupa Mágica Táctil:** Al tocar o arrastrar sobre el bosquejo, mostrar lupa circular `45px` por encima del dedo/cursor revelando zoom de la foto original alineada. Al soltar (`pointerup`) en Nivel 1, pronunciar el nombre del color en el idioma activo (`es-MX`, `en-US`, `ko-KR`) usando `window.speechSynthesis`.
3. **Impresión Física Calibrada a 1 Hoja Exacta (Carta / A4):**
   - Inyectar dinámicamente `<style id="dynamic-page-style">` con `@page { size: letter portrait; margin: 10mm; }` o `@page { size: A4 portrait; margin: 10mm; }`.
   - En `@media print`, ocultar toda la UI excepto `.print-sheet`, forzando `height: calc(100vh - 2mm); max-height: 100%; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between;` para garantizar 1 sola página sin desbordes.