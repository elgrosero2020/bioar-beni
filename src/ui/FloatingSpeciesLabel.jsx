function FloatingSpeciesLabel({
  species,
  isVisible,
  onOpenDetails,
}) {
  if (!species || !isVisible) {
    return null;
  }

  return (
    <aside className="pointer-events-auto absolute left-4 top-32 z-30 w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-white/15 bg-slate-950/80 p-4 text-white shadow-2xl backdrop-blur-xl sm:left-5 sm:top-36">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-400">
            Especie reconocida
          </p>

          <h2 className="mt-2 truncate text-2xl font-black">
            {species.identity.commonName}
          </h2>

          <p className="mt-1 truncate text-sm italic text-slate-300">
            {species.identity.scientificName}
          </p>
        </div>

        <span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.9)]" />
      </div>

      <div className="mt-4 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-500">
            Clase
          </p>

          <p className="mt-1 text-sm font-semibold text-slate-200">
            {species.identity.class}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenDetails}
          className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
        >
          Ver información
        </button>
      </div>
    </aside>
  );
}

export default FloatingSpeciesLabel;