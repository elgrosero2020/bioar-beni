import { useEffect, useState } from 'react';
import { getSpecies } from './species';
import SpeciesCard from './ui/SpeciesCard';

function App() {
  const [species, setSpecies] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadSpecies() {
      try {
        const data = await getSpecies('capybara');
        setSpecies(data);
      } catch (err) {
        setError(err.message);
      }
    }

    loadSpecies();
  }, []);

  if (error) {
    return (
      <main className="min-h-screen bg-red-950 text-white flex items-center justify-center p-6">
        <p>{error}</p>
      </main>
    );
  }

  if (!species) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <p>Cargando especie...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <SpeciesCard species={species} />
    </main>
  );
}

export default App;