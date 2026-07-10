import { useEffect, useRef, useState } from 'react';

function ARViewer() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [status, setStatus] = useState('Preparando cámara...');
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function startCamera() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error(
            'Este navegador no permite acceder a la cámara desde esta página.',
          );
        }

        setStatus('Solicitando permiso de cámara...');

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: {
              ideal: 'environment',
            },
          },
          audio: false,
        });

        if (!isMounted) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        setStatus('Cámara activa');
      } catch (cameraError) {
        console.error('No se pudo iniciar la cámara:', cameraError);

        if (!isMounted) return;

        if (cameraError.name === 'NotAllowedError') {
          setError(
            'El permiso de cámara fue rechazado. Debes permitirlo desde el navegador.',
          );
          return;
        }

        if (cameraError.name === 'NotFoundError') {
          setError('No se encontró una cámara disponible en este dispositivo.');
          return;
        }

        setError(cameraError.message || 'No se pudo iniciar la cámara.');
      }
    }

    startCamera();

    return () => {
      isMounted = false;

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  return (
    <main className="relative h-screen w-full overflow-hidden bg-slate-950 text-white">
      <video
        ref={videoRef}
        className="h-full w-full object-cover"
        autoPlay
        muted
        playsInline
      />

      <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/80 to-transparent p-5">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-emerald-400">
          BioAR Beni
        </p>

        <h1 className="mt-2 text-2xl font-bold">Modo cámara</h1>

        {error ? (
          <p className="mt-3 max-w-md rounded-lg bg-red-950/80 p-3 text-sm text-red-200">
            {error}
          </p>
        ) : (
          <p className="mt-2 text-sm text-slate-200">{status}</p>
        )}
      </div>

      {!error && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-64 w-64 rounded-3xl border-2 border-white/80 shadow-lg sm:h-80 sm:w-80" />
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5 text-center">
        <p className="text-sm text-slate-200">
          Mantén la imagen objetivo dentro del recuadro.
        </p>
      </div>
    </main>
  );
}

export default ARViewer;