import { useEffect, useRef, useState } from 'react';
import SpeciesInfoPanel from '../ui/SpeciesInfoPanel.jsx';
import ARControls from '../ui/ARControls.jsx';

const THREE_URL =
  'https://unpkg.com/three@0.160.0/build/three.module.js';

const GLTF_LOADER_URL =
  'https://unpkg.com/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

const MINDAR_URL =
  'https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-three.prod.js';

function ARViewer({ species }) {
  const containerRef = useRef(null);
  const mindarRef = useRef(null);
  const modelRootRef = useRef(null);

  const initialTransformRef = useRef({
    position: [...species.ar.position],
    rotation: [...species.ar.rotation],
    scale: 1,
  });

  const [status, setStatus] = useState(
    'Preparando realidad aumentada...',
  );

  const [error, setError] = useState(null);
  const [isDetected, setIsDetected] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function initializeAR() {
      try {
        setStatus('Cargando realidad aumentada...');

        const THREE = await import(
          /* @vite-ignore */
          THREE_URL
        );

        const { GLTFLoader } = await import(
          /* @vite-ignore */
          GLTF_LOADER_URL
        );

        const { MindARThree } = await import(
          /* @vite-ignore */
          MINDAR_URL
        );

        if (cancelled || !containerRef.current) {
          return;
        }

        const mindarThree = new MindARThree({
          container: containerRef.current,
          imageTargetSrc: species.ar.target,
        });

        mindarRef.current = mindarThree;

        const { renderer, scene, camera } = mindarThree;

        const anchor = mindarThree.addAnchor(
          species.ar.targetIndex,
        );

        scene.add(new THREE.AmbientLight(0xffffff, 2));

        const directionalLight = new THREE.DirectionalLight(
          0xffffff,
          2.5,
        );

        directionalLight.position.set(2, 4, 3);
        scene.add(directionalLight);

        setStatus(
          `Cargando modelo de ${species.identity.commonName}...`,
        );

        const loader = new GLTFLoader();

        const gltf = await loader.loadAsync(
          species.media.model,
        );

        if (cancelled) {
          return;
        }

        const model = gltf.scene;

        const boundingBox = new THREE.Box3().setFromObject(model);

        const modelSize = boundingBox.getSize(
          new THREE.Vector3(),
        );

        const modelCenter = boundingBox.getCenter(
          new THREE.Vector3(),
        );

        model.position.set(
          -modelCenter.x,
          -boundingBox.min.y,
          -modelCenter.z,
        );

        const largestDimension = Math.max(
          modelSize.x,
          modelSize.y,
          modelSize.z,
        );

        const normalizedScale =
          species.ar.scale / largestDimension;

        const modelRoot = new THREE.Group();

        modelRoot.add(model);
        modelRoot.scale.setScalar(normalizedScale);
        modelRoot.rotation.set(...species.ar.rotation);
        modelRoot.position.set(...species.ar.position);

        initialTransformRef.current = {
          position: [...species.ar.position],
          rotation: [...species.ar.rotation],
          scale: normalizedScale,
        };

        modelRootRef.current = modelRoot;

        model.traverse((child) => {
          if (child.isMesh) {
            child.frustumCulled = false;
          }
        });

        anchor.group.add(modelRoot);

        anchor.onTargetFound = () => {
          setStatus(
            `${species.identity.commonName} detectado`,
          );

          setIsDetected(true);
          setIsPanelOpen(true);
        };

        anchor.onTargetLost = () => {
          setStatus(
            'Imagen perdida. Vuelve a enfocar el objetivo.',
          );

          setIsDetected(false);
          setIsPanelOpen(false);
        };

        setStatus('Solicitando permiso de cámara...');

        await mindarThree.start();

        if (cancelled) {
          await mindarThree.stop();
          return;
        }

        const videoElement =
          containerRef.current.querySelector('video') ||
          document.querySelector('video');

        if (videoElement) {
          videoElement.style.position = 'absolute';
          videoElement.style.inset = '0';
          videoElement.style.width = '100%';
          videoElement.style.height = '100%';
          videoElement.style.objectFit = 'cover';
          videoElement.style.zIndex = '0';
          videoElement.style.display = 'block';
        }

        renderer.domElement.style.position = 'absolute';
        renderer.domElement.style.inset = '0';
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.zIndex = '1';

        renderer.setClearColor(0x000000, 0);

        setStatus(
          `Busca la imagen de ${species.identity.commonName}`,
        );

        renderer.setAnimationLoop(() => {
          renderer.render(scene, camera);
        });
      } catch (arError) {
        console.error('Error al iniciar BioAR:', arError);

        if (!cancelled) {
          setError(
            arError.message ||
              'No se pudo iniciar el reconocimiento.',
          );
        }
      }
    }

    initializeAR();

    return () => {
      cancelled = true;
      modelRootRef.current = null;

      const mindarThree = mindarRef.current;

      if (mindarThree) {
        mindarThree.renderer?.setAnimationLoop(null);
        mindarThree.stop();
        mindarRef.current = null;
      }
    };
  }, [species]);

  function rotateModel(amount) {
    if (!modelRootRef.current) return;

    modelRootRef.current.rotation.y += amount;
  }

  function moveModel(x, y) {
    if (!modelRootRef.current) return;

    modelRootRef.current.position.x += x;
    modelRootRef.current.position.y += y;
  }

  function zoomModel(multiplier) {
    if (!modelRootRef.current) return;

    const currentScale = modelRootRef.current.scale.x;
    const initialScale = initialTransformRef.current.scale;

    const minimumScale = initialScale * 0.5;
    const maximumScale = initialScale * 2.5;

    const nextScale = Math.min(
      maximumScale,
      Math.max(minimumScale, currentScale * multiplier),
    );

    modelRootRef.current.scale.setScalar(nextScale);
  }

  function resetModel() {
    if (!modelRootRef.current) return;

    const initialTransform = initialTransformRef.current;

    modelRootRef.current.position.set(
      ...initialTransform.position,
    );

    modelRootRef.current.rotation.set(
      ...initialTransform.rotation,
    );

    modelRootRef.current.scale.setScalar(
      initialTransform.scale,
    );
  }

  return (
    <main className="relative h-screen w-full overflow-hidden text-white">
      <div
        ref={containerRef}
        className="absolute inset-0 z-0 h-full w-full overflow-hidden"
      />

      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-black/80 to-transparent p-5">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-emerald-400">
          BioAR Beni
        </p>

        <h1 className="mt-2 text-2xl font-bold">
          Reconocimiento de {species.identity.commonName}
        </h1>

        <p className="mt-1 text-sm italic text-slate-300">
          {species.identity.scientificName}
        </p>

        {error ? (
          <p className="mt-3 max-w-md rounded-lg bg-red-950/90 p-3 text-sm text-red-200">
            {error}
          </p>
        ) : (
          <p className="mt-2 text-sm text-slate-200">
            {status}
          </p>
        )}
      </header>

      {!error && !isDetected && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <div className="h-64 w-80 rounded-3xl border-2 border-white/80 shadow-lg sm:h-80 sm:w-[30rem]" />
        </div>
      )}

      {isDetected && !isPanelOpen && (
        <>
          <button
            type="button"
            onClick={() => setIsPanelOpen(true)}
            className="absolute bottom-36 right-5 z-30 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 shadow-xl transition hover:bg-emerald-400"
          >
            Ver información
          </button>

          <ARControls
            isVisible
            onRotateLeft={() => rotateModel(-0.2)}
            onRotateRight={() => rotateModel(0.2)}
            onMoveLeft={() => moveModel(-0.05, 0)}
            onMoveRight={() => moveModel(0.05, 0)}
            onMoveUp={() => moveModel(0, 0.05)}
            onMoveDown={() => moveModel(0, -0.05)}
            onZoomIn={() => zoomModel(1.15)}
            onZoomOut={() => zoomModel(0.85)}
            onReset={resetModel}
          />
        </>
      )}

      <SpeciesInfoPanel
        species={species}
        isVisible={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
      />

      <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 to-transparent p-5 text-center">
        <p className="text-sm text-slate-200">
          {isDetected
            ? 'Especie reconocida correctamente.'
            : 'Coloca la imagen objetivo dentro del recuadro.'}
        </p>
      </footer>
    </main>
  );
}

export default ARViewer;