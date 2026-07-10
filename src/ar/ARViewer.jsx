import { useEffect, useRef, useState } from 'react';
import SpeciesInfoPanel from '../ui/SpeciesInfoPanel.jsx';
import ARControls from '../ui/ARControls.jsx';

const THREE_URL =
  'https://unpkg.com/three@0.160.0/build/three.module.js';

const GLTF_LOADER_URL =
  'https://unpkg.com/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

const MINDAR_URL =
  'https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-three.prod.js';

/**
 * Elimina los elementos que MindAR agrega fuera del árbol de React.
 * Esto evita que el marco de escaneo, el video o el canvas permanezcan
 * visibles después de volver a la pantalla principal.
 */
function removeMindARArtifacts(containerElement) {
  const mindARSelectors = [
    '.mindar-ui-overlay',
    '.mindar-ui-loading',
    '.mindar-ui-scanning',
    '.mindar-ui-compatibility',
  ];

  mindARSelectors.forEach((selector) => {
    document.querySelectorAll(selector).forEach((element) => {
      element.remove();
    });
  });

  document.querySelectorAll('video').forEach((videoElement) => {
    const stream = videoElement.srcObject;

    if (stream) {
      stream.getTracks().forEach((track) => {
        track.stop();
      });

      videoElement.srcObject = null;
    }

    videoElement.remove();
  });

  if (containerElement) {
    containerElement
      .querySelectorAll('canvas, video')
      .forEach((element) => {
        element.remove();
      });

    containerElement.replaceChildren();
  }
}

function ARViewer({ speciesList }) {
  const containerRef = useRef(null);
  const mindarRef = useRef(null);
  const modelEntriesRef = useRef(new Map());
  const activeSpeciesIdRef = useRef(null);
  const cleanupTimersRef = useRef([]);

  const [status, setStatus] = useState(
    'Preparando realidad aumentada...',
  );

  const [error, setError] = useState(null);
  const [activeSpecies, setActiveSpecies] = useState(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function initializeAR() {
      try {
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
          !containerRef.current ||
          speciesList.length === 0
        ) {
          return;
        }

        const sharedTargetFile = speciesList[0].ar.target;

        const mindarThree = new MindARThree({
          container: containerRef.current,
          imageTargetSrc: sharedTargetFile,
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

          const boundingBox = new THREE.Box3().setFromObject(
            model,
          );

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

          modelEntriesRef.current.set(
            speciesId,
            modelEntry,
          );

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
            setIsPanelOpen(true);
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
              activeSpeciesIdRef.current !==
                species.identity.id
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
          containerRef.current?.querySelector('video') ||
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

        setStatus('Busca la imagen de una especie');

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

      activeSpeciesIdRef.current = null;
      modelEntriesRef.current.clear();

      setActiveSpecies(null);
      setIsPanelOpen(false);

      cleanupTimersRef.current.forEach((timerId) => {
        window.clearTimeout(timerId);
      });

      cleanupTimersRef.current = [];

      const containerElement = containerRef.current;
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

      /*
       * Limpieza inmediata para que ningún elemento de MindAR
       * permanezca visible sobre la pantalla principal.
       */
      removeMindARArtifacts(containerElement);

      /*
       * MindAR puede terminar algunas operaciones de forma asíncrona.
       * Estas limpiezas adicionales eliminan cualquier elemento tardío.
       */
      const firstCleanupTimer = window.setTimeout(() => {
        removeMindARArtifacts(containerElement);
      }, 100);

      const secondCleanupTimer = window.setTimeout(() => {
        removeMindARArtifacts(containerElement);
      }, 300);

      cleanupTimersRef.current = [
        firstCleanupTimer,
        secondCleanupTimer,
      ];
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

    if (!entry) {
      return;
    }

    entry.root.rotation.y += amount;
  }

  function moveModel(x, y) {
    const entry = getActiveModelEntry();

    if (!entry) {
      return;
    }

    entry.root.position.x += x;
    entry.root.position.y += y;
  }

  function zoomModel(multiplier) {
    const entry = getActiveModelEntry();

    if (!entry) {
      return;
    }

    const currentScale = entry.root.scale.x;

    const minimumScale =
      entry.initialScale * 0.5;

    const maximumScale =
      entry.initialScale * 2.5;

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

    entry.root.position.set(
      ...entry.initialPosition,
    );

    entry.root.rotation.set(
      ...entry.initialRotation,
    );

    entry.root.scale.setScalar(
      entry.initialScale,
    );
  }

  const isDetected = Boolean(activeSpecies);

  return (
    <main className="relative h-screen w-full overflow-hidden text-white">
      <div
        ref={containerRef}
        className="absolute inset-0 z-0 h-full w-full overflow-hidden"
      />

       <header className="pointer-events-none absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-black/80 to-transparent p-5 pr-24 sm:pr-48">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-emerald-400">
          BioAR Beni
        </p>

        <h1 className="mt-2 text-2xl font-bold">
          {activeSpecies
            ? activeSpecies.identity.commonName
            : 'Reconocimiento de especies'}
        </h1>

        {activeSpecies && (
          <p className="mt-1 text-sm italic text-slate-300">
            {activeSpecies.identity.scientificName}
          </p>
        )}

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

      {activeSpecies && !isPanelOpen && (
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

      {activeSpecies && (
        <SpeciesInfoPanel
          species={activeSpecies}
          isVisible={isPanelOpen}
          onClose={() => setIsPanelOpen(false)}
        />
      )}

      <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 to-transparent p-5 text-center">
        <p className="text-sm text-slate-200">
          {isDetected
            ? 'Especie reconocida correctamente.'
            : 'Coloca una imagen objetivo dentro del recuadro.'}
        </p>
      </footer>
    </main>
  );
}

export default ARViewer;