function ARLoadingOverlay({
  isVisible,
  status,
  error,
  onRetry,
}) {
  if (!isVisible && !error) {
    return null;
  }

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/90 p-6 text-white backdrop-blur-md">
      <section className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-7 text-center shadow-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-400">
          BioAR Beni
        </p>

        {error ? (
          <>
            <h2 className="mt-4 text-2xl font-black">
              No se pudo iniciar la experiencia
            </h2>

            <p className="mt-4 leading-7 text-red-200">
              {error}
            </p>

            <button
              type="button"
              onClick={onRetry}
              className="mt-7 rounded-xl bg-emerald-500 px-6 py-3 font-bold text-slate-950 transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
            >
              Intentar nuevamente
            </button>
          </>
        ) : (
          <>
            <div className="mx-auto mt-6 h-12 w-12 animate-spin rounded-full border-4 border-white/15 border-t-emerald-400" />

            <h2 className="mt-6 text-2xl font-black">
              Preparando realidad aumentada
            </h2>

            <p className="mt-3 leading-7 text-slate-300">
              {status}
            </p>

            <p className="mt-5 text-sm text-slate-500">
              Este proceso puede tardar unos segundos.
            </p>
          </>
        )}
      </section>
    </div>
  );
}

export default ARLoadingOverlay;