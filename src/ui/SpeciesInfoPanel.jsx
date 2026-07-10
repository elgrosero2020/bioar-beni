function InformationSection({ title, icon, children }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-300">
        <span aria-hidden="true">{icon}</span>
        {title}
      </h3>

      <div className="mt-3 text-sm leading-6 text-slate-200">
        {children}
      </div>
    </section>
  );
}

function SpeciesInfoPanel({ species, isVisible, onClose }) {
  return (
    <div
      className={`absolute inset-0 z-30 transition ${
        isVisible
          ? 'pointer-events-auto bg-black/35'
          : 'pointer-events-none bg-transparent'
      }`}
    >
      <aside
        className={`absolute bottom-0 right-0 top-0 w-full overflow-y-auto border-l border-white/10 bg-slate-950/90 p-5 text-white shadow-2xl backdrop-blur-xl transition-transform duration-300 ease-out sm:w-[430px] ${
          isVisible ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-hidden={!isVisible}
      >
        <div className="mx-auto max-w-xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-400">
                Especie detectada
              </p>

              <h2 className="mt-3 text-3xl font-bold leading-tight">
                {species.identity.commonName}
              </h2>

              <p className="mt-1 italic text-slate-300">
                {species.identity.scientificName}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded-xl border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold transition hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              aria-label="Cerrar panel informativo"
            >
              Cerrar
            </button>
          </div>

          <div className="mt-6 space-y-4">
            <InformationSection title="Clase" icon="📚">
              <p>{species.identity.class}</p>
            </InformationSection>

            <InformationSection
              title="Características"
              icon="⭐"
            >
              <ul className="space-y-3">
                {species.information.characteristics.map(
                  (characteristic) => (
                    <li
                      key={characteristic}
                      className="flex gap-3"
                    >
                      <span
                        className="mt-1 text-emerald-400"
                        aria-hidden="true"
                      >
                        •
                      </span>

                      <span>{characteristic}</span>
                    </li>
                  ),
                )}
              </ul>
            </InformationSection>

            <InformationSection
              title="Distribución"
              icon="🌎"
            >
              <p>{species.information.distribution}</p>
            </InformationSection>

            <InformationSection
              title="Curiosidades"
              icon="💡"
            >
              <ul className="space-y-3">
                {species.information.curiosities.map(
                  (curiosity) => (
                    <li
                      key={curiosity}
                      className="flex gap-3"
                    >
                      <span
                        className="mt-1 text-emerald-400"
                        aria-hidden="true"
                      >
                        •
                      </span>

                      <span>{curiosity}</span>
                    </li>
                  ),
                )}
              </ul>
            </InformationSection>
          </div>

          <p className="mt-6 pb-4 text-center text-xs text-slate-400">
            BioAR Beni · Experiencia educativa de realidad aumentada
          </p>
        </div>
      </aside>
    </div>
  );
}

export default SpeciesInfoPanel;