import { lazy, Suspense, useEffect, useState } from 'react';
const ARViewer = lazy(() => import('./ar/ARViewer.jsx'));
const ThreeViewer = lazy(() => import('./ar/ThreeViewer.jsx'));
const LoadingView = () => <main className="min-h-screen bg-slate-950 p-8 text-white">Cargando visor…</main>;
import HomeScreen from './ui/HomeScreen.jsx';
import SpeciesCatalog from './ui/SpeciesCatalog.jsx';
import { getAllSpecies } from './species/index.js';

function HelpScreen({ onBack, onStartAR }) {
  return (
    <main className="min-h-screen bg-slate-950 p-5 text-white sm:p-8">
      <div className="mx-auto w-full max-w-5xl">
        <header className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-400">
              BioAR Beni
            </p>
            <h1 className="mt-2 text-3xl font-black sm:text-4xl">
              Cómo utilizar la aplicación
            </h1>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-bold transition hover:bg-white/10"
          >
            Volver al inicio
          </button>
        </header>

        <section className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            ['Paso 1', 'Permite la cámara', 'Al iniciar la experiencia, autoriza el acceso a la cámara del dispositivo.'],
            ['Paso 2', 'Enfoca la imagen', 'Desde el catálogo, descarga una imagen objetivo e imprímela o muéstrala en otra pantalla. Después, enfócala con la cámara.'],
            ['Paso 3', 'Explora la especie', 'Consulta la información y utiliza los controles para rotar, mover, acercar o restablecer el modelo.'],
          ].map(([step, title, description]) => (
            <article
              key={step}
              className="rounded-3xl border border-white/10 bg-white/5 p-6"
            >
              <p className="text-sm font-bold uppercase tracking-wider text-emerald-400">
                {step}
              </p>
              <h2 className="mt-3 text-2xl font-bold">{title}</h2>
              <p className="mt-3 leading-7 text-slate-300">{description}</p>
            </article>
          ))}
        </section>

        <section className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8">
          <h2 className="text-2xl font-bold">Recomendaciones</h2>
          <ul className="mt-5 space-y-3 text-slate-300">
            <li>Las imágenes objetivo se pueden descargar desde el catálogo de especies.</li>
            <li>Para escanear con el teléfono, utiliza una impresión o una segunda pantalla que muestre la imagen.</li>
            <li>Mantén la imagen completa y bien iluminada.</li>
            <li>Evita reflejos intensos sobre la imagen.</li>
            <li>Mantén estable el dispositivo durante la detección.</li>
            <li>Acerca o aleja la cámara si no reconoce el objetivo.</li>
            <li>Permite el acceso a la cámara. En teléfonos, utiliza una dirección HTTPS; en tu computadora puedes usar localhost.</li>
          </ul>

          <button
            type="button"
            onClick={onStartAR}
            className="mt-7 rounded-xl bg-emerald-500 px-6 py-3 font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            Iniciar realidad aumentada
          </button>
        </section>
      </div>
    </main>
  );
}

function App() {
  const [speciesList, setSpeciesList] = useState([]);
  const [currentView, setCurrentView] = useState('home');
  const [arSession, setArSession] = useState(0);
  const [previewSpecies, setPreviewSpecies] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadSpecies() {
      try {
        const species = await getAllSpecies();
        setSpeciesList(species);
      } catch (loadError) {
        setError(loadError.message);
      }
    }

    loadSpecies();
  }, []);

  function startAR() {
    setArSession((currentSession) => currentSession + 1);
    setCurrentView('ar');
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-red-950 p-6 text-white">
        <section className="max-w-lg rounded-2xl bg-black/20 p-6 text-center">
          <h1 className="text-2xl font-bold">No se pudo iniciar BioAR Beni</h1>
          <p className="mt-3 text-red-100">{error}</p>
        </section>
      </main>
    );
  }

  if (speciesList.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-white">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-emerald-400" />
          <p className="mt-4 text-slate-300">Cargando especies...</p>
        </div>
      </main>
    );
  }

  if (currentView === 'ar') {
    return (
      <Suspense fallback={<LoadingView />}><ARViewer
        key={arSession}
        speciesList={speciesList}
        onExit={() => setCurrentView('home')}
      /></Suspense>
    );
  }

  if (currentView === 'model' && previewSpecies) {
    return (
      <Suspense fallback={<LoadingView />}><ThreeViewer
        key={previewSpecies.identity.id}
        species={previewSpecies}
        onBack={() => setCurrentView('catalog')}
        onStartAR={startAR}
      /></Suspense>
    );
  }

  if (currentView === 'catalog') {
    return (
      <SpeciesCatalog
        speciesList={speciesList}
        onBack={() => setCurrentView('home')}
        onStartAR={startAR}
        onPreviewModel={(species) => {
          setPreviewSpecies(species);
          setCurrentView('model');
        }}
      />
    );
  }

  if (currentView === 'help') {
    return (
      <HelpScreen
        onBack={() => setCurrentView('home')}
        onStartAR={startAR}
      />
    );
  }

  return (
    <HomeScreen
      speciesCount={speciesList.length}
      onStartAR={startAR}
      onOpenCatalog={() => setCurrentView('catalog')}
      onOpenHelp={() => setCurrentView('help')}
    />
  );
}

export default App;
