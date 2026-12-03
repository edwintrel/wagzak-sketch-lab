# SKILL: MOTOR HÍBRIDO DE VISIÓN Y COLOR (`vision-engine`)
Responsabilidad: Procesamiento de imagen, registro espacial 1:1 y análisis perceptual de color.

## Reglas Técnicas
1. **Normalización y Registro Espacial 1:1 (`alignSketchToSource`):**
   - Antes de enviar una foto al backend, comprimir en cliente a un lienzo cuadrado `1024x1024 px` con relleno blanco puro (`#FFFFFF`) para igualar la relación de aspecto de la salida generativa.
   - Tanto para muestras predefinidas (`public/samples/`) como para imágenes generadas por IA, calcular el *Bounding Box* de píxeles no blancos del sujeto en la foto original y en el dibujo generado, aplicando mapeo afín proporcional para que cada trazo coincida exactamente sobre el píxel real al pasar la lupa.
2. **Diferenciación por Niveles (1, 2 y 3):**
   - Nivel 1 (Explorador): Contornos gruesos y zonas amplias cerradas.
   - Nivel 2 (Aprendiz): Pliegues anatómicos y separación clara de luces/sombras.
   - Nivel 3 (Taller): Detalle fino artístico y textura lineal.
   - Implementar caché en memoria de sesión (`Map<string, string>`) indexado por `hashImagen + nivel` para no repetir llamadas de API.
3. **Motor de Color Calibrado (CIE Lab + Mediana 5x5):**
   - Muestrear vecindario `5x5` alrededor del cursor sobre `source-canvas` usando mediana por canal RGB.
   - Clasificar acromáticos por HSL (Negro Carbón, Blanco Nube, Gris Piedra) y cromáticos por distancia euclidiana $\Delta E_{76}$ en espacio CIE Lab contra diccionario de 15 colores calibrados.
   - Actualizar dinámicamente tanto la paleta de 3 tonos (Nivel 2) como la barra porcentual y leyenda de pigmentos (Nivel 3).