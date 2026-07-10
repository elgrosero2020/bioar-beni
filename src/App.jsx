import { useEffect, useState } from 'react';
import ARViewer from './ar/ARViewer.jsx';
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
          <article className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm font-bold uppercase tracking-wider text-emerald-400">
              Paso 1
            </p>

            <h2 className="mt-3 text-2xl font-bold">
              Permite la cámara
            </h2>

            <p className="mt-3 leading-7 text-slate-300">
              Al iniciar la experiencia, autoriza el acceso
              a la cámara del dispositivo.
            </p>
          </article>

          <article className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm font-bold uppercase tracking-wider text-emerald-400">
              Paso 2
            </p>

            <h2 className="mt-3 text-2xl font-bold">
              Enfoca la imagen
            </h2>

            <p className="mt-3 leading-7 text-slate-300">
              Coloca una imagen objetivo completa dentro
              del recuadro de reconocimiento.
            </p>
          </article>

          <article className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm font-bold uppercase tracking-wider text-emerald-400">
              Paso 3
            </p>

            <h2 className="mt-3 text-2xl font-bold">
              Explora la especie
            </h2>

            <p className="mt-3 leading-7 text-slate-300">
              Consulta la información y utiliza los
              controles para rotar, mover y acercar el
              modelo.
            </p>
          </article>
        </section>

        <section className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8">
          <h2 className="text-2xl font-bold">
            Recomendaciones para el reconocimiento
          </h2>

          <ul className="mt-5 space-y-3 text-slate-300">
            <li>
              Mantén la imagen completa y bien iluminada.
            </li>
            <li>
              Evita reflejos intensos sobre la pantalla o
              material impreso.
            </li>
            <li>
              Mantén el dispositivo estable mientras se
              realiza la detección.
            </li>
            <li>
              Acerca o aleja la cámara si la imagen no es
              reconocida inmediatamente.
            </li>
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
  const [currentView, setCurrentView] =
    useState('home');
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

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-red-950 p-6 text-white">
        <section className="max-w-lg rounded-2xl bg-black/20 p-6 text-center">
          <h1 className="text-2xl font-bold">
            No se pudo iniciar BioAR Beni
          </h1>

          <p className="mt-3 text-red-100">
            {error}
          </p>
        </section>
      </main>
    );
  }

  if (speciesList.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-white">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-emerald-400" />

          <p className="mt-4 text-slate-300">
            Cargando especies...
          </p>
        </div>
      </main>
    );
  }

  if (currentView === 'ar') {
    return (
      <div className="relative h-screen w-full overflow-hidden">
        <ARViewer speciesList={speciesList} />

        <button
          type="button"
          onClick={() => setCurrentView('home')}
          className="absolute right-4 top-4 z-50 rounded-xl border border-white/15 bg-slate-950/85 px-4 py-3 text-sm font-bold text-white shadow-xl backdrop-blur-md transition hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-400 sm:right-5 sm:top-5"
        >
          <span className="sm:hidden">Inicio</span>

          <span className="hidden sm:inline">
            Volver al inicio
          </span>
        </button>
      </div>
    );
  }

  if (currentView === 'catalog') {
    return (
      <SpeciesCatalog
        speciesList={speciesList}
        onBack={() => setCurrentView('home')}
        onStartAR={() => setCurrentView('ar')}
      />
    );
  }

  if (currentView === 'help') {
    return (
      <HelpScreen
        onBack={() => setCurrentView('home')}
        onStartAR={() => setCurrentView('ar')}
      />
    );
  }

  return (
    <HomeScreen
      speciesCount={speciesList.length}
      onStartAR={() => setCurrentView('ar')}
      onOpenCatalog={() =>
        setCurrentView('catalog')
      }
      onOpenHelp={() => setCurrentView('help')}
    />
  );
}

export default App;