function HomeScreen({
  speciesCount,
  onStartAR,
  onOpenCatalog,
  onOpenHelp,
}) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      {/* Imagen principal */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage:
            "url('/images/bioar-home-bg.jpeg')",
        }}
      />

      {/* Oscurecimiento general */}
      <div className="absolute inset-0 bg-black/35" />

      {/* Degradado para mejorar la lectura del contenido izquierdo */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/65 to-black/10" />

      {/* Degradado inferior */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1600px] flex-col px-6 py-6 sm:px-10 lg:px-16">
        <header className="flex items-start justify-between gap-5">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.32em] text-emerald-400 sm:text-base">
              BioAR Beni
            </p>

            <p className="mt-2 max-w-md text-sm text-slate-200 sm:text-base">
              Biodiversidad del Beni en realidad aumentada
            </p>
          </div>

          <div className="shrink-0 rounded-full border border-white/20 bg-black/35 px-4 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur-md sm:text-sm">
            {speciesCount} especies disponibles
          </div>
        </header>

        <section className="flex flex-1 items-center py-12 sm:py-16">
          <div className="w-full max-w-3xl">
            <div className="rounded-[2rem] border border-white/15 bg-black/35 p-6 shadow-2xl backdrop-blur-sm sm:p-9 lg:bg-black/25 lg:p-10">
              <p className="text-xs font-bold uppercase tracking-[0.28em] text-emerald-400 sm:text-sm">
                Experiencia educativa
              </p>

              <h1 className="mt-5 max-w-3xl text-4xl font-black leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
                Explora la flora y fauna del Beni
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-7 text-slate-200 sm:text-lg sm:leading-8">
                Reconoce imágenes reales, observa modelos
                tridimensionales y descubre información sobre
                especies representativas de nuestra región.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  onClick={onStartAR}
                  className="rounded-2xl bg-emerald-500 px-7 py-4 text-base font-bold text-slate-950 shadow-xl shadow-black/30 transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                >
                  Iniciar realidad aumentada
                </button>

                <button
                  type="button"
                  onClick={onOpenCatalog}
                  className="rounded-2xl border border-white/25 bg-white/10 px-7 py-4 text-base font-bold text-white shadow-xl backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/40"
                >
                  Explorar especies
                </button>

                <button
                  type="button"
                  onClick={onOpenHelp}
                  className="rounded-2xl border border-white/10 bg-black/30 px-7 py-4 text-base font-semibold text-slate-100 backdrop-blur-md transition duration-200 hover:bg-black/50 focus:outline-none focus:ring-2 focus:ring-white/30"
                >
                  Cómo utilizar
                </button>
              </div>

              <div className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-3">
                <article className="rounded-2xl border border-white/10 bg-black/30 p-4 backdrop-blur-md">
                  <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                    Paso 1
                  </p>

                  <p className="mt-2 text-sm font-semibold text-white">
                    Permite el acceso a la cámara
                  </p>
                </article>

                <article className="rounded-2xl border border-white/10 bg-black/30 p-4 backdrop-blur-md">
                  <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                    Paso 2
                  </p>

                  <p className="mt-2 text-sm font-semibold text-white">
                    Enfoca una imagen objetivo
                  </p>
                </article>

                <article className="rounded-2xl border border-white/10 bg-black/30 p-4 backdrop-blur-md">
                  <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                    Paso 3
                  </p>

                  <p className="mt-2 text-sm font-semibold text-white">
                    Explora el modelo y sus datos
                  </p>
                </article>
              </div>
            </div>
          </div>
        </section>

        <footer className="flex flex-col gap-2 border-t border-white/15 pt-5 text-xs text-slate-300 sm:flex-row sm:items-center sm:justify-between sm:text-sm">
          <p>
            BioAR Beni · Aplicación educativa de realidad
            aumentada
          </p>

          <p>
            Flora y fauna del departamento del Beni
          </p>
        </footer>
      </div>
    </main>
  );
}

export default HomeScreen;