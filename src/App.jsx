import { useEffect, useState } from 'react';
import ARViewer from './ar/ARViewer.jsx';
import { getSpecies } from './species/index.js';

function App() {
  const [species, setSpecies] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadSpecies() {
      try {
        const data = await getSpecies('capybara');
        setSpecies(data);
      } catch (loadError) {
        setError(loadError.message);
      }
    }

    loadSpecies();
  }, []);

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-red-950 p-6 text-white">
        <p>{error}</p>
      </main>
    );
  }

  if (!species) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-white">
        <p>Cargando especie...</p>
      </main>
    );
  }

  return <ARViewer species={species} />;
}

export default App;