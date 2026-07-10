import { useEffect, useRef, useState } from 'react';
import SpeciesInfoPanel from '../ui/SpeciesInfoPanel.jsx';
import ARControls from '../ui/ARControls.jsx';
import ARLoadingOverlay from '../ui/ARLoadingOverlay.jsx';

const THREE_URL =
  'https://unpkg.com/three@0.160.0/build/three.module.js';

const GLTF_LOADER_URL =
  'https://unpkg.com/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

const MINDAR_URL =
  'https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-three.prod.js';

function removeMindARArtifacts(containerElement) {
  const selectors = [
    '.mindar-ui-overlay',
    '.mindar-ui-loading',
    '.mindar-ui-scanning',
    '.mindar-ui-compatibility',
  ];

  selectors.forEach((selector) => {
    document.querySelectorAll(selector).forEach((element) => {
      element.remove();
    });
  });

  document.querySelectorAll('video').forEach((videoElement) => {
    const stream = videoElement.srcObject;

    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      videoElement.srcObject = null;
    }

    videoElement.remove();
  });

  if (containerElement) {
    containerElement
      .querySelectorAll('canvas, video')
      .forEach((element) => element.remove());

    containerElement.replaceChildren();
  }
}

function ARViewer({ speciesList, onExit }) {
  const containerRef = useRef(null);
  const mindarRef = useRef(null);
  const modelEntriesRef = useRef(new Map());
  const activeSpeciesIdRef = useRef(null);

  const [status, setStatus] = useState(
    'Preparando realidad aumentada...',
  );
  const [error, setError] = useState(null);
  const [activeSpecies, setActiveSpecies] = useState(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const containerElement = containerRef.current;

    async function initializeAR() {
      try {
        setIsInitializing(true);
        setError(null);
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

        if (
          cancelled ||
          !containerElement ||
          speciesList.length === 0
        ) {
          return;
        }

        const mindarThree = new MindARThree({
          container: containerElement,
          imageTargetSrc: speciesList[0].ar.target,
          uiLoading: 'no',
          uiScanning: 'no',
          uiError: 'no',
        });

        mindarRef.current = mindarThree;

        const { renderer, scene, camera } = mindarThree;
        const loader = new GLTFLoader();

        scene.add(new THREE.AmbientLight(0xffffff, 2));

        const directionalLight = new THREE.DirectionalLight(
          0xffffff,
          2.5,
        );

        directionalLight.position.set(2, 4, 3);
        scene.add(directionalLight);

        async function loadSpeciesModel(species, anchor) {
          const speciesId = species.identity.id;
          const existingEntry =
            modelEntriesRef.current.get(speciesId);

          if (existingEntry) {
            return existingEntry;
          }

          setStatus(
            `Cargando modelo de ${species.identity.commonName}...`,
          );

          const gltf = await loader.loadAsync(
            species.media.model,
          );

          if (cancelled) {
            return null;
          }

          const model = gltf.scene;
          const boundingBox = new THREE.Box3().setFromObject(model);
          const modelSize = boundingBox.getSize(new THREE.Vector3());
          const modelCenter = boundingBox.getCenter(new THREE.Vector3());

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

          if (!largestDimension || largestDimension <= 0) {
            throw new Error(
              `El modelo de ${species.identity.commonName} no tiene dimensiones válidas.`,
            );
          }

          const normalizedScale =
            species.ar.scale / largestDimension;

          const modelRoot = new THREE.Group();

          modelRoot.add(model);
          modelRoot.scale.setScalar(normalizedScale);
          modelRoot.rotation.set(...species.ar.rotation);
          modelRoot.position.set(...species.ar.position);

          model.traverse((child) => {
            if (child.isMesh) {
              child.frustumCulled = false;
            }
          });

          anchor.group.add(modelRoot);

          const modelEntry = {
            root: modelRoot,
            initialPosition: [...species.ar.position],
            initialRotation: [...species.ar.rotation],
            initialScale: normalizedScale,
          };

          modelEntriesRef.current.set(speciesId, modelEntry);
          return modelEntry;
        }

        speciesList.forEach((species) => {
          const anchor = mindarThree.addAnchor(
            species.ar.targetIndex,
          );

          anchor.onTargetFound = async () => {
            if (cancelled) {
              return;
            }

            const speciesId = species.identity.id;

            activeSpeciesIdRef.current = speciesId;
            setActiveSpecies(species);
            setIsPanelOpen(false);
            setStatus(
              `Preparando ${species.identity.commonName}...`,
            );

            try {
              await loadSpeciesModel(species, anchor);

              if (
                !cancelled &&
                activeSpeciesIdRef.current === speciesId
              ) {
                setStatus(
                  `${species.identity.commonName} detectado`,
                );
              }
            } catch (modelError) {
              console.error(
                `Error al cargar ${species.identity.commonName}:`,
                modelError,
              );

              if (!cancelled) {
                setError(
                  `No se pudo cargar el modelo de ${species.identity.commonName}.`,
                );
              }
            }
          };

          anchor.onTargetLost = () => {
            if (
              cancelled ||
              activeSpeciesIdRef.current !== species.identity.id
            ) {
              return;
            }

            activeSpeciesIdRef.current = null;
            setActiveSpecies(null);
            setIsPanelOpen(false);
            setStatus(
              'Imagen perdida. Vuelve a enfocar un objetivo.',
            );
          };
        });

        setStatus('Solicitando permiso de cámara...');
        await mindarThree.start();

        if (cancelled) {
          await mindarThree.stop();
          return;
        }

        const videoElement =
          containerElement.querySelector('video') ||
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

        renderer.setAnimationLoop(() => {
          renderer.render(scene, camera);
        });

        setStatus('Busca la imagen de una especie');
        setIsInitializing(false);
      } catch (arError) {
        console.error('Error al iniciar BioAR:', arError);

        if (!cancelled) {
          setIsInitializing(false);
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
      activeSpeciesIdRef.current = null;
      modelEntriesRef.current.clear();

      const mindarThree = mindarRef.current;

      if (mindarThree) {
        mindarThree.renderer?.setAnimationLoop(null);

        try {
          const stopResult = mindarThree.stop();

          Promise.resolve(stopResult)
            .catch((stopError) => {
              console.warn(
                'No se pudo detener completamente MindAR:',
                stopError,
              );
            })
            .finally(() => {
              mindarThree.renderer?.dispose?.();
              removeMindARArtifacts(containerElement);
            });
        } catch (stopError) {
          console.warn(
            'No se pudo detener completamente MindAR:',
            stopError,
          );
          mindarThree.renderer?.dispose?.();
        }

        mindarRef.current = null;
      }

      removeMindARArtifacts(containerElement);

      window.setTimeout(() => {
        removeMindARArtifacts(containerElement);
      }, 150);

      window.setTimeout(() => {
        removeMindARArtifacts(containerElement);
      }, 400);
    };
  }, [speciesList]);

  function getActiveModelEntry() {
    if (!activeSpecies) {
      return null;
    }

    return modelEntriesRef.current.get(
      activeSpecies.identity.id,
    );
  }

  function rotateModel(amount) {
    const entry = getActiveModelEntry();
    if (entry) entry.root.rotation.y += amount;
  }

  function moveModel(x, y) {
    const entry = getActiveModelEntry();

    if (entry) {
      entry.root.position.x += x;
      entry.root.position.y += y;
    }
  }

  function zoomModel(multiplier) {
    const entry = getActiveModelEntry();

    if (!entry) {
      return;
    }

    const currentScale = entry.root.scale.x;
    const minimumScale = entry.initialScale * 0.5;
    const maximumScale = entry.initialScale * 2.5;

    const nextScale = Math.min(
      maximumScale,
      Math.max(
        minimumScale,
        currentScale * multiplier,
      ),
    );

    entry.root.scale.setScalar(nextScale);
  }

  function resetModel() {
    const entry = getActiveModelEntry();

    if (!entry) {
      return;
    }

    entry.root.position.set(...entry.initialPosition);
    entry.root.rotation.set(...entry.initialRotation);
    entry.root.scale.setScalar(entry.initialScale);
  }

  const isDetected = Boolean(activeSpecies);

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-black text-white">
      <div
        ref={containerRef}
        className="absolute inset-0 z-0 h-full w-full overflow-hidden"
      />

      {!isPanelOpen && (
        <>
          <header className="pointer-events-none absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-black/85 via-black/45 to-transparent px-4 pb-12 pt-[max(1rem,env(safe-area-inset-top))] pr-24 sm:px-5 sm:pr-44">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400 sm:text-sm">
              BioAR Beni
            </p>

            <h1 className="mt-1.5 max-w-[72vw] truncate text-xl font-bold sm:mt-2 sm:text-2xl">
              {activeSpecies
                ? activeSpecies.identity.commonName
                : 'Reconocimiento de especies'}
            </h1>

            {activeSpecies && (
              <p className="mt-1 max-w-[70vw] truncate text-sm italic text-slate-200">
                {activeSpecies.identity.scientificName}
              </p>
            )}

            {!error && !activeSpecies && (
              <p className="mt-1.5 text-xs text-slate-200 sm:text-sm">
                {status}
              </p>
            )}
          </header>

          <button
            type="button"
            onClick={onExit}
            className="absolute right-3 top-[max(0.75rem,env(safe-area-inset-top))] z-30 rounded-xl border border-white/15 bg-slate-950/90 px-4 py-2.5 text-sm font-bold text-white shadow-xl backdrop-blur-md transition hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-400 sm:right-5 sm:px-5 sm:py-3"
          >
            Inicio
          </button>
        </>
      )}

      {!error && !isDetected && !isInitializing && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-5 pb-16 pt-24">
          <div className="relative aspect-[4/3] w-full max-w-[30rem] rounded-3xl border border-white/80 shadow-2xl">
            <span className="absolute -left-0.5 -top-0.5 h-9 w-9 rounded-tl-3xl border-l-4 border-t-4 border-emerald-400" />
            <span className="absolute -right-0.5 -top-0.5 h-9 w-9 rounded-tr-3xl border-r-4 border-t-4 border-emerald-400" />
            <span className="absolute -bottom-0.5 -left-0.5 h-9 w-9 rounded-bl-3xl border-b-4 border-l-4 border-emerald-400" />
            <span className="absolute -bottom-0.5 -right-0.5 h-9 w-9 rounded-br-3xl border-b-4 border-r-4 border-emerald-400" />
          </div>
        </div>
      )}

      {activeSpecies && !isPanelOpen && (
        <>
          <button
            type="button"
            onClick={() => setIsPanelOpen(true)}
            className="absolute bottom-24 left-1/2 z-30 -translate-x-1/2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-xl transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300 sm:bottom-24 sm:left-auto sm:right-5 sm:translate-x-0"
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

      {activeSpecies && (
        <SpeciesInfoPanel
          species={activeSpecies}
          isVisible={isPanelOpen}
          onClose={() => setIsPanelOpen(false)}
          onExit={onExit}
        />
      )}

      {!isPanelOpen && !activeSpecies && !isInitializing && (
        <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/85 to-transparent px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-12 text-center">
          <p className="text-sm text-slate-200">
            Coloca una imagen objetivo dentro del recuadro.
          </p>
        </footer>
      )}

      <ARLoadingOverlay
        isVisible={isInitializing}
        status={status}
        error={error}
        onRetry={() => window.location.reload()}
      />
    </main>
  );
}

export default ARViewer;
