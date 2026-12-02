# BioAR Beni 2.0 — informe técnico

Base: BioAR-Beni-Unificado-Mejorado.zip, versión que el usuario confirmó funcional. Se conserva el ZIP original por separado, sin modificarlo.

| Mejora | Implementación y límites |
|---|---|
| Seguimiento | MindAR filterMinCF=.0008, filterBeta=350, warmupTolerance=7, missTolerance=8; interpolación adicional de posición, cuaternión y escala. Valores iniciales experimentales, no calibrados con cámara. Puede añadir retraso. |
| Gestos | Pointer Events, un dedo para giro Y, dos dedos para pellizco, desplazamiento y giro Z; doble toque restaura. Botones conservados. |
| Modelos | 7 GLB con texturas superiores a 1024 reducidas; 4 sin cambios binarios, pues no tenían texturas grandes. Geometría, nodos, animaciones y datos de buffers no imagen comprobados iguales. DPR limitado a 1.5 y caché de hasta 3 modelos cargados en condiciones normales (cargas pendientes pueden exceder temporalmente). No se aplicó decimación geométrica. |
| Cargas | Una promesa por especie mientras carga; caché acotada, eliminación de recursos al salir. |
| Cámara | Selector con IDs de dispositivo, etiqueta activa, preferencia trasera en móvil y física cuando se autorizan cámaras en PC. |
| Three.js | Ambos visores utilizan una instancia CDN r160; adaptador outputEncoding a outputColorSpace para MindAR 1.2.5. Eliminados tres paquetes directos que ya no se importan. Compatibilidad real pendiente. |
| Fijar | Copia de transformación de seguimiento independiente; no ancla espacial persistente. |
| Imágenes | ORB sobre escala máxima de 800 px, hasta 2000 puntos, cobertura de celdas 4x4 y varianza laplaciana; indicadores preliminares, no puntuación MindAR ni precisión medida. Se preservan los objetivos y archivo .mind. Diagnóstico exportable en cámara. |
| Animaciones | AnimationMixer en ambos visores; clips bajo demanda. Se preservaron los 2 clips del caimán; reposo inicial sin animación. |
| Seguridad | Eliminación de dependencias no usadas; lockfile regenerado offline. Auditoría bloqueada por DNS (EAI_AGAIN), no es posible identificar o declarar resueltas las 13 vulnerabilidades previas sin informe npm real. CDN requiere evaluación separada. |
| Carga web | React.lazy para los visores; se elimina React Three Fiber/Drei del flujo, y se difiere motor CDN hasta abrirlos. Tamaño de bundle inicial pendiente de compilación. |

## Mediciones
GLB: 59.578.372 -> 25.795.696 bytes (-56,70%). Texeles de las imágenes incrustadas: 65.273.856 -> 21.233.664 (-67,47%). La estimación de texeles no equivale a consumo medido de GPU. Los cambios de resolución pueden reducir detalle visual. El lockfile pasó de 242 a 187 entradas de paquetes, incluyendo opcionales de plataformas diferentes; no es el número de paquetes instalados en Windows.

## Prueba de objetivos
`evaluacion-imagenes.csv` contiene los 11 resultados. Prioridad maracuyá (5/16 celdas), bufeo (9/16), paraba (10/16). El número de puntos depende del algoritmo y tamaño; no predice por sí solo la detección MindAR. Mantener las imágenes actuales hasta obtener pruebas de cámara. El CSV de sesión cuenta detecciones, pérdidas y desplazamiento relativo entre muestras de posición después del filtro MindAR, antes del suavizado visual; incluye movimiento intencional. No mide exactitud absoluta.

Protocolo: imprimir o mostrar cada objetivo, registrar dispositivo y luz; 3 repeticiones de 10 s con cámara y objetivo fijos, luego variar ángulo y distancia; anotar tiempo hasta detectar, pérdidas no intencionales, falsas detecciones, vibración visual y FPS si se dispone. Exportar CSV y comparar con la versión funcional anterior usando iguales condiciones. Probar también dos objetivos consecutivos, fijar y soltar, todos los gestos, ambos clips, cambio de cámara y cierre/reapertura. Mantener la versión anterior hasta pasar las pruebas. En el teléfono, verificar orientación vertical y horizontal.

## Verificaciones realizadas
- Rutas, cabeceras GLB e índices: 11 correctos.
- Análisis sintáctico JS/JSX: 0 diagnósticos.
- Prueba simulada de gestos: correcta.
- Comparación de datos GLB no imagen con original: correcta en 11.
- No se pudo instalar dependencias ni ejecutar compilación completa por falta de acceso al registro NPM en el entorno de preparación.
- No se ha ejecutado cámara ni navegador móvil en este entorno. No se garantiza ausencia de regresiones.

## Fuentes técnicas
- https://raw.githubusercontent.com/hiukim/mind-ar-js/v1.2.5/src/image-target/three.js (API del selector, ciclo de vida, matrices y propiedad antigua de color).
- https://hiukim.github.io/mind-ar-js-doc/quick-start/tracking-config/ (parámetros de seguimiento).
- https://raw.githubusercontent.com/hiukim/mind-ar-js/v1.2.5/src/image-target/controller.js (valores predeterminados y liberación del controlador).
