# BioAR Beni 2.0 — versión candidata a pruebas

Aplicación educativa de flora y fauna del Beni con 11 modelos GLB y reconocimiento de imágenes mediante MindAR 1.2.5. Conserva el catálogo, fichas, créditos y objetivos de la versión funcional anterior.

## Inicio local (Windows)
Descomprime en una carpeta nueva, sin sobrescribir la versión anterior. Abre PowerShell dentro de BioAR-Beni. Con Node.js instalado (Vite 8 requiere una versión compatible), ejecuta:

```powershell
npm.cmd ci
npm.cmd run check:assets
npm.cmd run test:gestures
npm.cmd run build
npm.cmd run dev
```

Abre la URL de Vite, normalmente http://localhost:5173. No hace falta ejecutar el BAT ni cambiar políticas de Windows. Internet es necesario para las bibliotecas Three.js y MindAR alojadas en CDN. En teléfonos usa una dirección HTTPS; `http://IP-local` generalmente no permite acceso a la cámara. No está publicada automáticamente en Vercel.

## Cámara y gestos
En AR, pulsa Autorizar y detectar cámaras, elige HP True Vision FHD Camera (o la cámara trasera en móvil) e Iniciar reconocimiento. Cámara permite regresar al selector. Un dedo gira; dos dedos desplazan, pellizcan y giran; doble toque restablece. En PC arrastra o usa la rueda y los botones. Fijar modelo congela la última transformación con respecto a la vista de cámara: no es anclaje espacial ARCore/ARKit. Volver a seguir recupera el seguimiento; si el objetivo se perdió, reenfócalo. Las animaciones comienzan detenidas, y los clips disponibles se pueden reproducir y pausar. Los 10 modelos sin animaciones no presentan botones de clips.

## Pruebas y seguridad
Lee `docs/INFORME-2.0.md` y los CSV de análisis. En AR, el botón Pruebas permite exportar los contadores por especie. La auditoría debe completarse desde una conexión real al registro npm:

```powershell
npm.cmd audit
npm.cmd audit --json > auditoria-bioar.json
npm.cmd audit --omit=dev
```

No ejecutar `npm audit fix --force` sin revisar el resultado y verificar la aplicación. La auditoría npm no cubre las bibliotecas CDN. No publicar como versión definitiva hasta completar pruebas de cámara, compilación y seguridad.
