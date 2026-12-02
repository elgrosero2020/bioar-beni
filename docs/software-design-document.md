# Diseño de software — BioAR Beni (edición unificada)

## Objetivo
Presentar información didáctica de 11 especies del Beni mediante fichas y modelos 3D, tanto en una vista estándar sin cámara como mediante reconocimiento de imágenes físicas con realidad aumentada.

## Componentes

- `src/main.jsx`: montaje de React.
- `src/App.jsx`: estado de navegación (`home`, `catalog`, `help`, `model`, `ar`), carga de especies y reinicio de la sesión AR.
- `src/data/species/index.js` y `src/species/speciesEngine.js`: registro estático y acceso a fichas JSON.
- `src/ui/HomeScreen.jsx`: portada y navegación principal.
- `src/ui/SpeciesCatalog.jsx`: filtros, búsqueda, ficha detallada, atribuciones y descarga del objetivo de una especie.
- `src/ar/ThreeViewer.jsx`: vista de modelos GLB con React Three Fiber y controles de órbita. No necesita cámara.
- `src/ar/ARViewer.jsx`: reconocimiento de objetivos mediante MindAR, carga de GLB con GLTFLoader, superposición 3D y controles por especie.
- `src/ui/SpeciesInfoPanel.jsx`: panel inferior móvil / panel lateral escritorio que aparece a petición del usuario.
- `src/ui/ARControls.jsx`: rotación, desplazamiento, escalado y restablecimiento del objeto reconocido.
- `src/ui/ARLoadingOverlay.jsx`: estado y errores de inicialización.

## Flujo AR

1. El usuario inicia AR desde la portada, la ayuda, el catálogo o la vista 3D.
2. La aplicación verifica que el navegador admita cámara en un origen seguro (`HTTPS` o `localhost`).
3. Importa las librerías externas originales: Three.js 0.160.0, GLTFLoader y MindAR 1.2.5.
4. MindAR carga `/targets/species.mind`, que contiene 11 objetivos compilados, de índices 0 a 10.
5. Cada objetivo tiene un ancla propia. Al detectar la imagen, se consulta la ficha asociada al mismo índice y se carga su modelo GLB correspondiente.
6. El usuario ve la especie representada y puede abrir la ficha o ajustar el modelo.
7. Al perder el objetivo, se ocultan los controles de la especie activa. Al salir de la vista se solicita detener la sesión de MindAR y se liberan elementos audiovisuales del contenedor.

## Contrato mínimo de JSON de especie

```json
{
  "identity": {
    "id": "identificador-unico",
    "commonName": "Nombre común",
    "scientificName": "Nombre científico",
    "class": "Clase"
  },
  "information": {
    "characteristics": ["..."],
    "distribution": "...",
    "curiosities": ["..."]
  },
  "media": {
    "model": "/models/Especie.glb",
    "targetImage": "/images/especie-target.jpeg"
  },
  "ar": {
    "target": "/targets/species.mind",
    "targetIndex": 0,
    "scale": 0.65,
    "position": [0, 0, 0],
    "rotation": [0, 0, 0]
  }
}
```

Campos opcionales en `media`: `modelCredit` (autor, URL y licencia) y `modelNotice` (aviso informativo). Los JSON presentes son datos estáticos: no hay backend ni base de datos en este ZIP.

## Requisitos no funcionales y límites

- Es una web app y se sirve por un servidor de desarrollo Vite o por hosting estático (por ejemplo Vercel).
- Para AR se necesita cámara, permiso del usuario, HTTPS/localhost y conexión a Internet para las bibliotecas del CDN.
- La vista 3D no usa la cámara, pero sí WebGL.
- La mayor parte del peso de la aplicación proviene de los GLB y puede requerir optimización posterior si la experiencia en móviles es lenta.
- El archivo `species.mind` almacena las imágenes precompiladas; al cambiar imágenes objetivo, también se debe recompilar este archivo preservando el orden/índices.
- Los modelos conservan su origen y pueden tener restricciones de licencia; consultar `docs/CREDITOS_MODELOS.md`.
