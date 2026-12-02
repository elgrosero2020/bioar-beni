function InformationSection({ title, children }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-300">
        {title}
      </h3>
      <div className="mt-3 text-sm leading-6 text-slate-200">{children}</div>
    </section>
  );
}

function SpeciesInfoPanel({ species, isVisible, onClose, onExit }) {
  return (
    <div
      className={`absolute inset-0 z-40 transition-colors duration-300 ${
        isVisible
          ? 'pointer-events-auto bg-black/55'
          : 'pointer-events-none bg-transparent'
      }`}
      aria-hidden={!isVisible}
    >
      <aside
        className={`absolute bottom-0 left-0 right-0 flex max-h-[86dvh] flex-col overflow-hidden rounded-t-[1.75rem] border-t border-white/10 bg-slate-950/95 text-white shadow-2xl backdrop-blur-xl transition-transform duration-300 ease-out sm:bottom-0 sm:left-auto sm:top-0 sm:max-h-none sm:w-[430px] sm:rounded-none sm:rounded-l-[1.75rem] sm:border-l sm:border-t-0 ${
          isVisible
            ? 'translate-y-0 sm:translate-x-0'
            : 'translate-y-full sm:translate-x-full sm:translate-y-0'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label={`Información de ${species.identity.commonName}`}
      >
        <header className="sticky top-0 z-10 border-b border-white/10 bg-slate-950/95 px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] backdrop-blur-xl sm:px-5">
          <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-white/20 sm:hidden" />

          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.25em] text-emerald-400">
                Especie detectada
              </p>
              <h2 className="mt-2 truncate text-2xl font-bold leading-tight sm:text-3xl">
                {species.identity.commonName}
              </h2>
              <p className="mt-1 truncate text-sm italic text-slate-300">
                {species.identity.scientificName}
              </p>
            </div>

            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm font-semibold transition hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={onExit}
                className="rounded-xl bg-emerald-500 px-3 py-2 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
              >
                Inicio
              </button>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-5">
          <div className="space-y-4">
            <InformationSection title="Clase">
              <p>{species.identity.class}</p>
            </InformationSection>

            <InformationSection title="Características">
              <ul className="space-y-3">
                {species.information.characteristics.map((characteristic) => (
                  <li key={characteristic} className="flex gap-3">
                    <span className="mt-1 text-emerald-400" aria-hidden="true">
                      •
                    </span>
                    <span>{characteristic}</span>
                  </li>
                ))}
              </ul>
            </InformationSection>

            <InformationSection title="Distribución">
              <p>{species.information.distribution}</p>
            </InformationSection>

            <InformationSection title="Curiosidades">
              <ul className="space-y-3">
                {species.information.curiosities.map((curiosity) => (
                  <li key={curiosity} className="flex gap-3">
                    <span className="mt-1 text-emerald-400" aria-hidden="true">
                      •
                    </span>
                    <span>{curiosity}</span>
                  </li>
                ))}
              </ul>
            </InformationSection>
          </div>

          {(species.media.modelCredit || species.media.modelNotice) && (
            <InformationSection title="Sobre el modelo 3D">
              {species.media.modelNotice && <p className="mb-2 text-amber-200">{species.media.modelNotice}</p>}
              {species.media.modelCredit && (
                <p>
                  Autor:{' '}
                  <a
                    href={species.media.modelCredit.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-300 underline underline-offset-2"
                  >
                    {species.media.modelCredit.author}
                  </a>{' '}
                  · {species.media.modelCredit.license}
                </p>
              )}
            </InformationSection>
          )}

          <p className="mt-6 text-center text-xs text-slate-400">
            BioAR Beni · Experiencia educativa de realidad aumentada
          </p>
        </div>
      </aside>
    </div>
  );
}

export default SpeciesInfoPanel;
