# Informe de análisis y unificación — BioAR Beni

## Origen y resultado

- `BioAR-Beni-corregido.zip`: proyecto Vite completo, con 11 especies, 11 modelos GLB y 11 imágenes objetivo.
- `BioAR-Beni-parche-movil.zip`: 4 archivos fuente y una nota de instalación.
- Comparación por bytes/SHA-256: `src/App.jsx`, `src/ar/ARViewer.jsx`, `src/ui/SpeciesInfoPanel.jsx` y `src/ui/ARControls.jsx` del parche son **idénticos** a sus correspondientes del archivo principal.
- Por consiguiente, la base completa ya incluye el parche y no se introdujeron conflictos de fusión.

## Validación de recursos de origen

- La aplicación referencia 11 archivos JSON de especie, 11 modelos GLB y 1 compilado `species.mind` compartido.
- El archivo `.mind` fue interpretado con MessagePack en análisis estático: `v = 2`, `dataList` contiene **11 objetivos**.
- Índices de especie continuos del 0 al 10.
- Las dimensiones de los objetivos compilados coinciden con las imágenes visibles disponibles; en la paraba barba azul había un error de extensión `.jpg` frente al `.png` real.
- Todos los GLB tienen contenedor glTF 2.0; el GLB del yacaré utilizaba una extensión de material descontinuada en versiones actuales de Three.js. Se convirtió el material al esquema estándar con las texturas existentes, aproximando los valores de brillo a rugosidad.

## Mejoras entregadas

1. Corrección del nombre de archivo para la imagen de paraba barba azul.
2. Vista 3D genérica, independiente de la cámara, accesible desde cada ficha del catálogo.
3. Enlace de descarga de la imagen objetivo en la ficha de cada especie.
4. Comprobación de contexto seguro para cámara y mensajes sobre permisos/dispositivos.
5. Limpieza localizada de la sesión AR, sin afectar a todos los elementos `<video>` del documento.
6. Modal de catálogo más adaptable a áreas seguras del móvil; salida por Escape y bloqueo de scroll de fondo.
7. Accesibilidad de zoom de navegador; viewport-fit=cover.
8. Atribuciones visibles de cuatro modelos a partir de los metadatos originales y aviso sobre la inexactitud del modelo de yacaré.
9. Script `npm run check:assets` y lanzador rápido para Windows.
10. Guía de puesta en marcha y explicación de requisitos de HTTPS.

## Riesgos y pruebas pendientes

- La AR usa importaciones de Three.js r160 y MindAR v1.2.5 alojadas en CDN. Por ello, en este estado **no es completamente offline**.
- La construcción y ejecución real de React/Vite en navegador deben realizarse en un ambiente que pueda descargar paquetes NPM. El entorno de preparación del ZIP no pudo consultar `registry.npmjs.org`; **no se afirma que `npm run build` o la cámara se hayan probado con éxito** en esta versión.
- La cámara móvil requiere HTTPS o un origen `localhost` válido para el dispositivo que ejecuta la aplicación.
- Deben verificarse en dispositivos físicos el reconocimiento efectivo de los 11 objetivos, el ciclo de permisos de cámara, carga y limpieza de todos los modelos, rendimiento/memoria y fidelidad de las fichas biológicas.
- El tamaño del conjunto de modelos (particularmente flor de pasión ~21 MiB) puede afectar tiempos de carga en redes móviles.
- Comprobar licencias/origen de los siete modelos sin créditos incrustados y de las imágenes objetivo; asimismo, validar correspondencia taxonómica de todos los modelos antes de una difusión científica.
- El despliegue de Vercel no se ha modificado; la carpeta unificada solo se encuentra en este paquete.
