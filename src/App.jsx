import { useEffect, useState } from 'react';
import ARViewer from './ar/ARViewer.jsx';
import { getAllSpecies } from './species/index.js';

function App() {
  const [speciesList, setSpeciesList] = useState([]);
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
        <p>{error}</p>
      </main>
    );
  }

  if (speciesList.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-white">
        <p>Cargando especies...</p>
      </main>
    );
  }

  return <ARViewer speciesList={speciesList} />;
}

export default App;