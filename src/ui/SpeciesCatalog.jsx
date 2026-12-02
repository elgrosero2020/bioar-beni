import { useEffect, useMemo, useState } from 'react';

const FILTERS = [
  {
    id: 'all',
    label: 'Todas',
  },
  {
    id: 'fauna',
    label: 'Fauna',
  },
  {
    id: 'flora',
    label: 'Flora',
  },
  {
    id: 'mammalia',
    label: 'Mamíferos',
  },
  {
    id: 'aves',
    label: 'Aves',
  },
  {
    id: 'reptilia',
    label: 'Reptiles',
  },
];

function normalizeText(value = '') {
  return value
    .toLocaleLowerCase('es')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function isFlora(species) {
  const speciesClass = normalizeText(
    species.identity.class,
  );

  return [
    'magnoliopsida',
    'liliopsida',
    'plantae',
  ].includes(speciesClass);
}

function matchesFilter(species, filter) {
  const speciesClass = normalizeText(
    species.identity.class,
  );

  if (filter === 'all') {
    return true;
  }

  if (filter === 'flora') {
    return isFlora(species);
  }

  if (filter === 'fauna') {
    return !isFlora(species);
  }

  return speciesClass === filter;
}

function SpeciesDetailsModal({
  species,
  onClose,
  onStartAR,
  onPreviewModel,
}) {
  if (!species) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-3 py-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="max-h-[92dvh] w-full max-w-5xl overflow-y-auto rounded-[2rem] border border-white/10 bg-slate-950 text-white shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="species-details-title"
      >
        <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative min-h-80 overflow-hidden bg-slate-900 lg:min-h-full">
            <img
              src={species.media.targetImage}
              alt={species.identity.commonName}
              className="absolute inset-0 h-full w-full object-contain p-6"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

            <div className="absolute bottom-5 left-5 right-5">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald-300">
                {isFlora(species) ? 'Flora' : 'Fauna'}
              </p>

              <h2
                id="species-details-title"
                className="mt-2 text-4xl font-black"
              >
                {species.identity.commonName}
              </h2>

              <p className="mt-1 italic text-slate-200">
                {species.identity.scientificName}
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-400">
                  Información de la especie
                </p>

                <p className="mt-2 text-sm text-slate-400">
                  Clase: {species.identity.class}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-bold transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              >
                Cerrar
              </button>
            </div>

            <div className="mt-7 space-y-5">
              <article className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-300">
                  Características
                </h3>

                <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-200">
                  {species.information.characteristics.map(
                    (characteristic) => (
                      <li
                        key={characteristic}
                        className="flex gap-3"
                      >
                        <span className="text-emerald-400">
                          •
                        </span>

                        <span>{characteristic}</span>
                      </li>
                    ),
                  )}
                </ul>
              </article>

              <article className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-300">
                  Distribución
                </h3>

                <p className="mt-4 text-sm leading-7 text-slate-200">
                  {species.information.distribution}
                </p>
              </article>

              <article className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-300">
                  Curiosidades
                </h3>

                <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-200">
                  {species.information.curiosities.map(
                    (curiosity) => (
                      <li
                        key={curiosity}
                        className="flex gap-3"
                      >
                        <span className="text-emerald-400">
                          •
                        </span>

                        <span>{curiosity}</span>
                      </li>
                    ),
                  )}
                </ul>
              </article>
            </div>

            {(species.media.modelCredit || species.media.modelNotice) && (
              <section className="mt-7 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm leading-6 text-slate-300">
                {species.media.modelNotice && <p className="mb-2 text-amber-200">{species.media.modelNotice}</p>}
                {species.media.modelCredit && (
                  <p>
                    Crédito del modelo 3D:{' '}
                    <a
                      href={species.media.modelCredit.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
                    >
                      {species.media.modelCredit.author}
                    </a>{' '}
                    · {species.media.modelCredit.license}
                  </p>
                )}
              </section>
            )}

            <section className="mt-7 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
              <h3 className="text-sm font-bold text-emerald-300">Imagen para activar la realidad aumentada</h3>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Descarga esta imagen y muéstrala impresa o en otra pantalla. Después, enfócala con la cámara del dispositivo.
              </p>
              <a
                href={species.media.targetImage}
                download={`${species.identity.id}-objetivo.${species.media.targetImage.split('.').pop()}`}
                className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-sm font-bold text-emerald-200 transition hover:bg-emerald-500/25 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              >
                Descargar imagen objetivo
              </a>
            </section>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={onPreviewModel}
                className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-6 py-3 font-bold text-emerald-200 transition hover:bg-emerald-500/25 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              >
                Ver modelo 3D sin cámara
              </button>
              <button
                type="button"
                onClick={onStartAR}
                className="rounded-xl bg-emerald-500 px-6 py-3 font-bold text-slate-950 transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
              >
                Iniciar experiencia AR
              </button>

              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/15 bg-white/5 px-6 py-3 font-bold transition hover:bg-white/10"
              >
                Seguir explorando
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function SpeciesCatalog({
  speciesList,
  onBack,
  onStartAR,
  onPreviewModel,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] =
    useState('all');
  const [selectedSpecies, setSelectedSpecies] =
    useState(null);

  useEffect(() => {
    if (!selectedSpecies) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedSpecies(null);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedSpecies]);

  const filteredSpecies = useMemo(() => {
    const normalizedSearch = normalizeText(searchTerm);

    return speciesList
      .filter((species) =>
        matchesFilter(species, activeFilter),
      )
      .filter((species) => {
        if (!normalizedSearch) {
          return true;
        }

        const searchableContent = normalizeText(
          [
            species.identity.commonName,
            species.identity.scientificName,
            species.identity.class,
          ].join(' '),
        );

        return searchableContent.includes(
          normalizedSearch,
        );
      })
      .sort((firstSpecies, secondSpecies) =>
        firstSpecies.identity.commonName.localeCompare(
          secondSpecies.identity.commonName,
          'es',
        ),
      );
  }, [speciesList, searchTerm, activeFilter]);

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/90 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-400">
              BioAR Beni
            </p>

            <h1 className="mt-1 text-2xl font-black sm:text-3xl">
              Catálogo de especies
            </h1>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-bold transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          >
            Volver al inicio
          </button>
        </div>
      </header>

      <section className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8">
        <div className="rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.16),transparent_40%)] p-6 sm:p-8">
          <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.25em] text-emerald-400">
                Explora la biodiversidad
              </p>

              <h2 className="mt-3 max-w-3xl text-4xl font-black leading-tight sm:text-5xl">
                Conoce las especies disponibles en BioAR Beni
              </h2>

              <p className="mt-4 max-w-2xl leading-7 text-slate-300">
                Consulta información sobre animales y plantas,
                visualiza sus imágenes objetivo y accede a la
                experiencia de realidad aumentada.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-center">
              <p className="text-3xl font-black text-emerald-400">
                {speciesList.length}
              </p>

              <p className="mt-1 text-xs font-bold uppercase tracking-widest text-slate-400">
                Especies registradas
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-5">
          <div className="relative">
            <label
              htmlFor="species-search"
              className="sr-only"
            >
              Buscar una especie
            </label>

            <input
              id="species-search"
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              placeholder="Buscar por nombre común, científico o clase..."
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTERS.map((filter) => {
              const isActive =
                activeFilter === filter.id;

              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() =>
                    setActiveFilter(filter.id)
                  }
                  className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                    isActive
                      ? 'bg-emerald-500 text-slate-950'
                      : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between gap-4">
          <p className="text-sm text-slate-400">
            {filteredSpecies.length}{' '}
            {filteredSpecies.length === 1
              ? 'resultado'
              : 'resultados'}
          </p>

          {(searchTerm || activeFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setActiveFilter('all');
              }}
              className="text-sm font-bold text-emerald-400 transition hover:text-emerald-300"
            >
              Limpiar filtros
            </button>
          )}
        </div>

        {filteredSpecies.length > 0 ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredSpecies.map((species) => (
              <article
                key={species.identity.id}
                className="group overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/5 shadow-xl transition duration-200 hover:-translate-y-1 hover:border-emerald-400/40 hover:bg-white/[0.08]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-white">
                  <img
                    src={species.media.targetImage}
                    alt={species.identity.commonName}
                    loading="lazy"
                    className="h-full w-full object-contain p-3 transition duration-300 group-hover:scale-105"
                  />

                  <div className="absolute left-3 top-3 rounded-full bg-slate-950/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300 backdrop-blur">
                    {isFlora(species)
                      ? 'Flora'
                      : 'Fauna'}
                  </div>
                </div>

                <div className="p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {species.identity.class}
                  </p>

                  <h3 className="mt-2 text-2xl font-black">
                    {species.identity.commonName}
                  </h3>

                  <p className="mt-1 min-h-6 text-sm italic text-slate-400">
                    {species.identity.scientificName}
                  </p>

                  <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-300">
                    {
                      species.information
                        .characteristics[0]
                    }
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedSpecies(species)
                    }
                    className="mt-5 w-full rounded-xl bg-emerald-500 px-4 py-3 font-bold text-slate-950 transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                  >
                    Ver información
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <section className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-10 text-center">
            <h2 className="text-2xl font-bold">
              No se encontraron especies
            </h2>

            <p className="mt-3 text-slate-400">
              Prueba con otro término de búsqueda o cambia
              el filtro seleccionado.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setActiveFilter('all');
              }}
              className="mt-6 rounded-xl bg-emerald-500 px-5 py-3 font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              Mostrar todas
            </button>
          </section>
        )}
      </section>

      <SpeciesDetailsModal
        species={selectedSpecies}
        onClose={() => setSelectedSpecies(null)}
        onStartAR={() => {
          setSelectedSpecies(null);
          onStartAR();
        }}
        onPreviewModel={() => {
          onPreviewModel(selectedSpecies);
          setSelectedSpecies(null);
        }}
      />
    </main>
  );
}

export default SpeciesCatalog;